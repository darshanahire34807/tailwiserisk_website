# To supply before launch

Everything below is a placeholder in the current build. Most values live in `src/config.ts`.

## Book
- [ ] **Final title and subtitle**: `BOOK.title` and `BOOK.subtitle` in `src/config.ts`.
- [ ] **Cover image**: replace the SVG mockup in `src/components/ui/BookCover.astro`. Put the image in `src/assets/` and render it with `astro:assets` `<Image>`, then set `BOOK.hasRealCover = true`.
- [ ] **Chapter list**: `BOOK.chapters` in `src/config.ts`. It currently holds the seven placeholder chapters.
- [ ] **Gumroad URL**: `LINKS.gumroadUrl`. While it is empty, buy buttons read "Get notified at launch".

## Author
- [ ] **Photo**: replace `src/components/ui/PhotoPlaceholder.astro` with an `<Image>` of `src/assets/founder.jpg`. A square image of at least 400×400 works best.
- [ ] **LinkedIn URL**: `LINKS.linkedin`. LinkedIn links stay hidden while this is empty.
- [ ] **Confirm credentials**: the About page shows "MSc Statistics · CQF · FRM". FRM was in the brief's credentials row but not in the background section, so please confirm it.
- [ ] **Contact mailbox**: `LINKS.email` is currently `hello@tailwiserisk.com`. Make sure this mailbox exists.

## Resources
- [ ] **Checklist PDF**: replace `public/downloads/12-tests-var-model-checklist.pdf`, which is a one-page placeholder.

## Integrations
- [ ] **Newsletter embed**: `NEWSLETTER.actionUrl`, `emailField` and `hiddenFields`. Optionally set `resourceActionUrl` for the checklist gate, with an automation that emails the PDF link.
- [ ] **Formspree (or similar) endpoint**: `CONTACT.formEndpoint`.
- [ ] **Analytics (optional)**: `ANALYTICS.PLAUSIBLE_DOMAIN`.

## Legal
- [ ] **Final legal review** of `/privacy`, `/terms` and `/disclaimer`. All three are marked "Draft, to be reviewed".
  - Controller name and postal address, or a registered entity, in the privacy notice.
  - Name the newsletter provider and form processor once they are chosen.
  - Governing law in the terms (drafted as England and Wales).

## Content
- [ ] Write the two coming-soon articles, then change `status: coming-soon` to `published`:
  - `src/content/insights/zero-var-exceptions.mdx`
  - `src/content/insights/sa-ccr-fx-forwards-irs.mdx`
