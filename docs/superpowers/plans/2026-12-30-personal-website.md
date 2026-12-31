# Personal Engineering Website (`sathishsoundharajan.com`) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and verify the minimalist static personal engineering website `sathishsoundharajan.com` with unified native/external Markdown writing, single-source privacy-safe HTML resume, Pagefind `Cmd/Ctrl + K` search, hardened production-gated Giscus comments, build-time feeds (`/rss.xml`, `/sitemap-index.xml`, `/llms.txt`), deterministic offline build QA, and Cloudflare Workers Static Assets deployment configuration.

**Architecture:** Astro 5 (`output: 'static'`, `trailingSlash: 'never'`) compiles plain Markdown content collections (`entry.id` + `render(entry)`) and structured resume data into static assets under `./dist`, styled with Tailwind CSS v4 (`@tailwindcss/vite`, `@tailwindcss/typography`, `@custom-variant dark`) and zero JS UI frameworks. A static `<script src="/theme-init.js"></script>` prevents dark-mode flash without inline CSP hashes, pure schema/query helpers stay Astro-free for Vitest, and `npm run build` chains `astro check`, `astro build`, pinned local `pagefind --site dist`, and `node scripts/verify-dist.mjs` so Cloudflare Workers native Git builds fail fast on any regression.

**Tech Stack:** Node 22, Astro 5, TypeScript (strict), Tailwind CSS v4 (`@tailwindcss/vite`, `@tailwindcss/typography`), `@astrojs/rss`, `@astrojs/sitemap`, `@astrojs/check`, Pagefind (pinned local binary), Zod `^3`, Vitest, Biome, `node-html-parser`, `fast-xml-parser`, `@fontsource-variable/inter`, Cloudflare Workers with Static Assets (`wrangler.jsonc`), Giscus.

**Spec:** `docs/designs/personal-website.md`

## Global Constraints

*   Node runtime pinned to `>=22.0.0` (`.nvmrc` set to `22`); `package.json` uses `"type": "module"`.
*   Astro pinned to `site: 'https://sathishsoundharajan.com'`, `trailingSlash: 'never'`, `output: 'static'` (no `main` Worker entrypoint in `wrangler.jsonc`; `workers_dev: false`, `preview_urls: true`).
*   Tailwind CSS v4 loaded via `@tailwindcss/vite` + `@plugin "@tailwindcss/typography";`; never install deprecated `@astrojs/tailwind`.
*   No Astro `<ClientRouter />` View Transitions, no JS UI frameworks (React/Svelte/Vue), no `/tags` routes on Day 1, and zero inline `<script is:inline>` or inline `onclick` event handlers anywhere (theme init lives in `public/theme-init.js`).
*   All public content and resume data must omit personal phone numbers, street addresses, and home addresses (`ResumeSchema` applies `.strict()` to every nested object); `drafts-local/` must be git-ignored.
*   Offline build verification (`scripts/verify-dist.mjs`) must perform zero external HTTP requests so LinkedIn `999` or AWS WAF rate limits never block deployments.
*   Light and dark themes must target WCAG AA contrast (`>= 4.5:1` text, `>= 3:1` UI controls), include `html.dark .astro-code` Shiki dark-mode CSS, and comply with the full `public/_headers` CSP.
*   Before implementing UI/CSS/DOM components in Tasks 4–6, consult the `modern-web-guidance` skill for `<dialog>`, dark mode (`color-scheme`), and `@media print` best practices.

## Review Focus

1.  **Draft leakage across derived outputs:** A `draft: true` Markdown entry in `src/content/writing/` must never appear in `/writing`, `/writing/<id>`, `/rss.xml`, `/sitemap-*.xml`, `/llms.txt`, or `dist/pagefind/` during production builds (pinned in Task 2 and Task 7).
2.  **Malformed tags or external publication metadata:** Uppercase/spaced tags or an `external` entry missing `externalUrl` or `publisher` breaks routes and outbound links (pinned in Task 2).
3.  **Nested PII leakage in resume data or built text:** Introducing `phone`, `contact.phone`, `streetAddress`, or visible phone/street strings into `src/data/resume.ts`, HTML, `rss.xml`, or `llms.txt` must fail Vitest and `npm run build` without false-positiving on `<script>`/`<style>`/`<svg>` internals (pinned in Task 3 and Task 7).
4.  **Broken internal links, missing anchors, empty Pagefind language counts, or malformed XML feeds:** Unresolved local `href`/`src`/`#anchor`, `languages.<lang>.page_count === 0` in `pagefind-entry.json`, or invalid XML in `rss.xml` / `sitemap-index.xml` / `sitemap-0.xml` must fail `npm run build` (pinned in Task 7).
5.  **Trailing-slash and Cloudflare `_headers` contract breaks:** Pagefind URLs must strip trailing slashes (except `/`), `@astrojs/rss` must pass `trailingSlash: false`, `@astrojs/sitemap` must exclude `/404` and external-canonical slugs, and `public/_headers` must place `/*` before `/_astro/*` with `! Cache-Control` so immutable caching is not overridden (pinned in Tasks 1, 5, 6, and 7).

