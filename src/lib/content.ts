import { type CollectionEntry, getCollection } from 'astro:content';
import { filterPublishedWriting, getFeaturedWriting, getWritingHref } from '@/lib/writing-utils';

export { filterPublishedWriting, getFeaturedWriting, getWritingHref };

export async function getPublishedWriting(): Promise<CollectionEntry<'writing'>[]> {
  const entries = await getCollection('writing');
  return filterPublishedWriting(entries, import.meta.env.PROD);
}
