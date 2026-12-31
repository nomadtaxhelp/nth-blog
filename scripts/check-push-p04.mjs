// The two guides of 24 Dec 2026: the easiest countries to get residency, and Paraguay vs Cyprus.
// Run after a build: node scripts/check-push-p04.mjs
// Fails when a page is missing, a sum on it no longer adds up, a dated rule goes back to its old version, or an offer or 0% line breaks our facts.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../dist/client');
const problems = [];
const check = (ok, message) => { if (!ok) problems.push(message); };
const text = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;|’/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').replace(/ ([.,;:)])/g, '$1');
const eur = (n) => `€${n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2 })}`;
const near = (a, b, tolerance) => Math.abs(a - b) <= tolerance;

const pages = {};
const html = (slug) => readFileSync(path.join(root, 'posts', slug, 'index.html'), 'utf8');
for (const slug of ['easiest-countries-to-get-residency', 'paraguay-vs-cyprus-tax-residency']) {
  const file = path.join(root, 'posts', slug, 'index.html');
  if (!existsSync(file)) { check(false, `${slug}: the page was not built`); continue; }
  const html = readFileSync(file, 'utf8');
  pages[slug] = text(html);
  const source = readFileSync(path.resolve(import.meta.dirname, `../src/content/posts/${slug}.mdx`), 'utf8');
  check(html.match(/<meta name="description" content="([^"]*)"/)[1].replace(/&#39;/g, "'").length <= 165, `${slug}: the description is too long for Google`);
  check(!source.includes('\u2014'), `${slug}: an em dash`);
  check(!/\$67\b(?!,)|\/call\b|taxfreeparaguay|120 days|24\/7/.test(source), `${slug}: something we never put in a guide`);
  check(source.includes('](/4)') && source.includes('](/services)') && source.includes('$5,950'), `${slug}: the two offers are not both there`);
  check((source.match(/checked 24 December 2026/g) ?? []).length >= 20, `${slug}: fewer than 20 sources dated 24 December 2026`);
  for (const [, target] of source.matchAll(/\]\(\/blog\/posts\/([a-z0-9-]+)/g)) check(existsSync(path.join(root, 'posts', target, 'index.html')), `${slug}: links to a guide that does not exist (${target})`);
  // A paragraph that gives Paraguay's 0% says which income it is for.
  for (const line of source.split('\n').filter((l) => /0% (personal income tax )?(there|in Paraguay)/.test(l) && !l.startsWith('|'))) check(/outside (Paraguay|it)|elsewhere|abroad/i.test(line), `${slug}: 0% without "outside Paraguay": ${line.slice(0, 80)}`);
}

const easiest = pages['easiest-countries-to-get-residency'];
if (easiest) {
  // Rates: European Central Bank and National Bank of Georgia, 23 and 24 Dec 2026; the dirham is pegged.
  const perDollar = { MXN: 21.4044 / 1.0678, MYR: 4.4527 / 1.0678, PYG: 6243, AED: 3.6725, GEL: 2.5843, EUR: 1 / 1.0678 };
  for (const [local, currency, dollars, tolerance] of [[79771, 'MXN', 3980, 10], [1344373, 'MXN', 67100, 100], [11572, 'MXN', 577, 1], [1440, 'MYR', 344, 2], [2926925, 'PYG', 470, 2], [740, 'AED', 201, 1], [200, 'GEL', 77, 1], [30000, 'GEL', 11600, 20], [3001, 'EUR', 3200, 10]]) {
    check(near(local / perDollar[currency], dollars, tolerance) && easiest.includes(`US$${dollars.toLocaleString('en-US')}`), `easiest: ${local} ${currency} is not shown as US$${dollars}`);
  }
  check(easiest.includes('US$88 for the visa') && !easiest.includes('US$56 for the visa'), "easiest: Mexico's visa fee since 1 January 2027");
  check(near((1286 * 14 * 2) / 12, 3001, 1) && easiest.includes('€3,001') && easiest.includes('€2,572'), "easiest: Spain's 2027 income figure");
  check(easiest.includes(`US$${(5200 * 12).toLocaleString('en-US')}`), "easiest: Tom's yearly salary");
  check(/One year, renewable for one more/.test(easiest) && /180 days in the country/.test(easiest) && !/wants 80 days/.test(easiest), 'easiest: how long Costa Rica lasts');
  // The independent check of 24 Dec 2026: what the first version left out.
  check(/<h2[^>]*>[^<]*permanent residency most easily/i.test(html('easiest-countries-to-get-residency')) && /Permanent Residency/.test(html('easiest-countries-to-get-residency').match(/<title>([^<]*)</)[1]), 'easiest: permanent residency is not in the title and a heading');
  check(/for life of at least US\$1,000 a month/.test(easiest), "easiest: Panama's pensioner permit");
  check(/within 55 days/.test(easiest) && /55 calendar days/.test(easiest) && !/Mexico beats everyone/.test(easiest), "easiest: Mexico's return limit");
  check(/GEL 30,000/.test(easiest), 'easiest: the insurance Georgia asks for');
  check(/RETA/.test(easiest) && /24%/.test(easiest) && /€73\.26/.test(easiest), 'easiest: Spanish social security, tax regime and fee');
  check(/What about Portugal and Albania\?/.test(easiest) && /left them out of the tables because/.test(easiest), 'easiest: why Portugal and Albania are left out');
  check(/1 March 2026/.test(easiest) && /not a residence permit/.test(easiest), "easiest: Georgia's visa-free year is not a permit, and its 2026 rule");
  for (const country of ['Paraguay', 'UAE', 'Mexico', 'Georgia', 'Costa Rica', 'Malaysia', 'Spain', 'Uruguay', 'Panama']) check(easiest.split(country).length > 5, `easiest: ${country} is missing from the tables`);
}

