# Welcome email series (income action 48)

Four emails for new subscribers, sent automatically by a Brevo automation once someone confirms their sign-up. **Off**: nothing is sent until the Brevo list exists and Dominic approves. Written 30 December 2026.

| # | Send | Subject | Points to | Can't go out until |
|---|---|---|---|---|
| 1 | Straight after confirming | psst... welcome to Paddock Whispers GP | Free wall planner and race draw kit, house rules | The PDFs are copied to `src/assets/downloads/` (see `docs/downloads/README.md`) |
| 2 | 2 days later | New to F1, or just rusty? Start here | Beginners, calendar, how to watch, rules and grid guides (all live) | Nothing |
| 3 | 4 days later | Fancy beating your mates at F1? | Predictor League | **The league is open** (terms checked by a solicitor, switched on and approved). Until then, skip email 3 or point it at /predictions/ |
| 4 | 7 days later | Could you have made that move into Turn 1? | Sim racing for beginners guide | Nothing. If affiliate links are added to that guide, add "(contains affiliate links)" by the link |

Once Dominic approves the draft guides, swap them in: email 2 can add the tyres, points and glossary guides, and email 4 the two buying guides.

Build: `node scripts/newsletter.js docs/newsletter/welcome/<file>.json` creates `docs/newsletter/out/welcome-*.html`. Paste each one into a Brevo automation step ("Contact subscribed to list", then wait, then send). The same checks apply as for the weekly emails: sourced rumours, linked quotes, no gambling, an unsubscribe link in every email.
