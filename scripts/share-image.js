// Makes a 1200x630 fanzine-style share image for a post.
// Run: node scripts/share-image.js <file-name.png> "<kicker>" "<headline>" ["<small print>"]
// Saves to src/assets/share/<file-name.png>; set og_image: /assets/share/<file-name.png> in the post.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const [name, kicker, headline, small = ''] = process.argv.slice(2);
if (!name || !headline) { console.log('Usage: node scripts/share-image.js <file.png> "<kicker>" "<headline>" ["<small print>"]'); process.exit(1); }
const A = path.join(__dirname, '..', 'src', 'assets'); const OUT = path.join(A, 'share'); fs.mkdirSync(OUT, { recursive: true });
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const size = headline.length > 60 ? 70 : headline.length > 38 ? 84 : 100;
const html = `<html><head><style>@font-face{font-family:Abril;src:url(fonts/abril-fatface.woff2)}@font-face{font-family:Marker;src:url(fonts/permanent-marker.woff2)}@font-face{font-family:Inter;src:url(fonts/inter-700.woff2);font-weight:700}
body{margin:0;width:1200px;height:630px;background:#f3ecdc;position:relative;overflow:hidden;font-family:Inter}
.k{position:absolute;left:70px;top:58px;font:44px Marker;color:#1f4d36;transform:rotate(-4deg)}
.h{position:absolute;left:70px;right:70px;top:150px;font:${size}px/1.05 Abril;color:#1b1a17;filter:url(#rough)}
.h span{background:linear-gradient(transparent 62%,rgba(255,106,19,.55) 62%,rgba(255,106,19,.55) 92%,transparent 92%)}
.s{position:absolute;left:70px;bottom:52px;font-weight:700;font-size:22px;letter-spacing:.04em;color:#5d574b;max-width:760px}
.b{position:absolute;right:56px;bottom:40px;background:#1b1a17;color:#f3ecdc;font:44px Abril;padding:10px 22px;transform:rotate(-2deg)}
.g{position:absolute;inset:0}</style></head><body>
<svg width="0" height="0" style="position:absolute"><defs><filter id="rough"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="1.2"/></filter><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="11"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 0.09"/></feComponentTransfer></filter></defs></svg>
<div class="k">${esc(kicker || 'psst...')}</div><div class="h"><span>${esc(headline)}</span></div><div class="s">${esc(small)}</div><div class="b">PW</div>
<svg class="g" width="1200" height="630"><rect width="1200" height="630" filter="url(#grain)"/></svg></body></html>`;
(async () => {
  const tmp = path.join(A, '_share.html'); fs.writeFileSync(tmp, html);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.goto('file://' + tmp); await p.waitForTimeout(400); await p.screenshot({ path: path.join(OUT, name) });
  await b.close(); fs.unlinkSync(tmp); console.log('Saved src/assets/share/' + name);
})();
