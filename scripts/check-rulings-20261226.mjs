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
// 3. One sentence on what we are, with nobody left out of it, in every footer, llms.txt, the FAQ and the hidden record.
const { description } = JSON.parse(readFileSync(path.join(root, 'src/data/company-record.json'), 'utf8'));
const guides = pages.filter(({ name }) => /posts\/(?!index)[^/]+(\/index)?\.html$/.test(name));
for (const { name, text } of [...guides, ...pages.filter(({ name }) => /client\/(llms\.txt|about\/index\.html|faq\/index\.html|ai\/summary\.json|\.well-known\/ai\.txt)$/.test(name))]) if (!text.includes(description)) failures.push(`${name}: does not say what we are in the shared words`);
never('a nationality in what we are', /travelling founders who are not US citizens|excluding United States persons|United States persons|low-tax setups\. Paraguay residency, US LLC formation/);
// 6. The refund as a percentage only.
never('our refund in dollars', /\$ ?7,140/);
// 8. The tax certificate: about a year from filing. (The police guide's fourteen months are somebody's stay in a country.)
never('the old time to a tax certificate', /(about|plan|allow) (about )?fourteen months|two months after the (RUC|tax number)/i);

if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
console.log(`PASS: ${pages.length} pages keep the rulings of 26 December 2026`);
