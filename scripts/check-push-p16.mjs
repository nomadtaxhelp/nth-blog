// Three guides for founders already looking at Paraguay (24 Dec 2026, package 16). Run after a build: node scripts/check-push-p16.mjs
// Fails when a guide is missing, loses its short answer, table, two offers or sources, or when a worked sum no longer adds up.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../dist/client');
const problems = [];
const check = (ok, message) => { if (!ok) problems.push(message); };
const text = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;|’/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const money = (value) => Math.round(value).toLocaleString('en-US');

const guides = {
  'paraguay-tax-residency-estonian-company': [/22\/78/, /wherever you live or work/, /no exemption/, /approved annual report/, /as long as the company sells services or software and you don't run it from there/, /The OÜ sells services or software/, /Buenos Aires and São Paulo/],
  'paraguay-residency-ecommerce-sellers': [/Buying and selling goods/i, /binding consultation 540/, /a Paraguayan company bought goods/, /not been automatically exempt since 2020/, /don't count on 0% until you have an answer in writing/, /from 1 January 2027/, /1% of gross profit/, /isn't on the US treaty list/, /We found no published ruling/],
  'paraguay-residency-agency-saas-founders': [/publicidad/, /half-time test won't save you/, /effective 4\.5%/, /five years or less[\s\S]*four of the seven/, /adds 10% VAT to the invoice/, /depends more on the capital/, /No ruling we found says which reading wins/],
};
const words = {};
for (const [slug, facts] of Object.entries(guides)) {
  const file = path.join(root, `posts/${slug}/index.html`);
  words[slug] = '';
  if (!existsSync(file)) { problems.push(`${slug}: not built`); continue; }
  const html = readFileSync(file, 'utf8');
  const prose = html.slice(html.indexOf('class="prose"')).split('<section class="mt-12"')[0];
  words[slug] = text(prose);
  for (const fact of facts) check(fact.test(words[slug]), `${slug}: missing ${fact}`);
  check(html.includes('data-answer-capsule'), `${slug}: no short answer`);
  const table = prose.indexOf('<table');
  check(table > 0 && text(prose.slice(0, table)).split(' ').length < 220, `${slug}: the first table is not near the top`);
  check(/\$5,950/.test(words[slug]) && /\$7 masterclass/.test(words[slug]), `${slug}: does not end with the two offers`);
  check(/outside Paraguay/.test(words[slug]), `${slug}: 0% without "outside Paraguay"`);
  check(!/\$67\b|24\/7|120 days|\bvisa\b/i.test(words[slug]), `${slug}: a word we do not use`);
  check(!words[slug].includes('\u2014'), `${slug}: a long dash`);
}

// The sums, worked out again from the rates.
const has = (slug, sum, sign = '') => check(words[slug].includes(sign + money(sum)), `${slug}: ${sign}${money(sum)} is not on the page`);
const tax = 40000 * 22 / 78;
const fee = 40000 / 0.78;
for (const sum of [tax, 60000 - tax, fee, fee * 1.33, 100000 - fee * 1.33, fee * 1.33 - 40000, 200000 * 0.22]) has('paraguay-tax-residency-estonian-company', sum, '€');
for (const [sales, profit] of [[300000, 30000], [300000, 60000], [200000, 100000]]) {
  const row = `$${money(sales)} $${money(profit)} $${money(sales * 0.3)} $${money(Math.min(profit, sales * 0.3) * 0.1)}`;
  check(words['paraguay-residency-ecommerce-sellers'].includes(row), `seller guide: no row "${row}"`);
}
const taxable = 250000 - 250000 * 0.01;
for (const sum of [taxable, taxable * 0.1]) has('paraguay-residency-ecommerce-sellers', sum, '$');
const ukTax = 100000 * 0.25 - (250000 - 100000) * 3 / 200;
const wage = 3044000;
const extra = Math.round(wage / 12);
for (const sum of [90000 * 0.92, 97000 * 0.92, 91000 * 0.92, 78000, 100000 - ukTax, 79000 * 0.7, wage * 0.165, extra, wage * 1.165 + extra]) has('paraguay-residency-agency-saas-founders', sum);

// Links inside a page lead to a heading that is there.
for (const slug of Object.keys(guides)) {
  const file = path.join(root, `posts/${slug}/index.html`);
  if (!existsSync(file)) continue;
  const html = readFileSync(file, 'utf8');
  for (const [, id] of html.slice(html.indexOf('class="prose"')).matchAll(/<a[^>]*href="#([^"]+)"/g)) check(html.includes(`id="${decodeURIComponent(id)}"`), `${slug}: no heading #${id}`);
}

if (problems.length) { console.error(`check-push-p16: ${problems.length} problems\n  ${problems.join('\n  ')}`); process.exit(1); }
console.log('check-push-p16: ok, 3 guides and their sums');
