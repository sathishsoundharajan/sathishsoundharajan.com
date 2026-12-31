import { z } from 'zod';

export const TAG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const baseFields = {
  title: z.string().min(1),
  description: z.string().min(1),
  publishedAt: z.coerce.date(),
  updatedAt: z.coerce.date().optional(),
  tags: z.array(z.string().regex(TAG_REGEX, 'Tags must be lowercase kebab-case')).default([]),
  draft: z.boolean().default(false),
  featured: z.boolean().default(false),
};

const nativeSchema = z.object({
  ...baseFields,
  kind: z.literal('native'),
  comments: z.boolean().default(true),
});

const externalSchema = z.object({
  ...baseFields,
  kind: z.literal('external'),
  externalUrl: z.string().url(),
  publisher: z.string().min(1),
  comments: z.boolean().default(false),
});

export const writingSchema = z.discriminatedUnion('kind', [nativeSchema, externalSchema]);

export type WritingData = z.infer<typeof writingSchema>;
