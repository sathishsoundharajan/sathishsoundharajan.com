import type { WritingData } from '@/lib/writing-schema';

export interface WritingLike {
  id: string;
  data: WritingData;
}

export function filterPublishedWriting<T extends WritingLike>(entries: T[], isProd: boolean): T[] {
  return entries
    .filter((entry) => (!isProd ? true : !entry.data.draft))
    .sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());
}

export function getFeaturedWriting<T extends WritingLike>(entries: T[]): T[] {
  return entries.filter((entry) => entry.data.featured);
}

export function getWritingHref(entry: { id: string }): string {
  return `/writing/${entry.id}`;
}
