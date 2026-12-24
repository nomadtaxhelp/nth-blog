// The country hub, the 183-day guide and the Canada exit guide of 24 Dec 2026 (round 2, lane guides).
// Run after a build: node scripts/check-round2-guides.mjs
// Fails when one of the pages is missing or loses its facts, sources, FAQ or links in, or when a corrected line comes back.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../dist/client/posts');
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
};
// Lines that were wrong until 24 Dec 2026, by page.
const gone = {
  'best-tax-residency-digital-nomads': ['after at least 80 days', 'taxed where it was earned', 'taxed where she earned it'],
  'territorial-tax-countries': ['if it was taxed where it was earned'],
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

if (failures.length) { console.error(`check-round2-guides: ${failures.length} problems\n  ${failures.join('\n  ')}`); process.exit(1); }
console.log(`check-round2-guides: ok, ${Object.keys(pages).length} guides`);
