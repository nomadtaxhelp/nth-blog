// Residency without an investment or a deposit, and residency by buying property (24 Dec 2026, package 3).
// Run after a build: node scripts/check-push-p03.mjs (exits 1 and lists what is missing or wrong).
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../dist/client');
const problems = [];
const check = (ok, message) => { if (!ok) problems.push(message); };
const page = (slug) => { const file = path.join(root, 'posts', slug, 'index.html'); return existsSync(file) ? readFileSync(file, 'utf8') : ''; };
const text = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;|’/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const prose = (html) => html.slice(html.indexOf('class="prose"')).split('<section class="mt-12"')[0];
const under = (html, question) => text(prose(html).split('<h2').find((part) => text(`<h2${part.split('</h2>')[0]}`).trim() === question)?.split('</h2>')[1] ?? '').trim();
const questions = (html) => [...html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/g)].map(([, json]) => JSON.parse(json))
  .flatMap((block) => block['@graph'] ?? [block]).filter((node) => node['@type'] === 'FAQPage').flatMap((node) => node.mainEntity.map(({ name }) => name));

const free = page('paraguay-residency-without-investment');
const invest = page('paraguay-residency-by-investment');
check(free, 'there is no guide to residency without an investment');

// The three wordings people type, each answered at once.
check(/data-answer-capsule[\s\S]*?<\/p>\s*<p[^>]*>\s*Yes, you can get Paraguay residency without an investment and without a bank deposit\./.test(free), 'the short answer does not open with a yes to both');
check(/^No\. The deposit was real/.test(under(free, 'Is the US$5,000 bank deposit still required?')), 'no direct answer about the US$5,000 deposit');
for (const question of ['Can I get Paraguay residency without investment?', 'Is the US$5,000 bank deposit still required for Paraguay residency?', 'Can I use my savings to get permanent residency in Paraguay?']) check(questions(free).includes(question), `the page data lacks "${question}"`);
const words = text(free);
for (const part of [/PYG 34,331,150/, /17 October 2022/, /10 March 2023/, /6 July 2026/, /PYG 2,926,925/, /US\$850 to US\$1,400/, /none of its twelve categories is for money in the bank/, /one visit a year is enough/, /Who should not take this route\?/, /PYG 6,339,158, about US\$1,015/, /embassy in Berlin/, /Someone who lives on savings or investments abroad/, /Migraciones can cancel temporary residence after more than one year in a row/, /the rule asks for a registration "within the last two years"|the rule asks for a registration “within the last two years”/, /with a condition about when it was registered/, /Article 18 does tell officials/, /don't plan on a second/, /Beyond six months no procedure is published/, /You can't do this on the trip when you file/, /Banco Nacional de Fomento/]) check(part.test(words), `without investment: missing ${part}`);

// The fees of both stages add up to the total on the page.
{
  const [, total] = words.match(/PYG ([\d,]+), about US\$1,015/) ?? [, '0'];
  check(Number(total.replaceAll(',', '')) === 2 * (2926925 + 234154 + 8500), `without investment: the fees do not add up to PYG ${total}`);
}

// A residence card is not tax residence, so the rates never hang on "once you are resident".
check(!/once you are resident:|while you are not resident yet/.test(text(invest)), 'by investment: a tax rate tied to the residence card');
check(prose(invest).includes('ley-n-1307-arancel-del-notario-publico'), 'by investment: the notary scale has no source');

// Property: what counts, what does not, and the way between the two guides.
check(/^Yes, if you put at least US\$200,000 into property that is meant to make money\. Buying a home for yourself doesn't do it/.test(under(invest, 'Can you get residency by buying property?')), 'investor guide: no direct answer about buying property');
for (const part of [/US\$63,000/, /US\$480 a year/, /Can you add up several smaller flats\?/, /The certificate is issued to one person/, /if you are tax resident in Paraguay: 8%/, /15% of 30% of the price, whatever you gained\s+US\$9,450/, /The residence card doesn't decide which rate you pay/, /0\.75% of the price for a deed above PYG 200 million/, /Do you report every year\?/, /\+595 21 616 3616/]) check(part.test(text(invest)), `by investment: missing ${part}`);
check(prose(free).includes('/blog/posts/paraguay-residency-by-investment#can-you-get-residency-by-buying-property') && invest.includes('id="can-you-get-residency-by-buying-property"'), 'the new guide does not lead to the property answer');
check(prose(invest).includes('/blog/posts/paraguay-residency-without-investment'), 'the investor guide does not lead to the new guide');

for (const [name, html] of [['without investment', free], ['by investment', invest]]) {
  const body = text(prose(html));
  check(!/—|24\/7|US\$5,950|US\$7\b|\$67/.test(body), `${name}: a dash or a price we do not write that way`);
  for (const [sentence] of body.matchAll(/[^.]*\b0%[^.]*/g)) check(/outside Paraguay/.test(sentence), `${name}: 0% without "outside Paraguay" (${sentence.trim().slice(0, 60)})`);
  for (const [paragraph] of prose(html).matchAll(/<p>[\s\S]*?<\/p>/g)) check((paragraph.match(/<a /g) ?? []).length < 4, `${name}: four links in one paragraph (${text(paragraph).trim().slice(0, 50)})`);
}

if (problems.length) { console.error(`check-push-p03: ${problems.length} problems\n  ${problems.join('\n  ')}`); process.exit(1); }
console.log('check-push-p03: ok');
