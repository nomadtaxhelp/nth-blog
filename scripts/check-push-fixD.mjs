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

// 3. The added sections. The Paraguay salary estimate and the freelancer table are worked out again from their inputs.
const pay = 'remote-worker-take-home-pay-by-country';
const rate = 6240;
const irp = (base) => 0.08 * Math.min(base, 50e6) + 0.09 * Math.max(0, Math.min(base, 150e6) - 50e6) + 0.1 * Math.max(0, base - 150e6);
const gross = 100000 * rate;
const month = gross / 13;
// IPS leaves the 13th salary (aguinaldo) out of the pay it charges on, so there is one figure and no range (27 Dec 2026).
const ips = 0.09 * 12 * month;
const kept = (gross - ips - irp(12 * month - ips)) / rate;
const ten = (n) => usd(Math.round(n / 10) * 10);
check(page(pay).includes(`We make it about US$${ten(kept)}`), `${pay}: the Paraguay figure should be US$${ten(kept)}`);
check(page(pay).includes(`About US$${ten(irp(gross) / rate)} before deductions`), `${pay}: the figure for freelance work in Paraguay should be US$${ten(irp(gross) / rate)}`);
const euros = 100000 * 0.92584;
const cyprus = (0.2 * 10000 + 0.25 * 10000 + 0.3 * 30000 + 0.35 * (euros - 72000)) / 0.92584;
check(page(pay).includes(`About US$${ten(cyprus)}`), `${pay}: the Cyprus freelancer figure should be US$${ten(cyprus)}`);
check(!page(pay).includes('None noted'), `${pay}: the empty regime rows are back`);
const form = 'foreign-owned-us-llc-first-year-filings';
check(page(form).includes(`$${usd(2000 + 500)}. That is $2,000 plus $500`), `${form}: lines 1f and 1h do not add up`);

const added = {
  [company]: ['How do you open an EAS, in order?', 'What happens after day three?', 'What if you already have a company?'],
  'paraguay-residency-us-llc': ['Which state should the LLC be in?', 'Form 1065'],
  'where-is-your-company-taxed-while-you-travel': ['Estonian OÜ', 'Hong Kong Ltd', 'UAE company', 'Cyprus Ltd', 'Bulgarian EOOD', 'Every company still has to have at least one place of management', 'What if it has already happened?'],
  'bank-tax-residency-self-certification-paraguay': ["What happens if you don't answer the bank?"],
  'dual-tax-residency-tie-breaker': ['Lena', 'Omar', 'three years to ask'],
  [form]: ['How do you fill in Form 5472, line by line?', 'What if you missed the deadline?', 'What if the LLC is in another state?', 'What about year two, a quiet year, or closing the LLC?'],
  'digital-nomad-taxes': ['Forgetting inheritance tax'],
  'can-digital-nomads-be-tax-resident-nowhere': ['Which countries keep hold of you after you leave?', 'The year you move and the next three', "What should you do if you're in this position now?"],
  'european-nomad-tax-playbook': ['When in the year should you leave?', "Is Paraguay on Spain's tax haven list?", 'If you have a UK pension'],
};
const anchors = {
  [form]: 'what-if-you-missed-the-deadline',
  [pay]: 'where-would-paraguay-come',
  'paraguay-residency-us-llc': 'which-state-should-the-llc-be-in',
};
// After the independent check: Delaware's fee schedule of August 2026, and the "own name or LLC" answer limited to services.
for (const slug of [company, 'paraguay-residency-us-llc', form]) {
  check(page(slug).includes('$110') && !/\$90 (?:to|\$)/.test(page(slug)), `${slug}: Delaware's formation fee is $110 since August 2026`);
  check(!raw(slug).includes('Aug09feesch'), `${slug}: links Delaware's 2009 fee schedule`);
}
check(page('paraguay-residency-us-llc').includes('If you sell your own services, an LLC and your own name come out the same') && !page('paraguay-residency-us-llc').includes('On Paraguayan tax it makes no difference'), 'paraguay-residency-us-llc: the company answer must be limited to services');
check(page(company).includes(`PYG ${(1200 * 3044000 / 1e9).toFixed(2)} billion`), `${company}: the capital threshold does not match the July 2026 minimum wage`);
for (const [slug, lines] of Object.entries(added)) for (const line of lines) check(page(slug).includes(line), `${slug}: the added section "${line}" is missing`);
for (const [slug, id] of Object.entries(anchors)) check(raw(slug).includes(`id="${id}"`), `${slug}: the heading #${id} that another line links to is missing`);

if (failures.length) { console.error(`check-push-fixD: ${failures.length} problem(s)\n- ${failures.join('\n- ')}`); process.exit(1); }
console.log('check-push-fixD: ok');
