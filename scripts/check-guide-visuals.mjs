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
  'paraguay-residency-in-numbers': ['permits', ['28,464', '40,600', '16,456', '29,765', '21,843', '10,624', '23,833'], 'nationalities', ['1,652', '+189%', 'Not in the top ten', '23,526', '4,366']],
  'paraguay-cedula-for-foreigners': ['cedula', ['PYG 8,500', '90 working days', 'Register of Foreigners', 'then from police headquarters', 'Police IT department', 'photo, fingerprints and fee']],
  'paraguay-residency-banking': ['accounts', ['2 to 4 months', '6 to 10 months', 'three minimum salaries a month', 'last three VAT returns', 'plus proof of income']],
  'police-certificate-apostille-paraguay-residency': ['clock', ['Monday 7 June 2027', 'Monday 26 April', 'Three weeks for the Garda certificate', 'two weeks for the apostille', 'middle of November', 'that date counts instead']],
};
const plain = (html) => html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const failures = [];
// Each drawing also exists as a picture, listed beside its guides in the sitemap (scripts/render-drawings.py makes both).
const drawings = JSON.parse(readFileSync(path.join(root, 'src/data/drawings.json'), 'utf8'));
const sitemap = readFileSync(path.join(root, 'dist/client/sitemap-0.xml'), 'utf8');
const entities = (text) => text.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, '\u00a0').replace(/&amp;/g, '&');
const wordsOf = (figure) => entities(figure.replace(/<a class="gv-save"[\s\S]*?<\/a>/, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
for (const [slug, list] of Object.entries(guides)) {
  const html = readFileSync(path.join(root, `dist/client/posts/${slug}/index.html`), 'utf8');
  const figures = html.match(/<figure class="gv[\s\S]*?<\/figure>/g) ?? [];
  const markdown = readFileSync(path.join(root, `dist/client/posts/${slug}.md`), 'utf8');
  if (figures.length !== list.length / 2) failures.push(`${slug}: expected ${list.length / 2} diagram(s), found ${figures.length}`);
  if ((markdown.match(/\*\*(Diagram|Chart): /g) ?? []).length !== list.length / 2) failures.push(`${slug}.md: no text version of a diagram`);
  if (/^<[A-Z]\w+ ?\/>|^import /m.test(markdown)) failures.push(`${slug}.md: shows a component tag`);
  const around = plain(figures.reduce((page, figure) => page.replace(figure, ''), html));
  const listed = sitemap.split('<url>').find((entry) => entry.includes(`<loc>https://nomadtaxhelp.com/blog/posts/${slug}</loc>`)) ?? '';
  // The sitemap (astro.config.mjs) gives one picture for each guide, so of two charts one is listed.
  if (!list.some((name) => drawings[name] && listed.includes(`<image:loc>https://nomadtaxhelp.com${drawings[name].file}</image:loc>`))) failures.push(`${slug}: the sitemap does not list the drawing`);
  for (let i = 0; i < list.length; i += 2) {
    const [name, facts] = [list[i], list[i + 1]];
    const figure = figures.find((one) => one.includes(`data-guide-visual="${name}"`));
    if (!figure) { failures.push(`${slug}: no "${name}" diagram`); continue; }
    if (/<script|<img|<canvas/.test(figure) || !/<figcaption>\S/.test(figure.replace(/\s+</g, '<').replace(/>\s+/g, '>'))) failures.push(`${slug}: the "${name}" diagram needs a caption and no script or picture`);
    const picture = drawings[name];
    const words = createHash('sha256').update(wordsOf(figure)).digest('hex').slice(0, 16);
    if (picture?.words !== words) failures.push(`${slug}: the words of the "${name}" drawing changed, so run scripts/render-drawings.py again`);
    if (!picture || !existsSync(path.join(root, 'dist/client', picture.file.slice('/blog/'.length))) || !figure.includes(`href="${picture.file}"`)) failures.push(`${slug}: no picture of the "${name}" drawing, or no link to it`);
    for (const fact of facts) if (!around.toLowerCase().includes(fact.toLowerCase())) failures.push(`${slug}: the guide no longer says "${fact}", so check the "${name}" diagram`);
  }
}
if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
console.log(`PASS: ${Object.keys(guides).length} guides, each with its diagrams, their text versions and matching facts`);
