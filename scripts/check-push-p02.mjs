// Proof of income and the permanent residency guide (24 Dec 2026). Run after a build: node scripts/check-push-p02.mjs
// Fails when the proof-of-income guide loses a type of earner, a correction or the letter, when a sum in it no longer
// adds up, or when the permanent guide stops opening with "temporary or permanent" and its link.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../dist/client/posts');
const problems = [];
const check = (ok, message) => { if (!ok) problems.push(message); };
const text = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;|’/g, "'").replace(/&quot;|[“”]/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const page = (slug) => { const file = path.join(root, slug, 'index.html'); return existsSync(file) ? readFileSync(file, 'utf8') : ''; };
const prose = (html) => html.slice(html.indexOf('class="prose"')).split('<section class="mt-12"')[0];

const income = page('paraguay-residency-proof-of-income');
check(income, 'the proof-of-income guide is not built');
const words = text(prose(income));
check(words.slice(0, 400).includes("You don't have to prove your income to get temporary residence in Paraguay. You prove it about two years later"), 'proof of income: the first two sentences no longer answer the question');
const [table = ''] = prose(income).match(/<table[\s\S]*?<\/table>/) ?? [];
for (const earner of ['Employed by a company abroad', 'Freelancer with clients abroad', 'work done in Paraguay', 'Owner of a US LLC', 'Shareholder in a company registered in Paraguay', 'Employee in Paraguay', 'Pensioner', 'husband or wife', 'savings, dividends, crypto']) check(text(table).includes(earner), `proof of income: the first table lacks "${earner}"`);
for (const part of [
  'applications filed since 6 July 2026', 'twelve categories', 'Four months is not in the text', 'No amount is given', // where other guides differ
  'confirms that [full name', 'certifica que [nombre completo', 'Soy titular de residencia temporal', // the letter and the question to Migraciones
  'signs in front of a notary', '£45 on paper', "doesn't change your tax", 'quote the permanent stage separately',
]) check(words.includes(part), `proof of income: missing "${part}"`);
for (const [sentence] of words.matchAll(/[^.]*\b0%[^.]*\./g)) check(sentence.includes('outside Paraguay'), `proof of income: 0% without "outside Paraguay": ${sentence.trim().slice(0, 80)}`);

// Sums: the designer's clients, and guaraníes to dollars at PYG 6,240.
const n = (value) => Number(value.replaceAll(',', ''));
const [, all, a, b, c] = words.match(/earns \$([\d,]+) a month from three clients who pay \$([\d,]+), \$([\d,]+) and \$([\d,]+)/) ?? [, '0', '1', '1', '1'];
const [, two, share] = words.match(/cover \$([\d,]+) of the \$[\d,]+, which is (\d+)%/) ?? [, '0', '0'];
check(n(a) + n(b) + n(c) === n(all) && n(a) + n(b) === n(two) && Math.round(100 * n(two) / n(all)) === n(share), 'proof of income: the three-client example does not add up');
let rates = 0;
for (const slug of ['paraguay-residency-proof-of-income', 'paraguay-permanent-residency']) {
  for (const [, pyg, usd] of text(prose(page(slug))).matchAll(/PYG ([\d,]+)[^.|]{0,40}?about US\$([\d,.]*\d)/g)) {
    rates += 1;
    check(Math.abs(n(pyg) / 6240 - n(usd)) <= 1, `${slug}: PYG ${pyg} is not about US$${usd}`);
  }
}
check(rates > 8, `only ${rates} conversions were checked`);

const permanent = prose(page('paraguay-permanent-residency'));
const [first = ''] = permanent.match(/<h2[\s\S]*?<\/h2>/) ?? [];
check(text(first).includes('Temporary or permanent residence'), 'permanent guide: it does not open with "temporary or permanent"');
const [compare = ''] = permanent.match(/<table[\s\S]*?<\/table>/) ?? [];
for (const row of ['Proof of income', 'Police certificate from home', 'Longest time away', 'citizenship', 'income from outside Paraguay']) check(text(compare).includes(row), `permanent guide: the comparison lacks "${row}"`);
check(permanent.split('/blog/posts/paraguay-residency-proof-of-income').length > 2, 'permanent guide: it links to the proof-of-income guide less than twice');

if (problems.length) { console.error(`check-push-p02: ${problems.length} problems\n  ${problems.join('\n  ')}`); process.exit(1); }
console.log(`check-push-p02: ok, ${rates} conversions`);
