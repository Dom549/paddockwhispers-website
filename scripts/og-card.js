#!/usr/bin/env node
// Fanzine article image generator: headline, kicker and an original hand-drawn cartoon motif per category.
// Makes two sizes: 1200x630 (link card / og:image) and 1080x1350 (Instagram portrait).
//
//   node scripts/og-card.js src/posts/2027-01-13-silly-season-column-1.md   one post or page (reads its front matter)
//   node scripts/og-card.js --all                                            every post and guide
//   node scripts/og-card.js --name my-card --category Gossip --headline "..." [--kicker "..."] [--small "..."]
//
// Front matter it reads: title (or card_headline to override), category (posts), card_kicker, card_small.
// Guides (src/pages/guide-*.html) count as category Explained.
// Saves src/assets/cards/<name>.png and src/assets/cards/<name>-portrait.png.
// Then set og_image: /assets/cards/<name>.png (and ig_image: /assets/cards/<name>-portrait.png) in the front matter.
'use strict';
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');

const ROOT = path.join(__dirname, '..'); const A = path.join(ROOT, 'src/assets'); const OUT = path.join(A, 'cards');
const args = process.argv.slice(2);
const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const SMALL = { News: 'The real stories, short and sourced', Views: 'Opinions, not tips', Gossip: 'Rumours, sourced and rated', Explained: 'How F1 works, without the jargon', Ratings: 'Marks out of ten, no hard feelings' };

// Original motifs: simple ink-and-orange cartoons drawn in a 300x300 box. No logos, no real people, no cars from photos.
const ink = '#1b1a17', hi = '#ff6a13', green = '#1f4d36', paper = '#f3ecdc';
const S = `stroke="${ink}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"`;
const THEME = { News: { bg: paper, fg: ink, k: green, sw: hi, u: '#8a8373' }, Gossip: { bg: green, fg: paper, k: hi, sw: hi, u: '#b9c9bd' }, Views: { bg: ink, fg: paper, k: hi, sw: hi, u: '#a39d8f' }, Explained: { bg: hi, fg: ink, k: ink, sw: ink, u: '#5c2a0a' }, Ratings: { bg: paper, fg: ink, k: green, sw: hi, u: '#8a8373' } };
const MOTIFS = {
  // A megaphone with shout lines
  News: `<g transform="rotate(-12 150 150)"><path d="M70 125 L180 75 L180 225 L70 175 Z" fill="${hi}" ${S}/><rect x="40" y="122" width="34" height="56" rx="8" fill="${paper}" ${S}/><path d="M92 178 L108 232 L134 226 L124 188" fill="${paper}" ${S}/><path d="M205 110 L245 88 M210 150 L262 150 M205 190 L245 212" fill="none" ${S}/></g>`,
  // A speech bubble with an exclamation and question mark
  Views: `<g transform="rotate(5 150 150)"><path d="M40 70 Q40 40 70 40 L235 40 Q262 40 262 70 L262 170 Q262 200 235 200 L130 200 L82 250 L92 200 L70 200 Q40 200 40 170 Z" fill="${hi}" ${S}/><text x="150" y="160" text-anchor="middle" font-family="Abril" font-size="120" fill="${ink}">!?</text></g>`,
  // Two cupped hands around a whisper, with "psst"
  Gossip: `<g transform="rotate(-6 150 150)"><path d="M150 50 C222 50 252 120 222 170 C204 200 190 205 188 238 C186 272 140 280 124 252" fill="${hi}" ${S}/><path d="M160 100 C200 98 214 140 190 160 C176 172 168 160 178 148" fill="none" ${S}/><path d="M96 120 Q78 150 96 180 M66 100 Q36 150 66 200" fill="none" ${S}/><text x="20" y="62" font-family="Marker" font-size="50" fill="${green}" transform="rotate(-10 20 62)">psst</text></g>`,
  // A light bulb with a spark
  Explained: `<g transform="rotate(8 150 150)"><path d="M150 40 C90 40 62 92 80 140 C92 172 115 182 118 214 L182 214 C185 182 208 172 220 140 C238 92 210 40 150 40 Z" fill="${hi}" ${S}/><path d="M122 236 L178 236 M130 258 L170 258" fill="none" ${S}/><path d="M132 160 L150 120 L168 160" fill="none" ${S}/><path d="M40 60 L58 74 M262 60 L244 74 M150 6 L150 22" fill="none" ${S}/></g>`,
  // A judge's scorecard paddle
  Ratings: `<g transform="rotate(-8 150 150)"><rect x="70" y="30" width="160" height="150" rx="14" fill="${paper}" ${S}/><text x="150" y="140" text-anchor="middle" font-family="Abril" font-size="100" fill="${ink}">10</text><rect x="134" y="180" width="32" height="96" rx="8" fill="${hi}" ${S}/><path d="M244 60 l10 -22 l10 22 l22 4 l-16 16 l4 22 l-20 -11 l-20 11 l4 -22 l-16 -16 Z" fill="${hi}" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/></g>`,
};

