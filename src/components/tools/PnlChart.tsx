import type { PnlRow } from '../../lib/backtest';
import { fmt } from '../../lib/format';

/** Hand-rolled SVG: daily P&L bars, −VaR line, exceptions marked. */
export default function PnlChart({ rows }: { rows: PnlRow[] }) {
  const W = 720;
  const H = 260;
  const pad = { l: 48, r: 12, t: 14, b: 26 };
  const n = rows.length;
  const lo = Math.min(...rows.map((r) => Math.min(r.pnl, -r.var)));
  const hi = Math.max(...rows.map((r) => r.pnl), 0);
  const span = hi - lo || 1;
  const y = (v: number) => pad.t + ((hi - v) / span) * (H - pad.t - pad.b);
  const x = (i: number) => pad.l + ((i + 0.5) / n) * (W - pad.l - pad.r);
  const bw = Math.max(0.6, ((W - pad.l - pad.r) / n) * 0.7);
  const varPath = rows.map((r, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(-r.var).toFixed(1)}`).join(' ');
  const exc = rows.map((r, i) => ({ r, i })).filter((d) => d.r.exception);
  const niceTicks = (() => {
    const raw = span / 4;
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => span / s <= 5) ?? raw;
    const out: number[] = [];
    for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(+v.toFixed(10));
    return out;
  })();

  const summary = `Daily P&L for ${n} observations against negative VaR. ${exc.length} exception${exc.length === 1 ? '' : 's'}${
    exc.length ? `: ${exc.slice(0, 12).map((d) => d.r.label).join(', ')}${exc.length > 12 ? ' and more' : ''}` : ''
  }.`;

  return (
    <figure>
      <figcaption class="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span class="label-caps !text-[0.66rem]">P&amp;L vs −VaR</span>
        <span class="flex flex-wrap gap-4 text-[0.75rem] text-muted" aria-hidden="true">
          <span class="inline-flex items-center gap-1.5">
            <span class="inline-block h-2.5 w-1.5 bg-ink/35" /> P&amp;L
          </span>
          <span class="inline-flex items-center gap-1.5">
            <span class="inline-block h-0.5 w-4 bg-accent" /> −VaR
          </span>
          <span class="inline-flex items-center gap-1.5">
            <span class="inline-block h-2 w-2 rounded-full bg-risk-red" /> Exception
          </span>
        </span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} class="h-auto w-full" role="img" aria-label={summary}>
        {niceTicks.map((t) => (
          <g>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke={t === 0 ? 'var(--ink)' : 'var(--rule)'} stroke-width={t === 0 ? 1 : 0.7} />
            <text x={pad.l - 6} y={y(t) + 3.5} text-anchor="end" font-size="10" fill="var(--muted)" class="num">
              {fmt(t, Math.abs(t) < 10 && t % 1 ? 1 : 0)}
            </text>
          </g>
        ))}
        {rows.map((r, i) => (
          <rect
            x={x(i) - bw / 2}
            width={bw}
            y={Math.min(y(r.pnl), y(0))}
            height={Math.max(0.5, Math.abs(y(r.pnl) - y(0)))}
            fill={r.exception ? 'var(--red)' : 'var(--ink)'}
            fill-opacity={r.exception ? 0.9 : 0.3}
          />
        ))}
        <path d={varPath} fill="none" stroke="var(--accent)" stroke-width="1.6" />
        {exc.map(({ r, i }) => (
          <circle cx={x(i)} cy={y(r.pnl)} r="3.5" fill="var(--red)" stroke="var(--paper)" stroke-width="1" />
        ))}
        <text x={pad.l} y={H - 6} font-size="10" fill="var(--muted)">
          {rows[0].label}
        </text>
        <text x={W - pad.r} y={H - 6} font-size="10" fill="var(--muted)" text-anchor="end">
          {rows[n - 1].label}
        </text>
      </svg>
      {exc.length > 0 && (
        <details class="mt-2 text-[0.85rem]">
          <summary class="cursor-pointer text-ink-2">Exception days ({exc.length})</summary>
          <div class="mt-2 max-h-56 overflow-auto">
            <table class="num w-full text-left text-[0.8rem]">
              <thead>
                <tr class="border-b border-ink">
                  <th scope="col" class="py-1 pr-4 font-medium">Day</th>
                  <th scope="col" class="py-1 pr-4 text-right font-medium">P&amp;L</th>
                  <th scope="col" class="py-1 pr-4 text-right font-medium">VaR</th>
                  <th scope="col" class="py-1 text-right font-medium">Loss − VaR</th>
                </tr>
              </thead>
              <tbody>
                {exc.map(({ r }) => (
                  <tr class="border-b border-rule">
                    <td class="py-1 pr-4">{r.label}</td>
                    <td class="py-1 pr-4 text-right">{fmt(r.pnl, 1)}</td>
                    <td class="py-1 pr-4 text-right">{fmt(r.var, 1)}</td>
                    <td class="py-1 text-right text-risk-red">{fmt(-r.pnl - r.var, 1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </figure>
  );
}
