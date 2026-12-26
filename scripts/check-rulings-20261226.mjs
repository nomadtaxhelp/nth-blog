// The owner's rulings of 26 Dec 2026 that touch the blog. Run after a build: node scripts/check-rulings-20261226.mjs
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const full = path.join(dir, name);
  return statSync(full).isDirectory() ? walk(full) : [full];
});
const pages = walk(path.join(root, 'dist/client')).filter((file) => /\.(html|md|txt|json)$/.test(file))
  .map((file) => ({ name: path.relative(root, file), text: readFileSync(file, 'utf8').replace(/<[^>]+>/g, ' ').replace(/&#39;|’/g, "'").replace(/\s+/g, ' ') }));
const failures = [];
const never = (rule, bad, where = pages) => { for (const { name, text } of where) { const hit = text.match(bad); if (hit) failures.push(`${name}: ${rule}: "${hit[0].slice(0, 120)}"`); } };

if (pages.length < 100) failures.push(`only ${pages.length} pages were read`);
// 1. No disclaimer straight after a sales line about us.
never('a disclaimer after the approval line', /100% approval rate so far[^.]*\.(?: [^.]*\.)? (?:Approval itself|Banks and government offices make|A decision takes)/);
never('a disclaimer after a sales line', /not as independent ratings|first-year accounting\. The bank makes the decision/);

if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
console.log(`PASS: ${pages.length} pages keep the rulings of 26 December 2026`);
