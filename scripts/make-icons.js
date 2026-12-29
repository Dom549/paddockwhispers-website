// Renders favicons and the default share image from src/assets/logo-icon.svg. Run: node scripts/make-icons.js
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const A = path.join(__dirname, '..', 'src', 'assets');
const svg = fs.readFileSync(path.join(A, 'logo-icon.svg'), 'utf8');
const icon = s => `<html><body style="margin:0"><div style="width:${s}px;height:${s}px;background:#14163A;display:flex;align-items:center;justify-content:center"><div style="width:${s * 0.82}px">${svg}</div></div></body></html>`;
const share = `<html><head><link href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@1,800&family=Poppins:ital,wght@0,600;1,600&display=swap" rel="stylesheet"></head><body style="margin:0"><div style="width:1200px;height:630px;background:#14163A;display:flex;align-items:center;justify-content:center;gap:48px;font-family:Poppins"><div style="width:380px">${svg}</div><div><div style="font:italic 800 96px Montserrat;color:#FFF6E9;line-height:1">PADDOCK</div><div style="font:italic 600 84px Poppins;color:#FF4F6D;line-height:1.1">whispers</div><div style="font:600 30px Poppins;color:#FFC23C;margin-top:18px">GP news, views and gossip</div></div></div></body></html>`;
(async () => {
  const b = await chromium.launch();
  for (const [s, name] of [[512, 'icon-512.png'], [180, 'icon-180.png'], [32, 'favicon-32.png']]) {
    const p = await b.newPage({ viewport: { width: s, height: s } });
    await p.setContent(icon(s)); await p.screenshot({ path: path.join(A, name) }); await p.close();
  }
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.setContent(share, { waitUntil: 'networkidle' }); await p.screenshot({ path: path.join(A, 'share-default.png') });
  await b.close();
})();
