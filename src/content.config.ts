import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { TAGS } from './config';

const insights = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/insights' }),
  schema: z.object({
    title: z.string(),
    /** Used for meta description, cards and RSS. Keep to ~2 sentences. */
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.enum(TAGS)).min(1),
    /** 'coming-soon' renders the summary with a notify CTA instead of a body. */
    status: z.enum(['published', 'coming-soon']).default('published'),
    draft: z.boolean().default(false),
    /** Optional per-article OG image path in /public */
    ogImage: z.string().optional(),
  }),
});

export const collections = { insights };
