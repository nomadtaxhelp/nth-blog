// The German and the Dutch page (27 Dec 2026). They have their own address on the main site, so the checks that read
// /blog/posts do not see them. This one fails when a page loses its language, its own address, the early notice that we
// work in English, a price, a link, or when a sentence that was wrong or is on hold comes back.
// Run after a build: node scripts/check-languages.mjs [path/to/dist/client]
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] ?? path.resolve(import.meta.dirname, '../dist/client'));
const failures = [];
const plain = (html) => html.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#39;|&#x27;/g, "'").replace(/&quot;|&#34;/g, '"').replace(/&amp;/g, '&').replace(/[\s\u00a0]+/g, ' ');

const pages = {
  'de/paraguay-aufenthaltsgenehmigung': {
    lang: 'de',
    search: [/paraguay/i, /auswandern/i, /aufenthaltsgenehmigung/i],
    notice: /Videokurs, das Anmeldeformular, alle Gespräche und die Betreuung sind auf Englisch/,
    english: /Englisch/,
    says: [
      /5\.950 Dollar/, /7 Dollar/, /Ab dem zweiten Jahr zahlst du 1\.800 Dollar im Jahr/, /120 %/, /ein Besuch im Jahr/, /eine Reise für die Einrichtung, danach ein Besuch im Jahr/,
      /0 % Einkommensteuer/, /Einkommen von außerhalb Paraguays/, /US-Staatsbürger/, /Green Card/, /100 % unserer Anträge genehmigt/,
      /2\.926\.925 Guaraníes/, /Zusatzgebühr für deutsche und österreichische Pässe 234\.154/, /3\.169\.579/, /3\.403\.733/,
      /verlängerst die befristete Genehmigung um bis zu zwei weitere Jahre/, /sechs Monate ab dem Tag der Ausstellung/,
      /13 Euro und die Apostille dafür 25 Euro\. Zusammen sind das 38 Euro/, /26 Euro, online mit der ID Austria 18 Euro/, /17 Franken/, /20 Franken/, /8 bis 10 %/, /10 % Mehrwertsteuer/,
    ],
    exit: '/exit/de/deutsch',
    guides: ['posts/moving-from-germany-to-paraguay', 'posts/paraguay-residency-requirements'],
    formal: /\b(Ihnen|Ihrer|Ihrem|Ihren)\b/,
  },
  'nl/verblijfsvergunning-paraguay': {
    lang: 'nl',
    search: [/paraguay/i, /emigreren naar paraguay/i, /verblijfsvergunning/i],
    notice: /videocursus, het aanvraagformulier, alle gesprekken en de begeleiding zijn in het Engels/,
    english: /Engels/,
    says: [
      /5\.950 dollar/, /7 dollar/, /Vanaf het tweede jaar betaal je 1\.800 dollar per jaar/, /120%/, /één bezoek per jaar/i, /één reis om alles te regelen, daarna één bezoek per jaar/,
      /0% inkomstenbelasting/, /inkomen van buiten Paraguay/, /Amerikaans staatsburger/, /green card/, /100% van onze aanvragen goedgekeurd/,
      /2\.926\.925 guaraní/, /3\.169\.579/, /niet voor Nederlandse en Belgische/, /zes maanden vanaf de dag van afgifte/,
      /verlengt de tijdelijke vergunning met maximaal twee jaar/, /8 tot 10%/, /10% btw/,
      // Both sides of 1 January 2027, so the page is right before and after it.
      /In 2026 Vanaf 1 januari 2027 VOG via de gemeente € 41,35 € 41,35 Geboorteakte € 17,80 € 18,30 Twee apostilles € 54,00 € 56,00 Samen € 113,15 € 115,65/,
      /24,5% 23,5%/, /31% 29%/, /€ 500\.000 € 420\.000/, /25 euro per document/, /24 maanden/,
    ],
    exit: '/exit/nl/nederlands',
    guides: ['posts/moving-from-the-netherlands-to-paraguay', 'posts/leaving-the-netherlands-tax-residency'],
    formal: /\b(uw|Uw)\b/,
  },
};
// In both: no price example of the refund, no minimum number of days, nothing on the tax certificate or tax residence in
// Paraguay (Felix has that question), no $67 call, no em dash, no paid-visa wording.
const gone = [/7[.,]140/, /—/, /120 (Tage|dagen)/, /183/, /\$ ?67|67 (Dollar|dollar)/, /Steuerbescheinigung|Ansässigkeitsbescheinigung|Steuerzertifikat|woonplaatsverklaring|belastingcertificaat/i,
  /steuerlich ansässig in Paraguay|fiscaal inwoner van Paraguay/i, /Trustpilot/];
