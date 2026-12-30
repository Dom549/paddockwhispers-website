# Results engine (off by default)

Fetches the classified results of each 2027 session (Grand Prix, Sprint, qualifying) after it finishes, stores them in `src/data/results-2027/<slug>.json`, makes a fanzine results card (1200x630 for the link card, 1080x1350 for Instagram) and adds a results section to that race's race-week page. The race card also becomes the page's share image.

## Data source: Jolpica F1 API

- What it is: the community-run, open source replacement for the old Ergast API (Ergast shut down at the start of 2025, per the FastF1 docs). Ergast-compatible endpoints at `https://api.jolpi.ca/ergast/f1/` ([Jolpica README](https://raw.githubusercontent.com/jolpica/jolpica-f1/main/README.md), read 30 Dec 2026; [docs.rs f1_data](https://docs.rs/crate/f1_data/latest/source/src/jolpica/api.rs), read 30 Dec 2026).
- Endpoints used: `/{season}/{round}/results.json`, `/{season}/{round}/qualifying.json`, `/{season}/{round}/sprint.json`. The first is documented in third-party docs we read; the other two follow the standard Ergast pattern and **must be checked on switch-on** (step 3 below).
- Rate limits: 4 requests a second burst; sustained 500 an hour per the f1_data source (which cites Jolpica's `docs/rate_limits.md`), 200 an hour per another archive page. We stay far below either: one request every 1.5 seconds, at most 3 per race, once an hour over race weekends.
- Terms: the Jolpica README says "By using the jolpica-f1 API, you agree to our Terms of Use" ([TERMS.md](https://github.com/jolpica/jolpica-f1/blob/main/TERMS.md)). **We could not read TERMS.md from here.** Dominic needs to read it before switching on (step 1). Jolpica asks for donations towards hosting (about $45 a month, per the README); a small donation once the site earns would be a nice gesture, not a requirement we know of.

### Why not OpenF1

OpenF1 (openf1.org, read 30 Dec 2026) is free for historical data but its site says it is "Licensed under CC BY-NC-SA 4.0" and "intended solely for non-commercial analysis and fan engagement"; live data is a paid tier (€9.90 a month) for "Personal use". Paddock Whispers is funded by ads, so that is commercial use: OpenF1 would need a licence agreed with them first. Not used.

### What we publish

Only the classified order, driver, team, time or status, points and best qualifying time. No live timing, no telemetry, no F1 logos or images. Every results section and card says the data is from Jolpica (unofficial), that the result is provisional, and links to the Formula 1 results page for later penalties. Results are refreshed each hour the Action runs (Friday to Monday) until 48 hours after the session, to pick up stewards' changes, then marked final.

## Files

| File | What it does |
|---|---|
| `src/data/results-config.json` | The switch: `enabled`, `terms_accepted` (both false), season, base URL |
| `scripts/results-fetch.js` | Fetches finished sessions (waits 3 hours after the session start time in `races-2027.json` `utc`) |
| `scripts/results-card.js` | Makes the results cards into `src/assets/results/` |
| `scripts/lib/results.js` | Parses Jolpica JSON, renders the results table HTML |
| `build.js` | Race-week pages show `src/data/results-2027/<slug>.json` if it exists |
| `.github/workflows/results.yml` | Hourly Friday to Monday; does nothing unless switched on |
| `scripts/results-test.js` | Offline test with made-up drivers ("Test Driver 1" etc.), writes only to a temp folder |

Race-week pages themselves stay hidden until `src/data/races-2027.json` has `"published": true`.

## Switching on (needs Dominic)

1. Read Jolpica's [Terms of Use](https://github.com/jolpica/jolpica-f1/blob/main/TERMS.md) and confirm they allow use on an ad-funded site, with any attribution they ask for (update the credit line in `scripts/lib/results.js` and `scripts/results-card.js` if needed).
2. In `src/data/results-config.json` set `"enabled": true` and `"terms_accepted": true`.
3. Test once on a real past race from a computer with internet: change `season` to 2026 temporarily, run `node scripts/results-fetch.js --only <slug> --out /tmp/pw-test` with a 2026 races file, or simply wait for the first 2027 session and run the Action by hand (GitHub: Actions > Results engine > Run workflow). Check the three endpoints return data and the page looks right.
4. GitHub: Settings > Secrets and variables > Actions > Variables > New repository variable: `RESULTS_ENGINE` = `on`.
5. To switch off at any time: delete the variable or set `enabled` to false.

## Running it by hand

```
node scripts/results-fetch.js --dry-run        # what is due
node scripts/results-fetch.js                  # fetch (only when switched on)
node scripts/results-card.js bahrain race      # one card
node scripts/results-card.js --all             # any missing cards
node scripts/results-test.js                   # offline test
```

A wrong result (data error, not a penalty): fix the row in the JSON, add `"correction": "<date>: <what changed>"` to the file, and remake the card with `--force`.
