import { SITE_CONFIG } from '@/config/site';
import { RESUME_DATA } from '@/data/resume';
import { getPublishedWriting, getWritingHref } from '@/lib/content';
import type { APIContext } from 'astro';

export async function GET(context: APIContext) {
  const entries = await getPublishedWriting();
  const origin = (context.site ?? new URL('https://sathishsoundharajan.com')).origin;

  const writingLines = entries.map((entry) => {
    const localUrl = `${origin}${getWritingHref(entry)}`;
    if (entry.data.kind === 'external') {
      return `- [${entry.data.title}](${localUrl}) (Originally published on ${entry.data.publisher}: ${entry.data.externalUrl}): ${entry.data.description}`;
    }
    return `- [${entry.data.title}](${localUrl}): ${entry.data.description}`;
  });

  const body = [
    `# ${SITE_CONFIG.author}`,
    '',
    `> ${RESUME_DATA.headline}. ${RESUME_DATA.summary}`,
    '',
    '## Core Pages',
    '',
    `- [Home](${origin}): Positioning bio, featured publication, and compact experience timeline`,
    `- [Start Here](${origin}/start-here): Curated pathways across cloud architecture, experience, credentials, and contact`,
    `- [Writing](${origin}/writing): Technical essays, notes, and external publications`,
    `- [About](${origin}/about): Career narrative, engineering focus, and contact links`,
    `- [Resume](${origin}/resume): Structured experience, publications, skills, certifications, awards, and education`,
    '',
    '## Featured Publications & Writing',
    '',
    ...writingLines,
    '',
    '## Feeds & Profiles',
    '',
    `- [RSS Feed](${origin}/rss.xml)`,
    `- [Sitemap](${origin}/sitemap-index.xml)`,
    `- [GitHub](${SITE_CONFIG.social.github})`,
    `- [X](${SITE_CONFIG.social.x})`,
    `- [LinkedIn](${SITE_CONFIG.social.linkedin})`,
    '',
  ].join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}
