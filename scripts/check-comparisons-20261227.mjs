// The fact check of the 24 comparison guides, 27 Dec 2026: what each page has to say now, and what it must not say again.
// Run after a build: node scripts/check-comparisons-20261227.mjs   (another build: node scripts/check-comparisons-20261227.mjs path/to/dist/client)
import { readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] ?? path.resolve(import.meta.dirname, '../dist/client'), 'posts');
const text = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;|’/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const failures = [];

// One freelancer, one answer: the 10% VAT is inside the price and comes off first, then 8%, 9% and 10%, at PYG 6,240 to the dollar.
const rate = 6240;
const incomeTax = (usd) => {
  const g = usd * rate;
  return (0.08 * Math.min(g, 5e7) + 0.09 * Math.max(0, Math.min(g, 1.5e8) - 5e7) + 0.1 * Math.max(0, g - 1.5e8)) / rate;
};
const near = (value, step) => (Math.round(value / step) * step).toLocaleString('en-US');
const freelancer = (gross) => [new RegExp(`US\\$${near(incomeTax(gross / 1.1), 10)}`), new RegExp(`US\\$${near(gross / 11, 10)}`)];

// One traveller, one total: paperwork, plus three trips on your own or two with help, the first yearly visit counted on both sides.
const trip = 1920;
const total = (paper, trips) => new RegExp(`US\\$${(paper + trips * trip).toLocaleString('en-US')}`);
const alone = total(1125, 3);
const withUs = total(5950 + 110, 2);

const uae = /centre of (your|her|his)( personal and financial)? life|life is centred there|main home and centre of life/;
const client = /pays Paraguayan company tax or personal income tax/;
const trips = /[Tt]hree trips|three visits|one more trip, to collect her card/;

