# Still open

The site is live at https://tailwiserisk.com and deploys automatically from GitHub Actions.

- [ ] **Services launch date**: when confirmed, set `FLAGS.servicesEnabled = true` in `src/config.ts`. See README → Services flag.

- [ ] **Gumroad URL**: set `LINKS.gumroadUrl` in `src/config.ts`. Until then, the book buttons show "Get notified at launch", which goes to the waitlist form (Kit, `source: book-waitlist`).
- [ ] **Photo**: save a square JPG at `public/images/darshan.jpg` (at least 400×400). It is picked up automatically on the next build; until then the brand monogram is shown.
- [ ] **Kit form URLs and Formspree endpoint**:
  - `NEWSLETTER.newsletterFormUrl` is the Kit form "Site – newsletter". It also serves the book waitlist.
  - `NEWSLETTER.checklistFormUrl` is the Kit form "Site – VaR checklist", with the incentive email that sends the PDF.
  - Create a custom field named `source` in Kit, so the hidden `fields[source]` value (`newsletter`, `checklist` or `book-waitlist`) is stored.
  - `CONTACT.formEndpoint` is the Formspree URL.
  - Until each URL is set, its form falls back to a pre-filled `mailto:darshan@tailwiserisk.com`.
- [ ] **DMARC record** (recommended before sending The Tail from your domain): TXT `_dmarc.tailwiserisk.com` = `v=DMARC1; p=none; rua=mailto:darshan@tailwiserisk.com`.
- [ ] **Plausible domain**: analytics stay off for now. When ready, set `ANALYTICS.PLAUSIBLE_DOMAIN = 'tailwiserisk.com'`.
- [ ] **Legal review** of `/privacy`, `/terms` and `/disclaimer`, which are still marked "Draft, to be reviewed". Points for the reviewer:
  - Whether an EU or UK representative is needed under GDPR and UK GDPR Article 27.
  - DPDP Act grievance timelines once the DPDP Rules apply.
  - Gumroad's role as merchant of record.
