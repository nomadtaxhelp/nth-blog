// Fran and Felix, 30 Dec 2026: "500+ clients over 10 years" is not true. No page says it, in any language or wording.
// Reads the source and the built site. Run after a build: node scripts/check-no-client-count-20261230.mjs
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const built = path.join(root, 'dist/client');
const count = '(?:500|five hundred|fünfhundert|vijfhonderd)';
const years = '(?:10|ten|zehn|tien)[ -](?:years?|jahren?|jaar)';
const claims = [
  new RegExp(`(?<![\\d.,])${count}(?:\\+| plus)?\\s+(?:\\S+ ){0,2}?(?:clients|customers|kunden|klanten|helped|families|founders|nomads)\\b`, 'i'),
  /(?<![\d.,])500\+\s*(?:people|clients|helped)/i,
  new RegExp(`\\b(?:in person|clients|customers|kunden|klanten)[^.]{0,20} (?:over|in|across|during) (?:the (?:course of|last|past) )?${years}`, 'i'),
  new RegExp(`\\b(?:our|that|local|unser|ons) team\\b[^.]{0,90}\\b${years}`, 'i'),
  new RegExp(`\\b${years}[^.]{0,30}\\b(?:team[’']s record|record belongs)`, 'i'),
];
const plain = (words) => words.replace(/<[^>]+>/g, '').replace(/&#39;|&#x27;/g, "'").replace(/&nbsp;|\u00a0/g, ' ').replace(/&amp;/g, '&').replace(/[*_]{2}/g, '').replace(/\s+/g, ' ');

// The check has to find the old lines, and leave other people's numbers alone.
const old = [
  'Our team on the ground in Paraguay has worked with over 500 clients in person over the course of 10 years.', '<b>500+</b> helped', 'five hundred clients', 'Those ten years are that team’s record.',
  'Unser Team in Paraguay hat in zehn Jahren über 500 Kunden persönlich betreut', 'Ons team in Paraguay heeft in tien jaar tijd meer dan 500 klanten persoonlijk begeleid',
];
const fine = ['is capped at 500 people, and lets you work only for clients or employers abroad', 'about $3,500 clients', 'renewed every ten years', 'It asks for €3,500 a month after tax, and there are 500 places', 'Our team takes you to the appointments. The card lasts ten years.'];
const says = (words) => claims.map((claim) => words.match(claim)).find(Boolean);
const problems = [];
for (const line of old) if (!says(plain(line))) problems.push(`the check no longer finds "${line}"`);
for (const line of fine) if (says(plain(line))) problems.push(`the check wrongly stops "${line}"`);

const source = execFileSync('git', ['-C', root, 'ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter((file) => file && !/^scripts\/check-|package-lock\.json$/.test(file)).map((file) => path.join(root, file));
if (!existsSync(built)) problems.push('there is no build to read: run npm run build first');
const pages = existsSync(built) ? readdirSync(built, { recursive: true }).map((file) => path.join(built, file)) : [];
let read = 0;
for (const file of [...source, ...pages]) {
  if (!/\.(?:mdx?|astro|[cm]?[jt]sx?|json|html|txt|xml|py|svg|vtt|css)$/.test(file) || !existsSync(file)) continue;
  read += 1;
  const found = says(plain(readFileSync(file, 'utf8')));
  if (found) problems.push(`${path.relative(root, file)}: "${found[0].slice(0, 160)}"`);
}
if (pages.length && read < 300) problems.push(`only ${read} files read`);

if (problems.length) { console.error(`check-no-client-count: ${problems.length} problems\n  ${problems.join('\n  ')}`); process.exit(1); }
console.log(`check-no-client-count: ok, ${read} files`);
