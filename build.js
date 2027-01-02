#!/usr/bin/env node
/*
  Paddock Whispers site builder. No installs needed, just Node.js.

    node build.js            Build the live site into _site/ (drafts and future-dated posts left out)
    node build.js --drafts   Build including drafts (for previewing)

  Content lives in src/:
    src/site.json   Name, web address, launch switch
    src/layout.html The page template
    src/pages/      Main pages (HTML with a short settings block at the top)
    src/legal/      Legal pages (same format)
    src/posts/      Articles, one Markdown (.md) file each, named YYYY-MM-DD-slug.md
    src/assets/     CSS, logo, favicons, share images
*/
'use strict';
const fs = require('fs');
const path = require('path');
const { renderResultsHtml } = require('./scripts/lib/results');
const { renderLive } = require('./scripts/lib/live');
const { renderSignup } = require('./scripts/lib/signup');
const { makeAds, nextRaceBox, relatedReading } = require('./scripts/lib/boxes');

const ROOT = __dirname;
const SRC = path.join(ROOT, 'src');
const OUT = path.join(ROOT, '_site');
const DRAFTS = process.argv.includes('--drafts');
const TODAY = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/London' });

const site = JSON.parse(fs.readFileSync(path.join(SRC, 'site.json'), 'utf8'));
const layout = fs.readFileSync(path.join(SRC, 'layout.html'), 'utf8');
const base = site.url.replace(/\/$/, '');

/* ---------- helpers ---------- */
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function parseFrontMatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: text };
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z_]+)\s*:\s*(.*)$/);
    if (!kv) continue;
    let v = kv[2].trim();
    if (/^".*"$/.test(v)) v = v.slice(1, -1).replace(/\\"/g, '"');
    else v = v.replace(/^'(.*)'$/, '$1');
    if (v === 'true') v = true; else if (v === 'false') v = false;
    data[kv[1]] = v;
  }
  return { data, body: m[2] };
}

function inline(s) {
  let out = esc(s);
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${u}">${t}</a>`);
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  return out;
}

