// The deeper comparison guides and UK papers guide of 24 Dec 2026 (package fixC, second part). Run after a build: node scripts/check-push-fixC2.mjs
// Works the worked examples out again from their rates, counts Panama's list, and fails when a needed part is missing or a cut line is back.
import { readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };
const raw = (slug) => readFileSync(path.join(root, `dist/client/posts/${slug}/index.html`), 'utf8');
const text = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#39;|’/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').replace(/ ([.,;:)])/g, '$1');
const names = { georgia: 'paraguay-vs-georgia-tax-residency', dubai: 'paraguay-vs-dubai-tax-residency', panama: 'paraguay-vs-panama-tax-residency', uruguay: 'paraguay-vs-uruguay-tax-residency', uk: 'paraguay-residency-uk-documents' };
const html = Object.fromEntries(Object.entries(names).map(([key, slug]) => [key, raw(slug)]));
const page = Object.fromEntries(Object.entries(html).map(([key, value]) => [key, text(value)]));
const says = (key, ...lines) => { for (const line of lines) check(page[key].includes(line), `${names[key]}: "${line}" is missing`); };
const money = (value) => `US$${value.toLocaleString('en-US')}`;
const ten = (value) => Math.round(value / 10) * 10;

// 1. The sums, from the rates.
const PYG = 6243;
const bands = (income, steps) => steps.reduce((tax, [from, to, rate]) => tax + Math.max(0, Math.min(income, to) - from) * rate, 0);
const paraguay = (income) => ten(bands(income * PYG, [[0, 50e6, 0.08], [50e6, 150e6, 0.09], [150e6, Infinity, 0.1]]) / PYG);
// The VAT is inside a freelancer's price and comes off first, and so does an employee's 9% social security.
const vat = ten(80000 / 11), freelancer = paraguay(80000 / 1.1), employee = paraguay(80000 * 0.91);
const panama = bands(80000, [[0, 11000, 0], [11000, 50000, 0.15], [50000, Infinity, 0.25]]);
says('georgia', `About ${money(freelancer)} income tax and ${money(vat)} VAT`, `${money(80000 * 0.01)} with the 1% status`, `Up to ${money(80000 * 0.2)} without it`, 'GEL 900');
says('panama', money(panama), `About ${money(employee)}, plus ${money(80000 * 0.09)} for the 9% social security`, `About ${money(freelancer)}, plus ${money(vat)} of VAT`, '15% of US$39,000 plus 25% of US$30,000', 'US$5,030');
check(Math.round((2740 * 1.07 + 2 * 1050) / 10) * 10 === 5030, "Panama: the couple's bill does not add up");
for (const [aed, usd] of [[67398, 18400], [89661, 24400], [2000000, 545000], [18000, 4900], [26000, 7100], [375000, 102000]]) check(Math.abs(aed / 3.6725 - usd) <= usd * 0.01, `Dubai: AED ${aed} is not about ${money(usd)}`);
says('dubai', 'AED 67,398 a year (US$18,400)', 'AED 89,661 (US$24,400)', 'AED 2 million (US$545,000)');
const UI = 6.74 / 41.6;
check(Math.round(55.7 * UI) === 9 && Math.round(225.6 * UI) === 37 && Math.abs(15e6 * UI - 2.43e6) < 5000, 'Uruguay: a conversion is wrong');
const easter = ['2027-03-26', '2027-03-29'];
const workingDaysAfter = (from, days) => {
  const day = new Date(`${from}T00:00:00Z`);
  const iso = () => day.toISOString().slice(0, 10);
  for (let left = days; left > 0;) { day.setUTCDate(day.getUTCDate() + 1); if (day.getUTCDay() % 6 && !easter.includes(iso())) left--; }
  return iso();
};
check(workingDaysAfter('2027-01-13', 20) === '2027-02-10' && workingDaysAfter('2027-02-17', 25) === '2027-03-24', "UK papers: Tom's dates do not follow from 20 and 25 working days");

