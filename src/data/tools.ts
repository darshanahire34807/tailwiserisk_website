/**
 * Tool registry. Add an entry here and (for live tools) a page under
 * src/pages/tools/<slug>.astro. Cards on /tools are generated from this list.
 */
export type ToolStatus = 'live' | 'coming-soon';

export interface ToolMeta {
  slug: string;
  title: string;
  summary: string;
  status: ToolStatus;
  domain: 'Market Risk & FRTB' | 'Counterparty Credit Risk & CVA' | 'Model Validation';
  /** Short spec line shown on the card, mono font */
  spec: string;
}

export const TOOLS: ToolMeta[] = [
  {
    slug: 'frtb-correlation-scenarios',
    title: 'FRTB SBM correlation scenario calculator',
    summary:
      'Bucket capital under the low, medium and high correlation scenarios for up to six weighted sensitivities. See which scenario binds and by how much.',
    status: 'live',
    domain: 'Market Risk & FRTB',
    spec: 'K_b · ρ_low / ρ / ρ_high · MAR21',
  },
  {
    slug: 'var-backtesting',
    title: 'VaR backtesting traffic light',
    summary:
      'Basel zone and plus factor, Kupiec POF test and binomial probability from an exception count, or from your own daily P&L and VaR file.',
    status: 'live',
    domain: 'Model Validation',
    spec: 'Basel zones · Kupiec LR · Binomial',
  },
  {
    slug: 'sa-ccr-netting-set',
    title: 'SA-CCR single netting set calculator',
    summary:
      'Replacement cost, PFE multiplier and asset-class add-ons for one netting set of interest rate and FX trades, with and without margin.',
    status: 'coming-soon',
    domain: 'Counterparty Credit Risk & CVA',
    spec: 'EAD = α(RC + PFE) · CRE52',
  },
  {
    slug: 'hs-vs-fhs-var',
    title: 'Historical vs filtered HS VaR comparator',
    summary:
      'Compare plain historical simulation with volatility-filtered HS on the same P&L vector and see how quickly each reacts to a regime change.',
    status: 'coming-soon',
    domain: 'Market Risk & FRTB',
    spec: 'HS · FHS (EWMA/GARCH) · Backtest',
  },
  {
    slug: 'sqrt-t-scaling',
    title: '√T scaling error explorer',
    summary:
      'How wrong is scaling 1-day VaR to 10 days by √10 when returns are autocorrelated or fat-tailed? Explore the error surface.',
    status: 'coming-soon',
    domain: 'Market Risk & FRTB',
    spec: 'VaR(10d) vs √10 · VaR(1d) · AR(1) · t',
  },
];

export const liveTools = TOOLS.filter((t) => t.status === 'live');
