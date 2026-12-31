// The charts, drawings and price file of 24 Dec 2026 (package 7). Run after a build: node scripts/check-push-p07.mjs
// Fails when a chart and the table or file beside it give different numbers, when a bar is not as long as its number
// says, when the price file and the agency guide disagree, or when a text version leaves out a number of its drawing.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(path.join(root, file), 'utf8');
const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };
const text = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const page = (slug) => read(`dist/client/posts/${slug}/index.html`);
const figure = (slug, name) => page(slug).match(new RegExp(`<figure class="gv gv-${name}[\\s\\S]*?</figure>`))?.[0] ?? '';
const number = (words) => Number(words.replace(/,/g, ''));
const near = (a, b) => Math.abs(a - b) < 0.02;
function csv(file) {
  const rows = [[]];
  let cell = '', quoted = false;
  const body = read(file);
  for (let i = 0; i < body.length; i++) {
    const c = body[i];
    if (quoted) { if (c !== '"') cell += c; else if (body[i + 1] === '"') { cell += c; i++; } else quoted = false; }
    else if (c === '"') quoted = true;
    else if (c === ',' || c === '\n') { rows.at(-1).push(cell); cell = ''; if (c === '\n') rows.push([]); }
    else cell += c;
  }
  const [head, ...rest] = rows.filter((row) => row.length > 1);
  return rest.map((row) => { check(row.length === head.length, `${file}: ${row[0]} has ${row.length} cells, not ${head.length}`); return Object.fromEntries(head.map((key, i) => [key, row[i]])); });
}

// 1. Nationalities: each pair of bars against the file to download.
const permits = csv('public/downloads/paraguay-residency-permits-by-nationality.csv');
const granted = (period, nationality) => permits.find((row) => row.period === period && row.nationality === nationality)?.permits_granted;
const nations = [...figure('paraguay-residency-in-numbers', 'nationalities').matchAll(/<li[\s\S]*?<\/li>/g)].map(([li]) => li);
check(nations.length === 8, `nationalities: ${nations.length} rows, not 8`);
const topNation = Number(granted('2025', 'Germany'));
for (const li of nations) {
  const name = text(li.match(/<strong[\s\S]*?<\/strong>/)[0]);
  const [before, after] = [granted('2024', name), granted('2025', name)];
  const words = text(li);
  check(after && words.includes(`2025: ${Number(after).toLocaleString('en-US')}`), `nationalities: ${name} in 2025 is not ${after}`);
  check(words.includes(before ? `2024: ${Number(before).toLocaleString('en-US')}` : '2024: not in the top ten'), `nationalities: ${name} in 2024 is not ${before || 'left open'}`);
  if (before) check(words.includes(`+${Math.round((after / before - 1) * 100)}%`), `nationalities: the change for ${name} is wrong`);
  const widths = [...li.matchAll(/--w:([\d.]+)%/g)].map(([, w]) => Number(w));
  const long = [before, after].filter(Boolean).map((value) => (value / topNation) * 100);
  check(widths.length === long.length && long.every((w, i) => near(widths[i], w)), `nationalities: the bars for ${name} have the wrong length`);
}

// 2. Totals by period: numbers against the guide's two tables, bars against the numbers.
const tables = [...page('paraguay-residency-in-numbers').matchAll(/<table[\s\S]*?<\/table>/g)].map(([table]) => [...table.matchAll(/<tr[\s\S]*?<\/tr>/g)].map(([row]) => [...row.matchAll(/<t[hd][\s\S]*?<\/t[hd]>/g)].map(([cell]) => text(cell))));
const totals = Object.fromEntries(tables[0].slice(1).map((row) => [row[0], row[2]]));
const splits = Object.fromEntries(tables[1].slice(1).map((row) => [row[0], row.slice(1)]));
const periods = [...figure('paraguay-residency-in-numbers', 'permits').matchAll(/<li[\s\S]*?<\/li>/g)].map(([li]) => li);
check(periods.length === 4, `permits: ${periods.length} rows, not 4`);
for (const li of periods) {
  const [, period, total] = li.match(/<p[^>]*>([^<]+)<\/p>\s*<p[^>]*>([^<]+)<\/p>/);
  check(totals[period] === total, `permits: ${period} says ${total}, the table says ${totals[period]}`);
  const parts = splits[period] ?? [total];
  if (splits[period]) check(text(li).includes(`${parts[0]} temporary`) && text(li).includes(`${parts[1]} permanent`) && number(parts[0]) + number(parts[1]) === number(total), `permits: the split for ${period} does not match the table`);
  const widths = [...li.matchAll(/width:([\d.]+)%/g)].map(([, w]) => Number(w));
  check(widths.length === parts.length && widths.every((w, i) => near(w, (number(parts[i]) / number(totals['2025'])) * 100)), `permits: the bar for ${period} has the wrong length`);
}

check(/First count: 12,370 temporary, 4,036 permanent/.test(text(periods.find((li) => li.includes('January to June 2025')) ?? '')), 'permits: the first count for January to June 2025 is missing');

