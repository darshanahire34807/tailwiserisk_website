/**
 * The three capability pillars. Single source for the Home cards and /expertise.
 * `homeBullets` is the 4–5 item subset shown on Home; `capabilities` is the full list.
 * `engagement` is shown only when FLAGS.servicesEnabled is true.
 */
import type { Tag } from '../config';

export interface Pillar {
  id: string;
  title: string;
  summary: string;
  capabilities: string[];
  homeBullets: string[];
  questions: string[];
  /** Insights tag to link to (falls back to all insights while the tag is empty). */
  tag: Tag;
  tool: { href: string; label: string };
  engagement: string;
}

export const PILLARS: Pillar[] = [
  {
    id: 'analytics',
    title: 'Risk Analytics & Model Development',
    summary:
      'Building and running the models behind market risk, counterparty exposure and regulatory capital numbers.',
    capabilities: [
      'VaR and Expected Shortfall',
      'FRTB Standardised Approach (SBM, DRC, RRAO) and IMA components',
      'SA-CCR and exposure simulation (EE, PFE, EEPE)',
      'CVA capital (BA-CVA, SA-CVA)',
      'Pricing and curve construction',
      'Stress testing',
      'Challenger and benchmark models',
      'Regulatory capital impact studies',
    ],
    homeBullets: [
      'VaR and Expected Shortfall',
      'FRTB Standardised Approach (SBM, DRC, RRAO) and IMA components',
      'SA-CCR and exposure simulation (EE, PFE, EEPE)',
      'CVA capital (BA-CVA, SA-CVA)',
      'Regulatory capital impact studies',
    ],
    questions: [
      'What does SA-CCR do to our exposure if we put a CSA in place?',
      'How much capital does one desk save under FRTB IMA compared with the standardised approach?',
      'What will Basel III final reforms do to our CVA charge under BA-CVA and SA-CVA?',
    ],
    tag: 'FRTB',
    tool: { href: '/tools/frtb-correlation-scenarios/', label: 'FRTB correlation scenario calculator' },
    engagement: 'Project-based analytics.',
  },
  {
    id: 'validation',
    title: 'Independent Model Validation',
    summary: 'Independent review of risk models and capital calculations, to the standard a supervisor expects.',
    capabilities: [
      'Market risk, CCR and pricing models, including vendor models',
      'Regulatory capital calculation testing (FRTB SA, SA-CCR, CVA)',
      'Backtesting and P&L attribution',
      'Market data, proxy and risk factor eligibility (RFET) validation',
      'Validation reports to supervisory standard',
    ],
    homeBullets: [
      'Market risk, CCR and pricing models, including vendor models',
      'Regulatory capital calculation testing (FRTB SA, SA-CCR, CVA)',
      'Backtesting and P&L attribution',
      'Market data, proxy and risk factor eligibility (RFET) validation',
      'Validation reports to supervisory standard',
    ],
    questions: [
      "Can we trust our vendor engine's FRTB SA output?",
      'Our VaR model has had no exceptions in two years. Is it fit for purpose?',
      'Would our desks pass the P&L attribution test, and if not, why not?',
    ],
    tag: 'Validation',
    tool: { href: '/tools/var-backtesting/', label: 'VaR backtesting traffic light' },
    engagement: 'Fixed-scope validation.',
  },
  {
    id: 'advisory',
    title: 'Advisory & Functional Expertise',
    summary:
      'Regulatory change, methodology and governance for risk teams, from first reading of the rules to documentation and training.',
    capabilities: [
      'Regulatory change: Basel III final reforms, FRTB, CRR3, PRA Basel 3.1, SA-CCR, CVA',
      'Methodology design and documentation',
      'Market data and proxy frameworks',
      'Model risk management and governance',
      'Training for risk teams',
    ],
    homeBullets: [
      'Regulatory change: Basel III final reforms, FRTB, CRR3, PRA Basel 3.1, SA-CCR, CVA',
      'Methodology design and documentation',
      'Market data and proxy frameworks',
      'Model risk management and governance',
      'Training for risk teams',
    ],
    questions: [
      'Which of our proxies would survive a supervisory review?',
      'What do CRR3 and PRA Basel 3.1 change in our market risk and CVA methodology?',
      'How should we tier our models and set periodic review cycles?',
    ],
    tag: 'Advisory',
    tool: { href: '/tools/', label: 'All tools' },
    engagement: 'Advisory retainers and training.',
  },
];

export const HOW_WE_WORK = [
  {
    title: 'Scope',
    body: 'Agree the question, the models and data in scope, and what a good answer looks like.',
  },
  {
    title: 'Independent analysis',
    body: 'Replicate, benchmark and challenge: rebuild the numbers, test sensitivities, check the data.',
  },
  {
    title: 'Findings graded by severity',
    body: 'Every issue rated by its effect on the numbers and on regulatory standing, with the evidence.',
  },
  {
    title: 'Remediation support',
    body: 'Help fixing what matters most first, then re-testing until findings close.',
  },
];
