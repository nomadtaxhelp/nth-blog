// Three tax rules put right on 27 Dec 2026: a German employer and work done abroad, the UK 90-day tie, and coming back after German exit tax.
// Run after a build: node scripts/check-tax-lines-20261227.mjs. Fails when a page loses the right rule or an old wording is back in any guide.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const problems = [];
const check = (ok, message) => { if (!ok) problems.push(message); };
const clean = (html) => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#39;|&#x27;|’/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').replace(/ ([.,;:)])/g, '$1');
const built = (slug) => readFileSync(path.join(root, `dist/client/posts/${slug}/index.html`), 'utf8');

const says = {
  'paraguay-tax-residency-remote-employee': ['never work a day in Germany, your salary is normally free of German income tax', 'You are paid from German public funds', 'hands his employer the agreed research report', 'only an estimated part of his pay was taxable', 'and it must answer', 'taxes your salary only for the work you do there', 'This is the open case', 'developers, designers and marketers need the payroll tax office', 'no minimum number of days, so one working day there is enough'],
  'uk-to-paraguay-tax-residency': ['has this one in the first tax year away', 'only if they spent more than 90 days in the UK in the tax year they left'],
  'moving-from-germany-to-paraguay': ["You don't have to have planned the return", 'but only if you still intend to come back', 'even if you never planned to return', 'your salary is normally not taxed there and no wage tax is held back', "developers, designers and marketers should get the payroll tax office's written answer"],
  'digital-nomad-taxes': ['until payroll has it on paper that it may stop', 'whether code, designs, copy or campaign plans count is open'],
  'uk-statutory-residence-test': ['after more than 90 UK days in that tax year'],
};
for (const [slug, lines] of Object.entries(says)) { const page = clean(built(slug)); for (const line of lines) check(page.includes(line), `${slug}: does not say "${line}"`); }

// Both anchors for the German section: the main site and older links use the first one.
for (const id of ['why-is-a-german-employer-different', 'what-happens-with-a-german-employer']) check(built('paraguay-tax-residency-remote-employee').split(`id="${id}"`).length === 2, `the anchor ${id} is missing or there twice`);

const old = [/German employer may have to (carry|go) on/i, /employer may have to go on deducting wage tax/i, /taxed in full with a German/i, /this one for the first two years away/i, /if you only leave temporarily/i, /work you do abroad can still be taxed when the result is used in Germany/i, /employer usually goes on deducting tax there/i];
const posts = path.join(root, 'src/content/posts');
for (const file of readdirSync(posts)) { const text = readFileSync(path.join(posts, file), 'utf8'); for (const line of old) check(!line.test(text), `${file}: old wording is back: ${line}`); }

// German income tax for 2026 on the part of a €60,000 salary that counts, after €1,230 for work expenses (section 32a of the Income Tax Act).
const tax = (income) => { if (income <= 12348) return 0; if (income <= 17799) { const y = (income - 12348) / 10000; return Math.floor((914.51 * y + 1400) * y); } const z = (income - 17799) / 10000; return Math.floor((173.1 * z + 2397) * z + 1034.87); };
const employee = clean(built('paraguay-tax-residency-remote-employee'));
// The short answer in the page data has to name the open case too.
check([...built('paraguay-tax-residency-remote-employee').matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/g)].some(([, json]) => json.includes('developers, designers and marketers should get')), 'the FAQ in the page data does not send developers, designers and marketers to the tax office');
for (const pay of [30000, 60000]) check(employee.includes(`About €${(Math.round(tax(pay - 1230) / 10) * 10).toLocaleString('en-US')}`), `the German sum for €${pay} is not on the page`);
check(tax(12000 - 1230) === 0, 'a fifth of the pay is taxed after all');

if (problems.length) { console.error(`check-tax-lines-20261227: ${problems.length} problem(s)\n- ${problems.join('\n- ')}`); process.exit(1); }
console.log('check-tax-lines-20261227: ok');
