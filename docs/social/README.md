# Paddock Whispers GP social starter pack

Everything here is ready to use once Dominic has created the @paddockwhispers accounts. Nothing has been posted. Post only as the Paddock Whispers GP brand accounts, never a personal profile, and no paid boosts without Dominic's say-so. Captions go out only once the matching article is approved and live.

## Files
- `profile-picture-512.png`: the PW icon (same as the site icon). Works as a round crop on both Instagram and Facebook.
- `facebook-cover-1640x624.png`: Facebook Page cover. The logo sits in the middle so it survives the mobile crop.
- `instagram-post-1080x1080.png`: square logo post, for a first "hello" post or pinned post.
- Article share images are in `src/assets/share/` (1200x630, made with `node scripts/share-image.js`). For Instagram, the same image works in a 1.91:1 post.
- To re-render the covers: `node scripts/social-covers.js`.

## Bios

**Instagram** (150 characters max; this is 121):
> psst... GP news, views and gossip 🏎️ Every rumour sourced and rated. Unofficial fan site, not linked to F1 or any team. 👇

Link in bio: https://paddockwhispers.com

**Facebook Page**
- Name: Paddock Whispers GP
- Category: News & media website
- Short description (255 max):
> GP news, views and gossip for fans old and new. Every rumour comes with its source and our honest likelihood rating. An unofficial fan site, not associated with Formula 1, the FIA or any team or driver.
- Website: https://paddockwhispers.com

## Captions for the first two weeks
Dates match the draft posts (placeholder launch fortnight, 11 to 22 January 2027; shift them if the launch week moves). Facebook: a link post with the link card. Instagram: the share image with "link in bio".

### Day 0 (launch day): hello
**Facebook / Instagram**
> psst... we're here. 👋 Paddock Whispers GP is a new home for Grand Prix news, views and gossip: short, sourced, and always clear about what's fact and what's rumour. New to F1 or been watching for decades, pull up a chair. Who are you backing for 2027?
>
> Unofficial fan site, not linked to F1 or any team.

### Mon 11 Jan: 2027 car launch dates explained
**Facebook**
> Williams goes first on 8 February. Ferrari and Alpine follow on the 17th, and the whole grid turns up in Milan the next day. Here's the 2027 launch calendar so far, and why launch cars aren't always the real thing. Which reveal are you most excited about?

**Instagram**
> The 2027 launch calendar is taking shape 📅 Williams 8 Feb · Ferrari and Alpine 17 Feb · everyone in Milan 18 Feb. Full list at the link in bio. Which reveal are you waiting for?
> #F1 #Formula1 #F12027

### Wed 13 Jan: Silly Season, part one
**Facebook**
> The 2027 grid is settled, so naturally everyone's whispering about 2028. 👀 Our first Silly Season column: every rumour named with its source, labelled as a rumour, and rated for likelihood. What's the move you'd most like to see?

**Instagram**
> Silly Season, part one 🤫 The 2028 whispers have started. Every rumour sourced and rated (no made-up "insiders" here). Link in bio. What move would you love to see?
> #F1 #F1Gossip #SillySeason

### Fri 15 Jan: our 2027 predictions
**Facebook**
> Ten predictions for 2027 that we'll probably regret by May. 😅 Ten Sprints, one new driver and a second year of the new rules. Bold, mild and frankly silly calls inside. What's your bold prediction?

**Instagram**
> 10 calls for 2027 🔮 Some bold, some mild, one we're absolutely certain about. Link in bio. Drop your boldest prediction below 👇
> #F1 #F12027 #F1Predictions

### Mon 18 Jan: five dates to circle
**Facebook**
> A 2am Sprint in Melbourne, a 4am finish in Las Vegas, and Silverstone's Sprint weekend. Five dates UK fans will want in the diary, with every time in UK time. Which one are you setting an alarm for?

**Instagram**
> 5 dates to circle for 2027 ⭕ All times UK. Yes, one of them is 2am. Link in bio. Which race are you most looking forward to?
> #F1 #F1Calendar #F12027

### Wed 20 Jan: ten Sprints in 2027
**Facebook**
> F1 goes from six Sprint weekends to ten in 2027, with first-ever Sprints in Bahrain, Australia, Japan, Monaco and Abu Dhabi. Here's where, when, and why it could decide the title. A Sprint in Monaco: genius or procession?

**Instagram**
> 10 Sprints in 2027 ⚡ Five of them are brand new, including Monaco. Link in bio for the full list. Monaco Sprint: yes or no? 👇
> #F1 #F1Sprint #F12027

### Fri 22 Jan: meet the 2027 grid
**Facebook**
> 11 teams, 22 drivers, and only one new face: Rafa Câmara joins Haas. Here's who's driving where in 2027. Who's your pick for rookie of the year?

**Instagram**
> Meet the 2027 grid 🏁 21 drivers stay put, one new face at Haas. Who's driving where: link in bio. Who are you supporting this year?
> #F1 #F12027 #F1Grid

## Hashtag notes
Keep to two or three per post. "F1" and "Formula 1" are fine in hashtags and captions to report and inform, but never as our brand name or logo.

## Images and Reels (tools)
- Article cards: `node scripts/og-card.js <post or guide file>` (or `--all`) makes `src/assets/cards/<name>.png` (1200x630, link card) and `<name>-portrait.png` (1080x1350, Instagram feed). The portrait one is the `ig_image` in each post's front matter.
- Results cards: `node scripts/results-card.js <race slug> [race|sprint|qualifying]` once the results engine has the data (see docs/results-engine.md).
- Reels: `node scripts/reel.js --results <race slug> [session]` or `--ratings src/posts/<ratings post>.md` makes a silent 13-second 1080x1920 MP4 in `docs/social/reels/`: title, the top 10 revealed from tenth up to first, three burned-in captions and the logo end card. `--spec <file.json>` for anything else (format in the script). Original graphics only: no footage, photos or music. If music is ever added, use only a track licensed for commercial use and keep the licence in docs/social/. Reels are never posted without Dominic's say-so.
