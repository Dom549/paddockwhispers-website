# Paddock Whispers task queue

Worked through by the 15-minute scheduled task, top to bottom. Status tags:
[todo], [in progress YYYY-MM-DD HH:MM UTC], [done YYYY-MM-DD: file(s) / commit], [blocked: reason].
A run takes the first [todo] item (or an [in progress] item older than 60 minutes, which counts as abandoned).
The fanzine logo is final (approved by Dominic, 29 Dec 2026; no illustrator). All articles and guides are drafts (draft: true) until Dominic says "approved". Never use the phrase "plain English".

## Claude can do these without Dominic
1. [done 2026-12-29: src/pages/guide-2027-calendar.html, src/data/races-2027.json, table styles, build check now covers pages] Guide: 2027 F1 calendar with UK start times (src/pages/guide-2027-calendar.html, draft). Only times published by F1 or a reliable source; mark any unconfirmed time "TBC".
2. [done 2026-12-29: src/pages/guide-how-to-watch-f1-uk-2027.html] Guide: how to watch F1 in the UK in 2027 (TV and streaming options, what each includes, prices with sources and dates; draft).
3. [done 2026-12-29: src/pages/guide-f1-for-beginners.html] Guide: F1 for beginners (how a race weekend works, points, Sprints, key terms; draft).
4. [done 2026-12-29: src/pages/guide-2027-grid.html] Guide: the 2027 grid, drivers and teams (draft; facts only, sourced).
5. [done 2026-12-29: src/pages/guide-f1-rules-explained.html] Guide: F1 rules explained (tyres, penalties, track limits, DRS or its 2026+ replacement; draft).
6. [done 2026-12-29: race-week pages in build.js from src/data/races-2027.json, hidden until "published": true] Build: race-week page template, one page per 2027 race generated from src/data/races-2027.json (UK session times, TV, results placeholder).
7. [done 2026-12-29: docs/templates/driver-ratings.md, docs/templates/winners-and-losers.md, category pages at /category/<name>/ in build.js] Build: driver ratings and "winners and losers" post templates (docs/templates/), plus a category page for each of News, Views, Gossip, Explained, Ratings.
8. [done 2026-12-29: six drafts in src/posts/ dated 11-22 Jan 2027 as placeholder launch fortnight (rename files to the real launch week), share images via new scripts/share-image.js] Content: two weeks of launch posts as drafts (car launch dates explained, season predictions, first "Silly Season" column with sourced, labelled rumours and likelihood ratings), dated from the launch week.
9. [done 2026-12-29: docs/social/ (bios, captions, profile picture, Facebook cover, Instagram square), scripts/social-covers.js] Social starter pack in docs/social/: Instagram and Facebook bios, profile picture (icon-512.png), cover images in the fanzine style, and captions for the first two weeks.
10. [done 2026-12-29: predictions/ (worker.js, README design, test.mjs, wrangler.example.jsonc), src/pages/predictions.html draft; not switched on] Build: predictions game, simple version (pick the top 3 each race; Cloudflare Worker plus KV storage design and code, not switched on).
11. [done 2026-12-29: src/pages/guide-sim-racing-beginners.html (affiliate links and disclosure left as marked placeholders)] Guide: best-value sim racing set-ups for beginners (draft; affiliate links left as placeholders until programmes are joined).
12. [done 2026-12-29: About house rules, featured story on news index, article standfirst, share links, related posts, linked category tags; mobile checked at 390px with no overflow] Site polish: About page, news index design, article page design with share image, related posts, and a check of mobile layout.
13. [in progress 2026-12-30 13:23 UTC] Build: automatic results engine. Pull official session results after each 2027 session from a free, reliable F1 data source (check terms of use first; prefer the Jolpica/Ergast-compatible API or OpenF1), store in src/data/results-2027/, and auto-generate a results card image (fanzine style) and a results section on each race-week page. Off by default; document how to switch on.
14. [todo] Build: fanzine article image generator (scripts/og-card.js): headline, kicker and a simple original cartoon motif per category, 1200x630 and 1080x1350 (Instagram portrait). Use it for every existing draft.
15. [todo] Build: short vertical video generator (scripts/reel.js): turn a ratings carousel or results card into a 10 to 15 second animated MP4 (1080x1920) with simple motion, captions and the logo end card, for Reels. Original graphics only, no footage, no music unless royalty-free and licensed.
16. [todo] Build: live race blog system: a post type that a scheduled task can append timestamped updates to during a session (draft until published), with auto-refresh on the page.
17. [done 2026-12-30: review pack artifact "Paddock Whispers drafts" https://claude.ai/artifact/LMPNwbX31Ywh2BRAw4DWeL; Dominic replies approve all or by number] Content: draft review pack for Dominic: one Claude Doc listing every draft (guides and posts) with a one-paragraph summary, sources checked, anything uncertain, and a suggested publish date, so he can approve them in one go.
18. [todo] SEO: prepare Google Search Console and Google Publisher Center setup notes (exact steps and values), structured data checks (NewsArticle, Organization, BreadcrumbList), sitemap and RSS validation, and Discover image requirements check.
19. [todo] Content: car launch and livery calendar for February 2027 (only dates officially announced; others "TBC"), as a draft guide that a task can update as teams announce.
20. [todo] Content: second "Silly Season" column draft and a "season predictions" fan poll page (static first; works with the predictor later).
21. [todo] Build: "The Paddock Whispers Predictor League" (Dominic, 30 Dec 2026). FREE entry only, never paid entry (paid entry with prizes funded by entries is pool betting under the Gambling Act 2005 and needs a Gambling Commission licence). Extend the existing predictor (predictions/ and src/pages/predictions.html) into a season-long league: season table, per-race and monthly leaderboards, mini-leagues with invite codes, email sign-up at entry (consent recorded), and a headline season prize slot ("prize to be announced"). Never call it "F1 Fantasy" (Formula 1's official game). Keep it switched off until Dominic approves.
22. [todo] Legal: draft the Predictor League terms and conditions (free entry, no purchase necessary, UK only or stated territories, 18+ for prizes, how winners are chosen and tie-breaks, prize details and alternatives, closing dates, data use, promoter details, how to complain), following the CAP Code section 8 rules on promotions. Mark it "to be checked by a solicitor before launch".
23. [todo] Content: sponsor pitch pack for a sponsored season prize (one-page PDF plus email draft): audience, what the sponsor gets (league name, prize page, newsletter mentions), suggested prize ideas (race weekend trip, sim racing rig), and a shortlist of 15 likely sponsors (sim racing brands, F1 travel and ticket companies, merchandise shops) with their public contact routes. DO NOT contact anyone: Dominic approves all outreach.

Social accounts (30 Dec 2026): Facebook Page facebook.com/paddockwhispers and Instagram @paddockwhispersgp are created and linked in their own Meta business portfolio (business_id 1878134293497351, Page asset_id 1452954387910680). Nothing is posted before launch and Dominic's approval.

## Waiting on Dominic (skip these; list them in the update)
- Switch on the predictor and results engine (needs Cloudflare KV / a Cloudflare sign-in in Chrome).
- Cloudflare: hello@paddockwhispers.com email forwarding (needs Cloudflare access in his Chrome).
- Brevo account or list for the newsletter.
- Approve drafts and the launch.
