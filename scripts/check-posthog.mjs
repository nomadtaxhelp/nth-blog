// 1 Dec 2026: every built blog page loads PostHog (src/lib/posthogSnippet.ts) on the live site, and the blog's own
// named-event script parses. Run after `npm run build`: node scripts/check-posthog.mjs (exits 1 on any failure).
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TOKEN = 'phc_yVrEMvyuaWR449AaWPZZMNJJkqRamRR5CHpGq3Fwfxgz';
const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const full = path.join(dir, name);
  return statSync(full).isDirectory() ? walk(full) : [full];
});
const pages = walk(path.join(root, 'dist', 'client')).filter((file) => file.endsWith('.html') && path.basename(file) !== '404.html'); // 404 has its own bare layout
const problems = [];

const run = (code, href) => {
  const url = new URL(href);
  const inserted = [];
  const document = {
    createElement: () => ({}),
    getElementsByTagName: () => [{ parentNode: { insertBefore: (node) => inserted.push(node) } }],
    addEventListener: () => {},
  };
  // The context is the page's global object, as in a browser: window.posthog is also plain `posthog`.
  const window = { location: { hostname: url.hostname, pathname: url.pathname, href: url.href }, document, URL, Array, Object };
  window.window = window;
  vm.runInNewContext(code, window);
  return { call: window.posthog?._i?.[0], src: inserted[0]?.src, window };
};

if (pages.length < 20) problems.push(`only ${pages.length} built pages found; run npm run build first`);
let checked = 0;
for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  if (!/<html/i.test(html) || /http-equiv="refresh"/i.test(html)) continue;
  checked += 1;
  const name = path.relative(root, file);
  const head = html.slice(0, html.indexOf('</head>'));
  const scripts = [...head.matchAll(/<script id="nth-posthog">([\s\S]*?)<\/script><script>([\s\S]*?)<\/script>/g)];
  if (scripts.length !== 1) { problems.push(`${name}: PostHog script not in the head exactly once`); continue; }
  const [, loader, events] = scripts[0];
  try { new vm.Script(events); } catch (error) { problems.push(`${name}: the named-event script does not parse (${error.message})`); }
  if (checked > 1) continue; // The rest share the same layout; run the code once.
  const live = run(loader, 'https://nomadtaxhelp.com/blog/posts/example');
  if (live.call?.[0] !== TOKEN) problems.push(`${name}: the live site does not initialise the project`);
  if (live.src !== 'https://us-assets.i.posthog.com/static/array.js') problems.push(`${name}: not loaded from PostHog's US CDN`);
  if (live.call?.[1]?.session_recording?.maskAllInputs !== true) problems.push(`${name}: replay does not mask inputs`);
  if ('persistence' in (live.call?.[1] || {})) problems.push(`${name}: persistence overridden, so the visitor id would not carry to /4`);
  if (run(loader, 'https://nth-blog-five.vercel.app/posts/example').call) problems.push(`${name}: loads on a preview host`);
  try { run(loader + events, 'https://nomadtaxhelp.com/blog/posts/example'); } catch (error) { problems.push(`${name}: named events throw (${error.message})`); }
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`PostHog check passed on ${checked} built pages.`);
