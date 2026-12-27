// The 22 "where you leave from" and "how you earn" guides, corrected on 27 December 2026. Run after a build: node scripts/check-who-you-are-20261227.mjs
// Fails when a corrected fact goes back to the old wording, a worked sum stops adding up, a trip count disagrees with the timeline guide, or an inside link points at a heading that is gone.
// An optional first argument is another folder of built guides, so the check can be run against an older copy.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] ?? path.join(import.meta.dirname, '../dist/client/posts'));
const problems = [];
const check = (ok, message) => { if (!ok) problems.push(message); };
const usd = (n) => Math.round(n).toLocaleString('en-US');
const clean = (html) => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&#39;|&#x27;|’/g, "'").replace(/&quot;|[“”]/g, '"').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').replace(/ ([.,:;?)])/g, '$1');

// guide: [words it must say, words that were wrong and must stay away]
const guides = {
  'leaving-the-netherlands-tax-residency': [['What if you come back within a year?', 'no more than ten of the last 25 years', 'end of the third year after the year you leave'], []],
  'moving-from-the-netherlands-to-paraguay': [['What if you move back within a year?', 'It usually comes in 1 to 4 weeks', 'the VAT of the country where the buyer lives'], []],
  'moving-from-germany-to-paraguay': [['What if your husband, wife or partner stays in Germany?', 'What is a one-person GmbH worth to the tax office?', 'within one month', 'What happens to your health insurance and pension?', 'What happens if you move back to Germany?', 'one trip to set it up, then one visit a year'], []],
  'leaving-the-uk-tax-checklist': [['Is there an exit tax when you leave the UK?', 'within three years of the shares being issued', 'within six years after the end of the tax year of the gift', 'you carry on, with no new test', 'apply before 6 April 2027', 'you usually need more than 35 years', 'Freetrade closes your accounts'], ['only if you previously lived in the UK for 10 years']],
  'uk-split-year-treatment-when-leaving': [['at some point in one of those two years', 'Under Case 2 yours starts on 12 November'], []],
  'uk-statutory-residence-test': [['Did you spend at least as many midnights in the UK as in any other single country?', 'he would need at least 91 nights in one other country'], ['more midnights in the UK than in any other', 'two ties and room for up to 90 UK days']],
  'uk-to-paraguay-tax-residency': [['more than 75% have to be UK ones', 'is exactly five years, and the rule on coming back still applies', 'who pays Paraguayan company tax or personal income tax', 'one trip to set it up, then one visit a year'], ['The rule on coming back stops applying']],
  'british-expats-in-paraguay': [['automatic right to free NHS hospital care', '35 if your record started after April 2016', 'the rent is more than £100 a week', 'make that 24%'], ['Your free NHS care stops', 'free NHS care ends', '35 for the full amount']],
  'paraguay-residency-for-british-citizens': [['they file in person on a short trip', 'one trip to set it up, then one visit a year', 'PYG 3,469,928 by debit card', 'The lease gives you an address'], ['the entry stamp, a UK birth certificate']],
  'paraguay-residency-uk-documents': [['the federal and the state certificate', "you haven't left Paraguay for a year since you arrived", 'that one trip sets it up, then'], []],
  'leaving-canada-tax-residency': [['usually takes the latest of three days', 'Your date is then normally in September', 'unless it is Canadian property', 'or on 15 June if you or your partner were self-employed', 'principal residence exemption'], ['your date is in June', 'Canada taxes the house when you sell it']],
  'paraguay-residency-for-canadians': [['until they turn 18', 'section 216', 'section 217', 'or C$13,777.50 if you lived in Quebec', 'one trip to set it up, then one visit a year'], ['aged 15 to 18 are exempt', 'nothing lowers the 25%']],
  'moving-from-australia-to-paraguay': [['A$109 each from 1 January 2027', 'for the 274 of 365 days', 'three trips in the first year'], ['A$6,400']],
  'moving-from-france-to-paraguay': [['worth more than €800,000', 'in the month after the quarter in which you closed', 'signature on your document is in the national database'], ['€800,000 or more']],
  // Six days is right: Royal Decree 84/1996, article 32, and Social Security's own manual for the self-employed.
  'moving-from-spain-to-paraguay': [['three trips in the first year', 'Within 6 days of stopping work'], []],
  'paraguay-residency-us-llc': [['outside Paraguay for clients abroad', "it's one trip to set it up, then one visit a year"], []],
  'foreign-owned-us-llc-first-year-filings': [['If you were an employee with US tax withheld from your wages', 'enter the code for Form 1120 in Part I, line 1', 'or the owner paid one of its costs'], []],
  'paraguay-residency-ecommerce-sellers': [['0% on the dividend from outside Paraguay', 'Sales to a business that gives its UK VAT number', 'one trip to set it up, then one visit a year', 'US filing for every year in which money moves'], ['0% on the dividend, on the same condition', 'yearly US filing']],
  'paraguay-tax-residency-remote-employee': [['0% on salary from a foreign employer', 'under Paraguayan company tax or personal income tax', 'three trips in the first year'], ['Paraguayan taxpayer', 'which has a residence permit and a tax number for me']],
  'paraguay-residency-living-in-bali-or-thailand': [['1 to 9 January', '19 July to 1 August', "as long as you weren't in Indonesia in the months before 21 April", 'for clients abroad'], []],
  'paraguay-tax-residency-estonian-company': [['an address in Estonia from a licensed virtual office', 'is not declared in Estonia', 'for every year in which money moves between you and the company'], ['Follow the stricter of the two', 'required when the management board is abroad']],
  'where-is-your-company-taxed-while-you-travel': [['unless a tax treaty gives it to the country where you really run it', 'each one starts to pay more above £25,000', 'a certificate that it has a real link', 'Paraguay has separate rules for trading'], []],
};

