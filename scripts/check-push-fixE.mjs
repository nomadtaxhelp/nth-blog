// The fact corrections and added depth of 24 Dec 2026 in six leaving-home guides (package fixE). Run after a build: node scripts/check-push-fixE.mjs
// Fails when a corrected line is missing from the built page or an old one is back.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { residence } from '../src/lib/uk-residence-test.mjs';

const root = path.resolve(import.meta.dirname, '..');
const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };
const text = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#39;|’/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').replace(/ ([.,;:)])/g, '$1');
const page = (slug) => text(readFileSync(path.join(root, `dist/client/posts/${slug}/index.html`), 'utf8'));

const has = {
  'leaving-the-uk-tax-checklist': ['HMRC treats your business as ending on the day you stop being UK resident', '£2,400, which is 20% of the rent', 'you are exempt until your residence status is confirmed', 'On or before 21 April, with no visits back', '£10,760 a year', '£176.80 a month', 'so two bills are possible', 'at least 90 days of that year', 'or work full-time abroad', 'treats a pension as being in the country where the scheme is set up', 'From 6 April 2027 those include most unused UK pension pots'],
  'moving-from-spain-to-paraguay': ['report the new address on Modelo 036 within one month instead', 'about $850 to $1,400'],
  'moving-from-germany-to-paraguay': ['line 10 of Anlage WA-ESt'],
  'leaving-the-netherlands-tax-residency': ['You pay no interest while it is deferred', 'or the BV pays back capital', 'Left to pay with her Dutch tax return €4,250', 'as comparable to a Dutch BV or NV', 'it goes on counting as Dutch until the protective assessment is fully paid', 'Should you wind up the BV, keep it or take it with you?', 'Only the part that belongs to those shares falls due', 'rights to a share in the profits of a business run from the Netherlands'],
  'uk-split-year-treatment-when-leaving': ['Difference £13,946', 'Case 3 only 31 October', 'So who does Case 3 not suit?', 'in place on 29 March', 'even the night of your flight breaks it', 'A tax number alone does not prove tax residence', 'you also have to stay non-resident for the whole of the next tax year', 'Box 10 has to include nights you were kept in the UK by exceptional circumstances'],
  'uk-statutory-residence-test': ['Three ties at 50 days makes Tom UK resident', 'The second test catches travellers.', 'renting somewhere abroad later does not undo it', '30 to 62 more days', '670 ÷ 19 = 35.26 hours a week', 'a moral duty to care for a seriously ill relative', '50 days in each of two years does not give you this tie', 'six or more cross-border trips'],
};
const gone = {
  'leaving-the-uk-tax-checklist': ['count as part of your estate too'],
  'moving-from-spain-to-paraguay': ['or Modelo 036 if you are registered as self-employed', 'US$'],
  'moving-from-germany-to-paraguay': ['US$'],
  'leaving-the-netherlands-tax-residency': ['Dutch property and rights relating to it', 'Two departures that look similar on paper', 'What to establish before filing'],
  'uk-split-year-treatment-when-leaving': ['What changes during the year', 'become central', 'one night in Brazil', 'until the end of March'],
  'uk-statutory-residence-test': ['prevent you from leaving and you intend', 'takes you out of the test. ['],
};
for (const [slug, lines] of Object.entries(has)) for (const line of lines) check(page(slug).includes(line), `${slug}: "${line}" is missing`);
const body = (slug) => readFileSync(path.join(root, `src/content/posts/${slug}.mdx`), 'utf8');
for (const [slug, lines] of Object.entries(gone)) for (const line of lines) check(!body(slug).includes(line), `${slug}: the old line "${line}" is back`);

// The examples in the text, worked out again: days and ties with the calculator's own rules, and the UK and Dutch sums.
const none = { recentResident: 'yes', midnights: 0, otherDays: 0, exceptional: 0, ukWorkDays: 0, fullTimeAbroad: 'no', ukHome: 'no', overseasHome: 'yes', fullTimeUk: 'no', family: 'no', accommodation: 'no', lastYearDays: 0, yearBeforeDays: 0, country: 'no', earlierDayVisits: 'no' };
const residentFrom = (facts) => { for (let midnights = 0; midnights <= 366; midnights += 1) if (residence({ ...none, ...facts, midnights }).status === 'resident') return midnights; return null; };
const flat = { accommodation: 'yes', overseasHome: 'yes' };
for (const [label, facts, day] of [
  ['2027 to 2028', { ...flat, lastYearDays: 200 }, 91], ['2028 to 2029', { ...flat, lastYearDays: 80, yearBeforeDays: 200 }, 91],
  ['2029 to 2030', { ...flat, lastYearDays: 80, yearBeforeDays: 80 }, 121], ['2030 to 2031', { ...flat, recentResident: 'no', lastYearDays: 80, yearBeforeDays: 80 }, 183],
  ['2027 to 2028 with a country tie', { ...flat, lastYearDays: 200, country: 'yes' }, 46], ['2029 to 2030 with a country tie', { ...flat, lastYearDays: 80, yearBeforeDays: 80, country: 'yes' }, 91],
]) check(residentFrom(facts) === day, `residence example ${label}: resident from ${residentFrom(facts)}, the guide says ${day}`);
const tom = { ...none, midnights: 50, accommodation: 'yes', lastYearDays: 200, overseasHome: 'no' };
check(residence({ ...tom, country: 'yes' }).status === 'resident' && residence(tom).status !== 'resident', 'Tom: the country tie does not decide his result');
const ukTax = (income) => Math.round(Math.max(0, Math.min(income, 50270) - 12570) * 0.2 + Math.max(0, income - 50270) * 0.4);
check(ukTax(40000) === 5486 && ukTax(80000) === 19432 && ukTax(80000) - ukTax(40000) === 13946, 'split year: the sums do not match');
check(12000 * 0.2 === 2400 && 50000 * 0.235 === 11750 && 50000 * 0.15 === 7500 && 11750 - 7500 === 4250, 'rent or dividend sums do not match');

if (failures.length) { console.error(`check-push-fixE: ${failures.length} problem(s)\n- ${failures.join('\n- ')}`); process.exit(1); }
console.log('check-push-fixE: ok');
