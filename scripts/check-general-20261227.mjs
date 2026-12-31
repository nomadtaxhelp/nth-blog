// The general tax guides, the FAQ, the glossary and the hub pages, corrected on 27 Dec 2026 (lane general).
// Run after a build: node scripts/check-general-20261227.mjs [another built folder]
// Fails when a corrected line is gone, when an old one is back, or when a printed sum no longer follows from its rates.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] ?? path.resolve(import.meta.dirname, '../dist/client'));
const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };
const text = (html) => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, '').replace(/&#39;|&#x27;|’/g, "'").replace(/&quot;|&#34;|[“”]/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const read = (page) => {
  const file = [path.join(root, page, 'index.html'), path.join(root, `${page}.html`)].find(existsSync);
  check(file, `${page}: the page was not built`);
  return file ? readFileSync(file, 'utf8') : '';
};

const pages = {
  'posts/183-day-rule-tax-residency': {
    says: ['At least six months in a row, and short trips abroad for a holiday', "at least six months in a row, and short breaks don't stop the count", 'Portugal, and Sweden from 2027', 'holidays, medical treatment and transit stops', 'In Sweden it is 160 from 2027, or 120'],
    gone: ['Staying under 183 days is safe only if', 'because only a holiday is left out', 'Plan for 170 days and not 182', 'no long lease there'],
  },
  'posts/bank-tax-residency-self-certification-paraguay': {
    says: ['valid for 12 months only', "it doesn't accuse you of lying", 'When the move is in November', 'may have to restrict transactions', 'If you are tax resident in both, list both'],
    gone: ['UK banks are told to accept', 'mark the form as false'],
  },
  'posts/can-digital-nomads-be-tax-resident-nowhere': {
    says: ['more than €16,500 a year', 'An equal number counts too', '12 months only'],
    gone: ['the bank is told to accept that', 'If you left in the last three years and still spend more nights'],
  },
  'posts/digital-nomad-taxes': {
    says: ['About $1,970', 'about PYG 141.8 million is left', 'About $9,900', 'About six months', 'main home and centre of life', 'if your client pays Paraguayan company tax or personal income tax', 'Settle the country you are leaving first', 'money or property moves between you and the company'],
    gone: ['$2,180', 'About $7,980', 'File the country you are leaving first', 'once you stay 61 days or more', 'or 0%, becomes legal'],
  },
  'posts/dual-tax-residency-tie-breaker': {
    says: ['both countries on its form', 'Articles 6 to 20', '1 March 2026', 'If he counts as resident on both sides'],
    gone: ["which country's certificate he should show a bank", 'so banks outside the UK will ask for the same'],
  },
  'posts/european-nomad-tax-playbook': {
    says: ['outside the EU and the EEA', 'if that stake is worth over €1 million', 'more than €800,000', 'one Exit Guide for $5', 'in force since 28 June'],
    gone: ['we sell separate step-by-step guides', 'with security if you leave the EU', 'worth €800,000 or more', 'a company worth more than €1 million'],
  },
  'posts/paraguay-crs-bank-reporting': {
    says: ['Every country where you are already tax resident', 'when they use a foreign platform, or no platform at all', 'due in March 2027', 'Not by 30 October 2026'],
    gone: ['on 24 December 2026 it had not started or signed', 'has a yearly filing of its own'],
  },
  'posts/perpetual-traveler-flag-theory': {
    says: ['share one banking licence count as one bank', 'on a short stay', 'unless the client pays Paraguayan company tax or personal income tax', 'every country where you are tax resident, with the tax number for each'],
    gone: ['Give the same country, address and tax number to all of them'],
  },
  'posts/tax-residency-without-living-there': {
    says: ['€8,500', 'until the end of 2031', 'to set it up, then one visit a year. On his own there is one more trip', 'within ten working days of the day you apply', 'A separate test has no fixed number of days'],
    gone: ['One trip, about 4 to 7 days', 'once it accepts the request', 'only after more than three years', 'the country whose certificate you can show'],
  },
  faq: {
    says: ['on the residence pages (SA109) if you file a tax return, or with form P85', 'outside the EU and the EEA', 'within ten working days of the day you apply', 'or legalisation at the Paraguayan consulate', 'to its own tax office', 'your civil partner or a charity', 'then one visit a year. On your own, plan three trips in the first year, counting the first yearly visit'],
    gone: ['of an application it accepts', 'reports the account to that country', 'once you stay 61 days or more'],
  },
  glossary: {
    says: ['to its own tax office', 'the Paraguayan consulate legalises it instead', 'A third test has no fixed number of days'],
    gone: ['Paraguayan taxpayers', 'reports the account to that country'],
    ids: ['tax-residence', 'self-certification', 'tin'],
  },
  about: { says: ['4 to 7 days in Paraguay', 'one trip to set it up, then one visit a year'], gone: ['4–7 days'] },
  resources: { says: ['which police certificate you need', 'doing it yourself and paying an agency'], gone: [] },
  'resources/compare-paraguay-residency-quotes': { says: ['one trip to set it up, then one visit a year', 'before you pay a deposit', 'From the second year it costs $1,800 a year', 'if you pay by card'], gone: ['leaves out. The official fees are PYG'] },
  'category/paraguay': { says: ['Prepare your Paraguay residency application', 'Download the document checklist'], gone: ['Guides on Paraguay tax residency: setup process'] },
  'category/tax-residency': { says: ['when a new one starts', 'the country you are leaving'], gone: ['How to establish, exit, and manage tax residency'] },
  'category/us-llc': { says: ['before the first sale'], gone: ['formation, banking, compliance, and tax treatment'] },
  'tag/digital-nomads': { says: ['main home and centre of life'], gone: [] },
  'tag/tax-residency': { says: ['which documents do you need?', 'within ten working days of the day you apply'], gone: ['How to establish and document'] },
};
for (const [page, { says, gone, ids = [] }] of Object.entries(pages)) {
  const html = read(page);
  if (!html) continue;
  const words = text(html).toLowerCase();
  for (const line of says) check(words.includes(line.toLowerCase()), `${page}: no longer says "${line}"`);
  for (const line of gone) check(!words.includes(line.toLowerCase()), `${page}: the old line "${line}" is back`);
  for (const id of ids) check(html.includes(`id="${id}"`), `${page}: no entry #${id}`);
  check(!/Paraguayan taxpayer/i.test(words), `${page}: "Paraguayan taxpayer" says less than the law does`);
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1].replace(/&#39;/g, "'") ?? '';
  check(description.length >= 100 && description.length <= 170, `${page}: the description has ${description.length} characters`);
  // Links to our own guides open a page, at a heading that exists.
  for (const [, slug, , anchor] of html.matchAll(/href="\/blog\/posts\/([a-z0-9-]+)(#([^"]+))?"/g)) {
    const file = [path.join(root, 'posts', slug, 'index.html'), path.join(root, 'posts', `${slug}.html`)].find(existsSync);
    check(file, `${page}: links to ${slug}, which was not built`);
    if (file && anchor) check(readFileSync(file, 'utf8').includes(`id="${decodeURIComponent(anchor)}"`), `${page}: ${slug} has no heading #${anchor}`);
  }
}

