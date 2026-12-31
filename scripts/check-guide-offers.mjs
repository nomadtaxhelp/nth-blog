// Fran, 23 Dec 2026: every guide offers two choices, our team's setup or the $7 masterclass. The $67 call is sold only at the checkout.
// Run after a build: node scripts/check-guide-offers.mjs (exits 1 and lists the pages when a page still sells the call or lacks a choice).
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const full = path.join(dir, name);
  return statSync(full).isDirectory() ? walk(full) : [full];
});
const files = walk(path.join(root, 'dist/client')).filter((f) => /\.(html|md|txt)$/.test(f));
const failures = [];
let guides = 0;
const stories = {};
for (const file of files) {
  const text = readFileSync(file, 'utf8');
  const name = path.relative(root, file);
  if (/href="[^"]*\/call(?:[?#"])|nomadtaxhelp\.com\/call\b|\$67\b(?!,)/.test(text.replace(/<script[\s\S]*?<\/script>/g, ''))) failures.push(`${name}: still sells the $67 call`);
  if (!/posts\/(?!index\.html)[^/]+(\/index)?\.html$/.test(name) || /http-equiv="refresh"/.test(text)) continue;
  guides += 1;
  for (const place of ['end', 'sidebar', 'popup', 'header', 'bar', 'footer']) {
    const start = text.indexOf(`data-offer-placement="${place}"`);
    const part = start < 0 ? '' : text.slice(start, start + 3500);
    if (!part.includes('/paraguay-setup') || !part.includes('nomadtaxhelp.com/4"')) failures.push(`${name}: ${place} lacks one of the two choices`);
    // 23 Dec 2026: the two boxes also carry the approval line and one client story (or all the reviews).
    if (place !== 'end' && place !== 'sidebar') continue;
    const links = [...part.slice(0, part.search(/<\/div>\s*<\/div>\s*<\/div>/)).matchAll(/href="https:\/\/nomadtaxhelp\.com\/reviews(?:\/(joel|steve|luka|julia|miri))?"/g)];
    if (!part.includes('100% approval rate so far.') || links.length !== 1) failures.push(`${name}: ${place} box lacks the approval line or its one client link`);
    else if (place === 'end') stories[links[0][1] ?? 'all'] = (stories[links[0][1] ?? 'all'] ?? 0) + 1;
  }
  if (text.includes('Meet the team and see our services')) failures.push(`${name}: the link to /services does not say what the page is`);
}
if (guides < 30) failures.push(`only ${guides} guides were checked`);
if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
console.log(`PASS: ${files.length} pages, ${guides} guides, both choices in every place, proof beside them and no $67 call`, stories);