// 3. The price file against the agency guide: same agencies, same prices, a page and a date on every line.
const file = 'downloads/paraguay-residency-agency-prices-2026.csv';
const prices = csv(`public/${file}`);
const agencyPage = page('paraguay-residency-providers-compared');
const agencies = Number(text(agencyPage).match(/(\d+) Services and Prices/)[1]);
check(new Set(prices.map((row) => row.provider)).size === agencies, `price file: ${new Set(prices.map((row) => row.provider)).size} agencies, the guide's title says ${agencies}`);
check(existsSync(path.join(root, 'dist/client', file)) && agencyPage.includes(`href="/blog/${file}"`) && agencyPage.includes('"DataDownload"'), 'price file: no link or no page data for it');
const priceTable = [...agencyPage.matchAll(/<table[\s\S]*?<\/table>/g)].map(([table]) => table).find((table) => table.includes('Published price for one adult'));
const priceRows = Object.fromEntries([...priceTable.matchAll(/<tr[\s\S]*?<\/tr>/g)].slice(1).map(([row]) => [...row.matchAll(/<td[\s\S]*?<\/td>/g)].map(([cell]) => cell)).map(([name, price]) => [text(name).replace(' (this site)', ''), text(price.split(/<strong/)[0])]));
const sign = { USD: '$', $: '$', EUR: '€', PYG: 'PYG ' };
for (const row of prices) {
  check(/^https:\/\//.test(row.source_url) && (/^2026-12-(24|29)$/.test(row.price_last_read) || row.source_url.startsWith(`https://web.archive.org/web/${row.price_last_read.replaceAll('-', '')}`)), `price file: ${row.provider}, ${row.package} has no page or date`);
  if (!row.price_for_one_adult) { check(/^No price published/.test(row.note) && !priceRows[row.provider], `price file: ${row.provider} has no price and no reason`); continue; }
  const shown = `${sign[row.currency]}${Number(row.price_for_one_adult).toLocaleString('en-US')}`;
  // Escalada's middle price, US$2,800, stands in its own section and not in the table's range.
  check(priceRows[row.provider]?.includes(shown) || (row.provider === 'Escalada' && text(agencyPage).includes(`US${shown}`)), `price file: ${row.provider}, ${row.package} says ${shown}, the guide does not`);
}
for (const [name, words] of Object.entries(priceRows)) for (const [shown] of words.replace(/about US\$[\d,]+/g, '').matchAll(/(?:\$|€|PYG )[\d,]*\d/g)) {
  check(prices.some((row) => row.provider === name && row.price_for_one_adult && `${sign[row.currency]}${Number(row.price_for_one_adult).toLocaleString('en-US')}` === shown) || (name === 'TheParaguayTax' && shown === 'PYG 3,500,000'), `price file: ${name}'s ${shown} is missing`);
}

// 4. The police certificate example is drawn from its dates: three weeks, two weeks, one week, six months.
const clock = [...figure('police-certificate-apostille-paraguay-residency', 'clock').matchAll(/left:([\d.]+)%;width:([\d.]+)%/g)].map(([, left, width]) => [Number(left), Number(width)]);
const days = 205; // 26 April to 17 November 2027
[[0, 21], [21, 14], [35, 7], [21, 184]].forEach(([from, long], i) => check(clock[i] && near(clock[i][0], (from / days) * 100) && near(clock[i][1], (long / days) * 100), `police certificate: bar ${i + 1} has the wrong place or length`));

// 5. No number of a drawing is missing from its text version.
for (const [slug, name, title] of [['paraguay-residency-in-numbers', 'permits', 'Paraguay residence permits granted'], ['paraguay-residency-in-numbers', 'nationalities', 'Permits by nationality'], ['paraguay-cedula-for-foreigners', 'cedula', 'what you collect for the ID card'], ['paraguay-residency-banking', 'accounts', 'which accounts open up'], ['police-certificate-apostille-paraguay-residency', 'clock', 'when to order the police certificate']]) {
  const version = read(`dist/client/posts/${slug}.md`).split(/\*\*(?:Diagram|Chart): /).find((part) => part.startsWith(title));
  check(version, `${slug}.md: no text version of "${name}"`);
  for (const [value] of text(figure(slug, name)).matchAll(/\d[\d,]*\d%?|\d%/g)) check(version?.includes(value), `${slug}.md: the text version of "${name}" leaves out ${value}`);
}

// 6. The ID card guide sends people for the stamps before the Register of Foreigners, as its drawing does.
const cedula = text(page('paraguay-cedula-for-foreigners'));
check(/Two stamping offices\.[\s\S]*Register of Foreigners , in the basement[\s\S]*we put the stamps first/.test(cedula), 'ID card guide: the order of the stamps and the Register of Foreigners differs from the drawing');

if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
console.log(`PASS: two charts, three drawings and ${prices.length} prices from ${agencies} agencies agree with their guides`);