---

### Task 1: Project Scaffold, Tooling & Platform Configuration

**Files:**
- Create: `package.json`
- Create: `package-lock.json` (generated via `npm install`)
- Create: `.nvmrc`
- Create: `.gitignore`
- Create: `tsconfig.json`
- Create: `src/env.d.ts`
- Create: `vitest.config.ts`
- Create: `biome.json`
- Create: `astro.config.mjs`
- Create: `wrangler.jsonc`
- Create: `giscus.json`
- Create: `public/theme-init.js`
- Create: `public/_headers`
- Create: `public/_redirects`
- Create: `public/robots.txt`
- Create: `public/favicon.svg`

**Interfaces:**
- Consumes: none (greenfield repository).
- Produces: npm scripts (`dev`, `check`, `test`, `build`, `preview`, `preview:full`), `@/*` TS & Vitest alias, `Astro.site` (`https://sathishsoundharajan.com`), static render-blocking `public/theme-init.js` (DOM contract: `.dark` class + `data-theme="light|dark"` on `<html>`), `wrangler.jsonc` (`workers_dev: false`, `preview_urls: true`), `public/_headers` (full CSP + `! Cache-Control` detach on `/_astro/*`), and `giscus.json`.

- [ ] **Step 1: Initialize Git repository and create bootstrap config files**

Run `git init -b main` if not initialized. Create `.nvmrc` (`22`), `.gitignore` (`node_modules/`, `dist/`, `.astro/`, `.wrangler/`, `drafts-local/`, `.DS_Store`, `.env*`), `tsconfig.json` (extends `astro/tsconfigs/strict`, `@/*` -> `./src/*`), `src/env.d.ts` (`/// <reference types="astro/client" />`), `vitest.config.ts` (resolving `@` -> `./src`), and `biome.json` (`vcs: { enabled: true, clientKind: "git", useIgnoreFile: true }` + `overrides` for `**/*.astro` disabling `correctness/noUnusedImports` and `correctness/noUnusedVariables`).

- [ ] **Step 2: Create `package.json` with exact pinned dependencies and scripts**

Set `"type": "module"`, `"engines": { "node": ">=22.0.0" }`, scripts:
- `"dev": "astro dev"`
- `"check": "astro check && biome check ."`
- `"test": "vitest run"`
- `"build": "astro check && astro build && pagefind --site dist && node scripts/verify-dist.mjs"`
- `"preview": "astro preview"`
- `"preview:full": "npm run build && astro preview"`

Dependencies: `astro` (`^5`), `tailwindcss` (`^4`), `@tailwindcss/vite`, `@tailwindcss/typography`, `@astrojs/rss`, `@astrojs/sitemap`, `zod` (`^3`), `@fontsource-variable/inter`.
DevDependencies: `@astrojs/check`, `typescript`, `pagefind`, `vitest`, `node-html-parser`, `fast-xml-parser`, `@biomejs/biome`.

- [ ] **Step 3: Create `astro.config.mjs`, `wrangler.jsonc`, `giscus.json`, and `public/*` files**

- `astro.config.mjs`: `site: 'https://sathishsoundharajan.com'`, `trailingSlash: 'never'`, `output: 'static'`, `@tailwindcss/vite` in `vite.plugins`, `markdown: { shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' } } }`, and `@astrojs/sitemap` with `filter(page)` excluding `/404` and any `/writing/<id>` whose source Markdown frontmatter declares `kind: external` (computed once at config load from `src/content/writing/*.md`).
- `wrangler.jsonc`: `name: "sathishsoundharajan-com"`, `compatibility_date: "2026-12-30"`, `workers_dev: false`, `preview_urls: true`, `"assets": { "directory": "./dist", "not_found_handling": "404-page", "html_handling": "drop-trailing-slash" }`.
- `giscus.json`: `{ "origins": ["https://sathishsoundharajan.com"], "defaultCommentOrder": "oldest" }`.
- `public/theme-init.js`: synchronous pre-paint script reading `localStorage.getItem('theme')` (fallback `window.matchMedia('(prefers-color-scheme: dark)').matches`), toggling `.dark`, setting `data-theme="dark"|"light"` and `style.colorScheme` on `document.documentElement`.
- `public/_headers`: `/*` block FIRST (`Cache-Control: public, max-age=0, must-revalidate`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, and `Content-Security-Policy: default-src 'self'; script-src 'self' 'wasm-unsafe-eval' https://giscus.app https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self' https://cloudflareinsights.com; frame-src https://giscus.app; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'`), followed by `/_astro/*` block starting with `! Cache-Control` and then `Cache-Control: public, max-age=31536000, immutable`.
- `public/_redirects`: starter comment for future slug changes.
- `public/robots.txt`: `User-agent: *`, `Allow: /`, `Sitemap: https://sathishsoundharajan.com/sitemap-index.xml`.
- `public/favicon.svg`: light/dark `SKS` SVG monogram.