function page({ headline, kicker, small, category }, w, h) {
  const portrait = h > w;
  const len = headline.length;
  const size = portrait ? (len > 70 ? 88 : len > 45 ? 100 : 116) : (len > 70 ? 64 : len > 48 ? 72 : len > 32 ? 84 : 96);
  const motif = MOTIFS[category] || MOTIFS.News; const t = THEME[category] || THEME.News;
  let art = motif;
  if (t.bg === ink || t.bg === green) art = art.split(`stroke="${ink}"`).join(`stroke="${paper}"`);
  if (t.bg === hi) art = art.split(`fill="${hi}"`).join(`fill="${paper}"`);
  return `<html><head><style>@font-face{font-family:Abril;src:url(fonts/abril-fatface.woff2)}@font-face{font-family:Marker;src:url(fonts/permanent-marker.woff2)}@font-face{font-family:Inter;src:url(fonts/inter-700.woff2);font-weight:700}
body{margin:0;width:${w}px;height:${h}px;background:${t.bg};position:relative;overflow:hidden;font-family:Inter}
.k{position:absolute;left:${portrait ? 70 : 70}px;top:${portrait ? 90 : 58}px;font:${portrait ? 56 : 44}px Marker;color:${t.k};transform:rotate(-4deg);transform-origin:left}
.h{position:absolute;left:70px;${portrait ? 'right:70px;top:600px' : 'width:790px;top:136px'};font:${size}px/1.08 Abril;color:${t.fg}}
.h::after{content:'';display:block;width:${portrait ? 260 : 200}px;height:${portrait ? 16 : 13}px;margin-top:${portrait ? 26 : 20}px;background:${t.sw};border-radius:8px;transform:rotate(-1.5deg)}
.m{position:absolute;${portrait ? 'right:90px;top:170px;width:380px;height:380px' : 'right:70px;top:120px;width:300px;height:300px'};filter:url(#rough)}
.s{position:absolute;left:70px;bottom:${portrait ? 78 : 52}px;font-weight:700;font-size:${portrait ? 28 : 22}px;letter-spacing:.04em;color:${t.u};max-width:${portrait ? 700 : 760}px}
.b{position:absolute;right:56px;bottom:${portrait ? 60 : 40}px;background:${t.fg};color:${t.bg};font:${portrait ? 56 : 44}px Abril;padding:10px 22px;transform:rotate(-2deg)}
.u{position:absolute;right:58px;top:${portrait ? 40 : 30}px;font-weight:700;font-size:${portrait ? 18 : 15}px;letter-spacing:.08em;color:${t.u};text-transform:uppercase}
.g{position:absolute;inset:0}</style></head><body>
<svg width="0" height="0" style="position:absolute"><defs><filter id="rough"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="1.6"/></filter><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="11"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 0.09"/></feComponentTransfer></filter></defs></svg>
<div class="u">paddockwhispers.com · unofficial fan site</div>
<svg class="m" viewBox="0 0 300 300">${art}</svg>
<div class="k">${esc(kicker)}</div><div class="h">${esc(headline)}</div><div class="s">${esc(small)}</div><div class="b">PW</div>
<svg class="g" width="${w}" height="${h}"><rect width="${w}" height="${h}" filter="url(#grain)"/></svg></body></html>`;
}

function fromFile(file) {
  const text = fs.readFileSync(file, 'utf8');
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/); const data = {};
  if (m) for (const line of m[1].split(/\r?\n/)) { const kv = line.match(/^([A-Za-z_]+)\s*:\s*(.*)$/); if (kv) data[kv[1]] = kv[2].trim().replace(/^["'](.*)["']$/, '$1'); }
  const isGuide = /guide-/.test(path.basename(file));
  const category = isGuide ? 'Explained' : (data.category || 'News');
  const name = path.basename(file).replace(/\.(md|html)$/, '');
  return { name, category, headline: data.card_headline || data.title, kicker: data.card_kicker || (isGuide ? 'The guide' : category), small: data.card_small || SMALL[category] || '' };
}

async function make(browser, job) {
  fs.mkdirSync(OUT, { recursive: true });
  const tmp = path.join(A, '_card.html');
  for (const [w, h, suffix] of [[1200, 630, ''], [1080, 1350, '-portrait']]) {
    const p = await browser.newPage({ viewport: { width: w, height: h } });
    fs.writeFileSync(tmp, page(job, w, h)); await p.goto('file://' + tmp); await p.waitForTimeout(400);
    // Shrink the headline if it would run into the small print
    await p.evaluate(() => { const hd = document.querySelector('.h'), s = document.querySelector('.s'); let fs = parseFloat(getComputedStyle(hd).fontSize);
      while (hd.getBoundingClientRect().bottom > s.getBoundingClientRect().top - 24 && fs > 30) { fs -= 3; hd.style.fontSize = fs + 'px'; } });
    await p.screenshot({ path: path.join(OUT, `${job.name}${suffix}.png`) }); await p.close();
    console.log(`Saved src/assets/cards/${job.name}${suffix}.png`);
  }
  fs.unlinkSync(tmp);
}

(async () => {
  let jobs = [];
  if (args.includes('--all')) {
    for (const f of fs.readdirSync(path.join(ROOT, 'src/posts')).filter(f => f.endsWith('.md'))) jobs.push(fromFile(path.join(ROOT, 'src/posts', f)));
    for (const f of fs.readdirSync(path.join(ROOT, 'src/pages')).filter(f => /^guide-.*\.html$/.test(f))) jobs.push(fromFile(path.join(ROOT, 'src/pages', f)));
  } else if (opt('--headline')) {
    const category = opt('--category') || 'News';
    jobs.push({ name: opt('--name') || 'card', category, headline: opt('--headline'), kicker: opt('--kicker') || category, small: opt('--small') || SMALL[category] || '' });
  } else if (args[0] && fs.existsSync(args[0])) jobs.push(fromFile(args[0]));
  else { console.log('Usage: node scripts/og-card.js <post or guide file> | --all | --name n --category C --headline "..."'); process.exit(1); }
  const b = await chromium.launch();
  for (const j of jobs) await make(b, j);
  await b.close();
})();
