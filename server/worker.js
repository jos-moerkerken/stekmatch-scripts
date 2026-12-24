/*
 * StekMatch contactfunctie (Cloudflare Worker).
 * Leest "Geweest" en de opt-in uit de member-JSON en mailt een vraag zonder adressen te tonen.
 * Geheimen (nooit in de repo): MS_KEY, MAIL_KEY. Instellingen: MAIL_FROM, ORIGINS. KV-binding: KV.
 */
const MS = 'https://admin.memberstack.com';
const SHEET = 'https://docs.google.com/spreadsheets/d/1VbS_PT6yy8WhqZC0PLIZh7SHLMIMAmqfeGNjqiCUC0U/gviz/tq?tqx=out:csv&sheet=Wateren';
const PER_DAG = 5;            // vragen per afzender per dag
const PER_WEEK = 3;           // vragen per ontvanger per week
const WACHT_DAGEN = 14;       // zelfde water opnieuw vragen
const TIPS = ['voerboot', 'bereikbaar', 'parkeren', 'rustig', 'druk', 'obstakels'];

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
const actief = (m) => (m.planConnections || []).some((p) => p.status === 'ACTIVE' || p.status === 'TRIALING');
const kennis = (m) => (m && m.json && m.json.kennis) || {};
const benaderbaar = (m, water) => actief(m) && kennis(m).delen === true && !kennis(m).pauze && !!(kennis(m).geweest || {})[water];

async function alleLeden(env) {
  const out = [];
  let after = '';
  for (let i = 0; i < 40; i++) { // max. 4000 leden; daarboven is een echte database nodig
    const j = await ms(env, '/members?limit=100&includeJSON=true' + after);
    out.push(...j.data);
    if (!j.hasNextPage) break;
    after = '&after=' + j.endCursor;
  }
  return out;
}

/* Overzicht zonder persoonsgegevens voor de browser; ids blijven op de server. 10 minuten bewaard. */
async function index(env) {
  const c = await env.KV.get('index', 'json');
  if (c) return c;
  const wie = {}, tips = {};
  for (const m of await alleLeden(env)) {
    const k = kennis(m);
    for (const water of Object.keys(k.geweest || {})) {
      if (benaderbaar(m, water)) (wie[water] = wie[water] || []).push(m.id);
      for (const t of new Set((k.tips || {})[water] || [])) {
        if (!TIPS.includes(t)) continue;
        tips[water] = tips[water] || {};
        tips[water][t] = (tips[water][t] || 0) + 1;
      }
    }
  }
  const v = { wie, tips };
  await env.KV.put('index', JSON.stringify(v), { expirationTtl: 600 });
  return v;
}

function csvRegel(line) {
  const out = []; let f = '', q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '"') { if (line[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { out.push(f); f = ''; }
    else f += c;
  }
  out.push(f);
  return out;
}
/* De naam komt uit de Sheet, niet uit de browser: zo kan niemand eigen tekst in het onderwerp zetten. */
async function waterNaam(id) {
  const r = await fetch(SHEET, { cf: { cacheTtl: 600, cacheEverything: true } });
  if (!r.ok) throw new Fout(502, 'sheet');
  const lines = (await r.text()).split(/\r?\n/);
  const head = csvRegel(lines[0]).map((h) => h.trim());
  const i = head.indexOf('id'), n = head.indexOf('naam');
  for (const line of lines.slice(1)) {
    const row = csvRegel(line);
    if ((row[i] || '').trim() === id) return row[n].trim();
  }
  throw new Fout(404, 'water');
}

const week = () => Math.floor(Date.now() / 6048e5);
const dag = () => new Date().toISOString().slice(0, 10);
const teller = async (env, key) => Number(await env.KV.get(key)) || 0;

async function vraag(env, ik, body) {
  const water = String(body.water || '');
  const bericht = String(body.bericht || '').replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '').trim().slice(0, 1000);
  if (!water || bericht.length < 10) throw new Fout(400, 'leeg');
  if (kennis(ik).delen !== true) throw new Fout(403, 'opt_in');
  const dagKey = `dag:${ik.id}:${dag()}`, waterKey = `vraag:${ik.id}:${water}`;
  const vandaag = await teller(env, dagKey);
  if (vandaag >= PER_DAG) throw new Fout(429, 'limiet');
  if (await env.KV.get(waterKey)) throw new Fout(429, 'al_gevraagd');
  const naam = await waterNaam(water);

  const ids = ((await index(env)).wie[water] || []).filter((id) => id !== ik.id);
  const opties = [];
  for (const id of ids) {
    const n = await teller(env, `ontvang:${id}:${week()}`);
    if (n < PER_WEEK) opties.push({ id, n, r: Math.random() });
  }
  opties.sort((a, b) => a.n - b.n || a.r - b.r); // wie het minst gevraagd is eerst
  for (const o of opties.slice(0, 5)) {
    const m = (await ms(env, '/members/' + encodeURIComponent(o.id))).data;
    if (!m || !benaderbaar(m, water)) continue; // intussen uitgezet
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + env.MAIL_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.MAIL_FROM,
        to: [m.auth.email],
        reply_to: ik.auth.email,
        subject: `Vraag over ${naam} via StekMatch`,
        text: `Een StekMatch-lid heeft een vraag over ${naam}. Beantwoord deze mail om te reageren; daarmee ziet diegene je e-mailadres.\n\n---\n\n${bericht}\n\n---\n\nGeen vragen meer? Zet ze uit of op pauze: https://www.stekmatch.nl/bewaard\nIets niet in orde? Stuur deze mail door naar info@stekmatch.nl`
      })
    });
    if (!r.ok) throw new Fout(502, 'mail');
    await env.KV.put(dagKey, String(vandaag + 1), { expirationTtl: 172800 });
    await env.KV.put(waterKey, '1', { expirationTtl: WACHT_DAGEN * 86400 });
    await env.KV.put(`ontvang:${o.id}:${week()}`, String(o.n + 1), { expirationTtl: 1209600 });
    return { ok: true };
  }
  throw new Fout(404, 'niemand');
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const ok = (env.ORIGINS || '').split(',').includes(origin);
    const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', Vary: 'Origin' };
    if (ok) Object.assign(headers, { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' });
    const antwoord = (data, status = 200) => new Response(JSON.stringify(data), { status, headers });
    if (!ok) return antwoord({ fout: 'origin' }, 403);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    try {
      const token = (req.headers.get('Authorization') || '').replace(/^Bearer /, '');
      if (!token) throw new Fout(401, 'login');
      const t = await ms(env, '/members/verify-token', { token });
      const ik = (await ms(env, '/members/' + encodeURIComponent(t.data.id))).data;
      if (!ik || !actief(ik)) throw new Fout(403, 'geen_plan');
      const path = new URL(req.url).pathname;
      if (req.method === 'GET' && path === '/beschikbaar') {
        const { wie, tips } = await index(env);
        const ids = Object.keys(wie).filter((w) => wie[w].some((id) => id !== ik.id));
        return antwoord({ ids, tips });
      }
      if (req.method === 'POST' && path === '/vraag') return antwoord(await vraag(env, ik, await req.json().catch(() => ({}))));
      return antwoord({ fout: 'onbekend' }, 404);
    } catch (e) {
      if (!(e instanceof Fout)) console.error(e);
      return antwoord({ fout: e.code || 'server' }, e.status || 500);
    }
  }
};
