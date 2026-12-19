# tailwiserisk.com

Static site for **Tailwise Risk**: independent quantitative risk expertise in market risk, counterparty credit risk and regulatory capital. *Quantitative risk, done properly.*

- **Stack:** Astro 7 (static output), TypeScript, Tailwind CSS 4, MDX content collections, Preact islands, KaTeX (rendered at build time).
- **JavaScript:** shipped only for the two calculator islands and a few-line theme toggle. Every other page is plain HTML and CSS.
- **Brand:** navy `#1B2A4A` and gold `#C9A84C`, matching the book cover. Gold is decorative only on light backgrounds; text uses a darker gold that passes AA (see `src/styles/global.css`).
- **Fonts:** Source Serif 4, IBM Plex Sans and IBM Plex Mono are self-hosted from `src/assets/fonts`. Astro's font API generates metric-matched fallbacks, so fonts cause no layout shift. There is no Google Fonts request at runtime.
- **Config:** every external URL, ID and switch lives in [`src/config.ts`](src/config.ts). Search it for `TODO`.

## Local development

Requires Node 22.12 or later.

```bash
npm install
```

```bash
npm run dev        # http://localhost:4321
```

```bash
npm test           # Vitest: tool maths, presets, edge cases
```

```bash
npm run check      # astro check (TypeScript)
```

```bash
npm run build && npm run preview
```

## Project layout

```
src/
  config.ts                 external links, IDs, analytics switch, book data
  content.config.ts         insights collection schema
  content/insights/*.mdx    articles (one file per article)
  data/tools.ts             tool registry (cards on /tools)
  lib/                      pure, unit-tested maths: frtb.ts, backtest.ts, stats.ts
  components/
    tools/                  Preact islands (FrtbCalculator, BacktestTool, PnlChart)
    ui/                     Callout, Formula, MetricCard, ToolShell, NewsletterForm, BookCTA, ...
    layout/                 Header, Footer, ThemeToggle, CookieBanner (disabled)
  layouts/                  BaseLayout (SEO, OG, JSON-LD), LegalLayout
  pages/                    routes
public/                     favicons, OG image, robots.txt, _headers, downloads/
scripts/generate-brand.ts   regenerates favicons and the OG image
tests/                      Vitest suites
```

## Adding an article

Create `src/content/insights/my-slug.mdx`:

```mdx
---
title: 'Article title'
description: 'One or two sentences. Used for the card, meta description and RSS.'
date: 2027-01-15
tags: ['FRTB']            # one or more of: FRTB, CCR, CVA, VaR/ES, Validation, Model Risk, Advisory, Careers
status: published         # or coming-soon (shows the summary and a notify form)
---

import Callout from '../../components/ui/Callout.astro';

Text with inline maths $\rho$ and display maths:

$$ K_b = \sqrt{\sum_k WS_k^2} $$

<Callout type="caveat">Something to watch.</Callout>

A footnote.[^1]

[^1]: Source.
```

The URL is `/insights/my-slug/`. The table of contents is built from `##` headings. Reading time, JSON-LD, canonical URL, the RSS entry, the sitemap entry and the related articles are all generated. To embed a tool, import it and add `client:visible`, as the FRTB article does.

To add a new tag, extend `TAGS` in `src/config.ts`. A tag appears in the filter bar and gets a page at `/insights/tags/<tag>/` only once at least one live article uses it.

## Adding a tool

1. Put the maths in `src/lib/<tool>.ts` as pure functions, and add tests in `tests/<tool>.test.ts`.
2. Build the UI as a Preact component in `src/components/tools/`.
3. Create `src/pages/tools/<slug>.astro` using `ToolShell`. It has slots for `lead`, `inputs`, `outputs`, `formulas`, `how` and `notes`, and the island goes in the default slot with `client:load`.
4. Register the tool in `src/data/tools.ts` with `status: 'live'`. Coming-soon tools only need the registry entry.

## Adding an accelerator

