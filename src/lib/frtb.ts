/**
 * FRTB Sensitivities-Based Method (SBM): intra-bucket aggregation under the
 * three prescribed correlation scenarios (BCBS d457 / MAR21.6).
 *
 *   K_b = sqrt( max(0, Σ_k WS_k² + Σ_k Σ_{l≠k} ρ_kl · WS_k · WS_l) )
 *
 * Scenarios applied to every correlation parameter ρ:
 *   medium: ρ
 *   high:   min(1.25ρ, 1)
 *   low:    max(2ρ − 1, 0.75ρ)
 *
 * Pure functions only — no DOM — so they can be unit tested.
 */

export type Scenario = 'low' | 'medium' | 'high';
export const SCENARIOS: readonly Scenario[] = ['low', 'medium', 'high'] as const;

export function scenarioRho(rho: number, scenario: Scenario): number {
  switch (scenario) {
    case 'medium':
      return rho;
    case 'high':
      return Math.min(1.25 * rho, 1);
    case 'low':
      return Math.max(2 * rho - 1, 0.75 * rho);
  }
}

/** Build a constant-correlation matrix (1 on the diagonal, ρ elsewhere). */
export function constantCorrelation(n: number, rho: number): number[][] {
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : rho)),
  );
}

/** Apply a scenario to every off-diagonal element of a correlation matrix. */
export function scenarioMatrix(corr: number[][], scenario: Scenario): number[][] {
  return corr.map((row, i) => row.map((v, j) => (i === j ? 1 : scenarioRho(v, scenario))));
}

export interface BucketResult {
  /** Value inside the square root before flooring. */
  radicand: number;
  /** True when the radicand was negative and floored at zero. */
  floored: boolean;
  K: number;
}

export function bucketCapital(ws: number[], corr: number[][]): BucketResult {
  const n = ws.length;
  if (corr.length !== n || corr.some((r) => r.length !== n)) {
    throw new Error('Correlation matrix dimension must match number of sensitivities');
  }
  let s = 0;
  for (let k = 0; k < n; k++) {
    s += ws[k] * ws[k];
    for (let l = 0; l < n; l++) {
      if (l !== k) s += corr[k][l] * ws[k] * ws[l];
    }
  }
  const floored = s < 0;
  return { radicand: s, floored, K: Math.sqrt(Math.max(0, s)) };
}

export interface ScenarioResult extends BucketResult {
  scenario: Scenario;
}

export interface FrtbResult {
  scenarios: Record<Scenario, ScenarioResult>;
  binding: Scenario;
  /** K_binding / K_medium; null when medium capital is zero. */
  ratioToMedium: number | null;
}

/**
 * Compute K under the three scenarios. `corr` is the medium (base) correlation
 * matrix; pass `constantCorrelation(n, rho)` for the single-ρ case.
 * Ties resolve in favour of medium, then high, then low (any choice is
 * numerically equivalent; this keeps the UI stable).
 */
export function computeScenarios(ws: number[], corr: number[][]): FrtbResult {
  const scenarios = {} as Record<Scenario, ScenarioResult>;
  for (const sc of SCENARIOS) {
    scenarios[sc] = { scenario: sc, ...bucketCapital(ws, scenarioMatrix(corr, sc)) };
  }
  const order: Scenario[] = ['medium', 'high', 'low'];
  let binding: Scenario = 'medium';
  for (const sc of order) {
    // small tolerance so float noise doesn't flip the binding scenario
    if (scenarios[sc].K > scenarios[binding].K + 1e-12) binding = sc;
  }
  const med = scenarios.medium.K;
  return {
    scenarios,
    binding,
    ratioToMedium: med > 0 ? scenarios[binding].K / med : null,
  };
}

export interface MatrixValidation {
  ok: boolean;
  errors: string[];
}

export function validateCorrelation(corr: number[][]): MatrixValidation {
  const errors: string[] = [];
  const n = corr.length;
  for (let i = 0; i < n; i++) {
    if (corr[i].length !== n) errors.push(`Row ${i + 1} has ${corr[i].length} entries, expected ${n}.`);
    for (let j = 0; j < n; j++) {
      const v = corr[i][j];
      if (!Number.isFinite(v)) errors.push(`ρ(${i + 1},${j + 1}) is not a number.`);
      else if (v < -1 || v > 1) errors.push(`ρ(${i + 1},${j + 1}) = ${v} is outside [−1, 1].`);
      if (j > i && Math.abs(v - corr[j][i]) > 1e-9) {
        errors.push(`Matrix is not symmetric at (${i + 1},${j + 1}).`);
      }
    }
  }
  return { ok: errors.length === 0, errors };
}

export const PRESETS = {
  directional: { label: 'Directional book', ws: [100, 90], rho: 0.9 },
  hedged: { label: 'Hedged book', ws: [100, -90], rho: 0.9 },
} as const;
