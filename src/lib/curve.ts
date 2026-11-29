/**
 * Geometry for the brand's loss-distribution motif (logo, hero, OG image).
 * A Gumbel density: right-skewed with a heavier right (loss) tail.
 */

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
  /** Closed area under the curve beyond the tail threshold */
  tail: string;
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
    samples = 160,
    precision = 2,
  } = opts;
  const peak = gumbelPdf(0);
  const xOf = (z: number) => left + ((z - zMin) / (zMax - zMin)) * (right - left);
  const yOf = (z: number) => baseline - (gumbelPdf(z) / peak) * (baseline - top);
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
  return { line, tail, area, xOf, yOf };
}

/** Shared monogram geometry (logo component, favicons, OG image). */
export const MONOGRAM = {
  width: 32,
  height: 32,
  baseline: 25,
  top: 6,
  left: 3,
  right: 29,
  zMin: -2.2,
  zMax: 4.6,
  tailFrom: 1.25,
  samples: 48,
  precision: 2,
} as const;
