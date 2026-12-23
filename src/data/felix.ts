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
  url: 'https://nomadtaxhelp.com/blog/about',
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

export const organization = {
  name: 'Nomad Tax Help',
  legalName: 'Nomad Help LLC',
  alternateName: 'NomadTaxHelp',
  disambiguatingDescription:
    'Nomad Tax Help (nomadtaxhelp.com) is an education and facilitation company for Paraguay residency, co-founded by Felix Yanez-Bowker. It is not a tax or legal adviser and works with licensed partners on the ground.',
  url: 'https://nomadtaxhelp.com',
  logo: 'https://nomadtaxhelp.com/nomad-tax-help-icon.svg',
  description:
    'Paraguay residency education and practical setup coordination for digital nomads, remote workers and travelling founders.',
  email: 'hello@nomadtaxhelp.com',
  areaServed: 'Worldwide (excluding United States persons)',
  knowsAbout: [
    'Paraguay tax residency',
    'Territorial taxation',
    'US LLC formation for non-residents',
    'Tax exit strategy',
    'Digital nomad compliance',
  ],
  // The same six as the main site (src/lib/pageSchema.ts there). src/integrations/profile-check.mjs fails the build
  // when a page's organisation record differs.
  sameAs: [
    'https://www.instagram.com/nomadtaxhelp_/',
    'https://www.linkedin.com/company/nomad-tax-help/',
    'https://www.facebook.com/profile.php?id=61584571485302',
    'https://www.trustpilot.com/review/nomadtaxhelp.com',
    'https://x.com/nomadtaxhelp',
    'https://www.youtube.com/@nomad-tax-help',
  ],
};

export const blogSite = {
  name: 'Nomad Tax Help Blog',
  url: 'https://nomadtaxhelp.com/blog',
  description:
    'Practical guides on tax residency, Paraguay setup, US LLCs, and tax exit strategy for European and rest-of-world digital nomads.',
  inLanguage: 'en',
};
