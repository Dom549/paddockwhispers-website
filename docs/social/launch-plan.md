# Launch social plan: the first 14 days (Thursday 31 December 2026 to Wednesday 13 January 2027), plus February launch season

**This is a draft. Nothing here is posted until Dominic approves it.** Prepared 30 December 2026.

The site went live on 30 December 2026 (Dominic approved the launch that day). The six approved posts publish one a day from 30 December to 4 January. The queue item originally planned this around a 2 February launch, so the plan now starts on the first day after the launch, 31 December. The big February moments (Williams' launch on 8 February, Milan on 17 and 18 February) are at the end, under "Launch season".

All posts go out from the Paddock Whispers GP brand accounts only: Facebook Page facebook.com/paddockwhispers and Instagram @paddockwhispersgp. There are no paid boosts. Facebook posts are link posts that show the link card (the article's `og_image`). Instagram posts use the portrait card (`ig_image`, 1080x1350) with "link in bio", and Reels use the MP4s in `docs/social/reels/`. Each caption goes out only once its article or guide is approved and live.

## Decisions for Dominic
1. **Approve the plan**, or tell me which days to change. Nothing is posted until you do.
2. **Items still waiting on approval** (review pack 2): the car launch guide, the fan poll and Silly Season part two. If one isn't approved, its slot uses the fallback shown.
3. **Posting times.** The times below are suggestions: lunchtime for Facebook and evening for Instagram, UK time. They are not based on data. After a few weeks of Meta Insights, we'll move them to when our followers are actually online.
4. **Freshness checks.** Before each post goes out, the worker rechecks its facts against the latest news. Each day lists what to recheck.

## At a glance

| Day | Article (Facebook link post) | Instagram | Image or Reel | Recheck first |
|---|---|---|---|---|
| Thu 31 Dec | Hello + car launch dates (post, 31 Dec) | Hello + **Reel** | `social-launch-day`, `reels/launch-car-launch-calendar.mp4` | New launch dates |
| Fri 1 Jan | Our 2027 predictions (post, 1 Jan) | Card | `2027-01-15-2027-season-predictions` | Nothing |
| Sat 2 Jan | Ten Sprints in 2027 (post, 2 Jan) | **Reel** | `reels/launch-ten-sprints-2027.mp4` | Nothing (calendar fixed) |
| Sun 3 Jan | Five dates to circle (post, 3 Jan) | **Reel** | `reels/launch-set-your-alarms.mp4` | Nothing |
| Mon 4 Jan | Silly Season, part one (post, 4 Jan) | Card | `2027-01-13-silly-season-column-1` | All five items |
| Tue 5 Jan | Meet the 2027 grid (post, 30 Dec) | Card | `2027-01-22-meet-the-2027-grid` | Mercedes formal announcement |
| Wed 6 Jan | How to watch F1 in the UK (guide) | Card | `guide-how-to-watch-f1-uk-2027` | NOW and Sky prices, free-to-air channel |
| Thu 7 Jan | F1 for beginners (guide) | Card | `guide-f1-for-beginners` | Nothing |
| Fri 8 Jan | 2027 calendar in UK time (guide) | Card | `guide-2027-calendar` | Nothing |
| Sat 9 Jan | Sim racing for beginners (guide) | Card | `guide-sim-racing-beginners` | Every price |
| Sun 10 Jan | Car launch calendar (guide, if approved) | Card | `guide-2027-car-launches` | New launch dates |
| Mon 11 Jan | F1 rules explained (guide) | Card | `guide-f1-rules-explained` | Any 2027 rule changes |
| Tue 12 Jan | Fan poll (if approved) | Card | `poll-2027-season` | Nothing |
| Wed 13 Jan | 60 days to Bahrain | Card | `social-60-days-to-bahrain` | Nothing |

Cards are in `src/assets/cards/`. Each has two files: `<name>.png` (1200x630, the link card) and `<name>-portrait.png` (1080x1350, for Instagram). The approved posts also have their own link cards in `src/assets/share/`, set as their `og_image`.

## Day by day

### Thursday 31 December: hello, and launch dates
**Facebook, 12:30** (link: paddockwhispers.com)
> psst... we're open. 👋 Paddock Whispers GP is a new home for Grand Prix news, views and gossip: short, sourced, and always clear about what's fact and what's rumour. New to F1 or been watching for decades, pull up a chair. Who are you backing for 2027?
>
> Unofficial fan site, not linked to F1 or any team.

**Instagram, 13:00** (`docs/social/instagram-post-1080x1080.png`, or `social-launch-day-portrait.png`)
> psst... we're open 👋 GP news, views and gossip, every rumour sourced and rated. Link in bio. Who are you backing for 2027?
> #F1 #F12027

**Facebook, 19:00** (link: /news/2027-car-launch-dates-explained/): use the car launch captions in `docs/social/README.md` (the ones headed "Mon 11 Jan", the old placeholder date).

**Instagram Reel, 19:30** (`docs/social/reels/launch-car-launch-calendar.mp4`, 13 seconds, silent, captions burned in)
> Who unwraps what, and when 📅 Williams first on 8 February, then a big week in Milan. Full launch calendar at the link in bio. Which reveal are you waiting for?
> #F1 #F1Launch #F12027

### Friday 1 January: New Year predictions
**Facebook, 12:30** (link: /news/2027-season-predictions/)
> New year, new predictions. 🎆 Ten calls for 2027 that we'll probably regret by May: ten Sprints, one new driver and the second year of the new rules. Bold, mild and frankly silly. What's your boldest call for 2027?

**Instagram, 18:00**
> Happy New Year! 🎆 10 calls for 2027, some bold, some mild, one we're absolutely certain about. Link in bio. Drop your boldest prediction below 👇
> #F1 #F12027 #F1Predictions

### Saturday 2 January: ten Sprints (Reel)
**Facebook, 12:00** (link: /news/ten-sprints-2027/): use the "Wed 20 Jan" caption in `docs/social/README.md`.

**Instagram Reel, 18:30** (`docs/social/reels/launch-ten-sprints-2027.mp4`)
> Ten Sprints in 2027 ⚡ Bahrain, Australia, Japan, Monaco and Abu Dhabi get their first one. Every Sprint time in UK time at the link in bio. A Sprint in Monaco: genius or procession? 👇
> #F1 #F1Sprint #F12027

### Sunday 3 January: five dates to circle (Reel)
**Facebook, 12:00** (link: /news/five-dates-to-circle-2027/): use the "Mon 18 Jan" caption in `docs/social/README.md`.

**Instagram Reel, 18:30** (`docs/social/reels/launch-set-your-alarms.mp4`)
> Set your alarms ⏰ Four 2027 races start before 9am UK time, and Las Vegas is 4am on a Sunday. Every time at the link in bio. Which early start are you braving?
> #F1 #F12027

### Monday 4 January: Silly Season, part one
Use the "Wed 13 Jan" captions in `docs/social/README.md`. **Recheck first:** the column draws on reports from June and December 2026. If any item has been overtaken (for example, a contract announced), update the column with a dated note before posting.

### Tuesday 5 January: the grid
Use the "Fri 22 Jan" captions in `docs/social/README.md`. **Recheck first:** whether Mercedes has formally announced Russell and Antonelli. If it has, remove the footnote from the post and the grid guide.

### Wednesday 6 January: how to watch
**Facebook, 12:30** (link: /guides/how-to-watch-f1-uk-2027/)
> Every session live, just the big ones, or free highlights? Here's how to watch F1 in the UK in 2027, what each option includes, and what it costs right now. How do you watch?

**Instagram, 19:00**
> How to watch F1 in the UK in 2027 📺 Sky, NOW, free-to-air and F1 TV Access, with prices. Link in bio. How do you watch?
> #F1 #F12027

**Recheck first:** NOW and Sky prices (last checked 29 December), and whether the 2027 free-to-air channel has been announced. Update the guide and its "last checked" date if anything has changed. Put no prices in the caption, because they change.

### Thursday 7 January: for new fans
**Facebook, 12:30** (link: /guides/f1-for-beginners/)
> New to F1? Pull up a chair. How a race weekend works, why tenth place gets one point, what a Sprint is and what the commentators mean by "undercut". Everything you need before Bahrain on 14 March. Who got you into F1?

**Instagram, 19:00**
> New to F1? 👋 Race weekends, points, Sprints and the words you'll hear, all in one guide. Link in bio. Who got you into F1?
> #F1 #F1Beginners

### Friday 8 January: the calendar
**Facebook, 12:30** (link: /guides/2027-f1-calendar/)
> 24 races, 10 Sprints and one 4am alarm in Las Vegas. Here's the whole 2027 season with every session in UK time (plus track and US times), so you can plan your Sundays and the odd Saturday at 2am. Which race are you circling first?

**Instagram, 19:00**
> The 2027 calendar, in UK time 📅 24 races from Bahrain on 14 March to Abu Dhabi on 12 December. Link in bio. Which one are you circling first?
> #F1 #F1Calendar #F12027

### Saturday 9 January: sim racing
**Facebook, 10:00** (link: /guides/sim-racing-for-beginners/)
> Ever wondered if you'd have made that move into Turn 1? A sim racing wheel is the cheapest way to find out without a crash bill. Here are the best-value set-ups at three budgets, and the one feature not to skimp on. Wheel or pad?

**Instagram, 18:00**
> Fancy a go yourself? 🎮 Best-value sim racing set-ups at three budgets. Link in bio. Wheel or pad?
> #SimRacing #F1

**Recheck first:** every price in the guide (its sources date from January 2026), and update the "last checked" date. If affiliate links have been added by then, the disclosure box must be switched on, and the caption gets "(contains affiliate links)".

### Sunday 10 January: the launch calendar guide
Only if the car launch guide is approved. **Facebook, 12:00** (link: /guides/2027-f1-car-launches/)
> Williams goes first on 8 February, Ferrari, Alpine and a Red Bull party follow on the 17th, and all 11 teams take the stage in Milan on the 18th. Here's every 2027 launch date announced so far, and we'll keep it updated as the rest land. Which livery are you most curious about?

**Instagram, 18:30** (`guide-2027-car-launches-portrait.png`)
> The 2027 launch calendar, kept up to date 📅 Seven teams still to name a date. Link in bio. Which reveal are you waiting for?
> #F1 #F1Launch

**Recheck first:** update `src/data/launches-2027.json` if any team has named a date. **Fallback** if the guide isn't approved: skip the day (the launch dates post went out on 31 December).

### Monday 11 January: rules
**Facebook, 12:30** (link: /guides/f1-rules-explained/)
> Here's a cheat sheet for the rules that actually decide races: tyre colours, five-second penalties, track limits and Overtake Mode, which replaced DRS. Which rule would you scrap?

**Instagram, 19:00**
> F1 rules explained 📋 Tyres, penalties, track limits and Overtake Mode, all in one place. Link in bio. Which rule would you scrap?
> #F1 #F1Rules

**Recheck first:** any rule changes announced for 2027.

### Tuesday 12 January: fan poll
Only if the poll is approved, with the wording fix in review pack 2. **Facebook, 12:30** (link: /poll/2027-season/)
> Your turn. Seven quick calls before a wheel turns: champion, constructors, Bahrain winner, the team to surprise us, and whether the first Monaco Sprint is a thriller or a procession. Screenshot your card and post it in the comments.

**Instagram, 19:00**
> Make your 2027 calls 🔮 Seven questions, 30 seconds, bragging rights only. Link in bio, then share your card in the comments.
> #F1 #F12027 #F1Predictions

**Fallback:** repeat the predictions question from 1 January as a text post: "Two weeks into 2027: who's your champion?"

### Wednesday 13 January: 60 days to go
**Facebook, 12:30** (link: /guides/2027-f1-calendar/), with `social-60-days-to-bahrain` card
> 60 days until lights out in Bahrain (Sunday 14 March, 3pm UK). Testing starts on 24 February, and launch season on 8 February. Here's every 2027 session in UK time. Who's counting down?

**Instagram, 19:00** (`social-60-days-to-bahrain-portrait.png`)
> 60 days to go ⏳ Bahrain, Sunday 14 March, 3pm UK. Link in bio for the full calendar. Who's counting down?
> #F1 #F12027

Fact check: 13 January to 14 March 2027 is 60 days.

## Launch season, February (for the next plan)
- **Wednesday 27 January:** Silly Season, part two, only once Dominic says "approved". Captions:
  - Facebook: "14 of the 22 drivers have nothing public beyond 2027, so the whispers are getting louder. 👀 Silly Season, part two: Leclerc and an old Aston Martin offer, Hamilton's 2028 option, and a Cadillac seat up for grabs. Every item sourced and rated. Who's moving for 2028?"
  - Instagram: "Silly Season, part two 🤫 Options, "maybe" and a seat up for grabs. Every rumour sourced and rated. Link in bio. Who's on the move for 2028?" #F1 #F1Gossip #SillySeason
  - Recheck every item and the "14 of 22" figure (from Grande Premio, 30 December 2026) first.
- **Sunday 7 February:** "Launch season starts tomorrow". Rebuild the launch Reel with any new dates (`node scripts/reel.js --spec docs/social/launch/reel-launch-calendar.json`) and post it again.
- **Monday 8 February, Williams launch day:**
  - Morning, on both accounts, with the `social-williams-first` card: "Launch season starts today: Williams are first to show their 2027 car, in London. We'll have the details as soon as the covers come off. What colour are you hoping for?"
  - After the reveal, write a short draft news post sourced to Williams' own announcement and send it to Dominic for approval. Use no Williams photos unless they're licensed: on the site, embed Williams' official social post. Then post the caption, filling the brackets from the announcement: "It's here: the Williams [car name, as announced] is the first 2027 car to be revealed. [One sourced detail.] If you're in London, the car is on show at a public exhibition from 11 to 28 February. Thumbs up or thumbs down on the livery?"
  - The exhibition dates are from GPblog (25 December 2026). Confirm them on Williams' site before posting.
- **Sunday 14 February:** "One month to Bahrain" with the `social-one-month-to-bahrain` card. "Roses are red, tyres are soft... one month today until lights out in Bahrain (Sunday 14 March, 3pm UK)."
- **17 and 18 February:** Ferrari, Alpine and Red Bull in Milan on the 17th, and F1 The Show on the 18th. Do a round-up post after each night.

## Every day
- Reply to comments in the house voice: friendly, never cruel. Don't engage with abuse; hide it or report it.
- Leave a post as it is once it's up, unless a fact is wrong. Then correct it and say so in a comment.
- No gambling or betting links, no race photos or TV stills, nothing about drivers' private lives.
- "F1" and "Formula 1" only to report and inform, in captions and hashtags. Never as our name.

## Files made for this plan
- Reels (13 seconds, 1080x1920, silent): `docs/social/reels/launch-ten-sprints-2027.mp4`, `launch-car-launch-calendar.mp4` and `launch-set-your-alarms.mp4`. Their specs are in `docs/social/launch/`. To rebuild one: `node scripts/reel.js --spec docs/social/launch/<file>.json`.
- Cards: `src/assets/cards/social-launch-day`, `social-60-days-to-bahrain`, `social-williams-first` and `social-one-month-to-bahrain` (each `.png` and `-portrait.png`), made with `node scripts/og-card.js --name ...`.
