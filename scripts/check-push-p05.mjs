// The Netherlands and France guides (24 Dec 2026): the facts a reader would act on stay on the built page.
// Run after a build: node scripts/check-push-p05.mjs
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../dist/client/', import.meta.url));
const problems = [];
const check = (ok, message) => { if (!ok) problems.push(message); };
const text = (html) => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#39;|&#x27;|’/g, "'").replace(/&nbsp;|\u00a0/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');

const guides = {
  'moving-from-the-netherlands-to-paraguay': {
    says: [
      [/within a 12-month period/, 'when you must leave the BRP'],
      [/€41\.35/, 'the VOG fee'], [/€28 from 1 January 2027/, 'the 2027 apostille fee'], [/€115\.65/, 'the sum for the papers'], [/€18\.30/, 'the birth record fee'],
      [/reverse-charged in most cases/, 'VAT on Dutch business clients'], [/permanent establishment/, 'when the Netherlands taxes a freelancer abroad'],
      [/cannot deduct the mortgage interest/, 'the Dutch home'], [/cannot use direct debit/, 'student debt'],
      [/ask for that and give security/, 'that a BV owner must give security'], [/only the court that gave it/, 'which court handles a divorce judgment'], [/form M\b/, 'the name of the paper return'],
      [/an apostille of its own/, 'that a translation made at home needs its own apostille'],
    ],
    links: ['/blog/posts/leaving-the-netherlands-tax-residency', '/exit/nl'],
    never: [[/€22\b/, 'the old apostille fee']],
  },
  'moving-from-france-to-paraguay': {
    says: [
      [/2042-NR/, 'the departure-year form'], [/2074-ETD/, 'the exit tax form'], [/1 April 2027/, 'the 90-day date'], [/2494-SD/, "the client's form"],
      [/€12,042/, 'the withholding example'], [/€125,600/, 'the exit tax example'], [/€15,386/, 'the small SASU example'],
      [/€150,000 of gain/, 'the home exemption'], [/PEA/, 'the PEA'], [/has not been published yet/, 'that the 2027 budget is not law yet'],
      [/an apostille of its own/, 'that a translation made at home needs its own apostille'], [/tax representative established in France/, 'the representative for the exit tax delay'],
      [/Single with no children/, 'the home test for a single person'], [/the client accounts for the French VAT/, 'VAT'], [/assurance-vie/, 'life insurance'], [/already draw a French pension/, 'pensions'], [/family allowances/, 'children'],
    ],
    links: ['/blog/posts/where-is-your-company-taxed-while-you-travel', '/blog/posts/paraguay-foreign-income-tax'],
    never: [[/30% flat tax/i, 'the old flat tax rate']],
  },
};

for (const [slug, { says, links, never }] of Object.entries(guides)) {
  const file = `${root}posts/${slug}/index.html`;
  if (!existsSync(file)) { problems.push(`${slug}: the page was not built`); continue; }
  const html = readFileSync(file, 'utf8');
  const words = text(html);
  for (const [pattern, what] of says) check(pattern.test(words), `${slug}: does not say ${what}`);
  for (const [pattern, what] of never) check(!pattern.test(words), `${slug}: shows ${what}`);
  for (const href of links) check(html.includes(`${href}"`), `${slug}: does not link to ${href}`);
  check(/no tax treaty|There is no treaty/i.test(words), `${slug}: does not say there is no treaty`);
  check(words.includes('We have a 100% approval rate so far') && !/500\+? clients|course of 10 years/i.test(words), `${slug}: the approval line is missing, or the client count is back (not true: Fran and Felix, 30 Dec 2026)`);
  check(/outside Paraguay/.test(words) && /0% personal income tax/.test(words), `${slug}: the 0% is not tied to income from outside Paraguay`);
  check(!/120 days|24\/7|US\$7\b|\$67/.test(words), `${slug}: shows a figure or promise we never use`);
  const article = text(html.slice(html.indexOf('class="prose"')));
  check(!article.includes('—'), `${slug}: an em dash in the guide`);
}

// The sums on the pages, worked out again.
const cents = (n) => Math.round(n * 100) / 100;
check(cents(41.35 + 18.3 + 2 * 28) === 115.65, 'the Dutch papers do not add up');
const tax = Math.round(29579 * 0.2 + (50000 - 29579) * 0.3);
check(tax === 12042 && 60000 * 0.25 - tax === 2958, 'the French withholding example does not add up');
check(Math.round(400000 * 0.314) === 125600 && Math.round(49000 * 0.314) === 15386, 'the exit tax examples do not add up');
check(new Date(Date.UTC(2027, 5, 30) - 90 * 864e5).toISOString().slice(0, 10) === '2027-04-01', '90 days before 30 June 2027 is not 1 April');

if (problems.length) { console.error(`check-push-p05: ${problems.length} problems\n  ${problems.join('\n  ')}`); process.exit(1); }
console.log('check-push-p05: ok, 2 guides');
