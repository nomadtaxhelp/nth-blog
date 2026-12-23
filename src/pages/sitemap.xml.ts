// /sitemap.xml: the same index @astrojs/sitemap writes to /sitemap-index.xml, for tools that try this address first.
// It is a file, not a redirect, because a prerendered redirect is saved as an HTML page and served as XML.
// scripts/check-seo-shell.mjs fails when the two differ.
import type { APIRoute } from 'astro';

export const GET: APIRoute = () => new Response(
  '<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>https://nomadtaxhelp.com/blog/sitemap-0.xml</loc></sitemap></sitemapindex>',
  { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
);
