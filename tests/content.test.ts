import { writingSchema } from '@/lib/writing-schema';
import { filterPublishedWriting, getFeaturedWriting, getWritingHref } from '@/lib/writing-utils';
import { describe, expect, it } from 'vitest';

describe('writingSchema', () => {
  it('accepts a valid external publication and defaults comments to false', () => {
    const parsed = writingSchema.parse({
      kind: 'external',
      title: 'How Samsung achieved real-time pricing with AWS Lambda Response Streaming',
      description:
        'Stateless bulk pricing aggregation using CloudFront and Lambda Response Streaming.',
      publishedAt: '2026-06-01',
      tags: ['aws', 'lambda', 'distributed-systems'],
      externalUrl:
        'https://aws.amazon.com/blogs/architecture/how-samsung-achieved-real-time-pricing-with-aws-lambda-response-streaming/',
      publisher: 'AWS Architecture Blog',
      featured: true,
    });
    expect(parsed.comments).toBe(false);
    expect(parsed.draft).toBe(false);
    expect(parsed.publishedAt).toBeInstanceOf(Date);
  });

  it('rejects external entries missing externalUrl or publisher', () => {
    expect(() =>
      writingSchema.parse({
        kind: 'external',
        title: 'Missing URL',
        description: 'Invalid',
        publishedAt: '2026-06-01',
        tags: ['aws'],
      }),
    ).toThrow();
  });

  it('rejects uppercase or spaced tags', () => {
    expect(() =>
      writingSchema.parse({
        kind: 'native',
        title: 'Bad Tags',
        description: 'Invalid tags',
        publishedAt: '2026-06-01',
        tags: ['AWS Lambda'],
      }),
    ).toThrow();
  });

  it('defaults comments to true on native entries and allows frontmatter override', () => {
    const defaultNative = writingSchema.parse({
      kind: 'native',
      title: 'Native Essay',
      description: 'Essay summary',
      publishedAt: '2026-07-01',
      tags: ['architecture'],
    });
    expect(defaultNative.comments).toBe(true);

    const mutedNative = writingSchema.parse({
      kind: 'native',
      title: 'Muted Essay',
      description: 'No comments',
      publishedAt: '2026-07-02',
      tags: ['architecture'],
      comments: false,
    });
    expect(mutedNative.comments).toBe(false);
  });
});

describe('writing query helpers', () => {
  const draftPost = {
    id: 'draft-post',
    data: writingSchema.parse({
      kind: 'native',
      title: 'Draft',
      description: 'WIP',
      publishedAt: '2026-08-01',
      tags: ['notes'],
      draft: true,
    }),
  };
  const olderPost = {
    id: 'aws-lambda-response-streaming',
    data: writingSchema.parse({
      kind: 'external',
      title: 'Samsung Real-Time Pricing',
      description: 'AWS post',
      publishedAt: '2026-06-01',
      tags: ['aws', 'lambda'],
      externalUrl:
        'https://aws.amazon.com/blogs/architecture/how-samsung-achieved-real-time-pricing-with-aws-lambda-response-streaming/',
      publisher: 'AWS Architecture Blog',
      featured: true,
    }),
  };
  const newerPost = {
    id: 'newer-note',
    data: writingSchema.parse({
      kind: 'native',
      title: 'Newer Note',
      description: 'Published note',
      publishedAt: '2026-07-15',
      tags: ['notes'],
    }),
  };

  it('excludes draft entries in production, keeps them in dev, and sorts newest-first', () => {
    expect(
      filterPublishedWriting([olderPost, draftPost, newerPost], true).map((e) => e.id),
    ).toEqual(['newer-note', 'aws-lambda-response-streaming']);
    expect(
      filterPublishedWriting([olderPost, draftPost, newerPost], false).map((e) => e.id),
    ).toEqual(['draft-post', 'newer-note', 'aws-lambda-response-streaming']);
  });

  it('returns featured writing and slash-less /writing/<id> hrefs', () => {
    expect(getFeaturedWriting([olderPost, newerPost]).map((e) => e.id)).toEqual([
      'aws-lambda-response-streaming',
    ]);
    expect(getWritingHref(olderPost)).toBe('/writing/aws-lambda-response-streaming');
  });
});
