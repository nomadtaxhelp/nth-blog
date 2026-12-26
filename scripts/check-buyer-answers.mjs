// Ten answers buyers asked for and our guides lacked or had wrong (24 Dec 2026). Run after a build: node scripts/check-buyer-answers.mjs
// Fails when a guide loses its answer, when the structured data lacks the question, or when a corrected line comes back.
import { readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../dist/client/posts');
// guide: [words the page must say, questions the structured data must hold, wrong lines that must stay gone]
const guides = {
  'paraguay-tax-residency-guide': [['183 days there in any 12 months', '180 days or more there in a calendar year', 'about a year from the day you file'], ['What if I live in Bali or another country most of the year?'], ['allow about a year from your first trip']],
  'is-paraguay-tax-residency-legit': [['that country can tax you as its own resident', "request from another country's tax office about a named person"], [], []],
  'paraguay-company-vs-foreign-company': [['22% when it pays profit out', 'profits that arise in Hong Kong'], ['Can I keep my UK, Estonian or Hong Kong company when I move to Paraguay?'], ["pays its own country's tax first", 'that company goes on paying tax and filing accounts']],
  'paraguay-residency-us-llc': [['follows where you do the work, not which company you use', 'a US address where you can get mail that is not a PO box'], ['Do you need a US LLC to pay 0% in Paraguay on income from abroad?', 'Can a US LLC owned by a Paraguay resident use Stripe?'], []],
  'paraguay-residency-banking': [['N26'], ['Can I open an N26 account as a Paraguay resident?'], []],
  'paraguay-residency-requirements': [["copies of your ID and your witnesses' ID"], [], ['some report being asked for a lease']],
};
const failures = [];
for (const [slug, [says, asks, gone]] of Object.entries(guides)) {
  const html = readFileSync(path.join(root, slug, 'index.html'), 'utf8');
  const page = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, '').replace(/&#39;|&#x27;|’/g, "'").replace(/\s+/g, ' ');
  const marked = [...html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/g)].map(([, json]) => JSON.parse(json))
    .flatMap((block) => block['@graph'] ?? [block]).filter((node) => node['@type'] === 'FAQPage').flatMap((node) => node.mainEntity.map(({ name }) => name));
  for (const words of says) if (!page.includes(words)) failures.push(`${slug}: no longer says "${words}"`);
  for (const question of asks) if (!marked.includes(question)) failures.push(`${slug}: the structured data lacks "${question}"`);
  for (const words of gone) if (page.includes(words)) failures.push(`${slug}: the wrong line is back: "${words}"`);
}
if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
console.log(`check-buyer-answers: ok, ${Object.keys(guides).length} guides`);
