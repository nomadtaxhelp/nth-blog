// The facts put right on the Paraguay residency guides on 24 December 2026 (audit B). Run after a build: node scripts/check-push-fixB.mjs
// Fails when a corrected fact goes missing, when the old one comes back, or when a sum on these pages stops adding up.
import { readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../dist/client/posts');
const text = (html) => html.replace(/<script(?![^>]*ld\+json)[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;|&#x27;|’/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const problems = [];
// guide: [what it must say, what must stay gone]. "Gone" is read in the page, its data and its plain-text copy.
const guides = {
  'paraguay-digital-nomad-visa': [[/Does your passport need a visa before you apply\?/, /India, Indonesia, Nigeria, Thailand, Vietnam A visa to enter , and a visa for residence/, /If you can enter Paraguay without a visa, you don't need one to apply for residence either/, /waived it in July 2023/, /PYG 3,403,733, about US\$545/, /runs until 13 August 2027/, /PYG 819,539, about US\$131/, /accept an ID card as a travel document only from Argentina/, /about US\$508 with the ID card/, /mostly charges US\$1,500 to US\$4,000/], [/valid passport or national ID,/, /US\$1,850/, /the official pages disagree/, /Way to a tax residence certificate Visitor: No Resident: Yes/, /An expired card has to be put in order/]],
  'paraguay-residency-requirements': [[/you don't need one to apply for residence either/, /Decree 5219 and Decree 5220 of 29 December 2025/, /until 13 August 2027/, /waived it in July 2023/, /PYG 3,403,733, about US\$545/], [/India, the Philippines and Vietnam/]],
  'paraguay-residency-by-investment': [[/per applicant, not per investment/, /each applicant must reach the minimum alone/, /asks only for an approximate period/, /premises, machinery, specialised tools, vehicles/], [/Equipment and machinery that the business uses count\./, /must also show that you can finish within 24 months/]],
  'maintaining-paraguay-residency': [[/don't send in the permission request described above/, /a request made after the limit is refused and the residence cancelled/, /in transit there for up to 24 hours, you are exempt/, /leave on an expired card/], [/you are not fined for that/, /If you spend time in Brazil or Bolivia on the way/]],
  'paraguay-residency-ruc-tax-certificate': [[/you file the yearly income tax return every year, even when you earn less/, /don't give a bank a date for the certificate/, /Since 1 December 2021 an individual has to do this in person/], [/two months after the RUC/, /or by courier\./, /within 60 days, or the RUC is blocked/, /within 60 days of approval/]],
  'paraguay-residency-vs-citizenship': [[/three to five years/, /the clear route is a treaty between Paraguay and the other country/, /Law 7052\/2023, article 10/, /Italy still had to ratify it/], [/plus the time for the court case\./, /only through a treaty between Paraguay/, /Matching rules in both constitutions can do the same/]],
  'paraguay-residency-with-children': [[/Teenagers aged 15 to 18 from Argentina/, /neither exemption mentions a 14-year-old/, /The adult must be Paraguayan or a resident, or apply at the same time/, /start 2027 on 2 March/, /PYG 13,614,932 in all, about US\$2,182/], [/The school year starts in February\./, /gives the same rule/]],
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
// The same with the visa-waiver fee of Resolution 704/2023, for one person and for a family of four.
if (3169579 + 234154 !== 3403733 || Math.round(3403733 / 6240) !== 545 || 4 * 3403733 !== 13614932 || Math.round(13614932 / 6240) !== 2182 || 585385 + 234154 !== 819539 || Math.round(819539 / 6240) !== 131) problems.push('the fees with the visa waiver do not add up');

if (problems.length) { console.error(`check-push-fixB: ${problems.length} problems\n  ${problems.join('\n  ')}`); process.exit(1); }
console.log(`check-push-fixB: ok, ${Object.keys(guides).length} guides`);
