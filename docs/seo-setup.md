# SEO setup: Search Console, Google News, structured data, sitemaps, Discover

Prepared 30 December 2026. Nothing here has been switched on or signed up for. Steps marked **Dominic** need his Google account or Cloudflare sign-in. Do these on launch day, after `launched` is set to true in `src/site.json` (until then every page carries `noindex`, so Google will not index anything even if Search Console is set up).

## 1. Google Search Console (Dominic, about 10 minutes)

Use a **Domain property** (covers http, https, www and every subdomain in one go). Google: a Domain property is verified by "DNS record verification only"; a URL-prefix property covers only URLs with that exact prefix ([Search Console Help: Add a website property](https://support.google.com/webmasters/answer/34592), read 30 Dec 2026).

1. Go to search.google.com/search-console, signed in with the Google account that will own the site's data (ideally a Paddock Whispers account, not a personal one, so it can be handed on).
2. Add property > **Domain** > type `paddockwhispers.com` (no https://, no www, no slash).
3. Google shows a TXT record that starts `google-site-verification=`. Copy it.
4. Cloudflare dashboard > paddockwhispers.com > DNS > Records > Add record: Type `TXT`, Name `@`, Content: the value from step 3, TTL Auto. Save. (Google may offer to do this automatically with a Cloudflare sign-in; either way is fine.)
5. Back in Search Console press **Verify**. If it fails, wait 10 minutes and try again (DNS can take a while).
6. Sitemaps (left menu) > add `sitemap.xml`, then add `news-sitemap.xml`. Both are built by `build.js` and listed in `robots.txt`.
7. Settings > Users and permissions: add any helper as "Full" user if needed (not "Owner").
8. After a few days (Google says data appears "in a few days"): check Pages (indexing), Enhancements (Breadcrumbs), and use URL Inspection on the home page and one article to request indexing.

Values: property `paddockwhispers.com` · sitemaps `https://paddockwhispers.com/sitemap.xml` and `https://paddockwhispers.com/news-sitemap.xml` · RSS `https://paddockwhispers.com/rss.xml`.

## 2. Google News and Publisher Center

**There is nothing to submit any more.** Google News moved to automatically generated publication pages in late March 2025 and "will no longer use RSS feeds or web locations that were submitted in Publisher Center" ([Publisher Center Help, published 10 Feb 2025, updated 20 Mar 2025](https://support.google.com/news/publisher-center/answer/15898024)). "Publishers don't need to submit their site to be eligible to show content on Google News surfaces. Google algorithmically discovers news content through Search technologies" ([Publisher Center Help: help Google News discover your content](https://support.google.com/news/publisher-center/answer/9606634), read 30 Dec 2026). Content that follows Google News content policies is "automatically eligible for consideration". The publication's logo comes from the favicon and its name from the site name.

What helps, all already in place or ready:
- A Google News sitemap ("can help improve how quickly our crawler finds your content", same page): `/news-sitemap.xml`, listing only articles from the last two days, built automatically.
- Clear dates, bylines ("By the Paddock Whispers team"), an About page with who we are and how we handle rumours, and a Corrections page. These help with Google's transparency expectations.
- Site name: the home page has `WebSite` structured data with name "Paddock Whispers", and the favicon is the PW mark.

Optional (Dominic): Publisher Center can still be used for other things (for example, if Google News Showcase or Reader Revenue ever matter). Not needed for launch.

## 3. Structured data (checked 30 Dec 2026)

| Page | Types | Status |
|---|---|---|
| Home | `WebSite`, `Organization` (name, url, logo) | OK. `sameAs` is empty because `src/site.json` `social` is empty: **Dominic**, add `"facebook": "https://www.facebook.com/paddockwhispers"` and `"instagram": "https://www.instagram.com/paddockwhispersgp/"` to `social` when the accounts go public (Claude doesn't change site.json). |
| Articles | `NewsArticle` (headline, description, image, datePublished, dateModified, author, publisher with logo, mainEntityOfPage) + `BreadcrumbList` (Home > News > Category > Article) | Added `dateModified` and breadcrumbs today. Add `updated: YYYY-MM-DD` to a post's front matter when it is materially changed. |
| Guides | `Article` + `BreadcrumbList` | Added today. Add `published: YYYY-MM-DD` (and `updated:`) to each guide's front matter when it goes live so dates appear. |
| Race weeks | `BreadcrumbList` (Home > 2027 race weeks > race) | Added today. |

All JSON-LD blocks parse as valid JSON (checked by script). On launch day, test one article, one guide and the home page at search.google.com/test/rich-results and validator.schema.org; both need the live URL.

## 4. Sitemap and RSS (checked 30 Dec 2026, drafts build)

- `sitemap.xml`: valid XML, 48 URLs with drafts included; articles carry `lastmod`; the 404 page and noindex pages are left out.
- `news-sitemap.xml`: new; valid XML; Google News namespace; publication name "Paddock Whispers", language `en`.
- `rss.xml`: valid XML; added `atom:link rel="self"`, `language` (en-gb) and `lastBuildDate` today, which the W3C feed validator recommends. Check once live at validator.w3.org/feed.
- `robots.txt`: allows everything and lists both sitemaps.

## 5. Google Discover image check

Google's guidance ([Discover and your website](https://developers.google.com/search/docs/appearance/google-discover), last updated 9 Mar 2026): content is "automatically eligible" if indexed and within Discover's content policies, "No special tags or structured data are required". For images: "At least 1200 px wide", more than 300,000 pixels, "16x9 aspect ratio", and `max-image-preview:large` (or AMP). Avoid "generic images (for example, your site logo)" and "text-heavy images".

| Requirement | Us |
|---|---|
| 1200 px wide, over 300,000 px | Yes: share images and cards are 1200x630 (756,000 px) |
| `max-image-preview:large` | Yes: added automatically to every page once `launched` is true |
| Not the site logo | Yes for posts and guides; pages without their own image fall back to `share-default.png` (logo), which is fine for non-news pages |
| 16:9 | No: 1200x630 is about 1.9:1. Google may crop. |
| Not text-heavy | **No**: our cards are headline-led. They work well as Facebook link cards, but Discover prefers pictures. |

Recommendation (not done, a choice for Dominic): for Discover, give each article a second, picture-led 1200x675 (16:9) image (a big original cartoon with little or no text) and list it first in the `NewsArticle` `image` array, keeping the headline card as `og_image` for Facebook. `scripts/og-card.js` could gain a `--discover` mode that draws the category cartoon large with only the kicker. Say the word and it goes on the queue.
