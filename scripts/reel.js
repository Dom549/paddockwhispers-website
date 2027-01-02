#!/usr/bin/env node
// Short vertical video generator for Reels: 1080x1920 MP4, 10 to 15 seconds, silent.
// Original graphics only: our fanzine type, colours and cartoon marks. No footage, no photos, no music.
//
//   node scripts/reel.js --results bahrain [race|sprint|qualifying]   from a results-engine file (src/data/results-<season>/)
//   node scripts/reel.js --ratings src/posts/2027-03-15-bahrain-driver-ratings.md   from a driver ratings post
//   node scripts/reel.js --spec my-reel.json                          from a hand-made spec (format below)
//   options: --out <file.mp4> (default docs/social/reels/<name>.mp4), --data <dir> (results folder), --seconds 13
//
// Spec format:
//   { "name": "file-name", "kicker": "Driver ratings", "title": "Bahrain GP 2027",
//     "rows": [ { "pos": "1", "main": "Driver name", "sub": "Team", "value": "9/10" }, ... up to 10 ],
//     "captions": [ "Line shown first", "Line shown second", "Line shown third" ],
//     "small": "Source line shown under the list" }
// Captions are burned in (Reels plays muted by default), so keep each one under about 40 characters.
'use strict';
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const os = require('os');
const { execFileSync } = require('child_process');
const { SESSIONS } = require('./lib/results');

const ROOT = path.join(__dirname, '..'); const A = path.join(ROOT, 'src/assets');
const args = process.argv.slice(2);
const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const FPS = 30, W = 1080, H = 1920;
const SECONDS = Math.min(15, Math.max(10, Number(opt('--seconds')) || 13));

function specFromResults(slug, session = 'race') {
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/results-config.json'), 'utf8'));
  const dir = opt('--data') || path.join(ROOT, 'src/data', `results-${cfg.season}`);
  const stored = JSON.parse(fs.readFileSync(path.join(dir, `${slug}.json`), 'utf8'));
  const sess = stored.sessions[session]; if (!sess) throw new Error(`No ${session} results for ${slug}`);
  const rows = sess.rows.slice(0, 10).map(r => ({ pos: String(r.pos), main: r.driver, sub: r.team, value: session === 'qualifying' ? (r.best || '') : (r.pos === 1 ? 'Winner' : (r.time || '')) }));
  const w = sess.rows[0];
  return { name: `${stored.season}-${slug}-${session}`, kicker: `${SESSIONS[session].label} result`, title: `${stored.name.replace(' Grand Prix', ' GP')} ${stored.season}`, rows,
    captions: [`${SESSIONS[session].label}: the top 10`, session === 'qualifying' ? `${w.driver} on pole` : `${w.driver} takes it`, 'Full story at paddockwhispers.com'],
    small: 'Provisional result. Data: Jolpica F1 API (unofficial).' };
}

