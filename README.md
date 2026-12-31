# sathishsoundharajan.com

Minimalist static personal engineering website and technical writing archive for Sathish Kumar Soundharajan. Built with **Astro 5**, **Tailwind CSS v4**, **Pagefind**, and **Giscus**, deployed via **Cloudflare Workers with Static Assets** (`wrangler.jsonc`) using Cloudflare's native Git builds.

## 1. Local Authoring & Privacy

Requires **Node.js 22+** (see `.nvmrc`).

```bash
npm install          # install dependencies
npm run dev          # local Astro dev server (http://localhost:4321)
npm run check        # astro check + Biome lint/format check
npm test             # run Vitest unit suites
npm run build        # full build + Pagefind indexing + offline QA verifier
npm run preview:full # build + serve production output locally (tests Pagefind Cmd+K)
```

### Adding Writing

Create a Markdown file in `src/content/writing/<slug>.md`.

**Native essay:**

```markdown
---
kind: native
title: Your Essay Title
description: Concise summary shown on listings, RSS, and meta tags.
publishedAt: 2026-09-01
tags:
  - distributed-systems
  - aws
---

Article body in Markdown...
```

**External publication (canonical local summary page):**

```markdown
---
kind: external
title: External Article Title
description: Summary of the article and architectural takeaways.
publishedAt: 2026-06-01
publisher: AWS Architecture Blog
externalUrl: https://aws.amazon.com/blogs/architecture/...
featured: true
tags:
  - aws
  - lambda
---

Structured author summary and key takeaways...
```

### Updating Resume & Protecting Privacy in a Public Repo

- Edit `src/data/resume.ts` (validated by nested `.strict()` Zod schemas forbidding `phone`, `streetAddress`, and `homeAddress`).
- Replace `TODO` placeholders in `src/config/site.ts` (GitHub/LinkedIn URLs) and `src/data/resume.ts` (location, title/dates, education) before live cutover.
- **Public Git hygiene:** Keep unfinished private drafts outside Git inside git-ignored `drafts-local/`. Configure Git to use your GitHub `noreply` commit email (`git config user.email "<id>+<user>@users.noreply.github.com"`). Strip EXIF metadata from any portrait images before committing.
- **Optional local pre-commit PII check** (run before pushing):

```bash
cat <<'EOF' > .git/hooks/pre-commit
#!/usr/bin/env sh
if git diff --cached -U0 | grep -E '^\+.*(\(?[0-9]{3}\)?[-. ][0-9]{3}[-. ][0-9]{4}|streetAddress|homeAddress)'; then
  echo "Blocked commit: potential phone number or street address detected." >&2
  exit 1
fi
EOF
chmod +x .git/hooks/pre-commit
```

## 2. DNS & Cloudflare Workers Deployment

1. **Porkbun to Cloudflare Free DNS Delegation:**
   - Add `sathishsoundharajan.com` to a free Cloudflare account and copy Cloudflare's assigned nameservers.
   - In Porkbun, **disable DNSSEC first** so resolution does not break during cutover, then replace Porkbun's nameservers with Cloudflare's nameservers.
   - After Cloudflare activates the zone, re-enable DNSSEC in Cloudflare (copy the DS record back into Porkbun), audit any inherited CAA records, and export a DNS zone file backup.
2. **Connect Public GitHub Repo to Cloudflare Workers Git Builds:**
   - Create a Worker connected to this repository with build command `npm run build` and deploy via `wrangler.jsonc` (`assets.directory: "./dist"`, `workers_dev: false`, `preview_urls: true`).
   - Bind custom domain `sathishsoundharajan.com` directly in the Worker's **Domains & Routes** settings (Cloudflare auto-provisions the apex DNS record) and set SSL/TLS to **Full (strict)**.
   - Add a proxied placeholder DNS record on `www` (`AAAA` `www` `100::`, proxied) and create a Cloudflare **Redirect Rule** returning HTTP `301` from `https://www.sathishsoundharajan.com/*` to `https://sathishsoundharajan.com/${1}`.
3. **Cloudflare Email Routing (`hi@sathishsoundharajan.com`):**
   - Enable **Email Routing** in Cloudflare DNS and forward `hi@sathishsoundharajan.com` to your personal inbox.
   - Add SPF and DMARC (`_dmarc` TXT record with `p=quarantine` or `p=reject`) to prevent domain spoofing, and test delivery from an external email account.
4. **Post-Deploy Verification:**
   - Confirm `https://sathishsoundharajan.com` returns `200`, `https://www.sathishsoundharajan.com` returns `301`, a PR preview URL returns `X-Robots-Tag: noindex` (`curl -I`), `/_astro/*` returns a single `immutable` `Cache-Control` header, and `/rss.xml` + `/llms.txt` return `200` with `must-revalidate`.

## 3. Comments, Observability & Rollback

- **Giscus Comments:** Enable **GitHub Discussions** on the public repository with a dedicated `Announcements` or `Comments` category, generate IDs at [giscus.app](https://giscus.app), and populate `SITE_CONFIG.giscus` in `src/config/site.ts`. Comments load only in production on `sathishsoundharajan.com` with `data-strict="1"` and `giscus.json` origin lock. Enable GitHub Discussions email notifications for moderation.
- **Analytics & Search Console:** Set `SITE_CONFIG.cfAnalyticsToken` to enable cookie-less Cloudflare Web Analytics (disable Dashboard auto-injection so the CSP stays synchronized). Register `https://sathishsoundharajan.com` in Google Search Console to monitor indexing and 404 referrers (pure static assets do not emit Cloudflare Workers Logs).
- **Uptime Monitoring:** Configure a free external monitor (e.g., UptimeRobot) for `https://sathishsoundharajan.com`, `www` 301, `/resume`, and `/rss.xml`; verify Cloudflare Bot Fight Mode does not block the monitor.
- **Rollback:**
  - *Immediate site rollback:* Roll back to a previous version in Cloudflare Workers deployment history, then run `git revert <sha>` on `main` to keep Git aligned.
  - *Renamed writing URLs:* Add a `301` line to `public/_redirects` and rename the corresponding GitHub Discussion title if preserving Giscus threads.
  - *DNS rollback:* Restore your exported zone records and switch nameservers back in Porkbun (cutover depends on NS TTL propagation).
