#!/usr/bin/env node
// Makes fanzine-style results cards from a stored results file.
//   node scripts/results-card.js <slug> [session]   session = race (default), sprint or qualifying
//   node scripts/results-card.js --all             every stored race and session that has no card yet
//   node scripts/results-card.js --all --force --only bahrain,china   remake the cards for just those races
//   add --data <dir> to read results from another folder (testing), --out <dir> to save elsewhere
// Saves src/assets/results/<season>-<slug>-<session>.png (1200x630) and ...-portrait.png (1080x1350, Instagram).
'use strict';
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const { SESSIONS, esc } = require('./lib/results');

const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2);
const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/results-config.json'), 'utf8'));
const DATA = opt('--data') || path.join(ROOT, 'src/data', `results-${cfg.season}`);
const OUT = opt('--out') || path.join(ROOT, 'src/assets/results');
const A = path.join(ROOT, 'src/assets');
fs.mkdirSync(OUT, { recursive: true });

function html(stored, session, w, h) {
  const rows = stored.sessions[session].rows.slice(0, 10);
  const portrait = h > w;
  const fs1 = portrait ? 34 : 25;
  const list = rows.map(r => `<li><b>${r.pos}</b><span class="d">${esc(r.driver)}</span><span class="t">${esc(r.team)}</span><span class="x">${esc(session === 'qualifying' ? (r.best || '') : (r.pos === 1 ? (r.time || '') : (r.time || '')))}</span></li>`).join('');
  return `<html><head><style>@font-face{font-family:Abril;src:url(${A}/fonts/abril-fatface.woff2)}@font-face{font-family:Marker;src:url(${A}/fonts/permanent-marker.woff2)}@font-face{font-family:Inter;src:url(${A}/fonts/inter-700.woff2);font-weight:700}
body{margin:0;width:${w}px;height:${h}px;background:#f3ecdc;position:relative;overflow:hidden;font-family:Inter;font-weight:700;color:#1b1a17}
.k{position:absolute;left:60px;top:${portrait ? 70 : 40}px;font:${portrait ? 50 : 38}px Marker;color:#1f4d36;transform:rotate(-4deg)}
.h{position:absolute;left:60px;right:60px;top:${portrait ? 150 : 100}px;font:${portrait ? 74 : 58}px/1.02 Abril}
.h::after{content:'';display:block;width:${portrait ? 240 : 180}px;height:${portrait ? 14 : 11}px;margin-top:${portrait ? 18 : 12}px;background:#ff6a13;border-radius:7px;transform:rotate(-1.5deg)}
ol{position:absolute;left:60px;right:60px;top:${portrait ? 330 : 202}px;margin:0;padding:0;list-style:none;${portrait ? '' : 'columns:2;column-gap:40px;'}}
li{display:flex;gap:14px;align-items:baseline;font-size:${fs1}px;line-height:${portrait ? 1.95 : 1.62};border-bottom:2px dashed rgba(27,26,23,.25);break-inside:avoid}
li b{font:${fs1 + 6}px Abril;min-width:1.6em}li:first-child b{color:#ff6a13}
.d{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.t{font-size:.62em;color:#5d574b;white-space:nowrap}.x{font-size:.62em;color:#5d574b;min-width:${portrait ? 7 : 5}em;text-align:right}
.s{position:absolute;left:60px;bottom:${portrait ? 60 : 34}px;font-size:${portrait ? 22 : 17}px;letter-spacing:.03em;color:#5d574b;max-width:${portrait ? 800 : 820}px}
.b{position:absolute;right:50px;bottom:${portrait ? 46 : 26}px;background:#1b1a17;color:#f3ecdc;font:${portrait ? 54 : 40}px Abril;padding:8px 20px;transform:rotate(-2deg)}
.g{position:absolute;inset:0}</style></head><body>
<svg width="0" height="0" style="position:absolute"><defs><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="11"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 0.09"/></feComponentTransfer></filter></defs></svg>
<div class="k">${esc(SESSIONS[session].label)} result</div><div class="h">${esc(stored.name)} ${stored.season}</div>
<ol>${list}</ol>
<div class="s">Provisional result. Data: Jolpica F1 API (unofficial). paddockwhispers.com: unofficial fan site.</div><div class="b">PW</div>
<svg class="g" width="${w}" height="${h}"><rect width="${w}" height="${h}" filter="url(#grain)"/></svg></body></html>`;
}

(async () => {
  const jobs = [];
  if (args.includes('--all')) {
    for (const f of fs.existsSync(DATA) ? fs.readdirSync(DATA).filter(f => f.endsWith('.json')) : []) {
      const stored = JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8'));
      if (opt('--only') && !opt('--only').split(',').includes(stored.slug)) continue;
      for (const s of Object.keys(stored.sessions || {})) if (!fs.existsSync(path.join(OUT, `${stored.season}-${stored.slug}-${s}.png`)) || args.includes('--force')) jobs.push([stored, s]);
    }
  } else {
    const slug = args.find(a => !a.startsWith('--') && a !== opt('--data') && a !== opt('--out') && a !== opt('--only'));
    const session = args.filter(a => !a.startsWith('--') && a !== opt('--data') && a !== opt('--out') && a !== opt('--only'))[1] || 'race';
    if (!slug) { console.log('Usage: node scripts/results-card.js <slug> [race|sprint|qualifying] | --all'); process.exit(1); }
    const f = path.join(DATA, `${slug}.json`);
    if (!fs.existsSync(f)) { console.log(`No results file ${f}`); process.exit(1); }
    const stored = JSON.parse(fs.readFileSync(f, 'utf8'));
    if (!stored.sessions[session]) { console.log(`No ${session} results in ${f}`); process.exit(1); }
    jobs.push([stored, session]);
  }
  if (!jobs.length) { console.log('No new results cards to make.'); return; }
  const b = await chromium.launch();
  for (const [stored, s] of jobs) {
    for (const [w, h, suffix] of [[1200, 630, ''], [1080, 1350, '-portrait']]) {
      const p = await b.newPage({ viewport: { width: w, height: h } });
      const tmp = path.join(A, '_card.html'); fs.writeFileSync(tmp, html(stored, s, w, h));
      await p.goto('file://' + tmp); await p.waitForTimeout(400); fs.unlinkSync(tmp);
      const name = `${stored.season}-${stored.slug}-${s}${suffix}.png`;
      await p.screenshot({ path: path.join(OUT, name) }); await p.close();
      console.log('Saved ' + path.relative(ROOT, path.join(OUT, name)));
    }
  }
  await b.close();
})();
