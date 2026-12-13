# SEO and search visibility guide

Applies to the Mingara Lifesaving site. Technical SEO is built into the code; this guide covers the parts only people can do.

## What the code already does

- **Stays hidden until launch.** Every page is `noindex` and `robots.txt` blocks crawlers until the environment variable `PUBLIC_INDEXING=on` is set (production only, at launch). Preview links never get indexed.
- **Per-page basics.** Unique title and description, one H1, canonical link, `en-AU` language, social share tags and a default share image (`public/og-default.png`).
- **Structured data (schema.org).** Club and website data on the home page, breadcrumbs on inner pages, `Event` data for events and `NewsArticle` data for news. Anything still in `[square brackets]` is left out, so search engines never see placeholder text.
- **Sitemap, RSS and robots.** `/sitemap.xml`, `/rss.xml` (news) and `/robots.txt` are generated at build time. Past events leave the sitemap automatically.
- **Speed.** Static pages, fonts hosted on the site and preloaded, responsive images, no tracking scripts.
- **Accessibility.** Skip link, landmarks, 48px tap targets, AA contrast. These also help rankings.

## Checking the site

```
npm run build && npm run seo        # advice and errors while building
npm run seo:launch                  # strict pre-launch check (placeholders and noindex become errors)
```

## Launch checklist

1. Replace every `[placeholder]` (headline, description, address, email, program text, sponsors). Fill `addressParts` and `social` in `src/data/site.ts`.
2. Set the real domain as `site` in `astro.config.mjs`.
3. Set `PUBLIC_INDEXING=on` as a build variable in Cloudflare, for production only. Redeploy.
4. Run `npm run seo:launch` and fix any errors.
5. Add the site to **Google Search Console** and **Bing Webmaster Tools**, and submit `/sitemap.xml`.
6. Claim and complete the **Google Business Profile** for the club. Use the same name, address and phone as the contact page (NAP consistency).
7. Test one event page and one news page in Google's Rich Results Test.
8. Ask Surf Life Saving Central Coast, Royal Life Saving and local sponsors to link to the new site. Links from relevant local organisations are the strongest ranking signal for a club site.

## Writing rules for volunteers

- **Titles:** 30 to 60 characters, plain words people search for ("Junior lifesaving program Central Coast"), not clever headlines.
- **Descriptions:** 70 to 160 characters. Say who it is for, where and when.
- **Photos:** always add `imageAlt` (a short description). The editor refuses a news image without it.
- **Events:** always fill name, date, time and location. Real locations unlock event listings in Google.
- **News:** one clear topic per story, written for people outside the club. Publish regularly; stale news hurts trust.
- **Links:** link to the relevant program or event page from news stories ("Join our junior program").
- Never reuse the same description on two pages.

## Keyword ideas to validate

These are starting points based on how people search. Check them in Google Search Console after launch and keep what actually brings visitors. Only use terms that are true for the club.

| Page | Idea |
| --- | --- |
| Home | lifesaving club Central Coast, Royal Life Saving club Central Coast |
| Programs | the real program names, plus "Central Coast" and the age group |
| Events | carnival, training day, open day, with "Central Coast" |
| Join | join a lifesaving club Central Coast |
| Sponsors | sponsor a lifesaving club Central Coast |

## Search by AI assistants (answer engines)

Keep answers short, factual and near the top of each page (who, what, where, when, cost). Keep the club name, address and contact details identical everywhere. The structured data above helps assistants quote the site correctly. Avoid blocking AI crawlers in `robots.txt` unless the committee decides otherwise.
