/**
 * Recomputes every number quoted in the published insights, so an article can't
 * drift from the maths. Values are checked at the precision the text shows.
 */
import { describe, expect, it } from 'vitest';
import { kupiec } from '../src/lib/backtest';
import { binomCdf, chi2Sf1 } from '../src/lib/stats';
import {
  SF,
  ead,
  maturityFactorUnmargined,
  supervisoryDuration,
} from '../src/lib/saccr';

const dp = (x: number, n: number) => Number(x.toFixed(n));

describe('Zero VaR exceptions in 250 days (zero-var-exceptions.mdx)', () => {
  it('P(0 breaches): 0.99^250 ≈ 0.081 (8.1%) and 0.995^250 ≈ 0.286 (~29%)', () => {
    expect(dp(0.99 ** 250, 3)).toBe(0.081);
    expect(dp(binomCdf(0, 250, 0.01), 3)).toBe(0.081);
    expect(dp(0.995 ** 250, 3)).toBe(0.286);
  });

  it('Kupiec LR: 5.03 at x = 0, 1.18 at x = 1, 5.50 at x = 7', () => {
    expect(dp(kupiec(250, 0, 0.99).lr, 2)).toBe(5.03);
    expect(dp(kupiec(250, 1, 0.99).lr, 2)).toBe(1.18);
    expect(dp(kupiec(250, 7, 0.99).lr, 2)).toBe(5.5);
  });

  it('p-values: 0.025 (x=0), 0.28 (x=1), 0.019 (x=7); reject / accept / reject at 5%', () => {
    expect(dp(kupiec(250, 0, 0.99).pValue, 3)).toBe(0.025);
    expect(dp(kupiec(250, 1, 0.99).pValue, 2)).toBe(0.28);
    expect(dp(kupiec(250, 7, 0.99).pValue, 3)).toBe(0.019);
    expect(kupiec(250, 0, 0.99).pValue).toBeLessThan(0.05);
    expect(kupiec(250, 1, 0.99).pValue).toBeGreaterThan(0.05);
    expect(kupiec(250, 7, 0.99).pValue).toBeLessThan(0.05);
  });

  it('x = 2–5: LR below 2.0 and p-value above 0.16', () => {
    for (const x of [2, 3, 4, 5]) {
      const k = kupiec(250, x, 0.99);
      expect(k.lr).toBeLessThan(2.0);
      expect(k.pValue).toBeGreaterThan(0.16);
    }
  });

  it('χ²(1) 5% critical value is 3.84', () => {
    expect(chi2Sf1(3.8415)).toBeCloseTo(0.05, 4);
  });
});

describe('SA-CCR for FX forwards and vanilla IRS (sa-ccr-fx-forwards-irs.mdx)', () => {
  const V = 0.2 - 0.5; // net MtM, USD m
  const C = 0;
  const sd = supervisoryDuration(0, 4);
  const addOnIR = SF.interestRate * 50 * sd * 1; // MF = 1 for M > 1y
  const addOnFX = SF.fx * 10 * maturityFactorUnmargined(0.5);
  const r = ead(V, C, [addOnIR, addOnFX]);

  it('SD = 3.625, adjusted notional 181.3m, AddOn_IR = 0.906m', () => {
    expect(dp(sd, 3)).toBe(3.625);
    expect(dp(50 * sd, 1)).toBe(181.3);
    expect(dp(addOnIR, 3)).toBe(0.906);
  });

  it('FX maturity factor 0.707 and AddOn_FX = 0.283m (0.400m at one year)', () => {
    expect(dp(maturityFactorUnmargined(0.5), 3)).toBe(0.707);
    expect(dp(addOnFX, 3)).toBe(0.283);
    expect(dp(SF.fx * 10 * maturityFactorUnmargined(1), 3)).toBe(0.4);
    expect(Math.round((1 - maturityFactorUnmargined(0.5)) * 100)).toBe(29);
  });

  it('RC = 0, aggregate add-on 1.189m, multiplier 0.882, PFE 1.049m, EAD 1.468m', () => {
    expect(r.rc).toBe(0);
    expect(dp(r.addOnAggregate, 3)).toBe(1.189);
    expect(dp(r.multiplier, 3)).toBe(0.882);
    expect(dp(r.pfe, 3)).toBe(1.049);
    expect(dp(r.ead, 3)).toBe(1.468);
  });

  it('IR share of aggregate add-on = 76%; multiplier relief ≈ 12%', () => {
    expect(Math.round((addOnIR / r.addOnAggregate) * 100)).toBe(76);
    expect(Math.round((1 - r.multiplier) * 100)).toBe(12);
  });

  it('7-year swap add-on ≈ 1.6× the 4-year one', () => {
    expect(dp(supervisoryDuration(0, 7) / sd, 1)).toBe(1.6);
  });

  it('split netting sets: FX forward +0.2m becomes replacement cost', () => {
    expect(ead(0.2, 0, [addOnFX]).rc).toBe(0.2);
  });
});
