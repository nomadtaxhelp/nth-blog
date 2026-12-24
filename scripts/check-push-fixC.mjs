// The fact corrections of 24 Dec 2026 in the comparison guides and the UK papers guide (package fixC). Run after a build: node scripts/check-push-fixC.mjs
// Works the conversions out again, and fails when a corrected line is missing or an old one is back.
import { readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };
const text = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#39;|’/g, "'").replace(/&quot;|“|”/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').replace(/ ([.,;:)])/g, '$1');
const raw = (slug) => readFileSync(path.join(root, `dist/client/posts/${slug}/index.html`), 'utf8');
const pages = {};
const page = (slug) => (pages[slug] ??= text(raw(slug)));
const [georgia, dubai, panama, uruguay] = ['georgia', 'dubai', 'panama', 'uruguay'].map((name) => `paraguay-vs-${name}-tax-residency`);
const uk = 'paraguay-residency-uk-documents';

// 1. Conversions, at the rates the pages name.
const near = (shown, value, room) => Math.abs(shown - value) <= room;
const GEL = 193000 / 500000;
for (const [gel, usd] of [[200, 77], [400, 154], [200000, 77000]]) {
  check(near(usd, gel * GEL, usd * 0.01), `Georgia: GEL ${gel} is not about US$${usd}`);
  check(page(georgia).includes(`${gel.toLocaleString('en-US')} (US$${usd.toLocaleString('en-US')})`), `Georgia: GEL ${gel} (US$${usd}) is missing`);
}
check(near(1.16, 3 * GEL, 0.01), 'Georgia: GEL 3 million is not about US$1.16 million');
check(near(150, 550 / 3.6725, 1) && near(817000, 3e6 / 3.6725, 1000), 'Dubai: a dirham conversion is wrong');
for (const [ui, usd, words] of [[6250000, 1010000, '6,250,000 (about US$1.01 million)'], [1250000, 203000, '1,250,000 a year (about US$203,000)'], [1875000, 304000, '1,875,000 (about US$304,000)']]) {
  check(near(usd, (ui * 6.74) / 41.6, 3000), `Uruguay: UI ${ui} is not about US$${usd}`);
  check(page(uruguay).includes(words), `Uruguay: "${words}" is missing`);
}
check(near(14400, 3e6 * 0.04 * 0.12, 1) && page(uruguay).includes('US$14,400'), 'Uruguay: 12% of the dividends is wrong');
check(near(178.5, 12.5 + 70 + 45 + 45 + 6, 0.001) && page(uk).includes('£12.50 + £70 + £45 + £45 + £6 = £178.50'), 'UK papers: the sum is wrong');

// 2. Corrected lines that must be there, and the old ones that must not come back.
const investments = '0% on dividends, interest and gains from outside Paraguay';
const has = {
  [georgia]: [investments, 'treats the service as delivered in Georgia', 'Still counts as Georgian income', 'medical, architectural and consulting services', 'at least 30 days before it ends', 'a route without the days'],
  [dubai]: [investments, "A job for a company abroad doesn't count", 'more than 180 days in a row', 'a permanent home, a UAE job or a UAE business', 'AED 550 (US$150)', 'elect to pay 0%', "your foreign job won't count"],
  [panama]: [investments, 'You have to file through a lawyer in Panama', 'stay away for more than two years', 'two days there in 2020 and five in 2021', 'really the centre of your life'],
  [uruguay]: ['12% for most of it', '10% to 36%', 'half the rate for five more years'],
  [uk]: ['unless you lived in one other country for more than a year in the last three', 'no country adds up to a year', 'six months from the date it was issued', '£89 for each ten years searched'],
};
const gone = {
  [georgia]: ['Depends on where the investment income arises', 'Some activities and income types are excluded', "can't be more than GEL 500", 'up to GEL 500 (US$193)'],
  [dubai]: ['Depends on where the investment income arises', 'plus a home or work there', 'and a home or work in the country', 'employment/business in the UAE'],
  [panama]: ['Depends on where the investment income arises', 'have your provider map the visits'],
  [uruguay]: ['what happens in year twelve'],
  [uk]: ['if they have been living in the UK', 'if you have been living in the UK', 'See ACRO for the current fee', '£108.50'],
};
for (const [slug, lines] of Object.entries(has)) for (const line of lines) check(page(slug).includes(line), `${slug}: "${line}" is missing`);
for (const [slug, lines] of Object.entries(gone)) for (const line of lines) check(!page(slug).includes(line), `${slug}: the old line "${line}" is back`);

// 3. Links to a heading still land.
for (const slug of [georgia, dubai, panama, uruguay, uk]) for (const [, id] of raw(slug).matchAll(/href="#([^"]+)"/g)) check(raw(slug).includes(`id="${id}"`), `${slug}: nothing on the page is called #${id}`);
check(raw('paraguay-foreign-income-tax').includes('id="how-is-each-kind-of-income-treated"'), 'the tax guide: the heading these tables link to has moved');

if (failures.length) { console.error(`check-push-fixC: ${failures.length} problem(s)\n- ${failures.join('\n- ')}`); process.exit(1); }
console.log('check-push-fixC: ok');
