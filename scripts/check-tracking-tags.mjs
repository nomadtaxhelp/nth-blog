// 10 Dec 2026: every built blog page (the bare 404 included) carries Microsoft Clarity (project ximurz2gm0, the same
// project as the rest of nomadtaxhelp.com) and the Google tag (the Google Tag Manager container GTM-NHKKVFGJ of the
// Google Ads account), each once, in the head, Google's install code first; and the blog's Content-Security-Policy
// (vercel.json) lets both load and send. The live check of 10 Dec 2026 saw the container's Google Ads tag load its
// remarketing script from googleads.g.doubleclick.net, which Google's CSP list does not name for script-src. Run after `npm run build`: node scripts/check-tracking-tags.mjs (exits 1 on
// any failure).
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GTM_SRC = 'https://www.googletagmanager.com/gtm.js?id=GTM-NHKKVFGJ';
const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const full = path.join(dir, name);
  return statSync(full).isDirectory() ? walk(full) : [full];
});
const count = (text, needle) => text.split(needle).length - 1;
const pages = walk(path.join(root, 'dist', 'client')).filter((file) => file.endsWith('.html'));
const problems = [];
if (pages.length < 50) problems.push(`only ${pages.length} built pages`);
if (!pages.some((file) => path.basename(file) === '404.html')) problems.push('no built 404 page');
for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  const name = path.relative(root, file);
  const head = html.slice(html.indexOf('<head>'), html.indexOf('</head>'));
  if (count(html, 'ximurz2gm0') !== 1 || count(head, 'https://www.clarity.ms/tag/') !== 1) problems.push(`${name}: Clarity not once in the head`);
  if (!/c\[a\]\("consentv2",\{ad_Storage:"granted",analytics_Storage:"granted"\}\);\s*t=l\.createElement/.test(head)) problems.push(`${name}: Clarity consent not granted before its script`);
  if (count(html, GTM_SRC) !== 1 || count(head, GTM_SRC) !== 1) problems.push(`${name}: the container not once in the head`);
  if (!/<head>\s*(?:<!--[^>]*-->\s*)?<script async src="https:\/\/www\.googletagmanager\.com\/gtm\.js\?id=GTM-NHKKVFGJ"><\/script>\s*<script>\s*window\.dataLayer = window\.dataLayer \|\| \[\];\s*function gtag\(\)\{dataLayer\.push\(arguments\);\}\s*try\{if\(localStorage\.getItem\('nth_ga4_internal'\)==='1'\)gtag\('set',\{traffic_type:'internal'\}\);\}catch\(e\)\{\} \/\* our team's visits \*\/\s*gtag\('js', new Date\(\)\);\s*<\/script>/.test(html)) problems.push(`${name}: Google's install code is not straight after <head>`);
}
const csp = JSON.parse(readFileSync(path.join(root, 'vercel.json'), 'utf8')).headers
  .flatMap((rule) => rule.headers).find((header) => header.key === 'Content-Security-Policy')?.value || '';
const directive = (name) => (csp.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${name} `)) || '').split(/\s+/);
const needs = {
  'script-src': ['https://www.googletagmanager.com', 'https://www.googleadservices.com', 'https://www.google.com', 'https://googleads.g.doubleclick.net', 'https://*.clarity.ms', 'https://c.bing.com'],
  'connect-src': ['https://www.googletagmanager.com', 'https://www.google.com', 'https://www.googleadservices.com', 'https://googleads.g.doubleclick.net', 'https://pagead2.googlesyndication.com', 'https://ad.doubleclick.net', 'https://*.google-analytics.com', 'https://*.clarity.ms', 'https://c.bing.com'],
  'frame-src': ['https://www.googletagmanager.com', 'https://td.doubleclick.net'],
};
for (const [name, hosts] of Object.entries(needs)) for (const host of hosts) if (!directive(name).includes(host)) problems.push(`CSP ${name} lacks ${host}`);
if (!directive('img-src').includes('https:')) problems.push('CSP img-src no longer allows https:');
if (problems.length) { console.error(problems.slice(0, 40).join('\n') + (problems.length > 40 ? `\n... ${problems.length} problems` : '')); process.exit(1); }
console.log(`tracking tags: ${pages.length} pages carry Clarity and the Google tag once each; the CSP allows both`);
