// 27 Dec 2026: every built blog page sends one page view to our own visit records (script nth-visit in
// src/components/layout/BaseLayout.astro) under an address the receiver accepts, only from the live site, never for our
// team, tests or automated browsers, and without touching the ids and sources the masterclass app keeps (its visitor id
// goes to Meta). Run after a build: node scripts/check-blog-visits.mjs (exits 1 on any failure). Nothing is sent.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist', 'client');
const walk = (dir) => readdirSync(dir).flatMap((name) => { const full = path.join(dir, name); return statSync(full).isDirectory() ? walk(full) : [full]; });
// The same rule as shared/blogVisit.ts in the nomad-zero-tax repo.
const ACCEPTED = /^\/(?:blog(?:\/[a-z0-9-]{1,120}){0,3}|(?:de|nl)\/[a-z0-9-]{1,120})$/;
let code, checked = 0;
for (const file of walk(dist)) {
  if (!file.endsWith('.html') || path.basename(file) === '404.html') continue; // The bare 404 is not a page someone read.
  const html = readFileSync(file, 'utf8');
  if (!/<html/i.test(html) || /http-equiv="refresh"/i.test(html)) continue;
  const name = path.relative(dist, file);
  const found = [...html.matchAll(/<script id="nth-visit">([\s\S]*?)<\/script>/g)];
  assert.equal(found.length, 1, `${name}: the visit script is on the page ${found.length} times`);
  const page = '/' + name.replace(/(?:\/?index)?\.html$/, '');
  const address = /^\/(?:de|nl)\//.test(page) ? page : `/blog${page}`.replace(/\/$/, '');
  assert.match(address, ACCEPTED, `${address}: the receiver would refuse this address`);
  code = found[0][1]; checked += 1;
}
assert.ok(checked > 50, `only ${checked} built pages`);

const APP_ID = 'visitor_app-0000-0001';
const visit = ({ url = 'https://nomadtaxhelp.com/blog/posts/example', referrer = '', local = {}, cookie = '', webdriver = false, blocked = false, prerendering = false } = {}) => {
  const requests = [], on = {}, session = {};
  const store = (values) => ({ getItem: (key) => values[key] ?? null, setItem: (key, value) => { values[key] = String(value); } });
  const page = { URL, URLSearchParams, RegExp, Date, Math, JSON, crypto, navigator: { webdriver }, location: new URL(url),
    document: { referrer, cookie, prerendering, addEventListener: (type, run) => { on[type] = run; } },
    addEventListener: (type, run) => { on[type] = run; }, requestIdleCallback: (run) => { page.idle = run; },
    fetch: (to, init) => { requests.push({ to, ...init, body: JSON.parse(init.body) }); return Promise.reject(new Error('offline')); } };
  page.window = page;
  for (const [name, values] of [['localStorage', local], ['sessionStorage', session]]) Object.defineProperty(page, name, { get() { if (blocked) throw new Error('blocked'); return store(values); } });
  vm.runInNewContext(code, page);
  assert.equal(requests.length, 0, 'nothing is sent before the page has loaded');
  return { requests, on, page, local, session };
};
const loaded = (options) => { const run = visit(options); run.on.load(); assert.equal(run.requests.length, 0); run.page.idle(); run.on.pagehide(); return run; };

const first = loaded({ url: 'https://nomadtaxhelp.com/blog/posts/example/?utm_source=chatgpt.com&email=a@b.c', referrer: 'https://www.google.com/search?q=private' });
assert.equal(first.requests.length, 1, 'one page view, once');
const { body, ...request } = first.requests[0];
assert.equal(request.to, '/api/funnel-track');
assert.deepEqual([body.eventType, body.pagePath], ['blog_page_view', '/blog/posts/example']);
assert.deepEqual(body.attribution, { latest: { utm_source: 'chatgpt.com', referrer: 'https://www.google.com/search' } });
assert.deepEqual(Object.keys(body).sort(), ['attribution', 'browserSessionId', 'eventId', 'eventType', 'pagePath', 'visitorId']);
assert.match(body.eventId, /^page_[A-Za-z0-9-]{8,150}$/);
assert.match(body.browserSessionId, /^session_[A-Za-z0-9-]{8,150}$/);
// The reader's id is the blog's own, kept for the next visit; none of the app's keys is written.
assert.deepEqual(first.local, { 'nth-blog-visitor-id-v1': body.visitorId });
assert.deepEqual(Object.keys(first.session), ['nth-blog-session-id-v1']);
assert.equal(loaded({ local: { ...first.local } }).requests[0].body.visitorId, body.visitorId);
// Someone the app already knows keeps the app's id, read from either place, and nothing is written.
const known = loaded({ local: { 'nth-visitor-id-v1': APP_ID } });
assert.equal(known.requests[0].body.visitorId, APP_ID);
assert.deepEqual(known.local, { 'nth-visitor-id-v1': APP_ID });
const byCookie = loaded({ cookie: `_fbp=fb.1.2.3; nth_visitor_id_v1=${APP_ID}` });
assert.equal(byCookie.requests[0].body.visitorId, APP_ID);
assert.deepEqual(byCookie.local, {});
assert.equal(byCookie.page.document.cookie, `_fbp=fb.1.2.3; nth_visitor_id_v1=${APP_ID}`);
assert.equal(loaded({ blocked: true }).requests.length, 1, 'a browser that blocks storage is still counted');
const quick = visit(); quick.on.pagehide();
assert.equal(quick.requests.length, 1, 'a reader who leaves before the page has loaded is counted');
const early = visit({ prerendering: true }); early.on.load(); early.page.idle(); early.on.pagehide();
assert.equal(early.requests.length, 0, 'a page the browser prepared but nobody opened is not counted');
for (const [why, options] of [
  ['a preview', { url: 'https://nth-blog-five.vercel.app/blog/posts/example' }], ['a local build', { url: 'http://localhost:4321/blog/posts/example' }],
  ['an automated browser', { webdriver: true }], ['our team', { local: { nth_ga4_internal: '1' } }],
  ...['qa', 'test', 'preview', 'nth_qa'].map((key) => [`?${key}`, { url: `https://nomadtaxhelp.com/blog?${key}=1` }]),
]) assert.equal(loaded(options).requests.length, 0, `${why} is not counted`);
assert.doesNotMatch(code, /fbq|_fb[cp]|facebook|gtag|dataLayer|posthog|nth-landing|nth-attribution/, 'the visit script touches nothing of Meta, Google, PostHog or the stored sources');
console.log(`blog visits: ${checked} pages send one page view each to our own records; staff, tests, previews and automated browsers send none`);
