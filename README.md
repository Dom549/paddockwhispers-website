# Paddock Whispers

GP news, views and gossip. Unofficial F1 fan site at paddockwhispers.com.

Build: `node build.js` (output in `_site/`). Deploys to Cloudflare on push to `main`.

## Race-week pages
`src/data/races-YYYY.json` generates `/races/YYYY/` and one page per race (UK session times, TV, result). They stay hidden until the file has `"published": true` (Dominic's call); `node build.js --drafts` previews them. After each race, fill in `result` (list of finishers, top 10) and `result_source` (link).
