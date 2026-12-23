// The parts every guide shares, and the small blog pages (24 Dec 2026). Run after a build: node scripts/check-guide-template.mjs
// Fails when a guide's title ends in our name again, when a guide loses its "general information" line, its link to how
// we check guides, its table headers or its phone labels, or when a small page brings back an old count or a long description.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../dist/client');
const read = (file) => readFileSync(path.join(root, file), 'utf8');
const problems = [];
const check = (ok, message) => { if (!ok) problems.push(message); };
const text = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, '').replace(/&#39;|’/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const titleOf = (html) => text(html.match(/<title>([^<]*)<\/title>/)[1]);
const descriptionOf = (html) => html.match(/<meta name="description" content="([^"]*)"/)[1].replace(/&#39;/g, "'").replace(/&amp;/g, '&');
// Left as they are until 31 December 2026 (a quiet month in search). Empty this list then, here and in PostLayout.astro.
const quiet = ['paraguay-crypto-tax-residency', 'portugal-nhr-replacement-2026'];

let tables = 0;
const guides = readdirSync(path.join(root, 'posts'), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map(({ name }) => name);
for (const slug of guides) {
  const html = read(`posts/${slug}/index.html`);
  const words = text(html);
  if (!quiet.includes(slug)) check(!/\| Nomad Tax Help$/.test(titleOf(html)), `${slug}: the title ends in our name`);
  check(words.split('general information, not tax or legal advice for your situation').length === 2, `${slug}: needs the "general information" line once`);
  check(!/general information, not tax advice/i.test(words), `${slug}: a second, older disclaimer`);
  check(html.includes('href="/blog/about#how-we-check-our-guides"'), `${slug}: the author box does not link to how we check guides`);
  check(!/swipe the table/i.test(words), `${slug}: tells people to swipe a table that now fits`);
  const film = html.search(/<figure class="guide-video/);
  if (film > 0) check(html.indexOf('data-answer-capsule') < film, `${slug}: the film comes before the short answer`);
  const prose = html.slice(html.indexOf('class="prose"'));
  for (const [table] of prose.matchAll(/<table[\s\S]*?<\/table>/g)) {
    tables += 1;
    const start = text(table).trim().slice(0, 40);
    check([...table.matchAll(/<th[\s>][^>]*/g)].every(([th]) => /scope="(col|row)"/.test(th)), `${slug}: a table header without scope (${start})`);
    if (/class="stack\b/.test(table)) check(/data-label="/.test(table) && /role="row"/.test(table), `${slug}: a stacked table without labels (${start})`);
  }
}
check(guides.length > 45 && tables > 90, `only ${guides.length} guides and ${tables} tables were checked`);

const about = read('about/index.html');
check(about.includes('id="how-we-check-our-guides"') && /mistake/.test(text(about)), '/blog/about does not say how we check and correct guides');
const agencies = text(read('posts/paraguay-residency-providers-compared/index.html')).match(/(\d+) Services and Prices/)[1];
const resources = text(read('resources/index.html'));
check(resources.includes(`comparison of ${agencies} Paraguay residency agencies`), `/blog/resources: the count of agencies is not ${agencies}`);
for (const [file, words] of [['faq/index.html', /Paraguay residency/i], ['resources/index.html', /Paraguay residency checklist/i]]) check(words.test(titleOf(read(file))) && !/\| Nomad Tax Help/.test(titleOf(read(file))), `${file}: the title does not use the words people type`);
for (const file of ['glossary/index.html', 'about/index.html', 'resources/index.html', ...readdirSync(path.join(root, 'tag')).map((tag) => `tag/${tag}/index.html`)]) {
  const html = read(file);
  if (!html.includes('content="noindex')) check(descriptionOf(html).length <= 160, `${file}: the description has ${descriptionOf(html).length} characters`);
}
const worksheet = read('resources/compare-paraguay-residency-quotes/index.html');
check(!/—/.test(worksheet.replace(/<script[\s\S]*?<\/script>|<!--[\s\S]*?-->/g, '')), 'the quote worksheet shows a dash');
for (const slug of ['uk-statutory-residence-test', 'remote-worker-take-home-pay-by-country']) check(read(`posts/${slug}/index.html`).includes('"WebApplication"'), `${slug}: the calculator is not marked up as one`);
check(!/how to cite|required-with-link|please include/i.test(read('.well-known/ai.txt')), 'ai.txt tells AI tools how to cite us');
check(!/\/call\b|67/.test(read('ai/summary.json')), 'ai/summary.json still offers the $67 call');
if (existsSync(path.join(root, 'library.css'))) check(/library-footer nav a\{[^}]*padding/.test(read('library.css')), 'the front page footer links are hard to tap');

if (problems.length) { console.error(`check-guide-template: ${problems.length} problems\n  ${problems.join('\n  ')}`); process.exit(1); }
console.log(`check-guide-template: ok, ${guides.length} guides, ${tables} tables`);
