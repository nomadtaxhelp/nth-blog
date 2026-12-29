import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';
import { companyRecord } from '../data/felix';

// A plain list of links. No prices (they go out of date here unseen) and no lines telling a reader how to cite or
// describe us (24 Dec 2026).
const categoryLabels: Record<string, string> = {
  paraguay: 'Paraguay residency',
  'tax-residency': 'Tax residency and leaving your country',
  'us-llc': 'US LLC',
};

export const GET: APIRoute = async () => {
  const posts = (await getCollection('posts', ({ data }) => !data.draft))
    .sort((a, b) => b.data.publishDate.getTime() - a.data.publishDate.getTime());
  const guides = [...new Set(posts.map((post) => post.data.category))].map((category) => [
    `## Guides: ${categoryLabels[category] ?? category}`,
    '',
    ...posts.filter((post) => post.data.category === category)
      .map(({ data }) => `- [${data.title}](https://nomadtaxhelp.com/blog/posts/${data.slug})`),
  ].join('\n')).join('\n\n');

  const body = `# Nomad Tax Help Blog

> Guides on Paraguay residency, tax residency and US LLCs. ${companyRecord.description}

## Main pages

- [Nomad Tax Help](https://nomadtaxhelp.com)
- [Paraguay residency: the main guide](https://nomadtaxhelp.com/paraguay-residency)
- [Services](https://nomadtaxhelp.com/services)
- [Client reviews](https://nomadtaxhelp.com/reviews)
- [Paraguay Residency Masterclass](https://nomadtaxhelp.com/4)
- [Done-for-you Paraguay residency setup](https://nomadtaxhelp.com/paraguay-setup)
- [Do it yourself: the Paraguay masterclass](https://nomadtaxhelp.com/4)
- [Paraguay residency for digital nomads](https://nomadtaxhelp.com/paraguay-residency-for-digital-nomads)
- [Paraguay residency for founders](https://nomadtaxhelp.com/paraguay-residency-for-founders)
- [Country guides](https://nomadtaxhelp.com/country-guides)
- [Paraguay FAQs](https://nomadtaxhelp.com/paraguay-faqs)
- [About Felix and Nomad Tax Help](https://nomadtaxhelp.com/blog/about)
- [Blog FAQ](https://nomadtaxhelp.com/blog/faq)
- [Glossary](https://nomadtaxhelp.com/blog/glossary)
- [Free resources](https://nomadtaxhelp.com/blog/resources)

${guides}

## Other formats

- [All guides in one text file](https://nomadtaxhelp.com/blog/llms-full.txt)
- [RSS feed](https://nomadtaxhelp.com/blog/rss.xml)
- [Site summary (JSON)](https://nomadtaxhelp.com/blog/ai/summary.json)
- [Service (JSON)](https://nomadtaxhelp.com/blog/ai/service.json)
- [FAQ (JSON)](https://nomadtaxhelp.com/blog/ai/faq.json)
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
