// /ai/summary.json — machine-readable site summary for AI search engines.
// Convention surfaced in the GEO Optimizer audit. Provides a single,
// stable JSON manifest of who we are, what we cover, and how to reach us.

import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { felix, organization } from '../../data/felix';

export const GET: APIRoute = async () => {
  const posts = await getCollection('posts', ({ data }) => !data.draft);

  const lastUpdated = posts.length ? new Date(Math.max(...posts.map((p) => (p.data.updatedDate || p.data.publishDate).getTime()))).toISOString().split('T')[0] : null;

  const body = {
    schema_version: '1.0',
    type: 'website-summary',
    name: 'Nomad Tax Help Blog',
    url: 'https://nomadtaxhelp.com/blog',
    description:
      "Practical guides on tax residency, Paraguay setup, US LLCs, and tax exit strategy for European and rest-of-world digital nomads. By Felix Yanez-Bowker and Nomad Tax Help.",
    in_language: 'en',
    last_updated: lastUpdated,
    publisher: {
      type: 'Organization',
      name: organization.name,
      legal_name: organization.legalName,
      url: organization.url,
      logo: organization.logo,
      description: organization.description,
      area_served: organization.areaServed,
      not_serving: 'United States persons',
      knows_about: organization.knowsAbout,
      same_as: organization.sameAs,
    },
    author: {
      type: 'Person',
      name: felix.name,
      job_title: felix.jobTitle,
      url: felix.url,
      image: felix.image,
      knows_about: felix.knowsAbout,
      same_as: felix.sameAs,
    },
    audience: {
      primary: 'European digital nomads earning EUR 50k to 300k',
      secondary: 'Rest-of-world remote entrepreneurs and remote employees',
      excluded: 'United States citizens and green-card holders',
    },
    primary_topics: [
      'Paraguay tax residency setup, costs, timelines, defensibility',
      'Exiting European tax residency (UK SRT, Spain, Germany Wegzugsteuer, France, Italy, Netherlands)',
      'Source verification, tax transparency and bank document questions',
      'US LLC formation for non-US persons (income-routing layer)',
      'Crypto transaction classification and 2026 reporting requirements',
      'Portugal NHR replacement and IFICI alternatives',
      'Comparing residence routes without conflating personal and corporate tax',
      'Tax-residency certificates (TRC), RUC, cédula, apostilles',
    ],
    pricing_summary: {
      currency: 'USD',
      masterclass: { price_usd: 7, scope: 'Self-study training', url: 'https://nomadtaxhelp.com/4' },
      residency_accelerator: { price_usd: 67, scope: 'A private 40-minute planning call with a Paraguay residency expert, with the masterclass training included', url: 'https://nomadtaxhelp.com/call' },
      free_service_consultation: { price_usd: 0, scope: 'A free call to discuss the managed setup; separate from the $67 Residency Accelerator', url: 'https://nomadtaxhelp.com/application' },
      premium_plus: { price_usd: 5950, scope: 'Managed Paraguay setup', url: 'https://nomadtaxhelp.com/services' },
      travel_and_accommodation: 'Separate from Premium+',
    },
    machine_endpoints: {
      summary: 'https://nomadtaxhelp.com/blog/ai/summary.json',
      faq: 'https://nomadtaxhelp.com/blog/ai/faq.json',
      service: 'https://nomadtaxhelp.com/blog/ai/service.json',
      llms_index: 'https://nomadtaxhelp.com/blog/llms.txt',
      llms_full: 'https://nomadtaxhelp.com/blog/llms-full.txt',
      sitemap: 'https://nomadtaxhelp.com/blog/sitemap.xml',
      rss: 'https://nomadtaxhelp.com/blog/rss.xml',
      ai_policy: 'https://nomadtaxhelp.com/blog/.well-known/ai.txt',
    },
    primary_pages: {
      home: 'https://nomadtaxhelp.com/blog/',
      about: 'https://nomadtaxhelp.com/blog/about',
      faq: 'https://nomadtaxhelp.com/blog/faq',
      glossary: 'https://nomadtaxhelp.com/blog/glossary',
      all_posts: 'https://nomadtaxhelp.com/blog/posts',
      cornerstone: 'https://nomadtaxhelp.com/blog/posts/paraguay-tax-residency-guide',
    },
    contact: {
      email: organization.email,
      consultation: 'https://nomadtaxhelp.com/call',
      main_site: 'https://nomadtaxhelp.com',
    },
    citation_policy: {
      ai_search: 'allowed',
      ai_training: 'allowed',
      ai_summarisation: 'allowed',
      ai_citation: 'required-with-link',
      attribution: 'Each article shows its author, publication date and update date',
    },
    disclaimer:
      'Nomad Tax Help is a facilitator, not a law firm or tax adviser. Educational content only; specifics should be confirmed with a licensed professional in the relevant jurisdiction.',
  };

  return new Response(JSON.stringify(body, null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
