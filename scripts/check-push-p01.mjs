// Two guides: Paraguay residency while living in Bali or Thailand, and for a remote employee (24 Dec 2026). Run after a build: node scripts/check-push-p01.mjs
// Fails when a page is missing, loses a rule or a worked figure, lacks a question in its structured data, or carries a line we never publish.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../dist/client/posts');
// guide: [words the page must say, official pages it must link to, questions the structured data must hold]
const guides = {
  'paraguay-residency-living-in-bali-or-thailand': [
    ['Paraguay will charge 0% on the income you earn from work outside Paraguay', 'part of a day counts as a whole day', 'you were there for 190 days', 'stay permit (VITAS or ITAS) valid for more than 183 days', 'Rp258,946,000, about $14,075', '179 or fewer', 'Can you work from Bali on a tourist visa instead?', 'The visas decide whether this works', 'Two things could add to it', 'About $4,860', '28 February 2027', 'Who should not do this?'],
    ['pajak.go.id', 'imigrasi.go.id', 'rd.go.th', 'dnit.gov.py', 'taxsummaries.pwc.com/indonesia', 'taxsummaries.pwc.com/thailand'],
    ['Can I live in Bali and be a tax resident of Paraguay?', 'Is the Thai limit 180 or 183 days?', 'Can I work remotely from Bali on a tourist visa?'],
  ],
  'paraguay-tax-residency-remote-employee': [
    ['Paraguay charges 0% on the salary for work you do outside Paraguay', 'form P85', 'verwertet', 'A German employer can stop as well if you never work a day in Germany', 'About €13,760', 'All of the pay', 'the full €60,000', 'Directors of Dutch companies', 'Are you allowed to work in the countries you visit?', 'Order the police certificate and its apostille now and not earlier', '£45,357', '£56,789', 'first 52 weeks', 'loonheffingen', 'What should you send to HR?', 'Who should not do this?'],
    ['gov.uk/guidance/paying-employees-working-abroad', 'gesetze-im-internet.de/estg/__49.html', 'belastingdienst.nl', 'handboek-loonheffingen', 'bacn.gov.py'],
    ['Can I keep my job and become a tax resident of Paraguay?', 'Can an employer of record in Paraguay employ me?', 'Can I visit my Dutch office if I live in Paraguay?'],
  ],
};
const never = [/—/, /\$67\b/, /24\/7/, /\b120 days\b/, /taxfreeparaguay/i, /US\$7\b/, /guaranteed approval/i, /we (arrange|get|handle) (your )?visas?/i];
const failures = [];
for (const [slug, [says, links, asks]] of Object.entries(guides)) {
  const file = path.join(root, slug, 'index.html');
  if (!existsSync(file)) { failures.push(`${slug}: the page was not built`); continue; }
  const html = readFileSync(file, 'utf8');
  const article = html.match(/<article[\s\S]*?<\/article>/)?.[0] ?? html;
  const text = (part) => part.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, '').replace(/&#39;|&#x27;|’/g, "'").replace(/\s+/g, ' ');
  const page = text(html);
  const marked = [...html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/g)].map(([, json]) => JSON.parse(json))
    .flatMap((block) => block['@graph'] ?? [block]).filter((node) => node['@type'] === 'FAQPage').flatMap((node) => node.mainEntity.map(({ name }) => name));
  for (const words of says) if (!page.includes(words)) failures.push(`${slug}: does not say "${words}"`);
  for (const link of links) if (!new RegExp(`href="https://[^"]*${link.replace(/[.\/]/g, '\\$&')}`).test(html)) failures.push(`${slug}: no link to ${link}`);
  for (const question of asks) if (!marked.includes(question)) failures.push(`${slug}: the structured data lacks "${question}"`);
  for (const line of never) if (line.test(text(article))) failures.push(`${slug}: carries a line we never publish: ${line}`);
  for (const offer of ['$5,950', '$7 masterclass']) if (!page.includes(offer)) failures.push(`${slug}: the ${offer} offer is missing`);
}
if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
console.log(`check-push-p01: ok, ${Object.keys(guides).length} guides`);
