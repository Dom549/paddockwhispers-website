#!/usr/bin/env node
// Offline test of the live blog: makes a temporary DRAFT live post with made-up updates, builds with --drafts,
// checks the page, the JSON feed and the wording checks, then removes everything it made and rebuilds.
'use strict';
const fs = require('fs'); const path = require('path'); const assert = require('assert'); const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'); const slug = 'zz-live-test';
const post = path.join(ROOT, 'src/posts', `2026-01-01-${slug}.md`); const feed = path.join(ROOT, 'src/live', `${slug}.json`);
const run = (...a) => execFileSync('node', a, { cwd: ROOT, encoding: 'utf8' });
const tidy = () => { for (const f of [post, feed]) if (fs.existsSync(f)) fs.unlinkSync(f); };
try {
  fs.writeFileSync(post, '---\ntitle: Live test\nsummary: Test only\ncategory: News\nlive: true\ndraft: true\n---\nIntro.\n');
  run('scripts/live-update.js', slug, 'Test update one (info)', '--time', '2027-03-14T15:00:00Z');
  assert.strictEqual(JSON.parse(fs.readFileSync(feed)).status, 'upcoming');
  run('scripts/live-update.js', slug, 'Lights out in the test', '--kind', 'start', '--time', '2027-03-14T15:03:00Z');
  assert.strictEqual(JSON.parse(fs.readFileSync(feed)).status, 'live', 'first non-info update sets live');
  assert.throws(() => run('scripts/live-update.js', slug, 'Someone said a thing', '--kind', 'quote'), 'quote without source refused');
  assert.throws(() => run('scripts/live-update.js', slug, 'A rumour about a test'), 'rumour without likelihood refused');
  let out = run('build.js', '--drafts');
  assert.ok(/No wording flags/.test(out));
  const html = fs.readFileSync(path.join(ROOT, `_site/news/${slug}/index.html`), 'utf8');
  assert.ok(html.includes('live-blog') && html.includes('Lights out in the test') && html.includes('15:03') && html.includes('Live</strong>'));
  assert.ok(html.indexOf('Lights out in the test') < html.indexOf('Test update one'), 'newest first');
  assert.ok(fs.existsSync(path.join(ROOT, `_site/live/${slug}.json`)));
  out = run('build.js');
  assert.ok(!fs.existsSync(path.join(ROOT, `_site/news/${slug}/index.html`)) && !fs.existsSync(path.join(ROOT, `_site/live/${slug}.json`)), 'draft stays out of the live build');
  run('scripts/live-update.js', slug, '--status', 'finished');
  run('build.js', '--drafts');
  assert.ok(!fs.readFileSync(path.join(ROOT, `_site/news/${slug}/index.html`), 'utf8').includes('refreshes by itself'));
  console.log('All live blog tests passed.');
} finally { tidy(); run('build.js'); }
