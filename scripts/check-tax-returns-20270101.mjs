// The guide to tax returns in Paraguay (1 Jan 2027). Run after a build: node scripts/check-tax-returns-20270101.mjs
// Fails when the page is missing, loses a date, fine, source, question or offer, has a sum that doesn't add up, links to
// one of our pages or headings that isn't there, or gains a line we don't publish.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const slug = 'paraguay-tax-filing-after-residency';
const root = path.resolve(import.meta.dirname, '../dist/client');
const failures = [];
const fail = (ok, message) => { if (!ok) failures.push(message); };
const text = (html) => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<\/t[dh]>/g, ' | ').replace(/<[^>]+>/g, '').replace(/&#39;|&#x27;|’/g, "'").replace(/&quot;|&#34;|[“”]/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const file = path.join(root, 'posts', slug, 'index.html');
if (!existsSync(file)) { console.error(`${slug}: the page was not built`); process.exit(1); }
const html = readFileSync(file, 'utf8');
const words = text(html);
const [, front, body] = readFileSync(path.resolve(import.meta.dirname, `../src/content/posts/${slug}.mdx`), 'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);

for (const phrase of ['form 120', 'form 515', 'form 516', 'obligation 955', 'obligation 956', 'obligation 959', 'US$5,000 in a year', 'due in March 2027', 'PYG 80 million', '30 working days', '1.5% a month', 'up to 60 months', 'form 623', 'Until late 2021', 'income earned outside Paraguay is not taxed', '$1,800 a year', '$5,950', 'government fees included', 'one visit a year', 'US citizens or green-card holders']) fail(words.includes(phrase), `no longer says "${phrase}"`);
for (const link of ['resolucion-general-n-38-20', 'resolucion-general-n-90-21', 'resolucion-general-n-69-20', 'resolucion-general-n-79-21-1', 'resolucion-general-n-13-19-anexo', 'n%C2%B0-47/26', 'n.%C2%B0-63/2026', 'n.%C2%B0-34/25', 'd-ley-n-6380-19', 'Ley+125-91.pdf', 'cambio-de-categoria-de-residente-temporal']) fail(html.includes(link), `no source link to ${link}`);
for (const pattern of [/—/, /\$67\b/, /24\/7/, /\b120 days\b/, /two trips/i, /\$1,400/, /price (is )?going up/i, /guaranteed approval/i, /web\.archive\.org/]) fail(!pattern.test(front + body), `contains ${pattern}`);

// The due days: returns on 7 + 2 x digit, registers a day later (General Resolution 38/2020, Articles 3 and 6).
for (let digit = 0; digit < 10; digit++) {
  const nth = (day) => `${day}${{ 1: 'st', 2: 'nd', 3: 'rd' }[day > 10 && day < 14 ? 0 : day % 10] ?? 'th'}`;
  fail(words.includes(`${digit} | ${nth(7 + 2 * digit)} | ${nth(8 + 2 * digit)} |`), `the due days for numbers that end in ${digit}`);
}
const weekday = (date) => new Date(`${date}T12:00:00Z`).getUTCDay();
fail(weekday('2027-02-09') === 2 && weekday('2027-02-10') === 3 && weekday('2027-03-09') === 2, 'the example: a weekday is wrong');
fail(weekday('2027-03-14') === 0 && weekday('2027-03-20') === 6 && weekday('2027-03-26') === 5, 'the crypto return: a weekday is wrong');

// The sums.
fail(12_480_000 * 0.1 - 200_000 === 1_048_000, 'the VAT example');
fail(149_760_000 - 24_000_000 - 15_760_000 === 110_000_000 && 50_000_000 * 0.08 + 60_000_000 * 0.09 === 9_400_000, 'the income tax example');
fail(12 * 50_000 + 12 * 100_000 === 1_800_000, 'a year of missed returns');
fail(Math.round(1_048_000 * (0.06 + 0.015 * 40 / 30) / 1000) === 84, 'forty days late');
fail(36_000_000 / 2 * 0.08 === 1_440_000, 'the rent example');

const [, title] = front.match(/^title: "(.*)"$/m), [, description] = front.match(/^description: "(.*)"$/m);
fail(title.length <= 62, `the title has ${title.length} characters`);
fail(description.length >= 100 && description.length <= 160, `the description has ${description.length} characters`);
fail(/"@type":\s*"FAQPage"/.test(html), 'no FAQ data');
for (const { question } of JSON.parse(front.match(/^faqItems: (.*)$/m)[1])) fail(words.includes(question), `the question "${question}" is not on the page`);
fail(['/paraguay-setup', '/pricing', '/4', '/reviews'].every((page) => body.includes(`](${page})`)), 'a link to our setup, prices, masterclass or reviews is missing');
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
console.log('PASS: the tax returns guide holds its dates, fines, sums, sources and links');
