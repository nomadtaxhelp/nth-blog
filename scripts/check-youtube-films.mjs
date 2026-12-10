// 10 Dec 2026 (Fran, on the YouTube and site plan, reports/2026-12-10-youtube-seo/PLAN.md: "go for it", and "you can
// just launch that one as well" for the done-for-you film): Felix's YouTube films sit in the blog articles that already
// answer their question, as a click-to-load YouTube player (our own preview image; nothing loads from YouTube until a
// reader presses play) with a chapter list: banking (film 10) on the banking guide and, replacing the 6:30 cut that ended
// on a masterclass invitation, on the Ueno guide; the whole setup (07) on the US LLC guide; the country comparison (08)
// on the four-options guide, linked from the Dubai, Georgia and Panama comparisons; the done-for-you film (09) on the
// DIY-or-agency guide. Each gets VideoObject markup with the YouTube embed address and an entry in the blog's video
// sitemap (player_loc), and every video sitemap entry carries its length.
// Run after `npm run build`: node scripts/check-youtube-films.mjs (exits 1 on any failure).
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(path.join(root, file), 'utf8');
const page = (slug) => read(`dist/client/posts/${slug}/index.html`);
const problems = [];
const check = (ok, message) => { if (!ok) problems.push(message); };

const films = {
  'paraguay-residency-banking': { id: 'vWJ5DqYN-tk', seconds: 373, chapters: 8, note: true },
  'paraguay-residency-after-ueno': { id: 'vWJ5DqYN-tk', seconds: 373, chapters: 8, note: true },
  'paraguay-residency-us-llc': { id: 'eRDEvaGMi1A', seconds: 279, chapters: 6 },
  'best-tax-residency-digital-nomads': { id: 'fFu8Ag2YGUA', seconds: 335, chapters: 8 },
  'paraguay-residency-diy-vs-agency': { id: '4B19iCmO1Zw', seconds: 182, chapters: 9 },
};

for (const [slug, film] of Object.entries(films)) {
  if (!existsSync(path.join(root, `dist/client/posts/${slug}/index.html`))) { problems.push(`${slug}: page not built`); continue; }
  const html = page(slug);
  check(html.includes(`data-youtube="${film.id}"`), `${slug}: no YouTube player for ${film.id}`);
  check(!/<iframe[^>]*youtube/i.test(html), `${slug}: a YouTube frame loads with the page (it must wait for a click)`);
  check(html.includes(`href="https://www.youtube.com/watch?v=${film.id}"`), `${slug}: no plain YouTube link (no-script fallback)`);
  check(/<img[^>]+src="\/blog\/images\/youtube\/[\w-]+\.jpg"/.test(html), `${slug}: preview image is not our own`);
  const chapters = [...html.matchAll(new RegExp(`href="https://www\\.youtube\\.com/watch\\?v=${film.id}&(?:amp|#38);t=(\\d+)s"`, 'g'))];
  check(chapters.length === film.chapters, `${slug}: ${chapters.length} chapter links, expected ${film.chapters}`);
  check(chapters.length > 0 && chapters[0][1] === '0', `${slug}: first chapter does not start at 0`);
  const ld = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap(([, json]) => JSON.parse(json)['@graph'] ?? []);
  const video = ld.find((node) => node['@type'] === 'VideoObject');
  check(video?.embedUrl === `https://www.youtube.com/embed/${film.id}`, `${slug}: VideoObject embedUrl is ${video?.embedUrl}`);
  check(video && !('contentUrl' in video), `${slug}: VideoObject still names a file of ours`);
  check(video?.thumbnailUrl?.[0]?.startsWith('https://nomadtaxhelp.com/blog/images/youtube/'), `${slug}: VideoObject thumbnail ${video?.thumbnailUrl}`);
  check(film.note ? html.includes('recording-note') : !html.includes('recording-note'), `${slug}: deposit note ${film.note ? 'missing' : 'shown on the wrong film'}`);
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
