// The two topic pages search engines may list (24 Dec 2026): the only two of the six longest that Google had shown to
// anyone since September, each with a written introduction (sections in topic-reading.ts). Every other tag page stays
// open to visitors, with its links followed, but is noindex and out of the sitemap.
const indexedTags = new Set(['tax-residency', 'digital-nomads']);
export const navigationOnly = (tag) => Boolean(tag) && !indexedTags.has(tag);
// The reading paths on the front page: the six topics with more than five guides.
export const readingPaths = new Set(['paraguay', 'tax-residency', 'digital-nomads', 'comparison', 'tax-exit', 'nomad-setup']);
