// The fact corrections of 24 Dec 2026 in ten guides (package fixD). Run after a build: node scripts/check-push-fixD.mjs
// Works the sums out again, and fails when a corrected line is missing or an old one is back.
import { readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };
const text = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#39;|’/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').replace(/ ([.,;:)])/g, '$1');
const raw = (slug) => readFileSync(path.join(root, `dist/client/posts/${slug}/index.html`), 'utf8');
const pages = {};
const page = (slug) => (pages[slug] ??= text(raw(slug)));
const usd = (n) => Math.round(n).toLocaleString('en-US');

// 1. What a Paraguayan company leaves you: general rules, and the simplified scheme (10% of the lower of profit and 30% of sales).
const paid = (sales, profit, dividend = 0.08) => {
  const net = (company) => ({ company, dividend: (profit - company) * dividend, total: company + (profit - company) * dividend });
  return { general: net(profit * 0.1), simple: net(Math.min(profit, sales * 0.3) * 0.1) };
};
const company = 'paraguay-company-vs-foreign-company';
const hundred = paid(100000, 100000);
for (const way of ['general', 'simple']) for (const n of [hundred[way].company, hundred[way].dividend, hundred[way].total, 100000 - hundred[way].total]) check(page(company).includes(usd(n)), `${company}: ${usd(n)} (${way}) is missing`);
const away = paid(100000, 100000, 0.15);
check(page(company).includes(`US$${usd(away.general.total)} under the general rules and US$${usd(away.simple.total)} in the simplified scheme`), `${company}: the 15% totals are wrong`);
const consultant = paid(72000, 72000);
check(page('paraguay-residency-us-llc').includes(`About $${usd(Math.round(consultant.simple.total / 50) * 50)} for a small EAS in the simplified scheme, about $${usd(Math.round(consultant.general.total / 10) * 10)}`), 'paraguay-residency-us-llc: the company row does not match the sums');

// 2. Corrected lines that must be there, and the old ones that must not come back.
const has = {
  [company]: ["An SA or SRL can't use it", 'importers and exporters must use the general rules', 'informally maintains that it is due', 'bought goods in Korea'],
  'paraguay-residency-us-llc': ['sells through a one-owner US LLC', "the IRS doesn't generally count a move from one foreign country to another as a change"],
  'where-is-your-company-taxed-while-you-travel': ['at most 3% of sales for a small EAS'],
  'bank-tax-residency-self-certification-paraguay': ['Since 1 January 2026, HMRC says people who certify their tax residence', '12 months'],
  'dual-tax-residency-tie-breaker': ['Spain could argue that the tie-breaker never applies to you', "Don't use the tie-breaker on a bank form"],
  'foreign-owned-us-llc-first-year-filings': ['or N/A on line 7d', '304-707-9471'],
  'digital-nomad-taxes': ['if you move back within five years', 'Sales of goods online'],
  'european-nomad-tax-playbook': ['Inheritance tax can follow you for longer', 'for 3 to 10 more years', "Spain could say the treaty doesn't cover you at all"],
};
const gone = {
  [company]: ['so about 17.2% in all', 'not for foreign invoices'],
  'paraguay-residency-us-llc': ['so send a new one', 'Residency: OECD-aligned'],
  'bank-tax-residency-self-certification-paraguay': ['may be able to rely on a treaty tie-breaker'],
  'foreign-owned-us-llc-first-year-filings': ['line 7b', 'by phone, fax or post'],
  'european-nomad-tax-playbook': ['Support your case if a treaty tie-breaker applies'],
};
for (const [slug, lines] of Object.entries(has)) for (const line of lines) check(page(slug).includes(line), `${slug}: "${line}" is missing`);
for (const [slug, lines] of Object.entries(gone)) for (const line of lines) check(!page(slug).includes(line), `${slug}: the old line "${line}" is back`);
check(raw(company).includes('id="who-can-use-the-simplified-scheme"'), `${company}: the heading other guides link to has moved`);

if (failures.length) { console.error(`check-push-fixD: ${failures.length} problem(s)\n- ${failures.join('\n- ')}`); process.exit(1); }
console.log('check-push-fixD: ok');
