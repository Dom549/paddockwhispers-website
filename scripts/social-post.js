#!/usr/bin/env node
/*
  Paddock Whispers GP: automatic social posting (Facebook Page + Instagram) via the Meta Graph API.
  Reads src/data/social-queue.json, posts every item whose UK time has passed and that has no "hold",
  and logs what was posted in src/data/social-posted.json (so nothing posts twice).

  Needs (GitHub secrets/variables): META_TOKEN (system user token with pages_manage_posts,
  pages_read_engagement, pages_show_list, instagram_basic, instagram_content_publish),
  META_PAGE_ID, META_IG_ID. Without META_TOKEN it only prints what it would do.

  node scripts/social-post.js            post anything due
  node scripts/social-post.js --dry      show what is due, post nothing
  node scripts/social-post.js --check    validate the queue (links, files, captions)
*/
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const QUEUE = path.join(ROOT, 'src/data/social-queue.json');
const LOG = path.join(ROOT, 'src/data/social-posted.json');
const SITE = 'https://paddockwhispers.com';
const V = 'v25.0', G = `https://graph.facebook.com/${V}`;
const { META_TOKEN, META_PAGE_ID = '1452954387910680', META_IG_ID = '17841474382798530' } = process.env;
const args = process.argv.slice(2), VERIFY = args.includes('--verify'), DRY = args.includes('--dry') || !META_TOKEN, CHECK = args.includes('--check');

// UK wall-clock time -> UTC Date
function ukToDate(s) {
  const [d, t] = s.split('T'); const guess = new Date(`${d}T${t}:00Z`);
  const uk = new Date(guess.toLocaleString('en-US', { timeZone: 'Europe/London' }));
  const utc = new Date(guess.toLocaleString('en-US', { timeZone: 'UTC' }));
  return new Date(guess.getTime() - (uk - utc));
}
const RULES = [[/plain[- ]english/i, 'banned phrase'], [/\bbet(ting)?\b|\bodds\b|bookie/i, 'no betting'], [/boost/i, 'no boosts']];
function validate(e) {
  const errs = [];
  if (!e.id || !e.when || !e.platform || !e.text) errs.push('missing field');
  for (const [re, why] of RULES) if (re.test(e.text)) errs.push(why);
  if (e.platform === 'instagram' && !e.image && !e.reel) errs.push('instagram needs image or reel');
  for (const k of ['image', 'reel']) if (e[k] && !fs.existsSync(path.join(ROOT, 'src', e[k]))) errs.push(`file missing: src${e[k]}`);
  if (e.link && !e.link.startsWith(SITE)) errs.push('link must be our own site');
  return errs;
}
async function api(p, params, method = 'POST') {
  const u = new URL(`${G}/${p}`); const body = new URLSearchParams({ ...params, access_token: pageToken || META_TOKEN });
  const r = method === 'GET' ? await fetch(`${u}?${body}`) : await fetch(u, { method, body });
  const j = await r.json(); if (j.error) throw new Error(`${p}: ${j.error.message}`); return j;
}
let pageToken = null;
async function getPageToken() { const j = await api(META_PAGE_ID, { fields: 'access_token' }, 'GET'); pageToken = j.access_token; }
async function liveOk(url) { try { const r = await fetch(url, { method: 'HEAD' }); return r.ok; } catch { return false; } }
const wait = ms => new Promise(r => setTimeout(r, ms));
async function post(e) {
  if (e.link && !(await liveOk(e.link))) throw new Error(`link not live yet: ${e.link}`);
  if (e.platform === 'facebook') {
    const j = e.image ? await api(`${META_PAGE_ID}/photos`, { url: SITE + e.image, caption: e.text + (e.link ? `\n\n${e.link}` : '') })
                      : await api(`${META_PAGE_ID}/feed`, { message: e.text, ...(e.link ? { link: e.link } : {}) });
    return j.post_id || j.id;
  }
  const media = e.reel ? { media_type: 'REELS', video_url: SITE + e.reel, caption: e.text, share_to_feed: 'true' } : { image_url: SITE + e.image, caption: e.text };
  const c = await api(`${META_IG_ID}/media`, media);
  for (let i = 0; i < 30; i++) { const s = await api(c.id, { fields: 'status_code' }, 'GET'); if (s.status_code === 'FINISHED') break; if (s.status_code === 'ERROR') throw new Error('instagram processing failed'); await wait(10000); }
  return (await api(`${META_IG_ID}/media_publish`, { creation_id: c.id })).id;
}
(async () => {
  if (VERIFY) {
    const out = { checked: new Date().toISOString() };
    try { await getPageToken(); out.page_token = 'ok';
      const pg = await api(META_PAGE_ID, { fields: 'name' }, 'GET'); out.page = pg.name;
      const ig = await api(META_IG_ID, { fields: 'username' }, 'GET'); out.instagram = ig.username;
    } catch (err) { out.error = err.message.replace(/access_token=[^&\s]+/g, ''); }
    fs.writeFileSync(path.join(ROOT, 'docs/social/poster-status.json'), JSON.stringify(out, null, 1) + '\n');
    console.log(out); return;
  }
  const q = JSON.parse(fs.readFileSync(QUEUE, 'utf8')).items, log = JSON.parse(fs.readFileSync(LOG, 'utf8'));
  let bad = 0; for (const e of q) { const errs = validate(e); if (errs.length) { bad++; console.log(`✗ ${e.id}: ${errs.join(', ')}`); } }
  if (CHECK) { console.log(bad ? `${bad} problem(s)` : `Queue OK: ${q.length} items`); process.exit(bad ? 1 : 0); }
  const now = new Date(), STALE = 18 * 3600e3; let skipped = false;
  for (const e of q) if (!log[e.id] && !e.hold && now - ukToDate(e.when) > STALE) { log[e.id] = { skipped: 'more than 18 hours late', at: now.toISOString() }; skipped = true; console.log(`- ${e.id} skipped (too late)`); }
  if (skipped && !DRY) fs.writeFileSync(LOG, JSON.stringify(log, null, 1) + '\n');
  const due = q.filter(e => !log[e.id] && !e.hold && ukToDate(e.when) <= now && !validate(e).length);
  const held = q.filter(e => !log[e.id] && e.hold && ukToDate(e.when) <= now);
  for (const e of held) console.log(`⏸ ${e.id} held: ${e.hold}`);
  if (!due.length) return console.log('Nothing due.');
  if (DRY) { for (const e of due) console.log(`would post ${e.id} (${e.platform})`); return; }
  try { await getPageToken(); } catch (err) { console.log(`Meta access unavailable (${err.message}); posting manually until it is restored.`); return; }
  let changed = false;
  for (const e of due) {
    try { const id = await post(e); log[e.id] = { id, at: new Date().toISOString() }; changed = true; console.log(`✓ ${e.id} -> ${id}`); }
    catch (err) { console.log(`✗ ${e.id}: ${err.message}`); process.exitCode = 1; }
  }
  if (changed) fs.writeFileSync(LOG, JSON.stringify(log, null, 1) + '\n');
})();
