import { useMemo, useState } from 'preact/hooks';
import {
  PRESETS,
  SCENARIOS,
  computeScenarios,
  constantCorrelation,
  scenarioRho,
  validateCorrelation,
  type Scenario,
} from '../../lib/frtb';
import { fmt, parseNum } from '../../lib/format';

interface Props {
  compact?: boolean;
  /** id prefix so several instances can coexist on a page */
  uid?: string;
  initialPreset?: keyof typeof PRESETS;
}

const MIN_N = 2;
const MAX_N = 6;
const NAMES: Record<Scenario, string> = { low: 'Low', medium: 'Medium', high: 'High' };
const RULE: Record<Scenario, string> = {
  low: 'max(2ρ − 1, 0.75ρ)',
  medium: 'ρ',
  high: 'min(1.25ρ, 1)',
};

function initialMatrix(n: number, rho: number): string[][] {
  return constantCorrelation(n, rho).map((r) => r.map((v) => v.toFixed(2)));
}

export default function FrtbCalculator({ compact = false, uid = 'frtb', initialPreset = 'hedged' }: Props) {
  const p0 = PRESETS[initialPreset];
  const [ws, setWs] = useState<string[]>(p0.ws.map(String));
  const [rho, setRho] = useState<number>(p0.rho);
  const [useMatrix, setUseMatrix] = useState(false);
  const [matrix, setMatrix] = useState<string[][]>(initialMatrix(p0.ws.length, p0.rho));
  const [active, setActive] = useState<keyof typeof PRESETS | null>(initialPreset);

  const n = ws.length;
  const parsedWs = ws.map(parseNum);
  const wsErrors = parsedWs.map((v) => !Number.isFinite(v));

  const corr = useMemo<number[][] | null>(() => {
    if (!useMatrix) return constantCorrelation(n, rho);
    const m = matrix.map((r, i) => r.map((v, j) => (i === j ? 1 : parseNum(v))));
    return m;
  }, [useMatrix, matrix, rho, n]);

  const matrixCheck = useMatrix && corr ? validateCorrelation(corr) : { ok: true, errors: [] as string[] };
  const valid = !wsErrors.some(Boolean) && matrixCheck.ok && corr !== null;
  const result = valid ? computeScenarios(parsedWs, corr!) : null;
  const maxK = result ? Math.max(...SCENARIOS.map((s) => result.scenarios[s].K), 1e-9) : 1;

  function applyPreset(key: keyof typeof PRESETS) {
    const p = PRESETS[key];
    setWs(p.ws.map(String));
    setRho(p.rho);
    setMatrix(initialMatrix(p.ws.length, p.rho));
    setUseMatrix(false);
    setActive(key);
  }

  function setWsAt(i: number, v: string) {
    const next = ws.slice();
    next[i] = v;
    setWs(next);
    setActive(null);
  }

  function flipSign(i: number) {
    const v = parseNum(ws[i]);
    if (Number.isFinite(v)) setWsAt(i, String(-v));
  }

  function resize(newN: number) {
    if (newN < MIN_N || newN > MAX_N) return;
    const next = ws.slice(0, newN);
    while (next.length < newN) next.push('0');
    setWs(next);
    const m = Array.from({ length: newN }, (_, i) =>
      Array.from({ length: newN }, (_, j) =>
        i === j ? '1.00' : (matrix[i]?.[j] ?? rho.toFixed(2)),
      ),
    );
    setMatrix(m);
    setActive(null);
  }

  function setCell(i: number, j: number, v: string) {
    const m = matrix.map((r) => r.slice());
    m[i][j] = v;
    m[j][i] = v; // keep symmetric
    setMatrix(m);
    setActive(null);
  }

  const summary = result
    ? `${NAMES[result.binding]} correlation scenario binds with K = ${fmt(result.scenarios[result.binding].K)}. ` +
      `Low ${fmt(result.scenarios.low.K)}, medium ${fmt(result.scenarios.medium.K)}, high ${fmt(result.scenarios.high.K)}.` +
      (result.ratioToMedium !== null ? ` Binding is ${fmt(result.ratioToMedium, 2)} times medium.` : '')
    : 'Enter valid inputs to see results.';

  return (
    <div class="not-prose font-sans text-ink" data-tool="frtb">
      <div class={`grid gap-6 ${compact ? 'lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]' : 'lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]'}`}>
        {/* ---------------- inputs ---------------- */}
        <fieldset class="min-w-0">
          <legend class="label-caps mb-3">Inputs</legend>

          <div class="mb-4 flex flex-wrap gap-2" role="group" aria-label="Presets">
            {(Object.keys(PRESETS) as (keyof typeof PRESETS)[]).map((k) => (
              <button
                type="button"
                class={`btn !min-h-9 !px-3 !py-1.5 !text-[0.85rem] ${active === k ? 'btn-primary' : 'btn-ghost !border-rule-strong'}`}
                aria-pressed={active === k}
                onClick={() => applyPreset(k)}
              >
                {PRESETS[k].label}
                <span class="num text-[0.75rem] opacity-75">({PRESETS[k].ws.map((v) => fmt(v, 0)).join(', ')})</span>
              </button>
            ))}
          </div>

          <div class="space-y-2">
            {ws.map((v, i) => (
              <div class="flex items-end gap-2" key={i}>
                <div class="flex-1">
                  <label for={`${uid}-ws-${i}`} class="field-label">
                    Weighted sensitivity WS<sub>{i + 1}</sub>
                  </label>
                  <input
                    id={`${uid}-ws-${i}`}
                    class={`field num ${wsErrors[i] ? '!border-risk-red' : ''}`}
                    type="text"
                    inputMode="text"
                    autoComplete="off"
                    spellcheck={false}
                    value={v}
                    aria-invalid={wsErrors[i]}
                    aria-describedby={wsErrors[i] ? `${uid}-ws-${i}-err` : undefined}
                    onInput={(e) => setWsAt(i, (e.target as HTMLInputElement).value)}
                  />
                  {wsErrors[i] && (
                    <p id={`${uid}-ws-${i}-err`} class="mt-1 text-[0.8rem] text-risk-red">
                      Enter a number, e.g. −90.
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  class="btn btn-ghost !border-rule-strong !min-w-11 justify-center !px-0 num"
                  aria-label={`Flip sign of WS${i + 1}`}
                  onClick={() => flipSign(i)}
                >
                  ±
                </button>
              </div>
            ))}
          </div>

          <div class="mt-3 flex items-center gap-2">
            <button
              type="button"
              class="btn btn-ghost !border-rule-strong !min-h-9 !px-3 !py-1 !text-[0.85rem]"
              onClick={() => resize(n + 1)}
              disabled={n >= MAX_N}
            >
              Add sensitivity
            </button>
            <button
              type="button"
              class="btn btn-ghost !border-rule-strong !min-h-9 !px-3 !py-1 !text-[0.85rem]"
              onClick={() => resize(n - 1)}
              disabled={n <= MIN_N}
            >
              Remove
            </button>
            <span class="num ml-auto text-[0.8rem] text-muted">
              {n} of {MAX_N}
            </span>
          </div>

          <div class={`mt-5 ${useMatrix ? 'opacity-50' : ''}`}>
            <div class="flex items-baseline justify-between">
              <label for={`${uid}-rho`} class="field-label">
                Base correlation ρ (medium)
              </label>
              <output for={`${uid}-rho`} class="num text-lg">
                {rho.toFixed(2)}
              </output>
            </div>
            <input
              id={`${uid}-rho`}
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={rho}
              disabled={useMatrix}
              class="tool-range w-full"
              aria-valuetext={`ρ = ${rho.toFixed(2)}`}
              onInput={(e) => {
                const r = Number((e.target as HTMLInputElement).value);
                setRho(r);
                setMatrix(initialMatrix(n, r));
                setActive(null);
              }}
            />
            <div class="num flex justify-between text-[0.72rem] text-muted" aria-hidden="true">
              <span>0.00</span>
              <span>0.50</span>
              <span>1.00</span>
            </div>
          </div>

          {!compact && (
            <div class="mt-5 border-t border-rule pt-4">
              <label class="flex cursor-pointer items-center gap-2 text-[0.92rem]">
                <input
                  type="checkbox"
                  class="h-4 w-4 accent-[var(--accent)]"
                  checked={useMatrix}
                  onChange={(e) => {
                    const on = (e.target as HTMLInputElement).checked;
                    if (on) setMatrix(initialMatrix(n, rho));
                    setUseMatrix(on);
                    setActive(null);
                  }}
                />
                Advanced: enter a full correlation matrix
              </label>
              {useMatrix && (
                <div class="mt-3 overflow-x-auto">
                  <table class="num text-[0.85rem]">
                    <caption class="sr-only">
                      Medium-scenario correlation matrix. Editing a cell updates its mirror.
                    </caption>
                    <thead>
                      <tr>
                        <td />
                        {ws.map((_, j) => (
                          <th scope="col" class="px-1 pb-1 text-center font-normal text-muted">
                            {j + 1}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {matrix.map((row, i) => (
                        <tr>
                          <th scope="row" class="pr-2 text-right font-normal text-muted">
                            {i + 1}
                          </th>
                          {row.map((v, j) => (
                            <td class="p-0.5">
                              {i === j ? (
                                <span class="block w-16 py-2 text-center text-muted">1.00</span>
                              ) : (
                                <input
                                  class={`field num !min-h-9 w-16 !px-1.5 !py-1 text-center !text-[0.85rem] ${
                                    Number.isFinite(parseNum(v)) && Math.abs(parseNum(v)) <= 1 ? '' : '!border-risk-red'
                                  }`}
                                  aria-label={`Correlation between ${i + 1} and ${j + 1}`}
                                  value={v}
                                  readOnly={j < i}
                                  tabIndex={j < i ? -1 : 0}
                                  onInput={(e) => setCell(i, j, (e.target as HTMLInputElement).value)}
                                />
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p class="mt-2 text-[0.8rem] text-muted">Edit the upper triangle; the lower mirrors it.</p>
                  {!matrixCheck.ok && (
                    <ul class="mt-2 space-y-0.5 text-[0.8rem] text-risk-red" role="alert">
                      {matrixCheck.errors.slice(0, 4).map((e) => (
                        <li>{e}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          )}
        </fieldset>

        {/* ---------------- outputs ---------------- */}
        <section class="min-w-0" aria-labelledby={`${uid}-out`}>
          <h3 id={`${uid}-out`} class="label-caps mb-3 !font-sans">
            Bucket capital K<sub>b</sub> by scenario
          </h3>
          <div class="sr-only" aria-live="polite">
            {summary}
          </div>
          {result ? (
            <div class="divide-y divide-rule border-y border-rule">
              {(['high', 'medium', 'low'] as Scenario[]).map((s) => {
                const r = result.scenarios[s];
                const binding = result.binding === s;
                const pct = (r.K / maxK) * 100;
                const effRho = useMatrix ? null : scenarioRho(rho, s);
                return (
                  <div class={`grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 px-2 py-3 sm:grid-cols-[6.5rem_1fr_6.5rem] ${binding ? 'bg-accent-soft/60' : ''}`}>
                    <div class="order-1">
                      <div class={`text-[0.92rem] font-semibold ${binding ? 'text-accent' : ''}`}>{NAMES[s]}</div>
                      <div class="num text-[0.72rem] leading-tight text-muted">
                        {effRho !== null ? `ρ = ${effRho.toFixed(4).replace(/0{1,2}$/, '')}` : RULE[s]}
                      </div>
                    </div>
                    <div class="relative order-3 col-span-2 h-5 sm:order-2 sm:col-span-1 sm:h-6" aria-hidden="true">
                      <div class="absolute inset-y-0 left-0 w-full border-l border-rule-strong" />
                      <div
                        class={`absolute inset-y-1 left-0 ${binding ? 'bg-accent' : 'bg-ink/25'} transition-[width] duration-300`}
                        style={{ width: `${Math.max(pct, 0.5)}%` }}
                      />
                    </div>
                    <div class="order-2 text-right sm:order-3">
                      <span class={`num text-xl font-medium ${binding ? 'text-accent' : ''}`}>{fmt(r.K)}</span>
                      {binding && (
                        <span class="label-caps block !text-[0.62rem] !text-accent">
                          Binding
                        </span>
                      )}
                      {r.floored && <span class="block text-[0.7rem] text-muted">floored at 0</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p class="border border-risk-red p-3 text-sm text-risk-red" role="alert">
              Fix the highlighted inputs to see results.
            </p>
          )}

          {result && (
            <dl class="mt-4 grid grid-cols-2 gap-3">
              <div class="border-t-2 border-accent pt-2">
                <dt class="label-caps !text-[0.66rem]">Binding scenario</dt>
                <dd class="mt-0.5 text-lg font-semibold">{NAMES[result.binding]}</dd>
              </div>
              <div class="border-t-2 border-rule pt-2">
                <dt class="label-caps !text-[0.66rem]">Binding ÷ medium</dt>
                <dd class="num mt-0.5 text-lg">
                  {result.ratioToMedium === null ? '—' : `${fmt(result.ratioToMedium, 2)}×`}
                </dd>
              </div>
            </dl>
          )}
          {result && result.binding !== 'high' && result.ratioToMedium !== null && result.ratioToMedium > 1.0001 && (
            <p class="mt-3 text-[0.88rem] text-ink-2">
              Offsetting positions: lowering the correlation weakens the hedge, so the{' '}
              <strong class="font-semibold">{NAMES[result.binding].toLowerCase()}</strong> scenario sets capital.
            </p>
          )}
          <p class="mt-4 border-l-2 border-rule-strong pl-3 text-[0.8rem] leading-snug text-muted">
            Single bucket only. Cross-bucket aggregation (γ), the max across risk classes and curvature are out of scope
            for this tool.
          </p>
        </section>
      </div>
    </div>
  );
}
