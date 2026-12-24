/*
 * StekMatch portier (Cloudflare Worker): laat alleen betalende leden zien wie ergens gevist heeft.
 * Eén bestand, te plakken in de Cloudflare-editor. Geen database, KV of andere onderdelen.
 * Instellen in Cloudflare:
 *   Secret  MS_KEY   Memberstack secret key (nooit in de repo of in een chat)
 *   Tekst   ORIGINS  adressen van de site, met komma's ertussen
 */
const MS = 'https://admin.memberstack.com';
const TIPS = ['voerboot', 'bereikbaar', 'parkeren', 'rustig', 'druk', 'obstakels'];
const BEWAAR_MS = 60000; // uitzetten werkt binnen een minuut

class Fout extends Error { constructor(status, code) { super(code); this.status = status; this.code = code; } }

async function ms(env, path, body) {
  const r = await fetch(MS + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'X-API-KEY': env.MS_KEY, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  });
  if (!r.ok) throw new Fout(path.endsWith('verify-token') ? 401 : 502, path.endsWith('verify-token') ? 'login' : 'memberstack');
  return r.json();
}
const betaald = (m) => (m.planConnections || []).some((p) => p.status === 'ACTIVE' || p.status === 'TRIALING');
const obj = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});
const kennis = (m) => obj(m.json && m.json.kennis);
const deelt = (m) => kennis(m).delen === true && kennis(m).delenVersie === 2 && !kennis(m).pauze;

let cache = null;
async function leden(env) {
  if (cache && Date.now() - cache.tijd < BEWAAR_MS) return cache.leden;
  const out = [];
  let na = '';
  for (let i = 0; i < 40; i++) { // max. 4000 leden; daarboven is een database nodig
    const j = await ms(env, '/members?limit=100&includeJSON=true' + na);
    out.push(...j.data.filter(betaald)); // opgezegd = meteen van het prikbord
    if (!j.hasNextPage) break;
    na = '&after=' + j.endCursor;
  }
  cache = { tijd: Date.now(), leden: out };
  return out;
}

/* Aantallen en tips zijn er voor elk betalend lid; namen alleen voor wie zelf ook openstaat. */
function bord(alle, ik) {
  const tel = Object.create(null), tips = Object.create(null), personen = [];
  const zelfOpen = deelt(ik);
  for (const m of alle) {
    if (m.id === ik.id) continue;
    const k = kennis(m);
    const wateren = Object.keys(obj(k.geweest)).slice(0, 300);
    const perWater = obj(k.tips);
    for (const w of wateren) {
      const lijst = Object.prototype.hasOwnProperty.call(perWater, w) && Array.isArray(perWater[w]) ? perWater[w] : [];
      for (const t of new Set(lijst)) {
        if (!TIPS.includes(t)) continue;
        tips[w] = tips[w] || {};
        tips[w][t] = (tips[w][t] || 0) + 1;
      }
    }
    if (!deelt(m) || !wateren.length || !(m.auth && m.auth.email)) continue;
    for (const w of wateren) tel[w] = (tel[w] || 0) + 1;
    if (zelfOpen) personen.push({
      voornaam: String((m.customFields || {})['first-name'] || 'Lid').slice(0, 40),
      email: m.auth.email, foto: m.profileImage || '', wateren
    });
  }
  return { tel, tips, personen };
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const ok = (env.ORIGINS || '').split(',').map((s) => s.trim()).includes(origin);
    const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', Vary: 'Origin' };
    if (ok) Object.assign(headers, { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'Authorization', 'Access-Control-Allow-Methods': 'GET, OPTIONS' });
    const antwoord = (data, status = 200) => new Response(JSON.stringify(data), { status, headers });
    if (!ok) return antwoord({ fout: 'origin' }, 403);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    try {
      if (req.method !== 'GET' || new URL(req.url).pathname !== '/bord') throw new Fout(404, 'onbekend');
      const token = (req.headers.get('Authorization') || '').replace(/^Bearer /, '');
      if (!token) throw new Fout(401, 'login');
      const t = await ms(env, '/members/verify-token', { token });
      const ik = (await ms(env, '/members/' + encodeURIComponent(t.data.id) + '?includeJSON=true')).data;
      if (!ik || !betaald(ik)) throw new Fout(403, 'geen_plan');
      // Eigen instelling altijd vers, zodat meedoen direct werkt.
      return antwoord(bord(await leden(env), ik));
    } catch (e) {
      if (!(e instanceof Fout)) console.error(e);
      return antwoord({ fout: e.code || 'server' }, e.status || 500);
    }
  }
};
