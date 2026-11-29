/** Number parsing/formatting shared by the tools. */

/** Parse user input: accepts unicode minus, spaces and thousands separators. */
export function parseNum(s: string): number {
  const t = s.trim().replace(/[−–]/g, '-').replace(/[\s,_]/g, '');
  if (t === '' || t === '-' || t === '+') return NaN;
  if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t)) return NaN;
  return Number(t);
}

const nf = (dp: number) => new Intl.NumberFormat('en-GB', { minimumFractionDigits: dp, maximumFractionDigits: dp });
const cache = new Map<number, Intl.NumberFormat>();

/** Fixed decimals with thousands separators and a true minus sign. */
export function fmt(n: number, dp = 1): string {
  if (!Number.isFinite(n)) return '—';
  let f = cache.get(dp);
  if (!f) cache.set(dp, (f = nf(dp)));
  return f.format(n).replace('-', '−');
}

/** p-values: 4 dp, or "< 0.0001". */
export function fmtP(p: number): string {
  if (!Number.isFinite(p)) return '—';
  if (p < 0.0001) return '< 0.0001';
  return p.toFixed(4);
}

export function fmtPct(p: number, dp = 2): string {
  if (!Number.isFinite(p)) return '—';
  if (p > 0.99995 && p < 1 && dp <= 2) return '> 99.99%';
  return `${(p * 100).toFixed(dp)}%`;
}
