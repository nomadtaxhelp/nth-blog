// The agency comparison (22 firms), the retitled cost and lawyer-or-agency guides, the scams guide and the company links
// in the footer (24 Dec 2026). Run after a build: node scripts/check-push-p22.mjs
// Works the sums out again, and fails when a fact goes missing, a guaraní figure loses its dollars, or a claim we must not make appears.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] ?? path.resolve(import.meta.dirname, '..'), 'dist/client');
const problems = [];
const check = (ok, message) => { if (!ok) problems.push(message); };
const read = (file) => {
  const full = path.join(root, file);
  check(existsSync(full), `${file}: not built`);
  return existsSync(full) ? readFileSync(full, 'utf8') : '';
};
const text = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;|&#x27;|’/g, "'").replace(/&quot;|“|”/g, '"').replace(/&amp;/g, '&').replace(/\s+([.,)?])/g, '$1').replace(/\s+/g, ' ');
const n = (value) => Math.round(value).toLocaleString('en-US');
const to10 = (value) => Math.round(value / 10) * 10;
const slugs = { agencies: 'paraguay-residency-providers-compared', cost: 'paraguay-tax-residency-cost-2026', lawyer: 'paraguay-residency-diy-vs-agency', scams: 'paraguay-residency-scams-red-flags' };
const html = {}, words = {};
for (const [name, slug] of Object.entries(slugs)) { html[name] = read(`posts/${slug}/index.html`); words[name] = text(html[name]); }
const has = (name, ...parts) => { for (const part of parts) check(words[name].includes(part), `${slugs[name]}: missing "${part}"`); };
const rate = 6243;

// Titles and headings match the searches; the addresses stay the same.
const titles = { agencies: '22 Services and Prices', cost: 'Paraguay Residency Cost 2026', lawyer: 'Do You Need a Lawyer or an Agency for Paraguay Residency?', scams: 'Paraguay Residency Scams and Red Flags' };
for (const [name, title] of Object.entries(titles)) check((html[name].match(/<title>([^<]*)/)?.[1] ?? '').includes(title), `${slugs[name]}: the title lacks "${title}"`);
check(/<h2[^>]*>\s*Which is the best Paraguay residency agency\?/.test(html.agencies), 'comparison: no heading for "best Paraguay residency agency"');

// Comparison: 22 firms in alphabetical order, no first place for ourselves, reviews, price log, the two-firm section.
const sections = [...html.agencies.matchAll(/<h3[^>]*>\s*([^<]+?)\s*</g)].map(([, name]) => name);
const firms = sections.slice(sections.indexOf('Angel Pontiggia'), sections.indexOf('WeParaguay') + 1);
check(firms.length === 22, `comparison: ${firms.length} firm sections, not 22`);
check([...firms].sort((a, b) => a.localeCompare(b, 'en')).join() === firms.join(), 'comparison: the firms are not in alphabetical order');
has('agencies', "There isn't one best agency", 'If you only want the permit and the ID card, a cheaper firm below will do that job', '4.0 from 7 reviews', '4.4 from 51 reviews', '4.6 from 20 reviews', 'On 23 December Gold was PYG 20,000,000', 'We found no Trustpilot page', 'dated copies');
check(!/we are the best|the best agency is Nomad/i.test(words.agencies), 'comparison: ranks us first');
const gold = 18_500_000 / rate, silver = 16_000_000 / rate;
const planB = 2450 + 495, planBRuc = planB + 425;
has('agencies', `Gold PYG 18,500,000, about US$${n(to10(gold))}`, `Silver PYG 16,000,000, about US$${n(to10(silver))}`, `brings it to $${n(planB)}`, `comes to $${n(planBRuc)}, only $${3450 - planBRuc} less than One-Trip`, `about US$${n(Math.round((gold + 750) / 100) * 100)}`, `PYG 1,500,000 cheaper, about US$${n(1_500_000 / rate)}`);

// Settled by the independent check of 24 December 2026.
has('agencies', 'its price is fixed in guaraníes and has not gone up', `Pathways' Silver does, at about US$${n(to10(silver))}`, 'If nothing has been submitted when you cancel, it gives a partial refund', 'If the refusal can be fixed, you can choose a free second application instead');
has('scams', 'a partial refund if nothing has been submitted when you cancel', 'for one adult whose papers need translating', 'You need a US$5,000 bank deposit', 'The foreign ministry checked at least five');
check(!/unfriendly/i.test(words.scams), 'scams guide: judges a named competitor');

