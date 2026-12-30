// Builds review pack 2 from the --drafts build. Usage: node pack2.js <repo> <out.html>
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
  { n: 1, kind: 'Guide', url: '/guides/2027-f1-car-launches/', p: 'guides/2027-f1-car-launches', title: '2027 F1 car launch and livery calendar',
    summary: 'Every launch date announced so far: Williams 8 Feb (London), Ferrari SF-27, Alpine A527 and a Red Bull party on 17 Feb, then all 11 teams at F1 The Show in Milan on 18 Feb, the free Milan Fan Festival 18 to 20 Feb, and Bahrain testing 24 to 27 Feb. Seven teams are marked TBC. The dates live in src/data/launches-2027.json, so a task can update the page as teams announce.',
    sources: 'Formula1.com and Williams (4 Sept 2026), Autosport (16 Dec), GPblog (25 Dec), Grande Premio and F1 in Generale (22 Dec). Re-searched on 30 Dec and found no new team dates.',
    judge: ['Red Bull is shown as "unconfirmed": a Milan party is announced, but not whether the RB23 will be there.', 'The Williams car name is "reported as FW50", not confirmed by the team.', 'It overlaps with the approved launch-dates post (now going live on 31 December). The guide is the page we keep updating, and the post is a snapshot. Fine to have both, or you could drop the post.'],
    date: 'Publish now and update weekly until 18 February.' },
  { n: 2, kind: 'Gossip, 27 Jan', url: '/news/silly-season-column-2/', p: 'news/silly-season-column-2', title: 'Silly Season, part two',
    summary: 'The second gossip column, with five items, each labelled and rated: Leclerc and a reported Aston Martin offer from 2025 ("don\'t hold your breath"), Hamilton\'s 2028 option (likely), a long Mercedes deal for Antonelli (likely, at some point), Binotto\'s "maybe that has even already happened" on Hülkenberg (possible, leaning likely), and Cadillac\'s open 2028 seat (very likely; Herta getting it: possible). Every quote is attributed to a named, linked outlet.',
    sources: 'Grande Premio (30 Dec 2026, contracts checked 28 Dec): the 14-of-22 figure and the Brundle, Binotto, Towriss and Auto Motor und Sport items. TheJudge13 (30 Dec), RACER (24 Dec), Sky Sports (31 Aug).',
    judge: ['<b>Gossip column: it needs your explicit "approved".</b>', 'The Leclerc item is the weakest. TheJudge13 is a blog that relays Italian press reports and calls the story speculation itself. It is labelled "don\'t hold your breath", but you may prefer to cut it.', 'The line "Leclerc signed a new multi-year deal with Ferrari in 2026" has no source of its own in the list. I\'ll add one, or cut the line, before publishing.', 'The figure "14 of the 22 drivers" is as of 28 December. It is dated 27 January, so I\'ll recheck the contract news that week.'],
    date: 'Wednesday 27 January 2027, as dated.' },
  { n: 3, kind: 'Page', url: '/poll/2027-season/', p: 'poll/2027-season', title: 'Fan poll: your 2027 season predictions',
    summary: 'A seven-question just-for-fun card (champion, constructors, Bahrain winner, surprise team, number of winners, does Câmara score, Monaco Sprint verdict). Answers are saved only in the reader\'s own browser and nothing is sent to us. There is a copy-to-share button for social.',
    sources: 'Driver and team list from the approved 2027 grid guide.',
    judge: ['<b>One wording fix before publishing:</b> the page says "In March we\'ll look back and see who was right" and "Fan results will be shared once the predictor league is running". Picks never leave the reader\'s browser, so we have no results to share, and season calls won\'t "move over" to the league automatically. I suggest changing these to "screenshot or share your card, and we\'ll compare notes in March". Say if you\'re happy for me to make that change.', 'Or skip the poll altogether and point people to the Predictor League once it\'s live.'],
    date: 'As soon as it's approved (the site is now live), so it runs until Bahrain on 14 March.' },
  { n: 4, kind: 'Page', url: '/predictor-league/', p: 'predictor-league', title: 'The Paddock Whispers Predictor League',
    summary: 'The free season-long game: pick the top three before qualifying, with 3, 1 and 2 bonus points (11 a race at most), season, race and monthly tables, mini-leagues with six-letter codes, a "Prize to be announced" slot, and a clear small print block (free, one entry, 18+ and UK for prizes, separate unticked newsletter box). Until the Worker is switched on, the page shows "Watch this space".',
    sources: 'No outside facts beyond the 2027 calendar. Free entry only, as you set out (no pool betting).',
    judge: ['<b>Don\'t publish it on its own yet.</b> It links to the terms (item 5, not yet checked by a solicitor). It also links to the privacy notice, which is live but says the site collects no personal information yet. <b>The privacy notice and cookies page need updating to cover the league</b> (emails, picks, the pw_player cookie, the newsletter opt-in) before the league opens. I can draft those updates if you\'d like.', 'Switching the game on still needs your Cloudflare sign-in (KV storage).'],
    date: 'Hold. Publish together with the terms and the updated privacy notice, ideally by late February so mini-leagues can form before Bahrain.' },
  { n: 5, kind: 'Legal page', url: '/predictor-league/terms/', p: 'predictor-league/terms', title: 'Predictor League terms and conditions',
    summary: 'Ten sections written against CAP Code section 8: promoter, eligibility, how to play, points, tie-breaks, the prize, winners, your information, fair play and complaints. The page is noindex and carries a "to be checked by a solicitor" banner. docs/predictor-league-terms-notes.md maps each CAP rule to a section and lists the solicitor questions.',
    sources: 'CAP Code section 08 (read 30 Dec 2026), and CAP AdviceOnline on competitions (4 Feb 2026) and on terms and conditions (28 Aug 2026). This is not legal advice.',
    judge: ['<b>Blanks only you can fill:</b> the promoter\'s legal name and postal address (this appears publicly, so you may want a business or virtual address rather than your home), the contact email, the prize and any cash alternative, the opening date, the territory (UK only is simplest) and how long data is kept (the draft says 12 months).', '<b>Solicitor questions:</b> whether the final tie-break can be "earliest join time", the minimum age to play, how late penalties are handled, confirming it is a prize competition and not a lottery, and a liability clause.', 'Choosing and paying a solicitor is your call. I have not contacted anyone.'],
    date: 'Hold until a solicitor has checked it, then publish with item 4.' },
];
const pitch = { n: 6, kind: 'Outreach (not a web page)', title: 'Sponsor pitch pack for the season prize',
  summary: 'A one-page A4 PDF (docs/sponsors/pitch-pack.pdf) covering who we are, the audience (honest about being new, with no invented numbers), what a sponsor gets (league naming, prize page, race-week mentions, a winner write-up) and prize ideas. There is also a short email draft (docs/sponsors/email-draft.md) and a shortlist of 15 companies with their published business routes (docs/sponsors/shortlist.md): 6 sim racing, 5 travel and tickets, 4 merchandise. Nobody has been contacted.',
  sources: 'Each company\'s own public pages, checked 30 December 2026. Motorsport Tickets is left out because it stopped trading in July 2026.',
  judge: ['<b>Every approach needs your go-ahead.</b> Suggested first wave (priority A): Fanatec, MOZA, Thrustmaster, Grand Prix Grand Tours, Gullivers, F1 Authentics and Pit-Lane Motorsport.', 'The pack and email give hello@paddockwhispers.com as the contact, and that forwarding isn\'t set up yet (it is on your list).', 'The pack promises terms "checked by a solicitor before launch", which ties in with item 5.', 'F1 Experiences and the F1 Store are rated C. They are part of F1 itself, so they are unlikely to back an unofficial site, and we must never imply a link with F1.'],
  date: 'Send in early January if you want a prize named before launch.' };

