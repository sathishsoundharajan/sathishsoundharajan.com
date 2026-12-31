import fs from 'node:fs';
import path from 'node:path';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

const SITE_URL = 'https://sathishsoundharajan.com';

function collectExternalWritingPaths(writingDir) {
  const excluded = new Set();
  if (!fs.existsSync(writingDir)) {
    return excluded;
  }

  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
        continue;
      }
      if (!entry.name.endsWith('.md')) continue;
      const raw = fs.readFileSync(fullPath, 'utf8');
      const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
      if (!fmMatch) continue;
      if (/^\s*kind:\s*['"]?external['"]?\s*$/m.test(fmMatch[1])) {
        const rel = path
          .relative(writingDir, fullPath)
          .replace(/\\/g, '/')
          .replace(/\.md$/, '')
          .toLowerCase();
        excluded.add(`${SITE_URL}/writing/${rel}`);
        excluded.add(`${SITE_URL}/writing/${rel}/`);
      }
    }
  }

  walk(writingDir);
  return excluded;
}

const externalWritingUrls = collectExternalWritingPaths(
  path.resolve(process.cwd(), 'src/content/writing'),
);

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'never',
  output: 'static',
  integrations: [
    sitemap({
      filter: (page) => {
        const normalized = page.replace(/\/+$/, '');
        if (normalized === `${SITE_URL}/404`) return false;
        if (externalWritingUrls.has(page) || externalWritingUrls.has(normalized)) return false;
        return true;
      },
    }),
  ],
  markdown: {
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
    },
  },
  vite: {
    plugins: [tailwindcss()],
    build: {
      assetsInlineLimit: 0,
    },
  },
});