- [ ] **Step 4: Install dependencies and verify static checks**

Run: `npm install && npm run check`
Expected: `npm install` generates `package-lock.json` and `astro check && biome check .` exits `0`.

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json .nvmrc .gitignore tsconfig.json src/env.d.ts vitest.config.ts biome.json astro.config.mjs wrangler.jsonc giscus.json public/
git commit -m "chore: scaffold Astro 5, Tailwind v4, and Cloudflare Workers static config"
```

---

### Task 2: Site Manifest, Astro-Free Writing Schema & Query Gateway (TDD)

**Files:**
- Create: `src/config/site.ts`
- Create: `src/lib/writing-schema.ts`
- Create: `src/lib/writing-utils.ts`
- Create: `src/content.config.ts`
- Create: `src/lib/content.ts`
- Create: `src/content/writing/aws-lambda-response-streaming.md`
- Test: `tests/content.test.ts`

**Interfaces:**
- Consumes: `zod` (`^3`), `astro:content`, `astro/loaders`.
- Produces:
  - `SiteConfig`, `SITE_CONFIG` from `src/config/site.ts`
  - `TAG_REGEX`, `writingSchema`, `WritingData` from `src/lib/writing-schema.ts`
  - `filterPublishedWriting<T extends { id: string; data: WritingData }>(entries: T[], isProd: boolean): T[]` from `src/lib/writing-utils.ts`
  - `getFeaturedWriting<T extends { id: string; data: WritingData }>(entries: T[]): T[]` from `src/lib/writing-utils.ts`
  - `getWritingHref(entry: { id: string }): string` (always returns `/writing/${entry.id}`) from `src/lib/writing-utils.ts`
  - `getPublishedWriting(): Promise<CollectionEntry<'writing'>[]>` from `src/lib/content.ts` (re-exporting pure helpers)

- [ ] **Step 1: Write failing unit tests in `tests/content.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import { writingSchema } from '@/lib/writing-schema';
import {
  filterPublishedWriting,
  getFeaturedWriting,
  getWritingHref,
} from '@/lib/writing-utils';

