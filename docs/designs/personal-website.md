# Personal Engineering Website (`sathishsoundharajan.com`)

*   **Author:** Sathish Kumar Soundharajan
*   **Status:** Approved
*   **Date:** 2026-12-30

--------------------------------------------------------------------------------

## Overview

`sathishsoundharajan.com` is a minimalist static personal engineering website and technical writing archive for Sathish Kumar Soundharajan. It serves two audiences: hiring managers and recruiters evaluating Sathish's career impact during a job search, and peer engineers reading technical notes, external publications, and future project write-ups.

The site is developed in a single public GitHub repository using Astro 5, Tailwind CSS v4, Pagefind static search, and Giscus comments, and deployed via Cloudflare Workers with Static Assets using Cloudflare's native Git builds. Domain registration remains at Porkbun (~\$11.81/year) with authoritative DNS delegated to Cloudflare Free DNS. On Day 1, it ships four populated top-level routes (`/`, `/writing`, `/about`, `/resume`), a unified Markdown writing collection supporting native essays and canonical local summary pages for external publications, a single-source HTML resume with print CSS, build-time feeds (`/rss.xml`, `/sitemap-index.xml`, `/llms.txt`), and an offline build-time QA verifier chained into `npm run build`.

## The Problem

Engineers building a personal site for career visibility and technical writing face three recurring failure modes:

1.  **Over-engineered infrastructure slows publishing:** Heavy application frameworks (such as Next.js SSR), multi-environment CI/CD pipelines, and separate search or comment backends add ongoing maintenance work and secret rotation overhead for a solo author.
2.  **Sparse Day-1 sites hurt job-search credibility:** Launching a blog template with empty "Projects", "Talks", or "Reading" tabs—or listing a primary external publication like Sathish's June 2026 AWS Architecture Blog post (*"How Samsung achieved real-time pricing with AWS Lambda Response Streaming"*) only as an unsearchable plain link—weakens first impressions for recruiters and peer engineers.
3.  **Content and privacy drift:** Maintaining separate HTML and binary PDF resumes leads to stale versions and risks exposing personal phone numbers, street addresses, or local file metadata—especially in a public Git repository where every commit remains permanently visible.

## Goals

*   **Readable Light & Dark Experience:** Serve pre-rendered static HTML targeting `LCP < 1.5s`, `65ch` reading measure, and WCAG AA contrast (`>= 4.5:1` body text, `>= 3:1` UI controls) in both light and dark modes with zero flash of unstyled or wrong-themed content (FOUC).
*   **Complete Day-1 Launch (No Empty Tabs):** Launch with four populated top-level navigation routes—`/` (Home / Start Here), `/writing`, `/about`, and `/resume`—omitting unpopulated sections (`/tags`, `/projects`) until content warrants them.
*   **Structured External Publications:** Represent external articles (starting with the June 2026 AWS Architecture Blog post) as Markdown entries with canonical local summary pages (`/writing/<slug>`) so they appear consistently in listings, Pagefind `Cmd/Ctrl + K` search, `/rss.xml`, and `/llms.txt` without duplicating copyrighted external text.
*   **Single-Source Privacy-Safe Resume:** Maintain `/resume` from one schema-validated structured data file that forbids phone and street-address fields at every nesting level, paired with print CSS for browser PDF export.
*   **Zero-Token Native Deployment with Offline QA:** Deploy automatically from the single public GitHub repository via Cloudflare Workers with Static Assets native Git builds, executing offline QA (`astro check`, build, Pagefind indexing, internal link/anchor checks, strict XML validation, draft-leak checks, and visible-text PII scanning) on every PR preview and `main` build.
*   **Predictable Low Cost & Registrar Independence:** Keep recurring cost at ~\$11.81/year (Porkbun `.com` renewal), \$0/month static hosting, \$0 inbound email forwarding to `hi@sathishsoundharajan.com` via Cloudflare Email Routing, and zero registrar lock-in.

## Non-Goals

*   **GitHub Actions CI/CD pipelines or API tokens (v1):** Deferred in favor of Cloudflare Workers native Git builds with build-time offline verification.
*   **Paid two-way domain email hosting (v1):** Outbound replies from `@sathishsoundharajan.com` are out of scope for v1; inbound forwarding via Cloudflare Email Routing is used.
*   **Committed binary resume PDFs or headless-browser PDF generation:** Avoided to prevent dual-format drift and extra build dependencies.
*   **Dynamic server-side rendering (SSR), databases, or runtime Worker scripts:** Astro stays strictly `output: 'static'` with no Worker entrypoint script so all requests are served as static assets.
*   **Deploy-blocking external link checks:** External hosts (such as LinkedIn HTTP `999` or AWS WAF rate limits) must never block deployments.
*   **Day-1 `/tags` archives, `/projects` section, Astro View Transitions, or JS UI frameworks (React/Svelte/Vue):** Omitted on Day 1 to prevent thin single-item archives, client runtime weight, and script re-initialization bugs.

## Open Questions

None.

## Critical User Journeys (CUJs)

### CUJ 1: Recruiter 30-Second Evaluation & Resume Print

*   **Given:** A recruiter clicks `https://sathishsoundharajan.com` from LinkedIn or a job application on desktop or mobile.
*   **When:** They scan the homepage bio and featured AWS Architecture Blog summary, navigate to `/resume`, and print or save the resume to PDF or click the contact email and LinkedIn links.
*   **Then:** The homepage serves pre-rendered static HTML without client framework hydration and shows no empty navigation tabs; `/resume` displays a chronological experience timeline with no personal phone number or street address exposed; print CSS hides site chrome and prevents mid-entry page breaks; and all internal links resolve with HTTP 200.

### CUJ 2: Peer Engineer Search & External Publication Discovery

*   **Given:** A peer engineer visits any page on `sathishsoundharajan.com` and wants to find Sathish's work on AWS Lambda Response Streaming.
*   **When:** They press `Cmd/Ctrl + K` (or click the visible Search button on mobile/desktop), type `"Lambda"`, select the matching result, and click the outbound link to the AWS Architecture Blog.
*   **Then:** The native `<dialog>` Pagefind modal opens without layout shift, returns `/writing/aws-lambda-response-streaming` (no trailing slash) with excerpt context, the local summary page displays key architectural takeaways and `<link rel="canonical" href="https://aws.amazon.com/...">`, and the outbound link navigates directly to the canonical AWS article.

