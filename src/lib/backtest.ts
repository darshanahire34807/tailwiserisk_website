/**
 * VaR backtesting: Basel traffic light (1996 framework, retained in FRTB
 * for the bank-wide backtest, MAR99), Kupiec proportion-of-failures test,
 * and binomial cumulative probability.
 */
import { binomCdf, chi2Sf1, xlogy } from './stats';

export type Zone = 'green' | 'yellow' | 'red';

export interface ZoneResult {
  zone: Zone;
  plusFactor: number;
}

const YELLOW_PLUS: Record<number, number> = { 5: 0.4, 6: 0.5, 7: 0.65, 8: 0.75, 9: 0.85 };

/** Basel zone and plus factor. Only defined for T = 250 at 99%. */
export function baselZone(exceptions: number): ZoneResult {
  if (!Number.isInteger(exceptions) || exceptions < 0) {
    throw new Error('Exceptions must be a non-negative integer');
  }
  if (exceptions <= 4) return { zone: 'green', plusFactor: 0 };
  if (exceptions <= 9) return { zone: 'yellow', plusFactor: YELLOW_PLUS[exceptions] };
  return { zone: 'red', plusFactor: 1 };
}

/** True when the Basel table applies (T = 250 observations at 99% confidence). */
export function baselApplies(T: number, confidence: number): boolean {
  return T === 250 && Math.abs(confidence - 0.99) < 1e-9;
}

export interface KupiecResult {
  lr: number;
  pValue: number;
}

/**
 * Kupiec (1995) POF likelihood-ratio statistic, χ²(1) under H0.
 *   LR = −2 ln[(1−p)^(T−x) p^x] + 2 ln[(1−x/T)^(T−x) (x/T)^x]
 * with 0·ln 0 := 0 so x = 0 and x = T are finite.
 */
export function kupiec(T: number, x: number, confidence: number): KupiecResult {
  const p = 1 - confidence;
  const phat = x / T;
  const logL0 = xlogy(T - x, 1 - p) + xlogy(x, p);
  const logL1 = xlogy(T - x, 1 - phat) + xlogy(x, phat);
  // Guard against −0 / tiny negative values from rounding when phat ≈ p.
  const lr = Math.max(0, -2 * (logL0 - logL1));
  return { lr, pValue: chi2Sf1(lr) };
}

export type Verdict = 'consistent' | 'too-many' | 'too-few';

export interface BacktestResult {
  T: number;
  x: number;
  confidence: number;
  expected: number;
  kupiec: KupiecResult;
  /** P(X ≤ x) under H0 */
  cdf: number;
  verdict: Verdict;
  message: string;
  basel: ZoneResult | null;
}

export interface BacktestInput {
  T: number;
  x: number;
  confidence: number;
  alpha?: number;
}

export function validateInput({ T, x, confidence }: BacktestInput): string[] {
  const errs: string[] = [];
  if (!Number.isInteger(T) || T < 1) errs.push('Observations T must be a positive whole number.');
  if (T > 100000) errs.push('Observations T is capped at 100,000.');
  if (!Number.isInteger(x) || x < 0) errs.push('Exceptions must be a non-negative whole number.');
  if (Number.isInteger(T) && Number.isInteger(x) && x > T) errs.push('Exceptions cannot exceed observations.');
  if (!(confidence > 0 && confidence < 1)) errs.push('Confidence must be strictly between 0% and 100%.');
  return errs;
}

export function backtest(input: BacktestInput): BacktestResult {
  const { T, x, confidence, alpha = 0.05 } = input;
  const errs = validateInput(input);
  if (errs.length) throw new Error(errs.join(' '));
  const p = 1 - confidence;
  const expected = T * p;
  const k = kupiec(T, x, confidence);
  const cdf = binomCdf(x, T, p);

  let verdict: Verdict = 'consistent';
  let message: string;
  if (k.pValue < alpha && x > expected) {
    verdict = 'too-many';
    message = `Too many exceptions: ${x} observed against ${fmt(expected)} expected. The model is likely to understate risk.`;
  } else if (k.pValue < alpha && x < expected) {
    verdict = 'too-few';
    message = `Suspiciously few exceptions: ${x} observed against ${fmt(expected)} expected. The model may be overconservative, which overstates capital and can hide a mis-specified distribution.`;
  } else {
    message = `${x} exceptions against ${fmt(expected)} expected is statistically consistent with ${fmt(confidence * 100)}% coverage at the ${fmt(alpha * 100)}% level. Note that at small T the test has low power.`;
  }
  return {
    T,
    x,
    confidence,
    expected,
    kupiec: k,
    cdf,
    verdict,
    message,
    basel: baselApplies(T, confidence) ? baselZone(x) : null,
  };
}

function fmt(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/\.?0+$/, '');
}

/* ------------------------------------------------------------------ */
/* CSV parsing                                                          */
/* ------------------------------------------------------------------ */

export interface PnlRow {
  label: string;
  pnl: number;
  /** VaR as a positive loss amount */
  var: number;
  exception: boolean;
}

export interface CsvParseResult {
  rows: PnlRow[];
  exceptions: number;
  warnings: string[];
  /** true if VaR column was supplied as negative numbers and was flipped */
  flippedSign: boolean;
}

function toNum(s: string): number {
  const t = s.trim().replace(/^"|"$/g, '').replace(/[,\s]/g, '');
  if (t === '') return NaN;
  // accounting negatives: (123.4)
  const m = /^\((.*)\)$/.exec(t);
  return m ? -Number(m[1]) : Number(t);
}

/**
 * Parse "pnl,var" or "date,pnl,var" rows. Delimiter: comma, semicolon or tab.
 * A header row is detected and skipped. VaR is a loss amount; if every VaR
 * value is ≤ 0 it is assumed to be quoted as a signed P&L level and flipped.
 * An exception is recorded when loss > VaR, i.e. −P&L > VaR.
 */
export function parsePnlCsv(text: string): CsvParseResult {
  const warnings: string[] = [];
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  const raw: { label: string; pnl: number; var: number }[] = [];
  lines.forEach((line, i) => {
    const delim = line.includes('\t') ? '\t' : line.includes(';') ? ';' : ',';
    const cells = line.split(delim);
    if (cells.length < 2) {
      warnings.push(`Line ${i + 1}: expected at least two columns.`);
      return;
    }
    const hasLabel = cells.length >= 3;
    const pnl = toNum(cells[hasLabel ? 1 : 0]);
    const v = toNum(cells[hasLabel ? 2 : 1]);
    if (!Number.isFinite(pnl) || !Number.isFinite(v)) {
      if (i === 0) return; // header
      warnings.push(`Line ${i + 1}: could not read numbers, skipped.`);
      return;
    }
    raw.push({ label: hasLabel ? cells[0].trim() : String(raw.length + 1), pnl, var: v });
  });
  const flippedSign = raw.length > 0 && raw.every((r) => r.var <= 0) && raw.some((r) => r.var < 0);
  const rows: PnlRow[] = raw.map((r) => {
    const v = flippedSign ? -r.var : r.var;
    return { ...r, var: v, exception: -r.pnl > v };
  });
  if (!flippedSign && raw.some((r) => r.var < 0)) {
    warnings.push('Some VaR values are negative while others are positive; check the sign convention.');
  }
  return { rows, exceptions: rows.filter((r) => r.exception).length, warnings, flippedSign };
}
