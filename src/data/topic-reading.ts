type ReadingGuide = {
  title: string;
  introduction: string;
  description?: string; // for search results: 160 characters at most, on the two topics search engines may list
  sections?: { heading: string; text: string }[]; // the written introduction of those two; the text is HTML
  articles: Record<string, string>;
};

export const readingGuides: Record<string, ReadingGuide> = {
  ruc: {
    title: 'Which Paraguayan tax document is your bank asking for?',
    introduction: 'Start with the wording of the request. If your bank wants an identification number, a signed declaration or an official certificate covering a particular period, you may need three different records.',
    articles: {
      'paraguay-residency-ruc-tax-certificate': 'Identify the document and the office that issues it before making an appointment.',
      'bank-tax-residency-self-certification-paraguay': 'Work through the individual self-certification form, including a pending tax number or more than one country of tax residence.',
      'paraguay-residency-banking': 'Prepare identity, address and business-activity evidence for a personal or company account.',
      'paraguay-crs-bank-reporting': 'See which country a bank reports your account to, and when Paraguay is due to start.',
    },
  },
  uk: {
    title: 'Leaving the UK and preparing for Paraguay',
    introduction: 'If your next tax return, your job or company and your Paraguay application all depend on the same move, it helps to divide the work. Pick the guide for the decision you need to make first.',
    articles: {
      'leaving-the-uk-tax-checklist': 'Start here for your departure date, HMRC notification and records of UK income.',
      'uk-split-year-treatment-when-leaving': 'Check the three departure cases if you moved during the tax year.',
      'uk-statutory-residence-test': 'Work through the residence tests and the UK ties table for each tax year.',
      'paraguay-residency-for-british-citizens': 'See the papers, the visa answer, the cost in pounds and a calendar for a British passport.',
      'uk-to-paraguay-tax-residency': 'Follow the UK tax side as an employee, a freelancer or the owner of a limited company, with a worked timeline.',
      'paraguay-residency-uk-documents': 'Prepare your UK police record, birth certificate and apostilles before the Paraguay trip.',
      'british-expats-in-paraguay': 'Plan to live there: UK bank accounts, the State Pension, health care and prices in pounds.',
      'paraguay-vs-dubai-for-british-expats': 'Compare the two on UK pensions, dividends and days, with and without a tax treaty.',
      'low-tax-countries-for-uk-citizens': 'Still choosing? See what nine places leave you from £50,000 of income.',
    },
  },
  'tax-exit': {
    title: 'How to document a change of tax residence',
    description: 'Guides to ending tax residence in the UK, the Netherlands, Germany, Spain, France or Australia: which office to tell, when, and what proof to keep.',
    introduction: 'A municipality, tax authority and bank can each ask a different question about the same move. Start with the authority where you last lived, then work out what evidence will explain your new position.',
    articles: {
      'leaving-the-netherlands-tax-residency': 'Follow the Dutch process for the population register and the departure-year return.',
      'leaving-the-uk-tax-checklist': 'Use the UK checklist to record departure, subsequent visits and workdays.',
      'moving-from-germany-to-paraguay': 'Leaving Germany: the flat you keep, the exit tax and the ten-year rule.',
      'moving-from-spain-to-paraguay': 'Leaving Spain: the 183-day rule, the treaty with Paraguay and the exit tax.',
      'moving-from-the-netherlands-to-paraguay': 'Leaving the Netherlands: the papers, the order, your clients and your BV.',
      'moving-from-france-to-paraguay': 'Leaving France: the four tests, the 25% on French clients and the exit tax.',
      'moving-from-australia-to-paraguay': 'Leaving Australia: why a permit is not enough, and what happens to shares, a home and super.',
      'can-digital-nomads-be-tax-resident-nowhere': 'See what changes if you keep travelling instead of settling immediately.',
      'bank-tax-residency-self-certification-paraguay': 'Match the answer about your tax residence to what a bank asks you to declare.',
      'uk-split-year-treatment-when-leaving': 'Check the three HMRC departure cases if you left the UK partway through the tax year.',
    },
  },
  cost: {
    title: 'How to budget for residency in Paraguay',
    introduction: 'A package quote is only part of the budget. Use these guides to price the documents and trips, then decide which appointments or paperwork you want someone to handle.',
    articles: {
      'paraguay-tax-residency-cost-2026': 'Start with the government charges, service options and costs to budget for separately.',
      'paraguay-residency-days-and-timeline': 'Work out when you would travel and where waiting for a document could affect your travel budget.',
      'paraguay-residency-diy-vs-agency': 'Compare what you would arrange yourself with the work included in a managed service.',
      'paraguay-residency-without-investment': 'Check what you do not have to pay: the old bank deposit, an investment or a property.',
      'living-in-paraguay': 'Price a month in Asunción, the cash to move into a flat and a private health plan, if you may want to live there too.',
      'paraguay-residency-providers-compared': 'See what 22 providers publish on price, trips, RUC, tax certificates and banking, checked on their own sites.',
    },
  },
  crypto: {
    title: 'Paraguay residency for people who hold or trade crypto',
    introduction: 'If you still hold assets bought before you moved, start with their transaction history. Then check where your other income comes from and what documents a bank may ask to see when you move funds.',
    articles: {
      'paraguay-crypto-tax-residency': 'Read this first if you are preparing for a sale or putting together your transaction file.',
      'paraguay-foreign-income-tax': 'Use this when you also earn fees or provide services and need to distinguish that income from an investment.',
      'paraguay-residency-banking': 'Read the evidence checklist before you approach a bank or transfer proceeds.',
    },
  },
  'digital-nomads': {
    title: 'Tax and residency guides for digital nomads',
    description: 'Where digital nomads pay tax, which residency suits constant travel, and what you keep of a salary in 34 countries. Start with your situation.',
    introduction: 'Digital nomads pay tax in the country where they are tax resident, and sometimes also in a country where they do the work. Travelling all year does not end that by itself, but you can change which country it is.',
    sections: [
      {
        heading: 'Which tax residency suits someone who keeps travelling?',
        text: 'It depends on how much of the year you want to spend in one place. Paraguay charges 0% on income earned outside Paraguay and asks for one visit a year while your residence is temporary. The United Arab Emirates has no income tax on a salary, but you live there for 183 days a year, or for 90 with a residence permit and a home or work there. A third test, with no fixed number of days, is for people whose main home and centre of life are there. Georgia taxes an approved small business at 1% of its turnover, up to GEL 500,000 a year, and expects you to spend 183 days in the country. Our <a href="/blog/posts/best-tax-residency-digital-nomads">comparison of 12 tax residencies</a> puts the days, costs and rates side by side.',
      },
      {
        heading: 'How can digital nomads get help with filing taxes?',
        text: 'Begin with the country where you last filed a return, because it can go on expecting one until you have left under its rules. Hire a preparer for each country that wants a return, or one firm that covers them all, and give them your travel dates, the places where you worked, your types of income and your last returns. Ask which countries and years they cover and who submits each return. Our <a href="/blog/posts/digital-nomad-taxes">guide to digital nomad taxes</a> has the questions to ask and the order to file in.',
      },
      {
        heading: 'Can you simply have no tax residency?',
        text: 'It can happen, but it rarely helps. Banks ask for a country and a tax number, and your old country can keep treating you as its resident while you have no new base. We explain this in <a href="/blog/posts/can-digital-nomads-be-tax-resident-nowhere">what happens if you are tax resident nowhere</a>.',
      },
    ],
    articles: {
      'digital-nomad-taxes': 'Start here if clients, employers and bank accounts are spread across countries.',
      'paraguay-digital-nomad-visa': 'Read this if you are looking for a Paraguayan visa for remote workers and want to understand the available residence route.',
      'paraguay-residency-pros-and-cons': 'Weigh what Paraguay residency gives you against its seven downsides before you pay anyone.',
      'paraguay-tax-residency-remote-employee': 'Keep a job with a foreign employer: what UK, German and Dutch payroll does, and what to ask HR.',
      'paraguay-residency-living-in-bali-or-thailand': 'Spend most of the year in Bali or Thailand: which country taxes you, and from which day.',
      'tax-residency-without-living-there': 'Compare the countries that give tax residency for less than 183 days a year.',
      'perpetual-traveler-flag-theory': 'See which parts of flag theory still work, and where the plan breaks.',
      'paraguay-vs-georgia-tax-residency': 'Compare how a plan built around spending time in Georgia differs from one using Paraguay.',
      'remote-worker-take-home-pay-by-country': 'Compare take-home pay on a US$100,000 salary across 34 countries.',
    },
  },
  dubai: {
    title: 'Dubai and Paraguay for remote workers and founders',
    introduction: 'How much time do you actually want to spend in Dubai, and will you earn a salary or run a company there? Start with those questions before comparing the two destinations on price.',
    articles: {
      'paraguay-vs-dubai-tax-residency': 'Watch the comparison and follow the examples for an employee and a founder.',
      'dubai-vs-georgia-vs-paraguay-tax-residency': 'Put Georgia beside the two on days, tax and cost.',
      'alternatives-to-dubai-tax-residency': 'Leaving Dubai: five alternatives, and what to close first.',
      'paraguay-vs-dubai-for-british-expats': 'Read this one if you are British, because the UK has a tax treaty with the UAE.',
      'best-tax-residency-digital-nomads': 'See where the UAE fits alongside other possible bases if you are still building a shortlist.',
      'paraguay-tax-residency-cost-2026': 'Use the Paraguay budget to compare the same travel, setup and recurring costs with your Dubai quote.',
    },
  },
  europe: {
    title: 'Moving a tax base from Europe',
    introduction: 'Before choosing a new base, write down which homes, work and family connections you would keep in the country you are leaving. These guides cover that starting point and two different destinations.',
    articles: {
      'european-nomad-tax-playbook': 'Start with the evidence you need to understand your current position.',
      'moving-from-germany-to-paraguay': 'Leaving Germany: the flat you keep, the exit tax and the ten-year rule.',
      'moving-from-spain-to-paraguay': 'Leaving Spain: the 183-day rule, the treaty with Paraguay and the exit tax.',
      'portugal-nhr-replacement-2026': 'Read this if Portugal features in your plans, particularly if you have seen older advice about NHR.',
      'paraguay-tax-residency-guide': 'Follow the Paraguay process if you are also considering a base outside Europe.',
      'leaving-the-netherlands-tax-residency': 'Read this if you are leaving the Netherlands: BRP deregistration, the M return and what happens to a BV, AOW and Box 3.',
      'moving-from-the-netherlands-to-paraguay': 'Leaving the Netherlands for Paraguay: the papers, the order, your clients and your BV.',
      'moving-from-france-to-paraguay': 'Leaving France: the four tests, the 25% on French clients and the exit tax.',
      'paraguay-tax-residency-estonian-company': 'Keep an Estonian company from Paraguay: a dividend, a board fee and a salary compared.',
    },
  },
  panama: {
    title: 'Comparing the Panama and Paraguay residency routes',
    introduction: 'If Panama and Paraguay are both on your shortlist, first compare the immigration routes available to you. Then build a comparable budget for the travel, documents and ongoing work each would require.',
    articles: {
      'paraguay-vs-panama-tax-residency': 'Start with Panama’s employment and investment routes and the corresponding Paraguay route.',
      'easiest-residency-in-latin-america': 'See both beside nine other Latin American countries.',
      'paraguay-residency-requirements': 'Check the documents and appointments you would actually need on the Paraguay side.',
      'paraguay-tax-residency-cost-2026': 'Price the Paraguay option before comparing it with a quote for your particular Panama route.',
    },
  },
  portugal: {
    title: 'Choosing a tax base after Portugal’s NHR changes',
    introduction: 'Someone already covered by NHR faces a different decision from someone considering Portugal for the first time. Start with the guide for your status, then compare an actual year of living and working in each country.',
    articles: {
      'portugal-nhr-replacement-2026': 'Find the sections on existing NHR status, the IFICI regime and other possible bases.',
      'paraguay-vs-portugal-tax-residency': 'Compare living in Portugal with Paraguay on tax, days and official fees.',
      'european-nomad-tax-playbook': 'Check what your work, travel and home ties mean for a move from another European country.',
      'best-tax-residency-digital-nomads': 'Compare other bases if the Portuguese route does not suit your income or time in the country.',
    },
  },
  'tax-residency': {
    title: 'Proof of tax residency: which documents do you need?',
    description: 'How to become tax resident somewhere new and prove it: the steps, the certificate a bank asks for, and what happens when two countries both claim you.',
    introduction: 'Your tax residency is the country that taxes you as one of its own people, often on income from anywhere in the world. Each country decides it with its own test, so a residence permit or a flight home does not settle it.',
    sections: [
      {
        heading: 'How do you change your tax residency?',
        text: 'Two separate things have to happen. Your old country has to stop treating you as resident, and a new country has to accept you. The first part is where most people slip, because many countries look at more than days. The UK can treat you as resident on far fewer than 183 days if you keep a home, family or work there, which you can check with our <a href="/blog/posts/uk-statutory-residence-test">UK residence calculator</a>. For the second part, Paraguay gives you a residence permit, an ID card and a tax number in that order, and the <a href="/blog/posts/paraguay-tax-residency-guide">Paraguay tax residency guide</a> goes through each step.',
      },
      {
        heading: 'What proves where you are tax resident?',
        text: 'A tax residency certificate from the tax office does, for the period printed on it. A residence card only shows where you may live. In Paraguay the tax office issues the certificate for one year at a time, and it asks for a valid ID card, the record of your entries and exits and, if you are registered as a taxpayer, returns that are up to date, with no minimum number of days. If it accepts the application, the certificate comes within ten working days of the day you apply. If a paper is missing, it can refuse, and you can apply again once you have fixed that. The <a href="/blog/posts/paraguay-residency-ruc-tax-certificate">certificate guide</a> shows how to apply. A bank asks for something else as well, <a href="/blog/posts/bank-tax-residency-self-certification-paraguay">a signed form that lists every country where you are resident</a>.',
      },
      {
        heading: 'What if two countries both say you are resident?',
        text: 'Both can be right, because each one applies its own law. If they have a tax treaty with each other, it usually picks one of them, starting with the country where you have a permanent home. If they have no treaty, nothing picks for you and both can tax you. The <a href="/blog/posts/dual-tax-residency-tie-breaker">dual tax residency guide</a> takes you through the tests in order.',
      },
    ],
    articles: {
      'paraguay-tax-residency-guide': 'Follow the steps from deciding whether Paraguay fits to putting your records in order.',
      'digital-nomad-taxes': 'Start here instead if your first question is which country currently has a claim on your income.',
      'paraguay-residency-ruc-tax-certificate': 'Use this if a bank or former tax authority has asked for proof of tax residence.',
      'dual-tax-residency-tie-breaker': 'Read this if two countries both treat you as tax resident, and see the order a treaty tie-breaker runs its tests in.',
    },
  },
  ueno: {
    title: 'Banking in Paraguay after the Ueno news',
    introduction: 'If the bank news has made you reconsider a move, start with the briefing. The banking guide and document guide can then help you prepare for a conversation with a bank about your own accounts.',
    articles: {
      'paraguay-residency-after-ueno': 'Read the dated account of why Ueno failed, the payments depositors received and what changed for residents. Felix’s banking video and transcript are included.',
      'paraguay-residency-banking': 'Compare the jobs of a personal account and a company account, and review the documents providers can request.',
      'paraguay-residency-ruc-tax-certificate': 'Check which Paraguayan document you have when a bank asks for tax or identity evidence.',
    },
  },
  banking: {
    title: 'Choosing accounts for personal spending and business income',
    introduction: 'Follow a payment from your client to your company account and then to your personal spending account. These guides explain which provider checks apply along that route and which documents to prepare.',
    articles: {
      'paraguay-residency-banking': 'Compare the jobs of different accounts, eligibility checks and transfer costs.',
      'paraguay-residency-us-llc': 'See which records relate to your company and which relate to you as its owner.',
      'paraguay-residency-ruc-tax-certificate': 'Check which document you have when a bank asks about your tax residence.',
      'paraguay-crs-bank-reporting': 'See what banks report today, in Paraguay and abroad, and what changes by 2028.',
    },
  },
  comparison: {
    title: 'How to compare residency options on the same terms',
    description: 'Paraguay compared with Dubai, Panama, Georgia, Cyprus, Portugal and others, and 12 tax residencies side by side: days, costs and tax.',
    introduction: 'A residence permit, an annual company fee and a personal tax rate answer different questions. Use the same income, travel and budget assumptions when you compare your shortlist.',
    articles: {
      'best-tax-residency-digital-nomads': 'Compare several bases using the same work and travel pattern.',
      'paraguay-vs-dubai-tax-residency': 'Compare the presence, administration and costs of Paraguay and Dubai.',
      'paraguay-vs-panama-tax-residency': 'Distinguish an investment requirement from a fee or a recurring cost.',
      'paraguay-vs-georgia-tax-residency': 'See how a 1% turnover tax differs from 0% on income earned outside Paraguay.',
      'dubai-vs-georgia-vs-paraguay-tax-residency': 'Compare all three at once on US$100,000 of income.',
      'paraguay-vs-uruguay-tax-residency': 'See what Uruguay asks of new residents since 2026, and what Paraguay asks instead.',
      'paraguay-vs-cyprus-tax-residency': 'Check every condition of the 60-day rule before you compare the tax.',
      'paraguay-vs-costa-rica-tax-residency': 'Find out why the Costa Rican nomad permit never makes you tax resident.',
      'paraguay-vs-thailand-tax-residency': 'See the Thai tax worked out by days, with the visas for remote workers.',
      'paraguay-vs-malaysia-tax-residency': 'See from which day Malaysia taxes remote work.',
      'paraguay-vs-portugal-tax-residency': 'Compare a country you live in with one you visit once a year.',
      'paraguay-vs-malta-tax-residency': 'Compare Malta’s tax status and nomad permit with Paraguay.',
      'paraguay-vs-andorra-tax-residency': 'See what Andorra’s 10% costs to get into.',
      'easiest-countries-to-get-residency': 'Compare the permits themselves: papers, money, days and waiting time.',
      'territorial-tax-countries': 'See which of nine countries tax only local income, and the catch in each.',
      'remote-worker-take-home-pay-by-country': 'Compare what a single employee on US$100,000 keeps after income tax and social security in 34 countries.',
    },
  },
  'foreign-income': {
    title: 'Tracing where your income comes from',
    introduction: 'An overseas customer, a foreign bank account and a day spent working abroad are three different facts. Start with the type of income and where the activity took place.',
    articles: {
      'paraguay-foreign-income-tax': 'Use the examples to distinguish services, investments and other income.',
      'paraguay-residency-us-llc': 'Check what changes when a company invoices the customer.',
      'paraguay-residency-ecommerce-sellers': 'Read this before you count on 0% for goods, because they follow another rule.',
      'paraguay-residency-agency-saas-founders': 'See when an agency or a software company stops counting as personal services.',
      'paraguay-crypto-tax-residency': 'Work through the different records you may need for digital assets.',
    },
  },
  georgia: {
    title: 'Comparing Georgia with Paraguay for freelance work',
    introduction: 'If you invoice clients yourself, compare the treatment of that income alongside your travel plans. Georgia’s small-business rules and Paraguay’s source rules require different checks.',
    articles: {
      'paraguay-vs-georgia-tax-residency': 'Start with the eligibility, turnover and presence questions for each option.',
      'dubai-vs-georgia-vs-paraguay-tax-residency': 'See the Georgian rule on foreign clients that most comparisons miss, with Dubai beside it.',
      'paraguay-foreign-income-tax': 'Examine where your freelance work takes place on the Paraguay side.',
      'best-tax-residency-digital-nomads': 'Compare another base if neither route suits your year.',
    },
  },
  legitimacy: {
    title: 'Checking official rules and a provider’s claims',
    introduction: 'If a quote promises residency and a particular tax result, verify those parts separately. These guides show where to read the official rules, what each document establishes and what to ask the provider in writing.',
    articles: {
      'is-paraguay-tax-residency-legit': 'Review the legal basis and the limits of a residency claim.',
      'paraguay-residency-pros-and-cons': 'See the downsides a seller may leave out, and who should skip Paraguay.',
      'paraguay-residency-ruc-tax-certificate': 'Check what a residence permit, cédula, RUC and tax certificate each document.',
      'paraguay-residency-providers-compared': 'Compare what 22 providers publish on price, trips and tax documents.',
    },
  },
  nhr: {
    title: 'What to review as an existing Portuguese NHR period ends',
    introduction: 'If you already have NHR status, start with the dates in your own approval. The guides below address what to review before a move and how to compare staying in Portugal with establishing another base.',
    articles: {
      'portugal-nhr-replacement-2026': 'Find the section on existing NHR holders and the distinction between NHR and IFICI.',
      'european-nomad-tax-playbook': 'List the home, work and family connections relevant to an exit review.',
      'paraguay-tax-residency-cost-2026': 'Build a comparison budget for a Paraguay move, including travel and recurring costs.',
    },
  },
  'nomad-setup': {
    title: 'Planning the paperwork before a move to Paraguay',
    description: 'What to prepare before a move to Paraguay: documents, the trip to file, the yearly visit, children’s papers and what to do yourself or hand over.',
    introduction: 'Build a plan you can use before buying flights. Start with the documents you can obtain from abroad, work out when you need to attend in person and decide what you want help arranging.',
    articles: {
      'paraguay-residency-requirements': 'Prepare a checklist based on nationality and previous places of residence.',
      'police-certificate-apostille-paraguay-residency': 'Find out which country’s police certificate you need and how to get it stamped.',
      'paraguay-cedula-for-foreigners': 'See the papers and the order of the offices for the ID card.',
      'paraguay-residency-days-and-timeline': 'Separate the appointment trip from the later processing stages.',
      'paraguay-residency-diy-vs-agency': 'Decide who will check the documents and follow up after submission.',
      'paraguay-residency-with-children': 'Check what each child needs if your family is moving with you.',
    },
  },
  'nomad-tax': {
    title: 'Working out where a travelling freelancer may owe tax',
    introduction: 'Before choosing a new base, make a calendar of your working days and note who invoices each client. Use that picture to investigate your current position and the countries you are considering.',
    articles: {
      'digital-nomad-taxes': 'Start with where you live, work and maintain ties.',
      'european-nomad-tax-playbook': 'Review the records to take to your home-country adviser.',
      'paraguay-foreign-income-tax': 'Check how Paraguay approaches the source of freelance income.',
    },
  },
  paraguay: {
    title: 'Where to start with Paraguayan residency',
    description: 'Every guide to Paraguay residency in one place: requirements, cost, timeline, tax number and certificate, permanent residence and citizenship.',
    introduction: 'The residency route, the budget for your trip and your tax documentation are separate planning decisions. Start with these guides and follow the subject that matches your next decision.',
    articles: {
      'paraguay-tax-residency-guide': 'See the route from initial preparation through later registrations.',
      'paraguay-residency-pros-and-cons': 'Decide whether it suits you before you compare prices.',
      'paraguay-residency-requirements': 'Check the documents and the steps before you order anything.',
      'paraguay-tax-residency-cost-2026': 'Estimate the initial and continuing cost for your own route.',
      'paraguay-residency-without-investment': 'See why you need no bank deposit and no investment.',
      'paraguay-residency-proof-of-income': 'Prepare the proof of income that permanent residence asks for two years later.',
      'paraguay-residency-ruc-tax-certificate': 'Identify what each document can demonstrate when someone asks for proof.',
      'paraguay-residency-vs-citizenship': 'See how residency, permanent residence and citizenship differ.',
      'paraguay-passport-visa-free-countries': 'See what a Paraguayan passport opens, and why residency does not give you one.',
    },
  },
  'territorial-tax': {
    title: 'Checking territorial taxation against your actual work',
    introduction: 'Where you are registered and where you perform the work can lead to different tax questions. Work through source rules, residence documents and any obligations you retain in another country.',
    articles: {
      'paraguay-foreign-income-tax': 'Apply the source rules to each income stream.',
      'territorial-tax-countries': 'Compare nine territorial countries on the same freelancer.',
      'paraguay-residency-ruc-tax-certificate': 'Distinguish evidence of registration from evidence about the source of income.',
      'european-nomad-tax-playbook': 'Check which obligations may continue in your previous country.',
    },
  },
  'us-llc': {
    title: 'Running a US LLC alongside a Paraguay base',
    introduction: 'Start with the company you already have, the name on your contracts and the account that receives customer payments. Use those details to assess formation, filing and banking questions together.',
    articles: {
      'paraguay-residency-us-llc': 'Review ownership, US filings and how your activity affects the analysis.',
      'paraguay-company-vs-foreign-company': 'Compare a US LLC with a Paraguayan company on US$100,000.',
      'paraguay-residency-agency-saas-founders': 'For an agency with a team or a software product.',
      'paraguay-residency-ecommerce-sellers': 'For a shop that sells goods.',
      'paraguay-residency-banking': 'Check what the bank needs from the business and its owners.',
      'paraguay-foreign-income-tax': 'Trace the income separately from the location of the account.',
      'foreign-owned-us-llc-first-year-filings': 'Follow the first-year IRS filings, including Form 5472, for a foreign-owned LLC.',
    },
  },
  visa: {
    title: 'Choosing the right immigration route for remote work in Paraguay',
    introduction: 'If you arrived looking for a digital nomad visa, establish which immigration category actually fits your circumstances. Then check the document list and what it takes to keep your status while travelling.',
    articles: {
      'paraguay-digital-nomad-visa': 'Understand the difference between a visitor stay and an ordinary residence application.',
      'paraguay-residency-requirements': 'Check the documents for your route before making travel arrangements.',
      'maintaining-paraguay-residency': 'Plan for absence rules and the later permanent-residency stage.',
      'paraguay-permanent-residency': 'Check the deadline on your temporary card and what the permanent application asks for.',
      'paraguay-residency-proof-of-income': 'Find the category that fits how you earn, and the wording of the certificate.',
      'paraguay-residency-by-investment': 'See who the Investor Pass fits and how it compares with the ordinary route.',
      'easiest-countries-to-get-residency': 'Compare Paraguay’s papers with eight other countries.',
    },
  },
};
