// Breadcrumb data for a page under /blog: breadcrumb(['Free resources', '/blog/resources'], ...), from the blog's front
// page down to the page itself.
export const breadcrumb = (...trail: [name: string, path: string][]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [['Blog', '/blog'], ...trail].map(([name, path], index) => ({
    '@type': 'ListItem', position: index + 1, name, item: `https://nomadtaxhelp.com${path}`,
  })),
});
