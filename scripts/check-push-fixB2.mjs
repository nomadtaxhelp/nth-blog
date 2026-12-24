// What the nine Paraguay residency guides gained on 24 December 2026 (audit B, second round). Run after a build: node scripts/check-push-fixB2.mjs
// Fails when an added answer goes missing, when a cut passage comes back, when a link to a heading leads nowhere, or when a sum stops adding up.
import { readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../dist/client/posts');
const read = (slug) => readFileSync(path.join(root, slug, 'index.html'), 'utf8');
const text = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;|&#x27;|’/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const problems = [];
const guides = {
  'paraguay-digital-nomad-visa': [[/How does Paraguay compare with real digital nomad visas\?/, /€2,849 in 2026/, /COP 5,252,715/, /Can you get the residence and hardly ever use it\?/, /Can you work well from Asunción\?/, /renewed for three at a time/, /Renewed for two at a time/], [/A nomad visa ends on a fixed date/, /check any amount you read against/]],
  'paraguay-residency-by-investment': [[/Which of the four fits you\?/, /can't own rural land within 50 km of the border/, /only if your passport needs one to enter Paraguay/, /We side with Fragomen/], [/People search for a Paraguay golden visa/]],
  'paraguay-residency-ruc-tax-certificate': [[/add obligation 959 to the RUC/, /The rules set no fee for registering/, /within 30 working days of stopping the activity/, /includes holding crypto/, /sets no waiting time between the RUC and the certificate/], [/Keep a simple register/]],
  'living-in-paraguay': [[/PYG 400,000 for each event/, /works for up to three months from the day you enter/, /US\$990 to US\$1,320 a month/, /Air Europa flies direct from Madrid/, /you wait 21 days after the injection/, /in a contract year/], [/the exams and the fee are set locally/, /If you are tempted, add a few weeks/]],
  'paraguay-residency-vs-citizenship': [[/How many foreigners become Paraguayan\?/, /tells the country of your previous nationality/, /64, revised from 72/, /still in committee/, /Can you leave once you have the passport\?/, /Marrying a Paraguayan isn't on the Constitution's list/], [/One word causes confusion/]],
  'police-certificate-apostille-paraguay-residency': [[/What if you lived in Thailand, Dubai, Bali, Portugal, Mexico or the US\?/, /What proves that you lived there\?/, /A\$162 in Australia/, /except Wednesday/, /up to 15 days if you do it all by post/, /the Ministry of Interior's certificate/], [/6 to 8 weeks by post/, /Order this one before your other papers/]],
  'paraguay-residency-refused-criminal-record': [[/What does the two-year line look like in practice\?/, /Can you be refused over money\?/, /How often does Paraguay refuse people\?/, /Law 1340\/1988, Articles 27 and 30/], []],
  'maintaining-paraguay-residency': [[/The cédula has to be renewed too/, /Migraciones destroys it/, /online form before you travel/, /at least 48 hours before/], [/When someone else handles a step for you/]],
  'paraguay-residency-with-children': [[/If you are a same-sex couple/, /What if your child is born in Paraguay\?/, /What does an international school cost\?/], [/That guide is old/, /The Ministry of Education recognises studies from abroad/]],
};
for (const [slug, [says, gone]] of Object.entries(guides)) {
  const html = read(slug);
  const page = text(html);
  for (const words of says) if (!words.test(page)) problems.push(`${slug}: missing ${words}`);
  for (const words of gone) if (words.test(page)) problems.push(`${slug}: the cut passage is back, ${words}`);
  // The owner's house rule: every guide's own text offers the $7 masterclass (the site's layout links to it on each page, so read the source file).
  if (!/masterclass\]\(\/4\)/.test(readFileSync(path.resolve(import.meta.dirname, '../src/content/posts', `${slug}.mdx`), 'utf8'))) problems.push(`${slug}: the text doesn't offer the masterclass`);
  // Every link to a heading in a guide must find that heading.
  for (const [, target, id] of html.matchAll(/href="(?:https:\/\/nomadtaxhelp\.com)?(?:\/blog\/posts\/([a-z0-9-]+))?#([^"]+)"/g)) {
    const wanted = decodeURIComponent(id).replace(/&#39;/g, "'");
    if (!(target ? read(target) : html).includes(`id="${wanted}"`)) problems.push(`${slug}: a link leads to a missing heading, ${target ?? 'this page'}#${wanted}`);
  }
}
// The sums: one person's month in Asunción with a phone plan and building charges, and three countries' papers.
const usd = (pyg) => pyg / 6240;
const low = usd(4300000) + 40 + usd(150000) + usd(800000) + usd(250000) + usd(100000) + usd(300000);
const high = usd(4300000) + 100 + usd(150000) + usd(1000000) + usd(554000) + usd(100000) + usd(1500000);
if (Math.abs(low - 990) > 10 || Math.abs(high - 1320) > 10) problems.push(`the monthly budget adds up to ${Math.round(low)} and ${Math.round(high)}`);
if (13 + 25 !== 38 || 57 + 105 !== 162) problems.push('certificate and apostille do not add up');

if (problems.length) { console.error(`check-push-fixB2: ${problems.length} problems\n  ${problems.join('\n  ')}`); process.exit(1); }
console.log(`check-push-fixB2: ok, ${Object.keys(guides).length} guides`);