const offers = ['https://nomadtaxhelp.com/4', 'https://nomadtaxhelp.com/paraguay-setup'];

for (const [name, page] of Object.entries(pages)) {
  const fail = (message) => failures.push(`/${name}: ${message}`);
  const file = [path.join(root, name, 'index.html'), path.join(root, `${name}.html`)].find(existsSync);
  if (!file) { fail('was not built'); continue; }
  const html = readFileSync(file, 'utf8');
  const address = `https://nomadtaxhelp.com/${name}`;
  const main = html.match(/<main[\s\S]*<\/main>/)?.[0] ?? '';
  const text = plain(main);

  if (!html.includes(`<html lang="${page.lang}"`)) fail('lang is not set');
  const canonicals = [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(([, url]) => url);
  if (canonicals.join() !== address) fail(`canonical is ${canonicals}`);
  if (!html.includes(`<meta property="og:url" content="${address}"`)) fail('og:url is not its own address');
  // No page is the same page in another language, so no language tags.
  if (/<link[^>]+hreflang/.test(html)) fail('has hreflang, but no page here has an equal in another language');

  const title = plain(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '').trim();
  const description = plain(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '').trim();
  const heading = plain(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '');
  if (!title || title.length > 60) fail(`title has ${title.length} characters`);
  if (description.length < 110 || description.length > 165) fail(`description has ${description.length} characters`);
  for (const word of page.search) {
    if (!word.test(`${title} ${description}`)) fail(`title and description lack ${word}`);
    if (!word.test(heading)) fail(`the heading lacks ${word}`);
  }

  // The notice comes before the table of contents and before the first price.
  const notice = html.match(/<aside[^>]*data-english-notice[\s\S]*?<\/aside>/)?.[0] ?? '';
  if (!page.notice.test(plain(notice))) fail('the notice that we work in English is missing');
  else if (main.indexOf('data-english-notice') > main.indexOf('class="post-reading')) fail('the notice comes after the article starts');

  const links = [...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map(([, href, label]) => ({ href, label: plain(label).trim() }));
  for (const offer of offers) {
    const found = links.filter(({ href }) => href === offer);
    if (found.length < 5) fail(`only ${found.length} links to ${offer}`);
    for (const { label } of found) if (!page.english.test(label)) fail(`link to ${offer} does not say it is in English: "${label}"`);
  }
  if (!links.some(({ href }) => href === page.exit)) fail(`no link to ${page.exit}`);
  // The words around the article are in the page's language.
  for (const word of ['Services', 'Client stories', 'In this post', 'The short answer', 'Frequently asked questions', 'Main navigation', 'Pricing', 'All guides', 'All rights reserved', 'min read']) {
    if (html.includes(`>${word}<`) || html.includes(`"${word}"`) || plain(html).includes(` ${word}. `)) fail(`still has the English words "${word}"`);
  }

  for (const line of page.says) if (!line.test(text)) fail(`no longer says ${line}`);
  for (const line of gone) if (line.test(plain(html))) fail(`says ${line}`);
  if (page.formal.test(text)) fail(`uses the formal address: ${text.match(page.formal)[0]}`);

  const data = [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(([, json]) => JSON.parse(json)).flatMap((entry) => entry['@graph'] ?? [entry]);
  for (const type of ['WebPage', 'BlogPosting', 'FAQPage']) if (data.find((entry) => entry['@type'] === type)?.inLanguage !== page.lang) fail(`${type} data is not in ${page.lang}`);
  const post = data.find((entry) => entry['@type'] === 'BlogPosting');
  if (post?.url !== address || !post.dateModified) fail('article data lacks its address or date');
  if ((data.find((entry) => entry['@type'] === 'FAQPage')?.mainEntity.length ?? 0) < 6) fail('fewer than six questions in the FAQ data');

  for (const guide of page.guides) {
    const source = readFileSync(path.join(root, guide, 'index.html'), 'utf8');
    if (!new RegExp(`href="/${name}"`).test(source)) fail(`/blog/${guide} does not link here`);
  }
}
if (existsSync(path.join(root, 'sitemap-0.xml')) && /nomadtaxhelp\.com\/blog\/(de|nl)\//.test(readFileSync(path.join(root, 'sitemap-0.xml'), 'utf8'))) failures.push('the blog sitemap lists a language page; the main site does that, under its own address');

if (failures.length) { console.error(`check-languages: ${failures.length} problems\n  ${failures.join('\n  ')}`); process.exit(1); }
console.log('check-languages: ok, 2 pages');
