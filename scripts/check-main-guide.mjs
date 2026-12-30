// The main Paraguay guide, https://nomadtaxhelp.com/paraguay-residency (29 Dec 2026). It is not a post, so the checks that
// read /blog/posts do not see it. This one fails when the page loses its own address, a fact that decides something, a
// link to a guide it leads to, or when a wrong or withdrawn claim comes back.
// Run after a build: node scripts/check-main-guide.mjs [path/to/dist/client]
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] ?? path.resolve(import.meta.dirname, '../dist/client'));
const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };
const plain = (html) => html.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#39;|&#x27;|’/g, "'").replace(/&quot;|&#34;/g, '"').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const file = path.join(root, 'paraguay-residency/index.html');
if (!existsSync(file)) { console.error('check-main-guide: the page was not built'); process.exit(1); }
const html = readFileSync(file, 'utf8');
const main = html.match(/<main[\s\S]*<\/main>/)[0];
const text = plain(main);
const address = 'https://nomadtaxhelp.com/paraguay-residency';

// Its address, and what a search result shows.
check([...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(([, url]) => url).join() === address, 'the canonical address is not its own');
check(html.includes(`<meta property="og:url" content="${address}"`), 'og:url is not its own address');
check(html.includes('<meta name="robots" content="max-image-preview:large"') && !/noindex/.test(html), 'it is kept out of search');
const title = plain(html.match(/<title>([^<]*)<\/title>/)[1]).trim();
const description = plain(html.match(/<meta name="description" content="([^"]*)"/)[1]).trim();
check(/^Paraguay Residency\b/.test(title) && title.length <= 60, `title: "${title}" (${title.length})`);
check(description.length >= 120 && description.length <= 158, `the description has ${description.length} characters`);
check(existsSync(path.join(root, 'og/paraguay-residency.png')) && html.includes('content="https://nomadtaxhelp.com/blog/og/paraguay-residency.png"'), 'no picture of its own for shared links');
check(!readFileSync(path.join(root, 'sitemap-0.xml'), 'utf8').includes('/paraguay-residency</loc>'), 'the blog sitemap lists it; the main site does that');
check(readFileSync(path.join(root, 'llms.txt'), 'utf8').includes(`(${address})`), 'llms.txt does not list it');

// Structured data that matches the page.
const data = [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(([, json]) => JSON.parse(json)).flatMap((entry) => entry['@graph'] ?? [entry]);
const article = data.find((entry) => entry['@type'] === 'Article');
check(article?.url === address && article.dateModified && article.datePublished && article.headline.length <= 110, 'the article data lacks its address, dates or a short headline');
check(data.some((entry) => entry['@type'] === 'WebPage' && entry.url === address), 'no page data for its address');
check(data.some((entry) => entry['@type'] === 'BreadcrumbList'), 'no breadcrumb data');
const questions = data.find((entry) => entry['@type'] === 'FAQPage')?.mainEntity ?? [];
check(questions.length >= 8, 'fewer than eight questions');
for (const { name, acceptedAnswer } of questions) check(text.includes(plain(name)) && text.includes(plain(acceptedAnswer.text)), `the page does not show the answer to "${name}"`);

// Every part of the subject, and the facts that decide it.
const headings = [...main.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map(([, words]) => plain(words)).join(' | ');
for (const part of [/what isn't it/, /Which route/, /What documents/, /step by step/, /cost/, /keep it/, /tax\?/, /who should skip it/, /old rules/, /yourself or get help/, /Sources/, /Frequently asked/]) check(part.test(headings), `no part on ${part}`);
for (const fact of [
  /PYG 2,926,925, about US\$470/, /US\$850 to US\$1,400/, /\$5,950, with the government fees for temporary residence included/, /\$1,400 to \$1,800, plus your yearly visit/, /\$1,800, with the government fee included/,
  /One trip to set it up, then one visit a year/, /Normally three, counting the first yearly visit/, /4 to 7 days/, /2 to 4 months for the permit and 6 to 10 months for the ID card/,
  /0% personal income tax on income earned outside Paraguay/, /PYG 80 million/, /more than one year in a row outside Paraguay, and a permanent one after more than three/, /at most 24 months/, /set no number of days/,
  /US citizen or have a green card/, /worked with over 500 clients in person over the course of 10 years/, /100% approval rate so far/, /120% of your payment back/, /\$7 masterclass/,
]) check(fact.test(text), `no longer says ${fact}`);
// Tax is always tied to where the income is earned.
for (const { 0: found, index } of text.matchAll(/\b0%/g)) check(/outside Paraguay|abroad|Outside Paraguay|inside Paraguay|Paraguayan income/i.test(text.slice(Math.max(0, index - 160), index + 160)), `"${found}" without saying where the income is earned: ${text.slice(Math.max(0, index - 40), index + 60)}`);
for (const wrong of [/—/, /\b120 days\b(?! on 23 December)/, /Trustpilot/i, /taxfreeparaguay/i, /price goes up/i, /\$67\b/, /our visa|visa service/i, /tax[- ]free/i, /100% legal/i]) check(!wrong.test(text), `says ${wrong}: ${text.slice(Math.max(0, text.search(wrong) - 40), text.search(wrong) + 60)}`);

// A guide to every question, and no paragraph taken from one of them.
const links = [...main.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(([, href]) => href.replace('https://nomadtaxhelp.com', ''));
const guides = new Set(links.filter((href) => href.startsWith('/blog/posts/')).map((href) => href.split('#')[0]));
check(guides.size >= 35, `links to only ${guides.size} guides`);
for (const slug of ['paraguay-residency-requirements', 'paraguay-tax-residency-guide', 'paraguay-tax-residency-cost-2026', 'paraguay-permanent-residency', 'maintaining-paraguay-residency', 'paraguay-residency-days-and-timeline']) check(guides.has(`/blog/posts/${slug}`), `no link to ${slug}`);
for (const offer of ['/paraguay-setup', '/4', '/guarantee', '/reviews']) check(links.includes(offer), `no link to ${offer}`);
const sentences = (page) => new Set(plain((page.match(/<div class="prose">[\s\S]*?<section aria-label="Sources"/)?.[0] ?? '').replace(/<figure class="gv[\s\S]*?<\/figure>/g, ' ').replace(/<\/(p|li|td|h\d)>/g, '. ')).split(/(?<=[.?!])\s+/).map((one) => one.trim()).filter((one) => one.split(' ').length >= 11 && !/worked with over 500 clients|^Paraguay charges 0% personal income tax on income earned outside Paraguay\.$/.test(one))); // these two lines are the same everywhere on purpose
const own = sentences(html);
check(own.size > 80, `only ${own.size} sentences read`);
for (const slug of readdirSync(path.join(root, 'posts'))) {
  const guide = path.join(root, 'posts', slug, 'index.html');
  if (existsSync(guide)) for (const sentence of sentences(readFileSync(guide, 'utf8'))) check(!own.has(sentence), `the same sentence as ${slug}: "${sentence}"`);
}

// The pages that lead here, in the words people search with, and one title for each search.
const leading = ['paraguay-residency-requirements', 'paraguay-tax-residency-guide', 'paraguay-tax-residency-cost-2026', 'paraguay-permanent-residency', 'maintaining-paraguay-residency', 'paraguay-residency-vs-citizenship', 'paraguay-residency-by-investment',
  'paraguay-digital-nomad-visa', 'is-paraguay-tax-residency-legit', 'paraguay-residency-pros-and-cons', 'easiest-countries-to-get-residency', 'paraguay-vs-other-countries', 'living-in-paraguay', 'paraguay-residency-for-british-citizens'];
for (const page of [...leading.map((slug) => `posts/${slug}`), 'category/paraguay']) {
  const words = readFileSync(path.join(root, page, 'index.html'), 'utf8').match(/<main[\s\S]*<\/main>/)[0].replace(/<aside class="post-service-sidebar[\s\S]*?<\/aside>/, '');
  check(/<a[^>]*href="\/paraguay-residency"[^>]*>[^<]*Paraguay[^<]*<\/a>/.test(words), `/blog/${page} does not link here`);
}
const titleOf = (slug) => readFileSync(path.join(root, 'posts', slug, 'index.html'), 'utf8').match(/<title>([^<]*)/)[1];
check(/^Paraguay Residency Requirements\b/.test(titleOf('paraguay-residency-requirements')), 'the requirements guide competes for "Paraguay residency" again: its title must start with "Paraguay Residency Requirements"');

// Its two drawings: words beside them, a caption, and a picture that still matches.
const drawings = JSON.parse(readFileSync(path.join(import.meta.dirname, '../src/data/drawings.json'), 'utf8'));
const figures = main.match(/<figure class="gv[\s\S]*?<\/figure>/g) ?? [];
check(figures.map((figure) => figure.match(/data-guide-visual="(\w+)"/)[1]).join() === 'path,income', 'the two drawings are not there');
const entities = (words) => words.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, '\u00a0').replace(/&amp;/g, '&');
for (const figure of figures) {
  const name = figure.match(/data-guide-visual="(\w+)"/)[1];
  const words = entities(figure.replace(/<a class="gv-save"[\s\S]*?<\/a>/, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
  check(drawings[name]?.words === createHash('sha256').update(words).digest('hex').slice(0, 16), `the "${name}" drawing changed, so run scripts/render-drawings.py again`);
}

if (failures.length) { console.error(`check-main-guide: ${failures.length} problems\n  ${failures.join('\n  ')}`); process.exit(1); }
console.log(`check-main-guide: ok, ${guides.size} guides linked, ${own.size} sentences of its own`);
