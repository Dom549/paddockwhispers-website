// Live blog helpers, shared by build.js and scripts/live-update.js.
// A live blog is an ordinary post (src/posts/YYYY-MM-DD-slug.md) with "live: true" in its front matter.
// Its updates live in src/live/<slug>.json: { "status": "upcoming"|"live"|"finished", "updates": [ { "time", "text", "kind", "source" } ] }
'use strict';
const KINDS = { info: '', start: 'Lights out', flag: 'Flag', pit: 'Pit stop', overtake: 'Move', incident: 'Incident', penalty: 'Penalty', finish: 'Chequered flag', quote: 'Quote', correction: 'Correction' };

const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inl = s => esc(s).replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2">$1</a>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
const ukTime = iso => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/London' });

function renderUpdate(u) {
  const label = KINDS[u.kind] || '';
  return `<li class="lu lu-${esc(u.kind || 'info')}" id="u-${esc(u.id)}"><time datetime="${esc(u.time)}">${ukTime(u.time)}</time>${label ? `<span class="tag">${esc(label)}</span>` : ''}<p>${inl(u.text)}${u.source ? ` <span class="meta">(<a href="${esc(u.source)}">source</a>)</span>` : ''}</p></li>`;
}

const STATUS = { upcoming: 'Starting soon', live: 'Live', finished: 'Finished' };

// Static HTML (so the page works without JavaScript), plus a small script that refreshes the list every 45 seconds while live.
function renderLive(slug, feed) {
  const updates = [...(feed.updates || [])].sort((a, b) => (a.time < b.time ? 1 : -1));
  const status = feed.status || 'upcoming';
  return `<section class="live-blog" data-slug="${esc(slug)}" data-status="${esc(status)}">
<p class="live-status live-${esc(status)}"><span class="dot"></span> <strong>${STATUS[status] || status}</strong> · <span class="live-count">${updates.length}</span> update${updates.length === 1 ? '' : 's'} · times are UK time${status === 'live' ? ' · <span class="live-note">refreshes by itself</span>' : ''}</p>
<ol class="live-updates">${updates.map(renderUpdate).join('\n') || '<li class="empty">First update soon.</li>'}</ol>
</section>
<script>
(function(){var s=document.querySelector('.live-blog');if(!s||s.dataset.status!=='live')return;
var K=${JSON.stringify(KINDS)};
function e(x){return String(x==null?'':x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function inl(x){return e(x).replace(/\\[([^\\]]+)\\]\\((https?:[^)\\s]+)\\)/g,'<a href="$2">$1</a>').replace(/\\*\\*([^*]+)\\*\\*/g,'<strong>$1</strong>')}
function t(i){return new Date(i).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/London'})}
function tick(){fetch('/live/'+s.dataset.slug+'.json?'+Date.now()).then(function(r){return r.json()}).then(function(f){
var u=(f.updates||[]).slice().sort(function(a,b){return a.time<b.time?1:-1});
s.querySelector('.live-updates').innerHTML=u.map(function(x){var l=K[x.kind]||'';return '<li class="lu lu-'+e(x.kind||'info')+'" id="u-'+e(x.id)+'"><time datetime="'+e(x.time)+'">'+t(x.time)+'</time>'+(l?'<span class="tag">'+e(l)+'</span>':'')+'<p>'+inl(x.text)+(x.source?' <span class="meta">(<a href="'+e(x.source)+'">source</a>)</span>':'')+'</p></li>'}).join('');
s.querySelector('.live-count').textContent=u.length;
if(f.status!=='live'){s.dataset.status=f.status;var p=s.querySelector('.live-status');p.className='live-status live-'+f.status;p.querySelector('strong').textContent=f.status==='finished'?'Finished':'Starting soon';var n=p.querySelector('.live-note');if(n)n.remove();clearInterval(iv)}
}).catch(function(){})}
var iv=setInterval(function(){if(!document.hidden)tick()},45000);})();
</script>`;
}

module.exports = { KINDS, renderLive };
