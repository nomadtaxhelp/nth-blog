// The blog FAQ (23 Dec 2026): every answer says yes, no, a number or the thing itself first, links to the page that
// explains more, and the structured data and /ai/faq.json hold exactly the text a reader sees. AI tools read this page most.
// Run after a build: node scripts/check-faq.mjs [a saved copy of the page] (exits 1 and lists the answers that fail).
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const dist = path.resolve(import.meta.dirname, '../dist/client');
const page = process.argv[2] ?? [path.join(dist, 'faq/index.html'), path.join(dist, 'faq.html')].find(existsSync);
const html = readFileSync(page, 'utf8');
const problems = [];
const check = (ok, message) => { if (!ok) problems.push(message); };
const text = (part) => part.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<\/p>/g, ' ').replace(/<[^>]+>/g, '')
  .replace(/&#39;|&#x27;/g, "'").replace(/&quot;|&#34;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

const shown = [...html.matchAll(/<details[^>]*>([\s\S]*?)<\/details>/g)].map(([, item]) => {
  const [question, answer] = item.split('</summary>');
  return { q: text(question), a: text(answer), links: [...answer.matchAll(/href="([^"]+)"/g)].map(([, href]) => href) };
});
const blocks = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)].map(([, json]) => JSON.parse(json));
const entities = blocks.flatMap((block) => block['@graph'] ?? [block]).flatMap((node) => [node, node.mainEntity ?? []].flat());
const marked = entities.filter((node) => node['@type'] === 'Question').map((node) => ({ q: node.name, a: node.acceptedAnswer.text }));

check(shown.length >= 55, `only ${shown.length} questions on the page`);
check(JSON.stringify(marked) === JSON.stringify(shown.map(({ q, a }) => ({ q, a }))), 'the structured data is not the text on the page');
if (!process.argv[2]) {
  const json = JSON.parse(readFileSync(path.join(dist, 'ai/faq.json'), 'utf8'));
  check(JSON.stringify(json.mainEntity.map((x) => ({ q: x.name, a: x.acceptedAnswer.text }))) === JSON.stringify(marked), '/ai/faq.json is not the text on the page');
}
check(new Set(shown.map(({ q }) => q)).size === shown.length, 'a question is on the page twice');

const evasive = /^(It|That|This) depends|^(Compare|Review|Establish|Apply|Confirm|Check|Identify|Bring|Do not|Start with|Before)\b|are different questions|appropriate professional|for your circumstances|depends on your circumstances|cannot be ruled out|confirm (your|the) (route|renewal)/i;
for (const { q, a, links } of shown) {
  check(!evasive.test(a), `avoids the question: ${q}`);
  check(links.some((href) => href.startsWith('/')), `no link to a page of ours: ${q}`);
  check(!/—|\$67|taxfreeparaguay|don['’]t file your taxes/i.test(a), `wording rule broken: ${q}`);
  if (a.includes('80 million')) check(/10% VAT/.test(a), `PYG 80 million line without the VAT: ${q}`);
  if (/Paraguay[^.]*\b0%|\b0%[^.]*Paraguay/.test(a)) check(/outside (Paraguay|the tax)/.test(a), `0% without "outside Paraguay": ${q}`);
  for (const href of links) {
    const slug = href.match(/^\/blog\/posts\/([^#?]+)(?:#(.+))?$/);
    if (!slug || process.argv[2]) continue;
    const file = [path.join(dist, `posts/${slug[1]}/index.html`), path.join(dist, `posts/${slug[1]}.html`)].find(existsSync);
    check(file && (!slug[2] || readFileSync(file, 'utf8').includes(`id="${slug[2]}"`)), `dead link ${href}: ${q}`);
  }
}
if (problems.length) { console.error(`check-faq: ${problems.length} problems\n  ${problems.join('\n  ')}`); process.exit(1); }
console.log(`check-faq: ok, ${shown.length} answers`);
