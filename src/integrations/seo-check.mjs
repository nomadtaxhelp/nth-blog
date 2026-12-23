// Runs scripts/check-seo-shell.mjs on every build and stops it on a fault: titles, links, structured data, footer, sitemap.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export default function seoCheck() {
  return {
    name: 'nth-seo-check',
    hooks: {
      'astro:build:done': ({ dir }) => {
        execFileSync(process.execPath, [fileURLToPath(new URL('../../scripts/check-seo-shell.mjs', import.meta.url)), fileURLToPath(dir)], { stdio: 'inherit' });
      },
    },
  };
}
