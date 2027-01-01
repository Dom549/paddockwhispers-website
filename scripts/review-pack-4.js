// Builds review pack 4 from the --drafts build. Usage: node pack2.js <repo> <out.html>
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
  { n: 1, kind: 'News, Sun 10 Jan', url: '/news/ferrari-team-boss-hunt/', p: 'news/ferrari-team-boss-hunt', title: "Ferrari's empty chair: where the hunt for a new team boss stands",
    summary: 'Vasseur resigned on 14 December ("personal reasons", nothing more said). Vigna in interim charge, Elkann leading the search, a new boss promised by March. Four linked names, each labelled a rumour with source and our rating: Horner (possible), Rivola (possible), Coletta (outside chance), Stella (don\'t hold your breath).',
    sources: 'Sky Sports (17 and 29 Dec), Formula1.com (16 Dec), Grande Premio (17 Dec), all opened 1 Jan 2027.',
    judge: ['This contains four rated rumours, so it works like a mini gossip column: please check the likelihood ratings.', 'If Ferrari name someone before 10 January, this post needs rewriting; the daily task will recheck the day before.', 'I kept Vasseur\'s reasons to "personal reasons" only, under the private-lives rule.'],
    date: 'Sunday 10 January 2027.' },
  { n: 2, kind: 'Explained, Mon 11 Jan', url: '/news/whats-new-2027-rules/', p: 'news/whats-new-2027-rules', title: "What's new for 2027: shorter races, less battery and ten Sprints",
    summary: 'Every 2027 change: electrical power 350kW to 300kW (58-42 split), races 305km to 290km (not Monaco), no three-hour cut-off, shallower rear wings, shorter plank, no gearbox homologation, ten Sprints including Monaco, Milan launch 18 Feb, Bahrain test 24-27 Feb.',
    sources: 'RaceFans (Keith Collantine, 1 Jan 2027), Crash.net (Lewis Larkam, 1 Jan 2027).',
    judge: ['Figures come from two previews rather than the FIA regulations themselves; they agree with each other.', 'Overlaps a little with the rules guide, but as a news post it is dated and links to the calendar.'],
    date: 'Monday 11 January 2027.' },
  { n: 3, kind: 'News, Tue 12 Jan', url: '/news/fourteen-drivers-out-of-contract/', p: 'news/fourteen-drivers-out-of-contract', title: 'Fourteen drivers, one year left: who is out of contract after 2027',
    summary: 'Table of the 14 drivers whose deals end after 2027 (both Mercedes drivers included) and the eight who are signed beyond it, with a pointer to the Silly Season column.',
    sources: 'RacingNews365 (Ian Parkes, 1 Jan 2027), RaceFans (1 Jan 2027).',
    judge: ['RacingNews365 says "ten teams"; its own list covers nine. The post notes this politely.', 'Single source for the contract lengths.'],
    date: 'Tuesday 12 January 2027.' },
  { n: 4, kind: 'Views, Wed 13 Jan', url: '/news/wolff-it-is-all-reset/', p: 'news/wolff-it-is-all-reset', title: 'Double champions, and Toto Wolff is already worried',
    summary: 'Wolff\'s "worrying trajectory" and "it\'s all reset" quotes, Mercedes\' 2026 numbers, The Race\'s stat that Verstappen outscored Antonelli 298 to 286 from Barcelona on, and our view that he is being honest and getting his excuses in early.',
    sources: 'Motorsport Week (James Phillips, 27 Dec), The Race (Josh Suttill, 1 Jan 2027), RacingNews365 (27 Dec).',
    judge: ['Motorsport Week contradicts itself on Qatar (calls it a drop-off, while Wolff calls it exceptionally good). I went with Wolff\'s own words.', 'Opinion piece: the "excuses in early" line is ours.'],
    date: 'Wednesday 13 January 2027.' },
  { n: 5, kind: 'News, Thu 14 Jan', url: '/news/alonso-dakar-verstappen-daytona/', p: 'news/alonso-dakar-verstappen-daytona', title: 'No winter break: Alonso takes on the Dakar, Verstappen heads to Daytona',
    summary: 'Alonso in Aston Martin\'s three-car Dakar entry (9-23 Jan, Portugal to Morocco, navigator Marc Coma), Verstappen at the Daytona 24 Hours in a Mercedes-AMG GT3 with Gounon and Juncadella, race start 6.40pm UK on Sat 30 Jan. Quotes from both.',
    sources: 'RACER and Autosport (17 Nov 2026) for the Dakar; Autosport and RacingNews365 (2 Dec 2026) for Daytona.',
    judge: ['By 14 January the Dakar is mid-rally. The post avoids results, but you may want a line on how Alonso is doing; the daily task can add one with a source on the day before.', 'Autosport says GTD Pro class, RacingNews365 says GTD, so I left the class out.'],
    date: 'Thursday 14 January 2027.' },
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
<title>Paddock Whispers GP drafts, pack 4</title>
<meta name="claude:search" content="Fourth review pack of Paddock Whispers GP drafts awaiting Dominic's approval: five news, views and explainer posts for 10 to 14 January 2027 (Ferrari team boss hunt, 2027 rule changes, drivers out of contract after 2027, Toto Wolff's worry, Alonso Dakar and Verstappen Daytona). Each draft has a summary, sources checked, points needing his judgement and a suggested publish date.">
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
<span class="psst">psst... round four</span>
<h1>5 posts for 10 to 14 January</h1>
<p>One post a day for 10 to 14 January, from the latest real stories, every fact and quote linked. None of it is live. Prepared 1 January 2027.</p>
<div class="how"><b>How to reply:</b> in the Paddock Whispers chat, e.g. <code>approve 1-5</code> or <code>approve 1, 2, 4; change 3</code>. Post 1 carries four rated rumours about Ferrari's next team boss, so please check those ratings.</div>
<ol class="toc">${all.map(i => `<li><a href="#d${i.n}"><b>${i.n}.</b> ${i.title}</a> <span>${i.kind}</span></li>`).join('')}</ol>
</div></header>
<main class="band"><div class="wrap">${all.map(card).join('\n')}</div></main></body></html>`;
fs.writeFileSync(out, html);
console.log('wrote', out, html.length);
