// The three guides that compare Paraguay with Costa Rica, Thailand and Malaysia (24 Dec 2026, package 13).
// Run after a build: node scripts/check-push-p13.mjs
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist/client');
const problems = [];
const check = (ok, message) => { if (!ok) problems.push(message); };
const text = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;|&#x27;|’/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ');

// What each page must still say, because it is the point the reader can't find elsewhere or the figure the sums rest on.
const pages = {
  'paraguay-vs-costa-rica-tax-residency': [
    ['the nomad permit never makes you resident', /holders are "?in no case"? treated as habitual residents|holders are never tax resident/],
    ['180 days to extend, not 80', /Plan for 180\./],
    ['the 2027 scale', /₡6,278,000/],
    ['paid work needs permission', /may only do the paid work, employed or self-employed, that the immigration office authorises/],
    ['the exemption leaves the family out', /family member's income isn't covered/],
  ],
  'paraguay-vs-thailand-tax-residency': [
    ['work done in Thailand is Thai income', /work done in Thailand is Thai income/i],
    ['the embassies\' DTV price', /€350 in Helsinki/],
    ['the DTV papers since 31 August 2026', /31 August 2026/],
    ['the draft exemption is not law', /That is a draft\./],
    ['no treaty between Paraguay and Thailand', /no treaty between Paraguay and Thailand/],
  ],
  'paraguay-vs-malaysia-tax-residency': [
    ['the 60-day line', /From day 61:? ? ?taxable/],
    ['weekends and leave count towards the 60 days', /Count every day, not only the days you work/],
    ['a sample year under 60 days', /1 March to 25 April, 56 days/],
    ['digital marketing is in the US$36,000 group', /counts digital marketing and content creation as digital work/],
    ['a spouse can\'t work on the pass', /your spouse can't work in Malaysia on the pass/],
    ['the stricter test for dividends', /Dividends have a stricter test/],
    ['no Malaysian treaty with Paraguay', /Paraguay has no treaty with Malaysia/],
    ['the exemption runs to 2036', /31 December 2036/],
    ['the half of the condition others leave out', /accepts income that wasn't actually taxed/],
  ],
};

// The sums on the pages, worked out again from the scales printed there.
const tax = (income, scale) => scale.reduce((sum, [from, to, rate]) => sum + Math.max(0, Math.min(income, to) - from) * rate, 0);
const costaRica = [[6278e3, 8375e3, .1], [8375e3, 10471e3, .15], [10471e3, 20987e3, .2], [20987e3, Infinity, .25]];
const thailand = [[15e4, 3e5, .05], [3e5, 5e5, .1], [5e5, 75e4, .15], [75e4, 1e6, .2], [1e6, 2e6, .25], [2e6, 5e6, .3], [5e6, Infinity, .35]];
const malaysia = [[5e3, 2e4, .01], [2e4, 35e3, .03], [35e3, 5e4, .06], [5e4, 7e4, .11], [7e4, 1e5, .19], [1e5, 4e5, .25], [4e5, 6e5, .26], [6e5, 2e6, .28], [2e6, Infinity, .3]];
const malaysia2027 = [[5e3, 2e4, .01], [2e4, 35e3, .03], [35e3, 5e4, .06], [5e4, 7e4, .11], [7e4, 1e5, .18], [1e5, 15e4, .24], [15e4, 4e5, .25], [4e5, 6e5, .26], [6e5, 1e6, .28], [1e6, Infinity, .3]];
const baht = 34.01, ringgit = 4.186;
const sums = {
  'paraguay-vs-costa-rica-tax-residency': [['US$9,100', tax(60000 * 447, costaRica) / 447]],
  'paraguay-vs-thailand-tax-residency': [
    ['US$9,850', tax(60000 * baht - 160000, thailand) / baht],
    ['US$1,650', tax(25000 * baht - 160000, thailand) / baht],
    ['US$1,950', tax(24000 * baht - 60000, thailand) / baht],
  ],
  'paraguay-vs-malaysia-tax-residency': [
    ['US$3,100', tax(60000 * 182 / 365 * ringgit - 9000, malaysia2027) / ringgit],
    ['US$10,540', tax(60000 * ringgit - 9000, malaysia2027) / ringgit],
    ['US$4,440', 60000 * 90 / 365 * .3],
    ['US$8,930', 60000 * 181 / 365 * .3],
    ['US$3,220', tax(60000 * 182 / 365 * ringgit - 9000, malaysia) / ringgit],
    ['US$10,740', tax(60000 * ringgit - 9000, malaysia) / ringgit],
  ],
};

for (const [slug, facts] of Object.entries(pages)) {
  const file = path.join(dist, 'posts', slug, 'index.html');
  if (!existsSync(file)) { problems.push(`${slug}: the page does not exist`); continue; }
  const html = readFileSync(file, 'utf8');
  const shown = text(html);
  for (const [name, pattern] of facts) check(pattern.test(shown), `${slug}: does not say ${name}`);
  for (const [figure, value] of sums[slug]) {
    check(shown.includes(figure), `${slug}: ${figure} is not on the page`);
    check(Math.abs(Number(figure.replace(/\D/g, '')) - value) <= 50, `${slug}: ${figure} on the page, ${Math.round(value)} from the scale`);
  }
  const source = readFileSync(path.join(root, 'src/content/posts', `${slug}.mdx`), 'utf8');
  check(!/[—–]/.test(source), `${slug}: a dash in the text`);
  check(/commercial interest/.test(shown), `${slug}: does not say that we sell the Paraguay service`);
  check(/US citizens or green-card holders/.test(shown), `${slug}: does not say who we can't take`);
  check(/href="\/services"/.test(html) && /href="\/4"/.test(html) && /\$5,950/.test(shown) && /\$7 masterclass/.test(shown), `${slug}: an offer or its price is missing`);
  check(!/\]\([^)]*\/call\)/.test(source) && !/\$67|24\/7|120 days/.test(shown), `${slug}: something we don't offer or don't say`);
  for (const [, target, , anchor] of source.matchAll(/\]\(\/blog\/posts\/([a-z0-9-]+)(#([^)]+))?\)/g)) {
    const other = path.join(dist, 'posts', target, 'index.html');
    check(existsSync(other), `${slug}: links to ${target}, which does not exist`);
    if (anchor && existsSync(other)) check(readFileSync(other, 'utf8').includes(`id="${anchor}"`), `${slug}: ${target}#${anchor} is not a heading there`);
  }
  for (const [, anchor] of source.matchAll(/\]\(#([^)]+)\)/g)) check(html.includes(`id="${anchor}"`), `${slug}: #${anchor} is not a heading here`);
  check(readdirSync(dist).filter((name) => /^sitemap.*\.xml$/.test(name)).some((name) => readFileSync(path.join(dist, name), 'utf8').includes(`/blog/posts/${slug}`)), `${slug}: not in the sitemap`);
}

if (problems.length) { console.error(`check-push-p13: ${problems.length} problems\n  ${problems.join('\n  ')}`); process.exit(1); }
console.log('check-push-p13: ok, 3 guides');
