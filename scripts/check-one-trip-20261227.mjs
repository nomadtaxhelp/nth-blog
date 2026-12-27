// 27 Dec 2026 (Fran): with our team it is one trip to set it up, then one visit a year. Fails if a built page counts two
// trips for our service again. Run after a build: node scripts/check-one-trip-20261227.mjs
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = existsSync('dist/client') ? 'dist/client' : 'dist';
const files = readdirSync(dir, { recursive: true }).filter((file) => /\.(html|txt|md|csv|xml)$/.test(file) && !file.startsWith('videos/'));
const ours = "(?:with us|with our team|our (?:full )?setup|our (?:full )?service|Nomad Tax Help)";
const two = "(?:two|2|both|zwei|twee)(?: [\\w-]+)? (?:trips|visits|Reisen|reizen)";
const wrong = [
  new RegExp(`\\b${two}\\b[^.|\\n]{0,60}\\b${ours}`, 'i'), new RegExp(`\\b${ours}\\b[^.|\\n]{0,60}\\b${two}\\b`, 'i'),
  /\btwo (?:with|if) (?:us|our team|we)\b/i, /\band with us two\b/i, /\bwith us(?: it takes|, it is| it is| it['’]s) two\b/i,
  /\bzweimal mit (?:uns|unserem)\b/i, /\btwee keer met (?:ons|ons team)\b/i, /Trips: Two for the full setup/i, /\b(?:two trips|2 trips) instead of (?:the )?three\b/i,
];
const problems = [];
let pages = 0;
for (const file of files) {
  pages++;
  const words = readFileSync(join(dir, file), 'utf8').replace(/<(script|style)(?![^>]*ld\+json)[\s\S]*?<\/\1>/g, ' ').replace(/<\/(p|li|td|th|h\d|div|dd|dt)>/g, ' | ')
    .replace(/<[^>]+>/g, '').replace(/&#39;|&#x27;/g, "'").replace(/\*\*/g, '').replace(/[ \t]+/g, ' ');
  for (const rule of wrong) { const hit = words.match(rule); if (hit) problems.push(`${file}: "${words.slice(Math.max(0, hit.index - 40), hit.index + 120).replace(/\s+/g, ' ')}"`); }
}
if (!pages) problems.push('no built pages found, build first');
if (problems.length) { console.error(`one trip: ${problems.length} problems\n${problems.join('\n')}`); process.exit(1); }
console.log(`one trip: ${pages} built files, none counts two trips for our service`);
