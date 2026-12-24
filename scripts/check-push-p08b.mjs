// Links between the guides (24 Dec 2026). Run after a build: node scripts/check-push-p08b.mjs
// Fails when a guide published since 23 December has fewer than three links from the text of other guides, when a link in
// the text points at a heading that does not exist, when the old client timelines address is still linked or published,
// when its redirects are missing, or when the visa-waiver sums in the cost guide stop adding up.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const root = path.resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(path.join(root, file), 'utf8');
const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };
const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const full = path.join(dir, name);
  return statSync(full).isDirectory() ? walk(full) : [full];
});

const posts = readdirSync(path.join(root, 'src/content/posts')).filter((name) => name.endsWith('.mdx')).map((name) => {
  const text = read(`src/content/posts/${name}`);
  const [, front, body] = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  return { ...yaml.load(front, { schema: yaml.JSON_SCHEMA }), body };
}).filter((post) => !post.draft);

// 1. Three links from the text of three different guides.
const inbound = new Map(posts.map((post) => [post.slug, new Set()]));
const ownLink = /(?:\]\(<?|href=["{'`]+)(?:https:\/\/nomadtaxhelp\.com)?\/blog\/posts\/([\w-]+)(?:#([^)>"'`\s]+))?/g;
let links = 0;
for (const post of posts) for (const [, target, anchor] of post.body.matchAll(ownLink)) {
  links += 1;
  check(inbound.has(target), `${post.slug} links to a guide that does not exist: ${target}`);
  if (target !== post.slug) inbound.get(target)?.add(post.slug);
  if (!anchor) continue;
  const page = [`posts/${target}/index.html`, `posts/${target}.html`].map((file) => path.join(root, 'dist/client', file)).find(existsSync);
  check(page && readFileSync(page, 'utf8').includes(`id="${decodeURIComponent(anchor)}"`), `${post.slug} links to a heading that does not exist: ${target}#${anchor}`);
}
const recent = posts.filter((post) => post.publishDate >= '2026-12-23');
check(recent.length >= 30, `only ${recent.length} guides published since 23 December were found`);
for (const { slug } of recent) check(inbound.get(slug).size >= 3, `${slug} is linked from ${inbound.get(slug).size} guides, three needed (${[...inbound.get(slug)].join(', ')})`);

// 2. The client timelines guide is part of the days and timeline guide now.
const old = 'paraguay-residency-client-timelines';
const now = 'https://nomadtaxhelp.com/blog/posts/paraguay-residency-days-and-timeline';
const { redirects } = JSON.parse(read('vercel.json'));
for (const base of ['/posts/', '/blog/posts/']) for (const end of ['', '.md'])
  check(redirects.some((rule) => rule.source === base + old + end && rule.destination === now + end && rule.permanent), `no redirect for ${base}${old}${end}`);
for (const file of [...walk(path.join(root, 'src')), ...walk(path.join(root, 'dist/client'))].filter((name) => /\.(mdx|ts|mjs|astro|json|html|md|txt|xml)$/.test(name)))
  check(!file.includes(old) && !readFileSync(file, 'utf8').includes(old), `${path.relative(root, file)} still has the old address ${old}`);
check(/### What should you ask each time you get an update\?/.test(read('src/content/posts/paraguay-residency-days-and-timeline.mdx')), 'the days and timeline guide lost the questions about updates');

// 3. The visa-waiver fee: two daily minimum wages on top of the residence fee.
const cost = read('src/content/posts/paraguay-tax-residency-cost-2026.mdx');
const wage = 117077;
const money = (n) => n.toLocaleString('en-US');
const [residence, waiver, certificate, cedula] = [25 * wage, 2 * wage, 2 * wage, 8500];
for (const [what, sum] of [['without', residence + certificate + cedula], ['with', residence + waiver + certificate + cedula]])
  check(cost.includes(`**${money(sum)}** | **${Math.round(sum / 6240)}**`), `cost guide: the official payments ${what} the waiver fee are not ${money(sum)}`);
check(read('src/content/posts/paraguay-residency-without-investment.mdx').includes(money(2 * (residence + certificate + cedula) + waiver)), 'without investment: the total with the waiver fee does not add up');
for (const post of posts) {
  const text = JSON.stringify(post.faqItems ?? '') + (post.answerCapsule ?? '') + post.body;
  if (/first[- ]year official cost|budget US\$850|costs about US\$850|cost to start/i.test(text) && post.slug !== 'moving-from-spain-to-paraguay') // the visa table calls the visa free for Spanish passports
    check(/visa[- ]waiver fee|visa waiver/i.test(text), `${post.slug} states what a first application costs and never names the visa-waiver fee`);
}

// The do-it-yourself range leaves the fee out, so the words after every range name the fee (fact check of 24 Dec 2026).
for (const post of posts) {
  if (post.slug === 'moving-from-spain-to-paraguay') continue;
  const text = [post.answerCapsule ?? '', ...(post.faqItems ?? []).map((item) => item.answer), post.body];
  for (const line of text) for (const { index } of line.matchAll(/\$850 to (?:US)?\$1,400/g))
    check(/waiver|before that fee/i.test(line.slice(index, index + 450)) || /without the visa-waiver fee[ *|]+About US$/.test(line.slice(0, index)), `${post.slug} gives the do-it-yourself range and the words after it never name the visa-waiver fee: ${line.slice(Math.max(0, index - 60), index + 60)}`);
}
check(read('.gitignore').split('\n').includes('node_modules'), '.gitignore no longer covers a node_modules link, only a folder');

if (failures.length) { console.error(`check-push-p08b: ${failures.length} problems\n  ${failures.join('\n  ')}`); process.exit(1); }
console.log(`check-push-p08b: ok, ${links} links between guides, ${recent.length} guides published since 23 December with three or more each`);
