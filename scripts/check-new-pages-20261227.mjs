// The four new Paraguay guides of 27 Dec 2026 (lane new-pages).
// Run after a build: node scripts/check-new-pages-20261227.mjs
// Fails when a page is missing, loses a fact, source, FAQ or offer, has a broken link to one of our own headings, or gains a line we don't publish.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../dist/client/posts');
const posts = path.resolve(import.meta.dirname, '../src/content/posts');
const related = JSON.parse(readFileSync(path.resolve(import.meta.dirname, '../src/data/related-guides.json'), 'utf8'));
const failures = [];
const fail = (ok, message) => { if (!ok) failures.push(message); };
const text = (html) => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, '').replace(/&#39;|&#x27;|’/g, "'").replace(/&quot;|&#34;|[“”]/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const read = (slug) => { const file = path.join(root, slug, 'index.html'); if (!existsSync(file)) { failures.push(`${slug}: the page was not built`); return ''; } return readFileSync(file, 'utf8'); };

const pages = {
  'paraguay-fiscal-address-proof-of-address': {
    says: ['justice of the peace', 'PYG 234,154', '$5,950', '$7'],
    links: ['policianacional.gov.py', 'dnit.gov.py', 'migraciones.gov.py'],
  },
  'paraguay-immigration-lawyer': {
    says: ['has to be a registered lawyer', 'fifteen working days', 'Consulta sobre matrícula de abogado', 'is not a law firm and not a tax adviser', 'Ten working days', '$5,950', '$7 masterclass', 'over 500 clients in person over the course of 10 years'],
    links: ['pj.gov.py/contenido/1854', 'faolex.fao.org/docs/pdf/par174284.pdf', 'ley-n-6715-procedimientos-administrativos', 'gov.uk/government/publications/list-of-english-speaking-lawyers'],
  },
  'paraguay-residency-plan-b': {
    says: ['Where does a Plan B usually fail?', 'US$11,195', 'No clear category', 'for Paraguayans and foreign residents alike', 'income from outside Paraguay', '$5,950', '$7 masterclass'],
    links: ['ley-n-6984-de-migraciones-0', 'vozdeamerica.com', 'lanacion.com.py'],
  },
  'paraguay-residency-for-south-africans': {
    says: ['The vaccine is for the journey home', 'R351,000', 'R2 million in a calendar year', 'at least three years in a row', 'PYG 3,403,733', '330 full days in a row', '6 January 2027', 'income from outside Paraguay', '$5,950', '$7 masterclass'],
    links: ['saps.gov.za', 'dirco.gov.za/legalisation-services', 'sars.gov.za/individuals/cease-to-be', 'resbank.co.za', 'dirco.gov.za/canberra/yellow-fever'],
  },
};
const never = [/—/, /\$67\b/, /24\/7/, /\b120 days\b/, /US\$7\b(?![,.]?\d)/, /guaranteed approval/i, /border run/i, /taxfreeparaguay/i];

for (const [slug, page] of Object.entries(pages)) {
  const html = read(slug);
  if (!html) continue;
  const article = html.match(/<article[\s\S]*<\/article>/)?.[0] ?? html;
  const words = text(html);
  const [, front, body] = readFileSync(path.join(posts, `${slug}.mdx`), 'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  for (const phrase of page.says) fail(words.includes(phrase), `${slug}: no longer says "${phrase}"`);
  for (const link of page.links) fail(html.includes(link), `${slug}: no source link to ${link}`);
  for (const pattern of never) fail(!pattern.test(front + body), `${slug}: contains ${pattern}`);
  const [, title] = front.match(/^title: "(.*)"$/m), [, description] = front.match(/^description: "(.*)"$/m);
  fail(title.length <= 62, `${slug}: the title has ${title.length} characters`);
  fail(description.length >= 100 && description.length <= 160, `${slug}: the description has ${description.length} characters`);
  fail(body.split('](/services)').length === 2 && body.split('](/4)').length === 2, `${slug}: the setup and the masterclass are not linked once each`);
  fail(/"@type":\s*"FAQPage"/.test(html), `${slug}: no FAQ data`);
  for (const { question } of JSON.parse(front.match(/^faqItems: (.*)$/m)[1])) fail(words.includes(question.replace(/’/g, "'")), `${slug}: the question "${question}" is not on the page`);
  fail(related[slug]?.length === 3 && related[slug].every((other) => existsSync(path.join(posts, `${other}.mdx`))), `${slug}: related guides missing`);
  // Links to our own guides and headings.
  for (const [, target, , anchor] of body.matchAll(/\]\(\/blog\/posts\/([a-z0-9-]+)(#([^)]+))?\)/g)) {
    const file = path.join(root, target, 'index.html');
    if (!existsSync(file)) { failures.push(`${slug}: links to ${target}, which was not built`); continue; }
    if (anchor) fail(readFileSync(file, 'utf8').includes(`id="${decodeURIComponent(anchor)}"`), `${slug}: ${target} has no heading #${anchor}`);
  }
  fail(article.length > 0, `${slug}: no article`);
}
// The sums the pages print.
fail(1125 + 3 * 1920 + (1920 + 470) + 1920 === 11195, 'Plan B: the six-year total');
fail((3_000_000 - 1_000_000 - 50_000) * 0.18 === 351_000, 'South Africa: the exit tax example');

if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
console.log(`The ${Object.keys(pages).length} new guides hold their facts, sources, offers and links.`);
