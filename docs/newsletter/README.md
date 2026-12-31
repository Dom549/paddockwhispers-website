# The Paddock Whispers GP email

Two editions a week, both made from the same template:
- **Monday race recap**: the weekend's result, our ratings, the week's stories and what's next (in UK time). In the off-season it's a catch-up on the week.
- **Wednesday gossip**: the week's rumours, each labelled, sourced and rated, plus a question for readers to reply to.

**Everything here is switched off.** No list exists yet, and nothing is sent until Dominic has a Brevo account and list and approves the first issue. Prepared 30 December 2026.

## Files
- `template.html`: the email shell (header, footer with the unsubscribe link, sender address and unofficial-fan-site line). It is built for email clients: tables, inline styles, web-safe fonts and a 600px width that shrinks on phones.
- `examples/monday-recap.json` and `examples/wednesday-gossip.json`: sample issues built from content that is already approved (the 4 January posts and Silly Season part one).
- `out/`: built emails, ready to paste into Brevo. Rebuild them, don't edit them.
- `scripts/newsletter.js`: builds an issue. `node scripts/newsletter.js docs/newsletter/examples/wednesday-gossip.json`, and `node scripts/newsletter.js --test` checks the examples and the safety checks.
- Sign-up box for the site: `scripts/lib/signup.js` with `src/data/newsletter.json` (off). Tested by `node scripts/signup-test.js`.

## Writing an issue
Copy an example, change `name`, `issue_date`, `subject` (under about 50 characters) and `preheader` (the preview line, under about 90), then list the blocks in order:

| Block | Use for | Fields |
|---|---|---|
| `intro` | Opening paragraph | `title`, `text` |
| `story` | One article with its card | `kicker`, `title`, `text`, `url`, `image`, `button` |
| `result` | Monday: top three (or top 10) from the official classification | `kicker`, `title`, `rows` [{`pos`, `driver`, `team`}], `source`, `url` |
| `rumour` | Wednesday: one rumour | `label` (Rumour / Report / Speculation, not a report), `title`, `text`, `source`, `source_url`, `source_date`, `rating` |
| `dates` | What's next, UK time | `title`, `rows` [{`when`, `what`}], `source`, `url` |
| `links` | A short reading list | `title`, `items` [{`title`, `url`, `text`}] |
| `question` | Something for readers to reply to | `title`, `text` |
| `signoff` | Closing line, plus the rumours-are-not-facts note | `text` |

`text` fields allow `**bold**` and `[links](https://...)`. Site links can start with `/`.

The script **refuses to build** an issue if a rumour has no label, source, source link or likelihood rating (the rating must start with one of: don't hold your breath, unlikely, possible, likely, very likely, start printing the T-shirts), if a quote has no linked source, if results have no source line, or if it finds wording we never publish or any gambling or betting mention.

For a race Monday, the `result` block takes its rows from the results engine file (`src/data/results-2027/<race>.json`) once that is switched on. Never type a result from memory.

## The rules for every send (UK law and our own)
- **Consent.** Only people who ticked the unticked sign-up box (or the Predictor League's separate newsletter box) get it. That's what UK rules on marketing emails (PECR) expect for people who aren't customers. Brevo keeps the record of when and where each person signed up.
- **Unsubscribe in every email.** The footer uses Brevo's `{{ unsubscribe }}` tag, and `{{ mirror }}` for "view in your browser". Both are set in `src/data/newsletter.json`. Check they match Brevo's current tag names when the account is set up.
- **Who it's from.** Sender name "Paddock Whispers GP", from hello@paddockwhispers.com once forwarding works. The footer has a slot for a sender postal address (Brevo and many inbox providers expect one; check Brevo's requirement at set-up). Fill in `sender_address` in `src/data/newsletter.json` (Dominic's choice; a business or virtual address keeps his home address private).
- **Same house rules as the site.** Rumours are sourced, labelled and rated, quotes are linked, there's no gambling, nothing about private lives, and nothing that talks down to readers.
- **Sponsored content** (for example, a Predictor League prize partner) is labelled "Sponsored" or "In partnership with".

## Switching on (needs Dominic)
1. Create a Brevo account and a list called "Paddock Whispers GP newsletter". Turn on double opt-in (recommended: it proves the address is real and the person asked).
2. In Brevo, build a sign-up form for that list with an email field and a consent checkbox. Copy the form's action URL and field names into `src/data/newsletter.json` (`form_action`, `email_field`, `consent_field`).
3. Update the privacy notice (`src/legal/privacy.html`) to cover the newsletter: what we collect (email address, sign-up date and source), why (to send the newsletter, with consent), who processes it (Brevo), how long we keep it, and how to unsubscribe. **The build refuses to show the sign-up box until the privacy notice mentions the newsletter**, and while it still says the site collects no personal information.
4. Fill in `sender_address`, then set `signup_live` to `true`, run `node build.js` and push. The box appears at the end of every post and guide. Any other page can place it with `{{signup}}`.
5. Build the first issue, send a test to Dominic, and send it only after he approves.
