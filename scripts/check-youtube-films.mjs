// 10 Dec 2026 (Fran, on the YouTube and site plan, reports/2026-12-10-youtube-seo/PLAN.md: "go for it", and "you can
// just launch that one as well" for the done-for-you film): Felix's YouTube films sit in the blog articles that already
// answer their question, as a click-to-load YouTube player (our own preview image; nothing loads from YouTube until a
// reader presses play) with a chapter list: banking (film 10) on the banking guide and, replacing the 6:30 cut that ended
// on a masterclass invitation, on the Ueno guide; the whole setup (07) on the US LLC guide; the country comparison (08)
// on the four-options guide, linked from the Dubai, Georgia and Panama comparisons; the done-for-you film (09) on the
// DIY-or-agency guide. Each gets VideoObject markup with the YouTube embed address and an entry in the blog's video
// sitemap (player_loc), and every video sitemap entry carries its length.
// 11 Dec 2026: each chapter list is word for word and second for second the chapter block of the film's YouTube
// description (read from the public watch pages on 11 Dec; film 07's block was added that day, so its six provisional
// chapters became eight), the chapters are also marked up as Clips, and the blog footer links the YouTube channel.
// 24 Dec 2026: one chapter on the DIY-or-agency guide no longer follows YouTube, 1:44 of the done-for-you film. It said
// "OECD-aligned", which our own guide on spotting scams lists as a warning sign. The film's words stay as spoken.
// 24 Dec 2026: the same for one chapter on the US LLC guide, 0:33 of the whole-setup film, for the same reason.
// Run after `npm run build`: node scripts/check-youtube-films.mjs (exits 1 on any failure).
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(path.join(root, file), 'utf8');
const page = (slug) => read(`dist/client/posts/${slug}/index.html`);
const problems = [];
const check = (ok, message) => { if (!ok) problems.push(message); };

