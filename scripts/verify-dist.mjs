import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import zlib from 'node:zlib';
import { XMLParser } from 'fast-xml-parser';
import { parse as parseHtml } from 'node-html-parser';

const SKIP_SCHEMES = /^(?:https?:|mailto:|tel:|data:|javascript:|\/\/)/i;
const PHONE_REGEX = /(?<!\d)(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}(?!\d)/;
const STREET_REGEX =
  /\b\d{1,5}\s+[A-Z][a-zA-Z0-9.'-]+(?:\s+[A-Z][a-zA-Z0-9.'-]+){0,3}\s+(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Lane|Ln|Court|Ct|Way|Terrace|Parkway|Pkwy|Circle|Cir)\.?\b/;

/**
 * @param {string} dir
 * @param {(fullPath: string) => boolean} predicate
 * @returns {string[]}
 */
function walkFiles(dir, predicate) {
  /** @type {string[]} */
  const results = [];
  if (!fs.existsSync(dir)) return results;

  /** @param {string} current */
  function visit(current) {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        visit(fullPath);
      } else if (predicate(fullPath)) {
        results.push(fullPath);
      }
    }
  }

  visit(dir);
  return results;
}

/**
 * @param {string} distDir
 * @returns {string[]}
 */
export function verifyPagefind(distDir) {
  /** @type {string[]} */
  const errors = [];
  const jsPath = path.join(distDir, 'pagefind', 'pagefind.js');
  const entryPath = path.join(distDir, 'pagefind', 'pagefind-entry.json');

  if (!fs.existsSync(jsPath)) {
    errors.push(`Missing Pagefind runtime: ${jsPath}`);
  }
  if (!fs.existsSync(entryPath)) {
    errors.push(`Missing Pagefind entry manifest: ${entryPath}`);
    return errors;
  }

  try {
    const manifest = JSON.parse(fs.readFileSync(entryPath, 'utf8'));
    const languages = Object.values(manifest.languages ?? {});
    const totalPages = languages.reduce(
      (sum, lang) => sum + (typeof lang?.page_count === 'number' ? lang.page_count : 0),
      0,
    );
    if (totalPages <= 0) {
      errors.push(`Pagefind indexed 0 pages in ${entryPath}`);
    }
  } catch (err) {
    errors.push(`Invalid Pagefind manifest JSON (${entryPath}): ${String(err)}`);
  }

  return errors;
}

/**
 * @param {string} distDir
 * @param {string} fromHtmlFile
 * @param {string} rawTarget
 * @returns {string | null}
 */
function resolveLocalTarget(distDir, fromHtmlFile, rawTarget) {
  const withoutQuery = rawTarget.split('?')[0];
  if (!withoutQuery || withoutQuery === '/') {
    const rootIndex = path.join(distDir, 'index.html');
    return fs.existsSync(rootIndex) ? rootIndex : null;
  }

  const normalizedPath = withoutQuery.startsWith('/')
    ? path.join(distDir, withoutQuery.replace(/^\/+/, ''))
    : path.resolve(path.dirname(fromHtmlFile), withoutQuery);

  const distResolved = path.resolve(distDir);
  if (!normalizedPath.startsWith(distResolved)) {
    return null;
  }

  if (fs.existsSync(normalizedPath) && fs.statSync(normalizedPath).isFile()) {
    return normalizedPath;
  }
  if (fs.existsSync(`${normalizedPath}.html`)) {
    return `${normalizedPath}.html`;
  }
  const indexCandidate = path.join(normalizedPath, 'index.html');
  if (fs.existsSync(indexCandidate)) {
    return indexCandidate;
  }
  return null;
}

/**
 * @param {string} distDir
 * @returns {string[]}
 */
