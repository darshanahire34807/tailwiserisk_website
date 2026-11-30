/**
 * Scheduled publishing. An article is live once its frontmatter date has been
 * reached (dates are calendar days, read as 00:00 UTC). Production builds exclude
 * articles dated in the future from every output: index, tag pages, RSS, sitemap
 * and the article page itself. A daily rebuild (GitHub Actions cron → Cloudflare
 * Pages deploy hook, 03:00 UTC) publishes them on the day.
 */

/** True when `date` is on or before `now`. */
export function isLive(date: Date, now: Date = new Date()): boolean {
  return date.valueOf() <= now.valueOf();
}

/**
 * Whether scheduled (future-dated) articles are visible. Off in production builds;
 * on in `astro dev` so they can be reviewed before their date, unless
 * HIDE_SCHEDULED=1 is set to preview exactly what production will show.
 */
export function showScheduled(env: { DEV?: boolean; HIDE_SCHEDULED?: string } = {}): boolean {
  return Boolean(env.DEV) && env.HIDE_SCHEDULED !== '1';
}
