import { SITE_CONFIG } from '@/config/site';
import { getPublishedWriting, getWritingHref } from '@/lib/content';
import rss from '@astrojs/rss';
import type { APIContext } from 'astro';

export async function GET(context: APIContext) {
  const entries = await getPublishedWriting();
  const site = context.site ?? new URL('https://sathishsoundharajan.com');

  return rss({
    title: SITE_CONFIG.title,
    description: SITE_CONFIG.description,
    site,
    trailingSlash: false,
    items: entries.map((entry) => ({
      title: entry.data.title,
      description: entry.data.description,
      pubDate: entry.data.publishedAt,
      link: entry.data.kind === 'external' ? entry.data.externalUrl : getWritingHref(entry),
    })),
  });
}