### CUJ 3: Author Publishes a New Native Technical Note via Pull Request

*   **Given:** Sathish adds a new Markdown file under `src/content/writing/` on a Git branch and opens a Pull Request on the public GitHub repository.
*   **When:** Cloudflare Workers Git Builds runs `npm run build` (`astro check && astro build && pagefind --site dist && node scripts/verify-dist.mjs`).
*   **Then:** If frontmatter, internal links, XML feeds, Pagefind output, draft isolation, or visible-text PII checks fail, the build exits non-zero before deployment. If checks pass, Cloudflare deploys an isolated preview URL carrying `X-Robots-Tag: noindex` (and suppressing Giscus so preview visits do not create public GitHub Discussions). Merging to `main` deploys to `https://sathishsoundharajan.com`, updating `/writing`, `/rss.xml`, `/sitemap-index.xml`, `/llms.txt`, and Pagefind search.

### CUJ 4: Reader Comments on a Native Essay (Post-Launch)

*   **Given:** A reader finishes a native Markdown essay on `https://sathishsoundharajan.com/writing/<slug>` after Giscus Discussions IDs are configured, and toggles between light and dark themes.
*   **When:** They scroll to the bottom of the article and sign in with GitHub to leave a comment.
*   **Then:** Giscus binds strictly (`data-strict="1"`) to the public repository's GitHub Discussions using `pathname` mapping (origin-locked via `giscus.json` to `https://sathishsoundharajan.com`), synchronizes its theme with the site's light/dark mode without page reload, and persists the comment without a custom backend.

## Technical Plan (Architecture)

### 1. System, DNS & Deployment Topology

The site compiles to static HTML, CSS, JS, and search index files (`dist/`) served from Cloudflare's edge network via **Cloudflare Workers with Static Assets**. Astro uses `output: 'static'` with no Worker entrypoint script so all requests are served as static assets without invoking metered Worker compute.

```text
[Porkbun Registrar] --(NS delegation, DNSSEC off pre-cutover)--> [Cloudflare Free DNS]
                                                                    |-- Workers Custom Domain -> sathishsoundharajan.com (apex)
                                                                    |-- Proxied AAAA 100:: + 301 Rule -> www to apex
                                                                    |-- Email Routing (MX) -> hi@ to personal inbox

[Author Laptop] --(git push)--> [Public GitHub Repo] --(Native Git Build)--> [Cloudflare Workers Builds]
  (astro dev /                                                                  |-- Runs: npm run build
   preview:full)                                                                |   (astro check -> astro build
                                                                                |    -> pagefind -> verify-dist.mjs)
                                                                                |-- PR Branch -> preview URL (noindex)
                                                                                +-- main      -> sathishsoundharajan.com
```