// The sums, worked out again. Income tax on work: Law 6380/2019, article 69. VAT of 10% comes out of the fee first.
const irp = (base) => 0.08 * Math.min(base, 50e6) + 0.09 * Math.max(0, Math.min(base, 150e6) - 50e6) + 0.1 * Math.max(0, base - 150e6);
const rate = 6240;
const ten = (n) => (Math.round(n / 10) * 10).toLocaleString('en-US');
const nomad = text(read('posts/digital-nomad-taxes'));
check(nomad.includes(`About $${ten(irp((25000 / 1.1) * rate) / rate)}`), `digital-nomad-taxes: three months of work should be taxed at $${ten(irp((25000 / 1.1) * rate) / rate)}`);
check(nomad.includes(`About $${ten(25000 / 11)}`), `digital-nomad-taxes: the VAT should be $${ten(25000 / 11)}`);
check(nomad.includes(`About $${(Math.round((5950 + 110 + 2 * 1920) / 100) * 100).toLocaleString('en-US')}`), 'digital-nomad-taxes: the first year is the setup, the translations, the setup trip and the first yearly visit');
check(Math.round((5950 + 110 + 2 * 1920) / (20000 / 12)) === 6, 'digital-nomad-taxes: the months to earn it back');
const pay = text(read('posts/remote-worker-take-home-pay-by-country'));
const month = (100000 * rate) / 13, ips = 0.09 * 12 * month;
check(pay.includes(`We make it about US$${ten((100000 * rate - ips - irp(12 * month - ips)) / rate)}`), 'take-home pay: the Paraguay figure does not follow from the rates');
check(pay.includes(`About US$${ten(irp((100000 / 1.1) * rate) / rate)} if the VAT is already inside`), 'take-home pay: the freelancer figure with the VAT inside');
check(!/we couldn't (confirm|find) (officially|an official text)/i.test(pay), 'take-home pay: the old doubt about the 13th salary is back');

if (failures.length) { console.error(`check-general-20261227: ${failures.length} problem(s)\n- ${failures.join('\n- ')}`); process.exit(1); }
console.log(`check-general-20261227: ok, ${Object.keys(pages).length + 1} pages`);
