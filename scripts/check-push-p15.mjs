// The three guides for British readers (24 Dec 2026). Run after a build: node scripts/check-push-p15.mjs
// Works the sums on the pages out again, and fails when a claim we must not make, or an old figure, comes back.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../dist/client');
const problems = [];
const check = (ok, message) => { if (!ok) problems.push(message); };
const text = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;|’/g, "'").replace(/&quot;|“|”/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const slugs = ['paraguay-residency-for-british-citizens', 'british-expats-in-paraguay', 'paraguay-vs-dubai-for-british-expats'];
const html = {}, words = {};
for (const slug of slugs) {
  const file = path.join(root, `posts/${slug}/index.html`);
  check(existsSync(file), `${slug}: not built`);
  html[slug] = existsSync(file) ? readFileSync(file, 'utf8') : '';
  words[slug] = text(html[slug]);
}
const [residency, living, dubai] = slugs;
const pounds = (n) => `£${Math.round(n).toLocaleString('en-GB')}`;
const has = (slug, part) => check(words[slug].includes(part), `${slug}: missing "${part}"`);

// UK income tax for a British non-resident, 2026 to 2027.
const allowance = 12570;
const tax = (income) => { const t = Math.max(0, income - allowance); return Math.min(t, 37700) * 0.2 + Math.max(0, t - 37700) * 0.4; };
const state = 241.3 * 52;
for (const slug of [living, dubai]) { has(slug, pounds(tax(30000))); has(slug, pounds(Math.min(tax(30000 + state), 30000 * 0.2))); }
has(dubai, pounds(tax(60000)));
has(dubai, pounds(tax(15000)));
has(dubai, pounds(15000 * 0.2)); // rent with the allowance lost
has(living, `£${(241.3 * 1.025 ** 10).toFixed(2)}`);
has(living, `£${(241.3 * 1.025 ** 20).toFixed(2)}`);

// The do-it-yourself total is the sum of its lines, to the nearest ten pounds.
const fixed = 12.5 + 70 + (2 * 45 + 6) + 22 + 368 + 29 + 1 + 40;
has(residency, `About £${Math.round((fixed + 55 + 75) / 10) * 10} to £${Math.round((fixed + 118 + 129) / 10) * 10}`);

// The residence visa: the official pages disagree, so neither answer is given as a fact, and both are linked.
check(/our team confirms what applies at the time/i.test(words[residency]), `${residency}: does not say that our team confirms the visa point`);
for (const link of ['migraciones.gov.py/informacion-sobre-visas', 'comunicado-sobre-requerimiento-de-visas']) check(html[residency].includes(link), `${residency}: no link to ${link}`);

for (const slug of slugs) {
  check(!/—|–/.test(words[slug].split('general information, not tax or legal advice')[0]), `${slug}: a dash in the text`);
  check(!/\$67|24\/7|120 days|taxfreeparaguay/i.test(words[slug]), `${slug}: a claim or offer we don't use`);
  check(!/treaty between the UK and Paraguay (gives|says|means)/i.test(words[slug]), `${slug}: treats a UK treaty with Paraguay as real`);
  for (const [, href] of html[slug].slice(html[slug].indexOf('class="prose"')).matchAll(/href="\/blog\/posts\/([^"#?]+)/g)) check(existsSync(path.join(root, `posts/${href}/index.html`)), `${slug}: dead link to ${href}`);
  const description = html[slug].match(/<meta name="description" content="([^"]*)"/)?.[1].replace(/&#39;/g, "'") ?? '';
  check(description.length > 100 && description.length <= 160, `${slug}: the description has ${description.length} characters`);
}
if (problems.length) { console.error(`check-push-p15: ${problems.length} problems\n  ${problems.join('\n  ')}`); process.exit(1); }
console.log('check-push-p15: ok, 3 guides');