const chapterBlocks = {
  banking: ['00:00 Residency and banking are two separate layers', '00:35 Company banking and personal banking', '01:53 A US business account for your US LLC', '02:23 Investment accounts in the company name', '02:50 Your clients pay the company, then you pay yourself', '03:42 Personal accounts for spending abroad', '04:48 Premium personal banking options', '05:39 Why not just use Wise or Revolut?'],
  wholeSetup: ['00:00 More than a residency card: why we do the rest', '00:33 Residency, with your documents in your name', '00:51 The company: a US LLC from day one', '01:43 Why a US LLC, not a Hong Kong or UK company', '02:16 Banking: personal and company accounts', '03:07 Compliance: your Paraguayan and US LLC filings', '04:06 Can I do it myself?', '04:26 More than a residency card'],
  comparison: ['00:00 Where should I pay tax?', '00:26 The 183-day rule, the biggest misconception', '01:13 Why Paraguay does not ask you to live there', '02:09 The UAE: 183 days, 0% tax and the costs', '03:13 Paraguay: 0% on foreign income, with a US LLC', '03:37 Georgia: 183 days and 1% on turnover', '04:11 Who each country suits', '04:33 What five years really cost'],
  doneForYou: ['00:00 Our Paraguay setup, done for you', '00:22 Pre-booked appointments at the government offices', '00:49 Airport, hotel and every office: the concierge service', '01:06 Services backed by lawyers', '01:44 Doing it the compliant way', '01:56 Our team across three time zones', '02:15 A translator by your side', '02:32 Your c\u00e9dula, RUC and tax residency certificate', '02:44 We handle the follow-up after you leave'],
};
const parseBlock = (lines) => lines.map((line) => { const [, mm, ss, title] = line.match(/^(\d\d):(\d\d) (.+)$/); return { start: Number(mm) * 60 + Number(ss), title }; });
const films = {
  'paraguay-residency-banking': { id: 'vWJ5DqYN-tk', seconds: 373, chapters: parseBlock(chapterBlocks.banking), note: true },
  'paraguay-residency-after-ueno': { id: 'vWJ5DqYN-tk', seconds: 373, chapters: parseBlock(chapterBlocks.banking), note: true },
  'paraguay-residency-us-llc': { id: 'eRDEvaGMi1A', seconds: 279, chapters: parseBlock(chapterBlocks.wholeSetup) },
  'best-tax-residency-digital-nomads': { id: 'fFu8Ag2YGUA', seconds: 335, chapters: parseBlock(chapterBlocks.comparison) },
  'paraguay-residency-diy-vs-agency': { id: '4B19iCmO1Zw', seconds: 182, chapters: parseBlock(chapterBlocks.doneForYou) },
};
const decode = (text) => text.replace(/&#39;|&#x27;/g, "'").replace(/&amp;|&#38;/g, '&').replace(/&quot;/g, '"');

for (const [slug, film] of Object.entries(films)) {
  if (!existsSync(path.join(root, `dist/client/posts/${slug}/index.html`))) { problems.push(`${slug}: page not built`); continue; }
  const html = page(slug);
  check(html.includes(`data-youtube="${film.id}"`), `${slug}: no YouTube player for ${film.id}`);
  check(!/<iframe[^>]*youtube/i.test(html), `${slug}: a YouTube frame loads with the page (it must wait for a click)`);
  check(html.includes(`href="https://www.youtube.com/watch?v=${film.id}"`), `${slug}: no plain YouTube link (no-script fallback)`);
  check(/<img[^>]+src="\/blog\/images\/youtube\/[\w-]+\.jpg"/.test(html), `${slug}: preview image is not our own`);
  const chapters = [...html.matchAll(new RegExp(`href="https://www\\.youtube\\.com/watch\\?v=${film.id}&(?:amp|#38);t=(\\d+)s"[^>]*><time[^>]*>[^<]*</time>\\s*([^<]+)</a>`, 'g'))]
    .map(([, start, title]) => ({ start: Number(start), title: decode(title.trim()) }));
  check(JSON.stringify(chapters) === JSON.stringify(film.chapters), `${slug}: chapter list ${JSON.stringify(chapters)} is not the film's YouTube chapter block`);
  check(/What Felix covers in the film/.test(html), `${slug}: no visible chapter heading`);
  const ld = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap(([, json]) => JSON.parse(json)['@graph'] ?? []);
  const video = ld.find((node) => node['@type'] === 'VideoObject');
  check(video?.embedUrl === `https://www.youtube.com/embed/${film.id}`, `${slug}: VideoObject embedUrl is ${video?.embedUrl}`);
  check(video && !('contentUrl' in video), `${slug}: VideoObject still names a file of ours`);
  check(video?.thumbnailUrl?.[0]?.startsWith('https://nomadtaxhelp.com/blog/images/youtube/'), `${slug}: VideoObject thumbnail ${video?.thumbnailUrl}`);
  const clips = video?.hasPart ?? [];
  check(clips.length === film.chapters.length && clips.every((clip, i) => clip['@type'] === 'Clip' && clip.name === film.chapters[i].title
    && clip.startOffset === film.chapters[i].start && clip.endOffset === (film.chapters[i + 1]?.start ?? film.seconds)
    && clip.url === `https://www.youtube.com/watch?v=${film.id}&t=${film.chapters[i].start}s`), `${slug}: Clip markup does not match the chapters: ${JSON.stringify(clips).slice(0, 200)}`);
  const shown = html.replace(/<style[\s\S]*?<\/style>/g, '');
  check(film.note ? shown.includes('recording-note') : !shown.includes('recording-note'), `${slug}: deposit note ${film.note ? 'missing' : 'shown on the wrong film'}`);
  check(!/masterclass/i.test(html.match(/<figure class="guide-video[\s\S]*?<\/figure>/)?.[0] ?? 'missing figure masterclass'), `${slug}: film block missing or mentions the masterclass`);
}

const ueno = page('paraguay-residency-after-ueno');
check(!ueno.includes('felix-paraguay-banking-20261111.mp4'), 'Ueno guide still plays the 6:30 cut');
check(!/comment masterclass|in our \$7 masterclass/i.test(ueno), 'Ueno guide transcript still invites masterclass comments');
check(ueno.includes('Paraguayan friendly, or US LLC friendly on the company side.'), 'Ueno guide transcript does not end where the 6:13 film ends');
check(!/<video[^>]*>/.test(ueno), 'Ueno guide still has a self-hosted video element');

for (const slug of ['paraguay-vs-dubai-tax-residency', 'paraguay-vs-georgia-tax-residency', 'paraguay-vs-panama-tax-residency']) {
  check(/<a href="\/blog\/posts\/best-tax-residency-digital-nomads">[^<]*Felix[^<]*<\/a>/.test(page(slug)), `${slug}: no link to Felix's comparison film`);
}

check(/<footer[\s\S]*href="https:\/\/www\.youtube\.com\/@nomad-tax-help"[^>]*>YouTube<\/a>/.test(page('paraguay-residency-banking')), 'blog footer does not link the YouTube channel');

const sitemap = read('dist/client/sitemap-videos.xml');
const entries = sitemap.split('<url>').slice(1);
for (const [slug, film] of Object.entries(films)) {
  const entry = entries.find((part) => part.includes(`/blog/posts/${slug}</loc>`)) ?? '';
  check(entry.includes(`<video:player_loc>https://www.youtube.com/embed/${film.id}</video:player_loc>`), `sitemap: ${slug} has no player_loc`);
  check(!entry.includes('<video:content_loc>'), `sitemap: ${slug} names a file of ours`);
  check(entry.includes(`<video:duration>${film.seconds}</video:duration>`), `sitemap: ${slug} length is not ${film.seconds}`);
}
for (const entry of entries) check(/<video:duration>\d+<\/video:duration>/.test(entry), `sitemap: entry without a length: ${entry.slice(0, 90)}`);
check(entries.some((part) => part.includes('/paraguay-vs-dubai-tax-residency</loc>') && part.includes('<video:content_loc>')), 'sitemap: the Dubai visual guide lost its own file');

const csp = JSON.parse(read('vercel.json')).headers.flatMap((h) => h.headers).find((h) => h.key === 'Content-Security-Policy')?.value ?? '';
check(/frame-src[^;]*https:\/\/www\.youtube-nocookie\.com/.test(csp), 'CSP frame-src does not allow the YouTube no-cookie player');

const added = Object.keys(films).map((slug) => read(`src/content/posts/${slug}.mdx`).split('\n---')[0].match(/\nvideo:[\s\S]*?(?=\n[a-zA-Z]+:)/)?.[0] ?? '').join('\n');
check(!added.includes('—'), 'an em dash in a film block');

if (problems.length) { console.error(`FAIL:\n  ${problems.join('\n  ')}`); process.exit(1); }
console.log(`PASS: ${Object.keys(films).length} articles carry their YouTube film, markup and sitemap entry`);
