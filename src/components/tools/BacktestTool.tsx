import { useMemo, useState } from 'preact/hooks';
import { backtest, baselZone, parsePnlCsv, validateInput, type CsvParseResult, type Zone } from '../../lib/backtest';
import { fmt, fmtP, fmtPct } from '../../lib/format';
import MetricCard, { type Tone } from '../ui/MetricCard';
import PnlChart from './PnlChart';

interface Props {
  uid?: string;
}

const ZONE_LABEL: Record<Zone, string> = { green: 'Green zone', yellow: 'Yellow zone', red: 'Red zone' };

/** Deterministic sample: 250 days, GARCH-ish vol, VaR from a lagged vol estimate. */
function sampleCsv(): string {
  let s = 20240101;
  const u = () => ((s = (s * 48271) % 2147483647) / 2147483647);
  const gauss = () => Math.sqrt(-2 * Math.log(u() + 1e-12)) * Math.cos(2 * Math.PI * u());
  const lines = ['date,pnl,var'];
  let sig = 1;
  let est = 1;
  const d = new Date(Date.UTC(2024, 0, 2));
  for (let i = 0; i < 250; ) {
    const wd = d.getUTCDay();
    if (wd !== 0 && wd !== 6) {
      const shock = gauss() * (u() < 0.04 ? 1.9 : 1);
      const pnl = shock * sig * 100;
      const varv = 2.326 * est * 100;
      lines.push(`${d.toISOString().slice(0, 10)},${pnl.toFixed(1)},${varv.toFixed(1)}`);
      sig = Math.sqrt(0.05 + 0.08 * shock * shock + 0.87 * sig * sig);
      est = 0.94 * est + 0.06 * sig;
      i++;
    }
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return lines.join('\n');
}

export default function BacktestTool({ uid = 'bt' }: Props) {
  const [T, setT] = useState('250');
  const [conf, setConf] = useState('99');
  const [x, setX] = useState('0');
  const [csv, setCsv] = useState('');
  const [parsed, setParsed] = useState<CsvParseResult | null>(null);

  const input = { T: Number(T), x: Number(x), confidence: Number(conf) / 100 };
  const errors = T.trim() === '' || x.trim() === '' || conf.trim() === '' ? ['Fill in all three inputs.'] : validateInput(input);
  const res = useMemo(() => (errors.length ? null : backtest(input)), [T, x, conf, errors.length]);

  function runCsv(text: string) {
    setCsv(text);
    if (!text.trim()) {
      setParsed(null);
      return;
    }
    const r = parsePnlCsv(text);
    setParsed(r);
    if (r.rows.length > 0) {
      setT(String(r.rows.length));
      setX(String(r.exceptions));
    }
  }

  async function onFile(e: Event) {
    const f = (e.target as HTMLInputElement).files?.[0];
    if (!f) return;
    if (f.size > 2_000_000) {
      setParsed({ rows: [], exceptions: 0, warnings: ['File is larger than 2 MB.'], flippedSign: false });
      return;
    }
    runCsv(await f.text());
  }

  const step = (setter: (v: string) => void, v: string, d: number, min = 0) => {
    const n = Math.max(min, (Number(v) || 0) + d);
    setter(String(n));
  };

  const verdictTone: Tone = !res ? 'neutral' : res.verdict === 'consistent' ? 'green' : res.verdict === 'too-many' ? 'red' : 'amber';

  return (
    <div class="not-prose font-sans text-ink" data-tool="backtest">
      <div class="grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        {/* inputs */}
        <fieldset class="min-w-0">
          <legend class="label-caps mb-3">Inputs</legend>
          <div class="space-y-4">
            <div>
              <label for={`${uid}-T`} class="field-label">
                Observations T (trading days)
              </label>
              <input
                id={`${uid}-T`}
                class="field num"
                type="number"
                inputMode="numeric"
                min={1}
                max={100000}
                step={1}
                value={T}
                onInput={(e) => setT((e.target as HTMLInputElement).value)}
              />
            </div>
            <div>
              <label for={`${uid}-conf`} class="field-label">
                VaR confidence level (%)
              </label>
              <input
                id={`${uid}-conf`}
                class="field num"
                type="number"
                inputMode="decimal"
                min={50}
                max={99.99}
                step={0.1}
                list={`${uid}-conf-list`}
                value={conf}
                onInput={(e) => setConf((e.target as HTMLInputElement).value)}
              />
              <datalist id={`${uid}-conf-list`}>
                <option value="99" />
                <option value="97.5" />
                <option value="95" />
              </datalist>
            </div>
            <div>
              <label for={`${uid}-x`} class="field-label">
                Exceptions x (days where loss &gt; VaR)
              </label>
              <div class="flex gap-2">
                <button
                  type="button"
                  class="btn btn-ghost !border-rule-strong !min-w-11 justify-center !px-0 num"
                  aria-label="One fewer exception"
                  onClick={() => step(setX, x, -1)}
                >
                  −
                </button>
                <input
                  id={`${uid}-x`}
                  class="field num text-center"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1}
                  value={x}
                  onInput={(e) => setX((e.target as HTMLInputElement).value)}
                />
                <button
                  type="button"
                  class="btn btn-ghost !border-rule-strong !min-w-11 justify-center !px-0 num"
                  aria-label="One more exception"
                  onClick={() => step(setX, x, 1)}
                >
                  +
                </button>
              </div>
            </div>
            {errors.length > 0 && (
              <ul class="space-y-0.5 text-[0.85rem] text-risk-red" role="alert">
                {errors.map((e) => (
                  <li>{e}</li>
                ))}
              </ul>
            )}
          </div>

          <details class="mt-6 border-t border-rule pt-4" open={!!parsed}>
            <summary class="cursor-pointer text-[0.92rem] font-medium">Count exceptions from P&amp;L and VaR data</summary>
            <div class="mt-3 space-y-3 text-[0.88rem]">
              <p class="text-ink-2">
                Columns: <code class="num">pnl,var</code> or <code class="num">date,pnl,var</code>. VaR as a positive loss
                amount. An exception is a day where loss &gt; VaR. Data stays in your browser.
              </p>
              <label for={`${uid}-csv`} class="field-label">
                Paste CSV
              </label>
              <textarea
                id={`${uid}-csv`}
                class="field num !min-h-28 text-[0.8rem]"
                rows={5}
                spellcheck={false}
                placeholder={'date,pnl,var\n2024-01-02,-12.4,25.1\n…'}
                value={csv}
                onInput={(e) => runCsv((e.target as HTMLTextAreaElement).value)}
              />
              <div class="flex flex-wrap items-center gap-2">
                <label class="btn btn-ghost !border-rule-strong !min-h-9 !px-3 !py-1 !text-[0.85rem] focus-within:outline-2 focus-within:outline-[var(--focus)]">
                  Upload file
                  <input type="file" accept=".csv,.txt,text/csv" class="sr-only" onChange={onFile} />
                </label>
                <button
                  type="button"
                  class="btn btn-ghost !border-rule-strong !min-h-9 !px-3 !py-1 !text-[0.85rem]"
                  onClick={() => runCsv(sampleCsv())}
                >
                  Load sample data
                </button>
                {parsed && (
                  <button
                    type="button"
                    class="btn btn-ghost !min-h-9 !border-transparent !px-3 !py-1 !text-[0.85rem] text-muted"
                    onClick={() => runCsv('')}
                  >
                    Clear
                  </button>
                )}
              </div>
              {parsed && (
                <p class="text-[0.85rem] text-ink-2" role="status">
                  Read <span class="num">{parsed.rows.length}</span> rows,{' '}
                  <span class="num">{parsed.exceptions}</span> exceptions.
                  {parsed.flippedSign && ' VaR was negative throughout and has been treated as a loss amount.'}
                </p>
              )}
              {parsed?.warnings.length ? (
                <ul class="text-[0.8rem] text-risk-amber">
                  {parsed.warnings.slice(0, 5).map((w) => (
                    <li>{w}</li>
                  ))}
                  {parsed.warnings.length > 5 && <li>…and {parsed.warnings.length - 5} more.</li>}
                </ul>
              ) : null}
            </div>
          </details>
        </fieldset>

        {/* outputs */}
        <section class="min-w-0" aria-labelledby={`${uid}-out`}>
          <h3 id={`${uid}-out`} class="label-caps mb-3 !font-sans">
            Results
          </h3>
          {res && (
            <>
              <div class="sr-only" aria-live="polite">
                {res.basel ? `${ZONE_LABEL[res.basel.zone]}, plus factor ${res.basel.plusFactor.toFixed(2)}. ` : ''}
                Kupiec p-value {fmtP(res.kupiec.pValue)}. {res.message}
              </div>

              {res.basel ? (
                <div class="mb-6">
                  <div class="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p class="label-caps !text-[0.66rem]">Basel traffic light · T = 250 · 99%</p>
                      <p
                        class={`mt-1 font-serif text-3xl ${
                          res.basel.zone === 'green'
                            ? 'text-risk-green'
                            : res.basel.zone === 'yellow'
                              ? 'text-risk-amber'
                              : 'text-risk-red'
                        }`}
                      >
                        {ZONE_LABEL[res.basel.zone]}
                      </p>
                    </div>
                    <div class="text-right">
                      <p class="label-caps !text-[0.66rem]">Plus factor</p>
                      <p class="num text-3xl">+{res.basel.plusFactor.toFixed(2)}</p>
                    </div>
                  </div>
                  <ZoneStrip x={res.x} />
                </div>
              ) : (
                <div class="mb-6 border-l-2 border-rule-strong bg-paper-2 px-4 py-3 text-[0.88rem] text-ink-2">
                  <p class="font-medium text-ink">Basel zone not shown</p>
                  <p class="mt-1">
                    The traffic-light thresholds and plus factors are calibrated for exactly 250 observations of 99% VaR.
                    For T = <span class="num">{res.T}</span> at <span class="num">{fmt(res.confidence * 100, 2).replace(/\.?0+$/, '')}%</span>{' '}
                    only the statistical tests below apply.
                  </p>
                </div>
              )}

              <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <MetricCard label="Exceptions" value={String(res.x)} note={<>expected {fmt(res.expected, 2)}</>} />
                <MetricCard label="Kupiec LR" value={fmt(res.kupiec.lr, 3)} note="χ²(1) under H₀" />
                <MetricCard
                  label="p-value"
                  value={fmtP(res.kupiec.pValue)}
                  tone={res.kupiec.pValue < 0.05 ? (res.verdict === 'too-many' ? 'red' : 'amber') : 'neutral'}
                  note={res.kupiec.pValue < 0.05 ? 'reject at 5%' : 'do not reject at 5%'}
                />
                <MetricCard label="P(X ≤ x)" value={fmtPct(res.cdf, 2)} note="binomial, under H₀" />
              </div>

              <div
                class={`mt-5 border-l-2 px-4 py-3 text-[0.93rem] ${
                  verdictTone === 'green'
                    ? 'border-risk-green bg-risk-green-soft/50'
                    : verdictTone === 'red'
                      ? 'border-risk-red bg-risk-red-soft/50'
                      : 'border-risk-amber bg-risk-amber-soft/50'
                }`}
              >
                <p class="label-caps !text-[0.66rem]">
                  Two-sided reading ·{' '}
                  {res.verdict === 'consistent' ? 'consistent' : res.verdict === 'too-many' ? 'too many' : 'too few'}
                </p>
                <p class="mt-1">{res.message}</p>
              </div>
            </>
          )}

          {parsed && parsed.rows.length > 1 && (
            <div class="mt-8">
              <PnlChart rows={parsed.rows} />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function ZoneStrip({ x }: { x: number }) {
  const cells = Array.from({ length: 13 }, (_, i) => i);
  return (
    <div class="mt-4" aria-hidden="true">
      <div class="grid grid-cols-[repeat(13,minmax(0,1fr))] gap-px">
        {cells.map((i) => {
          const z = baselZone(i).zone;
          const on = i === Math.min(x, 12);
          const bg = z === 'green' ? 'bg-risk-green' : z === 'yellow' ? 'bg-risk-amber' : 'bg-risk-red';
          return (
            <div class="flex flex-col items-center">
              <div class={`h-2.5 w-full ${bg} ${on ? 'opacity-100' : 'opacity-25'}`} />
              <span class={`num mt-1 text-[0.68rem] ${on ? 'font-medium text-ink' : 'text-muted'}`}>
                {i === 12 ? '12+' : i}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
