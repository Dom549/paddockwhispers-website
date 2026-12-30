// Shared results helpers: turn Jolpica (Ergast-compatible) JSON into our own small results format,
// and render that format as HTML for the race-week pages. Used by build.js, scripts/results-fetch.js,
// scripts/results-card.js and scripts/results-test.js.
'use strict';

const SESSIONS = {
  race:       { path: 'results',    key: 'Results',           label: 'Grand Prix' },
  qualifying: { path: 'qualifying', key: 'QualifyingResults', label: 'Qualifying' },
  sprint:     { path: 'sprint',     key: 'SprintResults',     label: 'Sprint' },
};

const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Jolpica response -> array of rows, or null if the session has no results yet.
function parseSession(session, json) {
  const races = json && json.MRData && json.MRData.RaceTable && json.MRData.RaceTable.Races;
  if (!Array.isArray(races) || !races.length) return null;
  const list = races[0][SESSIONS[session].key];
  if (!Array.isArray(list) || !list.length) return null;
  return list.map(r => {
    const d = r.Driver || {}, c = r.Constructor || {};
    const row = {
      pos: Number(r.position),
      driver: [d.givenName, d.familyName].filter(Boolean).join(' '),
      code: d.code || '',
      team: c.name || '',
    };
    if (session === 'qualifying') {
      row.best = r.Q3 || r.Q2 || r.Q1 || '';
      row.q = [r.Q1, r.Q2, r.Q3].map(x => x || '');
    } else {
      row.points = Number(r.points || 0);
      row.time = (r.Time && r.Time.time) || r.status || '';
      row.status = r.status || '';
      row.grid = r.grid != null ? Number(r.grid) : null;
      if (r.FastestLap && r.FastestLap.rank === '1') row.fastest = true;
    }
    return row;
  }).sort((a, b) => a.pos - b.pos);
}

// Our stored file (src/data/results-<season>/<slug>.json) -> HTML section for the race-week page.
function renderResultsHtml(stored, opts = {}) {
  if (!stored || !stored.sessions) return '';
  const order = ['race', 'sprint', 'qualifying'].filter(s => stored.sessions[s] && stored.sessions[s].rows && stored.sessions[s].rows.length);
  if (!order.length) return '';
  const top = opts.top || 10;
  const parts = order.map(s => {
    const sess = stored.sessions[s];
    const head = s === 'qualifying' ? '<th>Pos</th><th>Driver</th><th>Team</th><th>Best time</th>' : '<th>Pos</th><th>Driver</th><th>Team</th><th>Time / status</th><th>Pts</th>';
    const rows = sess.rows.slice(0, top).map(r => s === 'qualifying'
      ? `<tr><td>${r.pos}</td><td><strong>${esc(r.driver)}</strong></td><td>${esc(r.team)}</td><td>${esc(r.best || '–')}</td></tr>`
      : `<tr><td>${r.pos}</td><td><strong>${esc(r.driver)}</strong>${r.fastest ? ' <span class="tag">fastest lap</span>' : ''}</td><td>${esc(r.team)}</td><td>${esc(r.time || '–')}</td><td>${r.points || 0}</td></tr>`).join('\n');
    const card = opts.cardUrl && opts.cardUrl(s);
    return `<h3>${SESSIONS[s].label}: top ${Math.min(top, sess.rows.length)}</h3>
${card ? `<img class="hero" src="${card}" alt="${esc(SESSIONS[s].label)} result card">` : ''}
<div class="table-wrap"><table class="schedule"><thead><tr>${head}</tr></thead><tbody>
${rows}
</tbody></table></div>`;
  });
  return `${parts.join('\n')}
<p class="meta">Results data from the <a href="https://github.com/jolpica/jolpica-f1">Jolpica F1 API</a> (an unofficial, community-run source), fetched ${esc(String(stored.fetched_at || '').slice(0, 16).replace('T', ' '))} UTC. Provisional until the stewards are done: check the <a href="https://www.formula1.com/en/results">Formula 1 results page</a> for any later penalties.</p>`;
}

module.exports = { SESSIONS, parseSession, renderResultsHtml, esc };