// [what the page says, what is gone]. The gone lines are looked for in the page, its data and its .md copy.
const pages = {
  'alternatives-to-dubai-tax-residency': [
    [uae, alone, withUs, trips, ...freelancer(100000), /separate one for wealthy people/, /no income tax on a salary you earn/],
    [/US\$7,980/, /US\$3,045/, /that never comes back/]],
  'best-tax-residency-digital-nomads': [
    [uae, client, trips, ...freelancer(80000), /60 days or less/, /0% on capital gains is for gains from outside Paraguay/],
    [/first 60 days free/, /stays 61 days or more/, /that never comes back/]],
  'dubai-vs-georgia-vs-paraguay-tax-residency': [
    [uae, client, trips, ...freelancer(100000), /from Europe come to US\$22,750/, /electronic services, advertising and consulting are placed where the customer lives/],
    [/Services to private people count in Georgia/, /you have until 1 January 2027/]],
  'easiest-countries-to-get-residency': [
    [uae, client, trips, /60 days or less/, /€3,880/, /legalisation/],
    [/from day 61/, /gives five years and then a permit with no end/]],
  'easiest-residency-in-latin-america': [
    [trips, /5,783,238/, /Decree 1985/, /US\$1,500 from January 2027/, /visitor visa/],
    [/hadn't found the decree/, /asked for US\$1,509 this month/, /Is it cheaper to apply before January 2027/]],
  'low-tax-countries-for-uk-citizens': [
    [uae, client, trips, /£4,293/, /£4,545/, /Cyprus isn't/, /no more than 30 of them/],
    [/£4,748/, /you no longer get back/]],
  'paraguay-company-vs-foreign-company': [
    [client, /72 working hours/, /eight working days/, /average tax over the last three years/, /starts at \$25,000/],
    [/up to 72 hours/, /eight days for the other two/, /each a quarter of last year's/]],
  'paraguay-residency-agency-saas-founders': [
    [trips, /read the UK row in pounds/],
    []],
  'paraguay-residency-diy-vs-agency': [
    [alone, withUs, total(2500, 2), trips, /Could a translator or a lawyer do the same job for less\?/, /don't need a translation/, /is our record so far/],
    [/can often save you that second trip/, /often needs its own trip/]],
  'paraguay-residency-pros-and-cons': [
    [alone, withUs, trips, /US\$9,275/, /US\$9,275 US\$15,890/, /US\$3,090/, /Up to 30 days after it still works, but with a fine/],
    [/US\$7,355/, /US\$2,450/, /only three months wide/, /Bank data will be shared/]],
  'paraguay-residency-providers-compared': [
    [/With our team it['’]s one trip of about 4 to 7 days to set it up, then one visit a year/, /One to set it up, normally 4 to 7 days/, /two years with us come to \$7,750/, /in writing after we have validated your documents/],
    [/One, normally of 4 to 7 days/]],
  'paraguay-vs-andorra-tax-residency': [
    [trips, /Monday to Friday between 12:30 and 13:00/, /with the personal tax worked out above/, /Short absences count as days in Andorra/],
    [/that never comes back/]],
  'paraguay-vs-costa-rica-tax-residency': [
    [client, trips, ...freelancer(60000), /up to 30 days in a row/, /The permit lapses after more than two years away/],
    [/You need a residency and more than 183 days/, /We couldn't open the regulation itself/, /One visit a year for the permit/]],
  'paraguay-vs-cyprus-tax-residency': [
    [client, trips, /€6,084 a month from 1 January 2027/, /17% from older profits/],
    [/We found no official notice yet/, /You need the ID card, the tax number and the application as well/]],
  'paraguay-vs-dubai-for-british-expats': [
    [uae, /any 12 months that begin or end in the tax year/, /£2,430/, /announced 24% instead/],
    [/covers the rent again/, /goes up to 22% for both/]],
  'paraguay-vs-dubai-tax-residency': [
    [uae, client, trips, /next 30 days/, /pays no rent, and passes/],
    [/Tax residence is a separate paper/]],
  'paraguay-vs-georgia-tax-residency': [
    [client, trips, ...freelancer(80000), /were given until 1 January 2027/],
    [/0% or 1%/, /US\$7,700/]],
  'paraguay-vs-malaysia-tax-residency': [
    [client, ...freelancer(60000), /60 days or less/, /US\$3,100 for 2027/, /has no treaty with Malaysia/],
    [/work you do there from day 61/, /10% VAT on top if she freelances/]],
  'paraguay-vs-malta-tax-residency': [
    [trips, /31 March of the next year/, /€100,000 in the EU/, /in full even in the year you join/, /€6,970/],
    [/Malta: Tax Residency Compared for 2026/, /changes this month/]],
  'paraguay-vs-other-countries': [
    [uae, /60 days or less/, /earned in 2024 or later/, /bought since July 2020/, /one trip of about 4 to 7 days to set it up with our team, then one visit a year/],
    [/An employee gets 60 days free/]],
  'paraguay-vs-panama-tax-residency': [
    [client, uae, trips, ...freelancer(80000), /US\$6,960/, /What the Panamanian tax office wants to see/],
    [/investor visa/, /US\$7,700/]],
  'paraguay-vs-thailand-tax-residency': [
    [client, /current Thai social security/, /fewer than 180 days there stays outside the tax/, /Wealthy global citizens show US\$1 million/],
    [/After you have the cédula and the tax number/]],
  'paraguay-vs-uruguay-tax-residency': [
    [client, trips, /by 31 March of the next one, 31 March included/, /no coast on the Río de la Plata or the Atlantic/],
    [/Cost Compared for 2026/, /before 31 March of the next one/, /departments away from the coast/]],
  'territorial-tax-countries': [
    [client, uae, ...freelancer(60000), /directors' fees, government staff or ship and aircraft crew/, /60 days or less/],
    [/taxed from day 61/, /taxed once you stay 61 days or more/]],
};

for (const [slug, [says, gone]] of Object.entries(pages)) {
  const html = readFileSync(path.join(root, slug, 'index.html'), 'utf8');
  const head = (html.match(/<title>[^<]*<\/title>|<meta name="description"[^>]*>/g) ?? []).join(' ');
  const words = `${head} ${text(html)}`.replace(/&#39;|’/g, "'");
  const everywhere = `${words} ${html} ${readFileSync(path.join(root, `${slug}.md`), 'utf8')}`.replace(/&#39;|’/g, "'");
  for (const line of says) if (!line.test(words)) failures.push(`${slug}: does not say ${line}`);
  for (const line of [/Paraguayan taxpayer\b/, /\b120 (days|working)\b/, ...gone]) if (line.test(everywhere)) failures.push(`${slug}: the old line is back, ${line}`);
  if (/—/.test(text(html.match(/<article[\s\S]*<\/article>/)?.[0] ?? ''))) failures.push(`${slug}: an em dash in the guide`);
}

if (failures.length) {
  console.error(`check-comparisons: ${failures.length} problems\n  ${failures.join('\n  ')}`);
  process.exit(1);
}
console.log(`check-comparisons: ok, ${Object.keys(pages).length} guides`);
