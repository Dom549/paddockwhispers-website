#!/usr/bin/env node
// Paddock Whispers results engine: fetches official session results (race, qualifying, Sprint) for every
// race whose session finished more than a few hours ago, and stores them in src/data/results-<season>/<slug>.json.
//
//   node scripts/results-fetch.js              Fetch anything due (only if switched on in src/data/results-config.json)
//   node scripts/results-fetch.js --dry-run    Show what would be fetched, fetch nothing
//   node scripts/results-fetch.js --only bahrain   Limit to one race
//   node scripts/results-fetch.js --fixture <dir>  Read <dir>/<slug>-<session>.json instead of the internet (testing)
//   add --out <dir> to write somewhere other than src/data/results-<season>/, and --now <ISO time> to pretend it is another time
//
// OFF BY DEFAULT. It refuses to fetch unless "enabled" and "terms_accepted" are both true. See docs/results-engine.md.
'use strict';
const fs = require('fs'); const path = require('path');
const { SESSIONS, parseSession } = require('./lib/results');

const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2);
const flag = n => args.includes(n);
const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/results-config.json'), 'utf8'));
const fixture = opt('--fixture');
const dry = flag('--dry-run');
const only = opt('--only');
const now = opt('--now') ? new Date(opt('--now')) : new Date();

if (!fixture && !dry && !(cfg.enabled && cfg.terms_accepted)) {
  console.log('Results engine is switched off (src/data/results-config.json). Nothing fetched.');
  process.exit(0);
}

const season = JSON.parse(fs.readFileSync(path.join(ROOT, `src/data/races-${cfg.season}.json`), 'utf8'));
const OUT = opt('--out') || path.join(ROOT, 'src/data', `results-${cfg.season}`);
fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const WAIT_MS = (cfg.wait_hours_after_session || 3) * 3600e3;

async function get(race, session) {
  if (fixture) {
    const f = path.join(fixture, `${race.slug}-${session}.json`);
    return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null;
  }
  const url = `${cfg.base_url}/${cfg.season}/${race.round}/${SESSIONS[session].path}.json?limit=100`;
  await sleep(1500); // well under the published burst limit (4 a second)
  const res = await fetch(url, { headers: { 'User-Agent': 'PaddockWhispersResults/1.0 (+https://paddockwhispers.com/about/)' } });
  if (res.status === 429) throw new Error('Rate limited (429); try again later.');
  if (!res.ok) throw new Error(`${url} returned ${res.status}`);
  return res.json();
}

(async () => {
  let wrote = 0, errors = 0;
  for (const race of season.races) {
    if (only && race.slug !== only) continue;
    const file = path.join(OUT, `${race.slug}.json`);
    const stored = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { season: cfg.season, round: race.round, slug: race.slug, name: race.name, sessions: {} };
    let changed = false;
    for (const session of Object.keys(SESSIONS)) {
      const start = race.utc && race.utc[session];
      if (!start) continue;                                         // no such session this weekend
      if (now - new Date(start) < WAIT_MS) continue;                // not finished long enough ago
      if (stored.sessions[session] && stored.sessions[session].final) continue; // already have it
      if (dry) { console.log(`Would fetch ${race.slug} ${session}`); continue; }
      try {
        const json = await get(race, session);
        const rows = json && parseSession(session, json);
        if (!rows) { console.log(`  ${race.slug} ${session}: no results published yet`); continue; }
        const source = fixture ? 'fixture' : `${cfg.base_url}/${cfg.season}/${race.round}/${SESSIONS[session].path}.json`;
        // Mark final once 48 hours have passed, so late penalties are picked up by later runs before that.
        const final = now - new Date(start) > 48 * 3600e3;
        const prev = JSON.stringify((stored.sessions[session] || {}).rows);
        stored.sessions[session] = { rows, source, final };
        if (prev !== JSON.stringify(rows) || final) changed = true;
        console.log(`  ${race.slug} ${session}: ${rows.length} rows${final ? ' (final)' : ''}`);
      } catch (e) { console.log(`  ! ${race.slug} ${session}: ${e.message}`); errors++; }
    }
    if (changed) { stored.fetched_at = now.toISOString(); fs.writeFileSync(file, JSON.stringify(stored, null, 2) + '\n'); wrote++; }
  }
  console.log(`Results engine: ${wrote} race file(s) updated${errors ? `, ${errors} error(s)` : ''}.`);
  if (errors) process.exitCode = 1;
})();
