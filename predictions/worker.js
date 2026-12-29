// Paddock Whispers predictions game (simple version): pick the top 3 for each Grand Prix.
// NOT SWITCHED ON. See predictions/README.md. Deploying this needs Dominic's say-so.
//
// Storage (one KV namespace, binding PREDICTIONS):
//   player:<id>                 -> { id, name, created }
//   pick:<season>:<round>:<id>  -> { p1, p2, p3, at }
//   result:<season>:<round>     -> { p1, p2, p3, at }
//   board:<season>              -> { updated, rows: [{ id, name, points, races }] }  (rebuilt when a result is entered)
import races from '../src/data/races-2027.json';

const SEASON = races.season;
const DRIVERS = ['Norris', 'Piastri', 'Russell', 'Antonelli', 'Verstappen', 'Hadjar', 'Leclerc', 'Hamilton', 'Sainz', 'Albon', 'Lawson', 'Lindblad', 'Alonso', 'Stroll', 'Bearman', 'Câmara', 'Hülkenberg', 'Bortoleto', 'Gasly', 'Colapinto', 'Pérez', 'Bottas'];
const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });
const bad = (msg, status = 400) => json({ error: msg }, status);
const race = round => races.races.find(r => r.round === Number(round));
const locked = r => Date.now() >= Date.parse(r.utc.qualifying); // picks close when qualifying starts
const cleanName = s => String(s || '').replace(/[^\p{L}\p{N} ._'-]/gu, '').trim().slice(0, 24);

// Scoring: 3 points for the right driver in the right place, 1 point for a podium driver in the wrong place, 2 bonus for a perfect podium.
export function score(pick, result) {
  const pos = ['p1', 'p2', 'p3'], podium = pos.map(k => result[k]);
  let pts = 0, exact = 0;
  for (const k of pos) { if (pick[k] === result[k]) { pts += 3; exact++; } else if (podium.includes(pick[k])) pts += 1; }
  return pts + (exact === 3 ? 2 : 0);
}

async function player(req, env) {
  const id = (req.headers.get('cookie') || '').match(/pw_player=([a-f0-9-]{36})/)?.[1];
  return id ? JSON.parse(await env.PREDICTIONS.get(`player:${id}`) || 'null') : null;
}

async function rebuildBoard(env) {
  const totals = {};
  for (const r of races.races) {
    const result = JSON.parse(await env.PREDICTIONS.get(`result:${SEASON}:${r.round}`) || 'null');
    if (!result) continue;
    let cursor;
    do {
      const page = await env.PREDICTIONS.list({ prefix: `pick:${SEASON}:${r.round}:`, cursor });
      for (const k of page.keys) {
        const id = k.name.split(':').pop();
        const pick = JSON.parse(await env.PREDICTIONS.get(k.name));
        totals[id] = totals[id] || { id, points: 0, races: 0 };
        totals[id].points += score(pick, result); totals[id].races++;
      }
      cursor = page.list_complete ? null : page.cursor;
    } while (cursor);
  }
  const rows = [];
  for (const t of Object.values(totals)) {
    const p = JSON.parse(await env.PREDICTIONS.get(`player:${t.id}`) || '{}');
    rows.push({ name: p.name || 'Anonymous', points: t.points, races: t.races, id: t.id });
  }
  rows.sort((a, b) => b.points - a.points || a.name.localeCompare(b.name));
  const board = { updated: new Date().toISOString(), rows };
  await env.PREDICTIONS.put(`board:${SEASON}`, JSON.stringify(board));
  return board;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname.replace(/\/$/, '');
    if (!p.startsWith('/api/predictions')) return env.ASSETS ? env.ASSETS.fetch(req) : new Response('Not found', { status: 404 });
    if (env.GAME_OPEN !== 'true') return bad('The predictions game is not open yet.', 503);

    // GET /api/predictions/races: the season with open/closed status
    if (p === '/api/predictions/races' && req.method === 'GET')
      return json({ season: SEASON, drivers: DRIVERS, races: races.races.map(r => ({ round: r.round, name: r.name, closes: r.utc.qualifying, open: !locked(r) })) });

    // POST /api/predictions/join { name }: creates a player and sets a cookie (no email, no personal data beyond a display name)
    if (p === '/api/predictions/join' && req.method === 'POST') {
      const { name } = await req.json().catch(() => ({}));
      const n = cleanName(name);
      if (n.length < 2) return bad('Pick a display name of at least 2 characters.');
      const id = crypto.randomUUID();
      await env.PREDICTIONS.put(`player:${id}`, JSON.stringify({ id, name: n, created: new Date().toISOString() }));
      return json({ id, name: n }, 200, { 'set-cookie': `pw_player=${id}; Path=/; Max-Age=31536000; Secure; HttpOnly; SameSite=Lax` });
    }

    // POST /api/predictions/pick { round, p1, p2, p3 }
    if (p === '/api/predictions/pick' && req.method === 'POST') {
      const me = await player(req, env); if (!me) return bad('Join the game first.', 401);
      const body = await req.json().catch(() => ({}));
      const r = race(body.round); if (!r) return bad('Unknown race.');
      if (locked(r)) return bad('Picks for this race closed when qualifying started.', 409);
      const picks = [body.p1, body.p2, body.p3];
      if (!picks.every(d => DRIVERS.includes(d)) || new Set(picks).size !== 3) return bad('Pick three different drivers.');
      await env.PREDICTIONS.put(`pick:${SEASON}:${r.round}:${me.id}`, JSON.stringify({ p1: body.p1, p2: body.p2, p3: body.p3, at: new Date().toISOString() }));
      return json({ ok: true });
    }

    // GET /api/predictions/mine?round=N
    if (p === '/api/predictions/mine' && req.method === 'GET') {
      const me = await player(req, env); if (!me) return json({ player: null });
      const pick = JSON.parse(await env.PREDICTIONS.get(`pick:${SEASON}:${url.searchParams.get('round')}:${me.id}`) || 'null');
      return json({ player: { name: me.name }, pick });
    }

    // GET /api/predictions/leaderboard
    if (p === '/api/predictions/leaderboard' && req.method === 'GET') {
      const board = JSON.parse(await env.PREDICTIONS.get(`board:${SEASON}`) || '{"rows":[]}');
      return json({ updated: board.updated || null, rows: board.rows.slice(0, 100).map(({ name, points, races }) => ({ name, points, races })) });
    }

    // POST /api/predictions/result { round, p1, p2, p3 } with header Authorization: Bearer <ADMIN_TOKEN>
    if (p === '/api/predictions/result' && req.method === 'POST') {
      if (!env.ADMIN_TOKEN || req.headers.get('authorization') !== `Bearer ${env.ADMIN_TOKEN}`) return bad('Not allowed.', 403);
      const body = await req.json().catch(() => ({}));
      const r = race(body.round); if (!r) return bad('Unknown race.');
      const top = [body.p1, body.p2, body.p3];
      if (!top.every(d => DRIVERS.includes(d))) return bad('Unknown driver in result.');
      await env.PREDICTIONS.put(`result:${SEASON}:${r.round}`, JSON.stringify({ p1: body.p1, p2: body.p2, p3: body.p3, at: new Date().toISOString() }));
      const board = await rebuildBoard(env);
      return json({ ok: true, players: board.rows.length });
    }

    return bad('Not found.', 404);
  },
};
