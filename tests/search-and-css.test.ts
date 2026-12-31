import fs from 'node:fs';
import path from 'node:path';
import { createLatestToken, normalizeSearchUrl } from '@/lib/search-utils';
import { describe, expect, it } from 'vitest';

describe('search utilities', () => {
  it('strips trailing slashes and /index.html while preserving root /', () => {
    expect(normalizeSearchUrl('/')).toBe('/');
    expect(normalizeSearchUrl('/index.html')).toBe('/');
    expect(normalizeSearchUrl('/writing/aws-lambda-response-streaming/')).toBe(
      '/writing/aws-lambda-response-streaming',
    );
    expect(normalizeSearchUrl('/resume/index.html')).toBe('/resume');
  });

  it('invalidates stale in-flight search tokens when a newer search or clear occurs', () => {
    const tracker = createLatestToken();
    const first = tracker.next();
    expect(tracker.isCurrent(first)).toBe(true);

    const second = tracker.next();
    expect(tracker.isCurrent(first)).toBe(false);
    expect(tracker.isCurrent(second)).toBe(true);

    tracker.invalidate();
    expect(tracker.isCurrent(second)).toBe(false);
  });
});

describe('global.css cascade and print regression guards', () => {
  const css = fs.readFileSync(path.resolve(process.cwd(), 'src/styles/global.css'), 'utf8');

  it('places base anchor color styling inside @layer base so Tailwind utilities win', () => {
    expect(css).toMatch(/@layer base\s*\{[\s\S]*?a\s*\{[\s\S]*?color:\s*var\(--accent\)/);
  });

  it('scopes print break-inside: avoid to .print-keep instead of bare article/section', () => {
    const printBlock = css.slice(css.indexOf('@media print'));
    expect(printBlock).not.toMatch(/^\s*(?:article|section)\s*,?\s*$/m);
    expect(printBlock).toMatch(/\.print-keep\s*\{[\s\S]*?break-inside:\s*avoid/);
  });
});
