// The fact check of twelve Paraguay guides, 27 Dec 2026: what each page has to say now, and what it must not say again.
// Run after a build: node scripts/check-guides-a-20261227.mjs   (another build: node scripts/check-guides-a-20261227.mjs path/to/dist/client)
import { readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] ?? path.resolve(import.meta.dirname, '../dist/client'), 'posts');
const text = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;|’/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const failures = [];

// The cost example: paperwork, plus three trips on your own or two with help, the first yearly visit counted on both sides.
const trip = 1920;
const sum = (paper, trips) => new RegExp(`${trips === 3 ? 'three trips, the yearly visit included' : 'one setup trip and the yearly visit'}: US\\$${(paper + trips * trip).toLocaleString('en-US')}`);

// [what the page says, what is gone]. The gone lines are looked for in the page, its data and its .md copy.
const pages = {
  'paraguay-tax-residency-guide': [
    [/8 Steps/, /a client who pays Paraguayan company tax or personal income tax, that fee counts as Paraguayan income/, /resident in Paraguay and subject to tax there, from one date to another/, /Every country whose rules make you resident today/, /disclose all your tax residences/, /within ten working days of the day you apply/],
    [/ten working days of an accepted application/, /both Paraguayan taxpayers/, /the stamp that makes it valid in Paraguay/]],
  'paraguay-residency-requirements': [
    [/a trip of 4 to 7 days to file/, /With our team it['’]s one trip to set it up, then one visit a year/, /Argentina, Brazil, Uruguay, Bolivia, Chile, Peru, Colombia and Ecuador/, /legalised instead/, /haven't left the country since you arrived/, /certified copies of both parents' ID/, /health checks for the first six days/],
    [/It proves the document is genuine/, /the documents, one trip/, /your 90 days as a visitor/, /how fast the queue is growing/]],
  'paraguay-tax-residency-cost-2026': [
    [sum(1125, 3), sum(2500, 2), sum(5950 + 110, 2), /three trips, the yearly visit included: US\$12,610/, /yearly visit: US\$11,840/, /three trips, the yearly visit included: US\$24,270/, /yearly visit: US\$23,680/, /makes the agency US\$545 cheaper/, /The paperwork and the trip to file/],
    [/US\$7,980/, /US\$4,420/, /First year, with one trip/, /investor visa/, /Yes, if everything goes right/]],
  'is-paraguay-tax-residency-legit': [
    [/Is it legal to pay 0% tax on foreign income through Paraguay\?/, /lists no express service/, /SEDECO/, /Can another company take over your application\?/, /DNIT's own model/, /46,879/],
    [/Is it legal to pay 0% tax through Paraguay\?/]],
  'paraguay-permanent-residency': [
    [/if the rest of your file is complete/, /the first day you can file is Monday 12 March/, /10 December 2029/, /no longer printed on the card/, /Dependiente/, /Valid ten years/],
    []],
  'paraguay-residency-days-and-timeline': [
    [/How many trips does it take\?/, /With our team it['’]s one trip to set it up, then one visit a year/, /Can you get Paraguay residency in 30 hours\?/, /three months before the expiry date printed on your temporary card/, /49,538/],
    [/6 to 10 months and two months/, /Plan on two in the first year/, /Spring 2029/, /The queue has grown/, /once an application is accepted/]],
  'paraguay-residency-banking': [
    [/US\$250,000 for each depositor/, /Basic or full account: which one do you need\?/, /in person at a branch/, /use your activated card until it expires/, /The general list above it names the cédula/, /what you owe that bank is taken off/],
    [/its list for foreigners doesn't ask for a cédula/, /Wise and Revolut do not work/]],
  'paraguay-foreign-income-tax': [
    [/About US\$5,130/, /About US\$5,450/, /two tax years in a row/, /Is software development for foreign clients tax-free\?/, /a resident pays 8% to 10% on it/, /Foreign dividends and bank interest always count/],
    [/the client is a Paraguayan taxpayer/, /224 million/, /0% on the local stock exchange/, /both you and the client are Paraguayan taxpayers/]],
  'paraguay-residency-ruc-tax-certificate': [
    [/It stops once you have had two tax years in a row/, /The 0% is for income earned outside Paraguay/, /Can you get the certificate without renting a flat\?/, /even if the bank is in Spain/, /within ten working days of the day you applied/],
    [/You need the cédula and the RUC first/, /of an application it accepts/]],
  'paraguay-cedula-for-foreigners': [
    [/Azara 304 on the corner of Iturbe/, /dpto\.identificaciones@pn\.gov\.py/, /How do you check on your cédula without your agent\?/],
    [/the March account says cards are now handed out/]],
  'living-in-paraguay': [
    [/Decree 7387/, /only if you paid them with income that Paraguay taxed/, /own page for the crossing/, /December 2026 showed/],
    [/This month has shown/]],
  'maintaining-paraguay-residency': [
    [/One visit a year is enough while your residence is temporary/, /until six months after the card expired/, /Friday 18 February/, /Friendship Bridge/, /six months after your last exit/, /within 30 days or apply/],
    [/any entry into Paraguay starts the count again/, /Its expiry date starts the permanent application/]],
};

for (const [slug, [says, gone]] of Object.entries(pages)) {
  const html = readFileSync(path.join(root, slug, 'index.html'), 'utf8');
  const head = (html.match(/<title>[^<]*<\/title>|<meta name="description"[^>]*>/g) ?? []).join(' ');
  const words = `${head} ${text(html)}`.replace(/&#39;|’/g, "'");
  const everywhere = `${words} ${html} ${readFileSync(path.join(root, `${slug}.md`), 'utf8')}`.replace(/&#39;|’/g, "'");
  for (const line of says) if (!line.test(words)) failures.push(`${slug}: does not say ${line}`);
  for (const line of gone) if (line.test(everywhere)) failures.push(`${slug}: the old line is back, ${line}`);
  if (/—/.test(text(html.match(/<article[\s\S]*<\/article>/)?.[0] ?? ''))) failures.push(`${slug}: an em dash in the guide`);
}

if (failures.length) { console.error(`check-guides-a: ${failures.length} problems\n  ${failures.join('\n  ')}`); process.exit(1); }
console.log(`check-guides-a: ok, ${Object.keys(pages).length} guides`);
