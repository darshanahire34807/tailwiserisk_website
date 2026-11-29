import { fmt, fmtP, parseNum } from '../src/lib/format';
import { describe, expect, it } from 'vitest';
import {
  PRESETS,
  bucketCapital,
  computeScenarios,
  constantCorrelation,
  scenarioRho,
  validateCorrelation,
} from '../src/lib/frtb';

const r1 = (x: number) => Math.round(x * 10) / 10;

describe('scenario correlations', () => {
  it('applies MAR21.6 scaling', () => {
    expect(scenarioRho(0.9, 'medium')).toBe(0.9);
    expect(scenarioRho(0.9, 'high')).toBe(1);
    expect(scenarioRho(0.9, 'low')).toBeCloseTo(0.8, 12);
    expect(scenarioRho(0.4, 'high')).toBeCloseTo(0.5, 12);
    // low: 0.75ρ dominates 2ρ−1 for ρ < 2/3
    expect(scenarioRho(0.4, 'low')).toBeCloseTo(0.3, 12);
    expect(scenarioRho(0, 'low')).toBe(0);
    expect(scenarioRho(1, 'low')).toBe(1);
  });
});

describe('presets reproduce the article numbers', () => {
  it('directional book (100, 90) at ρ = 0.9', () => {
    const { ws, rho } = PRESETS.directional;
    const r = computeScenarios([...ws], constantCorrelation(2, rho));
    expect(r1(r.scenarios.high.K)).toBe(190.0);
    expect(r1(r.scenarios.medium.K)).toBe(185.2);
    expect(r1(r.scenarios.low.K)).toBe(180.3);
    expect(r.binding).toBe('high');
  });

  it('hedged book (100, −90) at ρ = 0.9', () => {
    const { ws, rho } = PRESETS.hedged;
    const r = computeScenarios([...ws], constantCorrelation(2, rho));
    expect(r1(r.scenarios.high.K)).toBe(10.0);
    expect(r1(r.scenarios.medium.K)).toBe(43.6);
    expect(r1(r.scenarios.low.K)).toBe(60.8);
    expect(r.binding).toBe('low');
    expect(r1(r.ratioToMedium!)).toBe(1.4);
  });
});

describe('bucket aggregation', () => {
  it('floors a negative radicand at zero', () => {
    // three equal and opposite exposures with ρ = 1 off-diagonal is fine; force a
    // negative radicand with an invalid-but-allowed full matrix entry pattern
    const corr = [
      [1, -1, -1],
      [-1, 1, -1],
      [-1, -1, 1],
    ];
    const r = bucketCapital([1, 1, 1], corr);
    expect(r.radicand).toBe(-3);
    expect(r.floored).toBe(true);
    expect(r.K).toBe(0);
  });

  it('single sensitivity gives |WS|', () => {
    expect(bucketCapital([-42], [[1]]).K).toBe(42);
  });

  it('full matrix matches constant case', () => {
    const ws = [50, -20, 30, 10];
    const a = computeScenarios(ws, constantCorrelation(4, 0.6));
    const b = computeScenarios(ws, [
      [1, 0.6, 0.6, 0.6],
      [0.6, 1, 0.6, 0.6],
      [0.6, 0.6, 1, 0.6],
      [0.6, 0.6, 0.6, 1],
    ]);
    for (const s of ['low', 'medium', 'high'] as const) {
      expect(a.scenarios[s].K).toBeCloseTo(b.scenarios[s].K, 12);
    }
  });

  it('throws on dimension mismatch', () => {
    expect(() => bucketCapital([1, 2], [[1]])).toThrow();
  });

  it('ratio is null when medium K is zero', () => {
    const r = computeScenarios([0, 0], constantCorrelation(2, 0.5));
    expect(r.ratioToMedium).toBeNull();
    expect(r.binding).toBe('medium');
  });
});

describe('matrix validation', () => {
  it('flags asymmetry and out-of-range values', () => {
    expect(validateCorrelation([[1, 0.5], [0.5, 1]]).ok).toBe(true);
    expect(validateCorrelation([[1, 0.5], [0.4, 1]]).ok).toBe(false);
    expect(validateCorrelation([[1, 1.2], [1.2, 1]]).ok).toBe(false);
  });
});

describe('formatting', () => {
  it('parses signed input', () => {
    expect(parseNum('−90')).toBe(-90);
    expect(parseNum('1,000.5')).toBe(1000.5);
    expect(Number.isNaN(parseNum('abc'))).toBe(true);
    expect(Number.isNaN(parseNum(''))).toBe(true);
  });
  it('formats', () => {
    expect(fmt(190, 1)).toBe('190.0');
    expect(fmt(-1234.56, 1)).toBe('−1,234.6');
    expect(fmtP(0.00001)).toBe('< 0.0001');
  });
});

import { normalES, normalQuantile } from '../src/lib/curve';
describe('brand curve helpers', () => {
  it('normal quantile and ES', () => {
    expect(normalQuantile(0.975)).toBeCloseTo(1.959964, 6);
    expect(normalQuantile(0.99)).toBeCloseTo(2.326348, 6);
    expect(normalES(0.975)).toBeCloseTo(2.337803, 5);
  });
});
