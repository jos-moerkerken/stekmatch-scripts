/*
 * StekMatch contactfunctie (Cloudflare Worker).
 * Leest "Geweest" en de opt-in uit de member-JSON en mailt een vraag zonder adressen te tonen.
 * Geheimen (nooit in de repo): MS_KEY, MAIL_KEY. Instellingen: MAIL_FROM, ORIGINS, EIS_VERIFICATIE.
 * Bindingen: KV (cache, log, blokkades 'blok:<memberid>') en POORT (Durable Object voor de limieten).
 */
const MS = 'https://admin.memberstack.com';
const SHEET = 'https://docs.google.com/spreadsheets/d/1VbS_PT6yy8WhqZC0PLIZh7SHLMIMAmqfeGNjqiCUC0U/gviz/tq?tqx=out:csv&sheet=Wateren';
const PER_DAG = 5;            // vragen per afzender per dag
const PER_WEEK = 3;           // vragen per ontvanger per week
const WACHT_DAGEN = 14;       // zelfde water opnieuw vragen
const MAX_WATEREN = 100;      // meer 'gevist' dan dit telt niet als betrouwbaar
const LOG_DAGEN = 90;         // bewaartermijn van het verzendlog (misbruik natrekken)
const LINK = /(https?:\/\/|www\.|[\w-]+\.(com|nl|fr|be|de|net|org|info|ru|xyz|io|link|ly)\b)/i;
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
const heeft = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
const gevist = (m) => { const g = kennis(m).geweest; return g && typeof g === 'object' ? Object.keys(g) : []; };
const benaderbaar = (m, water) => actief(m) && kennis(m).delen === true && !kennis(m).pauze && heeft(kennis(m).geweest, water) && gevist(m).length <= MAX_WATEREN;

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
  // Member-JSON kan het lid zelf vullen: alleen bekende water-ids en tips tellen mee.
  const bekend = await waters();
  const wie = Object.create(null), tips = Object.create(null);
  for (const m of await alleLeden(env)) {
    if (!actief(m)) continue;
    const perWater = kennis(m).tips || {};
    for (const water of gevist(m)) {
      if (!bekend.has(water)) continue;
      if (benaderbaar(m, water)) (wie[water] = wie[water] || []).push(m.id);
      const lijst = heeft(perWater, water) && Array.isArray(perWater[water]) ? perWater[water] : [];
      for (const t of new Set(lijst)) {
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
/* Namen komen uit de Sheet, niet uit de browser: zo kan niemand eigen tekst in het onderwerp zetten. */
async function waters() {
  const r = await fetch(SHEET, { cf: { cacheTtl: 600, cacheEverything: true } });
  if (!r.ok) throw new Fout(502, 'sheet');
  const lines = (await r.text()).split(/\r?\n/);
  const head = csvRegel(lines[0]).map((h) => h.trim());
  const i = head.indexOf('id'), n = head.indexOf('naam');
  const uit = new Map();
  for (const line of lines.slice(1)) {
    const row = csvRegel(line);
    const id = (row[i] || '').trim();
    if (id) uit.set(id, (row[n] || '').trim());
  }
  return uit;
}

const week = () => Math.floor(Date.now() / 6048e5);
const dag = () => new Date().toISOString().slice(0, 10);

/*
 * Alle limieten lopen via één Durable Object. Dat handelt verzoeken na elkaar af,
 * zodat tegelijk verstuurde verzoeken de limiet niet kunnen omzeilen.
 */
export class Poort {
  constructor(state) { this.state = state; }
  async fetch(req) {
    const { actie, van, water, kandidaten, aan } = await req.json();
    const s = this.state.storage;
    const dagKey = `dag:${van}:${dag()}`, waterKey = `vraag:${van}:${water}`;
    return this.state.blockConcurrencyWhile(async () => {
      const vandaag = (await s.get(dagKey)) || 0;
      if (actie === 'vrij') {
        await s.put(dagKey, Math.max(0, vandaag - 1));
        await s.delete(waterKey);
        await s.put(`ontvang:${aan}:${week()}`, Math.max(0, ((await s.get(`ontvang:${aan}:${week()}`)) || 1) - 1));
        return Response.json({});
      }
      if (vandaag >= PER_DAG) return Response.json({ fout: 'limiet' });
      if (((await s.get(waterKey)) || 0) > Date.now()) return Response.json({ fout: 'al_gevraagd' });
      const opties = [];
      for (const id of kandidaten) {
        const n = (await s.get(`ontvang:${id}:${week()}`)) || 0;
        if (n < PER_WEEK) opties.push({ id, n, r: Math.random() });
      }
      opties.sort((a, b) => a.n - b.n || a.r - b.r); // wie het minst gevraagd is eerst
      if (!opties.length) return Response.json({ fout: 'niemand' });
      await s.put(dagKey, vandaag + 1);
      await s.put(waterKey, Date.now() + WACHT_DAGEN * 864e5);
      await s.put(`ontvang:${opties[0].id}:${week()}`, opties[0].n + 1);
      return Response.json({ aan: opties[0].id });
    });
  }
}
async function poort(env, data) {
  const stub = env.POORT.get(env.POORT.idFromName('limieten'));
  return (await stub.fetch('https://poort/', { method: 'POST', body: JSON.stringify(data) })).json();
}

async function vraag(env, ik, body) {
  const water = String(body.water || '');
  const bericht = String(body.bericht || '').replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '').trim().slice(0, 1000);
  if (!water || bericht.length < 10) throw new Fout(400, 'leeg');
  if (LINK.test(bericht)) throw new Fout(400, 'link');
  if (kennis(ik).delen !== true) throw new Fout(403, 'opt_in');
  if (kennis(ik).pauze) throw new Fout(403, 'pauze');
  if (env.EIS_VERIFICATIE === 'ja' && !ik.verified) throw new Fout(403, 'niet_geverifieerd');
  if (await env.KV.get('blok:' + ik.id)) throw new Fout(403, 'geblokkeerd');
  const naam = (await waters()).get(water);
  if (!naam) throw new Fout(404, 'water');

  const wie = (await index(env)).wie;
  let kandidaten = (heeft(wie, water) ? wie[water] : []).filter((id) => id !== ik.id);
  for (let poging = 0; poging < 5; poging++) {
    const p = await poort(env, { actie: 'reserveer', van: ik.id, water, kandidaten });
    if (p.fout) throw new Fout(p.fout === 'niemand' ? 404 : 429, p.fout);
    const vrij = () => poort(env, { actie: 'vrij', van: ik.id, water, aan: p.aan });
    let m;
    try { m = (await ms(env, '/members/' + encodeURIComponent(p.aan))).data; } catch (e) { await vrij(); throw e; }
    if (!m || !benaderbaar(m, water) || await env.KV.get('blok:' + m.id)) { // intussen uitgezet
      await vrij();
      kandidaten = kandidaten.filter((id) => id !== p.aan);
      continue;
    }
    const ref = crypto.randomUUID().slice(0, 8);
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + env.MAIL_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.MAIL_FROM,
        to: [m.auth.email],
        reply_to: ik.auth.email,
        subject: `Vraag over ${naam} via StekMatch`,
        text: `Een StekMatch-lid heeft een vraag over ${naam}. Beantwoord deze mail om te reageren; daarmee ziet diegene je e-mailadres. Dat geldt ook voor een automatisch antwoord.\n\n---\n\n${bericht}\n\n---\n\nGeen vragen meer? Zet ze uit of op pauze: https://www.stekmatch.nl/bewaard\nIets niet in orde? Stuur deze mail door naar info@stekmatch.nl (kenmerk ${ref})`
      })
    });
    if (!r.ok) { await vrij(); throw new Fout(502, 'mail'); }
    // Geen berichttekst in het log. Mislukt het loggen, dan is de mail toch al weg.
    await env.KV.put('log:' + ref, JSON.stringify({ van: ik.id, aan: m.id, water, tijd: new Date().toISOString() }), { expirationTtl: LOG_DAGEN * 86400 }).catch((e) => console.error(e));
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