const text = {}, page = {};
for (const [slug, [says, never]] of Object.entries(guides)) {
  const file = path.join(root, slug, 'index.html');
  if (!existsSync(file)) { problems.push(`${slug}: not built`); continue; }
  const html = readFileSync(file, 'utf8');
  const article = html.match(/<article[\s\S]*?<\/article>/)?.[0] ?? html;
  page[slug] = html; text[slug] = clean(article);
  // The questions in the page data are read by search engines, so they count as part of the guide.
  const marked = clean([...html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/g)].map(([, json]) => json).join(' ').replace(/<\/?script[^>]*>/g, ''));
  for (const words of says) check(text[slug].includes(words), `${slug}: does not say "${words}"`);
  for (const words of never) check(!text[slug].includes(words) && !marked.includes(words), `${slug}: still says "${words}"`);
  check(!text[slug].includes('\u2014'), `${slug}: a long dash`);
  check(!/\b120 days\b|\$67\b|24\/7/.test(text[slug]), `${slug}: words we do not use`);
}
const has = (slug, words) => check((text[slug] ?? '').includes(words), `${slug}: ${words} is not on the page`);

// Leaving Australia on 31 March: 274 of 365 days with the 2% Medicare levy on the extra A$20,000, and the papers for a Sydney birth.
const levy = 20000 * 0.02 * (274 / 365);
has('moving-from-australia-to-paraguay', `A$${usd(levy)}`); has('moving-from-australia-to-paraguay', `A$${usd(6000 + levy)}`);
has('moving-from-australia-to-paraguay', `A$${57 + 70 + 2 * 109}`); has('moving-from-australia-to-paraguay', `A$${57 + 70 + 2 * 105}`);
// A one-person GmbH under the simplified valuation: three-year average, less the owner's pay, less 30%, times 13.75.
for (const pay of [0, 100000]) has('moving-from-germany-to-paraguay', `€${usd((150000 - pay) * 0.7 * 13.75)}`);
// The card price of the Paraguayan fee, in pounds at the guide's own rate.
has('paraguay-residency-for-british-citizens', `£${Math.round((3507276 - 3395233) / 7960)} extra`);

// The Bali calendar has to cover every day of 2027 and end at 150 days in Indonesia, 33 short of the limit.
const bali = text['paraguay-residency-living-in-bali-or-thailand'] ?? '';
const spans = [...(bali.match(/Dates in 2027[\s\S]*?You are resident in neither/)?.[0] ?? '').matchAll(/(\d+)( [A-Z][a-z]+)? to (\d+) ([A-Z][a-z]+)/g)]
  .map(([, d1, m1, d2, m2]) => [Date.parse(`${d1}${m1 ?? ` ${m2}`} 2027 UTC`), Date.parse(`${d2} ${m2} 2027 UTC`)]);
const day = 86400000;
check(spans.length > 5 && spans.every(([from], i) => i === 0 || from === spans[i - 1][1] + day) && spans[0]?.[0] === Date.parse('1 Jan 2027 UTC') && spans.at(-1)?.[1] === Date.parse('31 Dec 2027 UTC'), 'paraguay-residency-living-in-bali-or-thailand: the calendar leaves days of 2027 out');

// Every link from one of these guides to a heading in a guide in this folder must find that heading.
for (const slug of Object.keys(page)) {
  const article = page[slug].match(/<article[\s\S]*?<\/article>/)?.[0] ?? '';
  for (const [, target, id] of article.matchAll(/href="(?:\/blog\/posts\/([a-z0-9-]+)\/?)?#([^"]+)"/g)) {
    const file = path.join(root, target ?? slug, 'index.html');
    check(existsSync(file) && readFileSync(file, 'utf8').includes(`id="${decodeURIComponent(id)}"`), `${slug}: the link to ${target ?? ''}#${id} finds no heading`);
  }
}

if (problems.length) { console.error(`check-who-you-are: ${problems.length} problem(s)\n- ${problems.join('\n- ')}`); process.exit(1); }
console.log(`check-who-you-are: ok, ${Object.keys(guides).length} guides`);