Accelerators are open-source GitHub repositories, listed on `/tools#accelerators`. To add one, append an entry to `ACCELERATORS` in `src/data/accelerators.ts` and push. The workflow tests, builds and deploys it.

```ts
{
  id: 'frtb-sbm-engine',               // unique, lowercase-hyphenated
  title: 'FRTB SBM engine',
  summary: 'One sentence on what it does.',
  area: 'Market Risk & FRTB',          // or CCR & CVA, Model Validation, Regulatory Capital, Market Data
  status: 'available',                 // or 'in-development'
  repo: 'https://github.com/<user>/<repo>',  // omit while private
  language: 'Python',
  licence: 'MIT',
  docs: 'https://…',                   // optional
},
```

- **Card order:** available entries come first, then in-development ones.
- **Private repos:** a card without a `repo` shows "Repository opens on release".
- **Checks:** `tests/accelerators.test.ts` checks the GitHub URL format and unique ids, and that every `available` entry has a link.
- **Before the first entry:** the section shows an "in development" note.

## Regenerating brand assets

```bash
node scripts/generate-brand.ts
```

This writes `public/favicon.svg`, `favicon.ico`, the PNG icons and `og-default.png`. It needs Node 22.18 or later (for TypeScript type stripping), `sharp`, and Playwright with Chromium for the OG image.

## Deploying to Cloudflare Pages

**Live at https://tailwiserisk.com** (launched 4 Dec 2026). The site is a Cloudflare Pages project named **`tailwiserisk`**, also reachable at `https://tailwiserisk.pages.dev`. It is deployed by **GitHub Actions** (`.github/workflows/deploy.yml`) using direct upload. Cloudflare's own Git integration is not used.

The workflow installs, tests, builds and uploads `dist/`. It runs:

- on every push to the production branch (`claude/lucid-hopper-sodb8o`, or `main` if you rename it);
- daily at **03:00 UTC**, so scheduled articles publish on their date;
- on demand, from **Actions → Deploy → Run workflow**.

**One-time setup:** in GitHub, open **Settings → Secrets and variables → Actions → New repository secret** and add:

| Secret | Value |
|---|---|
| `CLOUDFLARE_API_TOKEN` | A Cloudflare API token with **Account → Cloudflare Pages → Edit** |
| `CLOUDFLARE_ACCOUNT_ID` | Your Cloudflare account ID |

If a secret is missing, the workflow stops with an error that says so.

To deploy by hand from your own machine:

```bash
npm run build
```

```bash
npx wrangler pages deploy dist --project-name tailwiserisk --branch main
```

`wrangler.jsonc` marks the project as a static Pages site. Keep it: without it, wrangler may try to install a server adapter and rewrite the Astro config.

`public/_headers` sets security headers (including a CSP that allows `plausible.io` for analytics), long-lived caching for hashed assets in `/_astro/`, and `noindex` on `/downloads/`. Cloudflare Pages serves `dist/404.html` for unknown routes automatically.

### Domain (done)

- DNS for tailwiserisk.com is on Cloudflare: nameservers `meilani.ns.cloudflare.com` and `quinton.ns.cloudflare.com`. The domain is still registered at Squarespace.
- `tailwiserisk.com` and `www.tailwiserisk.com` are proxied CNAMEs to `tailwiserisk.pages.dev`, attached as custom domains on the Pages project, with HTTPS certificates issued.
- Google Workspace email records were left untouched: MX `smtp.google.com`, SPF and DKIM (`google._domainkey`).
- Optional:
  - Add a Redirect Rule so that `www` 301s to the apex. Both currently serve the site, with canonical tags pointing to the apex.
  - Add a DMARC record before sending the newsletter from your own domain.

The canonical host is `https://tailwiserisk.com`, set as `site` in `astro.config.mjs` and `SITE.url` in `src/config.ts`.

## Services flag

`FLAGS.servicesEnabled` in `src/config.ts` controls whether the site uses commercial language. It is `false` until the launch date is confirmed.

