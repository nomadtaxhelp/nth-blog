// The facts put right and the answers added on eleven Paraguay guides on 27 December 2026.
// Run after a build: node scripts/check-seo-guides-b-20261227.mjs [folder that holds dist] (exits 1 and lists what is wrong).
import { readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] ?? path.resolve(import.meta.dirname, '..'), 'dist/client/posts');
const text = (html) => html.replace(/<script(?![^>]*ld\+json)[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;|&#x27;|’/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const problems = [];
// guide: [what it must say, what must stay gone, links its text must hold]. Read in the page, its data and its plain-text copy.
const guides = {
  'paraguay-residency-by-investment': [[/Paraguay Residency by Investment: Investor Pass From US\$70,000/, /the CIIU , which you can look up/, /except the proof of entry, where one copy is enough/], [/Investor Visa: Residency/, /whose translation is then apostilled too/], ['police-certificate-apostille-paraguay-residency']],
  'paraguay-residency-without-investment': [[/a bank balance alone is not one of the twelve ways/, /Plan on three if you do the whole setup yourself, with the tax number, and two with our team/, /the rule doesn't name freelancers/], [/This is the remote-worker category/], ['police-certificate-apostille-paraguay-residency', 'paraguay-residency-proof-of-income']],
  'paraguay-residency-proof-of-income': [[/What if your pension provider won't say how it pays you\?/, /No published rule says what share is enough/, /A\$109 from 1 January 2027/, /need an apostille or legalisation and a Spanish translation too/], [/She doesn't need all three to visit a notary/, /the fee rises each January/, /So pay yourself the same amount/], []],
  'paraguay-residency-scams-red-flags': [[/names no express service for residence/, /only a WhatsApp number/, /before it charges you to start again/], [/has left something out/, /doesn't add up for one adult/, /a quote cannot be complete/], []],
  'paraguay-digital-nomad-visa': [[/COP 5,783,238 from 1 January 2027/, /More than 183 days within any 365/, /€3,880 from 1 January 2027/, /if a client pays business or personal income tax there/, /takes three trips if you do it yourself and two with our team/], [/nobody asks where you spent the other months/, /365 makes you tax resident\. Only/, /no separate digital nomad visa in 2026/], []],
  'paraguay-residency-in-numbers': [[/January to September 2026 49,538 46,879/, /January to September 2026 37,415 9,464/, /We found five places/], [/We found four places/, /In the first six months of 2026 it granted 29,765/], []],
  'paraguay-residency-vs-citizenship': [[/in each of the three years before you apply/, /your lawyer goes to the chamber to authenticate the file/, /PYG 43,051/], [], []],
  'paraguay-passport-visa-free-countries': [[/you can't apply for a new one while it is still valid/, /Resolution 717\/2026/, /in the 30 days before you apply/], [/any Paraguayan passport that is still valid, so that/], []],
  'paraguay-residency-with-children': [[/either both already hold residence or at least one of them applies at the same time/, /Being a student isn't enough on its own/, /A stop of up to 24 hours in transit is exempt/], [/at least one parent must already hold residence or apply/, /A student can show enrolment/, /Then order the police certificate now\./, /Then find out now whether your country/], ['police-certificate-apostille-paraguay-residency']],
  'paraguay-residency-refused-criminal-record': [[/Don't read the drugs row as a safe weight\./, /What if you overstayed in another country, or have a new passport\?/, /counted from the day after you are notified/, /go there directly and skip the first request/, /a Saturday counts only if the office is open/], [/Nothing for personal use, up to 10 g/, /Ten working days is two weeks/, /ten working days from the day you are notified/], ['paraguay-residency-in-numbers']],
  'police-certificate-apostille-paraguay-residency': [[/A\$166 from 1 January 2027/, /NZ\$37 for one/, /What if two countries both pass the year\?/, /Egypt isn't on the list/, /£70\. Up to 20 working days/, /one of three police papers/], [/NZ\$32/, /The birth certificate always does/], []],
};
for (const [slug, [says, gone, links]] of Object.entries(guides)) {
  const html = readFileSync(path.join(root, slug, 'index.html'), 'utf8');
  const page = text(html);
  const copy = readFileSync(path.join(root, `${slug}.md`), 'utf8').replace(/’/g, "'");
  for (const words of says) if (!words.test(page)) problems.push(`${slug}: missing ${words}`);
  for (const words of gone) if (words.test(page) || words.test(copy)) problems.push(`${slug}: the old wording is back, ${words}`);
  const prose = html.slice(html.indexOf('class="prose"')).split('<section class="mt-12"')[0];
  for (const target of links) if (!prose.includes(`/blog/posts/${target}`)) problems.push(`${slug}: its text no longer links to ${target}`);
  // Only the three descriptions that were rewritten that day.
  if (!['paraguay-residency-by-investment', 'paraguay-residency-scams-red-flags', 'paraguay-residency-in-numbers'].includes(slug)) continue;
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
  if (description.length < 100 || description.length > 161) problems.push(`${slug}: description of ${description.length} characters`);
}
// The sums behind the new figures.
if (57 + 105 !== 162 || 57 + 109 !== 166) problems.push('Australia: the certificate and the apostille do not add up');
if (3 * 1927746 !== 5783238 || 4 * 970 !== 3880) problems.push('the 2027 income figures are not three and four minimum wages');
if (39916 + 9622 !== 49538 || 37415 + 9464 !== 46879 || Math.round((46879 / 40600 - 1) * 100) !== 15) problems.push('the January to September totals do not add up');

if (problems.length) { console.error(`check-seo-guides-b: ${problems.length} problems\n  ${problems.join('\n  ')}`); process.exit(1); }
console.log(`check-seo-guides-b: ok, ${Object.keys(guides).length} guides`);
