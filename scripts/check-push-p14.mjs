// Work package 14, 24 Dec 2026: the three multi-country guides keep the facts that were checked with their sources that day.
// Run after a build: node scripts/check-push-p14.mjs (exits 1 and lists what is missing).
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const pages = {
  'dubai-vs-georgia-vs-paraguay-tax-residency': ['Article 104', '183, or 90 with a residence permit', 'US$25,550', 'A remote job for a company abroad doesn’t count', 'GEL 200 (US$77)', 'GEL 500,000', '180 days in a row', 'AED 1,050', 'PYG 2,926,925', 'None with Paraguay|none with Paraguay', 'US$500,000', 'Joel'],
  'territorial-tax-countries': ['What is a territorial tax system?', 'US$8,350', 'Article 104', 'Executive Order 86', 'You work in Singapore for a foreign employer', '60 days', 'Philippines', 'end of 2036', 'Freelancers: can be taxed from the start', 'Which countries have no income tax at all?', 'BHD 130,000'],
  'alternatives-to-dubai-tax-residency': ['three months from the day the business stops', 'Golden Visa', 'US$18,350', 'About US$22,400', 'About US$6,500', 'five years', '€1,000,000 invested, or €400,000 through the state housing fund, plus €50,000 you don’t get back', 'What about Bahrain, Qatar, Oman', 'QAR 730,000', '1 January 2028', 'Leaving Dubai'],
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
// 24 Dec 2026, after the independent check: the 12-country guide keeps its corrections, and none of the four brings an old error back.
const best = readFileSync(path.join(root, 'src/content/posts/best-tax-residency-digital-nomads.mdx'), 'utf8');
for (const fact of ['Three of the 12 do this most clearly', 'Fees you bill to clients abroad count as Georgian', '90 with a residence permit and a permanent home, a UAE job or a UAE business', '€1,000,000 invested', '557.30 indexed units', 'A freelancer gets no such exemption', 'Croatia and Malta are missing on purpose', 'What would you pay on US$80,000']) if (!best.includes(fact)) failures.push(`best-tax-residency-digital-nomads: lost "${fact}"`);
const old = { 'Andorra at its old price': /€600,000|€47,500|€650,000/, 'the 90-day route with only "work there"': /home or work there|home and work there all/, 'a date for the Paraguayan certificate': /fourteen months/, 'a hedge on Article 104': /on our reading/ };
for (const slug of [...Object.keys(pages), 'best-tax-residency-digital-nomads']) {
  const source = readFileSync(path.join(root, `src/content/posts/${slug}.mdx`), 'utf8');
  for (const [name, bad] of Object.entries(old)) if (bad.test(source)) failures.push(`${slug}: holds ${name}`);
}
if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
console.log(`PASS: ${Object.keys(pages).length} multi-country guides with their checked facts, both offers and their questions in the structured data`);
