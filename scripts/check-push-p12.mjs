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
  'paraguay-vs-andorra-tax-residency': [eur(andorra(80000)), eur(12 * 146.99), eur(12 * 808.44), eur(andorra(80000) + 12 * 808.44), `About ${about(fiveYears)}`, `About ${about(50000 + fiveYears)}`, `${usd(5950 + 4 * 1400)} to ${usd(5950 + 4 * 1800)}`, '€1,000,000 invested', '€12,000 for each dependant', 'since 22 December 2025', '100 permits', '+376 872 056'],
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
// The old Andorran price may only appear as the old price.
check(/Before Now .*€600,000 invested/.test(text(page('paraguay-vs-andorra-tax-residency'))), 'Andorra: €600,000 is not marked as the old amount');

if (problems.length) { console.error(`check-push-p12: ${problems.length} problems\n  ${problems.join('\n  ')}`); process.exit(1); }
console.log(`check-push-p12: ok, 3 guides, ${links} links between guides`);
