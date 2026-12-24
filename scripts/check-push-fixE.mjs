// The fact corrections of 24 Dec 2026 in six leaving-home guides (package fixE). Run after a build: node scripts/check-push-fixE.mjs
// Fails when a corrected line is missing from the built page or an old one is back.
import { readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };
const text = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#39;|’/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').replace(/ ([.,;:)])/g, '$1');
const page = (slug) => text(readFileSync(path.join(root, `dist/client/posts/${slug}/index.html`), 'utf8'));

const has = {
  'leaving-the-uk-tax-checklist': ['treats a pension as being in the country where the scheme is set up', 'From 6 April 2027 those include most unused UK pension pots'],
  'moving-from-spain-to-paraguay': ['report the new address on Modelo 036 within one month instead', 'about $850 to $1,400'],
  'moving-from-germany-to-paraguay': ['line 10 of Anlage WA-ESt'],
  'leaving-the-netherlands-tax-residency': ['Only the part that belongs to those shares falls due', 'rights to a share in the profits of a business run from the Netherlands'],
  'uk-split-year-treatment-when-leaving': ['Box 10 has to include nights you were kept in the UK by exceptional circumstances'],
  'uk-statutory-residence-test': ['a moral duty to care for a seriously ill relative', '50 days in each of two years does not give you this tie', 'six or more cross-border trips'],
};
const gone = {
  'leaving-the-uk-tax-checklist': ['count as part of your estate too'],
  'moving-from-spain-to-paraguay': ['or Modelo 036 if you are registered as self-employed', 'US$'],
  'moving-from-germany-to-paraguay': ['US$'],
  'leaving-the-netherlands-tax-residency': ['Dutch property and rights relating to it'],
  'uk-statutory-residence-test': ['prevent you from leaving and you intend'],
};
for (const [slug, lines] of Object.entries(has)) for (const line of lines) check(page(slug).includes(line), `${slug}: "${line}" is missing`);
const body = (slug) => readFileSync(path.join(root, `src/content/posts/${slug}.mdx`), 'utf8');
for (const [slug, lines] of Object.entries(gone)) for (const line of lines) check(!body(slug).includes(line), `${slug}: the old line "${line}" is back`);

if (failures.length) { console.error(`check-push-fixE: ${failures.length} problem(s)\n- ${failures.join('\n- ')}`); process.exit(1); }
console.log('check-push-fixE: ok');