// Cost guide: every guaraní figure has its dollars close by, and they are right.
const costProse = words.cost.slice(words.cost.indexOf('How much does Paraguay residency cost'));
const figures = ['2,926,925', '2,991,317', '3,007,415', '3,023,514', '2,787,550', '2,341,540', '1,287,847', '585,385', '468,308', '702,462', '234,154', '117,077', '112,000', '67,000', '25,000', '321,000', '96,589', '8,500'];
for (const figure of figures) {
  const dollars = Number(figure.replaceAll(',', '')) / rate;
  const fits = (shown) => Math.abs(shown - dollars) <= Math.max(0.6, dollars * 0.004);
  const places = [...costProse.matchAll(new RegExp(`(?<![\\d,])${figure}(?!,?\\d)`, 'g'))];
  check(places.length > 0, `cost guide: PYG ${figure} is gone`);
  for (const { index } of places) {
    const after = costProse.slice(index + figure.length, index + figure.length + 190);
    const shown = [...after.matchAll(/(?<![\d,])\d[\d,]*(?:\.\d+)?/g)].map(([value]) => Number(value.replaceAll(',', '')));
    check(shown.some(fits), `cost guide: PYG ${figure} has no dollar figure near "${costProse.slice(index - 30, index + 60)}"`);
  }
}

// Scams guide: the sums, the guarantee in its own words, and what the reports support.
const sum = (list) => list.reduce((a, b) => a + b, 0);
const low = sum([70, 29, 95, 470, 39, 51]), high = sum([300, 29, 165, 470, 39, 51]);
has('scams', `US$${n(low)}`, `US$${n(high)}`, `US$${n(low + 38)}`, `US$${n(high + 38)}`, `$${n(5950 * 1.2)}`, `US$${n(2000 * 0.3)}`);
has('scams', "It's a refund if Paraguay says no, not a promise that it will say yes.", 'Your documents were validated first.', 'You did every step set out in your portal.', 'Paraguay refused in a written decision', 'Send us the written refusal within 60 days of the decision. We pay within 14 days of receiving it, to the card or account you paid from.', 'We decide within 14 days, on the written refusal and the record of your steps in the portal, and explain our reasons in writing.', 'within 30 days of us asking you in writing', 'within 12 months of your first payment', 'unless the appointment was missed because of us', 'on or after 8 December 2026', 'He denied fraud', 'suspected of');
check(!/unclear, we refund/i.test(html.scams), 'scams guide: a guarantee line taken out on 26 December 2026');
check(html.scams.includes('href="/guarantee"'), 'scams guide: no link to the guarantee page');
check((html.scams.match(/<table/g) ?? []).length >= 6, 'scams guide: fewer than six tables');

const banned = [/paraguay-residency-client-timelines/, /taxfreeparaguay/i, /24\/7/, /120 days a year/i, /US\$7 masterclass/];
for (const [name, slug] of Object.entries(slugs)) {
  const main = html[name].match(/<article[\s\S]*<\/article>/)?.[0] ?? html[name];
  check(!/[—–]/.test(text(main)), `${slug}: a long dash`);
  for (const bad of banned) check(!bad.test(main), `${slug}: ${bad}`);
  const description = html[name].match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
  check(description.length > 100 && description.length < 162, `${slug}: description of ${description.length} characters`);
  for (const [, target] of html[name].matchAll(/href="\/blog\/posts\/([a-z0-9-]+)/g)) check(existsSync(path.join(root, 'posts', target, 'index.html')), `${slug}: dead link to ${target}`);
}
check(!words.scams.includes('$67'), 'scams guide: offers the $67 call');
// Every time we give for our own work says "normally".
has('agencies', 'Residence: Normally 2 to 4 months', 'Our answer: Normally 2 to 4 months for the permit', 'Our answer: Normally 4 to 7 days');
has('lawyer', 'We normally plan 4 to 7 days');

// Footer: the company pages, once each, on a guide and on the front page.
const company = ['/pricing', '/guarantee', '/is-nomad-tax-help-legit', '/felix-yanez-bowker', '/questions', '/paraguay-residency-masterclass', '/reviews'];
for (const page of ['index.html', `posts/${slugs.cost}/index.html`]) {
  const footer = read(page).match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? '';
  for (const href of company) check(footer.split(`href="${href}"`).length === 2, `${page}: the footer does not link ${href} once`);
}

if (problems.length) { console.error(`check-push-p22: ${problems.length} problems\n  ${problems.join('\n  ')}`); process.exit(1); }
console.log(`check-push-p22: ok, ${firms.length} agencies, ${Object.keys(slugs).length} guides and the footer`);
