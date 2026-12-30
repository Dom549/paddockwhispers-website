# Predictor League terms: notes for Dominic and the solicitor

Draft terms: `src/pages/predictor-league-terms.html` (draft, noindex, at `/predictor-league/terms/` once approved). **To be checked by a solicitor before launch.** Prepared 30 December 2026. This is not legal advice.

## What the CAP Code asks for, and where it is

Rules from the [CAP Code section 08, Promotional marketing](https://www.asa.org.uk/type/non_broadcast/code_section/08.html) (read 30 Dec 2026), with CAP's AdviceOnline on [competitions](https://www.asa.org.uk/advice-online/promotional-marketing-competitions.html) (4 Feb 2026) and [terms and conditions](https://www.asa.org.uk/advice-online/promotional-marketing-terms-and-conditions-tcs.html) (28 Aug 2026).

| CAP rule | Requirement | Terms section |
|---|---|---|
| 8.17.1 | How to participate, with significant conditions and costs | 3 (free, no costs: 2.1) |
| 8.17.2 | Free entry route explained | 2.1 (all entry is free) |
| 8.17.3 / 8.17.4 | Start date; prominent closing date (prize promotions are "likely to need a closing date") | 3.3 (each race), 3.4 (league) |
| 8.17.5 | Proof of purchase | None needed (2.1) |
| 8.17.6 | Number and nature of prizes | 6.1 (fill in) |
| 8.17.7 | Restrictions such as location and age; any need for permission from an adult | 2.2, 2.3 |
| 8.17.9 | Promoter's name and address | 1.1 (fill in) |
| 8.20 | Don't exaggerate chances of winning | Page copy makes no claim about chances |
| 8.24 / 8.26 | Draws need random selection; competitions open to subjective judging need an independent judge | 5.3: decided by points, no subjective judging |
| 8.27 | Withhold prizes only for criteria set out clearly in the rules | 2.2, 2.4, 2.5, 7.2, 9.1 |
| 8.28.1 | Limit on entries | 2.5 (one per person) |
| 8.28.2 | Cash alternative or not | 6.2 (choose) |
| 8.28.3 | Prize date if more than 30 days after closing (8.15.1: normally within 30 days) | 7.3 |
| 8.28.4 | How and when winners are told | 7.2 |
| 8.28.5 | Show a valid award took place, ordinarily surname and county; tell entrants beforehand and let them object | 7.4 |
| 8.28.6 | In a competition, the criteria and mechanism for judging | 4 and 5 |
| 8.28.9 | Intention to use winners in publicity | 7.5 |
| 8.17 (online) | Significant conditions in the promotion itself, not only in a linked page | The league page's small print states free entry, one per person, 18+ and UK for prizes, and links the terms. Add closing date and prize once known. |

CAP's background note says promoters "should take legal advice" so the mechanism does not become an unlawful lottery under the Gambling Act 2005. Free entry (no payment of any kind) is the key safeguard; keep it that way. CAP Section 08 has no rule on marketing consent, so the newsletter opt-in follows data protection law and the ICO's guidance (separate, unticked box, easy to withdraw: already built).

## Fill in before the solicitor sees it ([square brackets] in the terms)
1. Promoter's legal name and full postal address, and a contact email (hello@paddockwhispers.com once forwarding is set up).
2. The prize: what it is, value, exclusions, whether there's a cash alternative; for a trip, dates, travel and what's not included. Sponsor's name and address if there is one.
3. Opening date of the league.
4. Territory for prizes (UK only is simplest).
5. How long league data is kept (draft says 12 months after the season).

## Questions for the solicitor
1. Is the tie-break order in 5.2 (exact picks, perfect podiums, then earliest join time) acceptable, or should the last step be a skill question judged by an independent judge (which brings in rule 8.26)?
2. Minimum age to play (not to win), and whether under-18s need parental consent (2.3). CAP Section 5 (children) also applies to anything aimed at children.
3. How late penalties are handled (4.2): is "applied if made before the next race's picks close" fair and clear?
4. Is the league safely a prize competition (skill) and not a lottery or betting, given it is free to enter?
5. Do the terms need a liability clause, and is England and Wales the right governing law?

## Things the build needs to match
- Section 4.3 (driver replaced): the Worker's driver list is fixed in `predictions/worker.js`; add a way to add a reserve driver mid-season before launch.
- Section 7.4: add a winners page or post when the season ends.
- Section 8.3: update the privacy notice and cookies page before launch (also listed in `predictions/README.md`).
