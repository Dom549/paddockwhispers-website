// The Paddock Whispers Predictor League: pick the top 3 for every Grand Prix, all season long.
// FREE ENTRY ONLY. Never take money for entry: paid entry with prizes funded by entries is pool betting
// (Gambling Act 2005) and needs a Gambling Commission licence. Never call this "F1 Fantasy" (Formula 1's own game).
// NOT SWITCHED ON. See predictions/README.md. Deploying this needs Dominic's say-so.
//
// Storage (one KV namespace, binding PREDICTIONS):
//   player:<id>                 -> { id, name, email, created, consent: { terms, terms_version, adult, marketing, at } }
//   email:<sha256(email)>       -> <id>                       (one entry per person)
//   pick:<season>:<round>:<id>  -> { p1, p2, p3, at }
//   result:<season>:<round>     -> { p1, p2, p3, at }
//   board:<season>              -> season table      { updated, rows: [{ id, name, points, races, exact, perfect, created }] }
//   board:<season>:race:<round> -> one race's table
//   board:<season>:month:<YYYY-MM> -> one month's table (races counted by race date)
//   league:<CODE>               -> { code, name, owner, created }
//   member:<CODE>:<id>          -> "1"
//   leagues:<id>                -> [CODE, ...]            (the player's mini-leagues, max 10)
import races from '../src/data/races-2027.json';

const SEASON = races.season;
const TERMS_VERSION = '2027-draft-1';
const DRIVERS = ['Norris', 'Piastri', 'Russell', 'Antonelli', 'Verstappen', 'Hadjar', 'Leclerc', 'Hamilton', 'Sainz', 'Albon', 'Lawson', 'Lindblad', 'Alonso', 'Stroll', 'Bearman', 'Câmara', 'Hülkenberg', 'Bortoleto', 'Gasly', 'Colapinto', 'Pérez', 'Bottas'];
const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });
const bad = (msg, status = 400) => json({ error: msg }, status);
const race = round => races.races.find(r => r.round === Number(round));
const locked = r => Date.now() >= Date.parse(r.utc.qualifying); // picks close when qualifying starts
const cleanName = s => String(s || '').replace(/[^\p{L}\p{N} ._'-]/gu, '').trim().slice(0, 24);
const cleanEmail = s => String(s || '').trim().toLowerCase();
const okEmail = s => /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/.test(s);
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O or 1/I/L mix-ups
const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), b => CODE_CHARS[b % CODE_CHARS.length]).join('');
const get = async (env, k) => JSON.parse(await env.PREDICTIONS.get(k) || 'null');
const put = (env, k, v) => env.PREDICTIONS.put(k, JSON.stringify(v));
async function sha256(s) { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join(''); }

// Scoring: 3 points for the right driver in the right place, 1 point for a podium driver in the wrong place, 2 bonus for a perfect podium.
export function score(pick, result) {
  const pos = ['p1', 'p2', 'p3'], podium = pos.map(k => result[k]);
  let pts = 0, exact = 0;
  for (const k of pos) { if (pick[k] === result[k]) { pts += 3; exact++; } else if (podium.includes(pick[k])) pts += 1; }
  return { points: pts + (exact === 3 ? 2 : 0), exact, perfect: exact === 3 ? 1 : 0 };
}

// Tie-breaks (must match the terms): points, then exact positions, then perfect podiums, then whoever joined first.
export const rank = (a, b) => b.points - a.points || b.exact - a.exact || b.perfect - a.perfect || String(a.created).localeCompare(String(b.created));

async function player(req, env) {
  const id = (req.headers.get('cookie') || '').match(/pw_player=([a-f0-9-]{36})/)?.[1];
  return id ? get(env, `player:${id}`) : null;
}

async function listAll(env, prefix) {
  const keys = []; let cursor;
  do { const page = await env.PREDICTIONS.list({ prefix, cursor }); keys.push(...page.keys.map(k => k.name)); cursor = page.list_complete ? null : page.cursor; } while (cursor);
  return keys;
}

async function rebuildBoards(env) {
  const season = {}, months = {};
  const add = (table, id, s) => { const t = table[id] = table[id] || { id, points: 0, races: 0, exact: 0, perfect: 0 }; t.points += s.points; t.exact += s.exact; t.perfect += s.perfect; t.races++; };
  const names = {};
  const finish = async rows => { for (const r of rows) { if (!names[r.id]) { const p = await get(env, `player:${r.id}`) || {}; names[r.id] = { name: p.name || 'Anonymous', created: p.created || '' }; } Object.assign(r, names[r.id]); } return rows.sort(rank); };
  for (const r of races.races) {
    const result = await get(env, `result:${SEASON}:${r.round}`);
    if (!result) continue;
    const month = r.race_date.slice(0, 7); months[month] = months[month] || {};
    const one = {};
    for (const k of await listAll(env, `pick:${SEASON}:${r.round}:`)) {
      const id = k.split(':').pop(); const s = score(await get(env, k), result);
      add(season, id, s); add(months[month], id, s); add(one, id, s);
    }
    await put(env, `board:${SEASON}:race:${r.round}`, { updated: new Date().toISOString(), round: r.round, name: r.name, rows: await finish(Object.values(one)) });
  }
  for (const [m, t] of Object.entries(months)) await put(env, `board:${SEASON}:month:${m}`, { updated: new Date().toISOString(), month: m, rows: await finish(Object.values(t)) });
  const board = { updated: new Date().toISOString(), rows: await finish(Object.values(season)) };
  await put(env, `board:${SEASON}`, board);
  return board;
}

