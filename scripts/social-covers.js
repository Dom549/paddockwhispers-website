// Renders social cover images in the fanzine style into docs/social/. Run: node scripts/social-covers.js
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const A = path.join(__dirname, '..', 'src', 'assets'); const OUT = path.join(__dirname, '..', 'docs', 'social');
const cover = (w, h, s) => `<html><head><style>@font-face{font-family:Abril;src:url(fonts/abril-fatface.woff2)}@font-face{font-family:Marker;src:url(fonts/permanent-marker.woff2)}@font-face{font-family:Inter;src:url(fonts/inter-700.woff2);font-weight:700}body{margin:0}</style></head><body>
<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><filter id="rough"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="1.2"/></filter><filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="11"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 0.09"/></feComponentTransfer></filter></defs>
<rect width="${w}" height="${h}" fill="#f3ecdc"/>
<g transform="translate(${w / 2} ${h / 2}) scale(${s})">
<text x="-560" y="-105" font-family="Marker" font-size="56" fill="#1f4d36" transform="rotate(-9 -500 -125)">psst...</text>
<g filter="url(#rough)"><text x="0" y="40" text-anchor="middle" font-family="Abril" font-size="140" fill="#1b1a17">Paddock Whispers</text>
<path d="M-520 80 C-200 105,250 62,520 84" stroke="#ff6a13" stroke-width="14" fill="none" stroke-linecap="round"/></g>
<text x="0" y="150" text-anchor="middle" font-family="Inter" font-weight="700" font-size="28" letter-spacing="9" fill="#1b1a17">GP NEWS · VIEWS · GOSSIP</text></g>
<text x="${w - 30}" y="${h - 24}" text-anchor="end" font-family="Inter" font-weight="700" font-size="${Math.round(16 * s * 1.4)}" fill="#5d574b">An unofficial fan site</text>
<rect width="${w}" height="${h}" filter="url(#grain)"/></svg></body></html>`;
(async () => {
  const b = await chromium.launch(); const tmp = path.join(A, '_cover.html');
  for (const [name, w, h, s] of [['facebook-cover-1640x624.png', 1640, 624, 1.0], ['instagram-post-1080x1080.png', 1080, 1080, 0.85]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); fs.writeFileSync(tmp, cover(w, h, s));
    await p.goto('file://' + tmp); await p.waitForTimeout(400); await p.screenshot({ path: path.join(OUT, name) }); await p.close();
  }
  fs.unlinkSync(tmp); await b.close();
})();
