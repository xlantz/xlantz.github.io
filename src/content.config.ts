import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const schema = z.object({
  title: z.string(),
  date: z.coerce.date(),
  shelf: z.enum(['scams', 'persuasion', 'money-belief', 'language', 'finance', 'tech']),
  summary: z.string(),
  youtubeId: z.string().optional(),
  sources: z.array(z.object({ label: z.string(), url: z.string().url() })).optional(),
  // Optional: posts sharing a series name list together in part order.
  series: z.string().optional(),
  part: z.number().optional(),
  startHere: z.boolean().default(false),
  draft: z.boolean().default(false),
});

// Files starting with "_" (like _TEMPLATE.md) are never loaded.
const posts = defineCollection({ loader: glob({ pattern: '**/[^_]*.md', base: './src/content/posts' }), schema });
// Test-only posts, used when SITE_FIXTURES=1.
const fixturePosts = defineCollection({ loader: glob({ pattern: '**/[^_]*.md', base: './tests/fixtures/posts' }), schema });

// Free course lessons only. This repo is public, so paid lessons never go here
// (src/lib/course.ts stops the build if one does).
const course = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/course' }),
  schema: z.object({
    lesson: z.string(), // matches an id in src/data/course.ts, like "1.1"
    title: z.string(),
    summary: z.string(),
    sources: z.array(z.object({ label: z.string(), url: z.string().url() })).optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts, fixturePosts, course };
