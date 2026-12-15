// 15 Dec 2026 (client folder reports/2026-12-15-thank-you-video/IPHONE-FILM-FAULT.md, Round three and "Other repos"):
// no film opens with a subtitles or captions <track src>. WebKit hands such a track to the phone's own player as the
// film opens, and some iPhones on iOS 27 then refuse the whole film with error 4 (WebKit bug 328772); the main site's
// classroom lesson 1 and booked-call film failed that way on real iPhones. The guide film (src/components/post/
// GuideVideo.astro) now adds its English captions by script once the film is open (src/lib/scriptTextTrack.ts), and
// a film that fails or stops loading says so and can be tried again (src/lib/filmGuard.ts). Every film in
// public/videos is checked against the phone-safe bar (scripts/filmCompat.ts; needs ffprobe, skipped without it).
// Run after `npm run build`: node scripts/check-film-tracks.mjs (exits 1 on any failure). Needs Node 22.18 or later
// (it imports TypeScript files directly).
import { execFileSync } from 'node:child_process';
import { closeSync, existsSync, openSync, readFileSync, readSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseWebVtt } from '../src/lib/webVttCues.ts';
import { filmCompatProblems, moovBeforeMdat } from './filmCompat.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const problems = [];
const check = (ok, message) => { if (!ok) problems.push(message); };
const walk = (dir, test, out = []) => {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const file = path.join(dir, name);
    if (statSync(file).isDirectory()) walk(file, test, out);
    else if (test(name)) out.push(file);
  }
  return out;
};
const HANDED_OVER = /^(subtitles|captions|descriptions|forced)$/;
const KIND = /\bkind\s*=\W{0,3}([a-z]+)/;
const handedOverTracks = (text) => [...text.matchAll(/<track\b([^>]*)>/g)].filter(([, attrs]) =>
  /\bsrc\s*=/.test(attrs) && HANDED_OVER.test((KIND.exec(attrs)?.[1] || 'subtitles').toLowerCase())).map(([tag]) => tag);

// The rule finds the track the guide film had, and leaves the ones that play.
check(handedOverTracks('<track kind="captions" src={video.captions} srclang="en" label="English" />').length === 1, 'rule: misses the old captions track');
check(handedOverTracks('<track kind="chapters" src="/c.vtt">').length === 0 && handedOverTracks('<track kind="captions">').length === 0, 'rule: flags a track that is never handed over');

// No source file and no built page carries one.
const sources = walk(path.join(root, 'src'), (name) => /\.(astro|mdx?|tsx?|jsx?|html)$/.test(name));
const pages = walk(path.join(root, 'dist'), (name) => name.endsWith('.html'));
for (const file of [...sources, ...pages]) {
  const text = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  for (const tag of handedOverTracks(text)) problems.push(`${path.relative(root, file)}: ${tag}`);
}

// The guide film still offers its English captions, added by script, and the guard is on its page.
const slug = 'paraguay-vs-dubai-tax-residency';
const built = path.join(root, `dist/client/posts/${slug}/index.html`);
if (!existsSync(built)) problems.push(`${slug}: page not built (run npm run build first)`);
else {
  const html = readFileSync(built, 'utf8');
  check(/<video[^>]*data-captions="https:\/\/nomadtaxhelp\.com\/blog\/videos\/paraguay-dubai-decision\.vtt"/.test(html), `${slug}: the film does not name its captions file for the script`);
  check(/<video[^>]*\bplaysinline\b/.test(html), `${slug}: the film is not inline on iPhones`);
  const scripts = [...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map(([, src]) => src);
  const bundled = scripts.map((src) => path.join(root, 'dist/client', src.replace(/^\/blog\//, '/'))).filter(existsSync).map((file) => readFileSync(file, 'utf8')).join('\n')
    + [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(([, body]) => body).join('\n');
  check(bundled.includes('This video did not load.') && bundled.includes('addTextTrack'), `${slug}: the film guard or the script captions are not on the page`);
}
const vtt = readFileSync(path.join(root, 'public/videos/paraguay-dubai-decision.vtt'), 'utf8');
check(parseWebVtt(vtt).length >= 5, 'paraguay-dubai-decision.vtt: fewer than 5 cues read');

// The captions of a preload="none" film (its loadstart came before the script) are fetched when it is played, go on
// once it has its metadata (offered, not shown), and come off while a new film opens on the element.
{
  class FakeCue { constructor(start, end, text) { Object.assign(this, { startTime: start, endTime: end, text }); } }
  const saved = { window: globalThis.window, fetch: globalThis.fetch };
  globalThis.window = { VTTCue: FakeCue };
  const asked = [];
  globalThis.fetch = async (url) => { asked.push(url); return { ok: true, text: async () => vtt }; };
  let track = null;
  const video = Object.assign(new EventTarget(), { readyState: 0, networkState: 1,
    addTextTrack: (kind, label, language) => (track = { kind, label, language, mode: 'disabled', cues: [], addCue(c) { this.cues.push(c); }, removeCue(c) { this.cues.splice(this.cues.indexOf(c), 1); } }) });
  try {
    const { captionsByScript } = await import('../src/lib/scriptTextTrack.ts');
    captionsByScript(video, '/blog/videos/paraguay-dubai-decision.vtt');
    check(asked.length === 0, 'captions: fetched before the film was played');
    video.dispatchEvent(new Event('play'));
    await new Promise((resolve) => setTimeout(resolve, 0));
    check(asked.length === 1, 'captions: not fetched when the film was played');
    check(track === null, 'captions: a text track before the film has its metadata');
    video.readyState = 1;
    video.dispatchEvent(new Event('loadedmetadata'));
    check(track?.kind === 'captions' && track.mode === 'hidden' && track.cues.length >= 5, `captions: not on (hidden, offered) once the film is open: ${JSON.stringify(track && { kind: track.kind, mode: track.mode, cues: track.cues.length })}`);
    video.readyState = 0;
    video.dispatchEvent(new Event('loadstart'));
    check(track?.mode === 'disabled', 'captions: still on while a new film opens');
  } finally {
    globalThis.window = saved.window;
    globalThis.fetch = saved.fetch;
  }
}

// Every film the blog serves meets the phone-safe bar.
let ffprobe = true;
try { execFileSync('ffprobe', ['-version'], { stdio: 'ignore' }); } catch { ffprobe = false; }
if (!ffprobe) console.log('ffprobe missing: film files not checked');
else for (const file of walk(path.join(root, 'public'), (name) => /\.(mp4|m4v|mov|webm)$/i.test(name))) {
  const streams = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', file], { encoding: 'utf8', timeout: 60_000 })).streams;
  const fd = openSync(file, 'r');
  const head = Buffer.alloc(65536);
  const read = readSync(fd, head, 0, head.length, 0);
  closeSync(fd);
  for (const problem of filmCompatProblems({ streams, moovFirst: moovBeforeMdat(new Uint8Array(head.subarray(0, read))) })) problems.push(`${path.relative(root, file)}: ${problem}`);
}

if (problems.length) {
  console.error(`check-film-tracks: ${problems.length} problem(s)\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log('check-film-tracks: ok');