*   **Canonical URL & Trailing-Slash Contract:** Canonical origin is `https://sathishsoundharajan.com` (sourced from Astro's `site` config), with `trailingSlash: 'never'` locked across Astro routing, Wrangler static asset handling (`drop-trailing-slash`), canonical links, sitemap, RSS, Pagefind result URLs, and Giscus `pathname` mapping.
*   **TLS, Preview Isolation & Redirects:** Cloudflare Universal SSL is set to `Full (strict)`. Setting `"workers_dev": false` and `"preview_urls": true` eliminates any permanent duplicate `*.workers.dev` production mirror while keeping PR preview URLs (served by Cloudflare with `X-Robots-Tag: noindex`). Redirecting `www` to apex requires a proxied placeholder DNS record (`AAAA 100::`) paired with a Cloudflare 301 Redirect Rule. HSTS `preload` is deferred until DNS and TLS stability are verified post-launch.

### 2. Information Architecture & Fixed Navigation

Top-level navigation is fixed via a typed site manifest (`src/config/site.ts`), keeping the header consistent regardless of how many posts are published.

| Route | Top Nav | Purpose | Day-1 Status |
| :--- | :--- | :--- | :--- |
| `/` | Yes (`Home`) | Positioning bio, featured AWS Architecture Blog summary card, recent writing preview, links to Resume and About | Active |
| `/writing` | Yes (`Writing`) | Chronological writing index displaying native essays and external publications with publisher badges | Active |
| `/about` | Yes (`About`) | Career background, technical focus areas, and privacy-safe contact links (`hi@sathishsoundharajan.com`, LinkedIn, GitHub) | Active |
| `/resume` | Yes (`Resume`) | Single-source structured HTML resume with print stylesheet and browser print button | Active |
| `/writing/<id>` | No | Individual native essay or canonical local summary page for an external publication | Active |
| `/rss.xml`, `/sitemap-index.xml`, `/llms.txt` | No | Build-generated feeds and AI crawler index | Active |
| `/404` | No | 404 page with embedded search trigger and links to core routes | Active |
| `/tags`, `/projects` | No | Topic tag archives and dedicated project write-ups | Deferred (omitted from routes and feeds until populated) |

### 3. Content Layer & Single-Source Data Contracts

*   **Unified `writing` Collection:** Uses Astro 5's Content Layer (`glob()` loader over plain Markdown files in `src/content/writing/`). Entries are keyed by `entry.id` and rendered via Astro 5's `render(entry)`. A discriminated Zod schema (`kind: 'native' | 'external'`) enforces normalized lowercase kebab-case tags, publication dates, and comment defaults (`true` for `native`, `false` for `external`, overridable per entry):
    *   `native`: Full local Markdown essay; canonical URL points to `https://sathishsoundharajan.com/writing/<id>`.
    *   `external`: Requires `externalUrl` and `publisher` (e.g., `"AWS Architecture Blog"`); Markdown body holds Sathish's structured summary and architectural takeaways. Hosting a local summary page enables Pagefind search, Open Graph link previews, and `/llms.txt` indexing, while `<link rel="canonical" href="<externalUrl>">` prevents duplicate-content SEO conflicts alongside an outbound link card.
*   **Single Query Gateway:** Pure filtering and sorting helpers live in an Astro-free module (unit-testable directly under Vitest), wrapped by a thin Astro collection gateway (`getPublishedWriting()`) that excludes `draft: true` entries in production builds and sorts newest-first. Every page and derived endpoint consumes only this gateway.
*   **Structured Resume Data:** Stored in one TypeScript module validated by a nested `.strict()` Zod schema forbidding `phone`, `streetAddress`, and `homeAddress` at every nesting level.

### 4. Visual Design System, Theme Engine & Print Styling

*   **Styling & Typography:** Built with Tailwind CSS v4 (Vite plugin + Typography plugin) using a minimalist single-column reading layout (`~65ch` measure, `1.65–1.75` line-height, consistent vertical spacing) and self-hosted Inter webfont paired with system monospace fallback (avoiding external font CDN requests). Code blocks use Astro's built-in Shiki dual themes (`github-light` / `github-dark`) mapped to class-based dark mode.
*   **Zero-FOUC Theme Engine:** A small static render-blocking `<script src="/theme-init.js"></script>` in `<head>` resolves saved theme preference or OS `prefers-color-scheme` before first paint. Serving it as a same-origin static file satisfies `script-src 'self'` with zero inline scripts and zero CSP SHA-256 hash maintenance. A header toggle updates theme state, persists user choice, and notifies Giscus via a DOM event.
*   **Print CSS & Navigation:** Dedicated `@media print` rules on `/resume` force high-contrast light colors, hide site chrome, and prevent mid-entry page breaks. Standard multi-page navigation is used (no View Transitions).

### 5. Search (Pagefind), Comments (Giscus) & Derived Endpoints

*   **Pagefind `Cmd/Ctrl + K` Search:** Native HTML `<dialog>` triggered by both a visible header button and `Cmd/Ctrl + K`, with `Esc` close and focus restoration. Lazy-loads the Pagefind runtime only on first open, normalizes indexed URLs to drop trailing slashes (preserving `/`), and shows a local preview notice when the index has not been built during `astro dev`. Main content containers on `/writing/<id>`, `/about`, and `/resume` opt into indexing (`data-pagefind-body`), excluding listing chrome and preventing duplicate listing-page matches.
*   **Giscus Comments:** Connects to GitHub Discussions on the main public repository with `data-mapping="pathname"`, `data-strict="1"` (preventing Discussion hijacking), `data-loading="lazy"`, and repo-root `giscus.json` origin lock (`https://sathishsoundharajan.com`). The component renders only when enabled on the entry, configured with non-empty Giscus repository/category IDs, built for production, and viewed on the canonical hostname.
*   **Derived Build-Time Outputs:**
    *   `/rss.xml` (`@astrojs/rss` with `trailingSlash: false`): Native entries link to `/writing/<id>`; external entries link directly to `externalUrl` (which also populates `<guid>`).
    *   `/sitemap-index.xml` (`@astrojs/sitemap`): Filters out `/404` and external-canonical `/writing/<id>` summary pages so Google Search Console receives only canonical local URLs.
    *   `/llms.txt`: Build-time plain-text endpoint conforming to `llmstxt.org`, generated directly from site config, resume summary, and `getPublishedWriting()`.

### 6. Unified Build & Offline QA Pipeline

All compile-time and post-build QA checks execute inside `npm run build` identically on the author's laptop and in Cloudflare Workers native Git builds:

```text
npm run build
  1. astro check                  (TypeScript + Astro 5 Content Layer schema check)
  2. astro build                  (Static HTML, CSS, RSS, sitemap, /llms.txt -> ./dist)
  3. pagefind --site dist         (Local pinned Pagefind binary -> ./dist/pagefind/)
  4. node scripts/verify-dist.mjs (Offline QA gate, target runtime < 2s — fails build on violation)
```

`scripts/verify-dist.mjs` enforces five zero-network invariants:
1.  **Pagefind integrity:** Verifies `dist/pagefind/pagefind.js` exists and the sum of `page_count` across all languages in `dist/pagefind/pagefind-entry.json` is `> 0`.
2.  **Internal link & anchor check:** Parses all built HTML and verifies every local `href`/`src` and `#id` anchor resolves to a built file or element (skipping external HTTP/HTTPS, `mailto:`, `tel:`, `data:`, and `javascript:` URIs).
3.  **Strict XML & `/llms.txt` integrity:** Validates `dist/rss.xml`, `dist/sitemap-index.xml`, and `dist/sitemap-0.xml` using a strict XML validator, and confirms `dist/llms.txt` is non-empty.
4.  **Draft leak prevention:** Parses YAML frontmatter recursively across `src/content/writing/**/*.md` for `draft: true` IDs and asserts zero matching routes or references appear in `dist/**/*.html`, `rss.xml`, `sitemap-*.xml`, `llms.txt`, or `pagefind/`.
5.  **Visible-text PII guard:** Extracts visible text from `dist/**/*.html` (stripping `<script>`, `<style>`, `<svg>`, `<noscript>`) and scans it alongside `dist/rss.xml` and `dist/llms.txt` for phone number and street-address patterns.

## Non-Functional Requirements

*   **Security & Edge Headers (`public/_headers`):** Applies `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, and a full `Content-Security-Policy` (`default-src 'self'`, `script-src 'self' 'wasm-unsafe-eval' https://giscus.app https://static.cloudflareinsights.com`, `style-src 'self' 'unsafe-inline'`, `font-src 'self'`, `img-src 'self' data:`, `connect-src 'self' https://cloudflareinsights.com`, `frame-src https://giscus.app`, `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`). Zero inline event handlers (`onclick`) are permitted.
*   **Performance & Caching:** Target Core Web Vitals: `LCP < 1.5s`, `CLS = 0`. `public/_headers` sets `Cache-Control: public, max-age=0, must-revalidate` on `/*` (so resume and writing updates take effect on the next client/edge revalidation), followed by `/_astro/*` detaching the inherited header (`! Cache-Control`) and setting `Cache-Control: public, max-age=31536000, immutable`.
*   **Public Repo Privacy Hygiene:** Unfinished private drafts stay outside Git in git-ignored `drafts-local/`; portrait images must have EXIF metadata stripped before commit; and an optional local pre-commit hook documented in `README.md` checks for PII before `git push`.
*   **Observability & Rollback:**
    *   Use **Cloudflare Web Analytics** (manual beacon injection when token is configured; disable Dashboard auto-injection to avoid CSP/duplicate conflicts) and **Google Search Console** to monitor traffic and HTTP 404 referrers (pure static assets do not generate Cloudflare Workers Logs).
    *   Configure one free external uptime monitor checking `https://sathishsoundharajan.com`, `www` 301 redirect, `/resume`, and `/rss.xml` (ensuring Cloudflare Bot Fight Mode does not block the monitor).
    *   **Rollback:** Immediate production rollback via Cloudflare Workers deployment history (which also tracks exact commit SHAs and timestamps), followed by `git revert` on `main`. Future URL renames use `public/_redirects`. Reverting DNS requires a quick nameserver edit in Porkbun (using an exported Cloudflare zone backup), with full cutover subject to NS TTL propagation.

## Risks, Limits & Mitigations

| Risk / Platform Limit | Impact | Mitigation |
| :--- | :--- | :--- |
| **Cloudflare Free-Tier Quotas** (3,000 build-min/month, 1 concurrent build, 20,000 static files, 25 MiB max file, 100 `_headers` / 2,000 `_redirects` rules) | Excessive builds or oversized media could stall deploys | Solo publishing uses <50 build-min/month; keep media compressed and static assets minimal; enforce `output: 'static'` with zero Worker scripts so requests never hit the 100k/day Worker compute cap. |
| **Public Git History Immutability** | Any phone number, street address, or private draft committed to Git stays public permanently even if build QA later fails | Keep private drafts in git-ignored `drafts-local/`; use nested `.strict()` resume schemas; document a local pre-commit PII check and Git `noreply` commit email in `README.md`; retain `verify-dist.mjs` as a downstream build cushion. |
| **Cloudflare Email Routing Inbound-Only & Drop Risk** | No mailbox storage (destination spam/DMARC rejections bounce silently), replying from a personal inbox exposes personal email, and public `hi@` invites spam | Publish SPF/DMARC anti-spoofing records (`p=quarantine`/`p=reject`) in Cloudflare DNS, verify end-to-end delivery from external corporate/Gmail accounts at launch, and upgrade to a two-way mailbox later if needed. |
| **External Link Rot (`aws.amazon.com`)** | Original publisher could move or remove the article URL | Local canonical summary page at `/writing/aws-lambda-response-streaming` preserves Sathish's own architectural summary and takeaways independently of external uptime. |
| **Giscus Public Discussions Spam / Slug Rename Orphaning** | Spam comments on a job-search site, or disconnected threads if a slug changes | Lock `giscus.json` to `https://sathishsoundharajan.com`, enforce `data-strict="1"`, bind to a dedicated GitHub Discussions category with email notifications enabled, and document Discussion title migration if a slug is ever renamed via `_redirects`. |

## Alternatives Considered

### Alternative A: Hugo Static Site Generator

*   **Pros:** Single compiled Go binary, fast build times, zero Node/npm dependency updates over multi-year maintenance windows.
*   **Cons:** Go HTML template syntax is less ergonomic for component composition, Tailwind CSS v4 integration, and future interactive UI islands or MDX posts.
*   **Reason for Rejection:** Astro 5 provides HTML-like component files rather than Go template syntax, zero-JS default output, and a straightforward path to optional MDX or interactive widgets later without migrating frameworks.

### Alternative B: Next.js (App Router)

*   **Pros:** Full React ecosystem and native full-stack/SSR capability inside the same repository.
*   **Cons:** Ships client-side React runtime overhead, adds framework upgrade churn, and risks pushing static pages onto metered compute tiers if SSR routes are accidentally enabled.
*   **Reason for Rejection:** Heavier and unnecessarily complex for a static, text-first personal website.

### Alternative C: Cloudflare Registrar Instead of Porkbun

*   **Pros:** At-cost `.com` renewal (~\$11.17/yr, saving ~\$0.65/yr) and single-vendor consolidation with Cloudflare DNS and hosting.
*   **Cons:** Enforces Cloudflare nameserver lock-in (cannot change nameservers without transferring the domain out) and concentrates registrar and hosting under one account with limited free-tier support.
*   **Reason for Rejection:** Keeping registration at Porkbun (~\$11.81/yr) while delegating authoritative DNS to Cloudflare Free DNS preserves registrar independence and allows changing DNS providers via a Porkbun nameserver edit (subject to TTL propagation) without a domain transfer.

### Alternative D: Cloudflare Pages Instead of Cloudflare Workers with Static Assets

*   **Pros:** Zero `wrangler.jsonc` configuration file required for simple static repositories.
*   **Cons:** Cloudflare recommends Workers with Static Assets for new projects, and Pages requires migration if edge endpoints (such as scheduled tasks or AI Q&A) are ever added.
*   **Reason for Rejection:** Cloudflare Workers with Static Assets provides the same free static-asset tier and native Git builds while aligning with Cloudflare's documented recommendation for new static sites.

### Alternative E: GitHub Actions CI + CD (`wrangler-action`)

*   **Pros:** Explicit multi-job separation (`verify-and-build` with zero secrets to `deploy` job), customizable workflow matrix, and native scheduled cron support.
*   **Cons:** Requires creating, scoping, storing, and rotating a long-lived `CLOUDFLARE_API_TOKEN` in GitHub Secrets, plus custom PR preview comment scripts and detached-HEAD branch plumbing.
*   **Reason for Rejection:** Cloudflare Workers native Git builds paired with `npm run build` running `scripts/verify-dist.mjs` enforces offline QA on every PR and `main` build with zero API tokens and zero GitHub Actions YAML to maintain in v1.

### Alternative F: Private GitHub Repository + Separate Public Comments Repo

*   **Pros:** Allows committing unfinished private drafts directly to Git branches without public visibility.
*   **Cons:** Giscus cannot bind to a private repository, forcing administration of a second public GitHub repository solely for Discussions and hiding the codebase from hiring managers reviewing Sathish's GitHub profile.
*   **Reason for Rejection:** Building in public from one public repository lets Giscus bind directly to main-repo Discussions and turns the repository itself into a public engineering artifact while private unfinished drafts stay outside Git in git-ignored `drafts-local/`.

### Alternative G: Direct Outbound Cards + Pagefind JS API Custom Records

*   **Pros:** One fewer click from search results to an external article such as the AWS Architecture Blog post.
*   **Cons:** Requires maintaining a custom post-build Node wrapper around Pagefind's JS API (`addCustomRecord`), produces no local summary page for Open Graph previews or `/llms.txt` excerpts, and offers no fallback context if an external link rots.
*   **Reason for Rejection:** Canonical local summary pages (`/writing/<id>` with `<link rel="canonical" href="<externalUrl>">`) unify native and external entries across Pagefind, RSS, and `/llms.txt` with zero custom Pagefind API scripting.

### Alternative H: Dual HTML + Manual or Headless-Browser PDF Resume

*   **Pros:** Provides a direct static `/resume.pdf` URL without clicking browser print.
*   **Cons:** Manual exports drift out of sync with `/resume` and risk leaking OS/file metadata or unredacted PII; headless Chromium PDF generation adds browser binary dependencies, font pinning, and slower builds.
*   **Reason for Rejection:** A single-source schema-validated HTML `/resume` with `@media print` CSS eliminates format drift and build complexity.

### Alternative I: Paid Two-Way Domain Email Hosting (Purelymail / Zoho / Fastmail)

*   **Pros:** Supports replying to recruiters directly from `hi@sathishsoundharajan.com` with aligned SPF, DKIM, and DMARC records.
*   **Cons:** Adds ~\$10–\$36/year in recurring email hosting cost and additional mailbox administration on Day 1.
*   **Reason for Rejection:** Deferred for v1: free Cloudflare Email Routing inbound forwarding to a personal inbox keeps recurring cost at ~\$11.81/year and can be upgraded later by updating MX/SPF/DKIM records in Cloudflare DNS.

## Future Improvements

*   **Scheduled External Link Watchdog:** Add a single-job weekly GitHub Actions cron workflow running `lychee` (excluding anti-bot domains like `linkedin.com`) to open a GitHub Issue on external link rot without blocking deploys.
*   **`/tags` Archives & `/projects` Collection:** Add `src/pages/tags/[...tag].astro` once `>= 2` published posts exist and `/projects` once dedicated project write-ups are ready.
*   **MDX & Monospace Webfont Upgrade:** Run `npx astro add mdx` and add `@fontsource/jetbrains-mono` only when essays require interactive widgets or heavy code-block typography.
*   **Two-Way Custom Domain Email:** Upgrade Cloudflare Email Routing to iCloud+ Custom Domain, Purelymail, or Zoho Mail Lite if outbound replies from `@sathishsoundharajan.com` become a priority.
*   **Site-Scoped AI Q&A Endpoint:** Use Cloudflare Workers (already the hosting runtime) to add an optional Q&A widget backed by `/llms.txt` once a larger archive of native writing exists.

--------------------------------------------------------------------------------

## Detailed Implementation Plan

All files below live under the repository root (`/Users/swathish/Workspaces/website`). Work is organized into four sequential, independently buildable phases so each phase ends with passing checks.

### Phase 1: Bootstrap, Configuration, Pure Schemas & Unit Tests

*Exit Gate:* `npm run check && npm test` exits `0`.

*   **`package.json` & `package-lock.json` (Create)** — *Build & Dependency Manifest.* Set `"type": "module"`, `"engines": { "node": ">=22.0.0" }`. Dependencies: `astro` (`^5`), `tailwindcss` (`^4`), `@tailwindcss/vite`, `@tailwindcss/typography`, `@astrojs/rss`, `@astrojs/sitemap`, `zod` (`^3`, matching Astro 5's internal Zod v3), `@fontsource-variable/inter`. DevDependencies: `@astrojs/check`, `typescript`, `pagefind`, `vitest`, `node-html-parser`, `fast-xml-parser`, `@biomejs/biome`. Scripts:
    *   `dev`: `astro dev`
    *   `check`: `astro check && biome check .`
    *   `test`: `vitest run`
    *   `build`: `astro check && astro build && pagefind --site dist && node scripts/verify-dist.mjs` *(wired after Phase 3 creates `verify-dist.mjs`; Phases 1–2 verify with `astro check && astro build`)*
    *   `preview`: `astro preview`
    *   `preview:full`: `npm run build && astro preview`
*   **`.nvmrc` (Create)** — *Runtime Pin.* Pin `22`.
*   **`.gitignore` (Create)** — *Ignored Paths.* Ignore `node_modules/`, `dist/`, `.astro/`, `.wrangler/`, `drafts-local/`, `.DS_Store`, and `.env*`.
*   **`tsconfig.json` (Create)** — *TypeScript Config.* Extend `astro/tsconfigs/strict`, map `@/*` to `./src/*`.
*   **`src/env.d.ts` (Create)** — *Astro Ambient Types.* Declare `/// <reference types="astro/client" />`.
*   **`vitest.config.ts` (Create)** — *Test Runner Config.* Resolve `@/*` alias to `./src/*` so plain `vitest run` executes Astro-free unit tests without loading Astro virtual modules.
*   **`biome.json` (Create)** — *Lint & Format Config.* Enable `vcs: { enabled: true, clientKind: "git", useIgnoreFile: true }` (preventing linting of `dist/` and `.astro/`) and add `overrides` for `**/*.astro` disabling `correctness/noUnusedImports` and `correctness/noUnusedVariables` (leaving `.astro` template diagnostics to `astro check`).
*   **`astro.config.mjs` (Create)** — *Astro Configuration.* Set `site: 'https://sathishsoundharajan.com'`, `trailingSlash: 'never'`, `output: 'static'`, register `@tailwindcss/vite` under `vite.plugins`, register `@astrojs/sitemap` with a `filter` callback excluding `/404` and external-canonical slugs (detected by reading `src/content/writing/*.md` files with `kind: external`), and configure `markdown.shikiConfig.themes: { light: 'github-light', dark: 'github-dark' }`.
*   **`wrangler.jsonc` (Create)** — *Cloudflare Workers Static Assets Config.* Configure `name: "sathishsoundharajan-com"`, `compatibility_date: "2026-12-30"`, `workers_dev: false`, `preview_urls: true`, and `"assets": { "directory": "./dist", "not_found_handling": "404-page", "html_handling": "drop-trailing-slash" }`. No `main` Worker entrypoint is declared so all requests are served as static assets without invoking a Worker script.
*   **`giscus.json` (Create)** — *Comment Origin Lock.* Restrict embedding to `"origins": ["https://sathishsoundharajan.com"]` with `"defaultCommentOrder": "oldest"`.
*   **`public/theme-init.js` (Create)** — *Synchronous Pre-Paint Theme Script.* Resolves `localStorage.getItem('theme')` or `window.matchMedia('(prefers-color-scheme: dark)').matches`, sets `.dark` and `data-theme="light|dark"` on `document.documentElement`, and sets `colorScheme` before first paint.
*   **`public/_headers` (Create)** — *Edge Cache & Security Headers.* Define `/*` first (`Cache-Control: public, max-age=0, must-revalidate`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, and full `Content-Security-Policy`: `default-src 'self'; script-src 'self' 'wasm-unsafe-eval' https://giscus.app https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self' https://cloudflareinsights.com; frame-src https://giscus.app; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'`), followed by `/_astro/*` with `! Cache-Control` and `Cache-Control: public, max-age=31536000, immutable`.
*   **`public/_redirects` (Create)** — *URL Redirect Registry.* Comment starter for future slug renames.
*   **`public/robots.txt` (Create)** — *Crawler Directives.* Allow crawling and point `Sitemap:` to `https://sathishsoundharajan.com/sitemap-index.xml`.
*   **`public/favicon.svg` (Create)** — *Brand Icon.* SVG monogram (`SKS`) supporting light and dark color schemes via `@media (prefers-color-scheme: dark)`.
*   **`src/config/site.ts` (Create)** — *Site & Navigation Manifest.* Typed `SiteConfig` interface (`author`, `title`, `description`, `email: 'hi@sathishsoundharajan.com'`, `social: { github, linkedin }` with clearly marked `TODO` placeholders until Sathish supplies exact handles, `nav: ReadonlyArray<{ label: string; href: string }>` containing `/`, `/writing`, `/about`, `/resume`, `giscus: { repo, repoId, category, categoryId }` initialized to empty strings until GitHub Discussions is configured, and `cfAnalyticsToken: ''`). Canonical origin is read from `Astro.site` rather than duplicated here.
*   **`src/lib/writing-schema.ts` (Create)** — *Astro-Free Writing Schema.* Exports `TAG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/` and `writingSchema` (discriminated Zod union on `kind: 'native' | 'external'`, using `z.coerce.date()` for `publishedAt`/`updatedAt`, `draft` default `false`, `featured` default `false`, `comments` default `true` for `native` and `false` for `external`, and required `externalUrl` + `publisher` for `external`).
*   **`src/lib/writing-utils.ts` (Create)** — *Astro-Free Content Helpers.* Exports `filterPublishedWriting(entries, isProd)`, `getFeaturedWriting(entries)`, and `getWritingHref(entry)` (always returning `/writing/${entry.id}`).
*   **`src/content.config.ts` (Create)** — *Astro 5 Content Layer Registration.* Defines `writing` collection with `glob({ pattern: '**/*.md', base: './src/content/writing' })` and `schema: writingSchema`.
*   **`src/lib/content.ts` (Create)** — *Astro Collection Gateway.* Wraps `getCollection('writing')` through `filterPublishedWriting(..., import.meta.env.PROD)` and re-exports pure helpers from `writing-utils.ts`.
*   **`src/data/resume.ts` (Create)** — *Single-Source Privacy-Safe Resume Data.* Exports nested `.strict()` Zod schemas (`ContactSchema`, `ExperienceItemSchema`, `PublicationSchema`, `SkillGroupSchema`, `EducationItemSchema`, and root `ResumeSchema`—rejecting `phone`, `streetAddress`, and `homeAddress` at every level) and validated `RESUME_DATA` seeded with verified Day-1 facts (Sathish Kumar Soundharajan, Samsung e-commerce / June 2026 AWS Architecture Blog publication, `hi@sathishsoundharajan.com`) plus clearly labeled `TODO` placeholders for prior employers, dates, and education to fill before live launch.
*   **`src/content/writing/aws-lambda-response-streaming.md` (Create)** — *Day-1 External Publication Entry.* Frontmatter (`kind: 'external'`, `publisher: 'AWS Architecture Blog'`, `externalUrl: 'https://aws.amazon.com/blogs/architecture/how-samsung-achieved-real-time-pricing-with-aws-lambda-response-streaming/'`, `publishedAt: 2026-06-01`, `featured: true`, `tags: ['aws', 'lambda', 'distributed-systems', 'architecture']`) plus author summary of Samsung's stateless Bulk Arbitration Engine, CloudFront + Lambda Response Streaming chunking, and >6 MB payload handling.
*   **`tests/content.test.ts` & `tests/resume.test.ts` (Create)** — *Phase 1 Unit Tests.* Test `writingSchema` (native/external validation, `comments` defaults and overrides, tag regex rejection, `z.coerce.date()`), `filterPublishedWriting` (draft exclusion in prod, newest-first sort), `getWritingHref`, and nested `.strict()` PII key rejection (`phone`, `contact.phone`, `streetAddress`) on `ResumeSchema`.

### Phase 2: Styles, Layouts, Interactive Components, Pages & Derived Endpoints

*Exit Gate:* `npm run check && npx astro build && npx pagefind --site dist` exits `0`.

*   **`src/styles/global.css` (Create)** — *Tailwind v4 Theme, Shiki Dark Mode & Print Stylesheet.* Imports `@fontsource-variable/inter` and `tailwindcss`; registers `@plugin "@tailwindcss/typography";` and `@custom-variant dark (&:where(.dark, .dark *));`; maps `--font-sans` to `'Inter Variable', system-ui, sans-serif` and `--font-mono` to system monospace in `@theme`; defines WCAG AA semantic tokens for light (`--bg: #FAF9F7`, `--surface: #FFFFFF`, `--text: #18181B`, `--text-muted: #52525B`, `--border: #E4E4E7`, `--accent: #1D4ED8`) and dark (`--bg: #111315`, `--surface: #181B1F`, `--text: #EDEDEF`, `--text-muted: #A1A1AA`, `--border: #27272A`, `--accent: #60A5FA`); maps `html.dark .astro-code, html.dark .astro-code span` to `var(--shiki-dark)` / `var(--shiki-dark-bg)` (`!important`); enforces `65ch` prose measure, `:focus-visible` outlines, and `@media print` rules hiding `[data-no-print]` and preventing mid-entry page breaks.
*   **`src/layouts/BaseLayout.astro` (Create)** — *Root Page Layout.* Props: `title`, `description`, `canonicalUrl?`, `ogType?`, `pagefindBody?: boolean`. Computes default canonical URL from `Astro.site` + normalized pathname (`https://sathishsoundharajan.com` for `/`, trailing-slash-stripped otherwise); renders Open Graph and Twitter metadata, RSS autodiscovery link, `<script src="/theme-init.js"></script>` in `<head>`, skip-to-content link, `Header`, `<main id="main-content" data-pagefind-body={pagefindBody ? '' : undefined}>`, `Footer`, `SearchModal`, and optional manual Cloudflare Web Analytics beacon when `SITE_CONFIG.cfAnalyticsToken` is non-empty.
*   **`src/components/Header.astro`, `Footer.astro`, `ThemeToggle.astro`, `WritingListItem.astro` (Create)** — *Site Chrome & List Row.* Marked `data-pagefind-ignore` and `data-no-print` where appropriate; `Header` renders `SITE_CONFIG.nav` with `aria-current="page"`, `[data-open-search]` button (`aria-keyshortcuts="Meta+K Control+K"`), and `ThemeToggle`; `ThemeToggle` updates `.dark`, `data-theme`, `localStorage`, `aria-pressed`, and dispatches `CustomEvent('theme-change', { detail: { theme } })`; `WritingListItem` renders formatted date, title link via `getWritingHref(entry)`, description, and publisher badge for external entries.
*   **`src/components/SearchModal.astro` (Create)** — *Pagefind Native `<dialog>` Modal.* Opens on `Cmd/Ctrl + K` or any `[data-open-search]` click; lazy-imports Pagefind via runtime string + `/* @vite-ignore */` (`const pagefindPath = '/pagefind/pagefind.js'; await import(/* @vite-ignore */ pagefindPath)`) with typed result interfaces; strips trailing slashes from result URLs (preserving `/`); renders a dev-mode message pointing to `npm run preview:full` when the index is absent; supports `ArrowUp`/`ArrowDown`/`Enter`/`Esc` and restores focus on close.
*   **`src/components/Comments.astro` (Create)** — *Hardened Giscus Embed.* Props: `enabled: boolean`. Renders container only when `enabled && import.meta.env.PROD` and all four `SITE_CONFIG.giscus` fields (`repo`, `repoId`, `category`, `categoryId`) are non-empty. Client bundled `<script>` verifies `window.location.hostname === 'sathishsoundharajan.com'` before injecting `https://giscus.app/client.js` with `data-mapping="pathname"`, `data-strict="1"`, `data-loading="lazy"`, and current `data-theme`, then forwards `theme-change` events via `iframe.giscus-frame` `postMessage({ giscus: { setConfig: { theme } } }, 'https://giscus.app')`.
*   **`src/pages/index.astro`, `writing/index.astro`, `writing/[slug].astro`, `about.astro`, `resume.astro`, `404.astro` (Create)** — *Static Routes.*
    *   `index.astro` (`pagefindBody={false}`): bio intro, featured AWS Architecture Blog summary card, recent writing preview, links to `/resume` and `/about`.
    *   `writing/index.astro` (`pagefindBody={false}`): chronological `WritingListItem` list.
    *   `writing/[slug].astro` (`pagefindBody={true}`): `getStaticPaths()` maps `params: { slug: entry.id }` from `getPublishedWriting()`, renders via `render(entry)`, sets `canonicalUrl = entry.data.kind === 'external' ? entry.data.externalUrl : undefined`, renders outbound link card for `external` entries, displays tag chips, and mounts `<Comments enabled={entry.data.comments} />`.
    *   `about.astro` (`pagefindBody={true}`): career background, focus areas, privacy-safe contact links.
    *   `resume.astro` (`pagefindBody={true}`): renders `RESUME_DATA` with a `[data-no-print]` print button wired via an Astro-bundled `<script>` (`addEventListener('click', () => window.print())`, zero inline `onclick`).
    *   `404.astro` (`pagefindBody={false}`): 404 screen with `[data-open-search]` trigger and links to `/`, `/writing`, `/resume`, and `/about`.
*   **`src/pages/rss.xml.ts` & `src/pages/llms.txt.ts` (Create)** — *Derived Build-Time Endpoints.*
    *   `rss.xml.ts`: calls `rss({ title, description, site: context.site, trailingSlash: false, items })` pulling `getPublishedWriting()`, setting `link` to `entry.data.externalUrl` for `external` entries and `/writing/${entry.id}` for `native` entries (auto-populating `<guid>` without `customData`).
    *   `llms.txt.ts`: returns `Content-Type: text/plain; charset=utf-8` in `llmstxt.org` format listing bio, core pages, resume summary, and published writing (including both local summary URL and `externalUrl` for external entries).

### Phase 3: Offline QA Verifier, Verifier Tests & Full Build Wiring

*Exit Gate:* `npm test && npm run build` exits `0`.

*   **`scripts/verify-dist.mjs` (Create)** — *Offline Post-Build Verifier.* Exports `verifyPagefind(distDir)`, `verifyInternalLinks(distDir)`, `verifyXmlAndLlms(distDir)`, `verifyNoDraftLeaks(distDir, contentDir)`, `verifyNoPii(distDir)`, and `verifyDist({ distDir, contentDir })` with a main-module CLI guard (`import.meta.url === pathToFileURL(process.argv[1]).href`):
    1.  `verifyPagefind`: asserts `dist/pagefind/pagefind.js` exists and `Object.values(entry.languages ?? {}).reduce((s, l) => s + (l.page_count ?? 0), 0) > 0` in `dist/pagefind/pagefind-entry.json`.
    2.  `verifyInternalLinks`: parses `dist/**/*.html` with `node-html-parser`, checks `a[href]`, `link[href]`, `img[src]`, `script[src]`, `source[src]`, skips `http:`, `https:`, `mailto:`, `tel:`, `data:`, `javascript:`, `//`, resolves relative/root-relative paths against `<path>`, `<path>.html`, or `<path>/index.html`, and checks `#id` anchors.
    3.  `verifyXmlAndLlms`: validates `dist/rss.xml`, `dist/sitemap-index.xml`, and `dist/sitemap-0.xml` with `fast-xml-parser` (`XMLValidator.validate()`), and checks `dist/llms.txt` is non-empty.
    4.  `verifyNoDraftLeaks`: recursively scans `src/content/writing/**/*.md` YAML frontmatter (`---` fences) for `draft: true` IDs and asserts zero matching built routes or slug references exist in `dist/**/*.html`, `rss.xml`, `sitemap-*.xml`, `llms.txt`, and `pagefind/`.
    5.  `verifyNoPii`: extracts visible text from `dist/**/*.html` (removing `<script>`, `<style>`, `<svg>`, `<noscript>`) and scans visible HTML text, `dist/rss.xml`, and `dist/llms.txt` against phone-number and street-address regexes.
*   **`tests/verify-dist.test.ts` (Create)** — *Verifier Unit Tests.* Tests happy-path fixture directory plus failing fixtures for `page_count === 0`, broken internal links, missing hash anchors, malformed XML, empty `llms.txt`, leaked draft slugs (in HTML and feeds), and phone/street-address PII matches.

### Phase 4: Operations Runbook & Browser/Accessibility Verification

*Exit Gate:* `npm run check && npm test && npm run build` exits `0` and all local browser/print checks pass.

*   **`README.md` (Create)** — *Authoring & Operations Runbook.* Grouped into three concise sections:
    *   *Local Authoring & Privacy:* `npm run dev`, `npm run check`, `npm test`, `npm run preview:full`, adding native/external Markdown posts, updating `src/data/resume.ts`, keeping private drafts in git-ignored `drafts-local/`, using a GitHub `noreply` commit email, and an optional local pre-commit PII `grep` check.
    *   *DNS & Cloudflare Workers Deployment:* Porkbun to Cloudflare Free DNS delegation (disabling DNSSEC before NS update, re-enabling DNSSEC and auditing CAA post-cutover, exporting zone backup), connecting the public repo to Cloudflare Workers Git Builds (`npm run build`), binding apex custom domain, adding a proxied `AAAA 100::` record + 301 Redirect Rule for `www` to apex, configuring Cloudflare Email Routing (`hi@sathishsoundharajan.com`) with SPF/DMARC anti-spoofing records, and verifying `X-Robots-Tag: noindex` on PR previews via `curl -I`.
    *   *Comments, Observability & Rollback:* Enabling GitHub Discussions + populating Giscus IDs in `src/config/site.ts`, enabling Cloudflare Web Analytics (manual token, Dashboard auto-injection off), registering Google Search Console, setting up a free external uptime monitor (verifying Bot Fight Mode allows it), and rolling back via Cloudflare Workers deployment history + `git revert` or `public/_redirects`.

### Verification Plan

*   **Static Analysis & Formatting:** Confirm `npm run check` (`astro check && biome check .`) exits `0` with zero TypeScript, schema, or lint errors.
*   **Unit Tests:** Confirm all suites in `tests/content.test.ts`, `tests/resume.test.ts`, and `tests/verify-dist.test.ts` pass via `npm test`.
*   **Production Build & Offline QA Gate:** Confirm `npm run build` (`astro check && astro build && pagefind --site dist && node scripts/verify-dist.mjs`) exits `0` and verifies Pagefind language `page_count > 0`, zero broken internal links/anchors, valid RSS and sitemap XML, non-empty `/llms.txt`, zero draft leaks, and zero visible-text PII matches.
*   **Local Browser & Accessibility QA (via `npm run preview:full` and Chrome DevTools):**
    *   Confirm `/`, `/writing`, `/writing/aws-lambda-response-streaming`, `/about`, `/resume`, and `/404` render with zero console or CSP violations.
    *   Confirm `Cmd/Ctrl + K` and the header Search button open `<dialog>`, query `"Lambda"` returns `/writing/aws-lambda-response-streaming`, and `Esc` restores focus.
    *   Confirm light/dark toggle persists across hard reload with zero theme flash on load and meets WCAG AA contrast (`>= 4.5:1` text, `>= 3:1` controls).
    *   Confirm `/resume` print preview hides `[data-no-print]` chrome, clips no text, leaves no orphaned section headings, and adds no blank trailing page.
*   **Post-Deploy Cutover Checks:**
    *   Confirm `https://sathishsoundharajan.com` returns HTTP 200 with valid Cloudflare Universal SSL (`Full (strict)`).
    *   Confirm `https://www.sathishsoundharajan.com` returns HTTP 301 to `https://sathishsoundharajan.com`.
    *   Confirm a PR preview URL returns `X-Robots-Tag: noindex` via `curl -I`.
    *   Confirm `/_astro/*` returns a single `Cache-Control: public, max-age=31536000, immutable` header and HTML/`/rss.xml`/`/llms.txt` return `Cache-Control: public, max-age=0, must-revalidate`.
    *   Confirm inbound email sent from an external account to `hi@sathishsoundharajan.com` arrives at the forwarded inbox.

--------------------------------------------------------------------------------

*Drafted with EGM*
