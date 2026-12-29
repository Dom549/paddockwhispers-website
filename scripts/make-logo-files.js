// Exports the approved fanzine logo set as transparent PNGs. Run: node scripts/make-logo-files.js <outdir>
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const A = path.join(__dirname, '..', 'src', 'assets'); const out = process.argv[2] || 'logo-out';
fs.mkdirSync(out, { recursive: true });
const head = `<style>@font-face{font-family:Abril;src:url(fonts/abril-fatface.woff2)}@font-face{font-family:Marker;src:url(fonts/permanent-marker.woff2)}@font-face{font-family:Inter;src:url(fonts/inter-700.woff2);font-weight:700}html,body{margin:0;background:transparent}</style><svg width="0" height="0" style="position:absolute"><defs><filter id="rough"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="1.2"/></filter></defs></svg>`;
const stacked = (ink, hi, gr, tag = true) => `<svg width="1040" height="${tag ? 600 : 520}" viewBox="0 0 520 ${tag ? 300 : 260}"><g filter="url(#rough)"><text x="260" y="140" text-anchor="middle" font-family="Abril" font-size="78" fill="${ink}">Paddock</text><text x="260" y="222" text-anchor="middle" font-family="Abril" font-size="78" fill="${ink}">Whispers</text><path d="M86 242 C170 255,320 236,436 249" stroke="${hi}" stroke-width="8" fill="none" stroke-linecap="round"/></g><g transform="rotate(-9 100 64)"><text x="58" y="78" font-family="Marker" font-size="44" fill="${gr}">psst...</text></g>${tag ? `<text x="260" y="286" text-anchor="middle" font-family="Inter" font-weight="700" font-size="14" letter-spacing="5" fill="${ink}">GP NEWS · VIEWS · GOSSIP</text>` : ''}</svg>`;
const horizontal = (ink, hi, gr) => `<svg width="1240" height="200" viewBox="0 0 620 100"><text x="10" y="30" font-family="Marker" font-size="22" fill="${gr}" transform="rotate(-8 30 24)">psst...</text><g filter="url(#rough)"><text x="10" y="76" font-family="Abril" font-size="56" fill="${ink}">Paddock Whispers</text><path d="M12 90 C150 96,380 86,560 92" stroke="${hi}" stroke-width="6" fill="none" stroke-linecap="round"/></g></svg>`;
const icon = (bg, ink, hi, s) => `<svg width="${s}" height="${s}" viewBox="0 0 100 100"><rect width="100" height="100" fill="${bg}"/><g filter="url(#rough)"><text x="50" y="65" text-anchor="middle" font-family="Abril" font-size="46" fill="${ink}">PW</text><path d="M24 75 C40 79,62 73,78 77" stroke="${hi}" stroke-width="4.5" fill="none" stroke-linecap="round"/></g></svg>`;
const jobs = [
  ['Logo stacked - full colour.png', stacked('#1b1a17', '#ff6a13', '#1f4d36')],
  ['Logo stacked - no strapline - full colour.png', stacked('#1b1a17', '#ff6a13', '#1f4d36', false)],
  ['Logo stacked - black.png', stacked('#1b1a17', '#1b1a17', '#1b1a17')],
  ['Logo stacked - white.png', stacked('#ffffff', '#ffffff', '#ffffff')],
  ['Logo stacked - reversed (for dark backgrounds).png', stacked('#f3ecdc', '#ff6a13', '#7fc29b')],
  ['Logo horizontal - full colour.png', horizontal('#1b1a17', '#ff6a13', '#1f4d36')],
  ['Logo horizontal - black.png', horizontal('#1b1a17', '#1b1a17', '#1b1a17')],
  ['Logo horizontal - white.png', horizontal('#ffffff', '#ffffff', '#ffffff')],
  ['Icon - ink 1024.png', icon('#1b1a17', '#f3ecdc', '#ff6a13', 1024)],
  ['Icon - newsprint 1024.png', icon('#f3ecdc', '#1b1a17', '#ff6a13', 1024)],
  ['Icon - profile picture 320.png', icon('#1b1a17', '#f3ecdc', '#ff6a13', 320)],
];
(async () => {
  const b = await chromium.launch(); const tmp = path.join(A, '_render.html');
  for (const [name, svg] of jobs) {
    const p = await b.newPage(); fs.writeFileSync(tmp, `<html><head>${head}</head><body>${svg}</body></html>`);
    await p.goto('file://' + tmp); await p.waitForTimeout(350);
    await p.locator('body > svg:last-of-type').screenshot({ path: path.join(out, name), omitBackground: true }); await p.close();
  }
  fs.unlinkSync(tmp); await b.close();
})();
