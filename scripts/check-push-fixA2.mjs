// What the audit of 24 December 2026 found missing or superfluous on the ten main Paraguay guides. Run after a build: node scripts/check-push-fixA2.mjs
// Fails when an added answer goes missing, when a cut passage comes back, or when a sum does not add up.
import { readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] ?? path.resolve(import.meta.dirname, '..'), 'dist/client/posts');
const text = (html) => html.replace(/<script(?![^>]*ld\+json)[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;|&#x27;|’/g, "'").replace(/&amp;/g, '&').replace(/\s+([.,)])/g, '$1').replace(/\s+/g, ' ');
const problems = [];
// guide: [what it must say, what must stay gone]
const guides = {
  'paraguay-residency-providers-compared': [[/17 Services and Prices/, /EK Standard Trips: Two/, /Paraguay Residents Trips: Two short or one long/, /Paraguay Simply Trips: One long or three short/, /who hands in your cédula application, on what date and with which papers/, /Three don't make it clear: Nomad Elite/, /EK Standard From US\$1,650, VAT included\. Government fees: Included\. Translations: Separate/, /charged separately by us, EK Standard/, /Paraguay Residents It says its contract guarantees approval once your documents pass/, /minus US\$100/, /All three say they ask for no payment up front/, /every client who passed its document check/, /also lists the RUC/, /with two more one-day trips, or US\$600 remotely/, /You can also read the reviews of us on our Trustpilot profile/], [/Not stated on the page, so ask/, /[Ff]ourteen Paraguay|Eleven of the fourteen/, /you are welcome to quote it/]],
  'paraguay-tax-residency-guide': [[/In practice, you do once you hold a tax residence certificate/, /are or are not subject to Paraguay's tax rules/, /one full calendar month of tax returns/, /don't offer it in place of the certificate/], [/not client cases\. They cover/]],
  'paraguay-residency-days-and-timeline': [[/within six months of its arrival at the collection desk/, /MigraMóvil/, /was due to spend a week in Ciudad del Este, with 250 places a day/, /still ask for a replacement after that, but it costs PYG 585,385/, /One more paper sits between the residence card and the cédula/], [/one hard deadline/, /falls apart at the counter/]],
  'paraguay-foreign-income-tax': [[/In these four cases you pay something/, /VAT typically doesn't attach/, /no more than PYG 20 million in the year/, /US\$450 a year on the rent and US\$4,500 on the sale/, /For someone taxed as a resident it is US\$240/], [/apply for residence later/, /Keep banking separate in your head/]],
  'is-paraguay-tax-residency-legit': [[/arrested eleven people linked to the identity-card department, nearly all of them officers/, /You can also read the reviews of us on our Trustpilot profile/, /however long you have held it/, /Critics are right about one thing/, /sixteen other companies/], [/eleven of their own officers/, /an immigration receipt from next month/, /at which chargeable work begins/]],
  'paraguay-residency-banking': [[/How do you open an account in Paraguay itself\?/, /PYG 228,300,000/, /PYG 9\.1 million or US\$1,460/, /Continental \(18\.1%\), Sudameris \(13\.8%\)/, /two declarations/, /by 2028/, /BNF is outside the deposit fund and has a state guarantee instead/, /Dollar deposits are covered too, up to the same limit/], [/What does it really cost to move money/, /That mix is why/]],
  'paraguay-tax-residency-cost-2026': [[/keeping only the residency, with no tax papers About US\$5,000/, /468,308 about US\$75/, /Expect it to change again on 1 July 2027/], [/This table puts them side by side/]],
  'paraguay-residency-diy-vs-agency': [[/Register of Foreigners \( ?Registro de Extranjeros ?\), in the basement/, /Two stamping offices of the National Police/, /comparison of 17 Paraguay/], [/that is an annoyance/]],
  'paraguay-cedula-for-foreigners': [[/within six months is destroyed/, /replacement card, which costs PYG 585,385/, /Two weeks is tight/, /Register of Foreigners card Yes Yes, and it has to be valid/], [/for a date in the spring/]],
  'paraguay-residency-requirements': [[/If nobody collects the card within six months/, /replacement card, which costs PYG 585,385/, /Coronel Pedro Gracia 468/, /Ytororo 704/, /report the loss to the police/], [/for official purposes, means/, /says nothing about where you lived/]],
};
for (const [slug, [says, gone]] of Object.entries(guides)) {
  const page = text(readFileSync(path.join(root, slug, 'index.html'), 'utf8'));
  for (const words of says) if (!words.test(page)) problems.push(`${slug}: missing ${words}`);
  for (const words of gone) if (words.test(page)) problems.push(`${slug}: the cut passage is back, ${words}`);
}
// Both Trustpilot sentences link to our profile, and the price file agrees with the guide on EK Standard.
for (const slug of ['is-paraguay-tax-residency-legit', 'paraguay-residency-providers-compared']) if (!/<a [^>]*href="https:\/\/www\.trustpilot\.com\/review\/nomadtaxhelp\.com"[^>]*>\s*our Trustpilot profile/.test(readFileSync(path.join(root, slug, 'index.html'), 'utf8'))) problems.push(`${slug}: the Trustpilot link is missing`);
if (!/^EK Standard,Residency and cédula,1650,USD,Included,Separate,/m.test(readFileSync(path.join(root, '../downloads/paraguay-residency-agency-prices-2026.csv'), 'utf8'))) problems.push('price file: EK Standard includes government fees and charges translations separately');
// In the banking guide the section on banks in Paraguay stands before the one on Wise.
const banking = readFileSync(path.join(root, 'paraguay-residency-banking/index.html'), 'utf8');
if (!(banking.indexOf('id="how-do-you-open-an-account-in-paraguay-itself"') > 0 && banking.indexOf('id="how-do-you-open-an-account-in-paraguay-itself"') < banking.indexOf('id="can-i-use-wise-if-i-live-in-paraguay"'))) problems.push('banking guide: the section on banks in Paraguay is not in its place');
// Sums: the minimum wage, the two-year row and the tax of a non-resident owner.
const wage = 3_044_000, rate = 6243;
for (const [name, got, want] of [['guarantee', 75 * wage, 228_300_000], ['guarantee in dollars', Math.round((75 * wage) / rate / 100) * 100, 36_600], ['three wages in dollars', Math.round((3 * wage) / rate / 10) * 10, 1460], ['two years', Math.round((3045 + 1920) / 100) * 100, 5000], ['rent', 6000 * 0.5 * 0.15, 450], ['sale', 100_000 * 0.3 * 0.15, 4500], ['replacement card', 5 * 117_077, 585_385], ['replacement in dollars', Math.round(585_385 / rate), 94], ['card renewal', Math.round(468_308 / rate), 75]]) if (Math.abs(got - want) > 0.01) problems.push(`${name}: ${got} is not ${want}`);

if (problems.length) { console.error(`check-push-fixA2: ${problems.length} problems\n  ${problems.join('\n  ')}`); process.exit(1); }
console.log(`check-push-fixA2: ok, ${Object.keys(guides).length} guides`);
