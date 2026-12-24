// Three guides for people about to choose Paraguay (24 Dec 2026): pros and cons, CRS bank reporting, the passport.
// Run after a build: node scripts/check-push-p17.mjs. Fails when a guide is missing, loses a figure we checked, or its sums stop adding up.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../dist/client');
// guide: [words the page must say, questions the structured data must hold]
const guides = {
  'paraguay-residency-pros-and-cons': [['US$15,090 to US$15,890', 'six tax treaties in force', 'The tax certificate is the last paper in the queue', '30 days to leave', 'PYG 234,154', 'one short visit a year'], ['What are the disadvantages of Paraguay residency?', 'What are the benefits of Paraguay residency?']],
  'paraguay-crs-bank-reporting': [['by 2028', '127 signatories', 'Cayman Islands', 'No date set', 'never went above US$10,000', 'other income and sales'], ['Is Paraguay a CRS country?']],
  'paraguay-passport-visa-free-countries': [['143', 'PYG 240,000', 'three months a year', 'five years'], ['Does Paraguay residency give you a passport?']],
};
const failures = [];
const fail = (ok, message) => ok || failures.push(message);
const pages = {};
for (const [slug, [says, asks]] of Object.entries(guides)) {
  const file = path.join(root, 'posts', slug, 'index.html');
  if (!existsSync(file)) { failures.push(`${slug}: not built`); continue; }
  const html = readFileSync(file, 'utf8');
  const page = pages[slug] = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;|&#x27;|’/g, "'").replace(/\s+/g, ' ');
  const asked = [...html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/g)].map(([, json]) => JSON.parse(json))
    .flatMap((block) => block['@graph'] ?? [block]).filter((node) => node['@type'] === 'FAQPage').flatMap((node) => node.mainEntity.map(({ name }) => name));
  for (const words of says) fail(page.includes(words), `${slug}: no longer says "${words}"`);
  for (const question of asks) fail(asked.includes(question), `${slug}: the structured data lacks "${question}"`);
  fail(!/—|US\$7 masterclass|\$67|24\/7|(?<!disaster for )120 days|non-CRS haven/.test(page), `${slug}: a forbidden phrase is on the page`);
  fail(html.includes('href="/paraguay-setup"') && html.includes('href="/4"'), `${slug}: one of the two offers is not linked`);
  // Every link to another guide must open, and every link to a heading must find it.
  for (const [, target, , anchor] of html.matchAll(/href="\/blog\/posts\/([a-z0-9-]+)\/?(#([a-z0-9-]+))?"/g)) {
    const other = path.join(root, 'posts', target, 'index.html');
    fail(existsSync(other), `${slug}: links to a guide that is not there: ${target}`);
    if (anchor && existsSync(other)) fail(readFileSync(other, 'utf8').includes(`id="${anchor}"`), `${slug}: ${target} has no heading #${anchor}`);
  }
}
// The passport list must hold as many names as it says, and the three groups must add up to the total.
const post = readFileSync(path.resolve(import.meta.dirname, '../src/content/posts/paraguay-passport-visa-free-countries.mdx'), 'utf8');
const groups = [...post.matchAll(/^\*\*[^*]+\((\d+)\):\*\* (.+)\.$/gm)].map(([, count, names]) => [Number(count), names.split(', ').length]);
fail(groups.length === 3, 'passport: the full list has lost a group');
for (const [count, names] of groups) fail(count === names, `passport: the list says ${count} and names ${names}`);
fail(groups.reduce((sum, [count]) => sum + count, 0) === 143, 'passport: the groups do not add up to 143');
// The three-year total for doing it yourself, which the average and the break-even salary are worked out from.
fail(/US\$7,355/.test(pages['paraguay-residency-pros-and-cons'] ?? ''), 'pros and cons: the three-year total is gone');
if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
console.log(`check-push-p17: ok, ${Object.keys(guides).length} guides`);