// Small Markdown converter: headings, paragraphs, lists, quotes, pipe tables, bold, italic, links; raw HTML lines pass through.
function markdown(md) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const html = [];
  let para = [], list = null, quote = [], table = [];
  const flushPara = () => { if (para.length) { html.push(`<p>${inline(para.join(' '))}</p>`); para = []; } };
  const flushList = () => { if (list) { html.push(`<${list.type}>${list.items.map(i => `<li>${inline(i)}</li>`).join('')}</${list.type}>`); list = null; } };
  const flushQuote = () => { if (quote.length) { html.push(`<blockquote><p>${inline(quote.join(' '))}</p></blockquote>`); quote = []; } };
  const cells = l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
  const flushTable = () => {
    if (!table.length) return;
    const rows = table.filter(l => !/^\|?\s*:?-{3,}/.test(l.trim()));
    const [head, ...bodyRows] = rows;
    html.push(`<div class="table-wrap"><table><thead><tr>${cells(head).map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${bodyRows.map(r => `<tr>${cells(r).map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
    table = [];
  };
  const flushAll = () => { flushPara(); flushList(); flushQuote(); flushTable(); };
  for (const raw of lines) {
    const line = raw.trimEnd();
    let m;
    if (!line.trim()) { flushAll(); continue; }
    if (/^\s*\|.*\|\s*$/.test(line)) { flushPara(); flushList(); flushQuote(); table.push(line); continue; }
    flushTable();
    if ((m = line.match(/^(#{2,4})\s+(.*)$/))) { flushAll(); const n = m[1].length; html.push(`<h${n} id="${slugify(m[2])}">${inline(m[2])}</h${n}>`); continue; }
    if ((m = line.match(/^\s*[-*]\s+(.*)$/))) { flushPara(); flushQuote(); if (!list || list.type !== 'ul') { flushList(); list = { type: 'ul', items: [] }; } list.items.push(m[1]); continue; }
    if ((m = line.match(/^\s*\d+[.)]\s+(.*)$/))) { flushPara(); flushQuote(); if (!list || list.type !== 'ol') { flushList(); list = { type: 'ol', items: [] }; } list.items.push(m[1]); continue; }
    if ((m = line.match(/^>\s?(.*)$/))) { flushPara(); flushList(); quote.push(m[1]); continue; }
    if (/^<\/?[a-z]/i.test(line.trim())) { flushAll(); html.push(line); continue; }
    flushList(); flushQuote();
    para.push(line.trim());
  }
  flushAll();
  return html.join('\n');
}

// Reading time and "In this story" jump links, built from the post's own ## headings.
const readMins = body => Math.max(1, Math.round(body.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length / 220));
const slugify = t => t.toLowerCase().replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function inThisStory(body) {
  const hs = [...body.matchAll(/^##\s+(.+)$/gm)].map(m => m[1].trim()).filter(h => !/^sources?$/i.test(h));
  if (hs.length < 3) return '';
  return `<nav class="in-story" aria-label="In this story"><span class="in-story-label">In this story</span>${hs.map(h => `<a href="#${slugify(h)}">${inline(h)}</a>`).join('')}</nav>`;
}

const fmtDate = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const rfcDate = d => new Date(d + 'T09:00:00Z').toUTCString();

function writeOut(urlPath, html) {
  const file = urlPath.endsWith('/') ? path.join(OUT, urlPath, 'index.html') : path.join(OUT, urlPath);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

function copyDir(from, to) {
  if (!fs.existsSync(from)) return;
  fs.mkdirSync(to, { recursive: true });
  for (const f of fs.readdirSync(from)) {
    const a = path.join(from, f), b = path.join(to, f);
    if (fs.statSync(a).isDirectory()) copyDir(a, b); else fs.copyFileSync(a, b);
  }
}

/* ---------- page wrapper ---------- */
function render(content, page) {
  const title = page.seo_title || (page.url === '/' ? `${site.name}: F1 news, views and gossip` : `${page.title} | ${site.name}`);
  const desc = page.description || page.summary || site.tagline;
  const img = base + (page.og_image || '/assets/share-default.png');
  const noindex = !site.launched || page.noindex;
  const ld = [];
  if (page.url === '/') {
    ld.push({ '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, alternateName: site.short_name, url: base + '/' });
    ld.push({ '@context': 'https://schema.org', '@type': 'Organization', name: site.name, url: base + '/', logo: base + '/assets/icon-512.png', sameAs: Object.values(site.social || {}) });
  }
  // Breadcrumbs for articles, guides and race pages (Google: BreadcrumbList)
  const crumbs = page.type === 'article' ? [['News', '/news/'], [page.category || 'News', `/category/${String(page.category || 'News').toLowerCase()}/`]]
    : /^\/guides\//.test(page.url) ? [['Guides', null]]
    : /^\/races\/\d{4}\/.+/.test(page.url) ? [[`${page.url.split('/')[2]} race weeks`, `/races/${page.url.split('/')[2]}/`]] : null;
  if (crumbs) {
    const items = [['Home', '/'], ...crumbs.filter(c => c[1]), [page.title, null]];
    ld.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, ...(u ? { item: base + u } : {}) })) });
  }
  if (/^\/guides\//.test(page.url)) {
    ld.push({ '@context': 'https://schema.org', '@type': 'Article', headline: page.title, description: desc, image: [img], ...(page.published ? { datePublished: page.published } : {}), ...(page.updated ? { dateModified: page.updated } : {}),
      author: { '@type': 'Organization', name: site.name, url: base + '/about/' }, publisher: { '@type': 'Organization', name: site.name, logo: { '@type': 'ImageObject', url: base + '/assets/icon-512.png' } }, mainEntityOfPage: base + page.url });
  }
  if (page.type === 'article') {
    ld.push({ '@context': 'https://schema.org', '@type': 'NewsArticle', headline: page.title, description: desc, datePublished: page.date, dateModified: page.updated || page.date,
      image: [img], author: { '@type': 'Organization', name: site.name, url: base + '/about/' },
      publisher: { '@type': 'Organization', name: site.name, logo: { '@type': 'ImageObject', url: base + '/assets/icon-512.png' } },
      mainEntityOfPage: base + page.url });
  }
  const head = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(desc)}">`,
    `<link rel="canonical" href="${base}${page.url}">`,
    noindex ? '<meta name="robots" content="noindex">' : '<meta name="robots" content="max-image-preview:large">',
    `<meta property="og:site_name" content="${esc(site.name)}">`,
    `<meta property="og:title" content="${esc(page.title || title)}">`,
    `<meta property="og:description" content="${esc(desc)}">`,
    `<meta property="og:type" content="${page.type === 'article' ? 'article' : 'website'}">`,
    `<meta property="og:url" content="${base}${page.url}">`,
    `<meta property="og:image" content="${img}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    ...ld.map(b => `<script type="application/ld+json">${JSON.stringify(b)}</script>`),
    ads.head,
  ].filter(Boolean).join('\n');
  return layout
    .replace('{{head}}', head)
    .replace('{{content}}', content)
    .replace(/{{year}}/g, String(new Date().getFullYear()))
    .replace(/{{site_name}}/g, esc(site.name))
    .replace(/{{tagline}}/g, esc(site.tagline));
}

// Newsletter sign-up box: '' while switched off (src/data/newsletter.json). Throws if switched on before the privacy notice covers it.
const NL_FILE = path.join(SRC, 'data', 'newsletter.json');
const signupBox = renderSignup(fs.existsSync(NL_FILE) ? JSON.parse(fs.readFileSync(NL_FILE, 'utf8')) : null, fs.existsSync(path.join(SRC, 'legal', 'privacy.html')) ? fs.readFileSync(path.join(SRC, 'legal', 'privacy.html'), 'utf8') : '');

// Ad slots (off: src/data/ads.json), next-race box and guide list for "related reading".
const readJson = f => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null);
const ads = makeAds(readJson(path.join(SRC, 'data', 'ads.json')), fs.existsSync(path.join(SRC, 'legal', 'cookies.html')) ? fs.readFileSync(path.join(SRC, 'legal', 'cookies.html'), 'utf8') : '');
const seasonFiles = fs.existsSync(path.join(SRC, 'data')) ? fs.readdirSync(path.join(SRC, 'data')).filter(f => /^races-\d{4}\.json$/.test(f)).sort() : [];
const currentSeason = seasonFiles.length ? readJson(path.join(SRC, 'data', seasonFiles[seasonFiles.length - 1])) : null;
const nextRace = nextRaceBox(currentSeason, TODAY, !!(currentSeason && (currentSeason.published || DRAFTS)));
const guides = fs.readdirSync(path.join(SRC, 'pages')).filter(f => /^guide-.*\.html$/.test(f)).map(f => parseFrontMatter(fs.readFileSync(path.join(SRC, 'pages', f), 'utf8')).data).filter(g => g.url && (!g.draft || DRAFTS));
const guidesFor = url => { const i = guides.findIndex(g => g.url === url); return [...guides.slice(i + 1), ...guides.slice(0, Math.max(i, 0))].filter(g => g.url !== url); };

/* ---------- build ---------- */
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
copyDir(path.join(SRC, 'assets'), path.join(OUT, 'assets'));
for (const f of fs.readdirSync(SRC).filter(f => f === 'robots.txt' || f === '_headers' || /^google[0-9a-f]+\.html$/.test(f))) fs.copyFileSync(path.join(SRC, f), path.join(OUT, f));

// Posts
const posts = [];
for (const f of fs.readdirSync(path.join(SRC, 'posts')).filter(f => f.endsWith('.md')).sort()) {
  const { data, body } = parseFrontMatter(fs.readFileSync(path.join(SRC, 'posts', f), 'utf8'));
  const m = f.match(/^(\d{4}-\d{2}-\d{2})-(.+)\.md$/);
  if (!m) continue;
  const date = data.date || m[1];
  const future = date > TODAY;
  if ((data.draft || future) && !DRAFTS) continue;
  posts.push({ ...data, date, slug: m[2], url: `/news/${m[2]}/`, body, type: 'article' });
}
posts.sort((a, b) => (a.date < b.date ? 1 : -1));

const card = p => `<article class="card"><a href="${p.url}">${p.og_image ? `<img src="${p.og_image}" alt="" loading="lazy">` : ''}<span class="tag">${esc(p.category || 'News')}</span><h3>${esc(p.title)}</h3><p>${esc(p.summary || '')}</p><time datetime="${p.date}">${fmtDate(p.date)}</time></a></article>`;

const catUrl = c => `/category/${String(c || 'News').toLowerCase()}/`;
const share = p => { const u = encodeURIComponent(base + p.url), t = encodeURIComponent(p.title);
  return `<p class="share"><strong>Share:</strong> <a href="https://www.facebook.com/sharer/sharer.php?u=${u}" rel="noopener" target="_blank">Facebook</a> · <a href="https://x.com/intent/post?url=${u}&text=${t}" rel="noopener" target="_blank">X</a> · <a href="https://wa.me/?text=${t}%20${u}" rel="noopener" target="_blank">WhatsApp</a> · <a href="mailto:?subject=${t}&body=${u}">Email</a></p>`; };
const related = p => { const same = posts.filter(q => q !== p && (q.category || 'News') === (p.category || 'News'));
  const pick = [...same, ...posts.filter(q => q !== p && !same.includes(q))].slice(0, 3);
  return pick.length ? `<section class="related"><h2>More from Paddock Whispers</h2><div class="grid">${pick.map(card).join('\n')}</div></section>` : ''; };
// Live blogs: posts with "live: true" get their updates from src/live/<slug>.json, copied to /live/<slug>.json for auto-refresh.
const LIVE = path.join(SRC, 'live');
const liveFeed = p => { const f = path.join(LIVE, `${p.slug}.json`); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : { status: 'upcoming', updates: [] }; };
for (const p of posts) if (p.live) { const feed = liveFeed(p); p.liveHtml = renderLive(p.slug, feed); p.liveText = (feed.updates || []).map(u => u.text).join('\n'); writeOut(`/live/${p.slug}.json`, JSON.stringify(feed)); }
for (const p of posts) {
  const content = `<article class="post"><p><a class="tag" href="${catUrl(p.category)}">${esc(p.category || 'News')}</a></p><h1>${esc(p.title)}</h1>${p.summary ? `<p class="standfirst">${esc(p.summary)}</p>` : ''}<p class="meta">By the Paddock Whispers team · <time datetime="${p.date}">${fmtDate(p.date)}</time> · ${readMins(p.body)} min read</p>${inThisStory(p.body)}${ads.slot('post_top')}${markdown(p.body)}${p.liveHtml || ''}${share(p)}${signupBox}</article>${nextRace}${ads.slot('post_bottom')}${related(p)}${relatedReading(guidesFor(null), 'Guides worth a look')}`;
  writeOut(p.url, render(content, p));
}

// Car launch calendar: {{launches}}, {{launches_sources}} and {{launches_checked}} filled from src/data/launches-<year>.json
function renderLaunches(content) {
  const f = path.join(SRC, 'data', 'launches-2027.json');
  if (!fs.existsSync(f)) return content;
  const d = JSON.parse(fs.readFileSync(f, 'utf8'));
  const dayFmt = x => new Date(x + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  const label = { announced: 'Announced', unconfirmed: 'Not confirmed', tbc: 'TBC' };
  const ev = [...d.events].sort((a, b) => (a.date || '9999') < (b.date || '9999') ? -1 : (a.date || '9999') > (b.date || '9999') ? 1 : 0);
  const keys = [...new Set(ev.flatMap(e => e.src || []))];
  const refs = list => list.length ? `<sup>${list.map(k => `<a href="#src-${k}">${keys.indexOf(k) + 1}</a>`).join(',')}</sup>` : '';
  const table = `<div class="table-wrap"><table class="schedule"><thead><tr><th>Date</th><th>Team</th><th>Car</th><th>What's happening</th><th>Status</th></tr></thead><tbody>
${ev.map(e => `<tr${e.status === 'tbc' ? ' class="tbc"' : ''}><td style="white-space:nowrap"><strong>${e.date ? dayFmt(e.date) : 'TBC'}</strong></td><td><strong>${esc(e.team)}</strong></td><td>${esc(e.car || '')}</td><td>${esc(e.what)} ${refs(e.src || [])}</td><td>${label[e.status] || esc(e.status)}</td></tr>`).join('\n')}
</tbody></table></div>`;
  const srcs = `<ol>${keys.map(k => { const s = d.sources[k]; return `<li id="src-${k}"><a href="${esc(s.url)}">${esc(s.name)}</a>, ${esc(s.outlet)}, ${fmtDate(s.date)}</li>`; }).join('')}</ol>`;
  return content.replace('{{launches}}', table).replace('{{launches_sources}}', srcs).replace('{{launches_checked}}', `Last checked ${fmtDate(d.checked)}`);
}

// Pages and legal pages
const pages = [];
for (const dir of ['pages', 'legal']) {
  for (const f of fs.readdirSync(path.join(SRC, dir)).filter(f => f.endsWith('.html'))) {
    const { data, body } = parseFrontMatter(fs.readFileSync(path.join(SRC, dir, f), 'utf8'));
    if (data.draft && !DRAFTS) continue;
    let content = body.replace('{{latest}}', posts.slice(0, 12).map(card).join('\n') || '<p class="empty">First stories coming soon.</p>');
    if (content.includes('{{launches}}')) content = renderLaunches(content);
    content = content.includes('{{signup}}') ? content.replace('{{signup}}', signupBox) : /^\/guides\//.test(data.url || '') ? content + signupBox : content;
    if (/^\/guides\//.test(data.url || '')) content += nextRace + ads.slot('guide_bottom') + relatedReading([...guidesFor(data.url).slice(0, 2), posts[0]]);
    const page = { ...data, url: data.url || '/' };
    writeOut(page.url, render(content, page));
    pages.push(page);
  }
}

// Race-week pages: one per race from src/data/races-<season>.json. Hidden until the file says "published": true (or --drafts).
const DATA = process.env.PW_DATA_DIR || path.join(SRC, 'data');
const raceFiles = fs.existsSync(DATA) ? fs.readdirSync(DATA).filter(f => /^races-\d{4}\.json$/.test(f)) : [];
const racePages = [];
const ukLabel = { sprint_qualifying: 'Sprint Qualifying', sprint: 'Sprint', qualifying: 'Qualifying', race: 'Grand Prix' };
for (const f of raceFiles) {
  const season = JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8'));
  if (!season.published && !DRAFTS) continue;
  const yr = season.season;
  const srcList = (season.sources || []).map(s => `<li><a href="${esc(s.url)}">${esc(s.name)}</a>, ${fmtDate(s.date)}</li>`).join('');
  season.races.forEach((r, i) => {
    const prev = season.races[i - 1], next = season.races[i + 1];
    const url = `/races/${yr}/${r.slug}/`;
    const rows = [['Practice', r.uk.practice || 'TBC'], ...['sprint_qualifying', 'sprint', 'qualifying', 'race'].filter(k => r.uk[k] !== null && r.uk[k] !== undefined).map(k => [ukLabel[k], r.uk[k] || 'TBC'])];
    const resFile = path.join(DATA, `results-${yr}`, `${r.slug}.json`);
    const stored = fs.existsSync(resFile) ? JSON.parse(fs.readFileSync(resFile, 'utf8')) : null;
    const engineHtml = renderResultsHtml(stored, { cardUrl: s => fs.existsSync(path.join(SRC, 'assets/results', `${yr}-${r.slug}-${s}.png`)) ? `/assets/results/${yr}-${r.slug}-${s}.png` : null });
    const result = engineHtml ? engineHtml : r.result
      ? `<ol>${r.result.map(x => `<li>${esc(x)}</li>`).join('')}</ol>${r.result_source ? `<p class="meta">Result source: <a href="${esc(r.result_source)}">${esc(r.result_source)}</a></p>` : ''}`
      : '<p class="empty">Results will appear here after the race.</p>';
    const content = `<div class="post race-week">
<p class="tag">Race week · Round ${r.round} of ${season.races.length}${r.sprint ? ' · Sprint weekend' : ''}</p>
<h1>${esc(r.name)} ${yr}</h1>
<p class="meta">Race day: <time datetime="${r.race_date}">${fmtDate(r.race_date)}</time></p>
<h2>When to watch (UK time)</h2>
<div class="table-wrap"><table class="schedule"><thead><tr><th>Session</th><th>UK time</th></tr></thead><tbody>
${rows.map(([a, b]) => `<tr><td><strong>${a}</strong></td><td>${esc(b)}</td></tr>`).join('\n')}
</tbody></table></div>
<p class="meta">${esc(season.note || '')}</p>
${ads.slot('race_mid')}
<h2>Where to watch</h2>
<p>${r.tv && r.tv !== 'TBC' ? esc(r.tv) : 'Live on Sky Sports F1 and NOW. Free-to-air highlights: channel TBC.'} See our <a href="/guides/how-to-watch-f1-uk-2027/">guide to watching F1 in the UK</a>.</p>
<h2>Result</h2>
${result}
<p class="race-nav">${prev ? `<a href="/races/${yr}/${prev.slug}/">← ${esc(prev.name)}</a>` : ''}${prev && next ? ' · ' : ''}${next ? `<a href="/races/${yr}/${next.slug}/">${esc(next.name)} →</a>` : ''}</p>
<h2>Sources</h2><ul>${srcList}</ul>
</div>${relatedReading(guides.filter(g => /calendar|how-to-watch|beginners/.test(g.url)), 'Plan your race weekend')}`;
    const raceCard = `/assets/results/${yr}-${r.slug}-race.png`;
    const page = { title: `${r.name} ${yr}: UK times, TV and results`, description: `${r.name} ${yr} race week: session times in UK time, where to watch and the result.`, url, og_image: fs.existsSync(path.join(SRC, raceCard)) ? raceCard : undefined };
    writeOut(url, render(content, page));
    racePages.push(page);
  });
  const idx = `<div class="post"><p class="tag">Race weeks</p><h1>The ${yr} season, race by race</h1><div class="table-wrap"><table class="schedule"><thead><tr><th>Rd</th><th>Grand Prix</th><th>Race (UK)</th></tr></thead><tbody>${season.races.map(r => `<tr><td>${r.round}</td><td><a href="/races/${yr}/${r.slug}/">${esc(r.name)}</a>${r.sprint ? ' <span class="tag">Sprint</span>' : ''}</td><td>${esc(r.uk.race || 'TBC')}</td></tr>`).join('')}</tbody></table></div></div>`;
  const ip = { title: `${yr} F1 race weeks`, description: `Every ${yr} race week with UK times, TV and results.`, url: `/races/${yr}/` };
  writeOut(ip.url, render(idx, ip));
  racePages.push(ip);
}

// Category pages: one per category, always built (empty ones say so).
const CATEGORIES = { News: 'The day\'s real stories, short, fast and sourced.', Views: 'Opinions we\'re happy to argue about.', Gossip: 'The rumours doing the rounds, each with its source and our likelihood rating.', Explained: 'How F1 works, without the jargon.', Ratings: 'Driver ratings and winners and losers from every race.' };
const catPages = [];
for (const [cat, blurb] of Object.entries(CATEGORIES)) {
  const list = posts.filter(p => (p.category || 'News') === cat);
  const url = `/category/${cat.toLowerCase()}/`;
  const page = { title: `${cat}: latest from ${site.name}`, description: blurb, url };
  writeOut(url, render(`<p class="tag">${esc(cat)}</p><h1>${esc(cat)}</h1><p>${esc(blurb)}</p><div class="grid">${list.map(card).join('\n') || '<p class="empty">Nothing here yet. Watch this space.</p>'}</div>`, page));
  if (list.length) catPages.push(page);
}
const catNav = `<p class="cat-nav">${Object.keys(CATEGORIES).map(c => `<a href="/category/${c.toLowerCase()}/">${c}</a>`).join(' · ')}</p>`;

// News index
if (posts.length) writeOut('/news/', render(`<h1>Latest news and gossip</h1>${catNav}<div class="featured">${card(posts[0])}</div><div class="grid">${posts.slice(1).map(card).join('\n')}</div>`, { title: 'Latest F1 news and gossip', url: '/news/' }));

// Sitemap and RSS
const urls = [...pages.filter(p => !p.noindex && p.url !== '/404.html'), ...racePages, ...catPages, ...posts].map(p => `<url><loc>${base}${p.url}</loc>${p.date ? `<lastmod>${p.date}</lastmod>` : ''}</url>`);
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, 'rss.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${esc(site.name)}</title><link>${base}/</link><description>${esc(site.tagline)}</description><language>en-gb</language><atom:link href="${base}/rss.xml" rel="self" type="application/rss+xml"/>${posts.length ? `<lastBuildDate>${rfcDate(posts[0].date)}</lastBuildDate>` : ''}\n${posts.slice(0, 30).map(p => `<item><title>${esc(p.title)}</title><link>${base}${p.url}</link><guid>${base}${p.url}</guid><pubDate>${rfcDate(p.date)}</pubDate><description>${esc(p.summary || '')}</description></item>`).join('\n')}\n</channel></rss>\n`);

// Google News sitemap: only articles published in the last two days, as Google asks.
const twoDaysAgo = new Date(Date.parse(TODAY + 'T00:00:00Z') - 2 * 864e5).toISOString().slice(0, 10);
const fresh = posts.filter(p => p.date >= twoDaysAgo);
fs.writeFileSync(path.join(OUT, 'news-sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n${fresh.map(p => `<url><loc>${base}${p.url}</loc><news:news><news:publication><news:name>${esc(site.name)}</news:name><news:language>en</news:language></news:publication><news:publication_date>${p.date}</news:publication_date><news:title>${esc(p.title)}</news:title></news:news></url>`).join('\n')}\n</urlset>\n`);

// Checks: words and claims we never publish
const RISKY = [/\bofficial\b(?! (?:F1|Formula 1) (?:website|app|channel|statement|account))/i, /\bconfirmed\b(?=[^.]*\brumou?r)/i, /\bguaranteed\b/i, /\bexclusive\b/i, /plain[- ]english/i];
let flagged = 0;
for (const p of posts) for (const re of RISKY) if (re.test((p.body + '\n' + (p.liveText || '')).replace(/\]\([^)]*\)/g, "]"))) { console.log(`  ! ${p.slug}: check wording (${re})`); flagged++; }
for (const dir of ['pages', 'legal']) for (const f of fs.readdirSync(path.join(SRC, dir)).filter(f => f.endsWith('.html'))) {
  const { data, body } = parseFrontMatter(fs.readFileSync(path.join(SRC, dir, f), 'utf8'));
  if (data.draft && !DRAFTS) continue;
  for (const re of RISKY) if (re.test(body.replace(/<a [^>]*>/g, ''))) { console.log(`  ! ${dir}/${f}: check wording (${re})`); flagged++; }
}
console.log(`Built ${posts.length} posts, ${pages.length} pages and ${racePages.length} race pages into _site/${DRAFTS ? ' (with drafts)' : ''}. ${flagged ? flagged + ' wording flag(s).' : 'No wording flags.'}`);
