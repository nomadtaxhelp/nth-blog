// The country hub, the 183-day guide and the Canada exit guide of 24 Dec 2026 (round 2, lane guides).
// Run after a build: node scripts/check-round2-guides.mjs
// Fails when one of the pages is missing or loses its facts, sources, FAQ or links in, or when a corrected line comes back.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../dist/client/posts');
const posts = path.resolve(import.meta.dirname, '../src/content/posts');
const failures = [];
const fail = (ok, message) => { if (!ok) failures.push(message); };
const text = (html) => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, '').replace(/&#39;|&#x27;|’/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const read = (slug) => { const file = path.join(root, slug, 'index.html'); if (!existsSync(file)) { failures.push(`${slug}: the page was not built`); return ''; } return readFileSync(file, 'utf8'); };
const countries = ['dubai', 'panama', 'georgia', 'uruguay', 'portugal', 'cyprus', 'malta', 'andorra', 'malaysia', 'thailand', 'costa-rica'].map((name) => `paraguay-vs-${name}-tax-residency`);

const pages = {
  'paraguay-vs-other-countries': {
    says: ['When is Paraguay the wrong choice?', 'What changed in 2026?', 'Pick it over Paraguay if', 'It is in committee and is not law', 'took Panama off its tax blacklist', 'minimum tax of €35,000 a year instead of €15,000', 'We checked the table on 24 December 2026'],
    links: ['taxation-customs.ec.europa.eu', 'documents.bopa.ad', 'legislation.mt/eli/ln/2026/195', 'delfino.cr/asamblea/proyecto/25796'],
    out: countries,
    from: [...countries, 'best-tax-residency-digital-nomads'],
    asks: ['Which is better for tax, Paraguay or Dubai?', 'Is Paraguay or Panama better for residency?'],
  },
  '183-day-rule-tax-residency': {
    says: ['nine of the 31 here count any 12 months', 'Which days count as a day?', '365 plus 51 is 416', 'one stay of 187 days within 12 months', 'covers employees only', 'It is a pure day count', 'more than 160 days in the calendar year, or more than 120 if you also passed 120 the year before', 'and Sweden from 2027', 'Only if you sleep there', 'medical treatment or a transit stop in Georgia', 'only counts once it lasts more than a year'],
    links: ['revenue.ie', 'canada.ca', 'gesetze-im-internet.de/ao_1977/__9', 'impots.gouv.fr', 'irs.gov', 'rd.go.th', 'skat.dk', 'skatteetaten.no', 'ird.govt.nz', 'oecd.org', 'home-affairs.ec.europa.eu'],
    out: ['can-digital-nomads-be-tax-resident-nowhere', 'tax-residency-without-living-there', 'dual-tax-residency-tie-breaker', 'paraguay-vs-other-countries'],
    from: ['can-digital-nomads-be-tax-resident-nowhere', 'tax-residency-without-living-there', 'dual-tax-residency-tie-breaker', 'digital-nomad-taxes', 'paraguay-vs-other-countries'],
    asks: ['What is the 183-day rule?', 'Do arrival and departure days count towards the 183 days?'],
  },
  'leaving-canada-tax-residency': {
    says: ["What is Canada's departure tax?", 'C$16,500', 'C$13,777.50', 'T1161', 'T1243', 'T1244', 'T2061A', '30 April of the year after you leave', '60 months or less', '183 days or more in a calendar year', 'latest of three days', 'The same money can be taxed twice', 'only covers property that Canada can still tax', 'C$1,275,000 of gains in 2026', 'C$1,308,150 in 2027'],
    links: ['canada.ca/en/revenue-agency/services/tax/international-non-residents', 'canada.ca/en/department-finance', 'github.com/justicecanada/laws-lois-xml'],
    out: ['paraguay-residency-for-canadians', '183-day-rule-tax-residency', 'where-is-your-company-taxed-while-you-travel'],
    from: ['paraguay-residency-for-canadians', '183-day-rule-tax-residency', 'where-is-your-company-taxed-while-you-travel', 'paraguay-tax-residency-guide'],
    asks: ["How much is Canada's departure tax?", 'Does Canada tax you after you leave?'],
  },
};
// The Canadian sums, worked out again from the 2026 federal rates the guide prints.
const canada = [[0, 58523, 0.14], [58523, 117045, 0.205], [117045, 181440, 0.26], [181440, 258482, 0.29], [258482, Infinity, 0.33]];
const tax = (income) => canada.reduce((sum, [from, to, rate]) => sum + Math.max(0, Math.min(income, to) - from) * rate, 0);
// Titles and first lines that use the words people search for (24 Dec 2026).
for (const [slug, title, opening] of [
  ['paraguay-vs-dubai-tax-residency', /Paraguay vs Dubai \(UAE\) Tax Residency/, /Paraguay or the UAE comes down to/],
  ['best-tax-residency-digital-nomads', /^Best Tax Residency for Digital Nomads: 12 Countries Compared/, /The best tax residency for a digital nomad depends on/],
  ['easiest-countries-to-get-residency', /^Easiest Countries to Get Residency or Permanent Residency/, /The easiest country to get residency in is[\s\S]*The easiest country to get permanent residency from the first day is/],
  ['moving-from-australia-to-paraguay', /^Leaving Australia: When Does Your Tax Residency End\?/, /You stop being an Australian tax resident when you live somewhere else/],
]) {
  const [, front, body] = readFileSync(path.join(posts, `${slug}.mdx`), 'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const [, shown] = front.match(/^title: "(.*)"$/m);
  fail(title.test(shown) && shown.length <= 60, `${slug}: title is "${shown}" (${shown.length})`);
  fail(opening.test(body.slice(0, 1400)), `${slug}: the opening lines no longer answer the search`);
}
const australia = text(read('moving-from-australia-to-paraguay'));
fail(australia.indexOf('When do you stop being an Australian tax resident?') < australia.indexOf('Your real plan'), 'moving-from-australia-to-paraguay: the day your residence ends no longer comes first');

// The calculator (eight countries), the country guides and the Exit Guide, linked where they help a reader.
const calculator = [...countries, 'paraguay-vs-dubai-for-british-expats', 'dubai-vs-georgia-vs-paraguay-tax-residency', 'low-tax-countries-for-uk-citizens'];
const near = (slug, href) => [...read(slug).matchAll(/<p>[\s\S]*?<\/p>/g)].map(([p]) => p).filter((p) => p.includes(`href="${href}"`)).map(text).join(' ');
for (const slug of calculator) {
  const words = near(slug, '/tax-savings-calculator');
  fail(words, `${slug}: no link to the calculator`);
  fail(/eight/.test(words) || /(UK|Germany|Spain)/.test(words), `${slug}: the calculator link does not say which countries it covers`);
}
fail(calculator.filter((slug) => near(slug, '/country-guides')).length >= 5, 'fewer than five comparisons link to the country guides');
for (const slug of ['moving-from-australia-to-paraguay', 'paraguay-residency-for-canadians', 'leaving-canada-tax-residency']) fail(near(slug, '/exit'), `${slug}: no link to the Exit Guide`);

// An archive copy never stands alone: the official page is the main link and the copy we read stands beside it.
for (const slug of ['moving-from-australia-to-paraguay', 'paraguay-residency-for-canadians', 'paraguay-tax-residency-guide', 'paraguay-foreign-income-tax', 'paraguay-residency-in-numbers']) {
  const html = read(slug);
  const links = [...html.matchAll(/<a[^>]*href="([^"]+)"/g)].map(([, href]) => href);
  links.forEach((href, i) => { const [, page] = href.match(/^https:\/\/web\.archive\.org\/web\/\d+\/(.+)$/) ?? []; if (page) fail(links[i - 1] === page, `${slug}: only an archive copy for ${page.slice(0, 90)}`); });
}

// The statistics page: the warnings come right after the main figures, and writers can see how to quote it and what changed.
const numbers = text(read('paraguay-residency-in-numbers').match(/<article[\s\S]*<\/article>/)?.[0] ?? read('paraguay-residency-in-numbers'));
const order = ['Which nationalities get Paraguay residency?', 'Where do the official figures disagree?', 'What do the press reports add?', 'How are these figures counted?', 'For writers: how to quote these figures', 'Change log'].map((heading) => numbers.lastIndexOf(heading));
fail(order.every((at, i) => at > 0 && (!i || at > order[i - 1])), `paraguay-residency-in-numbers: the sections are out of order (${order})`);

// Costa Rica's bill 25.796, not law on 24 Dec 2026. When it passes or dies, change these pages together.
for (const slug of ['paraguay-vs-costa-rica-tax-residency', 'territorial-tax-countries', 'best-tax-residency-digital-nomads', 'paraguay-vs-other-countries']) {
  const html = read(slug);
  fail(/15%/.test(text(html)) && /in committee/.test(text(html)) && /25796|will-costa-rica-start-taxing/.test(html), `${slug}: nothing about Costa Rica's bill on foreign investment income`);
}
fail(text(read('paraguay-vs-costa-rica-tax-residency')).includes(`US$${(3600 + (24000 - 3600) * 0.15).toLocaleString('en-US')}`), "Costa Rica: the dividend example doesn't add up");

const sums = { 'leaving-canada-tax-residency': [tax(80000) - tax(50000), tax(320000), tax(80000), tax(320000) - tax(80000)].map((n) => `C$${Math.round(n).toLocaleString('en-US')}`) };
// Lines that were wrong until 24 Dec 2026, by page.
const gone = {
  '183-day-rule-tax-residency': ['has not become law'],
  'leaving-canada-tax-residency': ['C$1,250,000'],
  'paraguay-vs-other-countries': ['the €50,000 deposit became'],
  'best-tax-residency-digital-nomads': ['after at least 80 days', 'taxed where it was earned', 'taxed where she earned it'],
  'territorial-tax-countries': ['if it was taxed where it was earned'],
  // Moved to leaving-canada-tax-residency, so the two guides don't compete for the same search.
  'paraguay-residency-for-canadians': ['T1243', 'C$5,596', 'Can you pay it later?'],
};
const never = [/—/, /\$67\b/, /24\/7/, /\b120 days\b/, /taxfreeparaguay/i, /US\$7\b/, /guaranteed approval/i, /border run/i];

for (const [slug, page] of Object.entries(pages)) {
  const html = read(slug);
  if (!html) continue;
  const words = text(html), article = text(html.match(/<article[\s\S]*?<\/article>/)?.[0] ?? html);
  for (const line of page.says) fail(line.split('|').some((option) => words.includes(option)), `${slug}: does not say "${line}"`);
  for (const link of page.links) fail(html.includes(`href="https://`) && new RegExp(`href="https://[^"]*${link.replace(/[./]/g, '\\$&')}`).test(html), `${slug}: no link to ${link}`);
  for (const target of page.out ?? []) fail(html.includes(`/blog/posts/${target}`), `${slug}: no link to ${target}`);
  for (const source of page.from) fail(read(source).includes(`/blog/posts/${slug}`), `${source}: no link to ${slug}`);
  const marked = [...html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/g)].map(([, json]) => JSON.parse(json)).flatMap((block) => block['@graph'] ?? [block]).filter((node) => node['@type'] === 'FAQPage').flatMap((node) => node.mainEntity.map(({ name }) => name));
  for (const question of page.asks) fail(marked.includes(question), `${slug}: the structured data lacks "${question}"`);
  for (const line of never) fail(!line.test(article), `${slug}: carries a line we never publish: ${line}`);
  for (const offer of ['$5,950', '$7 masterclass']) fail(words.includes(offer), `${slug}: the ${offer} offer is missing`);
  const title = text(html.match(/<title>([^<]*)<\/title>/)[1]);
  fail(title.length <= 62 && !/2027/.test(title), `${slug}: the title has ${title.length} characters`);
}
for (const [slug, lines] of Object.entries(gone)) for (const line of lines) fail(!text(read(slug)).includes(line), `${slug}: the old line "${line}" is back`);

for (const [slug, amounts] of Object.entries(sums)) for (const amount of amounts) fail(text(read(slug)).includes(amount), `${slug}: the example no longer shows ${amount}`);

// Wherever a guide gives the price of Andorra's investor route, it gives the cheaper Housing Fund route too (Law 2/2026, Article 96).
const written = path.resolve(import.meta.dirname, '../src/content/posts');
for (const file of readdirSync(written).filter((name) => name.endsWith('.mdx')))
  for (const [i, line] of readFileSync(path.join(written, file), 'utf8').split('\n').entries())
    if (/€1(,000,000| million)/.test(line) && (/andorra/i.test(line) || file.includes('andorra'))) fail(/€400,000/.test(line), `${file}:${i + 1}: Andorra's €1 million without the €400,000 Housing Fund route`);

if (failures.length) { console.error(`check-round2-guides: ${failures.length} problems\n  ${failures.join('\n  ')}`); process.exit(1); }
console.log(`check-round2-guides: ok, ${Object.keys(pages).length} guides`);
