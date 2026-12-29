// Renders favicons and the default share image in the fanzine style. Run: node scripts/make-icons.js
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const A = path.join(__dirname, '..', 'src', 'assets');
const font = f => 'fonts/' + f;
const tmp = path.join(A, '_render.html');
const load = async (p, html) => { fs.writeFileSync(tmp, html); await p.goto('file://' + tmp); await p.waitForTimeout(400); };
const head = `<style>@font-face{font-family:Abril;src:url(${font('abril-fatface.woff2')})}@font-face{font-family:Marker;src:url(${font('permanent-marker.woff2')})}@font-face{font-family:Inter;src:url(${font('inter-700.woff2')});font-weight:700}body{margin:0}</style>
<svg width="0" height="0" style="position:absolute"><defs><filter id="rough"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="1.2"/></filter><filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="11"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 0.09"/></feComponentTransfer></filter></defs></svg>`;
const icon = s => `<html><head>${head}</head><body><svg width="${s}" height="${s}" viewBox="0 0 100 100"><rect width="100" height="100" fill="#1b1a17"/><g filter="url(#rough)"><text x="50" y="65" text-anchor="middle" font-family="Abril" font-size="46" fill="#f3ecdc">PW</text><path d="M24 75 C40 79,62 73,78 77" stroke="#ff6a13" stroke-width="4.5" fill="none" stroke-linecap="round"/></g></svg></body></html>`;
const share = `<html><head>${head}</head><body><svg width="1200" height="630" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="#f3ecdc"/><g filter="url(#rough)"><text x="600" y="300" text-anchor="middle" font-family="Abril" font-size="150" fill="#1b1a17">Paddock</text><text x="600" y="455" text-anchor="middle" font-family="Abril" font-size="150" fill="#1b1a17">Whispers</text><path d="M250 492 C430 515,800 478,950 500" stroke="#ff6a13" stroke-width="16" fill="none" stroke-linecap="round"/></g><text x="300" y="150" font-family="Marker" font-size="80" fill="#1f4d36" transform="rotate(-9 380 130)">psst...</text><text x="600" y="570" text-anchor="middle" font-family="Inter" font-weight="700" font-size="28" letter-spacing="9" fill="#1b1a17">GP NEWS · VIEWS · GOSSIP</text><rect width="1200" height="630" filter="url(#grain)"/></svg></body></html>`;
(async () => {
  const b = await chromium.launch();
  for (const [s, name] of [[512, 'icon-512.png'], [180, 'icon-180.png'], [32, 'favicon-32.png']]) {
    const p = await b.newPage({ viewport: { width: s, height: s } });
    await load(p, icon(s)); await p.screenshot({ path: path.join(A, name) }); await p.close();
  }
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await load(p, share); await p.screenshot({ path: path.join(A, 'share-default.png') });
  await b.close(); fs.unlinkSync(tmp);
})();
