// The two offers every guide ends on (Fran, 23 Dec 2026): our team does it, or you learn to do it.
// Guides about getting residency, its cost or who to hire lead with the setup. Tax and comparison guides lead with the masterclass.
export const setup = {
  href: 'https://nomadtaxhelp.com/paraguay-setup',
  title: 'Have our team do it for you',
  text: "Get a fully done-for-you Paraguay residency setup. We take care of your residency, ID card, tax number, US company and bank applications. Our team meets you at the airport and stays with you at every appointment. It's $5,950, with the government fees for your temporary residency included. If Paraguay refuses your residency after we've validated your documents, you get 120% back.",
  short: 'A fully done-for-you setup: your residency, ID card, tax number, US company and bank applications, with our team beside you in Paraguay.',
  button: 'See the done-for-you setup',
  label: 'Done-for-you setup',
};
export const masterclass = {
  href: 'https://nomadtaxhelp.com/4',
  title: 'Do it yourself',
  text: 'The $7 Paraguay masterclass shows you how to set up your residency yourself, step by step.',
  short: 'The $7 Paraguay masterclass shows you how, step by step.',
  button: 'Get the $7 masterclass',
  label: '$7 masterclass',
};

const masterclassFirst = new Set([
  'bank-tax-residency-self-certification-paraguay', 'best-tax-residency-digital-nomads', 'can-digital-nomads-be-tax-resident-nowhere',
  'digital-nomad-taxes', 'dual-tax-residency-tie-breaker', 'european-nomad-tax-playbook', 'foreign-owned-us-llc-first-year-filings',
  'leaving-the-netherlands-tax-residency', 'leaving-the-uk-tax-checklist', 'paraguay-crypto-tax-residency', 'paraguay-foreign-income-tax',
  'paraguay-vs-dubai-tax-residency', 'paraguay-vs-georgia-tax-residency', 'paraguay-vs-panama-tax-residency', 'portugal-nhr-replacement-2026',
  'remote-worker-take-home-pay-by-country', 'uk-split-year-treatment-when-leaving', 'uk-statutory-residence-test',
]);

export function choices(pathname: string) {
  const slug = pathname.replace(/\/$/, '').split('/').pop() ?? '';
  return masterclassFirst.has(slug) ? [masterclass, setup] : [setup, masterclass];
}