export function verifyInternalLinks(distDir) {
  /** @type {string[]} */
  const errors = [];
  const htmlFiles = walkFiles(distDir, (p) => p.endsWith('.html'));
  /** @type {Map<string, Set<string>>} */
  const idCache = new Map();

  /** @param {string} htmlFile */
  function getIds(htmlFile) {
    const cached = idCache.get(htmlFile);
    if (cached) return cached;
    const root = parseHtml(fs.readFileSync(htmlFile, 'utf8'));
    const ids = new Set();
    for (const el of root.querySelectorAll('[id]')) {
      const id = el.getAttribute('id');
      if (id) ids.add(id);
    }
    idCache.set(htmlFile, ids);
    return ids;
  }

  const selectors = [
    ['a[href]', 'href'],
    ['link[href]', 'href'],
    ['img[src]', 'src'],
    ['script[src]', 'src'],
    ['source[src]', 'src'],
  ];

  for (const htmlFile of htmlFiles) {
    const relSource = path.relative(distDir, htmlFile);
    const root = parseHtml(fs.readFileSync(htmlFile, 'utf8'));

    for (const [selector, attr] of selectors) {
      for (const el of root.querySelectorAll(selector)) {
        const raw = el.getAttribute(attr)?.trim();
        if (!raw || SKIP_SCHEMES.test(raw)) continue;

        const [pathPart, hashPart] = raw.split('#');
        const targetFile =
          pathPart === '' ? htmlFile : resolveLocalTarget(distDir, htmlFile, pathPart);

        if (!targetFile) {
          errors.push(`Broken internal ${attr} "${raw}" in ${relSource}`);
          continue;
        }

        if (hashPart && targetFile.endsWith('.html')) {
          const decodedHash = decodeURIComponent(hashPart);
          if (!getIds(targetFile).has(decodedHash)) {
            errors.push(`Missing anchor "#${decodedHash}" referenced by "${raw}" in ${relSource}`);
          }
        }
      }
    }
  }

  return errors;
}

/**
 * @param {string} distDir
 * @returns {string[]}
 */