// 2. Panama's list: 51 names, each once.
const list = page.panama.match(/that added Ecuador: (Andorra[^.]+)\./)?.[1].replace(' and ', ', ').split(', ') ?? [];
check(list.length === 51 && new Set(list).size === 51, `Panama: ${list.length} nationalities on the page, not 51`);

// 3. What the audit found missing.
says('georgia', 'GEL 2,000, about US$770', 'leave Georgia for more than six months', 'by the 15th', 'pass GEL 100,000 (about US$38,600)', 'What is the C5 visa?', 'After ten years in a row', 'GEL 300 for a decision in 30 days, GEL 450 in 20 or GEL 600 in 10');
says('panama', 'US$36,000 a year', 'non-resident category', 'On the watch list', 'from the last three months', 'After five years in a row', '0% up to US$11,000 a year, 15% up to US$50,000 and 25% above', 'The employer can be your own company');
says('dubai', 'airspace that closes at short notice', 'as soon as the test is met', "the AED 1 million line isn't for companies", 'By official nomination only', 'the UAE is one of them', '60 days to leave');
says('georgia', 'takes the exception away from an individual entrepreneur', 'at least GEL 50,000 (about US$19,300)', 'GEL 12,000', 'insurance of at least GEL 30,000', 'you give up your old nationality');
says('panama', 'a ban on coming back of two to five years', 'NDM quotes US$850 a person', 'whatever visa you hold', 'a pension for life of at least US$1,000 a month');
says('dubai', 'AED 18,000 to 26,000', 'AED 14,100', 'if the tax office accepts the application', 'pass AED 375,000 in the last 12 months', 'in the next 30 days');
for (const slug of ['dubai-vs-georgia-vs-paraguay-tax-residency', 'easiest-countries-to-get-residency']) check(/individual entrepreneur who needs a residence permit to stay lawfully/.test(text(raw(slug))) && text(raw(slug)).includes('GEL 50,000'), `${slug}: the limit on Georgia's remote-work exception is missing`);
says('uruguay', 'form 0307', 'by 31 March of the next one', "It doesn't cover pay for work", '30 days or less', 'US$2.43 million', 'bring an interpreter', 'five alone');
says('uk', "It can't post to the Gulf at the moment", '£7.75', 'checked on its own page on 24 December 2026', 'legal opinion', 'copy certified by a notary', 'São Paulo', 'Northern Ireland: £15');

// 4. What was cut stays cut, and links to a heading still land.
const gone = {
  georgia: ['ourteen months', 'Investigate Georgia', 'is not an accurate summary', 'Those two exercises answer different questions'],
  panama: ["isn't a tax home", 'lists a further US$250', 'merits a closer look', 'Compare a named route in each country', 'Separate three questions', 'Obtain the equivalent Panama assessment', 'NTH currently plans'],
  dubai: ['ourteen months', 'AED 15,500', 'Read the visual guide', 'Ask each provider for the same two totals', 'relevant conditions still need checking'],
  uk: ['ordered it in the autumn', 'expires with it in practice', 'latest copy we could read', "doesn't open for us"],
};
for (const [key, lines] of Object.entries(gone)) for (const line of lines) check(!page[key].includes(line), `${names[key]}: the cut line "${line}" is back`);
for (const [key, value] of Object.entries(html)) for (const [, id] of value.matchAll(/href="#([^"]+)"/g)) check(value.includes(`id="${id}"`), `${names[key]}: nothing on the page is called #${id}`);
check(raw('paraguay-residency-requirements').includes('id="when-do-you-need-the-yellow-fever-certificate"'), 'the requirements guide: the yellow fever heading has moved');

if (failures.length) { console.error(`check-push-fixC2: ${failures.length} problem(s)\n- ${failures.join('\n- ')}`); process.exit(1); }
console.log('check-push-fixC2: ok');
