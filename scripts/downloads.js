#!/usr/bin/env node
// Free printable downloads, made from src/data/races-2027.json and the 2027 grid. Fanzine style, UK times.
//
//   node scripts/downloads.js            makes both PDFs in docs/downloads/
//
// - wall-planner-2027.pdf: A3 landscape season planner, every round with UK Sprint, qualifying and race times.
// - race-draw-kit-2027.pdf: A4 "pick a driver from a hat" kit for an office or family: 22 cut-out driver slips,
//   a who-drew-who sheet and a season tracker. Bragging rights only: no money, no stakes.
// The PDFs live in docs/ (not the public site) until the newsletter sign-up is switched on; see docs/downloads/README.md.
'use strict';
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');

const ROOT = path.join(__dirname, '..'); const OUT = path.join(ROOT, 'docs/downloads');
const season = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/races-2027.json'), 'utf8'));
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const font = (n, f, w = 400) => `@font-face{font-family:${n};src:url(file://${path.join(ROOT, 'src/assets/fonts', f)});font-weight:${w}}`;
const FONTS = font('Abril', 'abril-fatface.woff2') + font('Marker', 'permanent-marker.woff2') + font('Inter', 'inter-400.woff2') + font('Inter', 'inter-700.woff2', 700);
const BASE = `${FONTS}*{box-sizing:border-box}body{margin:0;background:#f3ecdc;color:#1b1a17;font:10pt/1.35 Inter,Arial,sans-serif}
.k{font:18pt Marker;color:#1f4d36;transform:rotate(-3deg);display:inline-block}h1{font:400 34pt/1 Abril,Georgia,serif;margin:1mm 0 2mm}
h1 span{background:linear-gradient(transparent 60%,rgba(255,106,19,.55) 60%,rgba(255,106,19,.55) 92%,transparent 92%)}
.foot{font-size:7.5pt;color:#5a564c;border-top:2px solid #1b1a17;padding-top:2mm}`;
const UNOFFICIAL = 'Paddock Whispers GP is an unofficial fan site. It is not associated in any way with the Formula 1 companies, the FIA, or any team or driver. F1, FORMULA ONE, FORMULA 1, GRAND PRIX and related marks are trade marks of Formula One Licensing B.V.';
const short = n => n.replace(' Grand Prix', '');
const time = s => (s || 'TBC').replace(/^\w{3} /, '');

