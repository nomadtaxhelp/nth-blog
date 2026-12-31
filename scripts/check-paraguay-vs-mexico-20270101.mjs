// The Paraguay or Mexico guide (1 Jan 2027). Run after a build: node scripts/check-paraguay-vs-mexico-20270101.mjs
// Fails when the page is missing, loses an official fee, source or question, has a sum that doesn't add up, links to a sales
// page from its text or to one of our pages or headings that isn't there, or gains a line we don't publish.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const slug = 'paraguay-vs-mexico-residency';
const root = path.resolve(import.meta.dirname, '../dist/client');
const failures = [];
const fail = (ok, message) => { if (!ok) failures.push(message); };
const text = (html) => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<\/t[dh]>/g, ' | ').replace(/<[^>]+>/g, '').replace(/&#39;|&#x27;|’/g, "'").replace(/&quot;|&#34;|[“”]/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const file = path.join(root, 'posts', slug, 'index.html');
if (!existsSync(file)) { console.error(`${slug}: the page was not built`); process.exit(1); }
const html = readFileSync(file, 'utf8');
const words = text(html);
const [, front, body] = readFileSync(path.resolve(import.meta.dirname, `../src/content/posts/${slug}.mdx`), 'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);

for (const phrase of ['US$88', 'since 1 January 2027', '1 February 2027', 'MXN 5 million a year', '0% on personal income from outside Paraguay', 'no 183-day rule', 'within 55 days', 'within the 15 days before', 'three years in a row', '$5,950 with the government fees included', '$1,800 a year', 'one visit a year', 'US citizens or green-card holders']) fail(words.includes(phrase), `no longer says "${phrase}"`);
for (const link of ['docFuente/5763837', 'docFuente/5787660', 'notas/5809324', 'uma2026.pdf', 'LFD%202027.pdf', 'LMigra.pdf', 'pdf/CFF.pdf', 'pdf/LISR.pdf', 'pdf/LIVA.pdf', 'pdf/53.pdf', 'aranceles-migratorios']) fail(html.includes(link), `no source link to ${link}`);
for (const pattern of [/—/, /\$67\b(?!,)/, /24\/7/, /\b120 days\b(?! in the country)/, /two trips/i, /\$1,400 to/, /US\$5,950/, /\$3,500/, /deposit of/i, /500 clients|10 years/, /price (is )?going up/i, /guaranteed approval/i, /web\.archive\.org/, /Felix/]) fail(!pattern.test(front + body), `contains ${pattern}`);
fail(!/\]\((?:https:\/\/nomadtaxhelp\.com)?\/(?!blog\/)/.test(body), 'the text links to a sales page');

// The sums. Rates of the European Central Bank, 24 December 2026.
const dollar = 1.0695, mxn = 21.322 / dollar;
const n = (value) => Math.round(value).toLocaleString('en-US');
const uma = 117.31, near = (value, step) => n(Math.round(value / step) * step);
for (const [days, step] of [[680, 100], [11460, 100], [220, 5], [1140, 100], [45850, 1000]]) fail(words.includes(`US$${near(days * uma / mxn, step)}`), `${days} days of UMA in dollars`);
for (const days of [680, 11460, 220]) fail(words.includes(`MXN ${n(days * uma)}`), `${days} days of UMA in pesos`);
const fees = { first: 11572, renewal: 21961, permanent: 14104 + 1919, work: 4509, exit: 614 };
for (const [name, pesos] of Object.entries(fees)) fail(words.includes(`MXN ${n(pesos)}`) && words.includes(`US$${n(pesos / mxn)}`), `the ${name} fee`);
fail(words.includes(`US$${n(88 + Math.round(fees.first / mxn) + Math.round(fees.renewal / mxn) + Math.round(fees.permanent / mxn))} over four years`), "Mexico's total");
fail(words.includes(`US$${n(38 + 469 + 39 + 508)} over about two years`), "Paraguay's total");
const row = (place, first, second) => fail(words.includes(`${place} | ${first} | ${second}`), `the amounts for ${place}`);
const eur = (amount, step = 10) => `US$${near(amount * dollar, step)}`, cad = (amount, step) => `US$${near(amount / 1.5362 * dollar, step)}`;
row('Madrid', `About €3,550 (${eur(3550)})`, `About €60,000 (${eur(60000, 100)})`);
row('Brussels', `About €3,800 (${eur(3800)})`, `About €64,000 (${eur(64000, 100)})`);
row('Germany', `€3,943 (${eur(3943)})`, `€65,713 (${eur(65713, 100)})`);
row('Barcelona', `About €3,993 (${eur(3993)})`, `About €67,325 (${eur(67325, 100)})`);
row('Canada', `C$6,461 (${cad(6461, 100)})`, `C$108,894 (${cad(108894, 100)})`);
fail(4700 + 2 * 1500 === 7700 && words.includes('US$7,700 a month'), 'the family of three in Chicago');
const monthly = 60000 * mxn / 12;
fail(near(monthly, 100) === '99,700' && monthly > 83333.33 && monthly < 208333.33 && 60000 * 0.02 === 1200, "Maya's tax");

const [, title] = front.match(/^title: "(.*)"$/m), [, description] = front.match(/^description: "(.*)"$/m);
fail(title.length <= 62, `the title has ${title.length} characters`);
fail(description.length >= 100 && description.length <= 160, `the description has ${description.length} characters`);
fail(/"@type":\s*"FAQPage"/.test(html), 'no FAQ data');
for (const { question } of JSON.parse(front.match(/^faqItems: (.*)$/m)[1])) fail(words.includes(question), `the question "${question}" is not on the page`);
fail(html.includes('id="what-do-the-government-fees-come-to"'), 'the heading that other guides jump to is gone');
for (const [, target, , anchor] of body.matchAll(/\]\(\/blog\/posts\/([a-z0-9-]+)(#([^)]+))?\)/g)) {
  const other = path.join(root, 'posts', target, 'index.html');
  if (!existsSync(other)) { failures.push(`links to ${target}, which was not built`); continue; }
  if (anchor) fail(readFileSync(other, 'utf8').includes(`id="${anchor}"`), `${target} has no heading #${anchor}`);
}
for (const [, anchor] of body.matchAll(/\]\(#([^)]+)\)/g)) fail(html.includes(`id="${anchor}"`), `no heading #${anchor}`);
const { [slug]: related = [] } = JSON.parse(readFileSync(path.resolve(import.meta.dirname, '../src/data/related-guides.json'), 'utf8'));
fail(related.length === 3, 'related guides missing');
fail(readFileSync(path.join(root, 'sitemap-0.xml'), 'utf8').includes(`/blog/posts/${slug}</loc>`), 'not in the sitemap');

if (failures.length) { console.error(failures.map((line) => `${slug}: ${line}`).join('\n')); process.exit(1); }
console.log('PASS: the Paraguay or Mexico guide holds its fees, sums, sources and links');
