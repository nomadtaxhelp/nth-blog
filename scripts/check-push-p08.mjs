// The glossary's Paraguayan offices and papers, and one pair of police and INTERPOL fees (24 Dec 2026, items 20 and 21 of
// the search map). Run after a build: node scripts/check-push-p08.mjs
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../dist/client');
const read = (file) => readFileSync(path.join(root, file), 'utf8');
const problems = [];
const check = (ok, message) => { if (!ok) problems.push(message); };
const text = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;|’/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ');

const glossary = read('glossary/index.html');
const data = glossary.match(/"hasDefinedTerm":(\[[\s\S]*?\])[,}]/)?.[1] ?? '';
const ids = [...glossary.matchAll(/<div id="([^"]+)" class="scroll-mt-24"/g)].map(([, id]) => id);
check(new Set(ids).size === ids.length, 'the glossary uses an id twice');
for (const id of ['irp', 'iva', 'eas', 'migraciones', 'dnit', 'precaria', 'radicacion', 'vida', 'interpol', 'antecedentes', 'registro', 'traductor', 'movimiento', 'solvencia']) {
  check(ids.includes(id), `the glossary has no ${id}`);
  check(data.includes(`glossary#${id}"`), `${id} is not in the glossary's page data`);
}
check(!/—/.test(text(glossary)), 'the glossary shows a dash');

// Every link from the glossary to one of our guides opens a page, at a heading that exists.
for (const [, slug, , anchor] of glossary.matchAll(/href="\/blog\/posts\/([a-z0-9-]+)(#([^"]+))?"/g)) {
  const file = `posts/${slug}/index.html`;
  check(existsSync(path.join(root, file)), `the glossary links to ${slug}, which does not exist`);
  if (anchor && existsSync(path.join(root, file))) check(read(file).includes(`id="${anchor}"`), `the glossary links to ${slug}#${anchor}, which is not a heading there`);
}

// Every guide link to a glossary term lands on one.
for (const { name } of readdirSync(path.join(root, 'posts'), { withFileTypes: true }).filter((entry) => entry.isDirectory())) {
  for (const [, id] of read(`posts/${name}/index.html`).matchAll(/href="\/blog\/glossary#([^"]+)"/g)) check(ids.includes(id), `${name}: the glossary has no ${id}`);
}

// One pair of fees, PYG 112,000 and PYG 67,000, in the cost guide and the ID card guide.
for (const file of readdirSync(root, { recursive: true }).filter((file) => /\.(html|md|txt|json)$/.test(file))) check(!/111,502|PYG 63,000/.test(read(file)), `${file}: the second pair of police and INTERPOL fees`);
const cost = text(read('posts/paraguay-tax-residency-cost-2026/index.html'));
check(/About US\$29\. .{0,60}about PYG 112,000 and PYG 67,000/.test(cost), 'cost guide: step 3 does not give PYG 112,000 and PYG 67,000');
check(/INTERPOL record \(PYG 112,000\), the police IT record \(PYG 67,000\)/.test(cost), 'cost guide: step 8 gives other fees than step 3');
const card = text(read('posts/paraguay-cedula-for-foreigners/index.html'));
check(/INTERPOL record \(reported\) about 112,000/.test(card) && /Police IT record \(reported\) 67,000/.test(card), 'ID card guide: other fees than the cost guide');

if (problems.length) { console.error(`check-push-p08: ${problems.length} problems\n  ${problems.join('\n  ')}`); process.exit(1); }
console.log(`check-push-p08: ok, ${ids.length} terms`);