function planner() {
  const cells = season.races.map(r => `<div class="c${r.sprint ? ' s' : ''}"><div class="rd">${r.round}</div><div class="nm">${esc(short(r.name))}</div>
<div class="row"><b>Race</b> ${esc(r.uk.race)}</div><div class="row"><b>Quali</b> ${esc(time(r.uk.qualifying))}</div>${r.sprint ? `<div class="row"><b>Sprint</b> ${esc(time(r.uk.sprint))}</div>` : ''}
<div class="win">Winner: ______________</div></div>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><style>${BASE}
@page{size:A3 landscape;margin:0}body{width:420mm;height:297mm;padding:12mm 14mm 9mm;display:flex;flex-direction:column}
.top{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid #1b1a17;padding-bottom:3mm}
.key{font-size:10pt;text-align:right}.key span{display:inline-block;width:5mm;height:5mm;background:#ff6a13;vertical-align:middle;margin-right:2mm;border:1.5px solid #1b1a17}
.g{flex:1;display:grid;grid-template-columns:repeat(6,1fr);grid-template-rows:repeat(4,1fr);gap:3mm;margin:4mm 0}
.c{border:2px solid #1b1a17;background:#ebe2cd;box-shadow:2px 2px 0 #1b1a17;padding:2mm 3mm;position:relative;display:flex;flex-direction:column}
.c.s{border-top:7px solid #ff6a13}.rd{position:absolute;right:3mm;top:1mm;font:400 22pt Abril;color:#1b1a1733}
.nm{font:400 15pt/1.05 Abril,Georgia,serif;margin:0 9mm 1.5mm 0}.row{font-size:10pt}.row b{display:inline-block;width:13mm}
.win{margin-top:auto;font-size:9pt;color:#5a564c}</style></head><body>
<div class="top"><div><span class="k">psst... stick this on the fridge</span><h1><span>The 2027 season, in UK time</span></h1>
<div>24 rounds · 10 Sprints · testing in Bahrain 24 to 27 February</div></div>
<div class="key"><span></span>Sprint weekend<br>All times UK (GMT, or BST from 28 March to 31 October)<br><b>paddockwhispers.com</b></div></div>
<div class="g">${cells}</div>
<div class="foot">Times converted to UK time from the start times published by Formula 1 (9 December 2026) and the 2027 calendar (16 September 2026). Practice and Sprint Qualifying times TBC. Times can change: check paddockwhispers.com/guides/2027-f1-calendar/ for updates. Made 30 December 2026. ${UNOFFICIAL}</div>
</body></html>`;
}

// The 2027 line-up, as in our approved grid guide (src/pages/guide-2027-grid.html).
const GRID = [['McLaren', 'Lando Norris', 'Oscar Piastri'], ['Mercedes', 'George Russell', 'Kimi Antonelli'], ['Red Bull', 'Max Verstappen', 'Isack Hadjar'], ['Ferrari', 'Charles Leclerc', 'Lewis Hamilton'], ['Williams', 'Carlos Sainz', 'Alex Albon'], ['Racing Bulls', 'Liam Lawson', 'Arvid Lindblad'], ['Aston Martin', 'Fernando Alonso', 'Lance Stroll'], ['Haas', 'Oliver Bearman', 'Rafa Câmara'], ['Audi', 'Nico Hülkenberg', 'Gabriel Bortoleto'], ['Alpine', 'Pierre Gasly', 'Franco Colapinto'], ['Cadillac', 'Sergio Pérez', 'Valtteri Bottas']];

function drawKit() {
  const drivers = GRID.flatMap(([t, a, b]) => [[a, t], [b, t]]);
  const rows = drivers.map(([d, t]) => `<tr><td>${esc(d)}</td><td>${esc(t)}</td><td></td></tr>`).join('');
  const track = season.races.map(r => `<tr><td>${r.round}</td><td>${esc(short(r.name))}</td><td>${esc(r.uk.race)}</td><td></td><td></td></tr>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><style>${BASE}
@page{size:A4;margin:0}.p{width:210mm;height:297mm;padding:13mm 14mm 10mm;position:relative;page-break-after:always;display:flex;flex-direction:column}
h1{font-size:28pt}h2{font:400 16pt Abril;margin:3mm 0 2mm}.lede{font-size:11pt;margin:0 0 3mm}
ol{margin:0 0 3mm;padding-left:6mm}li{margin-bottom:1mm}
.slips{display:grid;grid-template-columns:repeat(4,1fr);gap:0;border-top:1.5px dashed #1b1a17;border-left:1.5px dashed #1b1a17;margin-top:2mm}
.slip{border-right:1.5px dashed #1b1a17;border-bottom:1.5px dashed #1b1a17;height:30mm;padding:3mm;display:flex;flex-direction:column;justify-content:center;text-align:center;background:#ebe2cd}
.d{font:400 13pt/1.1 Abril,Georgia,serif}.t{font-size:8.5pt;color:#5a564c;margin-top:1mm}
table{border-collapse:collapse;width:100%;font-size:9.5pt}td,th{border:1px solid #1b1a17;padding:1.4mm 2mm;text-align:left}th{background:#1b1a17;color:#f3ecdc}
td:last-child{width:45mm}.track td:nth-child(4),.track td:nth-child(5){width:38mm}.foot{margin-top:auto}
.note{background:#1b1a17;color:#f3ecdc;padding:3mm 4mm;font-size:9.5pt}.note b{color:#ff6a13}</style></head><body>
<div class="p"><span class="k">psst... the office is talking about F1</span><h1><span>The 2027 race draw kit</span></h1>
<p class="lede">Everyone pulls a driver out of a hat. Whoever drew the best driver wins the season, and the glory.</p>
<div class="note"><b>Bragging rights only.</b> This kit is made for fun, with no money involved. The prize is being insufferable at the coffee machine until December.</div>
<h2>How it works</h2><ol><li>Cut out the 22 driver slips below and on the next page, fold them and put them in a hat (or a mug, or a bike helmet).</li>
<li>Everyone draws one. More than 22 people? Draw teams instead. Fewer? Some people take two.</li><li>Write who drew who on the sheet (page 3).</li>
<li>Track the results race by race on the season sheet (page 4), and crown the champion after Abu Dhabi on 12 December. Tied? Whoever's driver won more races takes it.</li></ol>
<div class="slips">${drivers.slice(0, 12).map(([d, t]) => `<div class="slip"><div class="d">${esc(d)}</div><div class="t">${esc(t)}</div></div>`).join('')}</div>
<div class="foot">Line-up as confirmed or expected at 30 December 2026 (see paddockwhispers.com/guides/2027-f1-grid/). Seats can change during a season. ${UNOFFICIAL}</div></div>
<div class="p"><h2>More slips</h2><div class="slips">${drivers.slice(12).map(([d, t]) => `<div class="slip"><div class="d">${esc(d)}</div><div class="t">${esc(t)}</div></div>`).join('')}</div>
<div class="foot">Cut along the dashed lines. paddockwhispers.com</div></div>
<div class="p"><h2>Who drew who</h2><table><thead><tr><th>Driver</th><th>Team</th><th>Drawn by</th></tr></thead><tbody>${rows}</tbody></table>
<div class="foot">paddockwhispers.com · GP news, views and gossip</div></div>
<div class="p"><h2>The season, race by race (UK times)</h2><table class="track"><thead><tr><th>Rd</th><th>Grand Prix</th><th>Race (UK)</th><th>Winner</th><th>Who drew them</th></tr></thead><tbody>${track}</tbody></table>
<div class="foot">Times from Formula 1's published start times (9 December 2026), converted to UK time. Check paddockwhispers.com for any changes. ${UNOFFICIAL}</div></div>
</body></html>`;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage();
  for (const [name, html, opts] of [['wall-planner-2027', planner(), { format: 'A3', landscape: true }], ['race-draw-kit-2027', drawKit(), { format: 'A4' }]]) {
    const tmp = path.join(OUT, `_${name}.html`); fs.writeFileSync(tmp, html);
    await p.goto('file://' + tmp); await p.evaluate(() => document.fonts.ready);
    await p.pdf({ path: path.join(OUT, `${name}.pdf`), printBackground: true, preferCSSPageSize: true, ...opts });
    fs.unlinkSync(tmp); console.log(`Saved docs/downloads/${name}.pdf`);
  }
  await b.close();
})();
