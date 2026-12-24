// The guides for people leaving the UK, Canada and Australia (24 Dec 2026). Run after a build: node scripts/check-push-p06.mjs
// Fails when a guide no longer answers its reader's question, when a worked example stops adding up, when a question is
// missing from the structured data, or when a link inside the blog points at a page or heading that does not exist.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const failures = [];
const page = (slug) => {
  const file = path.join(root, `dist/client/posts/${slug}/index.html`);
  return existsSync(file) ? readFileSync(file, 'utf8') : '';
};
const plain = (html) => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;|&#x27;|’/g, "'").replace(/&quot;|[“”]/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const visa = ['you need none to apply for residence', 'Resolution DNM 704/2023', '₲234,154 (about $38)'];
const staleVisa = ['official pages disagree', 'wait for a visa', 'visa question', 'our team confirms'];

const guides = {
  'uk-to-paraguay-tax-residency': {
    words: ['you can be an employee, a freelancer or a company owner', 'What changes if you are an employee?', 'What changes if you are a freelancer or sole trader?', 'What changes if you own a UK limited company?', 'first 52 weeks', 'form P85', 'code NT', 'Class 4', 'one particular country', 'More than five years', 'automatically non-resident?', 'automatically resident?', 'An average of 35 hours a week abroad', 'count your ties', 'There are five ties', 'How are the days counted?', 'You start full-time work abroad', 'Your partner is in Case 1', 'It is 6 April, the start of your first non-resident tax year', 'incidental to the job you do abroad', "don't usually pay UK tax on it", 'What if you sell the company, shares or crypto?', 'last 9 months you owned it', ...visa],
    never: ['even if you flew in for one meeting', 'closed on that date', 'UK rent and UK pensions'],
    questions: ['Can I move to Paraguay from the UK?', 'How many days can I spend in the UK after I move to Paraguay?', 'Can I move to Paraguay and keep my UK job?', 'Do UK freelancers need a limited company to move to Paraguay?', 'Does my UK company move with me?'],
  },
  'paraguay-residency-for-canadians': {
    words: ["What is Canada's departure tax?", 'C$16,500', 'T1161', 'T1243', 'T1244', '30 April', 'Real estate in Canada', '60 months or less', 'Which office apostilles documents from your province?', '183 days or more in a calendar year', 'Paragraphs 1.17 and 1.21', ...visa],
    questions: ["What is Canada's departure tax?", 'Does Paraguay residency make me a non-resident of Canada?', 'What happens to my Canadian corporation if I move to Paraguay?'],
  },
  'moving-from-australia-to-paraguay': {
    words: ['permanent place of abode', 'you will remain a resident of Australia', 'Keep changing country, with an Australian domicile', 'main residence exemption', 'Within 7 days', 'Is there a tax treaty between Australia and Paraguay?', '1 July 2027', 'would not open for us', 'A$105', 'What if you are employed, freelance or own a Pty Ltd?', 'clearance certificate', 'up to 6 years while it is let', ...visa],
    questions: ['Does Paraguay residency stop me paying tax in Australia?', 'Can I leave the Australian tax system by travelling full time?', 'Is there a tax treaty between Australia and Paraguay?', 'Do Australians need a visa for Paraguay?'],
  },
};

for (const [slug, { words, questions, never = [] }] of Object.entries(guides)) {
  const html = page(slug);
  if (!html) { failures.push(`${slug}: not built`); continue; }
  const text = plain(html);
  for (const word of words) if (!text.includes(word)) failures.push(`${slug}: lost "${word}"`);
  for (const word of [...never, ...staleVisa]) if (text.includes(word)) failures.push(`${slug}: says "${word}" again`);
  const asked = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .flatMap(([, json]) => { const data = JSON.parse(json); return Array.isArray(data) ? data : data['@graph'] ?? [data]; })
    .filter((item) => item['@type'] === 'FAQPage').flatMap((item) => item.mainEntity.map((q) => q.name));
  for (const question of questions) if (!asked.includes(question)) failures.push(`${slug}: the structured data does not ask "${question}"`);

  const source = readFileSync(path.join(root, `src/content/posts/${slug}.mdx`), 'utf8');
  if (source.includes('\u2014')) failures.push(`${slug}: em dash`);
  if (/\$67\b|\]\(\/call/.test(source)) failures.push(`${slug}: offers the paid call`);
  if (!/0% personal income tax on income (you earn|earned) outside Paraguay/.test(source)) failures.push(`${slug}: the 0% no longer says it is for income from outside Paraguay`);
  for (const [, target, anchor] of source.matchAll(/\]\(\/blog\/posts\/([a-z0-9-]+)(?:#([a-z0-9-]+))?\)/g)) {
    const linked = page(target);
    if (!linked) failures.push(`${slug}: links to ${target}, which is not built`);
    else if (anchor && !linked.includes(`id="${anchor}"`)) failures.push(`${slug}: ${target} has no heading #${anchor}`);
  }
  for (const [, anchor] of source.matchAll(/\]\(#([a-z0-9-]+)\)/g)) if (!html.includes(`id="${anchor}"`)) failures.push(`${slug}: no heading #${anchor}`);
}

// The sums, worked out again from the rates the guides print.
const bands = (income, table) => table.reduce((tax, [from, to, rate]) => tax + Math.max(0, Math.min(income, to) - from) * rate, 0);
const money = (n) => Math.round(n).toLocaleString('en-US');
const uk = [[12570, 50270, 0.2], [50270, 125140, 0.4]];
const au = [[18200, 45000, 0.15], [45000, 135000, 0.3], [135000, 190000, 0.37]];
const ca = [[0, 58523, 0.14], [58523, 117045, 0.205]];
const ukTax = bands(60000, uk);
const class4 = bands(60000, [[12570, 50270, 0.06], [50270, Infinity, 0.02]]);
const sums = {
  'uk-to-paraguay-tax-residency': [`£${money(ukTax)}`, `£${money(bands(60000, [[12570, 50270, 0.08], [50270, Infinity, 0.02]]))}`, `£${money(class4)}`, `£${money(ukTax + class4)}`, `£${money((200000 - 3000) * 0.24)}`, `£${money((200000 - 3000) * 0.18)}`],
  'paraguay-residency-for-canadians': [`C$${money(bands(80000, ca) - bands(50000, ca))}`, `₲${money(2926925 + 234154)}`, `₲${money(2926925 + 2 * 234154)}`],
  'moving-from-australia-to-paraguay': [`A$${money(bands(150000, au) + 150000 * 0.02)}`, `A$${money(bands(110000, au) - bands(90000, au) + 20000 * 0.02)}`, `A$${money(13464 + (4736 / 12) * 9)}`, `A$${money((100000 - 69528) * 0.15)}`, `A$${money(57 + 70 + 2 * 105)}`],
};
for (const [slug, amounts] of Object.entries(sums)) {
  const text = plain(page(slug));
  for (const amount of amounts) if (!text.includes(amount)) failures.push(`${slug}: the worked example no longer shows ${amount}`);
}

if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
console.log('UK, Canada and Australia guides: answers, questions, links and sums hold');