const card = it => `<section class="draft" id="d${it.n}"><div class="dh"><span class="num">${it.n}</span><span class="kind">${it.kind}</span>${it.url ? `<span class="url">${it.url}</span>` : ''}</div>
<h2 class="t">${it.title}</h2>
<div class="sum"><p><b>What it is:</b> ${it.summary}</p><p><b>Sources checked:</b> ${it.sources}</p>
<div class="judge"><b>Needs your judgement</b><ul>${it.judge.map(j => `<li>${j}</li>`).join('')}</ul></div>
<p><b>Suggested publish date:</b> ${it.date}</p></div>
${it.p ? `<details><summary>Read the full draft</summary><div class="body">${body(it.p)}</div></details>` : `<details><summary>Read the email draft</summary><div class="body"><pre>${fs.readFileSync(path.join(repo, 'docs/sponsors/email-draft.md'), 'utf8').replace(/&/g,'&amp;').replace(/</g,'&lt;')}</pre></div></details>`}
</section>`;
const all = [...items, pitch];
const html = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Paddock Whispers drafts, pack 2</title>
<meta name="claude:search" content="Second review pack of Paddock Whispers drafts awaiting Dominic's approval: car launch guide, Silly Season column 2, fan poll, Predictor League page and terms, sponsor pitch pack. Each draft has a summary, sources checked, points needing his judgement and a suggested publish date.">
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
<span class="psst">psst... round two</span>
<h1>6 more drafts for your eyes</h1>
<p>Everything written since you approved the first 13: the car launch guide, the second Silly Season column, the fan poll, the Predictor League page and its terms, and the sponsor pitch pack. None of it is live or sent. Prepared 30 December 2026.</p>
<div class="how"><b>How to reply:</b> in the Paddock Whispers chat, e.g. <code>approve 1, 2, 3 with the wording fix; hold 4-5; 6 send first wave</code>. Item 2 is a gossip column and needs your explicit OK. <b>Items 4 and 5 shouldn't go live yet</b>: they need a solicitor check and an updated privacy notice first.</div>
<ol class="toc">${all.map(i => `<li><a href="#d${i.n}"><b>${i.n}.</b> ${i.title}</a> <span>${i.kind}</span></li>`).join('')}</ol>
</div></header>
<main class="band"><div class="wrap">${all.map(card).join('\n')}</div></main></body></html>`;
fs.writeFileSync(out, html);
console.log('wrote', out, html.length);
