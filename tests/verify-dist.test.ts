import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { describe, expect, it } from 'vitest';
import {
  verifyDist,
  verifyInternalLinks,
  verifyNoDraftLeaks,
  verifyNoInlineScripts,
  verifyNoPii,
  verifyPagefind,
  verifyXmlAndLlms,
} from '../scripts/verify-dist.mjs';

function makeTmpDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'verify-dist-'));
}

describe('verify-dist helpers', () => {
  it('passes on a valid minimal fixture directory', () => {
    const dir = makeTmpDir();
    const contentDir = makeTmpDir();
    fs.writeFileSync(path.join(contentDir, 'pub.md'), '---\ndraft: false\n---\nHello');
    fs.mkdirSync(path.join(dir, 'pagefind'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'pagefind', 'pagefind.js'), 'export {};');
    fs.writeFileSync(
      path.join(dir, 'pagefind', 'pagefind-entry.json'),
      JSON.stringify({ languages: { en: { page_count: 3 } } }),
    );
    fs.writeFileSync(
      path.join(dir, 'index.html'),
      '<html><body><h1 id="top">Hi</h1><a href="#top">Top</a><a href="mailto:hi@example.com">Mail</a></body></html>',
    );
    fs.writeFileSync(
      path.join(dir, 'rss.xml'),
      '<?xml version="1.0"?><rss><channel><title>T</title></channel></rss>',
    );
    fs.writeFileSync(
      path.join(dir, 'sitemap-index.xml'),
      '<?xml version="1.0"?><sitemapindex></sitemapindex>',
    );
    fs.writeFileSync(path.join(dir, 'sitemap-0.xml'), '<?xml version="1.0"?><urlset></urlset>');
    fs.writeFileSync(path.join(dir, 'llms.txt'), '# Site\n');

    expect(verifyDist({ distDir: dir, contentDir })).toEqual([]);
  });

  it('flags broken internal hrefs and missing hash anchors', () => {
    const dir = makeTmpDir();
    fs.writeFileSync(
      path.join(dir, 'index.html'),
      '<html><body><a href="/missing">Bad</a><a href="#nope">Anchor</a></body></html>',
    );
    expect(verifyInternalLinks(dir).length).toBe(2);
  });

  it('flags leaked draft slugs in HTML and feeds without false positives on body prose', () => {
    const dir = makeTmpDir();
    const contentDir = makeTmpDir();
    fs.writeFileSync(path.join(contentDir, 'secret-note.md'), '---\ndraft: true\n---\nWIP');
    fs.writeFileSync(
      path.join(contentDir, 'pub-article.md'),
      '---\ndraft: false\n---\nExample `draft: true` in body',
    );
    fs.mkdirSync(path.join(dir, 'writing', 'secret-note'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'writing', 'secret-note', 'index.html'), '<p>WIP</p>');
    fs.writeFileSync(path.join(dir, 'rss.xml'), '<rss><link>/writing/secret-note</link></rss>');
    const errors = verifyNoDraftLeaks(dir, contentDir);
    expect(errors.length).toBeGreaterThanOrEqual(2);
  });

  it('flags visible phone/street PII in HTML and RSS while ignoring script/svg internals', () => {
    const dir = makeTmpDir();
    fs.writeFileSync(
      path.join(dir, 'resume.html'),
      '<html><body><script>const x = "408-555-0000";</script><p>Call 408-555-1234 at 742 Evergreen Terrace</p></body></html>',
    );
    fs.writeFileSync(
      path.join(dir, 'rss.xml'),
      '<rss><description>Call 408-555-9999</description></rss>',
    );
    expect(verifyNoPii(dir).length).toBeGreaterThanOrEqual(2);
  });

  it('flags zero Pagefind language page_count, malformed XML, and empty llms.txt', () => {
    const dir = makeTmpDir();
    fs.mkdirSync(path.join(dir, 'pagefind'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'pagefind', 'pagefind.js'), 'export {};');
    fs.writeFileSync(
      path.join(dir, 'pagefind', 'pagefind-entry.json'),
      JSON.stringify({ languages: { en: { page_count: 0 } } }),
    );
    expect(verifyPagefind(dir).length).toBe(1);

    fs.writeFileSync(path.join(dir, 'rss.xml'), '<rss><unclosed></rss>');
    fs.writeFileSync(path.join(dir, 'sitemap-index.xml'), '<sitemapindex/>');
    fs.writeFileSync(path.join(dir, 'sitemap-0.xml'), '<urlset/>');
    fs.writeFileSync(path.join(dir, 'llms.txt'), '   ');
    expect(verifyXmlAndLlms(dir).length).toBeGreaterThanOrEqual(2);
  });

  it('flags inline executable script tags while allowing external src and JSON-LD scripts', () => {
    const dir = makeTmpDir();
    fs.writeFileSync(
      path.join(dir, 'index.html'),
      '<html><head><script src="/theme-init.js"></script><script type="application/ld+json">{}</script><script type="module">console.log(1)</script></head></html>',
    );
    const errors = verifyNoInlineScripts(dir);
    expect(errors.length).toBe(1);
    expect(errors[0]).toContain('index.html');
  });

  it('flags leaked draft slugs inside gzip-compressed Pagefind .pf_fragment files', () => {
    const dir = makeTmpDir();
    const contentDir = makeTmpDir();
    fs.writeFileSync(path.join(contentDir, 'secret-note.md'), '---\ndraft: true\n---\nWIP');
    const fragDir = path.join(dir, 'pagefind', 'fragment');
    fs.mkdirSync(fragDir, { recursive: true });
    fs.writeFileSync(
      path.join(fragDir, 'en_abc123.pf_fragment'),
      zlib.gzipSync(Buffer.from('pagefind_dcd{"url":"/writing/secret-note/","content":"WIP"}')),
    );
    const errors = verifyNoDraftLeaks(dir, contentDir);
    expect(errors.length).toBe(1);
    expect(errors[0]).toContain('en_abc123.pf_fragment');
  });
});
