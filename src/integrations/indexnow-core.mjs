// IndexNow ping on deploy (job 20261201-All-03 / NTH-J29).
//
// Runs at the end of a Vercel build. It hashes the readable content of every
// page listed in the site's own sitemap, compares the hashes with the manifest
// published by the live deployment, and sends only new or changed URLs to
// IndexNow (api.indexnow.org shares them with Bing, Yandex, Seznam, Naver and
// others). The new manifest, with a record of this run, is written into the
// build output so the next deploy can diff against it and anyone can check
// what was sent.
//
// It only pings on Vercel production builds. It never fails the build: every
// error is logged and recorded in the manifest's lastRun field.

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const ENDPOINT = process.env.INDEXNOW_ENDPOINT || 'https://api.indexnow.org/indexnow';
const BOOTSTRAP_DAYS = 14;

const log = (message) => console.log(`[indexnow] ${message}`);

function readSitemap(file) {
  if (!existsSync(file)) return [];
  const xml = readFileSync(file, 'utf8');
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, block]) => ({
    loc: block.match(/<loc>\s*([^<\s]+)\s*<\/loc>/)?.[1],
    lastmod: block.match(/<lastmod>\s*([^<\s]+)\s*<\/lastmod>/)?.[1],
  })).filter((entry) => entry.loc);
}

// What a search engine would care about: title, description, robots,
// canonical, structured data and visible text. Asset hashes, CSS and scripts
// are left out so a rebuild with no content change gives the same hash.
export function contentHash(html) {
  const pick = (re) => html.match(re)?.[1]?.trim() ?? '';
  const parts = [
    pick(/<title[^>]*>([\s\S]*?)<\/title>/i),
    pick(/<meta[^>]+name="description"[^>]+content="([^"]*)"/i),
    pick(/<meta[^>]+name="robots"[^>]+content="([^"]*)"/i),
    pick(/<link[^>]+rel="canonical"[^>]+href="([^"]*)"/i),
    ...[...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1].trim()),
  ];
  const body = (html.match(/<body[^>]*>([\s\S]*)<\/body>/i)?.[1] ?? html)
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript|template|svg)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  parts.push(body);
  return createHash('sha256').update(parts.join('\n')).digest('hex').slice(0, 20);
}

async function fetchWithTimeout(url, options = {}, ms = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function loadPrevious(manifestUrl) {
  try {
    const response = await fetchWithTimeout(`${manifestUrl}?t=${Date.now()}`, { headers: { 'cache-control': 'no-cache' } });
    if (response.status === 404) return { manifest: null, note: 'no live manifest yet (first run)' };
    if (!response.ok) return { manifest: null, note: `live manifest answered ${response.status}` };
    const manifest = await response.json();
    if (!manifest || typeof manifest.pages !== 'object') return { manifest: null, note: 'live manifest unreadable' };
    return { manifest, note: 'diffed against live manifest' };
  } catch (error) {
    return { manifest: null, note: `could not read live manifest: ${error.message}` };
  }
}

async function submit({ host, key, keyLocation, urls }) {
  const body = JSON.stringify({ host, key, keyLocation, urlList: urls });
  let last = { status: 0, ok: false, detail: '' };
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetchWithTimeout(ENDPOINT, {
        method: 'POST',
        headers: { 'content-type': 'application/json; charset=utf-8' },
        body,
      });
      const detail = (await response.text()).slice(0, 300);
      last = { status: response.status, ok: response.status === 200 || response.status === 202, detail };
      if (last.ok || (response.status < 500 && response.status !== 429)) return last;
    } catch (error) {
      last = { status: 0, ok: false, detail: error.message };
    }
    await new Promise((resolve) => setTimeout(resolve, attempt * 3000));
  }
  return last;
}

/**
 * @param {object} options
 * @param {string} options.site          e.g. https://nomadtaxhelp.com
 * @param {string} options.key           IndexNow key (the key file's contents)
 * @param {string} options.keyLocation   public URL of the key file
 * @param {string} options.outDir        directory holding the built HTML
 * @param {string[]} options.sitemaps    sitemap files to read the URL list from
 * @param {(url: URL) => string | null} options.fileFor  built HTML file for a URL
 * @param {RegExp[]} [options.exclude]   URL paths never to submit
 * @param {string} options.manifestUrl   public URL of the manifest
 * @param {string[]} options.manifestFiles where to write the manifest in the build output
 */
export async function runIndexNow(options) {
  const { site, key, keyLocation, outDir, sitemaps, fileFor, exclude = [], manifestUrl, manifestFiles } = options;
  const env = process.env.VERCEL_ENV || 'local';
  const live = env === 'production' || process.env.INDEXNOW_FORCE === '1';
  const dryRun = process.env.INDEXNOW_DRY_RUN === '1';
  const host = new URL(site).host;
  const run = { at: new Date().toISOString(), env, commit: process.env.VERCEL_GIT_COMMIT_SHA || null };
  const pages = {};

  try {
    const entries = sitemaps.flatMap(readSitemap);
    const lastmods = {};
    for (const { loc, lastmod } of entries) {
      let url;
      try { url = new URL(loc); } catch { continue; }
      if (url.host !== host || exclude.some((re) => re.test(url.pathname))) continue;
      const file = fileFor(url);
      if (!file || !existsSync(join(outDir, file))) continue;
      pages[url.href] = contentHash(readFileSync(join(outDir, file), 'utf8'));
      if (lastmod) lastmods[url.href] = lastmod;
    }
    run.pagesHashed = Object.keys(pages).length;

    if (!live) {
      run.mode = 'no ping (not a production build)';
    } else {
      const { manifest: previous, note } = await loadPrevious(manifestUrl);
      run.previous = note;
      let changed;
      if (previous) {
        run.mode = 'diff';
        changed = Object.keys(pages).filter((url) => previous.pages[url] !== pages[url]);
      } else {
        run.mode = `bootstrap (sitemap lastmod in the last ${BOOTSTRAP_DAYS} days)`;
        const since = Date.now() - BOOTSTRAP_DAYS * 86400000;
        changed = Object.keys(pages).filter((url) => Date.parse(lastmods[url]) >= since);
      }
      run.submitted = changed;
      if (changed.length === 0) {
        run.result = 'nothing new or changed';
      } else if (dryRun) {
        run.result = 'dry run, not sent';
      } else {
        const result = await submit({ host, key, keyLocation, urls: changed });
        run.status = result.status;
        run.result = result.ok ? 'accepted' : `failed: ${result.detail || 'no response'}`;
        // Keep the old hashes for anything not accepted so the next deploy retries it.
        if (!result.ok) for (const url of changed) pages[url] = previous?.pages?.[url] ?? 'retry';
      }
    }
  } catch (error) {
    run.result = `error: ${error.message}`;
  }

  const manifest = JSON.stringify({ version: 1, site, keyLocation, lastRun: run, pages }, null, 1);
  for (const file of manifestFiles) {
    try {
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, manifest);
    } catch (error) {
      log(`could not write ${file}: ${error.message}`);
    }
  }
  log(`${run.mode ?? 'stopped'}; ${run.pagesHashed ?? 0} pages hashed; ${run.submitted?.length ?? 0} submitted; status ${run.status ?? '-'}; ${run.result ?? ''}`);
  for (const url of run.submitted ?? []) log(`  ${url}`);
  return run;
}