// Public view of a table: never includes email or ids.
const publicRows = (rows, n = 100) => rows.slice(0, n).map((r, i) => ({ pos: i + 1, name: r.name, points: r.points, races: r.races, exact: r.exact }));

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname.replace(/\/$/, '');
    if (!p.startsWith('/api/predictions')) return env.ASSETS ? env.ASSETS.fetch(req) : new Response('Not found', { status: 404 });
    if (env.GAME_OPEN !== 'true') return bad('The Predictor League is not open yet.', 503);

    // GET /api/predictions/races: the season with open/closed status, and the season prize text
    if (p === '/api/predictions/races' && req.method === 'GET')
      return json({ season: SEASON, drivers: DRIVERS, prize: env.PRIZE_TEXT || 'Season prize to be announced', terms_version: TERMS_VERSION,
        races: races.races.map(r => ({ round: r.round, name: r.name, month: r.race_date.slice(0, 7), closes: r.utc.qualifying, open: !locked(r) })) });

    // POST /api/predictions/join { name, email, terms: true, adult: true|false, marketing: true|false }
    // Free entry. Email is needed to contact winners; marketing emails only with the separate, unticked opt-in.
    if (p === '/api/predictions/join' && req.method === 'POST') {
      const b = await req.json().catch(() => ({}));
      const n = cleanName(b.name), email = cleanEmail(b.email);
      if (n.length < 2) return bad('Pick a display name of at least 2 characters.');
      if (!okEmail(email)) return bad('Enter a valid email address (we use it to contact winners).');
      if (b.terms !== true) return bad('Please accept the Predictor League terms to enter.');
      const h = await sha256(email);
      if (await env.PREDICTIONS.get(`email:${h}`)) return bad('That email address has already entered. One entry per person.', 409);
      const id = crypto.randomUUID(), at = new Date().toISOString();
      const consent = { terms: true, terms_version: TERMS_VERSION, adult: b.adult === true, marketing: b.marketing === true, at };
      await put(env, `player:${id}`, { id, name: n, email, created: at, consent });
      await env.PREDICTIONS.put(`email:${h}`, id);
      return json({ id, name: n, prize_eligible: consent.adult }, 200, { 'set-cookie': `pw_player=${id}; Path=/; Max-Age=31536000; Secure; HttpOnly; SameSite=Lax` });
    }

    // POST /api/predictions/consent { marketing: true|false }: change the email opt-in at any time
    if (p === '/api/predictions/consent' && req.method === 'POST') {
      const me = await player(req, env); if (!me) return bad('Join the league first.', 401);
      const b = await req.json().catch(() => ({}));
      me.consent = { ...me.consent, marketing: b.marketing === true, at: new Date().toISOString() };
      await put(env, `player:${me.id}`, me); return json({ ok: true, marketing: me.consent.marketing });
    }

    // POST /api/predictions/pick { round, p1, p2, p3 }
    if (p === '/api/predictions/pick' && req.method === 'POST') {
      const me = await player(req, env); if (!me) return bad('Join the league first.', 401);
      const body = await req.json().catch(() => ({}));
      const r = race(body.round); if (!r) return bad('Unknown race.');
      if (locked(r)) return bad('Picks for this race closed when qualifying started.', 409);
      const picks = [body.p1, body.p2, body.p3];
      if (!picks.every(d => DRIVERS.includes(d)) || new Set(picks).size !== 3) return bad('Pick three different drivers.');
      await put(env, `pick:${SEASON}:${r.round}:${me.id}`, { p1: body.p1, p2: body.p2, p3: body.p3, at: new Date().toISOString() });
      return json({ ok: true });
    }

    // GET /api/predictions/mine?round=N
    if (p === '/api/predictions/mine' && req.method === 'GET') {
      const me = await player(req, env); if (!me) return json({ player: null });
      const pick = await get(env, `pick:${SEASON}:${url.searchParams.get('round')}:${me.id}`);
      const codes = await get(env, `leagues:${me.id}`) || [];
      const leagues = []; for (const c of codes) { const l = await get(env, `league:${c}`); if (l) leagues.push({ code: c, name: l.name }); }
      return json({ player: { name: me.name, prize_eligible: !!me.consent?.adult, marketing: !!me.consent?.marketing }, pick, leagues });
    }

    // GET /api/predictions/leaderboard            season table
    // GET /api/predictions/leaderboard?round=N    one race
    // GET /api/predictions/leaderboard?month=YYYY-MM  one month
    if (p === '/api/predictions/leaderboard' && req.method === 'GET') {
      const round = url.searchParams.get('round'), month = url.searchParams.get('month');
      if (month && !/^\d{4}-\d{2}$/.test(month)) return bad('Month must be YYYY-MM.');
      const key = round ? `board:${SEASON}:race:${Number(round)}` : month ? `board:${SEASON}:month:${month}` : `board:${SEASON}`;
      const board = await get(env, key) || { rows: [] };
      return json({ updated: board.updated || null, rows: publicRows(board.rows) });
    }

    // POST /api/predictions/league/create { name } -> { code }
    if (p === '/api/predictions/league/create' && req.method === 'POST') {
      const me = await player(req, env); if (!me) return bad('Join the league first.', 401);
      const n = cleanName((await req.json().catch(() => ({}))).name);
      if (n.length < 3) return bad('Give your mini-league a name of at least 3 characters.');
      const mine = await get(env, `leagues:${me.id}`) || [];
      if (mine.length >= 10) return bad('You can be in up to 10 mini-leagues.');
      let code; for (let i = 0; i < 5; i++) { code = newCode(); if (!(await env.PREDICTIONS.get(`league:${code}`))) break; }
      await put(env, `league:${code}`, { code, name: n, owner: me.id, created: new Date().toISOString() });
      await env.PREDICTIONS.put(`member:${code}:${me.id}`, '1');
      await put(env, `leagues:${me.id}`, [...mine, code]);
      return json({ code, name: n });
    }

    // POST /api/predictions/league/join { code }
    if (p === '/api/predictions/league/join' && req.method === 'POST') {
      const me = await player(req, env); if (!me) return bad('Join the league first.', 401);
      const code = String((await req.json().catch(() => ({}))).code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      const l = await get(env, `league:${code}`); if (!l) return bad('No mini-league with that code.', 404);
      const mine = await get(env, `leagues:${me.id}`) || [];
      if (!mine.includes(code)) { if (mine.length >= 10) return bad('You can be in up to 10 mini-leagues.'); await put(env, `leagues:${me.id}`, [...mine, code]); }
      await env.PREDICTIONS.put(`member:${code}:${me.id}`, '1');
      return json({ code, name: l.name });
    }

    // GET /api/predictions/league/<CODE>: the mini-league table (season points of its members)
    const lm = p.match(/^\/api\/predictions\/league\/([A-Z0-9]{6})$/i);
    if (lm && req.method === 'GET') {
      const code = lm[1].toUpperCase(); const l = await get(env, `league:${code}`); if (!l) return bad('No mini-league with that code.', 404);
      const ids = new Set((await listAll(env, `member:${code}:`)).map(k => k.split(':').pop()));
      const board = await get(env, `board:${SEASON}`) || { rows: [] };
      const rows = board.rows.filter(r => ids.has(r.id));
      for (const id of ids) if (!rows.find(r => r.id === id)) { const pl = await get(env, `player:${id}`); if (pl) rows.push({ id, name: pl.name, points: 0, races: 0, exact: 0, perfect: 0, created: pl.created }); }
      return json({ code, name: l.name, members: ids.size, rows: publicRows(rows.sort(rank), 500) });
    }

    // POST /api/predictions/result { round, p1, p2, p3 } with header Authorization: Bearer <ADMIN_TOKEN>
    if (p === '/api/predictions/result' && req.method === 'POST') {
      if (!env.ADMIN_TOKEN || req.headers.get('authorization') !== `Bearer ${env.ADMIN_TOKEN}`) return bad('Not allowed.', 403);
      const body = await req.json().catch(() => ({}));
      const r = race(body.round); if (!r) return bad('Unknown race.');
      const top = [body.p1, body.p2, body.p3];
      if (!top.every(d => DRIVERS.includes(d))) return bad('Unknown driver in result.');
      await put(env, `result:${SEASON}:${r.round}`, { p1: body.p1, p2: body.p2, p3: body.p3, at: new Date().toISOString() });
      const board = await rebuildBoards(env);
      return json({ ok: true, players: board.rows.length });
    }

    // GET /api/predictions/export (admin): winners' contact details and consent, for the promoter only
    if (p === '/api/predictions/export' && req.method === 'GET') {
      if (!env.ADMIN_TOKEN || req.headers.get('authorization') !== `Bearer ${env.ADMIN_TOKEN}`) return bad('Not allowed.', 403);
      const board = await get(env, `board:${SEASON}`) || { rows: [] };
      const top = []; for (const r of board.rows.slice(0, Number(url.searchParams.get('top')) || 10)) { const pl = await get(env, `player:${r.id}`); top.push({ pos: top.length + 1, name: r.name, email: pl?.email, prize_eligible: !!pl?.consent?.adult, points: r.points }); }
      return json({ season: SEASON, top });
    }

    return bad('Not found.', 404);
  },
};
