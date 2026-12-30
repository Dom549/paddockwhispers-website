#!/usr/bin/env node
// Offline test of the results engine. Uses MADE-UP test data (drivers "Test Driver 1..20", teams "Test Team A..J"),
// never real results, and writes only to a temporary folder. Nothing in src/ is changed.
//   node scripts/results-test.js
'use strict';
const fs = require('fs'); const path = require('path'); const os = require('os'); const { execFileSync } = require('child_process');
const { parseSession, renderResultsHtml } = require('./lib/results');
const assert = require('assert');

const ROOT = path.join(__dirname, '..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pw-results-'));
const fx = path.join(tmp, 'fixtures'); fs.mkdirSync(fx);

// Shape follows the Ergast-compatible format Jolpica serves (MRData.RaceTable.Races[0].<Results|QualifyingResults|SprintResults>).
const drivers = Array.from({ length: 20 }, (_, i) => ({ givenName: 'Test', familyName: `Driver ${i + 1}`, code: `T${String(i + 1).padStart(2, '0')}` }));
const team = i => ({ name: `Test Team ${'ABCDEFGHIJ'[Math.floor(i / 2)]}` });
const pts = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
const wrap = (key, list) => ({ MRData: { RaceTable: { season: '2027', round: '1', Races: [{ season: '2027', round: '1', raceName: 'Test', [key]: list }] } } });
fs.writeFileSync(path.join(fx, 'bahrain-race.json'), JSON.stringify(wrap('Results', drivers.map((d, i) => ({
  position: String(i + 1), points: String(pts[i] || 0), grid: String(20 - i), Driver: d, Constructor: team(i),
  status: i < 18 ? 'Finished' : 'Retired', Time: i === 0 ? { time: '1:31:44.742' } : i < 18 ? { time: `+${(i * 2.1).toFixed(3)}` } : undefined,
  FastestLap: i === 3 ? { rank: '1' } : { rank: String(i + 5) } })))));
fs.writeFileSync(path.join(fx, 'bahrain-qualifying.json'), JSON.stringify(wrap('QualifyingResults', drivers.map((d, i) => ({
  position: String(i + 1), Driver: d, Constructor: team(i), Q1: '1:30.000', Q2: i < 15 ? '1:29.500' : undefined, Q3: i < 10 ? `1:29.${String(100 + i * 37).slice(-3)}` : undefined })))));
fs.writeFileSync(path.join(fx, 'bahrain-sprint.json'), JSON.stringify(wrap('SprintResults', drivers.map((d, i) => ({
  position: String(i + 1), points: String([8, 7, 6, 5, 4, 3, 2, 1][i] || 0), Driver: d, Constructor: team(i), status: 'Finished', Time: { time: i ? `+${i}.000` : '30:01.000' } })))));
// Empty response (session not yet run) for the next race
fs.writeFileSync(path.join(fx, 'saudi-arabia-race.json'), JSON.stringify(wrap('Results', [])));

// 1. Parser
const race = parseSession('race', JSON.parse(fs.readFileSync(path.join(fx, 'bahrain-race.json'))));
assert.strictEqual(race.length, 20); assert.strictEqual(race[0].driver, 'Test Driver 1'); assert.strictEqual(race[0].points, 25);
assert.strictEqual(race[3].fastest, true); assert.strictEqual(race[19].time, 'Retired');
const quali = parseSession('qualifying', JSON.parse(fs.readFileSync(path.join(fx, 'bahrain-qualifying.json'))));
assert.strictEqual(quali[0].best.startsWith('1:29.'), true); assert.strictEqual(quali[14].best, '1:29.500'); assert.strictEqual(quali[19].best, '1:30.000');
assert.strictEqual(parseSession('race', JSON.parse(fs.readFileSync(path.join(fx, 'saudi-arabia-race.json')))), null);
assert.strictEqual(parseSession('race', {}), null);
console.log('ok  parser');

// 2. Fetcher with fixtures, pretending it is two days after the Saudi race
const data = path.join(tmp, 'data'); fs.mkdirSync(data);
fs.copyFileSync(path.join(ROOT, 'src/data/races-2027.json'), path.join(data, 'races-2027.json'));
const pub = JSON.parse(fs.readFileSync(path.join(data, 'races-2027.json'))); pub.published = true; fs.writeFileSync(path.join(data, 'races-2027.json'), JSON.stringify(pub));
const out = path.join(data, 'results-2027');
const saudi = pub.races.find(r => r.slug === 'saudi-arabia');
const now = new Date(new Date(saudi.utc.race).getTime() + 50 * 3600e3).toISOString();
const log = execFileSync('node', [path.join(__dirname, 'results-fetch.js'), '--fixture', fx, '--out', out, '--now', now], { encoding: 'utf8' });
const stored = JSON.parse(fs.readFileSync(path.join(out, 'bahrain.json')));
assert.deepStrictEqual(Object.keys(stored.sessions).sort(), ['qualifying', 'race', 'sprint']);
assert.strictEqual(stored.sessions.race.final, true);
assert.ok(!fs.existsSync(path.join(out, 'saudi-arabia.json')), 'no file for a race with no results');
assert.ok(/no results published yet/.test(log));
console.log('ok  fetcher (fixtures)');

// 3. Switched off: the real config refuses to fetch
const off = execFileSync('node', [path.join(__dirname, 'results-fetch.js')], { encoding: 'utf8' });
assert.ok(/switched off/.test(off)); console.log('ok  off by default');

// 4. HTML render and race-week page build
const h = renderResultsHtml(stored, {});
assert.ok(h.includes('Grand Prix: top 10') && h.includes('Sprint: top 10') && h.includes('Qualifying: top 10') && h.includes('Jolpica'));
execFileSync('node', [path.join(ROOT, 'build.js')], { env: { ...process.env, PW_DATA_DIR: data }, encoding: 'utf8' });
const page = fs.readFileSync(path.join(ROOT, '_site/races/2027/bahrain/index.html'), 'utf8');
assert.ok(page.includes('Test Driver 1') && page.includes('fastest lap'));
const next = fs.readFileSync(path.join(ROOT, '_site/races/2027/saudi-arabia/index.html'), 'utf8');
assert.ok(next.includes('Results will appear here after the race.'));
console.log('ok  race-week page shows results');

// 5. Cards (optional: needs Playwright)
if (!process.argv.includes('--no-cards')) {
  const cards = path.join(tmp, 'cards');
  execFileSync('node', [path.join(__dirname, 'results-card.js'), '--all', '--data', out, '--out', cards], { encoding: 'utf8' });
  assert.strictEqual(fs.readdirSync(cards).filter(f => f.endsWith('.png')).length, 6);
  console.log(`ok  results cards (${cards})`);
  const reel = path.join(tmp, 'reel.mp4');
  execFileSync('node', [path.join(__dirname, 'reel.js'), '--results', 'bahrain', 'race', '--data', out, '--out', reel, '--seconds', '10'], { encoding: 'utf8' });
  assert.ok(fs.statSync(reel).size > 50000); console.log(`ok  results reel (${reel})`);
}
// Rebuild the normal site so _site/ is not left with test data in it
execFileSync('node', [path.join(ROOT, 'build.js')], { encoding: 'utf8' });
console.log('All results engine tests passed.');
