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
  'paraguay-vs-andorra-tax-residency', 'paraguay-vs-malta-tax-residency', 'paraguay-vs-portugal-tax-residency',
  'paraguay-vs-costa-rica-tax-residency', 'paraguay-vs-cyprus-tax-residency', 'paraguay-vs-malaysia-tax-residency', 'paraguay-vs-mexico-residency', 'paraguay-vs-thailand-tax-residency',
  'paraguay-vs-uruguay-tax-residency', 'paraguay-vs-dubai-for-british-expats', 'dubai-vs-georgia-vs-paraguay-tax-residency', 'alternatives-to-dubai-tax-residency',
  'easiest-countries-to-get-residency', 'easiest-residency-in-latin-america', 'low-tax-countries-for-uk-citizens', 'territorial-tax-countries',
  'tax-residency-without-living-there', 'perpetual-traveler-flag-theory', 'paraguay-crs-bank-reporting', 'paraguay-tax-residency-remote-employee',
  'remote-worker-take-home-pay-by-country', 'uk-split-year-treatment-when-leaving', 'uk-statutory-residence-test', 'where-is-your-company-taxed-while-you-travel',
]);

// Proof inside the setup offer (23 Dec 2026): the approval line and one client story that fits the guide.
// Each link says only what that client says at /reviews. None of the five talks about a bank, crypto, family or tax
// result, so those guides link to all the reviews.
export const approval = '100% approval rate so far.';
const reviews = 'https://nomadtaxhelp.com/reviews';
const stories = {
  joel: { href: `${reviews}/joel`, label: 'Watch why Joel swapped his Dubai setup for Paraguay' },
  steve: { href: `${reviews}/steve`, label: 'Watch how Steve prepared his papers while living in Portugal' },
  luka: { href: `${reviews}/luka`, label: 'Watch Luka describe his appointments in Asunción' },
  miri: { href: `${reviews}/miri`, label: 'Watch Miri on planning for herself and her company with Felix' },
  all: { href: reviews, label: 'Watch our clients describe it on camera' },
};
const storyFor: Record<string, keyof typeof stories> = {
  'best-tax-residency-digital-nomads': 'joel',
  'maintaining-paraguay-residency': 'joel',
  'paraguay-vs-dubai-tax-residency': 'joel',
  'paraguay-vs-dubai-for-british-expats': 'joel',
  'alternatives-to-dubai-tax-residency': 'joel',
  'dubai-vs-georgia-vs-paraguay-tax-residency': 'joel',
  'european-nomad-tax-playbook': 'steve',
  'paraguay-residency-requirements': 'steve',
  'paraguay-residency-uk-documents': 'steve',
  'paraguay-vs-portugal-tax-residency': 'steve',
  'portugal-nhr-replacement-2026': 'steve',
  'paraguay-digital-nomad-visa': 'luka',
  'paraguay-residency-days-and-timeline': 'luka',
  'paraguay-residency-diy-vs-agency': 'luka',
  'paraguay-residency-providers-compared': 'luka',
  'paraguay-tax-residency-guide': 'luka',
  'foreign-owned-us-llc-first-year-filings': 'miri',
  'paraguay-residency-us-llc': 'miri',
  'paraguay-residency-agency-saas-founders': 'miri',
  'paraguay-residency-ecommerce-sellers': 'miri',
  'paraguay-tax-residency-estonian-company': 'miri',
  'paraguay-company-vs-foreign-company': 'miri',
  'uk-to-paraguay-tax-residency': 'miri',
  'where-is-your-company-taxed-while-you-travel': 'miri',
};

const slugOf = (pathname: string) => pathname.replace(/\/$/, '').split('/').pop() ?? '';

export function clientStory(pathname: string) {
  return stories[storyFor[slugOf(pathname)] ?? 'all'];
}

export function choices(pathname: string) {
  const slug = slugOf(pathname);
  return masterclassFirst.has(slug) ? [masterclass, setup] : [setup, masterclass];
}
