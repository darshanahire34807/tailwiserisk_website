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
  /** Personal LinkedIn: used on About and the book author box. */
  linkedinPersonal: 'https://www.linkedin.com/in/darshan-ahire-cqf-b34526ba/',
  /** Company LinkedIn: used in the site footer and Organization JSON-LD. */
  linkedinCompany: 'https://www.linkedin.com/company/tailwiserisk/',
  email: 'darshan@tailwiserisk.com',
  /** TODO: Gumroad product URL for the book. Empty = "Get notified at launch" (book waitlist form). */
  gumroadUrl: '',
};

/** Founder photo: drop a square JPG at public/images/darshan.jpg and it is picked up at build time. */
export const PHOTO = {
  publicPath: '/images/darshan.jpg',
};

/**
 * Newsletter: "The Tail", hosted on Kit (kit.com), free plan.
 * Forms post directly to a Kit form action URL, e.g.
 * 'https://app.kit.com/forms/1234567/subscriptions'. While a URL is empty the
 * form falls back to a pre-filled mailto: request.
 */
export const NEWSLETTER = {
  name: 'The Tail',
  /** TODO: Kit form "Site – newsletter" action URL. Also used for the book waitlist. */
  newsletterFormUrl: '',
  /** TODO: Kit form "Site – VaR checklist" action URL (sends the incentive email with the PDF). */
  checklistFormUrl: '',
  /** Kit's email input name. */
  emailField: 'email_address',
  /**
   * Hidden field carrying the signup source: 'newsletter' | 'checklist' | 'book-waitlist'.
   * Create a custom field named "source" in Kit so the value is stored.
   */
  sourceField: 'fields[source]',
};

export type SignupSource = 'newsletter' | 'checklist' | 'book-waitlist';

export const CONTACT = {
  /** TODO: Formspree endpoint, e.g. 'https://formspree.io/f/xxxxxxx'. Empty = mailto fallback. */
  formEndpoint: '',
};

export const ANALYTICS = {
  /**
   * Plausible domain, e.g. 'tailwiserisk.com'. Empty string = analytics off (current setting).
   * Plausible is cookieless, so no consent banner is required while this is the only analytics.
   */
  PLAUSIBLE_DOMAIN: '',
  plausibleScript: 'https://plausible.io/js/script.js',
  /** Keep false unless you add analytics or embeds that set cookies. */
  cookieBannerEnabled: false,
};

export const BOOK = {
  title: 'Market Risk from the Inside',
  subtitle: 'A Practical Guide to Market Risk, Derivatives & Model Validation',
  edition: 'First edition, 2026',
  pages: 325,
  format: 'PDF ebook',
  licence: 'Each copy is licensed to one purchaser.',
  disclaimer: 'Educational material only. Not affiliated with, sponsored by or endorsed by any bank or employer.',
  chapters: [
    'Value at Risk and Expected Shortfall',
    'Options Pricing and the Greeks',
    'Interest Rate Models and Products',
    'Credit Risk, CVA and Counterparty Credit Risk',
    'FRTB: Standardised and Internal Model Approaches',
    'Volatility Modelling',
    'IRRBB and Non-Maturing Deposit Modelling',
    'Stochastic Calculus and Probability',
    'Statistical Models in Credit Risk',
    'Model Validation and Governance',
    'Interview Experiences',
    'Quick-Fire Question Bank',
    'Interview Strategy: Your CV Is the Question Bank',
  ],
};

export const RESOURCES = {
  varChecklist: {
    title: '12 tests to run on any VaR model',
    summary:
      'Two pages, covering backtesting, P&L attribution, risk factor coverage, proxies, data quality, revaluation and horizon scaling.',
    file: '/downloads/var-model-validation-checklist.pdf',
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
