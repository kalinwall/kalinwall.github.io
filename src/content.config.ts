import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const capabilities = defineCollection({
  loader: glob({
    pattern: '*.md',
    base: './src/content/capabilities',
    generateId: ({ entry }) => entry.replace(/\.md$/, '').replace(/^\d+-/, ''),
  }),
  schema: z.object({
    title: z.string(),
    order: z.number().int().min(1).max(12),
    summary: z.string().max(160),
    proves: z.array(z.string()).min(1),
    metric: z.string().optional(),
    flow: z.array(z.string()).min(3),
  }),
});

export const collections = { capabilities };
