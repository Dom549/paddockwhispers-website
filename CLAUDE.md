# Notes for Claude: Paddock Whispers website

Paddock Whispers (paddockwhispers.com) is Dominic Fahy's unofficial F1 fan site: news, views, chat and gossip, funded by ads, across the web, Instagram and Facebook. The plan lives in the Claude Doc "F1 news and gossip site: plan to become a leading income-generating player"; the project folder is Documents\Claude\Paddock Whispers on Dominic's PC.

## Name (Dominic, 31 December 2026)
- Use "Paddock Whispers GP" wherever the name stands alone (page titles, shares, social names, bios) so we're not confused with horse racing. The logo stays "Paddock Whispers" with the "Grand Prix news, views & gossip" line under it. Domain stays paddockwhispers.com.

## Build and publish
- `node build.js` builds into _site/ (`--drafts` includes drafts). Fix anything it flags.
- Articles: `src/posts/YYYY-MM-DD-slug.md` with front matter: title, summary, category (News, Views, Gossip, Explained, Ratings), og_image, draft.
- New articles start `draft: true` and go live only after Dominic says "approved" (for the first month; review later).
- Future-dated posts are hidden until their date; a GitHub Action rebuilds each morning.
- The site is LIVE and indexable (`launched: true`, Dominic approved launch on 30 December 2026). Approved posts publish one a day.
- Hosting: Cloudflare (Workers static assets, wrangler.jsonc), deploys on push to main.

## Social posting (set up 31 December 2026)
- Facebook and Instagram posts go out automatically from GitHub (.github/workflows/social.yml, every 30 minutes) using scripts/social-post.js and the queue in src/data/social-queue.json (UK times). Posted items are logged in src/data/social-posted.json.
- Key: GitHub secret META_TOKEN, a never-expiring token for the Meta system user "PW Poster" (Paddock Whispers business portfolio) via the live app "Paddock Whispers GP Poster" (ID 1131523419940354). Page and Instagram content only; no ads access. Revoke in Business Settings > System users if ever needed.
- PAUSED since 2 Jan 2027: Meta blocked the app until Dominic's developer profile is confirmed (code goes to an old number). Dominic chose to stay manual: the daily "manual social posting" scheduled task posts Facebook from the browser pane on his PC and drops Instagram files + captions in Documents\Claude\Paddock Whispers\06 Social\Instagram; log each in src/data/social-posted.json. The workflow exits quietly while blocked.
- Only add captions Dominic has approved. Items needing a recheck carry a "hold"; remove it once rechecked. Never boost.

## Working style (Dominic, 29 December 2026)
- When a task is finished, immediately start the next one from the 100-day plan ("Paddock Whispers: first 100 days, 80/20 plan") without waiting to be asked. Keep going task after task, giving Dominic a one-line update as each finishes.
- Stop and ask only at the approval gates below, or when something needs Dominic himself (a sign-in, an account he must create, a choice only he can make, spending money). While waiting on him, move on to the next task that doesn't depend on his answer.
- Approval gates still apply: drafts and gossip columns need his "approved", launch needs his approval, nothing is posted publicly or paid for without his say-so.

## Design (Dominic, 2 January 2027; brief: Claude Doc "Paddock Whispers GP: website design brief")
- Never put highlighter bars, stripes or textures behind or across text: it reads as crossed out. Emphasis = colour, weight, size or an underline clearly below the letters.
- Cards (scripts/og-card.js) use a colour per category: News paper, Gossip racing green, Views ink, Explained orange. No roughening filter on headlines.
- Posts: honest headline, standfirst, reading time, "In this story" jump links (automatic from 3+ ## headings), short paragraphs, a table or list where it helps, one pull quote at most, sources at the end, a question for readers.

## Voice
- Witty, warm and welcoming to new fans. Never use the phrase "plain English" or anything that talks down to readers. Cheeky, never cruel. No clickbait, no shouting.
- UK spelling and UK start times.

## Rules that are never broken
- "F1" and "Formula 1" only to report and inform, never as our brand or logo. Keep the unofficial footer on every page.
- No race photos, TV stills or footage unless licensed. Use our own cartoons and graphics, or embed official social posts.
- Driver caricatures are fine in editorial and satire; never use a real driver's likeness on merchandise, ads or prints.
- Every rumour names its source ("reported by..."), is labelled as a rumour, and gets a likelihood rating. Never present a rumour as fact.
- Nothing about drivers' or anyone's private lives, health, families or relationships. Nothing defamatory, nothing we can't stand behind.
- Never invent quotes. Quotes must come from a named, linkable source.
- Every gossip column is approved by Dominic before publishing.
- No gambling ads or betting links.
- Corrections: fix fast and add a dated note when meaning changes.
- Post only as the Paddock Whispers brand accounts, never Dominic's personal profiles. No paid boosts without his say-so.
