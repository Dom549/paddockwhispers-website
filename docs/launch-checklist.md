# Launch checklist

Checked 30 December 2026. **The site is already live:** Dominic approved the launch on 30 December, `launched` is `true`, and every page except the 404 page can be indexed. This list was first planned for a 2 February launch. It now records what's in place and what's still to do before the next switches go on (ads, the newsletter, the Predictor League, race-week pages).

Status: **Done** (in place and checked) · **Ready** (built and waiting for a switch or an approval) · **Needs Dominic** (a sign-in, a choice or an approval only he can give).

## Urgent: needs Dominic now that the site is live
| Item | Status | Detail |
|---|---|---|
| hello@paddockwhispers.com forwarding | **Needs Dominic** | The privacy notice, terms and corrections pages all give this as the contact address, and readers can now see it. Until Cloudflare Email Routing forwards it, emails to it may go nowhere. Data protection requests could arrive there, so this is worth doing first. (Cloudflare dashboard > paddockwhispers.com > Email > Email Routing.) |
| Submit sitemaps in Search Console | **Needs Dominic** (check) | The verification file and meta tag are in the site (commits on 30 Dec), so the property looks set up. Add `sitemap.xml` and `news-sitemap.xml` under Sitemaps if that isn't done yet (steps in `docs/seo-setup.md`). |
| Link the social accounts | **Needs Dominic** | Add `"facebook": "https://www.facebook.com/paddockwhispers"` and `"instagram": "https://www.instagram.com/paddockwhispersgp/"` to `social` in `src/site.json`. That feeds the `Organization` `sameAs` for Google. (Claude doesn't change site.json.) |

## Content
| Item | Status | Detail |
|---|---|---|
| Six approved posts | **Done** | Publishing one a day, 30 December to 4 January (future-dated posts appear on their day after the morning rebuild). |
| Six approved guides and the predictions page | **Done** | Live. `published: 2026-12-30` added to each guide today, so Google sees a publish date in the guide's `Article` data. |
| Review pack 2 (car launch guide, Silly Season part two, fan poll, Predictor League page and terms, sponsor pack) | **Needs Dominic** | Waiting for his replies. Artifact "Paddock Whispers drafts, pack 2". |
| Freshness | **Ready** | Prices in the viewing guide were checked on 29 December, and the sim racing prices date from January 2026. Recheck both before they're promoted (see `docs/social/launch-plan.md`). |
| Race-week pages (25) | **Ready** | Built, hidden until `"published": true` in `src/data/races-2027.json`. Suggest switching on by testing week (24 February). Dominic's call. |

## Legal pages and house rules
| Item | Status | Detail |
|---|---|---|
| Privacy notice, cookies, terms, corrections, About | **Done** | All live. The privacy notice and cookies page say truthfully that the site collects no personal information and sets no advertising or analytics cookies. |
| Unofficial footer on every page | **Done** | Checked in the built site: on every page except Google's verification file (which isn't a page). |
| No race photos, TV stills or third-party images | **Done** | Every image on the built site is our own (cards, share images, logo). None loads from another site. |
| No third-party scripts | **Done** | The built site loads no outside scripts, so there are no analytics or tracking cookies today. |
| Wording check | **Done** | `node build.js` reports no wording flags. |
| Privacy notice update for the newsletter and Predictor League | **Ready to draft** | Needed before either goes on. The newsletter build refuses to show the sign-up box until the notice covers it. Claude can draft the wording for approval. |

## Cookie consent (only once ads or analytics are added)
| Item | Status | Detail |
|---|---|---|
| Consent banner | **Not needed yet** | No non-essential cookies today. UK rules (PECR) require consent before setting non-essential cookies, so the banner must go in **before** any ad or analytics code. |
| Ads in the UK: certified CMP | **Needs Dominic** (at AdSense set-up) | Google: "As of 16 January 2024, a certified CMP integrated with the TCF is required when serving personalized ads to users in the EEA and UK." Google's own European regulations message in AdSense's Privacy & messaging tab is certified for this ([AdSense Help](https://support.google.com/adsense/answer/13554116), read 30 Dec 2026). Using it is the simplest option. |
| Predictor League cookie | **Ready** | `pw_player` is strictly necessary to keep a player signed in. It still needs listing on the cookies page when the league opens. |

## Search and discovery
| Item | Status | Detail |
|---|---|---|
| Search Console | **Done** (verification), sitemaps to check above | |
| Google News / Publisher Center | **Done** (nothing to submit) | Google News discovers publications automatically now. The news sitemap is in place. See `docs/seo-setup.md`. |
| Structured data | **Done** | `WebSite`, `Organization`, `NewsArticle`, guide `Article`, `BreadcrumbList`. Test a live article at search.google.com/test/rich-results (needs Dominic's browser, or ask Claude for a check). |
| Discover images (16:9, picture-led) | **Needs Dominic** (a choice) | Optional. See `docs/seo-setup.md` section 5. |

## Money
| Item | Status | Detail |
|---|---|---|
| Google AdSense application | **Needs Dominic** | Apply with his Google account. Before ad code goes on the site: the CMP (above), and updated privacy and cookies pages that name Google as an ad partner. Ad slot placeholders are queue item 29. |
| Affiliate programmes | **Needs Dominic** | Sign-ups are his. Disclosure boxes are ready in the sim racing guide. |
| Sponsor outreach | **Needs Dominic** | The pitch pack is ready. Nobody has been contacted. |

## Email and the Predictor League
| Item | Status | Detail |
|---|---|---|
| Newsletter | **Ready** (off) | The template, issue builder and sign-up box are built (`docs/newsletter/README.md`). Needs a Brevo account and list, a sender address and the privacy update. |
| Predictor League | **Ready** (off) | Needs a solicitor's check of the terms, Cloudflare KV storage (Dominic's sign-in), the privacy and cookies updates, and his approval. |
| Results engine | **Ready** (off) | Dominic to read the Jolpica terms, then follow `docs/results-engine.md`. |

## Social
| Item | Status | Detail |
|---|---|---|
| Accounts | **Done** | Facebook Page and Instagram are created and linked (30 Dec). |
| Bios, profile picture, cover | **Ready** | `docs/social/README.md`. |
| First 14 days of posts | **Needs Dominic** | `docs/social/launch-plan.md`, 31 December to 13 January, with three Reels. Nothing is posted until he approves. |
