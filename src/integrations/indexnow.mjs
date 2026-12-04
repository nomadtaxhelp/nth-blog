// Astro integration: send new or changed blog URLs to IndexNow after each
// production build. See indexnow-core.mjs for how URLs are picked.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runIndexNow } from './indexnow-core.mjs';

const KEY = '73d094cf8dba7a811e538c40f100e475'; // public/<KEY>.txt, served at /blog/<KEY>.txt

export default function indexNow() {
  return {
    name: 'nth-indexnow',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const outDir = fileURLToPath(dir);
        const manifestFiles = [join(outDir, 'indexnow-manifest.json')];
        // The Vercel adapter may already have copied the static files.
        if (existsSync('.vercel/output/static')) manifestFiles.push('.vercel/output/static/indexnow-manifest.json');
        await runIndexNow({
          site: 'https://nomadtaxhelp.com',
          key: KEY,
          keyLocation: `https://nomadtaxhelp.com/blog/${KEY}.txt`,
          outDir,
          sitemaps: [join(outDir, 'sitemap-0.xml')],
          fileFor: (url) => {
            if (!/^\/blog(\/|$)/.test(url.pathname)) return null;
            const path = url.pathname.replace(/^\/blog\/?/, '').replace(/\/$/, '');
            if (!path) return 'index.html';
            return existsSync(join(outDir, path, 'index.html')) ? join(path, 'index.html') : `${path}.html`;
          },
          exclude: [/^\/blog\/(api|og|v2)(\/|$)/],
          manifestUrl: 'https://nomadtaxhelp.com/blog/indexnow-manifest.json',
          manifestFiles,
        });
      },
    },
  };
}
