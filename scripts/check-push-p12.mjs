// The three two-way comparisons of 24 Dec 2026: Portugal, Malta and Andorra. Run after a build: node scripts/check-push-p12.mjs
// Recomputes every worked sum from the official rates and fails when a page shows another figure, an old price or a dead link.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../dist/client');
const problems = [];
const check = (ok, message) => { if (!ok) problems.push(message); };
const text = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;|’/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const page = (slug) => { const file = path.join(root, `posts/${slug}/index.html`); return existsSync(file) ? readFileSync(file, 'utf8') : ''; };
const eur = (n) => `€${Math.round(n).toLocaleString('en-US')}`;
const about = (n) => eur(Math.round(n / 100) * 100);

// Portugal 2026: Article 68 brackets, Article 31 simplified regime, contributions of 21.4% on 70% (base capped at 12 IAS a month).
const brackets = [[8342, 0.122], [12587, 0.152], [17838, 0.207], [23089, 0.236], [29397, 0.306], [43090, 0.346], [46566, 0.431], [86634, 0.446], [Infinity, 0.48]];
const irs = (x) => brackets.reduce(({ tax, low }, [high, rate]) => ({ tax: tax + Math.max(0, Math.min(x, high) - low) * rate, low: high }), { tax: 0, low: 0 }).tax;
const contributions = (fees) => 0.214 * Math.min(0.7 * fees, 144 * 537.13);
const later = (fees) => irs(0.75 * fees - Math.max(0, contributions(fees) - 0.1 * fees));
// Malta: single rates for 2026. Andorra: 10% above €24,000, half of the tax off up to €800.
const malta = (x) => { if (x <= 12000) return 0; if (x <= 16000) return 0.15 * x - 1800; return x <= 60000 ? 0.25 * x - 3400 : 0.35 * x - 9400; };
const andorra = (x) => { const tax = 0.1 * Math.max(0, x - 24000); return tax - Math.min(800, tax / 2); };
// Paraguay, work done there all year: 8%, 9% and 10% of net income, in guaraníes.
const paraguay = (euros) => { const g = euros * 1.0678 * 6243; return (0.08 * Math.min(g, 50e6) + 0.09 * Math.max(0, Math.min(g, 150e6) - 50e6) + 0.1 * Math.max(0, g - 150e6)) / 6243 / 1.0678; };
const fiveYears = 5 * andorra(80000) + 12 * 146.99 + 48 * 808.44;
const usd = (n) => `$${n.toLocaleString('en-US')}`;

