import { describe, expect, it } from 'vitest';
import { backtest, baselApplies, baselZone, kupiec, parsePnlCsv } from '../src/lib/backtest';
import { binomCdf, erfc, lgamma } from '../src/lib/stats';

describe('Basel traffic light boundaries', () => {
  it('4 is green, 5 is yellow', () => {
    expect(baselZone(4)).toEqual({ zone: 'green', plusFactor: 0 });
    expect(baselZone(5)).toEqual({ zone: 'yellow', plusFactor: 0.4 });
  });
  it('9 is yellow, 10 is red', () => {
    expect(baselZone(9)).toEqual({ zone: 'yellow', plusFactor: 0.85 });
    expect(baselZone(10)).toEqual({ zone: 'red', plusFactor: 1 });
  });
  it('full plus-factor table', () => {
    const expected = [0, 0, 0, 0, 0, 0.4, 0.5, 0.65, 0.75, 0.85, 1, 1, 1];
    expected.forEach((pf, x) => expect(baselZone(x).plusFactor).toBe(pf));
  });
  it('only applies at T = 250 and 99%', () => {
    expect(baselApplies(250, 0.99)).toBe(true);
    expect(baselApplies(500, 0.99)).toBe(false);
    expect(baselApplies(250, 0.975)).toBe(false);
    expect(backtest({ T: 500, x: 3, confidence: 0.99 }).basel).toBeNull();
    expect(backtest({ T: 250, x: 3, confidence: 0.99 }).basel?.zone).toBe('green');
  });
  it('rejects negative or fractional counts', () => {
    expect(() => baselZone(-1)).toThrow();
    expect(() => baselZone(2.5)).toThrow();
  });
});

describe('binomial CDF matches the Basel Committee table (T=250, p=1%)', () => {
  // BCBS (1996) "Supervisory framework for the use of backtesting", Table 2
  const table: [number, number][] = [
    [0, 0.0811],
    [1, 0.2858],
    [2, 0.5432],
    [3, 0.7581],
    [4, 0.8922],
    [5, 0.9588],
    [6, 0.9863],
    [7, 0.9960],
    [8, 0.9989],
    [9, 0.9997],
  ];
  it.each(table)('P(X ≤ %i) ≈ %f', (x, p) => {
    expect(binomCdf(x, 250, 0.01)).toBeCloseTo(p, 4);
  });
  it('edge values', () => {
    expect(binomCdf(-1, 250, 0.01)).toBe(0);
    expect(binomCdf(250, 250, 0.01)).toBe(1);
  });
});

describe('Kupiec POF', () => {
  it('x = 0 is finite: LR = −2T ln(1−p)', () => {
    const k = kupiec(250, 0, 0.99);
    expect(Number.isFinite(k.lr)).toBe(true);
    expect(k.lr).toBeCloseTo(-500 * Math.log(0.99), 10);
    expect(k.lr).toBeCloseTo(5.025, 3);
    expect(k.pValue).toBeCloseTo(0.025, 3);
  });
  it('x = T is finite: LR = −2T ln p', () => {
    const k = kupiec(250, 250, 0.99);
    expect(Number.isFinite(k.lr)).toBe(true);
    expect(k.lr).toBeCloseTo(-500 * Math.log(0.01), 8);
    expect(Number.isNaN(k.pValue)).toBe(false);
    expect(k.pValue).toBeGreaterThanOrEqual(0);
    expect(k.pValue).toBeLessThan(1e-12);
  });
  it('x = expected gives LR = 0, p = 1', () => {
    const k = kupiec(500, 5, 0.99);
    expect(k.lr).toBeCloseTo(0, 12);
    expect(k.pValue).toBeCloseTo(1, 6);
  });
  it('known value: T=250, x=10 at 99%', () => {
    // LR = 2[ 240 ln(0.96/0.99) + 10 ln(0.04/0.01) ]
    const lr = 2 * (240 * Math.log(0.96 / 0.99) + 10 * Math.log(4));
    const k = kupiec(250, 10, 0.99);
    expect(k.lr).toBeCloseTo(lr, 10);
    expect(k.lr).toBeCloseTo(12.9555, 3);
    expect(k.pValue).toBeCloseTo(0.000319, 5);
  });
});

describe('two-sided interpretation', () => {
  it('zero exceptions in 250 days flags overconservatism', () => {
    const r = backtest({ T: 250, x: 0, confidence: 0.99 });
    expect(r.verdict).toBe('too-few');
    expect(r.message).toMatch(/overconservative/);
    expect(r.basel?.zone).toBe('green');
  });
  it('2–3 exceptions is consistent', () => {
    expect(backtest({ T: 250, x: 2, confidence: 0.99 }).verdict).toBe('consistent');
    expect(backtest({ T: 250, x: 4, confidence: 0.99 }).verdict).toBe('consistent');
  });
  it('10 exceptions is too many', () => {
    expect(backtest({ T: 250, x: 10, confidence: 0.99 }).verdict).toBe('too-many');
  });
  it('validates input', () => {
    expect(() => backtest({ T: 250, x: 300, confidence: 0.99 })).toThrow();
    expect(() => backtest({ T: 250, x: 1, confidence: 1 })).toThrow();
  });
});

describe('numerical helpers', () => {
  it('lgamma', () => {
    expect(lgamma(1)).toBeCloseTo(0, 12);
    expect(lgamma(5)).toBeCloseTo(Math.log(24), 12);
    expect(lgamma(251)).toBeCloseTo(1134.04523, 4);
  });
  it('erfc', () => {
    expect(erfc(0)).toBeCloseTo(1, 7);
    expect(erfc(1)).toBeCloseTo(0.157299207, 7);
    expect(erfc(-1)).toBeCloseTo(1.842700793, 7);
  });
});

describe('CSV parsing', () => {
  it('counts exceptions where loss > VaR, skipping header', () => {
    const csv = 'date,pnl,var\n2024-01-02,-5,10\n2024-01-03,-12,10\n2024-01-04,3,10\n2024-01-05,-10,10\n';
    const r = parsePnlCsv(csv);
    expect(r.rows).toHaveLength(4);
    expect(r.exceptions).toBe(1); // −10 is not > 10
    expect(r.rows[1].exception).toBe(true);
  });
  it('two columns, semicolon delimiter, negative VaR convention', () => {
    const r = parsePnlCsv('-5;-10\n-12;-10\n1;-10');
    expect(r.flippedSign).toBe(true);
    expect(r.exceptions).toBe(1);
  });
  it('warns on bad lines', () => {
    const r = parsePnlCsv('pnl,var\n1,2\nfoo,bar\n');
    expect(r.rows).toHaveLength(1);
    expect(r.warnings.length).toBe(1);
  });
});
