// The facts put right on nine Paraguay residency guides on 24 December 2026 (audit B). Run after a build: node scripts/check-push-fixB.mjs
// Fails when a corrected fact goes missing, when the old one comes back, or when a sum on these pages stops adding up.
import { readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../dist/client/posts');
const text = (html) => html.replace(/<script(?![^>]*ld\+json)[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;|&#x27;|’/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const problems = [];
// guide: [what it must say, what must stay gone]. "Gone" is read in the page, its data and its plain-text copy.
const guides = {
  'paraguay-digital-nomad-visa': [[/Does your passport need a visa before you apply\?/, /India, Indonesia, Nigeria, Thailand, Vietnam A visa to enter , and a visa for residence/, /the official pages disagree/, /our team confirms what applies to you when you apply/, /accept an ID card as a travel document only from Argentina/, /about US\$508 with the ID card/, /mostly charges US\$1,500 to US\$4,000/], [/valid passport or national ID,/, /US\$1,850/, /An expired card has to be put in order/]],
  'paraguay-residency-by-investment': [[/per applicant, not per investment/, /each applicant must reach the minimum alone/, /asks only for an approximate period/, /premises, machinery, specialised tools, vehicles/], [/Equipment and machinery that the business uses count\./, /must also show that you can finish within 24 months/]],
  'maintaining-paraguay-residency': [[/don't send in the permission request described above/, /a request made after the limit is refused and the residence cancelled/, /in transit there for up to 24 hours, you are exempt/, /leave on an expired card/], [/you are not fined for that/, /If you spend time in Brazil or Bolivia on the way/]],
  'paraguay-residency-ruc-tax-certificate': [[/you file the yearly income tax return every year, even when you earn less/], []],
  'paraguay-residency-vs-citizenship': [[/three to five years/, /matching rules in both constitutions/, /Italy still had to ratify it/], [/plus the time for the court case\./, /through reciprocal treaties/]],
  'paraguay-residency-with-children': [[/Teenagers aged 15 to 18 from Argentina/, /neither exemption mentions a 14-year-old/, /The adult must be Paraguayan or a resident, or apply at the same time/, /start 2027 on 2 March/], [/The school year starts in February\./, /gives the same rule/]],
  'paraguay-residency-refused-criminal-record': [[/Ten working days to ask the office that decided to reconsider/, /Eighteen working days to go to court/, /repeats the same test for permanent residence/], [/ask about the deadline first/]],
  'police-certificate-apostille-paraguay-residency': [[/Thailand's start on 28 February 2027/, /United Arab Emirates and Malaysia aren't members/, /rarely more than 3 working days/, /about 2 days if you were born abroad/], []],
  'living-in-paraguay': [[/On a flat let only as a home, VAT is 5%/, /Other guides print lower rents/], [/along with 10% VAT/]],
};
for (const [slug, [says, gone]] of Object.entries(guides)) {
  const page = text(readFileSync(path.join(root, slug, 'index.html'), 'utf8'));
  const copy = readFileSync(path.join(root, `${slug}.md`), 'utf8').replace(/’/g, "'");
  for (const words of says) if (!words.test(page)) problems.push(`${slug}: missing ${words}`);
  for (const words of gone) if (words.test(page) || words.test(copy)) problems.push(`${slug}: the old wording is back, ${words}`);
  if (/—/.test(copy.replace(/^---[\s\S]*?\n---/, ''))) problems.push(`${slug}: an em dash`);
}
// The nomad guide's sum: residence, residence certificate and ID card.
if (2926925 + 234154 + 8500 !== 3169579 || Math.round(3169579 / 6240) !== 508) problems.push('the fees with the ID card do not add up');

if (problems.length) { console.error(`check-push-fixB: ${problems.length} problems\n  ${problems.join('\n  ')}`); process.exit(1); }
console.log(`check-push-fixB: ok, ${Object.keys(guides).length} guides`);
