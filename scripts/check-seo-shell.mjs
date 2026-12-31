// 24 Dec 2026: the shared parts of every blog page that search engines and AI tools read. Every build runs it and stops
// on a fault, before anything is sent to Bing (src/integrations/seo-check.mjs); by hand:
// node scripts/check-seo-shell.mjs [folder of a build] (exits 1 on any failure). The company record has its own check
// (src/integrations/profile-check.mjs).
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
const siteMenu = 'Services /services,Client stories /reviews,Guides /blog,About /our-story';
// Pages whose address has no /blog in it: the main site's sitemap lists them. The German and the Dutch page have the menu
// in their own words. scripts/check-languages.mjs checks the rest of them.
const languagePages = {
  '/blog/de/paraguay-aufenthaltsgenehmigung': 'Leistungen /services,Kundenstimmen /reviews,Ratgeber /blog,Über uns /our-story',
  '/blog/nl/verblijfsvergunning-paraguay': 'Diensten /services,Klantverhalen /reviews,Gidsen /blog,Over ons /our-story',
  // The main Paraguay guide, https://nomadtaxhelp.com/paraguay-residency: scripts/check-main-guide.mjs checks the rest.
  '/blog/paraguay-residency': siteMenu,
};
const legalLinks = ['/privacy', '/terms', '/contact'];
const indexedTags = [];
const titles = new Map();
const built = new Map(files.map((file) => [`/blog/${file.replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '')}`.replace(/\/$/, ''), file]));
const moved = JSON.parse(readFileSync(path.join(root, 'vercel.json'), 'utf8')).redirects.map(({ source }) => source);
const idsOf = new Map();
const hasId = (page, id) => {
  if (!idsOf.has(page)) idsOf.set(page, new Set([...read(built.get(page)).matchAll(/\sid="([^"]+)"/g)].map(([, found]) => found)));
  return idsOf.get(page).has(id);
};

for (const file of files) {
  const html = read(file);
  const page = `/blog/${file.replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '')}`.replace(/\/$/, '');
  const robots = [...html.matchAll(/<meta name="robots" content="([^"]*)"/g)].map(([, value]) => value);
  const noindex = robots.join().includes('noindex');
  // One robots tag a page; large previews wherever it may be indexed; the sitemap lists the indexable pages only.
  check(robots.length === 1 && (noindex ? robots[0] === 'noindex, follow' : robots[0] === 'max-image-preview:large'), `${page}: robots is ${JSON.stringify(robots)}`);
  const address = languagePages[page] ? page.replace('/blog', '') : page;
  if (languagePages[page]) check(!noindex && !listed.has(`https://nomadtaxhelp.com${page}`), `${page}: belongs in the main site's sitemap, under ${address}`);
  else check(listed.has(`https://nomadtaxhelp.com${page}`) !== noindex, `${page}: noindex and the sitemap disagree`);
  if (page.startsWith('/blog/tag/') && !noindex) indexedTags.push(page.slice('/blog/tag/'.length));

  // What a page in search results needs: one title of its own, one heading, a description, its own address, data that
  // reads, and links within the blog that lead to a page (and a heading) that exists.
  if (!noindex) {
    const [title, ...more] = [...html.slice(0, html.indexOf('</head>')).matchAll(/<title>([^<]*)<\/title>/g)].map(([, text]) => text.trim());
    check(title && !more.length, `${page}: ${more.length ? 'two titles' : 'no title'}`);
    check(!titles.has(title), `${page}: same title as ${titles.get(title)}`);
    titles.set(title, page);
    check((html.match(/<h1[\s>]/g) ?? []).length === 1, `${page}: needs exactly one h1`);
    check(/<meta name="description" content="[^"]{40,}"/.test(html), `${page}: no description`);
    check(html.includes(`<link rel="canonical" href="https://nomadtaxhelp.com${address}"`), `${page}: canonical is not its own address`);
    if (page !== '/blog' && !page.startsWith('/blog/tag/')) check(html.includes('"BreadcrumbList"'), `${page}: no breadcrumb data`);
  }
  for (const [, json] of html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(json); } catch { problems.push(`${page}: structured data does not parse`); }
  }
  for (const [, href] of html.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
    const url = new URL(href.replaceAll('&amp;', '&'), `https://nomadtaxhelp.com${page}`);
    if (url.host !== 'nomadtaxhelp.com' || !/^\/blog(\/|$)/.test(url.pathname)) continue;
    const target = url.pathname;
    if (built.has(target)) check(!url.hash || hasId(target, decodeURIComponent(url.hash.slice(1))), `${page}: link to a heading that does not exist: ${target}${url.hash}`);
    else check(existsSync(path.join(dist, decodeURIComponent(target.slice('/blog/'.length)))) && !target.endsWith('/'), `${page}: ${moved.includes(target) ? 'link to a redirect' : 'dead link'}: ${target}`);
  }

  // One menu with the main site (SiteFrame.tsx in remix-of-nth-website-v2), on a phone too, with the blog's two offers.
  const header = html.match(/<header class="site-header[\s\S]*?<\/header>/)?.[0] ?? '';
  const menus = [...header.matchAll(/<nav[\s\S]*?<\/nav>/g)].map(([nav]) => [...nav.replace(/<span[\s\S]*?<\/span>/, '').matchAll(/<a[^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map(([, href, label]) => `${label} ${href}`).join());
  if (page !== '/blog/404' && !html.includes('http-equiv="refresh"')) {
    check(menus.length === 2 && menus.every((menu) => menu === (languagePages[page] ?? siteMenu)), `${page}: the menu is not the main site's: ${menus.join(' | ')}`);
    for (const offer of ['https://nomadtaxhelp.com/paraguay-setup', 'https://nomadtaxhelp.com/4']) check(header.split(`href="${offer}"`).length === 3, `${page}: the menu lacks ${offer}, or has it on one screen size only`);
  }

  // The homepage (src/pages/index.astro) has its own footer.
  const home = page === '/blog';
  const footer = html.match(/<footer[\s\S]*?<\/footer>/)?.[0];
  if (footer && !home) for (const href of footerLinks) check(footer.includes(`href="${href}"`), `${page}: footer has no link to ${href}`);
  if (footer) for (const href of legalLinks) check(footer.includes(`href="${href}"`), `${page}: footer has no link to ${href}`);
  const sidebar = html.match(/<aside class="post-service-sidebar[\s\S]*?<\/aside>/)?.[0];
  if (sidebar) for (const href of buyerPages) check(sidebar.includes(`href="${href}"`) === (href !== page), `${page}: sidebar link to ${href} is wrong`);
  check(!html.includes('More posts coming soon'), `${page}: still says more posts are coming soon`);
  check(!/<img[^>]+felix\.png/.test(html), `${page}: shows the 243 kB author PNG`);
}
// /country-guides, in the funnels project, links to this heading for Spain and Germany.
check(hasId('/blog/posts/european-nomad-tax-playbook', 'two-departures-that-go-wrong'), 'the playbook heading that /country-guides links to is gone');
check(files.length > 50, `only ${files.length} built pages`);
check(indexedTags.sort().join() === 'digital-nomads,tax-residency', `indexable tag pages: ${indexedTags}`);
// Those two carry a written introduction, not only a list of guides.
for (const tag of indexedTags) {
  const introduction = read(`tag/${tag}/index.html`).match(/<div class="topic-introduction[\s\S]*?<\/div>/)?.[0].replace(/<[^>]+>/g, ' ') ?? '';
  check(introduction.split(/\s+/).length > 180, `/blog/tag/${tag}: open to Google without a written introduction`);
}

check(read('sitemap.xml') === read('sitemap-index.xml'), 'sitemap.xml differs from sitemap-index.xml');
const llms = read('llms.txt');
check(!/\$\s?(5,950|67|7)\b/.test(llms), 'llms.txt has a price of ours');
check(!/\b(cite|citation|attribution|primary source)\b/i.test(llms), 'llms.txt tells readers how to cite or describe us');
for (const file of ['ai/faq.json', 'ai/summary.json', 'ai/service.json']) check(!/citation|attribution/i.test(Object.keys(JSON.parse(read(file))).join()), `${file} tells readers how to cite us`);
check(read('about/index.html').includes('"@type":"ProfilePage"'), '/blog/about is not marked up as a profile page');
check(existsSync(path.join(dist, 'images/felix.png')), 'images/felix.png is gone; the author schema points to it');
for (const file of ['images/felix-192.webp', 'images/felix-540.webp']) check(existsSync(path.join(dist, file)) && statSync(path.join(dist, file)).size < 30_000, `${file} is missing or over 30 kB`);

if (problems.length) {
  console.error(`check-seo-shell: ${problems.length} problems\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log(`check-seo-shell: ok, ${files.length} pages, ${listed.size} in the sitemap`);
