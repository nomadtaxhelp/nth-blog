// The diagrams in the main Paraguay guides (24 Dec 2026). Run after a build: node scripts/check-guide-visuals.mjs
// Fails when a guide has lost its diagram, when the .md copy shows a component tag or lacks the text version, or when
// a fact in a diagram is no longer in the words of the guide around it (change both together).
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

const root = path.resolve(import.meta.dirname, '..');
const guides = {
  'paraguay-tax-residency-guide': ['papers', ['Migraciones, the immigration office', 'The National Police', 'record of entries and exits', 'up to date']],
  'paraguay-residency-ruc-tax-certificate': ['papers', ['Migraciones, the immigration office', 'The National Police', 'entries and exits', 'You need the cédula and the RUC first']],
  'paraguay-residency-requirements': ['trip', ['4 to 7 days', 'INTERPOL record', 'police record for foreigners', 'two declarations', 'provisional status', 'entry stamp']],
  'paraguay-residency-days-and-timeline': ['trip', ['4 to 7 days', 'INTERPOL records', 'filing receipt', 'working days only']],
  'paraguay-foreign-income-tax': ['income', ['PYG 80 million', 'US$12,800', '8% to 10%', '10% company tax', 'Colombia', 'client is a Paraguayan taxpayer', 'from the first invoice']],
  'paraguay-residency-us-llc': ['setup', ['owner distribution', 'Form 5472', 'reportable transaction', '8% to 10%', 'no sales', '10% VAT on the fee']],
  'maintaining-paraguay-residency': ['years', ['Up to two years', 'One year in a row', 'Three years in a row', 'every ten years', 'last three months']],
  'paraguay-permanent-residency': ['years', ['three months before expiry', 'renewed every ten years', 'three years away', 'More than one year in a row']],
  'paraguay-tax-residency-cost-2026': ['cost', ['US$3,045', 'US$1,125', 'US$1,300', 'six nights at US$70', 'US$200', 'US$470', 'the same fee again']],
};
const plain = (html) => html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const failures = [];
// Each drawing also exists as a picture, listed beside its guides in the sitemap (scripts/render-drawings.py makes both).
const drawings = JSON.parse(readFileSync(path.join(root, 'src/data/drawings.json'), 'utf8'));
const sitemap = readFileSync(path.join(root, 'dist/client/sitemap-0.xml'), 'utf8');
const entities = (text) => text.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, '\u00a0').replace(/&amp;/g, '&');
const wordsOf = (figure) => entities(figure.replace(/<a class="gv-save"[\s\S]*?<\/a>/, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
for (const [slug, [name, facts]] of Object.entries(guides)) {
  const html = readFileSync(path.join(root, `dist/client/posts/${slug}/index.html`), 'utf8');
  const figures = html.match(/<figure class="gv[\s\S]*?<\/figure>/g) ?? [];
  if (figures.length !== 1 || !figures[0].includes(`data-guide-visual="${name}"`)) { failures.push(`${slug}: expected one "${name}" diagram, found ${figures.length}`); continue; }
  if (/<script|<img|<canvas/.test(figures[0]) || !/<figcaption>\S/.test(figures[0].replace(/\s+</g, '<').replace(/>\s+/g, '>'))) failures.push(`${slug}: the diagram needs a caption and no script or picture`);
  const picture = drawings[name];
  const words = createHash('sha256').update(wordsOf(figures[0])).digest('hex').slice(0, 16);
  if (picture?.words !== words) failures.push(`${slug}: the words of the "${name}" drawing changed, so run scripts/render-drawings.py again`);
  if (!picture || !existsSync(path.join(root, 'dist/client', picture.file.slice('/blog/'.length))) || !figures[0].includes(`href="${picture.file}"`)) failures.push(`${slug}: no picture of the drawing, or no link to it`);
  else if (!(sitemap.split('<url>').find((entry) => entry.includes(`<loc>https://nomadtaxhelp.com/blog/posts/${slug}</loc>`)) ?? '').includes(`<image:loc>https://nomadtaxhelp.com${picture.file}</image:loc>`)) failures.push(`${slug}: the sitemap does not list the drawing`);
  const around = plain(html.replace(figures[0], ''));
  for (const fact of facts) if (!around.toLowerCase().includes(fact.toLowerCase())) failures.push(`${slug}: the guide no longer says "${fact}", so check the diagram`);
  const markdown = readFileSync(path.join(root, `dist/client/posts/${slug}.md`), 'utf8');
  if (!markdown.includes('**Diagram: ')) failures.push(`${slug}.md: no text version of the diagram`);
  if (/^<[A-Z]\w+ ?\/>|^import /m.test(markdown)) failures.push(`${slug}.md: shows a component tag`);
}
if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
console.log(`PASS: ${Object.keys(guides).length} guides, each with its diagram, its text version and matching facts`);
