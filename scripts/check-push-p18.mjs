// Work package 18, 24 Dec 2026: the flag theory guide and the "tax residency without living there" guide keep the facts
// that were checked with their sources that day. Run after a build: node scripts/check-push-p18.mjs (exits 1 and lists what is missing).
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const pages = {
  'perpetual-traveler-flag-theory': ['What are the five flags', 'Harry D. Schultz', '“tax nomad” is not a legal concept', 'up to £300 per account holder', 'permanent home outside Australia', 'six tax treaties', '30% of US dividends', 'start by 2028', '10 April 2026', 'Tess is still Australian resident', 'He rented a flat in Panama', '£120,000 per person and bank', 'The US is outside this system', 'five days in Panama', 'Who should not copy this plan?'],
  'tax-residency-without-living-there': ['one visit a year', '1 January 2026', 'US$567,000', 'at least €35,000 a year', '15% in the company', 'About US$15,500', 'Form T.D. 126', 'where you are eligible', '45, not in a row', '£5 million', 'GEL 3 million', 'usually count as Georgian', '270 days in total', 'more than 183 days', 'Where does Paraguay fit among them?', 'It’s in neither, nor in the decree', 'PYG 2,926,925', 'Is a “paper residency” enough', 'e-Residency is not a residency', '14 days in every two years', '730 days in Canada in every five years', '16 days', 'It suits you badly if'],
};
const failures = [];
for (const [slug, facts] of Object.entries(pages)) {
  const file = [`dist/client/posts/${slug}.html`, `dist/client/posts/${slug}/index.html`].map((f) => path.join(root, f)).find(existsSync);
  if (!file) { failures.push(`${slug}: page was not built`); continue; }
  const html = readFileSync(file, 'utf8');
  const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, '').replace(/&#39;|&rsquo;/g, '’').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
  for (const fact of facts) if (!text.toLowerCase().includes(fact.toLowerCase())) failures.push(`${slug}: lost "${fact}"`);
  const source = readFileSync(path.join(root, `src/content/posts/${slug}.mdx`), 'utf8');
  for (const [name, bad] of Object.entries({ 'an em dash': /—/, 'the $67 call': /\$67\b|\/call\b/, 'a day count for Paraguay': /120 days/, '24/7': /24\/7/, 'US$7 for the masterclass': /US\$7\b(?!,)/, 'the flat in the Panama case as owned': /owned a flat/, 'a month count to the certificate': /fourteen months|14 months/i, 'a visa as our service': /our visa|we get you a visa/i })) if (bad.test(source)) failures.push(`${slug}: contains ${name}`);
  if (!/0% (personal income tax )?on income from outside Paraguay/.test(source)) failures.push(`${slug}: the 0% is not limited to income from outside Paraguay`);
  for (const link of ['](/services)', '](/4)', '$5,950', '$7 masterclass', '/blog/posts/can-digital-nomads-be-tax-resident-nowhere']) if (!source.includes(link)) failures.push(`${slug}: lacks ${link}`);
  const questions = [...source.matchAll(/^ {2}- question: "(.+)"$/gm)].map((m) => m[1]);
  const schema = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
  if (questions.length < 6) failures.push(`${slug}: only ${questions.length} questions`);
  for (const q of questions) if (!schema.includes(JSON.stringify(q).slice(1, -1))) failures.push(`${slug}: "${q}" is not in the structured data`);
}
if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
console.log(`PASS: ${Object.keys(pages).length} guides with their checked facts, both offers and their questions in the structured data`);
