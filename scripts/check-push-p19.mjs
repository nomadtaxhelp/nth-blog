// The Latin America residency guide and the low-tax guide for British readers (24 Dec 2026).
// Run after a build: node scripts/check-push-p19.mjs (add --live to fail on links to guides that are not published yet)
// Works the sums on the pages out again, and fails when one is wrong or a claim we must not make comes back.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../dist/client');
const problems = [];
const check = (ok, message) => { if (!ok) problems.push(message); };
const text = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;|’/g, "'").replace(/&quot;|“|”/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const latin = 'easiest-residency-in-latin-america', uk = 'low-tax-countries-for-uk-citizens';
// Guides in other open pull requests of the same day. They must exist before this one goes live.
const pending = ['paraguay-residency-for-british-citizens', 'paraguay-vs-dubai-for-british-expats'];
const waiting = new Set();
const html = {}, words = {};
for (const slug of [latin, uk]) {
  const file = path.join(root, `posts/${slug}/index.html`);
  check(existsSync(file), `${slug}: not built`);
  html[slug] = existsSync(file) ? readFileSync(file, 'utf8') : '';
  words[slug] = text(html[slug]);
}
const n = (value) => Math.round(value).toLocaleString('en-US');
const has = (slug, part) => check(words[slug].includes(part), `${slug}: missing "${part}"`);

// Market rates of 24 December 2026, per US dollar.
const rate = { COP: 3479.98, ARS: 1629.22, MXN: 19.933, PYG: 6215.44, GBP: 0.784152, EUR: 0.936496, GEL: 2.584545, AED: 3.6725 };

// Latin America: the income lines, in December 2026 and January 2027.
const colombia = [3 * 1750905, 3 * 1927746], argentina = [5 * 406400, 5 * 414200], ecuador = [3 * 482, 3 * 500];
for (const cop of colombia) has(latin, `COP ${n(cop)}, about US$${n(cop / rate.COP)}`);
for (const ars of argentina) has(latin, `ARS ${n(ars)}, about US$${n(ars / rate.ARS)}`);
for (const usd of ecuador) has(latin, `US$${n(usd)}`);
has(latin, `ARS ${n(5 * 437000)}`);
has(latin, `US$${n(79771 / rate.MXN)} a month`);
has(latin, `US$${n(1344373 / rate.MXN)} in savings`);
has(latin, 'US$88 for the visa');
has(latin, `MXN 11,572, about US$${n(11572 / rate.MXN)}`);
has(latin, `PYG 2,926,925, about US$${n(2926925 / rate.PYG)}`);
has(latin, `ARS 100,000 or about US$${n(100000 / rate.ARS)}`);
has(latin, `would have cleared by US$${n(1600 - Math.round(colombia[0] / rate.COP))}`);
has(latin, `misses it by about US$${n(Math.round(colombia[1] / rate.COP) - 1600)}`);
has(latin, `S/58.80, about US$${n(58.8 / 3.4877)}`);
// Rules that must stay in line with the other guides, after the fact check of 24 December 2026.
for (const part of [/the law wants 180 days in the country/, /first card lasts one year/i, /within 55 days of its end/, /a pension for life of US\$1,000 a month/, /certified by a notary/, /The law sets no limit on the temporary card/, /More than 183 days in a row abroad/, /The residence card is not a tax certificate/, /five countries that still give permanent residence straight away/]) check(part.test(words[latin]), `${latin}: missing ${part}`);
check(!/exception that is left|About 90 days a year|by your employer|only after 80 days/.test(words[latin]), `${latin}: an old, wrong rule is back`);
check(/pay for personal work doesn't count towards the rentista permit/.test(words[latin]), `${latin}: does not say that Argentina refuses pay for work`);
check(/A residence card from Paraguay doesn't open this door/.test(words[latin]), `${latin}: does not say that a Paraguayan card gives no Mercosur right`);

// British readers: tax on £50,000 and £100,000 of self-employed profit.
const band = (value, steps) => steps.reduce((sum, [from, to, share]) => sum + Math.max(0, Math.min(value, to) - from) * share, 0);
const top = Infinity;
const ukTax = (p) => band(p, [[12570, 50270, 0.2], [50270, 125140, 0.4]]) + band(p, [[12570, 50270, 0.06], [50270, top, 0.02]]);
const island = (p) => band(p, [[17000, 23500, 0.1], [23500, top, 0.21]]) + 351 + band(p, [[9152, 56264, 0.08], [56264, top, 0.01]]);
const euros = (p) => (p / rate.GBP) * rate.EUR, back = (e) => (e / rate.EUR) * rate.GBP;
const cyprus = (p) => back(band(euros(p), [[22000, 32000, 0.2], [32000, 42000, 0.25], [42000, 72000, 0.3], [72000, top, 0.35]]));
const panama = (p) => band(p / rate.GBP, [[11000, 50000, 0.15], [50000, top, 0.25]]) * rate.GBP;
const paraguay = (p) => (band((p / rate.GBP) * rate.PYG, [[0, 50e6, 0.08], [50e6, 150e6, 0.09], [150e6, top, 0.1]]) / rate.PYG) * rate.GBP;
for (const p of [50000, 100000]) { has(uk, `£${n(ukTax(p))}`); has(uk, `£${n(island(p))}`); }
has(uk, `£${n(island(50000) - ukTax(50000))} more on the island`);
has(uk, `£${n(ukTax(100000) - island(100000))} less on the island`);
has(uk, `About £${n(cyprus(50000))}`);
has(uk, `about £${n(cyprus(100000))} in income tax`);
has(uk, `About £${n(panama(50000))}`);
has(uk, `About £${n(paraguay(50000 / 1.1))}, plus £${n(50000 / 11)} of VAT`);
const andorra = (p) => { const due = (euros(p) - 24000) * 0.1; return back(due - Math.min(due / 2, 800)); }; // half the tax off, €800 at most
has(uk, `About £${n(andorra(50000))}, plus social security of about £${n(back(808.44 * 12))}`);
has(uk, `about £${n(back(1000000) / 1000)},000 to place there`);
has(uk, `or £${n((740 / rate.AED) * rate.GBP)}`);
has(uk, `about £${n(((1e6 / rate.AED) * rate.GBP) / 1000)},000. Above that`);
has(uk, `about £${n(17000 * 0.16 + 8000 * 0.19 + 15000 * 0.25 + 10000 * 0.28)} at the 2025 to 2026 rates`); // Gibraltar
has(uk, `GEL 50,000 of turnover a year, about £${n(Math.round(((50000 / rate.GEL) * rate.GBP) / 10) * 10)}`);
for (const part of [/"Standard" status/, /individual entrepreneur who needs a residence permit/, /at least four of the seven tax years/, /Living from dividends or interest Cyprus/, /Four years is the most you can have/, /tax office decides on the certificate case by case/]) check(part.test(words[uk]), `${uk}: missing ${part}`);
check((50000 / rate.GBP) * rate.GEL < 500000 && (100000 / rate.GBP) * rate.AED < 1e6, `${uk}: Georgia's or the UAE's turnover line no longer fits the examples`);
check(/counts a resident's fees from clients abroad as Georgian/.test(words[uk]), `${uk}: Georgia's row no longer says that foreign clients count as Georgian income`);
check(/Paraguay No No No/.test(words[uk]), `${uk}: the pension table no longer says that Paraguay has no treaty, no increase and no S1`);

for (const slug of [latin, uk]) {
  check(!/—|–/.test(words[slug].split('general information, not tax or legal advice')[0]), `${slug}: a dash in the text`);
  check(!/\$67(?!,)|24\/7|120 days|taxfreeparaguay/i.test(words[slug]), `${slug}: a claim or offer we don't use`);
  check(!/\b0% on (?!income from outside Paraguay)/i.test(words[slug]), `${slug}: a 0% that does not say "income from outside Paraguay"`);
  for (const [, href] of html[slug].slice(html[slug].indexOf('class="prose"')).matchAll(/href="\/blog\/posts\/([^"#?]+)/g)) {
    if (existsSync(path.join(root, `posts/${href}/index.html`))) continue;
    if (pending.includes(href)) waiting.add(href); else problems.push(`${slug}: dead link to ${href}`);
  }
  const description = html[slug].match(/<meta name="description" content="([^"]*)"/)?.[1].replace(/&#39;/g, "'") ?? '';
  check(description.length > 100 && description.length <= 160, `${slug}: the description has ${description.length} characters`);
}
if (process.argv.includes('--live')) for (const href of waiting) problems.push(`link to a guide that is not published: ${href}`);
if (problems.length) { console.error(`check-push-p19: ${problems.length} problems\n  ${problems.join('\n  ')}`); process.exit(1); }
console.log(`check-push-p19: ok, 2 guides${waiting.size ? `; waiting for these guides from other pull requests: ${[...waiting].join(', ')}` : ''}`);
