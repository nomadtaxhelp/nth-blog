// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import vercel from '@astrojs/vercel';
import { readdirSync, readFileSync } from 'node:fs';
import yaml from 'js-yaml';
import drawings from './src/data/drawings.json' with { type: 'json' };
import { navigationOnly } from './src/data/archive-policy.mjs';
import rehypeTables from './src/lib/rehype-tables.mjs';
import indexNow from './src/integrations/indexnow.mjs';
import profileCheck from './src/integrations/profile-check.mjs';
import seoCheck from './src/integrations/seo-check.mjs';

// Keep sitemap dates tied to each page's editorial update, not each deployment.
const editorialDates = new Map([
  ['https://nomadtaxhelp.com/blog/', '2026-11-25'],
  ['https://nomadtaxhelp.com/blog/about', '2026-12-27'],
  ['https://nomadtaxhelp.com/blog/posts', '2026-11-25'],
  ['https://nomadtaxhelp.com/blog/resources', '2026-12-27'],
  ['https://nomadtaxhelp.com/blog/category/us-llc', '2026-11-25'],
  ['https://nomadtaxhelp.com/blog/category/paraguay', '2026-11-25'],
  ['https://nomadtaxhelp.com/blog/category/tax-residency', '2026-11-25'],
  ['https://nomadtaxhelp.com/blog/faq', '2026-12-31'],
  ['https://nomadtaxhelp.com/blog/glossary', '2026-12-27'],
]);
const hubLatest = new Map();
for (const name of readdirSync(new URL('./src/content/posts/', import.meta.url))) {
  if (!name.endsWith('.mdx')) continue;
  const source = readFileSync(new URL('./src/content/posts/' + name, import.meta.url), 'utf8');
  const data = yaml.load(source.match(/^---\r?\n([\s\S]*?)\r?\n---/)[1], { schema: yaml.JSON_SCHEMA });
  if (data.draft) continue;
  const postDate = String(data.updatedDate || data.publishDate);
  editorialDates.set('https://nomadtaxhelp.com/blog/posts/' + data.slug, postDate);
  // Hub pages list posts, so they change when their newest post does.
  const hubs = ['https://nomadtaxhelp.com/blog/', 'https://nomadtaxhelp.com/blog/posts'];
  if (data.category) hubs.push('https://nomadtaxhelp.com/blog/category/' + data.category);
  for (const hub of hubs) if (!hubLatest.has(hub) || postDate > hubLatest.get(hub)) hubLatest.set(hub, postDate);
}

for (const [hub, date] of hubLatest) editorialDates.set(hub, date);
editorialDates.set('https://nomadtaxhelp.com/blog/category/us-llc', '2026-12-27');
editorialDates.set('https://nomadtaxhelp.com/blog/resources/compare-paraguay-residency-quotes', '2026-12-31');

// Topic pages with a curated reading path last changed when their guide text did.
// Date each tag's reading text last changed (Changelog); other tags keep the launch date.
const tagGuideDates = { 'us-llc': '2026-12-24', 'digital-nomads': '2026-12-27', 'nomad-setup': '2026-12-24', visa: '2026-12-24', paraguay: '2026-12-24', uk: '2026-12-24', 'tax-residency': '2026-12-27', comparison: '2026-12-24', cost: '2026-12-24', europe: '2026-12-24', 'tax-exit': '2026-12-24', dubai: '2026-12-24', georgia: '2026-12-24', panama: '2026-12-24', portugal: '2026-12-24', banking: '2026-12-24', ruc: '2026-12-24', legitimacy: '2026-12-24', 'foreign-income': '2026-12-24', 'territorial-tax': '2026-12-24' };
const readingGuideSource = readFileSync(new URL('./src/data/topic-reading.ts', import.meta.url), 'utf8');
for (const [, tag] of readingGuideSource.matchAll(/^  '?([a-z0-9-]+)'?: \{/gm)) {
  editorialDates.set('https://nomadtaxhelp.com/blog/tag/' + tag, tagGuideDates[tag] || '2026-11-25');
}

// The picture of the drawing in each guide that has one (scripts/render-drawings.py).
const drawingOf = new Map();
for (const { file, guides } of Object.values(drawings)) for (const slug of guides) {
  const page = 'https://nomadtaxhelp.com/blog/posts/' + slug;
  drawingOf.set(page, [...(drawingOf.get(page) ?? []), { url: 'https://nomadtaxhelp.com' + file }]);
}

export default defineConfig({
  site: 'https://nomadtaxhelp.com',
  base: '/blog',
  trailingSlash: 'never',
  integrations: [mdx(), sitemap({
    // The German page, the Dutch page and the main Paraguay guide live outside /blog, so the main site's sitemap lists them.
    filter: (page) => {
      const tag = new URL(page).pathname.match(/^\/blog\/tag\/([^/]+)\/?$/)?.[1];
      return !page.endsWith('/blog/v2') && !page.endsWith('.xml') && !navigationOnly(tag) && !/\/blog\/((de|nl)\/|paraguay-residency\/?$)/.test(page);
    },
    serialize: (item) => ({ ...item, ...(drawingOf.has(item.url) ? { img: drawingOf.get(item.url) } : {}), ...(editorialDates.get(item.url) ? { lastmod: editorialDates.get(item.url) } : {}) }),
  }), profileCheck(), seoCheck(), indexNow()],
  markdown: { rehypePlugins: [rehypeTables] },
  vite: {
    plugins: [tailwindcss()],
  },
  adapter: vercel(),
});
