#!/usr/bin/env node
/*
  Paddock Whispers GP: daily performance data.
  Pulls Google Search Console (pages and searches), Cloudflare Web Analytics (visits, page views)
  and Facebook/Instagram follower counts, and saves them to docs/analytics/ (latest.json + a dated copy).
  Then works out "opportunities" by fixed rules (docs/analytics/opportunities.md), which the daily
  review turns into actions in docs/task-queue.md.

  Env: GSC_TOKEN (Google access token, webmasters.readonly), CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID, META_TOKEN.
  Each source is optional; a missing or failing one is noted, never fatal.
*/
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, '..', 'docs/analytics');
const SITE = 'https://paddockwhispers.com/';
const { GSC_TOKEN, CLOUDFLARE_API_TOKEN, META_TOKEN } = process.env; const CLOUDFLARE_ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID || '50e5e681a6f9feeda169472344c8729e';
const day = d => d.toISOString().slice(0, 10);
const ago = n => { const d = new Date(); d.setUTCDate(d.getUTCDate() - n); return day(d); };
const today = day(new Date());
const out = { fetched: new Date().toISOString(), notes: [] };

async function gsc(dims, start, end, rowLimit = 250) {
  const r = await fetch(`https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(SITE)}/searchAnalytics/query`, {
    method: 'POST', headers: { Authorization: `Bearer ${GSC_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ startDate: start, endDate: end, dimensions: dims, rowLimit, dataState: 'all' }) });
  const j = await r.json(); if (j.error) throw new Error(j.error.message); return j.rows || [];
}
const row = (r, keys) => Object.fromEntries([...keys.map((k, i) => [k, r.keys[i]]), ['clicks', r.clicks], ['impressions', r.impressions], ['ctr', +(r.ctr * 100).toFixed(1)], ['position', +r.position.toFixed(1)]]);

async function cloudflare() {
  const q = `query($a:String!,$f:Date!,$t:Date!){viewer{accounts(filter:{accountTag:$a}){
    byDay: rumPageloadEventsAdaptiveGroups(limit:100,filter:{date_geq:$f,date_leq:$t,requestHost:"paddockwhispers.com"},orderBy:[date_ASC]){count sum{visits} dimensions{date}}
    byPath: rumPageloadEventsAdaptiveGroups(limit:100,filter:{date_geq:$f,date_leq:$t,requestHost:"paddockwhispers.com"},orderBy:[count_DESC]){count sum{visits} dimensions{requestPath}}
    byRef: rumPageloadEventsAdaptiveGroups(limit:30,filter:{date_geq:$f,date_leq:$t,requestHost:"paddockwhispers.com"},orderBy:[count_DESC]){count dimensions{refererHost}}}}}`;
  const r = await fetch('https://api.cloudflare.com/client/v4/graphql', { method: 'POST', headers: { Authorization: `Bearer ${CLOUDFLARE_API_TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: q, variables: { a: CLOUDFLARE_ACCOUNT_ID, f: ago(28), t: today } }) });
  const j = await r.json(); if (j.errors && j.errors.length) throw new Error(j.errors[0].message);
  const a = j.data.viewer.accounts[0] || {};
  return { byDay: (a.byDay || []).map(x => ({ date: x.dimensions.date, pageviews: x.count, visits: x.sum.visits })),
    byPath: (a.byPath || []).map(x => ({ path: x.dimensions.requestPath, pageviews: x.count, visits: x.sum.visits })),
    referrers: (a.byRef || []).map(x => ({ host: x.dimensions.refererHost || '(direct)', pageviews: x.count })) };
}
async function meta() {
  const g = async (id, fields) => { const r = await fetch(`https://graph.facebook.com/v25.0/${id}?fields=${fields}&access_token=${META_TOKEN}`); const j = await r.json(); if (j.error) throw new Error(j.error.message); return j; };
  const pg = await g('1452954387910680', 'followers_count,fan_count'); const ig = await g('17841474382798530', 'followers_count,media_count');
  return { facebook_followers: pg.followers_count ?? pg.fan_count, instagram_followers: ig.followers_count, instagram_posts: ig.media_count };
}

function opportunities(d) {
  const list = [], pages = (d.gsc && d.gsc.pages28) || [], queries = (d.gsc && d.gsc.queries28) || [];
  for (const p of pages) {
    if (p.position <= 10 && p.impressions >= 10 && p.ctr < 2) list.push({ rule: 'top10-no-clicks', page: p.page, why: `position ${p.position}, ${p.impressions} impressions, ${p.clicks} clicks`, action: 'Rewrite the search title and description to earn the click (honest, with a number or question).' });
    else if (p.position > 10 && p.position <= 30 && p.impressions >= 10) list.push({ rule: 'striking-distance', page: p.page, why: `position ${p.position}, ${p.impressions} impressions`, action: 'Strengthen the page: answer the searches it shows for, add depth/FAQs, link to it from related pages.' });
  }
  const covered = new Set(pages.map(p => p.page));
  for (const q of queries.slice(0, 60)) if (q.position > 20 && q.impressions >= 5) list.push({ rule: 'content-gap', query: q.query, why: `we show at position ${q.position} for "${q.query}" (${q.impressions} impressions)`, action: 'Consider a post or guide that answers this search directly.' });
  const prev = d.gsc && d.gsc.queries7prev ? Object.fromEntries(d.gsc.queries7prev.map(q => [q.query, q.impressions])) : {};
  for (const q of (d.gsc && d.gsc.queries7) || []) if (q.impressions >= 10 && q.impressions >= 3 * (prev[q.query] || 1)) list.push({ rule: 'rising', query: q.query, why: `${q.impressions} impressions this week vs ${prev[q.query] || 0} the week before`, action: 'Rising search: write a timely follow-up.' });
  return list;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  if (GSC_TOKEN) try {
    const e = ago(1);
    out.gsc = { range28: [ago(28), e],
      pages28: (await gsc(['page'], ago(28), e)).map(r => row(r, ['page'])),
      queries28: (await gsc(['query'], ago(28), e)).map(r => row(r, ['query'])),
      queries7: (await gsc(['query'], ago(7), e)).map(r => row(r, ['query'])),
      queries7prev: (await gsc(['query'], ago(14), ago(8))).map(r => row(r, ['query'])),
      daily: (await gsc(['date'], ago(28), e)).map(r => row(r, ['date'])) };
  } catch (err) { out.notes.push('Search Console: ' + err.message); } else out.notes.push('Search Console: no token');
  if (CLOUDFLARE_API_TOKEN && CLOUDFLARE_ACCOUNT_ID) try { out.cloudflare = await cloudflare(); } catch (err) { out.notes.push('Cloudflare: ' + err.message); } else out.notes.push('Cloudflare: no token');
  if (META_TOKEN) try { out.social = await meta(); } catch (err) { out.notes.push('Meta: ' + err.message); }
  out.opportunities = opportunities(out);
  fs.writeFileSync(path.join(OUT, 'latest.json'), JSON.stringify(out, null, 1) + '\n');
  fs.writeFileSync(path.join(OUT, `${today}.json`), JSON.stringify(out) + '\n');
  const md = [`# Opportunities (${today})`, '', ...(out.notes.length ? ['Notes: ' + out.notes.join('; '), ''] : []),
    ...(out.opportunities.length ? out.opportunities.map(o => `- **${o.rule}** ${o.page || '"' + o.query + '"'}: ${o.why}. ${o.action}`) : ['- None today.'])].join('\n');
  fs.writeFileSync(path.join(OUT, 'opportunities.md'), md + '\n');
  console.log(md);
})();
