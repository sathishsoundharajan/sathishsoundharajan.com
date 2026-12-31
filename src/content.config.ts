import { defineCollection } from 'astro:content';
import { writingSchema } from '@/lib/writing-schema';
import { glob } from 'astro/loaders';

const writing = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/writing' }),
  schema: writingSchema,
});

export const collections = { writing };
