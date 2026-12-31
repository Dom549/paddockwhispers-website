#!/usr/bin/env node
// Builds one Paddock Whispers GP email from an issue file, using docs/newsletter/template.html.
//
//   node scripts/newsletter.js docs/newsletter/examples/wednesday-gossip.json [--out file.html]
//   node scripts/newsletter.js --test        checks the examples build and the safety checks bite
//
// Output: docs/newsletter/out/<name>.html (paste into Brevo's HTML editor, or upload as a template).
// Two editions: "monday" (race recap) and "wednesday" (gossip). Issue format: see docs/newsletter/README.md.
//
// Refuses to build if: a rumour has no source, source link, label or likelihood rating; a quote has no named, linked
// source; any text uses words we never publish (the same list as build.js); or a gambling or betting link appears.
'use strict';
const fs = require('fs'); const path = require('path');

const ROOT = path.join(__dirname, '..');
const TEMPLATE = path.join(ROOT, 'docs/newsletter/template.html');
const CFG = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/newsletter.json'), 'utf8'));
const SITE = 'https://paddockwhispers.com';
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const abs = u => (u && u.startsWith('/') ? SITE + u : u);

const EDITIONS = { monday: 'Monday race recap', wednesday: 'Wednesday gossip', welcome: 'Welcome' };
const RATINGS = ["don't hold your breath", 'unlikely', 'possible', 'likely', 'very likely', 'start printing the T-shirts'];
const LABELS = ['Rumour', 'Report', 'Speculation, not a report'];
const NEVER = [/plain[- ]english/i, /\bguaranteed\b/i, /\bexclusive\b/i, /\bconfirmed\b(?=[^.]*\brumou?r)/i];
const GAMBLING = /bet365|betfair|paddy ?power|william ?hill|ladbrokes|coral\.co|skybet|sky bet|betway|unibet|\bodds\b|\bbetting\b|\bbookmaker/i;

const H = (t, size = 24) => `<div style="font:bold ${size}px/1.15 Georgia,'Times New Roman',serif;color:#1b1a17;margin:0 0 8px;">${esc(t)}</div>`;
const P = t => `<p style="margin:0 0 12px;font:16px/1.6 Arial,Helvetica,sans-serif;color:#1b1a17;">${t}</p>`;
const small = t => `<p style="margin:0 0 10px;font:13px/1.5 Arial,Helvetica,sans-serif;color:#5a564c;">${t}</p>`;
const kicker = t => `<div style="font:bold 12px Arial,Helvetica,sans-serif;color:#1f4d36;text-transform:uppercase;letter-spacing:.08em;margin:0 0 6px;">${esc(t)}</div>`;
const button = (t, u) => `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 6px;"><tr><td style="background:#1b1a17;border:2px solid #1b1a17;"><a href="${esc(abs(u))}" style="display:inline-block;padding:10px 18px;font:bold 15px Arial,Helvetica,sans-serif;color:#f3ecdc;text-decoration:none;">${esc(t)} &rarr;</a></td></tr></table>`;
const row = inner => `<tr><td class="p" style="padding:22px 28px;border-bottom:1px solid #d6ccb5;">${inner}</td></tr>`;
// Text fields allow **bold** and [link](url) only.
const rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => `<a href="${abs(u.replace(/&amp;/g, '&'))}" style="color:#1b1a17;text-decoration:underline;">${t}</a>`);

const blocks = {
  intro: b => row(`${b.title ? H(b.title, 28) : ''}${P(rich(b.text))}`),
  story: b => row(`${b.image ? `<a href="${esc(abs(b.url))}"><img src="${esc(abs(b.image))}" width="540" alt="" style="display:block;width:100%;max-width:540px;height:auto;border:2px solid #1b1a17;margin:0 0 12px;"></a>` : ''}${b.kicker ? kicker(b.kicker) : ''}${H(b.title)}${P(rich(b.text))}${b.url ? button(b.button || 'Read it', b.url) : ''}`),
  result: b => row(`${kicker(b.kicker || 'The result')}${H(b.title)}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font:15px/1.4 Arial,Helvetica,sans-serif;">${b.rows.map(r => `<tr><td width="34" style="padding:7px 0;border-bottom:1px dashed #cfc4ab;font:bold 20px Georgia,serif;color:${r.pos === '1' ? '#ff6a13' : '#1b1a17'};">${esc(r.pos)}</td><td style="padding:7px 0;border-bottom:1px dashed #cfc4ab;"><strong>${esc(r.driver)}</strong> <span style="color:#5a564c;">${esc(r.team || '')}</span></td></tr>`).join('')}</table>${small(rich(b.source))}${b.url ? button(b.button || 'Full results and ratings', b.url) : ''}`),
  rumour: b => row(`${kicker(b.label)}${H(b.title, 21)}${P(rich(b.text))}${small(`Reported by <a href="${esc(b.source_url)}" style="color:#5a564c;">${esc(b.source)}</a>${b.source_date ? `, ${esc(b.source_date)}` : ''}.`)}<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="background:#ff6a13;padding:6px 10px;font:bold 15px/1.4 Arial,Helvetica,sans-serif;color:#1b1a17;">Our rating: ${esc(b.rating)}</td></tr></table>`),
  dates: b => row(`${kicker(b.kicker || 'In the diary (UK time)')}${H(b.title)}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font:15px/1.4 Arial,Helvetica,sans-serif;">${b.rows.map(r => `<tr><td style="padding:7px 10px 7px 0;border-bottom:1px dashed #cfc4ab;white-space:nowrap;"><strong>${esc(r.when)}</strong></td><td style="padding:7px 0;border-bottom:1px dashed #cfc4ab;">${esc(r.what)}</td></tr>`).join('')}</table>${b.source ? small(rich(b.source)) : ''}${b.url ? button(b.button || 'Full calendar', b.url) : ''}`),
  links: b => row(`${kicker(b.kicker || 'Catch up')}${H(b.title)}${b.items.map(i => `<p style="margin:0 0 10px;font:15px/1.5 Arial,Helvetica,sans-serif;"><a href="${esc(abs(i.url))}" style="color:#1b1a17;font-weight:bold;">${esc(i.title)}</a>${i.text ? `<br><span style="color:#5a564c;">${esc(i.text)}</span>` : ''}</p>`).join('')}`),
  question: b => row(`<div style="background:#ebe2cd;border:2px solid #1b1a17;padding:16px 18px;">${kicker('Your turn')}${H(b.title, 21)}${P(rich(b.text))}</div>`),
  signoff: b => row(`${P(rich(b.text))}<p style="margin:0;font:italic 18px Georgia,serif;color:#1f4d36;">${esc(b.name || 'The Paddock Whispers GP team')}</p>${small('<em>Rumours are not facts. We name our sources, rate how likely each rumour is, and update or correct when things change.</em>')}`),
};

