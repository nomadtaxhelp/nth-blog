// What the second pass over the guides added (24 Dec 2026, jobs 1, 82, 90, 93, 112, 114, 115, 121, 122 and 146 of the
// search queue). Run after a build: node scripts/check-guide-content.mjs
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../dist/client');
const read = (file) => readFileSync(path.join(root, file), 'utf8');
const problems = [];
const check = (ok, message) => { if (!ok) problems.push(message); };
const text = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;|’/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const slugs = readdirSync(path.join(root, 'posts'), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map(({ name }) => name);
const pages = Object.fromEntries(slugs.map((slug) => [slug, read(`posts/${slug}/index.html`)]));
// The guide's own words: from the start of the text to the topic links and sources that the template adds.
const prose = (slug) => pages[slug].slice(pages[slug].indexOf('class="prose"')).split('<section class="mt-12"')[0];

// One yearly price of ours after year one, on every built page: $1,800, and no range (Fran, 31 Dec 2026). The one range is WeParaguay's own
// estimate for its clients, and only in a sentence that names it (24 Dec 2026).
const weParaguays = /WeParaguay says a simple case typically costs $/;
const everyPage = readdirSync(root, { recursive: true }).filter((file) => /\.(html|md|txt|json)$/.test(file));
for (const file of everyPage) {
  const words = text(read(file));
  for (const { 0: found, index } of words.matchAll(/\$[\d,]+ to \$?[\d,]+ (a|per|each) year\b/g)) check(found === '$650 to $950 a year' && weParaguays.test(words.slice(0, index)), `${file}: another yearly figure, "${found}"`);
  check(!/1,775|go through it on a call/.test(words), `${file}: the old yearly cost`);
  // The page data and the German and Dutch pages too, and every sum that was built on the low end of the old range.
  for (const [old] of read(file).replace(/<[^>]+>/g, ' ').matchAll(/1[,.]400 ?(to|bis|tot|–|-) ?(US)?\$?1[,.]800|\$7,350 to|\$11,550|\$2,800 to \$3,600|\$13,350 to|\$14,855|US\$(21,150|15,090|5,050|13,200|3,320) to|£1,100 to|\$16,300 to/g)) check(false, `${file}: the old yearly range, "${old}"`);
}
for (const slug of ['paraguay-vs-dubai-tax-residency', 'paraguay-vs-georgia-tax-residency', 'paraguay-vs-panama-tax-residency', 'best-tax-residency-digital-nomads']) check(/(?<! to )\$1,800 with our service/.test(text(prose(slug))), `${slug}: the table does not give the yearly cost for Paraguay`);

// Films: the words under four of them, and a film beside the step it explains.
for (const slug of ['best-tax-residency-digital-nomads', 'paraguay-residency-banking', 'paraguay-residency-diy-vs-agency', 'paraguay-residency-us-llc']) {
  const [block = ''] = pages[slug].match(/<details class="film-text"[\s\S]*?<\/details>/) ?? [];
  check(/<summary[^>]*>Read the film<\/summary>/.test(block) && text(block).length > 1500, `${slug}: no "Read the film" with the words`);
  check(!/—|\b(um|uh)\b|24\/7/i.test(text(block)), `${slug}: the film text holds a dash, a filler word or "24/7"`);
  check(pages[slug].includes('"transcript":'), `${slug}: the film's words are not in the page data`);
}
for (const [slug, id] of [['paraguay-residency-requirements', 'x6Fyx7-F5gY'], ['paraguay-residency-days-and-timeline', 'x6Fyx7-F5gY'], ['paraguay-tax-residency-cost-2026', 'x6Fyx7-F5gY'], ['paraguay-vs-georgia-tax-residency', 'fFu8Ag2YGUA'], ['paraguay-vs-panama-tax-residency', 'fFu8Ag2YGUA']]) check(new RegExp(`<aside class="step-film"[\\s\\S]*?data-youtube="${id}"`).test(prose(slug)), `${slug}: the film is not beside its step`);

// The words buyers type, and why people leave.
const headings = (slug) => [...prose(slug).matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map(([, words]) => text(words)).join(' | ');
check(/golden visa/i.test(headings('paraguay-residency-by-investment')), 'investor guide: no "golden visa" heading');
check(/moving to Paraguay/i.test(headings('paraguay-residency-requirements')) && /<meta name="description" content="Moving to Paraguay/.test(pages['paraguay-residency-requirements']), 'requirements guide: "moving to Paraguay" is not in a heading and the description');
check(/leave Georgia for Paraguay/.test(headings('paraguay-vs-georgia-tax-residency')) && /Paraguay over Panama/.test(headings('paraguay-vs-panama-tax-residency')), 'the Georgia and Panama guides do not say why people move on');

// Nine answers to what buyers search for (run/buyer-searches-20261224.md, rows 1 to 6 and 8 to 10).
for (const [slug, words] of [
  ['paraguay-residency-banking', /Can you keep the bank account of your UK or European company\?[\s\S]*copy from 23 June 2026/],
  ['paraguay-residency-banking', /bunq No\. It says it has to close your account if you move outside the EEA/],
  ['paraguay-foreign-income-tax', /How are digital nomads taxed in Paraguay\?/],
  ['paraguay-foreign-income-tax', /no controlled foreign company rules/],
  ['paraguay-residency-requirements', /Do I need to speak Spanish to get Paraguay residency\?/],
  ['paraguay-residency-requirements', /Is Paraguay safe to visit for the residency trip\?/],
  ['is-paraguay-tax-residency-legit', /Spain's list of non-cooperative jurisdictions/],
  ['paraguay-permanent-residency', /No new police certificate from home is on the list/],
  ['where-is-your-company-taxed-while-you-travel', /accounts depend on where the directors and owners live/],
]) check(words.test(text(pages[slug])), `${slug}: missing ${words}`);

// The guide to living in Paraguay: its figures, its warning about this summer, and the way to it from five guides.
{
  const words = text(pages['living-in-paraguay'] ?? '');
  for (const part of [/US\$920 to US\$1,060 a month/, /PYG 4,300,000, about US\$690/, /US\$2,000 to US\$2,500/, /6\.1 homicides per 100,000/, /141 for an ambulance/, /300 days on Medical Plus/, /state of climate disaster/, /8% to 10% of your net income/, /one visit a year/]) check(part.test(words), `living-in-paraguay: missing ${part}`);
  for (const slug of ['paraguay-residency-requirements', 'paraguay-foreign-income-tax', 'maintaining-paraguay-residency', 'paraguay-digital-nomad-visa', 'paraguay-residency-days-and-timeline']) check(prose(slug).includes('/blog/posts/living-in-paraguay'), `${slug}: no link to the guide on living in Paraguay`);
}

// The ID card's own papers (about US$51) are in the do-it-yourself cost, and every sum that depends on it agrees.
for (const file of everyPage) for (const [old] of text(read(file)).matchAll(/US\$800 to (US)?\$1,350|US\$2,995|US\$1,075|US\$1,425|US\$5,670|US\$10,490|US\$1,500 to US\$2,050/g)) check(false, `${file}: the old do-it-yourself cost, "${old}"`);
{
  const n = (value) => Number(value.replaceAll(',', ''));
  const words = text(prose('paraguay-tax-residency-cost-2026'));
  const [, one, oneSum] = words.match(/with US\$([\d,]+) of paperwork and three trips, the yearly visit included: US\$([\d,]+)/) ?? [, '0', '0'];
  check(n(one) === (850 + 1400) / 2 && n(oneSum) === n(one) + 3 * 1920, `cost guide: US$${one} of paperwork and US$${oneSum} for the first year do not add up`);
  check(words.includes('About PYG 321,000, or US$51'), 'cost guide: the other papers for the ID card are missing');
  check(/about 563,700, or US\$90/.test(text(prose('paraguay-cedula-for-foreigners'))), 'cédula guide: its total for the ID card changed, so check the cost guide');
}

// The fact check of 24 December 2026.
for (const slug of ['paraguay-vs-dubai-tax-residency', 'paraguay-vs-georgia-tax-residency', 'paraguay-vs-panama-tax-residency']) {
  const words = text(prose(slug));
  check(/PYG 80 million/.test(words) && /10% VAT/.test(words), `${slug}: tax on work done in Paraguay needs the PYG 80 million line and the VAT`);
  check(!/pays 8% to 10%|pay 8% to 10% there/.test(words), `${slug}: says 8% to 10% without the PYG 80 million line`);
}
check(/active registration in the labour ministry's migration database on 1 March 2026/.test(text(prose('paraguay-vs-georgia-tax-residency'))), 'Georgia guide: the 1 January 2027 date belongs to the migration database');
for (const [slug, note] of [['paraguay-residency-diy-vs-agency', /the OECD does not approve or certify residencies/], ['paraguay-residency-us-llc', /the OECD does not approve or certify residencies/], ['best-tax-residency-digital-nomads', /UAE also has a 90-day route[\s\S]*9% on taxable profit above AED 375,000/]]) {
  const [block = ''] = pages[slug].match(/<p class="film-text-note"[\s\S]*?<\/p>\s*<details class="film-text"/) ?? []; // in view, above the fold-out
  const [, spoken = ''] = pages[slug].match(/"transcript":"((?:[^"\\]|\\.)*)"/) ?? [];
  for (const [where, words] of [['page', text(block)], ['.md copy', read(`posts/${slug}.md`)], ['page data', spoken]]) check(note.test(words) && /income earned outside Paraguay/.test(words), `${slug}: no note beside the film's words in the ${where}`);
}
check(/Panama also accepts a permanent home/.test(text(prose('paraguay-vs-panama-tax-residency'))), 'Panama guide: the film caption leaves out the permanent home');

// The Paraguayan terms lead to the glossary where a main guide first uses them.
const glossary = read('glossary/index.html');
for (const slug of ['paraguay-residency-requirements', 'paraguay-residency-days-and-timeline', 'paraguay-tax-residency-cost-2026', 'paraguay-residency-ruc-tax-certificate', 'paraguay-tax-residency-guide', 'paraguay-residency-diy-vs-agency', 'paraguay-digital-nomad-visa']) {
  const terms = [...prose(slug).matchAll(/href="\/blog\/glossary#([a-z]+)"/g)].map(([, term]) => term);
  check(terms.length >= 3, `${slug}: only ${terms.length} terms lead to the glossary`);
  for (const term of terms) check(glossary.includes(`id="${term}"`), `${slug}: the glossary has no ${term}`);
}

// Pages meant for search have three or more links in the text of other guides.
const linked = (target) => slugs.filter((slug) => !target.endsWith(`/${slug}`) && new RegExp(`href="(https://nomadtaxhelp\\.com)?${target}["#]`).test(prose(slug))).length;
for (const target of ['/blog/posts/paraguay-residency-in-numbers', '/blog/posts/paraguay-residency-for-canadians', '/blog/posts/paraguay-company-vs-foreign-company', '/blog/posts/where-is-your-company-taxed-while-you-travel', '/blog/posts/paraguay-vs-uruguay-tax-residency', '/blog/posts/paraguay-residency-after-ueno', '/why-paraguay', '/paraguay-faqs', '/nomad-tools', '/blog/glossary', '/videos/paraguay-setup-explained']) check(linked(target) >= 3, `${target}: only ${linked(target)} guides link to it`);

// No paragraph of a main guide holds four or more links to our own pages.
for (const slug of ['paraguay-residency-requirements', 'paraguay-residency-days-and-timeline', 'paraguay-tax-residency-cost-2026', 'paraguay-residency-ruc-tax-certificate', 'paraguay-tax-residency-guide', 'paraguay-residency-diy-vs-agency', 'paraguay-residency-providers-compared', 'paraguay-residency-banking', 'is-paraguay-tax-residency-legit', 'digital-nomad-taxes', 'best-tax-residency-digital-nomads', 'paraguay-vs-panama-tax-residency', 'european-nomad-tax-playbook', 'dual-tax-residency-tie-breaker']) {
  for (const [paragraph] of prose(slug).matchAll(/<p>[\s\S]*?<\/p>/g)) {
    const own = [...paragraph.matchAll(/href="\//g)].length;
    check(own < 4, `${slug}: ${own} links in one paragraph (${text(paragraph).trim().slice(0, 50)})`);
  }
}

// Paraguay's offices often don't open from abroad: those sources carry a saved copy beside them.
const saved = JSON.parse(readFileSync(path.resolve(root, '../../src/data/saved-copies.json'), 'utf8'));
for (const slug of ['paraguay-residency-requirements', 'paraguay-residency-days-and-timeline', 'paraguay-residency-ruc-tax-certificate', 'maintaining-paraguay-residency']) check((pages[slug].match(/>saved copy<\/a>/g) ?? []).length >= 2, `${slug}: the sources in Paraguay have no saved copy beside them`);
for (const [url, stamp] of Object.entries(saved)) check(/^20\d{12}$/.test(stamp) && /\.gov\.(py|au)\//.test(url), `saved copies: ${url} has no date`);

// The figures by nationality can be downloaded, and the checklist says when it was checked.
const csv = 'downloads/paraguay-residency-permits-by-nationality.csv';
check(existsSync(path.join(root, csv)) && pages['paraguay-residency-in-numbers'].includes(`href="/blog/${csv}"`) && pages['paraguay-residency-in-numbers'].includes('"DataDownload"'), 'residency in numbers: no file to download');
const checked = readFileSync(path.resolve(root, '../../scripts/build-doc-prep.py'), 'utf8').match(/CHECKED = '([^']+)'/)[1];
check(text(prose('paraguay-residency-requirements')).includes(`last checked on ${checked}`), `requirements guide: the checklist date is not ${checked}`);

// Batch 3 (24 Dec 2026, jobs 55, 92, 119, 130, 146 and 149): companies from four more countries, the Dutch one-person
// business, clear short answers, and links that open.
for (const [slug, words] of [
  ['where-is-your-company-taxed-while-you-travel', /incorporated there after 26 April 1965[\s\S]*loses the 9% rate/],
  ['where-is-your-company-taxed-while-you-travel', /normally lives in Australia[\s\S]*choose to leave that gain out/],
  ['where-is-your-company-taxed-while-you-travel', /European Economic Area[\s\S]*€25,000 bond[\s\S]*ordinarily resident/],
  ['where-is-your-company-taxed-while-you-travel', /formed in South Africa[\s\S]*a sale of everything you own in the world/],
  ['where-is-your-company-taxed-while-you-travel', /None of the four has a tax treaty with Paraguay/],
  ['paraguay-residency-for-canadians', /What happens to my Canadian corporation if I move to Paraguay\?/],
  ['leaving-the-netherlands-tax-residency', /What happens to your eenmanszaak when you emigrate\?[\s\S]*only to people who live in the EU or EEA/],
  ['european-nomad-tax-playbook', /Yes, until you stop being tax resident there\./],
]) check(words.test(text(pages[slug])), `${slug}: missing ${words}`);
check(/data-answer-capsule[\s\S]*?<\/p>\s*<p[^>]*>\s*Yes, until you stop being tax resident there\./.test(pages['european-nomad-tax-playbook'] ?? ''), 'european-nomad-tax-playbook: the short answer does not open with "Yes, until you stop being tax resident there."');
check(prose('can-digital-nomads-be-tax-resident-nowhere').includes('/blog/posts/paraguay-residency-banking'), 'the "resident nowhere" guide does not link to the banking guide');
check(/What should a fair quote include\?/.test(text(read('resources/compare-paraguay-residency-quotes/index.html'))), 'the quote worksheet does not say what a fair quote includes');
for (const file of everyPage) for (const gone of ['what-is-aow/building-up-an-aow-pension', 'rijksoverheid.nl/onderwerpen/']) check(!read(file).includes(gone), `${file}: links to an address that is gone or has moved, ${gone}`);
// The rates paragraphs of the tax guide hold three links at most, ours and other sites' together.
for (const [paragraph] of prose('paraguay-foreign-income-tax').split('id="how-are-digital-nomads-taxed-in-paraguay"')[0].matchAll(/<p>[\s\S]*?<\/p>/g)) check((paragraph.match(/<a /g) ?? []).length < 4, `paraguay-foreign-income-tax: four or more links in one paragraph (${text(paragraph).trim().slice(0, 50)})`);

// Batch 4 (24 Dec 2026): the questions Google shows under our main searches, each answered in its first sentence.
{
  // The words straight after a heading, or the answer to a question in the guide's FAQ.
  const under = (slug, question) => {
    const section = prose(slug).split('<h2').find((part) => text(`<h2${part.split('</h2>')[0]}`).trim() === question);
    return text(section?.split('</h2>')[1] ?? '').trim();
  };
  const faq = (slug, question) => {
    const item = [...pages[slug].matchAll(/<details[^>]*>([\s\S]*?)<\/details>/g)].map(([, words]) => words.split('</summary>')).find(([asked]) => text(asked).trim() === question);
    return text(item?.[1] ?? '').trim();
  };
  const capsule = (slug) => text(pages[slug].match(/data-answer-capsule[\s\S]*?<\/p>\s*<p[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '').trim();
  for (const [slug, question, answer, words] of [
    ['paraguay-residency-requirements', 'How hard is it to get residency in Paraguay?', under, /^It is not hard to qualify, but the paperwork has to be right\.[\s\S]*no income test, bank deposit or investment[\s\S]*police certificate expires[\s\S]*apostille[\s\S]*file in person[\s\S]*two years later/],
    ['living-in-paraguay', 'How much money do you need to live in Paraguay?', under, /^One person renting a one-bedroom flat in Asunción needs about US\$920 to US\$1,060 a month/],
    ['living-in-paraguay', 'Can a foreigner buy a house in Paraguay?', under, /^Yes\. Paraguay's investment law, Law 117\/1991[\s\S]*Argentina, Bolivia and Brazil[\s\S]*rural property within 50 km of the border[\s\S]*permanent residence in Paraguay[\s\S]*don't have to buy a home to get residence/],
    ['is-paraguay-tax-residency-legit', 'Is Paraguay a tax haven or on a blacklist?', under, /^No, Paraguay is not on any of the official lists we read on 24 December 2026\.[\s\S]*9 October 2026[\s\S]*27 June 2026[\s\S]*5 September 2025[\s\S]*9 May 2025/],
    ['paraguay-foreign-income-tax', 'Is Paraguay 0 tax?', capsule, /^Paraguay is not a zero-tax country, but it charges 0% personal income tax on income earned outside Paraguay\./],
    ['paraguay-residency-vs-citizenship', 'Does Paraguay allow dual citizenship?', faq, /^Yes, when a treaty between Paraguay and your other country provides for it\.[\s\S]*article 149/],
    ['paraguay-residency-vs-citizenship', 'How powerful is a Paraguay passport?', faq, /^It opens 143 destinations[\s\S]*24 December 2026\. Residence doesn't give you this passport/],
  ]) check(words.test(answer(slug, question)), `${slug}: no direct answer to "${question}"`);
  check(prose('paraguay-foreign-income-tax').includes('/blog/posts/is-paraguay-tax-residency-legit#is-paraguay-a-tax-haven-or-on-a-blacklist') && prose('is-paraguay-tax-residency-legit').includes('id="is-paraguay-a-tax-haven-or-on-a-blacklist"'), 'the tax guide does not lead to the tax haven answer');
}

if (problems.length) { console.error(`check-guide-content: ${problems.length} problems\n  ${problems.join('\n  ')}`); process.exit(1); }
console.log(`check-guide-content: ok, ${slugs.length} guides, ${everyPage.length} files`);
