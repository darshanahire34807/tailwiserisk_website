import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getInsights, isPublished } from '../../lib/insights';
import { SITE } from '../../config';

export async function GET(context: APIContext) {
  const items = (await getInsights()).filter(isPublished);
  return rss({
    title: `${SITE.name} Insights`,
    description: SITE.description,
    site: context.site ?? SITE.url,
    items: items.map((e) => ({
      title: e.data.title,
      description: e.data.description,
      pubDate: e.data.date,
      link: `/insights/${e.id}/`,
      categories: e.data.tags,
    })),
    customData: '<language>en-gb</language>',
  });
}
