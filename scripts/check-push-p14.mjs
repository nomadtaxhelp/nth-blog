// Work package 14, 24 Dec 2026: the three multi-country guides keep the facts that were checked with their sources that day.
// Run after a build: node scripts/check-push-p14.mjs (exits 1 and lists what is missing).
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const pages = {
  'dubai-vs-georgia-vs-paraguay-tax-residency': ['Article 104', '183, or 90 with a residence permit', 'GEL 500,000', '180 days in a row', 'AED 1,050', 'PYG 2,926,925', 'None with Paraguay|none with Paraguay', 'US$500,000', 'Joel'],
  'territorial-tax-countries': ['What is a territorial tax system?', 'US$8,350', 'Article 104', 'Executive Order 86', 'You work in Singapore for a foreign employer', '60 days', 'Philippines', 'end of 2036'],
  'alternatives-to-dubai-tax-residency': ['three months from the day the business stops', 'Golden Visa', 'US$18,350', 'About US$22,400', 'About US$6,500', 'five years', '€600,000', 'Leaving Dubai'],
};
const failures = [];
for (const [slug, facts] of Object.entries(pages)) {
  const file = [`dist/client/posts/${slug}.html`, `dist/client/posts/${slug}/index.html`].map((f) => path.join(root, f)).find(existsSync);
  if (!file) { failures.push(`${slug}: page was not built`); continue; }
  const html = readFileSync(file, 'utf8');
  const body = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '');
  const text = body.replace(/<[^>]+>/g, '').replace(/&#39;|&rsquo;/g, '’').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
  for (const fact of facts) if (!fact.split('|').some((f) => text.includes(f))) failures.push(`${slug}: lost "${fact}"`);
  const source = readFileSync(path.join(root, `src/content/posts/${slug}.mdx`), 'utf8');
  for (const [name, bad] of Object.entries({ 'an em dash': /—/, 'the $67 call': /\$67\b|\/call\b/, '120 days': /120 days/, '24/7': /24\/7/, 'US$7 for the masterclass': /US\$7\b(?!,)/, 'a visa as our service': /our visa|we get you a visa/i })) if (bad.test(source)) failures.push(`${slug}: contains ${name}`);
  if (!/outside Paraguay/.test(source)) failures.push(`${slug}: the 0% is not limited to income from outside Paraguay`);
  for (const link of ['](/services)', '](/4)', '$5,950', '$7 masterclass']) if (!source.includes(link)) failures.push(`${slug}: lacks ${link}`);
  const questions = [...source.matchAll(/^ {2}- question: "(.+)"$/gm)].map((m) => m[1]);
  const schema = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
  if (questions.length < 5) failures.push(`${slug}: only ${questions.length} questions`);
  for (const q of questions) if (!schema.includes(JSON.stringify(q).slice(1, -1))) failures.push(`${slug}: "${q}" is not in the structured data`);
}
// The 12-country guide must not tell a freelancer that all foreign fees are exempt in Georgia (Tax Code, Article 104).
const best = readFileSync(path.join(root, 'src/content/posts/best-tax-residency-digital-nomads.mdx'), 'utf8');
if (best.includes('a resident’s foreign income is exempt. Work you do in Georgia is Georgian income.') || !best.includes('a resident’s services for clients abroad usually are too')) failures.push('best-tax-residency-digital-nomads: lost the Georgian rule on services for clients abroad');
if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
console.log(`PASS: ${Object.keys(pages).length} multi-country guides with their checked facts, both offers and their questions in the structured data`);
