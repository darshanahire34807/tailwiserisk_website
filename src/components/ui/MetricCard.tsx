/** Rendered statically from Astro or inside Preact islands. */
import type { ComponentChildren } from 'preact';

export type Tone = 'neutral' | 'accent' | 'red' | 'green' | 'amber';

const toneClass: Record<Tone, string> = {
  neutral: 'border-rule',
  accent: 'border-accent',
  red: 'border-risk-red',
  green: 'border-risk-green',
  amber: 'border-risk-amber',
};
const valueClass: Record<Tone, string> = {
  neutral: 'text-ink',
  accent: 'text-accent',
  red: 'text-risk-red',
  green: 'text-risk-green',
  amber: 'text-risk-amber',
};

export interface MetricCardProps {
  label: string;
  value: string;
  unit?: string;
  tone?: Tone;
  note?: ComponentChildren;
  emphasis?: boolean;
}

export default function MetricCard({ label, value, unit, tone = 'neutral', note, emphasis = false }: MetricCardProps) {
  return (
    <div class={`border-t-2 ${toneClass[tone]} ${emphasis ? 'bg-paper-2' : ''} px-3 pt-2.5 pb-3`}>
      <div class="label-caps !text-[0.66rem]">{label}</div>
      <div class={`num mt-1 text-[1.6rem] leading-tight font-medium ${valueClass[tone]}`}>
        {value}
        {unit && <span class="ml-1 text-sm text-muted">{unit}</span>}
      </div>
      {note && <div class="mt-1 text-[0.8rem] leading-snug text-muted">{note}</div>}
    </div>
  );
}
