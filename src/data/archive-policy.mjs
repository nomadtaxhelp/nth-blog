// The six topic pages search engines may list (24 Dec 2026): each lists more than five posts. Every other tag page lists
// five or fewer, so it stays open to visitors, with its links followed, but is noindex and out of the sitemap.
// Add a tag here when its page has grown past five posts.
const indexedTags = new Set(['paraguay', 'tax-residency', 'digital-nomads', 'comparison', 'tax-exit', 'nomad-setup']);
export const navigationOnly = (tag) => Boolean(tag) && !indexedTags.has(tag);
