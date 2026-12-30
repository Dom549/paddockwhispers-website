// Page furniture shared by posts, guides and race pages: ad slots (off by default), "next race" and "related reading" boxes.
'use strict';
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Ad slots render NOTHING until src/data/ads.json has ads_live: true, a client id and that slot's id.
// Throws if switched on while the cookies page still says no advertising cookies are set (consent must come first).
function makeAds(cfg, cookiesHtml) {
  const live = !!(cfg && cfg.ads_live);
  if (live) {
    if (!/^ca-pub-\d+$/.test(cfg.client || '')) throw new Error('ads.json: ads_live is true but client is not a ca-pub- id');
    if (/does not currently set any advertising/i.test(cookiesHtml || '')) throw new Error('ads.json: update the cookies page (and add the consent message) before switching ads on');
  }
  const slot = name => {
    if (!live || !cfg.slots || !cfg.slots[name]) return '';
    return `<aside class="ad-slot" aria-label="Advertisement"><p class="ad-label">Advertisement</p><ins class="adsbygoogle" style="display:block" data-ad-client="${esc(cfg.client)}" data-ad-slot="${esc(cfg.slots[name])}" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({});</script></aside>`;
  };
  const head = live ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(cfg.client)}" crossorigin="anonymous"></script>` : '';
  return { slot, head, live };
}

// The next Grand Prix on or after today (UK date). Links to its race-week page once those are published, else to the calendar guide.
function nextRaceBox(season, today, racePagesLive) {
  if (!season || !season.races) return '';
  const r = season.races.find(x => x.race_date >= today);
  if (!r) return '';
  const days = Math.round((Date.parse(r.race_date + 'T00:00:00Z') - Date.parse(today + 'T00:00:00Z')) / 864e5);
  const when = days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `In ${days} days`;
  const href = racePagesLive ? `/races/${season.season}/${r.slug}/` : '/guides/2027-f1-calendar/';
  return `<aside class="next-race"><p class="tag">Next race · ${esc(when)}</p><h2><a href="${href}">${esc(r.name)}</a></h2><p>Round ${r.round} of ${season.races.length}${r.sprint ? ' · Sprint weekend' : ''}. Lights out <strong>${esc(r.uk.race)}</strong> UK time.</p><p class="meta"><a href="${href}">${racePagesLive ? 'Times, TV and results' : 'Every session in UK time'}</a></p></aside>`;
}

// Up to three related guides (and recent posts) for a guide or race page. items: [{title, url, description|summary}]
function relatedReading(items, title = 'Related reading') {
  const list = items.filter(Boolean).slice(0, 3);
  if (!list.length) return '';
  return `<section class="related-reading"><h2>${esc(title)}</h2><ul>${list.map(i => `<li><a href="${esc(i.url)}">${esc(i.title)}</a>${i.description || i.summary ? `<br><span class="meta">${esc(i.description || i.summary)}</span>` : ''}</li>`).join('')}</ul></section>`;
}

module.exports = { makeAds, nextRaceBox, relatedReading };