function check(issue) {
  const errs = [];
  if (!EDITIONS[issue.edition]) errs.push(`edition must be one of: ${Object.keys(EDITIONS).join(', ')}`);
  for (const k of ['name', 'subject', 'preheader', 'issue_date']) if (!issue[k]) errs.push(`missing ${k}`);
  (issue.blocks || []).forEach((b, i) => {
    const at = `block ${i + 1} (${b.type})`;
    if (!blocks[b.type]) errs.push(`${at}: unknown type`);
    if (b.type === 'rumour') {
      if (!LABELS.includes(b.label)) errs.push(`${at}: label must be one of: ${LABELS.join(' / ')}`);
      if (!b.source || !/^https?:\/\//.test(b.source_url || '')) errs.push(`${at}: every rumour names its source with a link`);
      if (!RATINGS.some(r => String(b.rating || '').toLowerCase().startsWith(r))) errs.push(`${at}: needs a likelihood rating starting with one of: ${RATINGS.join(', ')}`);
    }
    if (b.type === 'result' && !b.source) errs.push(`${at}: results need a source line`);
    for (const q of String(b.text || '').match(/["“][^"”]{12,}["”]/g) || []) if (!/\]\(https?:\/\//.test(b.text) && !b.source_url) errs.push(`${at}: quote ${q.slice(0, 30)}… needs a named, linked source`);
  });
  const all = JSON.stringify(issue);
  for (const re of NEVER) if (re.test(all)) errs.push(`wording we never publish: ${re}`);
  if (GAMBLING.test(all)) errs.push('no gambling or betting links or mentions');
  return errs;
}

function build(issue) {
  const errs = check(issue);
  if (errs.length) throw new Error(`Not built:\n  - ${errs.join('\n  - ')}`);
  const body = issue.blocks.map(b => blocks[b.type](b)).join('\n');
  const fill = { subject: esc(issue.subject), preheader: esc(issue.preheader), issue_date: esc(issue.issue_date), edition_label: esc(EDITIONS[issue.edition]),
    mirror_url: CFG.mirror_tag, unsubscribe_url: CFG.unsubscribe_tag, sender_address: esc(CFG.sender_address || '[sender address]'), body };
  return fs.readFileSync(TEMPLATE, 'utf8').replace(/{{(\w+)}}/g, (m, k) => (k in fill ? fill[k] : m));
}

function main() {
  const args = process.argv.slice(2);
  if (args[0] === '--test') return test();
  if (!args[0]) { console.log('Usage: node scripts/newsletter.js <issue.json> [--out file.html] | --test'); process.exit(1); }
  const issue = JSON.parse(fs.readFileSync(args[0], 'utf8'));
  const i = args.indexOf('--out');
  const out = i >= 0 ? args[i + 1] : path.join(ROOT, 'docs/newsletter/out', `${issue.name}.html`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  try { fs.writeFileSync(out, build(issue)); } catch (e) { console.error(e.message); process.exit(1); }
  console.log(`Saved ${path.relative(ROOT, out)} (${EDITIONS[issue.edition]}, ${issue.blocks.length} blocks). Subject: ${issue.subject}`);
}

function test() {
  const assert = require('assert');
  for (const dir of ['examples', 'welcome'].map(d => path.join(ROOT, 'docs/newsletter', d)).filter(d => fs.existsSync(d)))
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json'))) {
    const html = build(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
    assert(html.includes(CFG.unsubscribe_tag), `${f}: unsubscribe link`); assert(!/{{(?!\s*(unsubscribe|mirror))\w+}}/.test(html), `${f}: unfilled placeholder`);
  }
  const bad = { name: 't', edition: 'wednesday', subject: 's', preheader: 'p', issue_date: 'd', blocks: [{ type: 'rumour', label: 'Rumour', title: 'x', text: 'y' }] };
  assert.throws(() => build(bad), /source/); assert.throws(() => build(bad), /rating/);
  assert.throws(() => build({ ...bad, blocks: [{ type: 'intro', text: 'In ' + 'plain' + ' English' }] }), /never publish/);
  assert.throws(() => build({ ...bad, blocks: [{ type: 'intro', text: 'The best odds for Bahrain' }] }), /gambling/);
  assert.throws(() => build({ ...bad, blocks: [{ type: 'intro', text: 'He said "this is a long quote here" today' }] }), /linked source/);
  console.log('newsletter tests passed');
}

if (require.main === module) main();
module.exports = { build, check };