function specFromRatings(file) {
  const text = fs.readFileSync(file, 'utf8');
  const title = (text.match(/^title:\s*"?(.*?)"?\s*$/m) || [])[1] || 'Driver ratings';
  const rows = [...text.matchAll(/^###\s+(.+?),\s+(.+?):\s*(\d+(?:\.\d)?)\/10\s*$/gm)].map(m => ({ main: m[1], sub: m[2], value: `${m[3]}/10`, n: Number(m[3]) }));
  if (!rows.length) throw new Error('No "### Driver, Team: n/10" headings found');
  const top = [...rows].sort((a, b) => b.n - a.n).slice(0, 10).map((r, i) => ({ pos: String(i + 1), ...r }));
  const gp = title.split(' driver ratings')[0];
  return { name: path.basename(file, '.md'), kicker: 'Driver ratings', title: gp, rows: top,
    captions: ['Our top 10 drivers, rated', `${top[0].main} tops our marks`, 'Agree? Tell us in the comments'],
    small: 'Ratings are our opinion. Results from the official classification.' };
}

function html(spec) {
  const rows = spec.rows.slice(0, 10);
  return `<html><head><style>@font-face{font-family:Abril;src:url(fonts/abril-fatface.woff2)}@font-face{font-family:Marker;src:url(fonts/permanent-marker.woff2)}@font-face{font-family:Inter;src:url(fonts/inter-700.woff2);font-weight:700}
*{box-sizing:border-box}body{margin:0;width:${W}px;height:${H}px;background:#f3ecdc;position:relative;overflow:hidden;font-family:Inter;font-weight:700;color:#1b1a17}
#k{position:absolute;left:80px;top:170px;font:64px Marker;color:#1f4d36;transform-origin:left}
#t{position:absolute;left:80px;right:80px;top:260px;font:104px/1.02 Abril}
#t::after{content:'';display:block;width:260px;height:14px;margin-top:14px;background:#ff6a13;border-radius:7px;transform:rotate(-1.5deg)}
#list{position:absolute;left:80px;right:80px;top:522px;margin:0;padding:0;list-style:none}
#list li{display:flex;align-items:baseline;gap:22px;font-size:40px;line-height:1;padding:8px 0;border-bottom:3px dashed rgba(27,26,23,.25)}
#list b{font:52px Abril;min-width:1.5em}#list li:first-child b{color:#ff6a13}
.m{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.s{display:block;font-size:22px;color:#5d574b;margin-top:6px}
.v{font-size:36px;color:#1b1a17;white-space:nowrap}
#small{position:absolute;left:80px;right:80px;top:1530px;font-size:24px;color:#5d574b}
#cap{position:absolute;left:60px;right:60px;bottom:150px;text-align:center}
#cap span{display:inline-block;background:#1b1a17;color:#f3ecdc;font-size:48px;padding:16px 28px;transform:rotate(-1.5deg)}
#end{position:absolute;inset:0;background:#f3ecdc;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0}
#end .p{font:80px Marker;color:#1f4d36;transform:rotate(-8deg);margin:0 0 -10px -420px}
#end .n{font:150px/1 Abril;text-align:center}
#end .l{width:760px;height:18px;background:#ff6a13;border-radius:9px;margin:46px 0 40px;transform:rotate(-1deg)}
#end .u{font-size:46px;letter-spacing:.02em}#end .o{font-size:26px;color:#5d574b;margin-top:22px}
.g{position:absolute;inset:0;pointer-events:none}</style></head><body>
<svg width="0" height="0" style="position:absolute"><defs><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="11"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 0.09"/></feComponentTransfer></filter></defs></svg>
<div id="k">${esc(spec.kicker)}</div><div id="t">${esc(spec.title)}</div>
<ol id="list">${rows.map(r => `<li><b>${esc(r.pos)}</b><span class="m">${esc(r.main)}<span class="s">${esc(r.sub)}</span></span><span class="v">${esc(r.value)}</span></li>`).join('')}</ol>
<div id="small">${esc(spec.small || '')}</div>
<div id="cap"><span></span></div>
<div id="end"><div class="p">psst...</div><div class="n">Paddock<br>Whispers</div><div class="l"></div><div class="u">paddockwhispers.com</div><div class="o">An unofficial fan site</div></div>
<svg class="g" width="${W}" height="${H}"><rect width="${W}" height="${H}" filter="url(#grain)"/></svg>
<script>
const CAPS = ${JSON.stringify(spec.captions || [])}, TOTAL = ${SECONDS};
const ease = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
const lis = [...document.querySelectorAll('#list li')];
window.draw = t => {
  const L = document.getElementById('list'); document.getElementById('small').style.top = (L.offsetTop + L.offsetHeight + 18) + 'px';
  const k = document.getElementById('k'), ti = document.getElementById('t');
  const a = ease(t / 0.5); k.style.opacity = a; k.style.transform = 'rotate(-4deg) translateX(' + (-60 * (1 - a)) + 'px)';
  const b = ease((t - 0.2) / 0.6); ti.style.opacity = b; ti.style.transform = 'scale(' + (1.25 - 0.25 * b) + ')'; ti.style.transformOrigin = 'left top';
  const listStart = 1.2, endStart = TOTAL - 2.5, gap = Math.min(0.55, (endStart - listStart - 2) / Math.max(1, lis.length));
  // Reveal from 10th up to the winner, so the top spot lands last
  lis.forEach((li, i) => { const order = lis.length - 1 - i; const c = ease((t - listStart - order * gap) / 0.35);
    li.style.opacity = c; li.style.transform = 'translateX(' + (80 * (1 - c)) + 'px)' + (i === 0 && c >= 1 ? ' scale(' + (1 + 0.04 * Math.max(0, 1 - (t - listStart - order * gap - 0.35) / 0.4)) + ')' : ''); });
  document.getElementById('small').style.opacity = ease((t - listStart - lis.length * gap) / 0.4);
  const capSpan = document.querySelector('#cap span'); const per = endStart / Math.max(1, CAPS.length);
  const ci = Math.min(CAPS.length - 1, Math.floor(t / per)); const local = t - ci * per;
  capSpan.textContent = CAPS[ci] || ''; capSpan.style.opacity = CAPS.length ? ease(local / 0.25) * (t < endStart ? 1 : 0) : 0;
  const e = ease((t - endStart) / 0.4); const end = document.getElementById('end'); end.style.opacity = e;
  end.querySelector('.n').style.transform = 'scale(' + (0.85 + 0.15 * ease((t - endStart - 0.1) / 0.5)) + ')';
};
</script></body></html>`;
}

(async () => {
  let spec;
  if (opt('--results')) { const i = args.indexOf('--results'); const sess = args[i + 2] && !args[i + 2].startsWith('--') ? args[i + 2] : 'race'; spec = specFromResults(opt('--results'), sess); }
  else if (opt('--ratings')) spec = specFromRatings(opt('--ratings'));
  else if (opt('--spec')) spec = JSON.parse(fs.readFileSync(opt('--spec'), 'utf8'));
  else { console.log('Usage: node scripts/reel.js --results <slug> [session] | --ratings <post.md> | --spec <file.json> [--out file.mp4]'); process.exit(1); }
  const out = opt('--out') || path.join(ROOT, 'docs/social/reels', `${spec.name || 'reel'}.mp4`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const frames = fs.mkdtempSync(path.join(os.tmpdir(), 'pw-reel-'));
  const tmp = path.join(A, '_reel.html'); fs.writeFileSync(tmp, html(spec));
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: W, height: H } });
  await p.goto('file://' + tmp); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  const n = SECONDS * FPS;
  for (let f = 0; f < n; f++) {
    await p.evaluate(t => window.draw(t), f / FPS);
    await p.screenshot({ path: path.join(frames, `f${String(f).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 92 });
  }
  await b.close(); fs.unlinkSync(tmp);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(frames, 'f%04d.jpg'),
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', out]);
  fs.rmSync(frames, { recursive: true, force: true });
  console.log(`Saved ${path.relative(ROOT, out)} (${SECONDS}s, ${W}x${H}, silent)`);
})();