const cyprus = pages['paraguay-vs-cyprus-tax-residency'];
if (cyprus) {
  const profit = 100000;
  const left = profit * 0.85;
  const health = Math.round(left * 0.0265 * 100) / 100;
  const cyprusTotal = profit * 0.15 + health;
  const paraguayTotal = profit * 0.1 + profit * 0.9 * 0.08;
  for (const figure of [left, health, cyprusTotal, profit - cyprusTotal, paraguayTotal, profit - paraguayTotal, cyprusTotal - paraguayTotal]) check(cyprus.includes(eur(figure)), `cyprus: the 100,000 example does not show ${eur(figure)}`);
  const income = 60000;
  const social = income * 0.166;
  const gesy = income * 0.04;
  const taxable = income - Math.min(social + gesy, income / 5);
  const bands = [[22000, 0], [32000, 0.2], [42000, 0.25], [72000, 0.3], [Infinity, 0.35]];
  const tax = bands.reduce((sum, [top, share], i) => sum + Math.max(0, Math.min(taxable, top) - (i ? bands[i - 1][0] : 0)) * share, 0);
  for (const figure of [social, gesy, tax, social + gesy + tax]) check(cyprus.includes(eur(Math.round(figure))), `cyprus: the freelancer example does not show ${eur(Math.round(figure))}`);
  check(near((social + gesy + tax) / income, 0.31, 0.005), 'cyprus: the freelancer share is not 31%');
  check(/only where a tax treaty exists/i.test(cyprus) && /€80/.test(cyprus), 'cyprus: the certificate needs a treaty and costs 80 euros');
  check(/Law 244\(I\)\/2025/.test(cyprus) && /1 January 2026/.test(cyprus), 'cyprus: the condition that ended in 2026');
  const small = 100000 * 0.3 * 0.1;
  const smallDividend = (100000 - small) * 0.08;
  for (const figure of [small, 100000 - small, smallDividend, small + smallDividend, 100000 - small - smallDividend]) check(cyprus.includes(eur(figure)), `cyprus: the simplified scheme does not show ${eur(figure)}`);
  check(/before the 60 days are over/.test(cyprus) && !/apply after the year has ended/.test(cyprus), 'cyprus: the certificate can come before the 60 days');
  check(/€300,000/.test(cyprus) && /without pay/.test(cyprus), 'cyprus: the investor route for people without an EU passport');
  check(/T\.D\. 38/.test(cyprus) && /Companies Register/.test(cyprus) && /available to you at any time/.test(cyprus), 'cyprus: the non-dom form and the home and director tests');
  // We never promise a date for the Paraguayan certificate (24 Dec 2026).
  check(!/fourteen months/.test(cyprus), 'cyprus: a date for the Paraguayan certificate');
  check(/bans economic activity/.test(cyprus) && /four months/.test(cyprus), 'cyprus: who may live there');
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('Both new guides are built, their sums add up, and their offers and dated rules are right.');