| | `false` (current) | `true` |
|---|---|---|
| Nav label for `/expertise/` | Expertise | Services |
| `/expertise/` heading | Areas we work in | Services |
| Pillars (Home and `/expertise/`) | Capabilities only | Plus an "Engagement types" line: project-based analytics, fixed-scope validation, advisory retainers and training |
| Contact topic dropdown | Question, correction, collaboration, other | Adds "Discuss a project" |

While the flag is `false`, no page may say "our services", "engage us", "hire", "book a call" or "pricing" in a commercial sense. Technical uses such as "pricing models" are allowed.

`tests/services-flag.test.ts` builds the site in both states and checks for these words automatically. It runs with `npm test` and takes about 10 seconds.

- **To switch the flag on:** set `servicesEnabled: true` in `src/config.ts`, push, and the next deploy carries the commercial copy.
- **To preview the commercial version without changing config:**

```bash
SERVICES_ENABLED=1 npm run dev
```

The pillar content (capabilities, typical questions, engagement types) lives in `src/data/pillars.ts`. It drives both the Home cards and `/expertise/`.

## Scheduled publishing

An article goes live on the date in its frontmatter: dates are calendar days, read as 00:00 UTC. Production builds leave out every article dated in the future, so it has no page and no entry on the index, tag pages, RSS feed or sitemap. The rule lives in `src/lib/schedule.ts` and is tested in `tests/schedule.test.ts`.

A daily deploy at **03:00 UTC** picks up articles whose date has arrived. It is the scheduled run of the Deploy workflow, so there is no separate setup beyond the two secrets above.

**Notes:**

- GitHub can start scheduled runs a few minutes late, so an article dated, say, 3 Dec appears shortly after 03:00 UTC that day.
- GitHub disables scheduled workflows in a public repository after 60 days with no commits. Re-enable it from the Actions tab if that happens.
- In `npm run dev`, scheduled articles are shown with a "Scheduled · dev only" label so you can review them. Run `HIDE_SCHEDULED=1 npm run dev` to see exactly what production shows today.
- To publish early, change the date and push.

## Analytics and cookies

Analytics are off by default. To turn on Plausible, set `ANALYTICS.PLAUSIBLE_DOMAIN = 'tailwiserisk.com'` in `src/config.ts`. Plausible is cookieless, so no banner is needed. `CookieBanner.astro` is built but disabled (`cookieBannerEnabled: false`); enable it only if you add tools that set cookies, and update `/privacy` at the same time.

## Forms

- **Newsletter ("The Tail", on Kit):** `NEWSLETTER.newsletterFormUrl` takes the Kit form action URL. The book waitlist uses the same form.
- **Checklist gate:** `NEWSLETTER.checklistFormUrl` takes the Kit form whose incentive email delivers `/downloads/var-model-validation-checklist.pdf`.
- **Source tag:** every signup posts a hidden `fields[source]` of `newsletter`, `checklist` or `book-waitlist`. Create a matching custom field called `source` in Kit.
- **Fallback:** any form whose URL is empty falls back to a pre-filled `mailto:`.
- **Contact:** set `CONTACT.formEndpoint` to the Formspree URL. While it is empty, the form submits through `mailto:`.

## Book assets

- **Cover images:** `src/assets/book/book-thumbnail-1080.png` and `book-free-sample-thumbnail-1080.png`. `BookCover.astro` serves them as responsive AVIF/WebP.
- **Links and blurb:** `BOOK.url` (the book's own Topmate page), `BOOK.sampleUrl` (the free sample) and `BOOK.blurb`, all in `src/config.ts`.
- Link only to the book and the sample on Topmate, never the Topmate profile.
- Never commit the book PDF, or any book text beyond the three approved excerpts in `src/data/book-samples.ts`.

## Founder photo

Drop a square JPG at `public/images/darshan.jpg`. `AuthorPhoto.astro` checks for it at build time and falls back to the brand monogram.
