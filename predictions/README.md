# The Paddock Whispers Predictor League: not switched on

Pick the top three for every 2027 Grand Prix and play all season. **Free entry only, always.** No entry fee, no paid upgrades, no betting links. Paid entry with prizes funded by the entries would be pool betting under the Gambling Act 2005 and need a Gambling Commission licence. Never call it "F1 Fantasy" (that is Formula 1's own game); it's "the Predictor League".

Pages: `/predictor-league/` (`src/pages/predictor-league.html`, draft) is the league. The older `/predictions/` page (approved, simple version) can redirect there once the league is approved. Terms: `/predictor-league/terms/` (queue item 22, to be checked by a solicitor before launch).

## How it works
- **Joining:** display name, email address (to run the league and contact winners), a tick to accept the terms (required), a tick to confirm 18+ and UK (needed only to win a prize; anyone can play) and a separate, unticked newsletter opt-in. One entry per email address. The consent record (terms version, 18+ answer, newsletter answer, time) is stored with the player. Players can change the newsletter choice at any time (`/consent`).
- **Picks:** P1, P2 and P3 before qualifying starts (closing time from `utc.qualifying` in `src/data/races-2027.json`). Picks can be changed until then.
- **Scoring:** 3 points for a driver in the right place, 1 for a podium driver in the wrong place, 2 bonus for a perfect podium (11 max a race).
- **Tie-breaks:** points, then exact positions, then perfect podiums, then earliest join time. These must match the terms.
- **Tables:** season, each race, each month (races counted in the month of the race date), and each mini-league.
- **Mini-leagues:** any player can create one (up to 10 each) and gets a six-character code (no 0/O/1/I/L), which friends use to join. A mini-league table is its members' season points.
- **Season prize:** the page shows `PRIZE_TEXT` (a Worker variable) or "Season prize to be announced". The sponsor pitch (item 23) is about filling this.
- **Results:** after each race the podium is posted to the admin endpoint with `ADMIN_TOKEN`, and all tables are rebuilt. The results engine (`docs/results-engine.md`) can supply the podium once both are switched on; posting stays a deliberate step.
- **Winners:** `/export` (admin only) lists the top players with email and prize eligibility for the promoter to contact. Emails never appear in public tables or responses.

## Endpoints (Cloudflare Worker, `predictions/worker.js`)
| Method | Path | What it does |
|---|---|---|
| GET | `/api/predictions/races` | Season, drivers, prize text, each race with closing time and open status |
| POST | `/api/predictions/join` | `{ name, email, terms, adult, marketing }` creates a player, sets the `pw_player` cookie |
| POST | `/api/predictions/consent` | `{ marketing }` changes the newsletter choice |
| POST | `/api/predictions/pick` | `{ round, p1, p2, p3 }` saves or updates picks |
| GET | `/api/predictions/mine?round=N` | The player's picks, mini-leagues and eligibility |
| GET | `/api/predictions/leaderboard` | Season table; `?round=N` one race; `?month=YYYY-MM` one month |
| POST | `/api/predictions/league/create` | `{ name }` makes a mini-league, returns its code |
| POST | `/api/predictions/league/join` | `{ code }` |
| GET | `/api/predictions/league/<CODE>` | That mini-league's table |
| POST | `/api/predictions/result` | Admin: `{ round, p1, p2, p3 }`, rebuilds every table |
| GET | `/api/predictions/export?top=10` | Admin: top players with contact email and prize eligibility |

Everything returns "not open yet" unless `GAME_OPEN` is `"true"`.

## Storage (Workers KV)
Keys are listed at the top of `worker.js`. Email addresses are stored in the player record (needed to contact winners) and as a SHA-256 hash for the one-entry check. KV is eventually consistent (up to about a minute), fine for picks that close at qualifying. Past a few thousand players, move to D1 (Cloudflare's SQL database): table rebuilds read every pick. Check Cloudflare's current free limits before launch.

## Before switching on (needs Dominic)
1. Terms (item 22) checked by a solicitor and published at `/predictor-league/terms/`.
2. Privacy notice: add the league (email, display name, picks, consent record; purpose: running the league, contacting winners, newsletter only with opt-in; how long it's kept; who the promoter is). Cookies page: add `pw_player` (strictly necessary for the game).
3. Create a KV namespace; merge `predictions/wrangler.example.jsonc` into `wrangler.jsonc` with its id; `npx wrangler secret put ADMIN_TOKEN`.
4. Set `PRIZE_TEXT` when a prize is agreed, and `GAME_OPEN` to `"true"`.
5. Approve `/predictor-league/` (draft) and decide whether `/predictions/` redirects to it.

## Test
`node predictions/test.mjs` checks scoring, tie-breaks, joining rules (email, terms, one entry each, consent recorded), picks, results, season/race/month tables, mini-leagues, consent changes and the admin export, with made-up players and an in-memory store.
