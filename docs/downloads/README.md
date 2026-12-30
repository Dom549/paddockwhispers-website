# Free downloads (income actions 31 and 34)

Two printable PDFs for new newsletter subscribers. **Switched off**: they're kept here in `docs/` (not part of the public site) until the newsletter sign-up exists. Made 30 December 2026.

| File | What it is |
|---|---|
| `wall-planner-2027.pdf` | A3 landscape season planner: all 24 rounds with UK race, qualifying and Sprint times, Sprint weekends marked, and a "winner" line to fill in. |
| `race-draw-kit-2027.pdf` | A4, 4 pages: 22 cut-out driver slips, a who-drew-who sheet and a race-by-race season tracker. |

Rebuild both from the data with `node scripts/downloads.js` (for example, after a time change in `src/data/races-2027.json`, or if a driver changes seat).

## The draw kit has no money in it, on purpose
The queue called this an "office sweepstake kit". It's written as a **free draw for bragging rights**, with no stakes or entry fee and no talk of money. That keeps it well away from our no-gambling rule, and from the Gambling Act rules on work lotteries. **Dominic:** if you'd like a version that mentions money, take advice first. As it stands, it's the one to give away.

## Switching on (after the Brevo list exists, see docs/newsletter/README.md)
1. Copy both PDFs to `src/assets/downloads/` so they're served at `/assets/downloads/<file>.pdf`.
2. Add both links to the Brevo double opt-in confirmation (or first welcome) email, so they arrive once someone has signed up and confirmed.
3. Mention them in the sign-up box ("Sign up and get the 2027 wall planner and race draw kit, free").
4. Note: anyone with the direct link can still download the files. That's normal for a free sign-up gift and is fine here. Don't promise they're "exclusive".
