/**
 * Geometry for the brand's distribution motif (logo, hero, 404, OG image, book).
 * The brand curve is a normal density with both tails shaded, matching the
 * book cover: left tail in pale grey, right (loss) tail in gold.
 * A Gumbel (right-skewed) density is kept for illustrations that need skew.
 */

export const normalPdf = (z: number) => Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);

/** Standard normal quantile (Acklam, relative error < 1.2e-9). */
export function normalQuantile(p: number): number {
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const pl = 0.02425;
  if (p < pl) {
    const q = Math.sqrt(-2 * Math.log(p));
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  if (p > 1 - pl) return -normalQuantile(1 - p);
  const q = p - 0.5;
  const r = q * q;
  return ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}

/** Expected shortfall of a standard normal at level p: φ(q_p) / (1 − p). */
export const normalES = (p: number) => normalPdf(normalQuantile(p)) / (1 - p);

export const gumbelPdf = (z: number) => Math.exp(-(z + Math.exp(-z)));
export const gumbelQuantile = (p: number) => -Math.log(-Math.log(p));

/** Expected shortfall of a standard Gumbel at level p, by numerical integration. */
export function gumbelES(p: number): number {
  const q = gumbelQuantile(p);
  let num = 0;
  let den = 0;
  const h = 0.001;
  for (let z = q; z < q + 40; z += h) {
    const w = gumbelPdf(z) * h;
    num += z * w;
    den += w;
  }
  return num / den;
}

export interface CurveGeom {
  /** Stroke path of the density */
  line: string;
  /** Closed area under the curve beyond the (right) tail threshold */
  tail: string;
  /** Closed area under the curve below `leftTailTo` (empty string if not requested) */
  leftTail: string;
  /** Closed area under the whole curve */
  area: string;
  xOf: (z: number) => number;
  yOf: (z: number) => number;
}

/**
 * Map z ∈ [zMin, zMax] to an SVG box and return paths.
 * `tailFrom` is the z value where the shaded tail starts.
 */
export function densityPaths(opts: {
  width: number;
  height: number;
  baseline: number;
  top: number;
  left?: number;
  right?: number;
  zMin?: number;
  zMax?: number;
  tailFrom: number;
  leftTailTo?: number;
  pdf?: 'gumbel' | 'normal';
  samples?: number;
  precision?: number;
}): CurveGeom {
  const {
    width,
    baseline,
    top,
    left = 0,
    right = width,
    zMin = -2.6,
    zMax = 6.5,
    tailFrom,
    leftTailTo,
    pdf = 'gumbel',
    samples = 160,
    precision = 2,
  } = opts;
  const f = pdf === 'normal' ? normalPdf : gumbelPdf;
  const peak = f(0);
  const xOf = (z: number) => left + ((z - zMin) / (zMax - zMin)) * (right - left);
  const yOf = (z: number) => baseline - (f(z) / peak) * (baseline - top);
  const r = (v: number) => Number(v.toFixed(precision));
  const pts: [number, number][] = [];
  for (let i = 0; i <= samples; i++) {
    const z = zMin + ((zMax - zMin) * i) / samples;
    pts.push([r(xOf(z)), r(yOf(z))]);
  }
  const line = 'M' + pts.map((p) => p.join(' ')).join(' L');
  const area = `${line} L${r(xOf(zMax))} ${baseline} L${r(xOf(zMin))} ${baseline} Z`;
  const tailPts: [number, number][] = [[r(xOf(tailFrom)), r(yOf(tailFrom))]];
  for (const [x, y] of pts) if (x > xOf(tailFrom)) tailPts.push([x, y]);
  const tail =
    `M${r(xOf(tailFrom))} ${baseline} L` +
    tailPts.map((p) => p.join(' ')).join(' L') +
    ` L${r(xOf(zMax))} ${baseline} Z`;
  let leftTail = '';
  if (leftTailTo !== undefined) {
    const lp = pts.filter(([x]) => x < xOf(leftTailTo));
    lp.push([r(xOf(leftTailTo)), r(yOf(leftTailTo))]);
    leftTail = `M${r(xOf(zMin))} ${baseline} L` + lp.map((p) => p.join(' ')).join(' L') + ` L${r(xOf(leftTailTo))} ${baseline} Z`;
  }
  return { line, tail, leftTail, area, xOf, yOf };
}

/** Shared monogram geometry (logo component, favicons, OG image). */
export const MONOGRAM = {
  width: 32,
  height: 32,
  baseline: 25,
  top: 6,
  left: 2.5,
  right: 29.5,
  zMin: -3.3,
  zMax: 3.3,
  tailFrom: 1.15,
  leftTailTo: -1.15,
  pdf: 'normal',
  samples: 56,
  precision: 2,
} as const;