export function verifyXmlAndLlms(distDir) {
  /** @type {string[]} */
  const errors = [];
  const xmlFiles = ['rss.xml', 'sitemap-index.xml', 'sitemap-0.xml'];

  const xmlParser = new XMLParser();
  for (const fileName of xmlFiles) {
    const fullPath = path.join(distDir, fileName);
    if (!fs.existsSync(fullPath)) {
      errors.push(`Missing required XML file: ${fileName}`);
      continue;
    }
    const content = fs.readFileSync(fullPath, 'utf8');
    try {
      xmlParser.parse(content, true);
    } catch (err) {
      errors.push(
        `Malformed XML in ${fileName}: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  const llmsPath = path.join(distDir, 'llms.txt');
  if (!fs.existsSync(llmsPath)) {
    errors.push('Missing required file: llms.txt');
  } else if (fs.readFileSync(llmsPath, 'utf8').trim().length === 0) {
    errors.push('llms.txt is empty');
  }

  return errors;
}

/**
 * @param {string} distDir
 * @param {string} contentDir
 * @returns {string[]}
 */
export function verifyNoDraftLeaks(distDir, contentDir) {
  /** @type {string[]} */
  const errors = [];
  const mdFiles = walkFiles(contentDir, (p) => p.endsWith('.md'));
  /** @type {string[]} */
  const draftIds = [];

  for (const mdFile of mdFiles) {
    const raw = fs.readFileSync(mdFile, 'utf8');
    const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!fmMatch) continue;
    if (/^\s*draft:\s*true\s*$/m.test(fmMatch[1])) {
      const id = path
        .relative(contentDir, mdFile)
        .replace(/\\/g, '/')
        .replace(/\.md$/, '')
        .toLowerCase();
      draftIds.push(id);
    }
  }

  if (draftIds.length === 0) return errors;

  const inspectableFiles = walkFiles(
    distDir,
    (p) =>
      p.endsWith('.html') ||
      p.endsWith('.xml') ||
      p.endsWith('llms.txt') ||
      (p.includes(`${path.sep}pagefind${path.sep}`) &&
        (p.endsWith('.json') || p.endsWith('.pf_fragment'))),
  );

  /** @param {string} filePath */
  function readInspectableText(filePath) {
    if (filePath.endsWith('.pf_fragment')) {
      const buf = fs.readFileSync(filePath);
      if (buf.length >= 2 && buf[0] === 0x1f && buf[1] === 0x8b) {
        return zlib.gunzipSync(buf).toString('utf8');
      }
      return buf.toString('utf8');
    }
    return fs.readFileSync(filePath, 'utf8');
  }

  for (const draftId of draftIds) {
    const routeDir = path.join(distDir, 'writing', draftId, 'index.html');
    const routeFile = path.join(distDir, 'writing', `${draftId}.html`);
    if (fs.existsSync(routeDir) || fs.existsSync(routeFile)) {
      errors.push(`Draft route leaked into dist for slug "${draftId}"`);
    }

    const needle = `/writing/${draftId}`;
    for (const file of inspectableFiles) {
      if (file === routeDir || file === routeFile) continue;
      const text = readInspectableText(file);
      if (text.includes(needle)) {
        errors.push(`Draft reference "${needle}" leaked in ${path.relative(distDir, file)}`);
      }
    }
  }

  return errors;
}

/**
 * @param {string} distDir
 * @returns {string[]}
 */
export function verifyNoPii(distDir) {
  /** @type {string[]} */
  const errors = [];
  const htmlFiles = walkFiles(distDir, (p) => p.endsWith('.html'));

  for (const htmlFile of htmlFiles) {
    const root = parseHtml(fs.readFileSync(htmlFile, 'utf8'));
    for (const el of root.querySelectorAll('script, style, svg, noscript')) {
      el.remove();
    }
    const visibleText = root.text;
    const rel = path.relative(distDir, htmlFile);
    if (PHONE_REGEX.test(visibleText)) {
      errors.push(`Potential phone number PII detected in visible text of ${rel}`);
    }
    if (STREET_REGEX.test(visibleText)) {
      errors.push(`Potential street address PII detected in visible text of ${rel}`);
    }
  }

  for (const textFile of ['rss.xml', 'llms.txt']) {
    const fullPath = path.join(distDir, textFile);
    if (!fs.existsSync(fullPath)) continue;
    const text = fs.readFileSync(fullPath, 'utf8');
    if (PHONE_REGEX.test(text)) {
      errors.push(`Potential phone number PII detected in ${textFile}`);
    }
    if (STREET_REGEX.test(text)) {
      errors.push(`Potential street address PII detected in ${textFile}`);
    }
  }

  return errors;
}

/**
 * @param {string} distDir
 * @returns {string[]}
 */
export function verifyNoInlineScripts(distDir) {
  /** @type {string[]} */
  const errors = [];
  const htmlFiles = walkFiles(distDir, (p) => p.endsWith('.html'));

  for (const htmlFile of htmlFiles) {
    const root = parseHtml(fs.readFileSync(htmlFile, 'utf8'));
    const rel = path.relative(distDir, htmlFile);
    for (const script of root.querySelectorAll('script')) {
      if (script.getAttribute('src')) continue;
      const type = (script.getAttribute('type') ?? '').trim().toLowerCase();
      if (type === 'application/ld+json' || type === 'application/json') continue;
      errors.push(`Inline executable <script> violates script-src 'self' CSP in ${rel}`);
    }
  }

  return errors;
}

/**
 * @param {{ distDir?: string; contentDir?: string }} [options]
 * @returns {string[]}
 */
export function verifyDist(options = {}) {
  const distDir = options.distDir ?? path.resolve(process.cwd(), 'dist');
  const contentDir = options.contentDir ?? path.resolve(process.cwd(), 'src/content/writing');

  return [
    ...verifyPagefind(distDir),
    ...verifyInternalLinks(distDir),
    ...verifyXmlAndLlms(distDir),
    ...verifyNoDraftLeaks(distDir, contentDir),
    ...verifyNoPii(distDir),
    ...verifyNoInlineScripts(distDir),
  ];
}

const isMain =
  Boolean(process.argv[1]) && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isMain) {
  const distDir = path.resolve(process.cwd(), 'dist');
  const contentDir = path.resolve(process.cwd(), 'src/content/writing');
  const errors = verifyDist({ distDir, contentDir });

  if (errors.length > 0) {
    console.error(`verify-dist failed with ${errors.length} error(s):`);
    for (const error of errors) {
      console.error(`  - ${error}`);
    }
    process.exit(1);
  }

  const htmlCount = walkFiles(distDir, (p) => p.endsWith('.html')).length;
  console.log(`verify-dist passed: ${htmlCount} HTML page(s), 0 errors.`);
}
