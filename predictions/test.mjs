// Checks for the Predictor League Worker with an in-memory KV. Made-up players only. Run: node predictions/test.mjs
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('./worker.js', import.meta.url), 'utf8').replace(/^import races from .*$/m, '');
const races = JSON.parse(readFileSync(new URL('../src/data/races-2027.json', import.meta.url), 'utf8'));
const mod = await import('data:text/javascript;base64,' + Buffer.from(`const races = ${JSON.stringify(races)};\n` + src).toString('base64'));
const { score, rank } = mod; const worker = mod.default;

// Scoring and tie-breaks
assert.equal(score({ p1: 'A', p2: 'B', p3: 'C' }, { p1: 'A', p2: 'B', p3: 'C' }).points, 11);
assert.equal(score({ p1: 'B', p2: 'A', p3: 'C' }, { p1: 'A', p2: 'B', p3: 'C' }).points, 5);
assert.equal(score({ p1: 'X', p2: 'Y', p3: 'Z' }, { p1: 'A', p2: 'B', p3: 'C' }).points, 0);
assert.deepEqual([{ points: 5, exact: 1, perfect: 0, created: '2' }, { points: 5, exact: 1, perfect: 0, created: '1' }, { points: 5, exact: 2, perfect: 0, created: '3' }].sort(rank).map(r => r.created), ['3', '1', '2']);

const store = new Map();
const KV = { get: async k => store.get(k) ?? null, put: async (k, v) => void store.set(k, v), list: async ({ prefix }) => ({ keys: [...store.keys()].filter(k => k.startsWith(prefix)).map(name => ({ name })), list_complete: true }) };
const env = { PREDICTIONS: KV, GAME_OPEN: 'true', ADMIN_TOKEN: 't0ken' };
const call = (path, body, headers = {}) => worker.fetch(new Request('https://x' + path, body ? { method: 'POST', body: JSON.stringify(body), headers } : { headers }), env);
assert.equal((await worker.fetch(new Request('https://x/api/predictions/races'), { ...env, GAME_OPEN: 'false' })).status, 503);
assert.equal((await (await call('/api/predictions/races')).json()).prize, 'Season prize to be announced');

// Joining: email and terms required, one entry per email, consent recorded
assert.equal((await call('/api/predictions/join', { name: 'Tester One', email: 'nope', terms: true })).status, 400);
assert.equal((await call('/api/predictions/join', { name: 'Tester One', email: 'one@example.com' })).status, 400);
const j1 = await call('/api/predictions/join', { name: 'Tester One', email: 'One@Example.com', terms: true, adult: true, marketing: false });
assert.equal(j1.status, 200); const c1 = j1.headers.get('set-cookie').split(';')[0];
assert.equal((await call('/api/predictions/join', { name: 'Again', email: 'one@example.com', terms: true })).status, 409);
const j2 = await call('/api/predictions/join', { name: 'Tester Two', email: 'two@example.com', terms: true, adult: false, marketing: true });
const c2 = j2.headers.get('set-cookie').split(';')[0];
const p1 = JSON.parse([...store.entries()].find(([k, v]) => k.startsWith('player:') && v.includes('one@example.com'))[1]);
assert.equal(p1.consent.terms, true); assert.equal(p1.consent.marketing, false); assert.ok(p1.consent.at && p1.consent.terms_version);

// Picks and results
const last = races.races.at(-1), prev = races.races.at(-2);
assert.equal((await call('/api/predictions/pick', { round: last.round, p1: 'Norris', p2: 'Norris', p3: 'Leclerc' }, { cookie: c1 })).status, 400);
for (const [c, r, pk] of [[c1, last, ['Norris', 'Verstappen', 'Leclerc']], [c2, last, ['Norris', 'Leclerc', 'Verstappen']], [c1, prev, ['Russell', 'Piastri', 'Hamilton']]])
  assert.equal((await call('/api/predictions/pick', { round: r.round, p1: pk[0], p2: pk[1], p3: pk[2] }, { cookie: c })).status, 200);
assert.equal((await call('/api/predictions/result', { round: last.round, p1: 'Norris', p2: 'Leclerc', p3: 'Verstappen' })).status, 403);
assert.equal((await call('/api/predictions/result', { round: last.round, p1: 'Norris', p2: 'Leclerc', p3: 'Verstappen' }, { authorization: 'Bearer t0ken' })).status, 200);
assert.equal((await call('/api/predictions/result', { round: prev.round, p1: 'Russell', p2: 'Hamilton', p3: 'Piastri' }, { authorization: 'Bearer t0ken' })).status, 200);

// Tables: season, per race, monthly. No emails or ids in public tables.
const season = await (await call('/api/predictions/leaderboard')).json();
assert.deepEqual(season.rows.map(r => [r.name, r.points]), [['Tester One', 10], ['Tester Two', 11]].sort((a, b) => b[1] - a[1]));
assert.ok(!JSON.stringify(season).includes('@') && !JSON.stringify(season).includes('"id"'));
const one = await (await call('/api/predictions/leaderboard?round=' + last.round)).json();
assert.deepEqual(one.rows.map(r => [r.name, r.points]), [['Tester Two', 11], ['Tester One', 5]]);
const month = await (await call('/api/predictions/leaderboard?month=' + last.race_date.slice(0, 7))).json();
assert.ok(month.rows.length >= 1);

// Mini-leagues with invite codes
const made = await (await call('/api/predictions/league/create', { name: 'Test Pub League' }, { cookie: c1 })).json();
assert.match(made.code, /^[A-Z2-9]{6}$/);
assert.equal((await call('/api/predictions/league/join', { code: 'ZZZZZZ' }, { cookie: c2 })).status, 404);
assert.equal((await call('/api/predictions/league/join', { code: made.code.toLowerCase() }, { cookie: c2 })).status, 200);
const lg = await (await call('/api/predictions/league/' + made.code)).json();
assert.equal(lg.members, 2); assert.equal(lg.rows[0].name, 'Tester Two');
const mine = await (await call('/api/predictions/mine?round=' + last.round, null, { cookie: c2 })).json();
assert.equal(mine.leagues[0].code, made.code); assert.equal(mine.player.prize_eligible, false);

// Consent change and admin export
assert.equal((await (await call('/api/predictions/consent', { marketing: false }, { cookie: c2 })).json()).marketing, false);
assert.equal((await call('/api/predictions/export')).status, 403);
const ex = await (await call('/api/predictions/export', null, { authorization: 'Bearer t0ken' })).json();
assert.equal(ex.top[0].email, 'two@example.com'); assert.equal(ex.top[0].prize_eligible, false);
console.log('All Predictor League checks passed.');
