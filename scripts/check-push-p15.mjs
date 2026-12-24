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
// The same rent and £40,500 of dividends taxed the ordinary way: 10.75% in the basic band, 35.75% above it, £500 free.
const basicLeft = 37700 - (15000 - allowance) - 500;
has(dubai, pounds(Math.round((tax(15000) + basicLeft * 0.1075 + (40000 - basicLeft) * 0.3575) / 10) * 10));
has(living, `£${(241.3 * 1.025 ** 10).toFixed(2)}`);
has(living, `£${(241.3 * 1.025 ** 20).toFixed(2)}`);

// The do-it-yourself total is the sum of its lines, to the nearest ten pounds.
const fixed = 12.5 + 70 + (2 * 45 + 6) + 22 + 368 + 29 + 29 + 1 + 40; // 368 + 29 + 29: permit, visa waiver, residence certificate
has(residency, `About £${Math.round((fixed + 55 + 75) / 10) * 10} to £${Math.round((fixed + 118 + 129) / 10) * 10}`);

// The residence visa: none needed, the waiver and its fee are named, and both sources are linked, on all three pages.
check(2926925 + 2 * 234154 === 3395233, 'the three official fees do not make the list\'s own total');
has(residency, 'PYG 3,395,233');
for (const slug of slugs) {
  for (const part of ['needs none to apply for residence: you fly in, keep your entry stamp and file in person', 'Resolution DNM 704/2023', 'PYG 234,154']) has(slug, part);
  for (const link of ['Resolucion_DNM_Ndeg704.pdf', 'migraciones.gov.py/aranceles-migratorios']) check(html[slug].includes(link), `${slug}: no link to ${link}`);
  check(!/pages (disagree|don't agree)|our team confirms|visa question|£770|£890/i.test(words[slug]), `${slug}: the old visa wording or total is back`);
}

// Points the fact check of 24 December 2026 corrected.
for (const country of ['Bolivia', 'Brazil', 'Colombia', 'Guyana', 'Peru']) check(words[residency].match(/health ministry asks[^.]*\./)?.[0].includes(country), `${residency}: the yellow fever list lacks ${country}`);
for (const part of ['form R43', 'February 2013', 'check any residency requirements']) has(living, part);
check(!/no British quarter|You are allowed to keep your account/.test(words[living]), `${living}: an overstated claim is back`);
for (const part of ['form DT-Individual', 'one of the main purposes of an arrangement', 'our estimate', "can't post certificates to the UAE"]) has(dubai, part);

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
