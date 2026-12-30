#!/usr/bin/env node
// Adds a timestamped update to a live blog. Made for a scheduled task to call during a session, or by hand.
//
//   node scripts/live-update.js <slug> "Lights out! Clean start from the front row." [--kind start] [--source <url>] [--time <ISO>]
//   node scripts/live-update.js <slug> --status live        upcoming | live | finished
//   node scripts/live-update.js <slug> --list               show the updates
//   node scripts/live-update.js <slug> --remove <id>         take one out (add a "correction" update if it was wrong, see the rules)
//
// <slug> is the post file name without the date, e.g. 2027-03-14-bahrain-gp-live.md -> bahrain-gp-live.
// Kinds: info (default), start, flag, pit, overtake, incident, penalty, finish, quote, correction.
// Writes src/live/<slug>.json. Then commit and push (git pull --rebase first): Cloudflare redeploys in about a minute.
//
// RULES (from CLAUDE.md): report only what happened on track or what an official source said. No rumours in a live blog
// unless labelled "Rumour:", with its source and a likelihood rating. Quotes only with a linkable --source. Nothing about
// private lives or health. The post stays draft: true until Dominic says "approved"; updates to a draft do not go live.
'use strict';
const fs = require('fs'); const path = require('path');
const { KINDS } = require('./lib/live');

const ROOT = path.join(__dirname, '..'); const DIR = path.join(ROOT, 'src/live');
const args = process.argv.slice(2);
const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const slug = args[0];
if (!slug || slug.startsWith('--')) { console.log('Usage: node scripts/live-update.js <slug> "<text>" [--kind k] [--source url] | --status s | --list | --remove id'); process.exit(1); }
const post = fs.readdirSync(path.join(ROOT, 'src/posts')).find(f => f.endsWith(`-${slug}.md`));
if (!post) { console.log(`No post src/posts/YYYY-MM-DD-${slug}.md`); process.exit(1); }
if (!/^live:\s*true\s*$/m.test(fs.readFileSync(path.join(ROOT, 'src/posts', post), 'utf8'))) { console.log(`${post} is not a live blog (add "live: true" to its front matter).`); process.exit(1); }

fs.mkdirSync(DIR, { recursive: true });
const file = path.join(DIR, `${slug}.json`);
const feed = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { status: 'upcoming', updates: [] };
const save = () => fs.writeFileSync(file, JSON.stringify(feed, null, 2) + '\n');

if (args.includes('--list')) { for (const u of feed.updates) console.log(`${u.id}  ${u.time}  [${u.kind}] ${u.text}`); console.log(`Status: ${feed.status}`); process.exit(0); }
if (opt('--status')) {
  const s = opt('--status'); if (!['upcoming', 'live', 'finished'].includes(s)) { console.log('Status must be upcoming, live or finished'); process.exit(1); }
  feed.status = s; save(); console.log(`${slug}: status ${s}`); process.exit(0);
}
if (opt('--remove')) {
  const before = feed.updates.length; feed.updates = feed.updates.filter(u => u.id !== opt('--remove'));
  save(); console.log(before === feed.updates.length ? 'No such update.' : 'Removed.'); process.exit(0);
}
const text = args[1];
if (!text || text.startsWith('--')) { console.log('Give the update text in quotes.'); process.exit(1); }
if (/plain[- ]english/i.test(text)) { console.log('Wording flag: we never use that phrase.'); process.exit(1); }
if (/\brumou?r/i.test(text) && !/likelihood/i.test(text)) { console.log('A rumour needs its source and a likelihood rating in the update.'); process.exit(1); }
const kind = opt('--kind') || 'info';
if (!(kind in KINDS)) { console.log(`Unknown kind. Use one of: ${Object.keys(KINDS).join(', ')}`); process.exit(1); }
if (kind === 'quote' && !opt('--source')) { console.log('Quotes need --source <url> (never invent quotes).'); process.exit(1); }
const time = opt('--time') ? new Date(opt('--time')).toISOString() : new Date().toISOString();
const id = time.replace(/[^0-9]/g, '').slice(0, 14) + Math.random().toString(36).slice(2, 5);
feed.updates.push({ id, time, kind, text, ...(opt('--source') ? { source: opt('--source') } : {}) });
if (feed.status === 'upcoming' && kind !== 'info') feed.status = 'live';
save(); console.log(`${slug}: update ${id} added (${feed.updates.length} in all, status ${feed.status}).`);
