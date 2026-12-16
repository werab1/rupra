/* Rupra – server na Cloudflare (Workers i Pages „advanced mode“).
   1) Servíruje web ze složky site/ (/zapis, /rezie, /vystup → studio.html).
   2) Zprostředkuje API informačního systému asociace (IS). Klíč k IS je jen tady,
      v tajné proměnné IS_KEY, nikdy ve stránce.

   Proměnné prostředí (Cloudflare → Settings → Variables and Secrets):
     IS_BASE        adresa API IS, např. https://is.example.cz/api   (bez ní běží ukázková data)
     IS_KEY         přístupový klíč (Secret)
     IS_KEY_HEADER  název hlavičky pro klíč; když chybí, posílá se Authorization: Bearer <klíč>

   3) Synchronizace zápasu mezi zařízeními (zapisovatel na mobilu, režie, výstup ve vMixu):
      WebSocket /api/sync → Durable Object „Room“, který drží dokumenty zápasu.
      DELETE /api/sync vymaže uložený zápas.

   Naše adresy → IS:
     GET /api/is/zapas/{id}                       → {IS_BASE}/v1/zapasy/{id}
     GET /api/is/hrac/{id}/statistiky?sezona=2026 → {IS_BASE}/v1/hraci/{id}/statistiky?sezona=2026
*/
const ROLES = new Set(['/zapis', '/rezie', '/vystup']);
const ID = /^[A-Za-z0-9_.-]{1,40}$/;
const TTL = { zapas: 300, stat: 6 * 3600 }; // s – statistiky se mění jen po kole

import { DurableObject } from 'cloudflare:workers';

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    if (path === '/api/sync') {
      if (!env.ROOM) return json({ error: 'Synchronizace není nastavená' }, 501);
      return env.ROOM.get(env.ROOM.idFromName('zapas')).fetch(req);
    }
    if (path.startsWith('/api/is/')) return api(req, env, ctx, url, path);
    if (ROLES.has(path)) return env.ASSETS.fetch(new Request(new URL('/studio', url), req));
    return env.ASSETS.fetch(req);
  },
};

async function api(req, env, ctx, url, path) {
  if (req.method !== 'GET') return json({ error: 'Jen GET' }, 405);
  let m, kind, up, mock;
  const sezona = (url.searchParams.get('sezona') || '').replace(/[^0-9/-]/g, '').slice(0, 9);
  if ((m = path.match(/^\/api\/is\/zapas\/([^/]+)$/)) && ID.test(m[1])) {
    kind = 'zapas'; up = `/v1/zapasy/${encodeURIComponent(m[1])}`; mock = () => mockZapas(m[1]);
  } else if ((m = path.match(/^\/api\/is\/hrac\/([^/]+)\/statistiky$/)) && ID.test(m[1])) {
    kind = 'stat'; up = `/v1/hraci/${encodeURIComponent(m[1])}/statistiky` + (sezona ? `?sezona=${sezona}` : '');
    mock = () => mockStat(m[1], sezona);
  } else return json({ error: 'Neznámá adresa' }, 404);

  if (!env.IS_BASE) return json(mock(), 200, { 'x-rupra-mock': '1', 'cache-control': 'no-store' });

  // Mezipaměť: opakované dotazy (zapisovatel i režie, nové načtení stránky) nejdou do IS.
  const cache = caches.default, key = new Request(new URL(up, 'https://is-cache.rupra').toString());
  const hit = await cache.match(key);
  if (hit) return hit;

  const h = { accept: 'application/json' };
  if (env.IS_KEY) {
    if (env.IS_KEY_HEADER) h[env.IS_KEY_HEADER] = env.IS_KEY;
    else h.authorization = 'Bearer ' + env.IS_KEY;
  }
  let r;
  try { r = await fetch(env.IS_BASE.replace(/\/+$/, '') + up, { headers: h }); }
  catch { return json({ error: 'IS nedostupné' }, 502); }
  if (r.status === 429) return json({ error: 'IS: příliš mnoho dotazů', retryAfter: r.headers.get('retry-after') }, 429);
  if (!r.ok) return json({ error: 'IS vrátilo ' + r.status }, r.status === 404 ? 404 : 502);
  let data;
  try { data = await r.json(); } catch { return json({ error: 'IS neposlalo JSON' }, 502); }
  const res = json(data, 200, { 'cache-control': `public, max-age=${TTL[kind]}` });
  ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}

function json(o, status = 200, extra = {}) {
  return new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...extra } });
}

