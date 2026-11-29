/**
 * Every external URL, ID and switch for the site lives here.
 * Search for "TODO" to find values that still need to be supplied.
 */

export const SITE = {
  name: 'Tailwise Risk',
  url: 'https://tailwiserisk.com',
  tagline: 'Market risk, CCR and regulatory models for banks without a big quant team.',
  description:
    'Practitioner-grade analysis of FRTB, SA-CCR, CVA and model validation, written for regional and mid-sized banks worldwide.',
  author: 'Darshan Ahire',
  locale: 'en_GB',
  /** Default OG image, relative to /public */
  ogImage: '/og-default.png',
} as const;

export const LINKS = {
  /** TODO: founder LinkedIn profile URL (links are hidden while empty) */
  linkedin: '',
  /** TODO: confirm the public contact mailbox exists */
  email: 'hello@tailwiserisk.com',
  /** TODO: Gumroad product URL for the book. Empty string = button falls back to the book page notice. */
  gumroadUrl: '',
};

export const NEWSLETTER = {
  /**
   * TODO: newsletter provider form action URL (Buttondown, ConvertKit/Kit,
   * MailerLite, Beehiiv etc. all accept a plain HTML POST with an `email` field).
   * e.g. 'https://buttondown.com/api/emails/embed-subscribe/tailwiserisk'
   * Leave empty to fall back to a mailto: subscription request.
   */
  actionUrl: '',
  /** Name of the email input your provider expects. */
  emailField: 'email',
  /** Optional hidden fields your provider needs (e.g. list or form IDs). */
  hiddenFields: {} as Record<string, string>,
  /** Optional: provider URL for the resource-gated checklist (tagging subscribers). Falls back to actionUrl. */
  resourceActionUrl: '',
};

export const CONTACT = {
  /** TODO: Formspree (or similar) endpoint, e.g. 'https://formspree.io/f/xxxxxxx'. Empty = mailto fallback only. */
  formEndpoint: '',
};

export const ANALYTICS = {
  /**
   * Plausible domain, e.g. 'tailwiserisk.com'. Empty string = analytics off (default).
   * Plausible is cookieless, so no consent banner is required while this is the only analytics.
   */
  PLAUSIBLE_DOMAIN: '',
  plausibleScript: 'https://plausible.io/js/script.js',
  /** Keep false unless you add analytics or embeds that set cookies. */
  cookieBannerEnabled: false,
};

export const BOOK = {
  /** TODO: final title */
  title: 'Quant Risk Interview Questions',
  /** TODO: final subtitle */
  subtitle: 'The questions that actually get asked, with model answers',
  /** TODO: final chapter list */
  chapters: [
    'VaR & ES',
    'Backtesting',
    'FRTB',
    'Greeks & Pricing',
    'CCR & CVA',
    'Statistics & Probability',
    'Coding & Data',
  ],
  /** TODO: set to a real cover in src/assets/book-cover.(png|jpg) and switch BookCover to <Image>. */
  hasRealCover: false,
};

export const RESOURCES = {
  varChecklist: {
    title: '12 tests to run on any VaR model',
    /** TODO: replace the placeholder PDF at /public/downloads/ */
    file: '/downloads/12-tests-var-model-checklist.pdf',
  },
};

export const NAV = [
  { href: '/insights/', label: 'Insights' },
  { href: '/tools/', label: 'Tools' },
  { href: '/book/', label: 'Book' },
  { href: '/resources/', label: 'Resources' },
  { href: '/about/', label: 'About' },
] as const;

export const TAGS = ['FRTB', 'CCR', 'CVA', 'VaR/ES', 'Validation', 'Careers'] as const;
export type Tag = (typeof TAGS)[number];

export const tagSlug = (t: string) =>
  t.toLowerCase().replace(/\//g, '-').replace(/[^a-z0-9-]+/g, '-');
