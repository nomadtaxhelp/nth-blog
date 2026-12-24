// 24 Dec 2026, round 2, run after a build: the agency comparison has 22 firms, says what each has been paid by the time
// Paraguay decides, and compares WeParaguay with Paraguay Pathways and with Nomad Elite. Fails on the build before it.
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../dist/client');
const problems = [];
const check = (ok, message) => { if (!ok) problems.push(message); };
const text = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;|’/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const html = readFileSync(path.join(root, 'posts/paraguay-residency-providers-compared/index.html'), 'utf8');
const section = (id) => { const from = html.indexOf(`id="${id}"`); return from < 0 ? '' : html.slice(from, html.indexOf('<h2', from)); };

// Both pair sections, with their figures and the way to our own comparisons.
for (const [id, figures, links] of [
  ['weparaguay-or-paraguay-pathways-which-one-fits-you', ['$2,850', 'PYG 18,500,000', '4.6 from 20', '5.0 from 26', 'Nothing upfront'], ['weparaguay', 'paraguay-pathways']],
  ['weparaguay-or-nomad-elite-which-one-fits-you', ['$2,850', '$3,450', '4.6 from 20', '4.4 from 51', '96% give five stars and 4% give one'], ['weparaguay', 'nomad-elite']],
]) {
  const part = section(id), words = text(part);
  check(part, `no section #${id}`);
  for (const figure of figures) check(words.includes(figure), `#${id}: ${figure} is missing`);
  for (const link of links) check(part.includes(`/compare/nomad-tax-help-vs-${link}"`), `#${id}: no link to our comparison with ${link}`);
}

// Every named row of the refusal table says what has been paid by the time Paraguay decides.
const refusals = section('what-happens-if-paraguay-refuses-you');
const rows = [...refusals.matchAll(/<tr[\s\S]*?<\/tr>/g)].slice(1).map(([row]) => text(row).trim());
check(rows.length === 17, `refusal table: ${rows.length} rows, not 17`);
for (const row of rows) check(/Paid by then:/.test(row) || row.startsWith('The others'), `refusal table: no payment line in "${row.slice(0, 40)}"`);
check(/Paraguay Sovereign 100% of its service fee back if the refusal is its own error/.test(rows.join(' ')), "refusal table: Paraguay Sovereign's refund is missing");
// Where a firm's own pages disagree, both answers stand (review of 24 Dec 2026).
const row = (firm) => rows.find((words) => words.startsWith(`${firm} `)) ?? '';
for (const [firm, ...parts] of [
  ['Paraguay Resident', 'once the residency is granted', 'the day you file'],
  ['Paraguay Sovereign', 'before your trip', 'after you arrive in Paraguay'],
  ['Project Paraguay', 'does not cover decisions by the Paraguayan government'],
  ['Paraguay Pathways', "doesn't say on which day you pay"],
  ['Sweet Home Paraguay', 'generally not possible', 'Most services are paid in advance'],
]) for (const part of parts) check(row(firm).includes(part), `refusal table: ${firm} does not say "${part}"`);
const words = text(html);
check(/Paraguay Residents Trips:.*?Bank accounts: Offered as a service ?, no price published/.test(words), 'Paraguay Residents: its bank account service is missing');
check(/Paraguay Resident No page found 5\.0, without a count/.test(words), "Paraguay Resident: its Google score is missing");
for (const wrong of [/half once (it|the residency) is granted/i, /cheap quote/i, /It started from US companies/, /pay once you are (there|in Asunción)/]) check(!wrong.test(words), `the article still says ${wrong}`);
// No payment split of our own.
check(/Nomad Tax Help .*?Paid by then: What your written proposal says\./.test(rows.join(' ')), 'refusal table: our own payment line changed');

// The two new firms and the three new pages of the main site.
for (const firm of ['Better Call Axel', 'Paraguay Resident']) check(new RegExp(`<h3[^>]*>${firm}</h3>`).test(html), `no section for ${firm}`);
for (const page of ['/compare"', '/compare/nomad-tax-help-vs-paraguay-residents"', '/compare/nomad-tax-help-vs-paraguay-simply"']) check(html.includes(page), `no link to ${page.slice(0, -1)}`);

// The old count is gone everywhere.
for (const file of readdirSync(root, { recursive: true }).filter((name) => /\.(html|md|txt)$/.test(name))) {
  const found = text(readFileSync(path.join(root, file), 'utf8')).match(/\b(20|twenty) (Paraguay residency )?(agencies|providers|services and prices)|nineteen other companies/i);
  check(!found, `${file}: the old count, "${found?.[0]}"`);
}

if (problems.length) { console.error(`check-round2-compare: ${problems.length} problems\n  ${problems.join('\n  ')}`); process.exit(1); }
console.log('check-round2-compare: ok');
