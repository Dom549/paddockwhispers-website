# Predictions game (simple version): not switched on

Pick the top three for each Grand Prix. Free to play, just for fun: **no prizes, no entry fee, no betting links** (prizes would bring competition rules and possibly prize-promotion law into play, so that's a separate decision for Dominic).

## How it works
- A player joins with a display name only (no email). A random player id goes in a cookie (`pw_player`, a strictly necessary cookie for the game; add it to the cookies page when the game goes live).
- Before qualifying starts for a race, the player picks P1, P2 and P3 from the 22 drivers. They can change their picks until qualifying starts; the closing time comes from `utc.qualifying` in `src/data/races-2027.json`.
- After the race, Dominic (or a scheduled task he approves) posts the podium to the admin endpoint with the `ADMIN_TOKEN` secret. The leaderboard is rebuilt.
- Scoring: 3 points for the right driver in the right place, 1 point for a podium driver in the wrong place, 2 bonus points for a perfect podium (11 maximum per race).

## Endpoints (Cloudflare Worker, `predictions/worker.js`)
| Method | Path | What it does |
|---|---|---|
| GET | `/api/predictions/races` | Season, drivers, each race with its closing time and whether it's open |
| POST | `/api/predictions/join` | `{ name }` creates a player and sets the cookie |
| POST | `/api/predictions/pick` | `{ round, p1, p2, p3 }` saves or updates picks (rejected once qualifying starts) |
| GET | `/api/predictions/mine?round=N` | The player's picks for a race |
| GET | `/api/predictions/leaderboard` | Top 100 |
| POST | `/api/predictions/result` | Admin only: `{ round, p1, p2, p3 }` saves the podium and rebuilds the leaderboard |

Every endpoint returns "not open yet" unless the `GAME_OPEN` variable is `"true"`.

## Storage (Workers KV, one namespace)
- `player:<id>`, `pick:<season>:<round>:<id>`, `result:<season>:<round>`, `board:<season>`.
- KV is eventually consistent (a pick can take up to about a minute to show everywhere), which is fine for a game where picks close at qualifying. If it grows past a few thousand players, moving to D1 (Cloudflare's SQL database) would make the leaderboard rebuild cheaper.
- Workers KV has a free allowance; check Cloudflare's current limits before launch. Nothing here should cost money at small scale, but confirm before switching on.

## Test
`node predictions/test.mjs` runs the scoring and the full join → pick → result → leaderboard flow against an in-memory store.

## To switch on (needs Dominic)
1. Create a KV namespace in Cloudflare and copy its id.
2. Merge `predictions/wrangler.example.jsonc` into `wrangler.jsonc`, with the id.
3. `npx wrangler secret put ADMIN_TOKEN`.
4. Set `GAME_OPEN` to `"true"`, add the cookie to the cookies page, and approve the `/predictions/` page (draft).
