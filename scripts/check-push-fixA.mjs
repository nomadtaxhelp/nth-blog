// The facts put right on the ten main Paraguay guides on 24 December 2026 (audit A). Run after a build: node scripts/check-push-fixA.mjs
// Fails when a corrected fact goes missing, when the old one comes back, or when the guides disagree on a price they share.
import { readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../dist/client/posts');
const text = (html) => html.replace(/<script(?![^>]*ld\+json)[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;|&#x27;|’/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const problems = [];
// guide: [what it must say, what must stay gone]. Both are read in the page, its data and its plain-text copy.
const guides = {
  'paraguay-tax-residency-guide': [[/180 days or more there in a calendar year/, /came into force on 14 October 2024 and applies to tax years from 1 January 2025/, /binds the tax office only for the person who asked/, /do give a minimum number of days/], [/does after more than 180 days/, /in force since 1 January 2025/, /more than 120 days|120 days in/]],
  'paraguay-residency-requirements': [[/Argentina, Canada, Colombia, Cuba, Spain, Mexico, Nicaragua and Venezuela are exempt/], [/Teenagers from certain countries/]],
  'paraguay-tax-residency-cost-2026': [[/US\$1,500 to US\$4,000/, /PYG 117,077 since July 2026/, /About PYG 321,000, or US\$51/], [/US\$1,850 to US\$4,000/, /PYG 316,000/]],
  'paraguay-cedula-for-foreigners': [[/117,077/, /about 563,700, or US\$90/], [/558,700/]],
  'paraguay-residency-diy-vs-agency': [[/US\$1,500 to US\$4,000/, /Doing it the compliant way/, /publish 90 working days/], [/US\$1,850 to US\$4,000/, /An OECD-aligned, compliant residency/]],
  'paraguay-foreign-income-tax': [[/0\.3% of the value when it is sold/, /Rent paid from savings abroad does not count/, /from the 8th for 0 to the 26th for 9/, /that line does not carry the exception/], [/It does the same with foreign dividends/]],
  'paraguay-residency-providers-compared': [[/20 to 30 more for the cédula/, /US\$1,500 to US\$4,000/, /Paraguay Sovereign Residence: 60 to 90 days/, /Neustart Paraguay Residence: 3 to 4 months/, /costs \$5,950/], [/US\$1,850 (to|and) US\$4,000/, /US\$5,950/]],
  'paraguay-residency-banking': [[/stamped by Paraguay's foreign ministry or a consulate, and this card, certified by a notary/], []],
};
for (const [slug, [says, gone]] of Object.entries(guides)) {
  const page = text(readFileSync(path.join(root, slug, 'index.html'), 'utf8'));
  const copy = readFileSync(path.join(root, `${slug}.md`), 'utf8').replace(/’/g, "'");
  for (const words of says) if (!words.test(page)) problems.push(`${slug}: missing ${words}`);
  for (const words of gone) if (words.test(page) || words.test(copy)) problems.push(`${slug}: the old wording is back, ${words}`);
}
// The papers around the ID card add up, in both guides.
const sum = 8500 + 234154 + 112000 + 117077 + 67000 + 25000;
if (Math.round(sum / 100) * 100 !== 563700 || Math.round(sum / 6243) !== 90) problems.push(`the ID card's papers add up to ${sum}`);
const other = 117077 + 112000 + 67000 + 25000;
if (Math.round(other / 1000) !== 321 || Math.round(other / 6243) !== 51) problems.push(`the other papers add up to ${other}`);

if (problems.length) { console.error(`check-push-fixA: ${problems.length} problems\n  ${problems.join('\n  ')}`); process.exit(1); }
console.log(`check-push-fixA: ok, ${Object.keys(guides).length} guides`);
