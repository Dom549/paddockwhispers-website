// Builds review pack 3 from the --drafts build. Usage: node pack2.js <repo> <out.html>
const fs = require('fs'), path = require('path');
const [repo, out] = process.argv.slice(2);
const site = 'https://paddockwhispers.com';
function body(p) {
  let h = fs.readFileSync(path.join(repo, '_site', p, 'index.html'), 'utf8');
  h = h.slice(h.indexOf('<main class="wrap">') + 19, h.lastIndexOf('</main>'));
  h = h.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '')
       .replace(/<section class="related">[\s\S]*?<\/section>/g, '')
       .replace(/<p class="share">[\s\S]*?<\/p>/g, '')
       .replace(/<form[\s\S]*?<\/form>/g, '<p class="note">[Seven-question form: champion, constructors, Bahrain winner, surprise team, number of winners, does Câmara score, Monaco Sprint verdict. Interactive in the real page.]</p>')
       .replace(/<div id="game">[\s\S]*?<\/div>/g, '<p class="note">[Join form and picks appear here once the league is switched on: display name, email, terms box, 18+/UK box, optional newsletter box.]</p>')
       .replace(/<img[^>]*>/g, '')
       .replace(/(href|src)="\//g, `$1="${site}/`);
  return h;
}
const items = [
  { n: 1, kind: 'News, Tue 5 Jan', url: '/news/gucci-alpine-name/', p: 'news/gucci-alpine-name', title: 'Signed and stamped: Alpine become Gucci Racing for 2027',
    summary: 'The FIA entry list (dated 18 December) confirms the new name, Gucci Racing Alpine Formula One Team. What changes (the name, BWT out after 115 GPs) and what does not (chassis, Mercedes engine, Gasly and Colapinto), the reported value, a Briatore quote, and the 17 February Milan livery reveal.',
    sources: 'Formula1.com (23 Dec), RacingNews365 (23 Dec), Grande Premio (27 Dec), Speedweek (22 Dec), all opened 31 Dec 2026.',
    judge: ['The "$55-60 million per year" figure is RacingNews365\'s report, labelled as such; neither side has published one.', 'The Briatore quote is from June (Monaco), as quoted by Grande Premio.'],
    date: 'Tuesday 5 January 2027, as dated.' },
  { n: 2, kind: 'News, Wed 6 Jan', url: '/news/no-number-one/', p: 'news/no-number-one', title: 'Nobody wants the number one: the 2027 grid\'s new numbers',
    summary: 'No car carries number 1 in 2027: Antonelli keeps 12 ("number one has never been a good number for me"), Norris returns to 4, and Câmara switches from 51 to 50 for his 05/05/2005 birthday. No engine supplier changes.',
    sources: 'Grande Premio (27 Dec), MotorBiscuit via Yahoo Sports (23 Dec, citing RaceFans for the Antonelli quote), RacingNews365 (23 Dec).',
    judge: ['The Antonelli quote reaches us second-hand (MotorBiscuit citing RaceFans). It is attributed that way in the text.'],
    date: 'Wednesday 6 January 2027.' },
  { n: 3, kind: 'Views, Thu 7 Jan', url: '/news/top-ten-votes-2026/', p: 'news/top-ten-votes-2026', title: 'Bosses v drivers: who ranked who in 2026\'s top ten votes',
    summary: 'Side-by-side table of the team principals\' top ten (Crash.net) and the drivers\' own anonymous vote (RacingNews365, run by Formula1.com). Both have Verstappen first ahead of champion Antonelli. Our views on Lawson\'s rise and Russell\'s low placing, and an invitation to comment.',
    sources: 'Crash.net (29 Dec), RacingNews365 (30 Dec), Grande Premio (12 Nov).',
    judge: ['The two articles differ on Leclerc and Gasly, and RacingNews365 lists Leclerc both as voting and not voting. The table shows each list as printed.', 'It is an opinion piece; the "we\'d have Russell higher" line is our view.'],
    date: 'Thursday 7 January 2027.' },
  { n: 4, kind: 'News, Fri 8 Jan', url: '/news/red-bull-2027-risk/', p: 'news/red-bull-2027-risk', title: 'Red Bull are going big for 2027',
    summary: 'Laurent Mekies says the 2027 car will carry "a large amount of risk" after Red Bull were "late to the party" in 2026, then won five of the last eight GPs. Little carryover, as Pierre Waché said.',
    sources: 'RacingNews365 (27 Dec 2026). One source only, but the quotes are the team principal\'s own words to media.',
    judge: ['Single source. If you would rather have two, I can add a second report nearer the date.'],
    date: 'Friday 8 January 2027.' },
  { n: 5, kind: 'News, Sat 9 Jan', url: '/news/verstappen-nearly-quit/', p: 'news/verstappen-nearly-quit', title: 'Verstappen: 2026 "could well" have been my last year',
    summary: 'Verstappen told Motorsport Total he seriously considered quitting over the 2026 rules ("This could well be my last year"), then the April rule changes (superclipping limit 250kW to 350kW) and Red Bull\'s upturn changed things.',
    sources: 'RacingNews365 (28 Dec 2026) reporting the Motorsport Total interview; Crash.net (29 Dec) for the vote.',
    judge: ['The source mentions who he discussed this with at home; I left that out under the private-lives rule.', 'Quotes come via RacingNews365 rather than the original German interview.'],
    date: 'Saturday 9 January 2027.' },
];
const card = it => `<section class="draft" id="d${it.n}"><div class="dh"><span class="num">${it.n}</span><span class="kind">${it.kind}</span>${it.url ? `<span class="url">${it.url}</span>` : ''}</div>
<h2 class="t">${it.title}</h2>
<div class="sum"><p><b>What it is:</b> ${it.summary}</p><p><b>Sources checked:</b> ${it.sources}</p>
<div class="judge"><b>Needs your judgement</b><ul>${it.judge.map(j => `<li>${j}</li>`).join('')}</ul></div>
<p><b>Suggested publish date:</b> ${it.date}</p></div>
${it.p ? `<details><summary>Read the full draft</summary><div class="body">${body(it.p)}</div></details>` : `<details><summary>Read the email draft</summary><div class="body"><pre>${fs.readFileSync(path.join(repo, 'docs/sponsors/email-draft.md'), 'utf8').replace(/&/g,'&amp;').replace(/</g,'&lt;')}</pre></div></details>`}
</section>`;
const all = items;
const html = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Paddock Whispers GP drafts, pack 3</title>
<meta name="claude:search" content="Third review pack of Paddock Whispers GP drafts awaiting Dominic's approval: five news and views posts for 5 to 9 January 2027 (Alpine Gucci name, 2027 driver numbers, top ten votes, Red Bull 2027 risk, Verstappen nearly quit). Each draft has a summary, sources checked, points needing his judgement and a suggested publish date.">
<link href="https://fonts.googleapis.com/css2?family=Abril+Fatface&family=DM+Serif+Display&family=Inter:wght@400;600;700&family=Permanent+Marker&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light;--bg:#f3ecdc;--bg2:#ebe2cd;--ink:#1b1a17;--mut:#5a564c;--hi:#ff6a13;--gr:#1f4d36}
*{box-sizing:border-box;min-width:0}
body{background:var(--bg);color:var(--ink);font:16.5px/1.65 Inter,system-ui,sans-serif;overflow-x:clip;margin:0}
.band{padding-block:clamp(24px,4vw,56px);padding-inline:max(5vw,16px)}
.wrap{max-width:820px;margin:0 auto}
header.band{border-bottom:3px solid var(--ink)}
.psst{font:22px 'Permanent Marker',cursive;color:var(--gr);transform:rotate(-4deg);display:inline-block}
h1{font:400 clamp(34px,6vw,52px)/1.05 'Abril Fatface',Georgia,serif;margin:.1em 0 .3em}
h2,h3{font-family:'DM Serif Display',Georgia,serif;font-weight:400}
.how{background:var(--ink);color:var(--bg);padding:18px 22px;margin:18px 0}.how b{color:var(--hi)}.how code{background:#ffffff22;padding:1px 6px}
ol.toc{list-style:none;padding:0;margin:20px 0 0;columns:2 300px;column-gap:24px}
ol.toc li{break-inside:avoid;padding:6px 0;border-bottom:1px solid #d6ccb5}ol.toc a{color:var(--ink);text-decoration:none}ol.toc span{color:var(--mut);font-size:13px;display:block}
.draft{background:var(--bg2);border:2px solid var(--ink);box-shadow:5px 5px 0 var(--ink);padding:22px clamp(16px,3vw,32px);margin:34px 0}
.dh{display:flex;gap:12px;align-items:center;flex-wrap:wrap;border-bottom:2px solid var(--ink);padding-bottom:10px;margin-bottom:6px}
.num{font:400 34px 'Abril Fatface',serif;line-height:1}.kind{font:17px 'Permanent Marker',cursive;color:var(--gr)}.url{color:var(--mut);font-size:13px;overflow-wrap:anywhere}
h2.t{font-size:clamp(24px,4vw,32px);margin:.3em 0}
.judge{background:var(--bg);border-left:6px solid var(--hi);padding:10px 16px;margin:12px 0}.judge ul{margin:6px 0 0;padding-left:20px}
details{margin-top:14px;border-top:2px dashed var(--ink);padding-top:10px}summary{cursor:pointer;font-weight:700}
.body{margin-top:10px}.body h1{font:400 clamp(26px,4.5vw,36px)/1.1 'Abril Fatface',serif}
.body table{border-collapse:collapse;width:100%;font-size:14.5px}.body td,.body th{border-bottom:1px solid #cfc4ab;padding:6px 8px;text-align:left;vertical-align:top}
.body div:has(>table){overflow-x:auto}.body a{color:var(--ink);text-decoration-color:var(--hi)}
.body .tag{font:15px 'Permanent Marker',cursive;color:var(--gr);text-decoration:none}.body .meta,.note{color:var(--mut);font-style:italic}
.body .draft-note{border:3px solid var(--hi);padding:10px 14px}
pre{white-space:pre-wrap;font:14px/1.5 Inter,system-ui,sans-serif;background:var(--bg);padding:12px}
</style></head><body>
<header class="band"><div class="wrap">
<span class="psst">psst... round three</span>
<h1>5 posts for 5 to 9 January</h1>
<p>One post a day for the week after 4 January, all from the last fortnight's real stories, every fact and quote linked. None of it is live. Prepared 31 December 2026.</p>
<div class="how"><b>How to reply:</b> in the Paddock Whispers chat, e.g. <code>approve 1-5</code> or <code>approve 1, 2, 4; change 3</code>. There's no gossip column in this pack, so no rumour ratings to check.</div>
<ol class="toc">${all.map(i => `<li><a href="#d${i.n}"><b>${i.n}.</b> ${i.title}</a> <span>${i.kind}</span></li>`).join('')}</ol>
</div></header>
<main class="band"><div class="wrap">${all.map(card).join('\n')}</div></main></body></html>`;
fs.writeFileSync(out, html);
console.log('wrote', out, html.length);
