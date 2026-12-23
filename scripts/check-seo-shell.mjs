// 24 Dec 2026: the shared parts of every blog page that search engines and AI tools read. Run after `npm run build`:
// node scripts/check-seo-shell.mjs [folder of a build] (exits 1 on any failure). The six profiles of the organisation
// record have their own check inside the build (src/integrations/profile-check.mjs).
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.resolve(process.argv[2] ?? path.join(root, 'dist', 'client'));
const read = (file) => readFileSync(path.join(dist, file), 'utf8');
const problems = [];
const check = (ok, message) => { if (!ok) problems.push(message); };

const listed = new Set([...read('sitemap-0.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url.replace(/\/$/, '')));
const files = readdirSync(dist, { recursive: true }).filter((file) => file.endsWith('.html'));
const footerLinks = ['/services', '/reviews', '/paraguay-residency-for-digital-nomads', '/paraguay-residency-for-founders', '/country-guides', '/paraguay-faqs'];
const buyerPages = ['/blog/posts/paraguay-tax-residency-guide', '/blog/posts/paraguay-residency-requirements', '/blog/posts/paraguay-tax-residency-cost-2026', '/reviews'];
const indexedTags = [];

for (const file of files) {
  const html = read(file);
  const page = `/blog/${file.replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '')}`.replace(/\/$/, '');
  const robots = [...html.matchAll(/<meta name="robots" content="([^"]*)"/g)].map(([, value]) => value);
  const noindex = robots.join().includes('noindex');
  // One robots tag a page; large previews wherever it may be indexed; the sitemap lists the indexable pages only.
  check(robots.length === 1 && (noindex ? robots[0] === 'noindex, follow' : robots[0] === 'max-image-preview:large'), `${page}: robots is ${JSON.stringify(robots)}`);
  check(listed.has(`https://nomadtaxhelp.com${page}`) !== noindex, `${page}: noindex and the sitemap disagree`);
  if (page.startsWith('/blog/tag/') && !noindex) indexedTags.push(page.slice('/blog/tag/'.length));

  // The homepage (src/pages/index.astro) has its own footer and its own photo tag.
  const home = page === '/blog';
  const footer = html.match(/<footer[\s\S]*?<\/footer>/)?.[0];
  if (footer && !home) for (const href of footerLinks) check(footer.includes(`href="${href}"`), `${page}: footer has no link to ${href}`);
  const sidebar = html.match(/<aside class="post-service-sidebar[\s\S]*?<\/aside>/)?.[0];
  if (sidebar) for (const href of buyerPages) check(sidebar.includes(`href="${href}"`) === (href !== page), `${page}: sidebar link to ${href} is wrong`);
  check(!html.includes('More posts coming soon'), `${page}: still says more posts are coming soon`);
  if (!home) check(!/<img[^>]+felix\.png/.test(html), `${page}: shows the 243 kB author PNG`);
}
check(files.length > 50, `only ${files.length} built pages`);
check(indexedTags.sort().join() === 'comparison,digital-nomads,nomad-setup,paraguay,tax-exit,tax-residency', `indexable tag pages: ${indexedTags}`);

check(read('sitemap.xml') === read('sitemap-index.xml'), 'sitemap.xml differs from sitemap-index.xml');
const llms = read('llms.txt');
check(!/\$\s?(5,950|67|7)\b/.test(llms), 'llms.txt has a price of ours');
check(!/\b(cite|citation|attribution|primary source)\b/i.test(llms), 'llms.txt tells readers how to cite or describe us');
check(existsSync(path.join(dist, 'images/felix.png')), 'images/felix.png is gone; the author schema points to it');
for (const file of ['images/felix-192.webp', 'images/felix-540.webp']) check(existsSync(path.join(dist, file)) && statSync(path.join(dist, file)).size < 30_000, `${file} is missing or over 30 kB`);

if (problems.length) {
  console.error(`check-seo-shell: ${problems.length} problems\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log(`check-seo-shell: ok, ${files.length} pages, ${listed.size} in the sitemap`);
