/**
 * Three excerpts from "Market Risk from the Inside", supplied by the author for /book.
 * Verbatim or lightly trimmed. Do not add any other book text to the site.
 */
export interface BookSample {
  section: string;
  title: string;
  intuition: string;
  wrong: string[];
  /** "What the interviewer is really testing" */
  testing: string;
  probe: string[];
}

export const BOOK_SAMPLES: BookSample[] = [
  {
    section: '1.11',
    title: 'Backtesting a VaR model, and the Kupiec POF test',
    intuition:
      "A VaR model is a forecast, and forecasts must be checked against reality. Backtesting compares each day's predicted loss threshold with the actual (or hypothetical clean) P&L. A 99% VaR should be breached on about 1% of days, roughly 2.5 times a year. Too many breaches and the model understates risk; too few and it is over-conservative, wasting capital. The Kupiec proportion-of-failures test turns \"too many or too few\" into a formal hypothesis test.",
    wrong: [
      'Candidates test only "too many breaches." Kupiec is two-sided: a model with zero breaches in two years is also wrong (over-conservative, capital-inefficient), and the LR statistic flags it.',
      'Candidates forget which distribution the breach count follows (Binomial) and which the test statistic follows (χ² with 1 degree of freedom). Both were asked directly in interviews.',
      'Nobody mentions power. With 2.5 expected breaches a year, one year of data can barely distinguish a 1% model from a 2% model, so validators use multi-year windows and supplementary diagnostics.',
    ],
    testing:
      "Backtesting questions test the validator's mindset: a model is a hypothesis, and evidence can reject it. If you can quote the statistic, its distribution, its low power at small samples, and the independence extension, you demonstrate you have actually run these tests and defended the results in a validation report.",
    probe: [
      "Why χ²(1)? Where does the likelihood ratio's asymptotic distribution come from?",
      'Breaches cluster in one week but the annual count is fine. Which test catches this, and how does it work?',
      'Do you backtest against actual P&L or hypothetical P&L? Why does the distinction matter?',
    ],
  },
  {
    section: '4.5',
    title: 'SA-CVA versus BA-CVA',
    intuition:
      "CVA moves with market factors, so Basel III requires capital against its volatility. Two calculation regimes exist, scaled to a bank's sophistication. BA-CVA (the Basic Approach) is a formula on regulatory inputs: no sensitivities, no internal models; crude, conservative and cheap to run. SA-CVA (the Standardised Approach for CVA) is FRTB's sensitivities-based method transplanted: compute the sensitivities of CVA itself to market risk factors, then weight and aggregate them with supervisory parameters. SA-CVA needs supervisory approval and a genuine CVA engine. That is the price of a lower, more risk-sensitive charge and recognition of hedges.",
    wrong: [
      'Candidates say "SA is standard, BA is basic" without the operative distinction: sensitivities vs no sensitivities, hedge recognition vs (mostly) none, approval vs default.',
      'Forgetting vega: SA-CVA includes the volatility (vega) risk of CVA, which BA-CVA ignores entirely.',
      'Claiming banks can model CVA capital internally. IMA-CVA is gone; knowing that is current-regime literacy.',
    ],
    testing:
      "Regime-navigation knowledge: which banks compute what, and why. The interviewer (this appeared in a real CCR round as \"explain the difference between Reg CVA and SA-CVA\") is testing whether you can place your own bank's practice within the regulatory menu and articulate the build-vs-capital trade-off.",
    probe: [
      'Why does SA-CVA recognise market hedges while BA-CVA barely does?',
      'What infrastructure does SA-CVA approval actually require? Where do banks fail?',
      'Why did the Basel Committee abandon IMA-CVA?',
    ],
  },
  {
    section: '5.8',
    title: 'NMRF capital: the calculation',
    intuition:
      'For each unmodellable risk factor, find the worst plausible move it could make over its liquidity horizon in a stressed period, reprice the book under that move, and hold the loss as capital. Then add the factors up with little mercy: idiosyncratic credit-spread and equity NMRFs aggregate with zero correlation, the rest with ρ = 0.6, and nothing diversifies against the ES block.',
    wrong: [
      'Inventing diversification: the ES and NMRF blocks are additive, and within NMRF the offsets are limited and formulaic.',
      'One-direction shocks: an exposure whose sign is ambiguous must be stressed both ways.',
      'Treating scenario calibration as free-form stress testing. It has a quantitative target (ES 97.5%-equivalent over the liquidity horizon) and an evidence burden.',
    ],
    testing:
      "This tests whether you can operate under data poverty with regulatory discipline — the defining NMRF skill. Interviewers listen for the calibration target, the both-directions care, and the aggregation formula's structure.",
    probe: [
      'Write the NMRF aggregation formula and explain the ρ = 0.6 blend.',
      'Calibrate a stress shock for an exotic vol parameter with 20 sparse quotes. Walk me through it.',
      'Why is there no diversification between the ES block and the NMRF block?',
    ],
  },
];
