import { getCollection, type CollectionEntry } from 'astro:content';
import { isLive, showScheduled } from './schedule';

export type Insight = CollectionEntry<'insights'>;

export const isPublished = (e: Insight) => e.data.status === 'published';

/** True for an article whose date has not been reached yet (only ever visible in dev). */
export const isScheduled = (e: Insight) => !isLive(e.data.date);

/**
 * All non-draft insights whose date has been reached: published newest first, then
 * coming-soon pieces by date. Future-dated articles are excluded from production
 * builds (and therefore from every page, tag page, RSS item and sitemap entry);
 * in dev they are included so they can be reviewed.
 */
export async function getInsights(): Promise<Insight[]> {
  const includeScheduled = showScheduled({
    DEV: import.meta.env.DEV,
    HIDE_SCHEDULED: import.meta.env.HIDE_SCHEDULED ?? process.env.HIDE_SCHEDULED,
  });
  const all = await getCollection(
    'insights',
    ({ data }) => !data.draft && (includeScheduled || isLive(data.date)),
  );
  const byDate = (a: Insight, b: Insight) => b.data.date.valueOf() - a.data.date.valueOf();
  return [...all.filter(isPublished).sort(byDate), ...all.filter((e) => !isPublished(e)).sort((a, b) => -byDate(a, b))];
}

/** ~230 wpm, ignoring MDX imports, JSX tags and maths. */
export function readingTime(body: string | undefined): number {
  if (!body) return 1;
  const text = body
    .replace(/^import .*$/gm, '')
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*_|`>-]/g, ' ');
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 230));
}

export const fmtDate = (d: Date) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export const isoDate = (d: Date) => d.toISOString().slice(0, 10);

/** Related: share the most tags, then most recent. */
export function related(current: Insight, all: Insight[], n = 3): Insight[] {
  const tags = new Set(current.data.tags);
  return all
    .filter((e) => e.id !== current.id)
    .map((e) => ({ e, score: e.data.tags.filter((t) => tags.has(t)).length }))
    .sort((a, b) => b.score - a.score || b.e.data.date.valueOf() - a.e.data.date.valueOf())
    .slice(0, n)
    .map((x) => x.e);
}

/** Number of live articles per tag (tags with no articles are absent). */
export function tagCounts(entries: Insight[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const e of entries) for (const t of e.data.tags) m.set(t, (m.get(t) ?? 0) + 1);
  return m;
}