describe('writingSchema', () => {
  it('accepts a valid external publication and defaults comments to false', () => {
    const parsed = writingSchema.parse({
      kind: 'external',
      title: 'How Samsung achieved real-time pricing with AWS Lambda Response Streaming',
      description: 'Stateless bulk pricing aggregation using CloudFront and Lambda Response Streaming.',
      publishedAt: '2026-06-01',
      tags: ['aws', 'lambda', 'distributed-systems'],
      externalUrl: 'https://aws.amazon.com/blogs/architecture/how-samsung-achieved-real-time-pricing-with-aws-lambda-response-streaming/',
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
      externalUrl: 'https://aws.amazon.com/blogs/architecture/how-samsung-achieved-real-time-pricing-with-aws-lambda-response-streaming/',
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
    expect(filterPublishedWriting([olderPost, draftPost, newerPost], true).map((e) => e.id)).toEqual([
      'newer-note',
      'aws-lambda-response-streaming',
    ]);
    expect(filterPublishedWriting([olderPost, draftPost, newerPost], false).map((e) => e.id)).toEqual([
      'draft-post',
      'newer-note',
      'aws-lambda-response-streaming',
    ]);
  });

  it('returns featured writing and slash-less /writing/<id> hrefs', () => {
    expect(getFeaturedWriting([olderPost, newerPost]).map((e) => e.id)).toEqual([
      'aws-lambda-response-streaming',
    ]);
    expect(getWritingHref(olderPost)).toBe('/writing/aws-lambda-response-streaming');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/content.test.ts`
Expected: FAIL with missing module errors (`@/lib/writing-schema`, `@/lib/writing-utils`).

- [ ] **Step 3: Implement `src/config/site.ts`, `src/lib/writing-schema.ts`, `src/lib/writing-utils.ts`, `src/content.config.ts`, `src/lib/content.ts`, and Day-1 AWS entry**

- `src/config/site.ts`: define `SiteConfig` and `SITE_CONFIG` with author (`Sathish Kumar Soundharajan`), `email: 'hi@sathishsoundharajan.com'`, Day-1 `nav` (`/`, `/writing`, `/about`, `/resume`), `social` placeholders (`TODO` comments), empty Giscus placeholders (`repo`, `repoId`, `category`, `categoryId`), and `cfAnalyticsToken: ''`.
- `src/lib/writing-schema.ts`: export `TAG_REGEX` and `writingSchema` using `z.discriminatedUnion('kind', [nativeSchema, externalSchema])` with `z.coerce.date()`.
- `src/lib/writing-utils.ts`: implement pure `filterPublishedWriting`, `getFeaturedWriting`, and `getWritingHref` (zero `astro:*` imports).
- `src/content.config.ts`: register `writing` collection with `glob({ pattern: '**/*.md', base: './src/content/writing' })` and `schema: writingSchema`.
- `src/lib/content.ts`: implement `getPublishedWriting()` via `getCollection('writing')` + `filterPublishedWriting(..., import.meta.env.PROD)`, re-exporting `getFeaturedWriting` and `getWritingHref`.
- `src/content/writing/aws-lambda-response-streaming.md`: Day-1 external publication entry with Sathish's June 2026 AWS Architecture Blog metadata, normalized tags (`aws`, `lambda`, `distributed-systems`, `architecture`), and structured summary of Samsung's stateless Bulk Arbitration Engine, CloudFront + Lambda Response Streaming chunking, and >6 MB payload handling.

- [ ] **Step 4: Run tests and checks to verify they pass**

Run: `npx vitest run tests/content.test.ts && npm run check`
Expected: PASS (all assertions pass, `astro check && biome check .` exits `0`).

- [ ] **Step 5: Commit**

```bash
git add src/config/site.ts src/lib/ src/content.config.ts src/content/writing/aws-lambda-response-streaming.md tests/content.test.ts
git commit -m "feat: add site config, Astro 5 writing schema, query helpers, and AWS entry"
```

---

### Task 3: Privacy-Safe Nested-Strict Resume Schema & Data (TDD)

**Files:**
- Create: `src/data/resume.ts`
- Test: `tests/resume.test.ts`

**Interfaces:**
- Consumes: `zod` (`^3`), `SITE_CONFIG`.
- Produces: `ContactSchema`, `ExperienceItemSchema`, `PublicationSchema`, `SkillGroupSchema`, `EducationItemSchema`, `ResumeSchema` (all `.strict()`), `ResumeData` type, and validated `RESUME_DATA`.

- [ ] **Step 1: Write failing unit tests in `tests/resume.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import { RESUME_DATA, ResumeSchema } from '@/data/resume';

describe('ResumeSchema and RESUME_DATA', () => {
  it('validates RESUME_DATA cleanly', () => {
    expect(() => ResumeSchema.parse(RESUME_DATA)).not.toThrow();
    expect(RESUME_DATA.name).toBe('Sathish Kumar Soundharajan');
    expect(RESUME_DATA.publications.length).toBeGreaterThanOrEqual(1);
  });

  it('rejects phone, streetAddress, and homeAddress at root and nested contact/experience levels', () => {
    expect(() => ResumeSchema.parse({ ...RESUME_DATA, phone: '555-123-4567' })).toThrow();
    expect(() => ResumeSchema.parse({ ...RESUME_DATA, streetAddress: '123 Main St' })).toThrow();
    expect(() =>
      ResumeSchema.parse({
        ...RESUME_DATA,
        contact: { ...RESUME_DATA.contact, phone: '+1-555-123-4567' },
      }),
    ).toThrow();
    expect(() =>
      ResumeSchema.parse({
        ...RESUME_DATA,
        experience: [{ ...RESUME_DATA.experience[0], streetAddress: '123 Main St' }],
      }),
    ).toThrow();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/resume.test.ts`
Expected: FAIL with missing module `@/data/resume`.

- [ ] **Step 3: Implement `src/data/resume.ts`**

Apply `.strict()` to EVERY object schema (`ContactSchema`, `ExperienceItemSchema`, `PublicationSchema`, `SkillGroupSchema`, `EducationItemSchema`, and root `ResumeSchema`). Populate `RESUME_DATA` with verified Day-1 facts (Sathish Kumar Soundharajan, Samsung e-commerce AWS Architecture Blog publication, `hi@sathishsoundharajan.com`) and clearly marked `[Update before launch]` / `TODO` placeholders for prior work history, dates, and education. Validate `RESUME_DATA` through `ResumeSchema.parse(...)` at export time.

- [ ] **Step 4: Run tests and checks to verify they pass**

Run: `npx vitest run tests/resume.test.ts && npm run check`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/data/resume.ts tests/resume.test.ts
git commit -m "feat: add nested-strict privacy-safe resume schema and seed data"
```

---

### Task 4: Visual Design System, Base Layout & Chrome Components

**Files:**
- Create: `src/styles/global.css`
- Create: `src/layouts/BaseLayout.astro`
- Create: `src/components/Header.astro`
- Create: `src/components/Footer.astro`
- Create: `src/components/ThemeToggle.astro`
- Create: `src/components/WritingListItem.astro`

**Interfaces:**
- Consumes: `SITE_CONFIG`, `Astro.site`, `getWritingHref`, `public/theme-init.js`, `@fontsource-variable/inter`.
- Produces:
  - `BaseLayout.astro` props: `{ title: string; description: string; canonicalUrl?: string; ogType?: 'website' | 'article'; pagefindBody?: boolean }`
  - `WritingListItem.astro` props: `{ entry: CollectionEntry<'writing'> }`
  - DOM contracts: `[data-open-search]` buttons, `.dark` + `data-theme="light|dark"` on `<html>`, `CustomEvent('theme-change', { detail: { theme } })`, `[data-no-print]` print-hide attribute.

- [ ] **Step 1: Consult `modern-web-guidance` for dark mode (`color-scheme`) and modal `<dialog>`**

Search `modern-web-guidance` (using offline fallback if sandboxed) and apply applicable patterns.

- [ ] **Step 2: Create `src/styles/global.css`**

Import `@fontsource-variable/inter` and `tailwindcss`; register `@plugin "@tailwindcss/typography";` and `@custom-variant dark (&:where(.dark, .dark *));`; bind `--font-sans` to `'Inter Variable', system-ui, sans-serif` and `--font-mono` to system monospace in `@theme`; define WCAG AA light (`#FAF9F7`, `#FFFFFF`, `#18181B`, `#52525B`, `#E4E4E7`, `#1D4ED8`) and dark (`#111315`, `#181B1F`, `#EDEDEF`, `#A1A1AA`, `#27272A`, `#60A5FA`) semantic tokens with `color-scheme: light dark`; add `html.dark .astro-code, html.dark .astro-code span { color: var(--shiki-dark) !important; background-color: var(--shiki-dark-bg) !important; font-style: var(--shiki-dark-font-style) !important; font-weight: var(--shiki-dark-font-weight) !important; text-decoration: var(--shiki-dark-text-decoration) !important; }`; add `65ch` prose container styles, `:focus-visible` outlines, and `@media print` resume styles (forcing light colors, hiding `[data-no-print]`, `break-inside: avoid` on resume entries, `break-after: avoid` on headings).

- [ ] **Step 3: Implement `BaseLayout.astro`, `Header.astro`, `Footer.astro`, `ThemeToggle.astro`, and `WritingListItem.astro`**

- `BaseLayout.astro`: compute canonical URL from `Astro.site` (returning `https://sathishsoundharajan.com` for `/` and stripping trailing `/` on subpaths unless explicit `canonicalUrl` prop is given); include Open Graph/Twitter tags, RSS link, `<script src="/theme-init.js"></script>` in `<head>` (zero inline scripts), skip-to-content link, `<Header />`, `<main id="main-content" data-pagefind-body={pagefindBody ? '' : undefined}>`, `<Footer />`, and optional manual Cloudflare Web Analytics `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon=...>` when `SITE_CONFIG.cfAnalyticsToken` is non-empty.
- `Header.astro`, `Footer.astro`, `ThemeToggle.astro`: marked `data-pagefind-ignore` and `data-no-print`; `Header` exposes Search trigger button with `data-open-search` and `aria-keyshortcuts="Meta+K Control+K"`; `ThemeToggle` binds click via bundled `<script>` (zero inline `onclick`).
- `WritingListItem.astro`: displays formatted date, title link via `getWritingHref(entry)`, description, and publisher badge (`AWS Architecture Blog ↗`) for external entries.

- [ ] **Step 4: Verify static checks**

Run: `npm run check`
Expected: exits `0`.

- [ ] **Step 5: Commit**

```bash
git add src/styles/global.css src/layouts/BaseLayout.astro src/components/Header.astro src/components/Footer.astro src/components/ThemeToggle.astro src/components/WritingListItem.astro
git commit -m "feat: add Tailwind v4 theme system, Shiki dark CSS, layout, and chrome"
```

---

### Task 5: Interactive Search (`<dialog>` Pagefind) & Hardened Giscus Comments

**Files:**
- Create: `src/components/SearchModal.astro`
- Create: `src/components/Comments.astro`
- Modify: `src/layouts/BaseLayout.astro` (mount `<SearchModal />`)

**Interfaces:**
- Consumes: `SITE_CONFIG.giscus`, `[data-open-search]` triggers, `data-theme`, `theme-change` CustomEvent.
- Produces:
  - `SearchModal.astro`: opens on `Cmd/Ctrl + K` or `[data-open-search]` click, lazy-loads `/pagefind/pagefind.js` via runtime path + `/* @vite-ignore */`, strips trailing `/` on result URLs (preserving `/`), renders dev-mode notice when index is absent, supports `ArrowUp`/`ArrowDown`/`Enter`/`Esc`, and restores trigger focus on close.
  - `Comments.astro` props: `{ enabled: boolean }`; mounts Giscus solely when `enabled && import.meta.env.PROD` and all four `SITE_CONFIG.giscus` fields are non-empty and runtime `window.location.hostname === 'sathishsoundharajan.com'`, with `data-mapping="pathname"`, `data-strict="1"`, `data-loading="lazy"`, and `iframe.giscus-frame` `postMessage` theme sync.

- [ ] **Step 1: Implement `src/components/SearchModal.astro` and mount in `BaseLayout.astro`**

Define local TypeScript interfaces for Pagefind (`PagefindModule`, `PagefindSearchResult`, `PagefindResultData`). Use `const pagefindPath = '/pagefind/pagefind.js'; const pf = await import(/* @vite-ignore */ pagefindPath);`. Normalize `data.url`: `url === '/' ? '/' : url.replace(/\/+$/, '')`. Mark dialog `data-pagefind-ignore` and `data-no-print`.

- [ ] **Step 2: Implement `src/components/Comments.astro`**

Check `const isConfigured = Boolean(enabled && import.meta.env.PROD && giscus.repo && giscus.repoId && giscus.category && giscus.categoryId);`. When true, render `<section data-giscus-container ... data-pagefind-ignore data-no-print>` and attach a bundled `<script>` verifying `window.location.hostname === 'sathishsoundharajan.com'`, injecting `https://giscus.app/client.js` with `data-strict="1"`, `data-loading="lazy"`, `data-mapping="pathname"`, and syncing `theme-change` via `iframe.contentWindow?.postMessage({ giscus: { setConfig: { theme } } }, 'https://giscus.app')`.

- [ ] **Step 3: Verify static checks**

Run: `npm run check`
Expected: exits `0`.

- [ ] **Step 4: Commit**

```bash
git add src/components/SearchModal.astro src/components/Comments.astro src/layouts/BaseLayout.astro
git commit -m "feat: add Pagefind native dialog search modal and hardened Giscus comments"
```

---

### Task 6: Core Pages & Build-Time Derived Endpoints

**Files:**
- Create: `src/pages/index.astro`
- Create: `src/pages/writing/index.astro`
- Create: `src/pages/writing/[slug].astro`
- Create: `src/pages/about.astro`
- Create: `src/pages/resume.astro`
- Create: `src/pages/404.astro`
- Create: `src/pages/rss.xml.ts`
- Create: `src/pages/llms.txt.ts`

**Interfaces:**
- Consumes: `BaseLayout`, `WritingListItem`, `Comments`, `getPublishedWriting`, `getFeaturedWriting`, `getWritingHref`, `render` (`astro:content`), `RESUME_DATA`, `SITE_CONFIG`, `@astrojs/rss`, `Astro.site`.
- Produces: Static routes `/`, `/writing`, `/writing/<id>`, `/about`, `/resume`, `/404`, `/rss.xml`, `/sitemap-index.xml` (+ `/sitemap-0.xml`), and `/llms.txt`.

- [ ] **Step 1: Implement `/`, `/writing`, and `/writing/[slug]`**

- `src/pages/index.astro` (`pagefindBody={false}`): positioning bio, featured AWS Architecture Blog summary card, recent writing list, direct links to `/resume` and `/about`.
- `src/pages/writing/index.astro` (`pagefindBody={false}`): chronological list of published entries via `WritingListItem`.
- `src/pages/writing/[slug].astro` (`pagefindBody={true}`): `getStaticPaths()` maps `getPublishedWriting()` to `{ params: { slug: entry.id }, props: { entry } }`; renders body via `const { Content } = await render(entry)`; sets `canonicalUrl = entry.data.kind === 'external' ? entry.data.externalUrl : undefined`; displays publisher badge + outbound link card for `external` entries, plain tag chips, and `<Comments enabled={entry.data.comments} />`.

- [ ] **Step 2: Implement `/about`, `/resume`, and `/404`**

- `src/pages/about.astro` (`pagefindBody={true}`): career narrative, focus areas, privacy-safe contact links (`hi@sathishsoundharajan.com`, LinkedIn, GitHub).
- `src/pages/resume.astro` (`pagefindBody={true}`): renders `RESUME_DATA` with a `[data-no-print]` `<button type="button" data-print-resume>Print / Save PDF</button>` wired via a bundled `<script>` (`addEventListener('click', () => window.print())`, zero inline `onclick`).
- `src/pages/404.astro` (`pagefindBody={false}`): 404 screen with `[data-open-search]` button and links to `/`, `/writing`, `/resume`, and `/about`.

- [ ] **Step 3: Implement `src/pages/rss.xml.ts` and `src/pages/llms.txt.ts`**

- `src/pages/rss.xml.ts`: call `rss({ title: SITE_CONFIG.title, description: SITE_CONFIG.description, site: context.site!, trailingSlash: false, items })` pulling `getPublishedWriting()`, mapping `link` to `entry.data.externalUrl` for `external` entries and `/writing/${entry.id}` for `native` entries (without duplicating `<guid>` via `customData`).
- `src/pages/llms.txt.ts`: return `new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })` in `llmstxt.org` Markdown format pulling `SITE_CONFIG`, `RESUME_DATA`, and `getPublishedWriting()` (listing both local summary URL and `externalUrl` for external items).

- [ ] **Step 4: Run `astro check`, `astro build`, and local `pagefind` to verify all pages and endpoints build cleanly**

Run: `npm run check && npx astro build && npx pagefind --site dist`
Expected: exits `0`; generates `dist/index.html`, `dist/writing/aws-lambda-response-streaming/index.html`, `dist/about/index.html`, `dist/resume/index.html`, `dist/404.html`, `dist/rss.xml`, `dist/sitemap-index.xml`, `dist/sitemap-0.xml`, `dist/llms.txt`, and `dist/pagefind/pagefind.js`; `dist/sitemap-0.xml` omits `/404` and `/writing/aws-lambda-response-streaming`.

- [ ] **Step 5: Commit**

```bash
git add src/pages/
git commit -m "feat: add core pages, canonical external summary route, RSS, and llms.txt"
```

---

### Task 7: Offline Build Verifier (`scripts/verify-dist.mjs`) & Unit Tests (TDD)

**Files:**
- Create: `scripts/verify-dist.mjs`
- Test: `tests/verify-dist.test.ts`

**Interfaces:**
- Consumes: `node-html-parser`, `fast-xml-parser` (`XMLValidator`), `node:fs`, `node:path`, `node:url`, `dist/`, `src/content/writing/`.
- Produces: exported pure functions `verifyPagefind(distDir)`, `verifyInternalLinks(distDir)`, `verifyXmlAndLlms(distDir)`, `verifyNoDraftLeaks(distDir, contentDir)`, `verifyNoPii(distDir)`, and `verifyDist({ distDir, contentDir })` with main-module CLI guard.

- [ ] **Step 1: Write failing unit tests in `tests/verify-dist.test.ts`**

```ts
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  verifyDist,
  verifyInternalLinks,
  verifyNoDraftLeaks,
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
    fs.writeFileSync(path.join(dir, 'rss.xml'), '<?xml version="1.0"?><rss><channel><title>T</title></channel></rss>');
    fs.writeFileSync(path.join(dir, 'sitemap-index.xml'), '<?xml version="1.0"?><sitemapindex></sitemapindex>');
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
    fs.writeFileSync(path.join(contentDir, 'pub-article.md'), '---\ndraft: false\n---\nExample `draft: true` in body');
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
    fs.writeFileSync(path.join(dir, 'rss.xml'), '<rss><description>Call 408-555-9999</description></rss>');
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
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/verify-dist.test.ts`
Expected: FAIL with missing module `../scripts/verify-dist.mjs`.

- [ ] **Step 3: Implement `scripts/verify-dist.mjs`**

Implement all 5 exported verifiers + `verifyDist` + main-module CLI guard cleanly:
- `verifyPagefind(distDir)`: checks `pagefind/pagefind.js` exists and sums `page_count` across `Object.values(entry.languages ?? {})` `> 0`.
- `verifyInternalLinks(distDir)`: parses `dist/**/*.html` via `node-html-parser`, checks `a[href]`, `link[href]`, `img[src]`, `script[src]`, `source[src]`, skips `http:`, `https:`, `mailto:`, `tel:`, `data:`, `javascript:`, `//`, resolves relative and root-relative paths (`<p>`, `<p>.html`, `<p>/index.html`), and verifies `#id` anchors in target HTML.
- `verifyXmlAndLlms(distDir)`: validates `dist/rss.xml`, `dist/sitemap-index.xml`, and `dist/sitemap-0.xml` via `XMLValidator.validate(xml) === true` from `fast-xml-parser`, and confirms `dist/llms.txt` trimmed length `> 0`.
- `verifyNoDraftLeaks(distDir, contentDir)`: recursively scans `src/content/writing/**/*.md` YAML frontmatter between opening/closing `---` fences for `^\s*draft:\s*true\b`, derives each draft's `id` (relative path without `.md`, lowercased), and asserts no built HTML route or mention in `dist/**/*.html`, `rss.xml`, `sitemap-*.xml`, `llms.txt`, or `pagefind/` contains that slug.
- `verifyNoPii(distDir)`: removes `<script>`, `<style>`, `<svg>`, `<noscript>` from parsed HTML before reading `.text`, and scans visible HTML text + `dist/rss.xml` + `dist/llms.txt` for US/international phone numbers and street-address tokens.

- [ ] **Step 4: Run full Vitest suite and full production `npm run build` pipeline**

Run: `npm test && npm run build`
Expected: all 3 Vitest suites pass and `npm run build` (`astro check && astro build && pagefind --site dist && node scripts/verify-dist.mjs`) exits `0` with all 5 invariants green.

- [ ] **Step 5: Commit**

```bash
git add scripts/verify-dist.mjs tests/verify-dist.test.ts
git commit -m "feat: add offline build QA verifier and unit tests"
```

---

### Task 8: Operations Runbook (`README.md`) & Local Browser/Accessibility QA

**Files:**
- Create: `README.md`

**Interfaces:**
- Consumes: all scripts, configuration files, and Cloudflare/Porkbun operational steps from `docs/designs/personal-website.md`.
- Produces: Complete authoring, privacy, DNS/Workers cutover, comments/analytics, and rollback runbook.

- [ ] **Step 1: Write `README.md`**

Organize into three focused sections matching the spec:
1. **Local Authoring & Privacy:** `npm run dev`, `npm run check`, `npm test`, `npm run preview:full`, authoring native vs. external Markdown posts, updating `src/data/resume.ts`, keeping private drafts in git-ignored `drafts-local/`, configuring a GitHub `noreply` commit email, and an optional 5-line local pre-commit PII check.
2. **DNS & Cloudflare Workers Deployment:** Porkbun to Cloudflare Free DNS delegation (disable DNSSEC before NS cutover, re-enable DNSSEC and audit CAA post-cutover, export zone backup), connecting the public repo to Cloudflare Workers Git Builds (`npm run build`), binding apex custom domain `sathishsoundharajan.com`, adding proxied `AAAA 100::` + 301 Redirect Rule for `www` to apex, configuring Cloudflare Email Routing (`hi@sathishsoundharajan.com`) with SPF/DMARC anti-spoofing records, and verifying `X-Robots-Tag: noindex` on PR previews via `curl -I`.
3. **Comments, Observability & Rollback:** Enabling GitHub Discussions + populating Giscus IDs in `src/config/site.ts`, enabling Cloudflare Web Analytics (manual token with Dashboard auto-injection disabled), registering Google Search Console, setting up an external uptime monitor (ensuring Bot Fight Mode allows it), and rolling back via Cloudflare Workers deployment history + `git revert`, `public/_redirects`, or Porkbun NS revert.

- [ ] **Step 2: Run full checks and local browser/accessibility QA (`npm run preview:full`)**

Run `npm run check && npm test && npm run build`, start `npm run preview:full`, and verify via browser / Chrome DevTools:
- Zero console or CSP errors on `/`, `/writing`, `/writing/aws-lambda-response-streaming`, `/about`, `/resume`, and `/404`.
- `Cmd/Ctrl + K` and header Search button open `<dialog>`, query `"Lambda"` returns `/writing/aws-lambda-response-streaming`, and `Esc` restores focus.
- Light/dark toggle persists across hard reload with zero theme flash on load and WCAG AA contrast (`>= 4.5:1`).
- `/resume` print preview hides `[data-no-print]` chrome, clips no text, leaves no orphaned headings, and adds no trailing blank page.

- [ ] **Step 3: Commit**

```bash
git add README.md
git commit -m "docs: add authoring, DNS/Workers cutover, and rollback runbook"
```
