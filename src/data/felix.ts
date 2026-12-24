import companyRecord from './company-record.json';

export { companyRecord };
// Centralised author + organisation entity data.
// Used across JSON-LD schemas, About page, post bios, and llms.txt.

export const felix = {
  name: 'Felix Yanez-Bowker',
  givenName: 'Felix',
  familyName: 'Yanez-Bowker',
  jobTitle: 'Co-Founder, Nomad Tax Help',
  description:
    'Felix helps digital nomads and remote entrepreneurs build legal, low-tax setups via Paraguay tax residency and US LLC formation.',
  image: 'https://nomadtaxhelp.com/blog/images/felix.png',
  url: 'https://nomadtaxhelp.com/felix-yanez-bowker', // the same page the company record gives for him
  email: 'hello@nomadtaxhelp.com',
  knowsAbout: [
    'Tax residency',
    'Paraguay residency',
    'Territorial taxation',
    'Digital nomad tax planning',
    'US LLC formation for non-US persons',
    'OECD Common Reporting Standard',
    'UK Statutory Residence Test',
    'EU exit tax rules',
    'Cross-border tax structuring',
  ],
  sameAs: [
    'https://www.linkedin.com/in/felix-yanez-bowker-b23270252/',
    'https://felixyanez.substack.com/',
    'https://fascinated-princess-801.notion.site/About-Me-54522f72ef6a470aa87711bb889cd30c',
  ],
};

// The company record every page prints: the same file, word for word, in the main site and the funnels project
// (src/data/company-record.json in all three). src/integrations/profile-check.mjs fails the build when a page's record
// changes or drops a line of it. The blog adds who we work with and what we write about.
export const organization = {
  ...companyRecord,
  areaServed: 'Worldwide (excluding United States persons)',
  knowsAbout: [
    'Paraguay tax residency',
    'Territorial taxation',
    'US LLC formation for non-residents',
    'Tax exit strategy',
    'Digital nomad compliance',
  ],
};

export const blogSite = {
  name: 'Nomad Tax Help Blog',
  url: 'https://nomadtaxhelp.com/blog',
  description:
    'Practical guides on tax residency, Paraguay setup, US LLCs, and tax exit strategy for European and rest-of-world digital nomads.',
  inLanguage: 'en',
};