/* ── Ukázková data ve formátu, který jsme navrhli asociaci (dokud IS není hotové) ── */
function seed(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) % 1000) / 1000; }
const POS = ['pilíř', 'mlynář', 'pilíř', 'druhá řada', 'druhá řada', 'rváč', 'rváč', 'osmička', 'mlýnová spojka', 'útoková spojka', 'křídlo', 'centr', 'centr', 'křídlo', 'zadák'];
const JM = {
  home: ['Jan Novák', 'Petr Dvořák', 'Tomáš Král', 'Martin Beneš', 'Ondřej Marek', 'Jakub Pokorný', 'Lukáš Horák', 'David Jelínek', 'Filip Fiala', 'Adam Sedláček', 'Vojtěch Zeman', 'Matěj Kolář', 'Daniel Navrátil', 'Michal Čermák', 'Jiří Urban', 'Pavel Holub', 'Karel Straka', 'Roman Bartoš', 'Josef Vávra', 'Marek Matoušek', 'Aleš Kříž', 'Radek Doubek', 'Vít Soukup'],
  away: ['Jan Svoboda', 'Petr Černý', 'Tomáš Procházka', 'Martin Veselý', 'Ondřej Blažek', 'Jakub Doležal', 'Lukáš Kučera', 'David Němec', 'Filip Růžička', 'Adam Šebesta', 'Vojtěch Vlček', 'Matěj Kadlec', 'Daniel Tichý', 'Michal Polák', 'Jiří Havlík', 'Pavel Hrubý', 'Karel Pospíšil', 'Roman Konečný', 'Josef Mach', 'Marek Sýkora', 'Aleš Jirák', 'Radek Burian', 'Vít Lukáš'],
};
function mockZapas(id) {
  const tym = (k, nazev, zkratka, barva) => ({
    nazev, zkratka, barva, logo: null,
    soupiska: JM[k].map((jmeno, i) => ({ id: `${k[0]}-${101 + i}`, cislo: i + 1, jmeno, pozice: POS[i] || 'náhradník', zakladni: i < 15, kapitan: i === 7, foto: null })),
    realizacni_tym: [{ jmeno: 'Trenér ' + zkratka, role: 'hlavní trenér' }],
  });
  return {
    id, updatedAt: new Date().toISOString(), vykop: null, soutez: 'Extraliga', kolo: 12,
    stadion: { nazev: 'Stadion (ukázka)' },
    domaci: tym('home', 'RC Kamenní Draci', 'DRA', '#e0312b'), hoste: tym('away', 'RK Lesní Vlci', 'VLK', '#13a8c4'),
    rozhodci: [{ jmeno: 'Rozhodčí (ukázka)', role: 'hlavní' }],
  };
}
function mockStat(id, sezona) {
  const r = seed(id), zap = 4 + Math.floor(r() * 9), pet = Math.floor(r() * 5), kc = r() < 0.2 ? 6 + Math.floor(r() * 20) : 0, kp = Math.round(kc * (0.5 + r() * 0.4));
  return {
    id, sezona: sezona || null, updatedAt: new Date().toISOString(),
    zapasy: zap, zakladni: Math.round(zap * (0.4 + r() * 0.6)), petky: pet, kopy_promenene: kp, kopy_celkem: kc,
    body: pet * 5 + kp * 2, zlute: r() < 0.3 ? 1 : 0, cervene: 0,
  };
}

/* ── Synchronizace: jeden zápas = jedna místnost. Dokumenty: match/state, match/out, entries/{id} ── */
export class Room extends DurableObject {
  async fetch(req) {
    if (req.method === 'DELETE') {
      await this.ctx.storage.deleteAll();
      this.send({ op: 'clear' });
      return json({ ok: true });
    }
    if (req.headers.get('upgrade') !== 'websocket') return json({ error: 'Čekám WebSocket' }, 426);
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    const docs = {};
    for (const [k, v] of await this.ctx.storage.list({ prefix: 'd:' })) docs[k.slice(2)] = v;
    server.send(JSON.stringify({ op: 'snap', now: Date.now(), docs }));
    return new Response(null, { status: 101, webSocket: client });
  }
  async webSocketMessage(ws, raw) {
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (m.op === 'ping') { ws.send(JSON.stringify({ op: 'pong', now: Date.now(), t: m.t })); return; }
    if ((m.op !== 'set' && m.op !== 'update') || typeof m.path !== 'string' || !/^(match\/(state|out)|entries\/[A-Za-z0-9_-]{1,40})$/.test(m.path)) return;
    if (!m.value || typeof m.value !== 'object' || raw.length > 200000) return;
    const key = 'd:' + m.path;
    const value = m.op === 'update' ? { ...((await this.ctx.storage.get(key)) || {}), ...m.value } : m.value;
    await this.ctx.storage.put(key, value);
    this.send({ op: 'put', path: m.path, value, from: typeof m.from === 'string' ? m.from.slice(0, 20) : '' });
  }
  webSocketClose(ws, code) { try { ws.close(code, 'bye'); } catch {} }
  send(o) { const s = JSON.stringify(o); for (const ws of this.ctx.getWebSockets()) { try { ws.send(s); } catch {} } }
}