const pages = {
  'paraguay-vs-portugal-tax-residency': [eur(irs(30000)), eur(later(80000)), eur(contributions(80000)), eur(80000 - later(80000) - contributions(80000)), about(paraguay(80000)), `about ${about(later(40000) + contributions(40000))} from the third year`, '€3,680 a month in 2026', 'eight months in total', 'within 60 days', '29 December 2025', 'seven years of legal residence'],
  'paraguay-vs-malta-tax-residency': [eur(malta(80000)), eur(0.1 * 80000), eur(malta(30000)), about(paraguay(80000)), '€42,000 a year', 'at least five months', 'four-year limit', '€35,000', 'From €700,000', 'more than 183 days in a year in any other single country', 'closed to EU citizens'],
  'paraguay-vs-andorra-tax-residency': [eur(andorra(80000)), eur(12 * 146.99), eur(12 * 808.44), eur(andorra(80000) + 12 * 808.44), `About ${about(fiveYears)}`, `About ${about(50000 + fiveYears)}`, `after the first Total About ${about(50000 + fiveYears)}, or US$122,300 ${usd(5950 + 4 * 1800)}`, '€1,000,000 invested', '€12,000 for each dependant', 'since 22 December 2025', '100 permits', '+376 872 056'],
};
let links = 0;
for (const [slug, figures] of Object.entries(pages)) {
  const html = page(slug);
  if (!html) { problems.push(`${slug}: the page does not exist`); continue; }
  const words = text(html);
  const prose = html.slice(html.indexOf('class="prose"')).split('<section class="mt-12"')[0];
  for (const figure of figures) check(words.includes(figure), `${slug}: "${figure}" is missing`);
  check(/0% on income (you earn|earned) outside Paraguay/.test(words), `${slug}: the 0% does not say it is for income from outside Paraguay`);
  check(!/—/.test(text(prose)), `${slug}: a dash in the text`);
  check(!/\$67\b|US\$7\b|US\$5,950|24\/7/.test(words), `${slug}: an offer or price we do not use`);
  for (const link of ['href="/4"', 'href="/services"', '/blog/posts/best-tax-residency-digital-nomads']) check(prose.includes(link), `${slug}: no ${link}`);
  check((prose.match(/<table/g) ?? []).length >= 3, `${slug}: fewer than three tables`);
  for (const [, target, , anchor] of prose.matchAll(/href="\/blog\/posts\/([a-z0-9-]+)(#([^"]+))?"/g)) {
    links += 1;
    const other = page(target);
    check(other && (!anchor || other.includes(`id="${anchor}"`)), `${slug}: links to ${target}${anchor ? `#${anchor}` : ''}, which does not exist`);
  }
}
// What the independent fact check of 24 Dec 2026 added or corrected.
const wage = 1568.67; // Andorra's monthly minimum wage since July 2026
for (const [slug, part] of [
  ['paraguay-vs-portugal-tax-residency', '€920 a month in 2026 for the first adult'], ['paraguay-vs-portugal-tax-residency', 'generally exempts income from abroad'],
  ['paraguay-vs-portugal-tax-residency', 'Five rules decide it'], ['paraguay-vs-portugal-tax-residency', 'Leaving counts as selling your crypto'],
  ['paraguay-vs-portugal-tax-residency', 'repealed from 1 January 2024, with transitional protection'], ['paraguay-vs-portugal-tax-residency', 'once by more than 25%'],
  ['paraguay-vs-malta-tax-residency', 'Does the nomad permit make you tax resident in Malta?'], ['paraguay-vs-malta-tax-residency', 'more than 183 days there in a calendar year'],
  ['paraguay-vs-malta-tax-residency', `${eur(60000 + 37000 + 2000)} once`], ['paraguay-vs-malta-tax-residency', 'The first permit lasts one year'],
  ['paraguay-vs-andorra-tax-residency', `${about(wage * 36)} a year (US$60,300)`], ['paraguay-vs-andorra-tax-residency', `about ${about(wage * 12)} more for each dependant`],
  ['paraguay-vs-andorra-tax-residency', 'Andorran investment funds, count for 36 months at most'], ['paraguay-vs-andorra-tax-residency', '€1,000,000, or €400,000 through the Housing Fund, plus €50,000 that you don\'t get back'],
]) check(text(page(slug)).includes(part), `${slug}: "${part}" is missing`);
check(!/Shares and funds count|There are two unknowns/.test(text(page('paraguay-vs-andorra-tax-residency'))), 'Andorra: a sentence that the fact check found wrong');
for (const slug of Object.keys(pages)) {
  const html = page(slug);
  check(html.includes('/blog/posts/paraguay-tax-residency-guide'), `${slug}: no link to how Paraguay confirms tax residence`);
  check(!/\b120 days/.test(text(html)), `${slug}: cites a day count for Paraguay`);
}
// The old Andorran price may only appear as the old price.
check(/Before Now .*€600,000 invested/.test(text(page('paraguay-vs-andorra-tax-residency'))), 'Andorra: €600,000 is not marked as the old amount');

if (problems.length) { console.error(`check-push-p12: ${problems.length} problems\n  ${problems.join('\n  ')}`); process.exit(1); }
console.log(`check-push-p12: ok, 3 guides, ${links} links between guides`);
