/**
 * Every external URL, ID and switch for the site lives here.
 * Search for "TODO" to find values that still need to be supplied.
 */

export const SITE = {
  name: 'Tailwise Risk',
  url: 'https://tailwiserisk.com',
  /** Short tagline: footer and short descriptions. */
  tagline: 'Quantitative risk, done properly.',
  /** The one-liner: hero, meta description, OG and JSON-LD `description`. */
  description:
    'Independent quantitative risk expertise in market risk, counterparty credit risk and regulatory capital.',
  hero: {
    headline: 'Market risk, counterparty risk and regulatory capital. Modelled, validated and explained.',
    subline: 'Analytics, independent model validation and advisory for banks and financial institutions.',
  },
  /** Credibility row under the hero. */
  credentials: [
    { value: '8+', label: 'years in quantitative finance' },
    { value: '6', label: 'years in market risk' },
    { value: 'MSc', label: 'Statistics' },
    { value: 'CQF', label: 'Certificate in Quantitative Finance' },
  ],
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
  /** CTA text wherever the company LinkedIn is promoted. */
  linkedinCta: 'Follow Tailwise Risk for market risk, CCR and regulatory capital.',
  email: 'darshan@tailwiserisk.com',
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
  /** Standard signup headline. */
  headline: 'The Tail: one deep dive a month on market risk, counterparty risk and regulatory capital.',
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
  /** Short blurb used on Home and /book. */
  blurb:
    '300+ pages on VaR and ES, FRTB SA and IMA, CVA and CCR, rates and volatility models, and model governance, built from real interview questions at large banks.',
  /** The book's own Topmate page (not the Topmate profile). */
  url: 'https://topmate.io/darshan_ahire/2469343',
  /** Free sample on Topmate. */
  sampleUrl: 'https://topmate.io/darshan_ahire/2469382',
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

/**
 * Commercial language gate.
 * false (default): /expertise reads as expertise, not an offer. Nav says "Expertise",
 *   no engagement types, no "Discuss a project" on Contact.
 * true: nav says "Services", each pillar shows its engagement types, Contact adds
 *   "Discuss a project".
 * Flip to true only once the launch date is confirmed. A build can also be forced
 * either way with SERVICES_ENABLED=1 or SERVICES_ENABLED=0 (used by the tests).
 */
export const FLAGS: { servicesEnabled: boolean } = {
  servicesEnabled: false,
};

// Build-time override for tests and previews: SERVICES_ENABLED=1 or SERVICES_ENABLED=0.
const servicesOverride = typeof process !== 'undefined' ? process.env.SERVICES_ENABLED : undefined;
if (servicesOverride === '1') FLAGS.servicesEnabled = true;
if (servicesOverride === '0') FLAGS.servicesEnabled = false;

export const NAV = [
  { href: '/insights/', label: 'Insights' },
  { href: '/expertise/', label: FLAGS.servicesEnabled ? 'Services' : 'Expertise' },
  { href: '/tools/', label: 'Tools' },
  { href: '/book/', label: 'Book' },
  { href: '/resources/', label: 'Resources' },
  { href: '/about/', label: 'About' },
];

export const TAGS = ['FRTB', 'CCR', 'CVA', 'VaR/ES', 'Validation', 'Model Risk', 'Advisory', 'Careers'] as const;
export type Tag = (typeof TAGS)[number];

export const tagSlug = (t: string) =>
  t.toLowerCase().replace(/\//g, '-').replace(/[^a-z0-9-]+/g, '-');
