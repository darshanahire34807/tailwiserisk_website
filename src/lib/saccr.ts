/**
 * SA-CCR building blocks for an unmargined netting set (BCBS CRE52).
 * Pure functions; the basis for the future SA-CCR tool.
 */

export const ALPHA = 1.4;
export const MULTIPLIER_FLOOR = 0.05;

/** Supervisory factors used here (CRE52.72). */
export const SF = {
  interestRate: 0.005,
  fx: 0.04,
} as const;

/** Supervisory duration for interest rate and credit trades (CRE52.34). S, E in years. */
export function supervisoryDuration(S: number, E: number): number {
  return (Math.exp(-0.05 * S) - Math.exp(-0.05 * E)) / 0.05;
}

/** Unmargined maturity factor: √(min(M, 1 year) / 1 year), with M floored at 10 business days. */
export function maturityFactorUnmargined(M: number): number {
  const floor = 10 / 250;
  return Math.sqrt(Math.min(Math.max(M, floor), 1));
}

/** Replacement cost for an unmargined netting set: max(V − C, 0). */
export function replacementCost(V: number, C = 0): number {
  return Math.max(V - C, 0);
}

/** PFE multiplier (CRE52.23). */
export function pfeMultiplier(V: number, C: number, addOnAggregate: number): number {
  if (addOnAggregate <= 0) return 1;
  const f = MULTIPLIER_FLOOR;
  return Math.min(1, f + (1 - f) * Math.exp((V - C) / (2 * (1 - f) * addOnAggregate)));
}

export interface EadResult {
  rc: number;
  addOnAggregate: number;
  multiplier: number;
  pfe: number;
  ead: number;
}

/** EAD = α (RC + multiplier × AddOn_aggregate). Add-ons sum across asset classes. */
export function ead(V: number, C: number, addOns: number[]): EadResult {
  const rc = replacementCost(V, C);
  const addOnAggregate = addOns.reduce((a, b) => a + b, 0);
  const multiplier = pfeMultiplier(V, C, addOnAggregate);
  const pfe = multiplier * addOnAggregate;
  return { rc, addOnAggregate, multiplier, pfe, ead: ALPHA * (rc + pfe) };
}
