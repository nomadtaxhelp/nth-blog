// One address for "why Paraguay" (24 Dec 2026, package 25). Run after a build: node scripts/check-push-p25.mjs
// /masterclass/why-paraguay is merged into /why-paraguay on the main site and redirects there. This fails when a blog
// page still links to the old address, when one of the four pages that pointed at it no longer links to the new one, or
// when the pros and cons guide stops sending "why" readers to /why-paraguay (the two pages have different jobs).
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const problems = [];
const check = (ok, message) => { if (!ok) problems.push(message); };
const walk = (dir) => existsSync(dir) ? readdirSync(dir).flatMap((name) => {
  const full = path.join(dir, name);
  return statSync(full).isDirectory() ? walk(full) : [full];
}) : [];
const OLD = '/masterclass/why-paraguay';

const built = walk(path.join(root, 'dist/client'));
check(built.length > 0, 'nothing is built: run the build first');
for (const file of [...walk(path.join(root, 'src')), ...walk(path.join(root, 'public')), ...built].filter((name) => /\.(mdx|ts|mjs|astro|json|html|md|txt|xml)$/.test(name)))
  check(!readFileSync(file, 'utf8').includes(OLD), `${path.relative(root, file)} still links to ${OLD}`);

const page = (address) => {
  const file = [`${address}/index.html`, `${address}.html`].map((name) => path.join(root, 'dist/client', name)).find(existsSync);
  check(file, `${address}: not built`);
  return file ? readFileSync(file, 'utf8') : '';
};
const main = (html) => html.match(/<main[\s\S]*<\/main>/)?.[0] ?? html;
for (const address of ['posts/paraguay-tax-residency-guide', 'posts/paraguay-vs-dubai-tax-residency', 'posts/best-tax-residency-digital-nomads', 'resources', 'posts/paraguay-residency-pros-and-cons'])
  check(/href="\/why-paraguay"/.test(main(page(address))), `${address}: no link to /why-paraguay in its text`);

const pros = main(page('posts/paraguay-residency-pros-and-cons'));
check(/<a[^>]*href="\/why-paraguay"[^>]*>why Paraguay<\/a>/.test(pros), 'pros and cons: the link to /why-paraguay must read "why Paraguay"');
check(pros.indexOf('href="/why-paraguay"') < pros.indexOf('<h2'), 'pros and cons: the link to /why-paraguay belongs before the first heading');

if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('check-push-p25: one address for "why Paraguay", no link to the old one');
