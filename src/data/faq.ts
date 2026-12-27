// FAQ data shared between the human /faq page and the machine /ai/faq.json
// endpoint. Single source of truth: edit here, both surfaces update.
// Each answer says yes, no or a number in its first sentence and stands by itself (23 Dec 2026).
// scripts/check-faq.mjs checks that, and that the structured data equals the visible text.

export interface FAQLink {
  url: string;
  label: string;
}

export interface FAQItem {
  q: string;
  a: string;
  /** Our page that explains more. */
  seeAlso: FAQLink;
  /** The official page or report behind a rule, fee or date in the answer. */
  source?: FAQLink;
}

export interface FAQSection {
  id: string;
  title: string;
  intro?: string;
  items: FAQItem[];
}

export const faqSections: FAQSection[] = [
  {
    id: 'basics',
    title: "Tax residence and filing",
    intro: "Where you are taxed, who can tax you, and who files what.",
    items: [
      {
        q: "What is tax residency, and why does it matter?",
        a: "Tax residency is the status that lets a country tax you as one of its own, which in many countries means tax on your income from anywhere in the world. Each country decides it by its own rules on days, homes, family and work. It is separate from citizenship and from a residence permit, so a new card does not move it by itself.",
        seeAlso: { url: "/blog/posts/digital-nomad-taxes", label: "Digital nomad taxes: where you pay and file" },
      },
      {
        q: "Can a digital nomad legally pay 0% tax?",
        a: "Yes, if three things are true at once: you have stopped being tax resident in your old country, your new country does not tax your kind of income, and no country where you do the work taxes it either. Paraguay suits people who keep travelling, because it charges 0% on income earned outside Paraguay and one visit a year is enough while your residence is temporary. It does not work for US citizens and green-card holders, because the US taxes them wherever they live.",
        seeAlso: { url: "/blog/posts/digital-nomad-taxes#how-can-a-digital-nomad-legally-pay-0-tax", label: "How a digital nomad can legally pay 0% tax" },
      },
      {
        q: "Can I just leave the country and stop paying tax?",
        a: "No, leaving is not enough by itself. You stop owing tax on your worldwide income once you are no longer tax resident under your old country’s own rules, and those look at your days, home, family and work. Income that still comes from there, such as rent, usually stays taxable there. Some countries also charge an exit tax on company shares when you go.",
        seeAlso: { url: "/blog/posts/european-nomad-tax-playbook", label: "What five European countries can tax after you leave" },
      },
      {
        q: "Is the 183-day rule the only test that matters?",
        a: "No. Spending 183 days in a country usually makes you tax resident there, but fewer days can be enough. The UK can treat you as resident from 16 days if you have enough ties there, such as a home, family or work, and Cyprus has a 60-day route. Paraguay’s tax certificate rules set no minimum number of days at all.",
        seeAlso: { url: "/blog/posts/uk-statutory-residence-test", label: "UK residence test, with a calculator" },
        source: { url: "https://www.gov.uk/government/publications/rdr3-statutory-residence-test-srt/guidance-note-for-statutory-residence-test-srt-rdr3", label: "HMRC, Statutory Residence Test" },
      },
      {
        q: "What’s the difference between citizenship and tax residency?",
        a: "Citizenship is your nationality, and tax residency is where a country taxes you as a resident. You can hold one passport and be tax resident somewhere else, and changing your tax residency does not touch your passport. The United States is the big exception, because it taxes its citizens wherever they live.",
        seeAlso: { url: "/blog/posts/paraguay-residency-vs-citizenship", label: "Paraguay residency or citizenship" },
      },
      {
        q: "Do I owe tax in a country because my clients are there?",
        a: "Usually not on work you do somewhere else, because most countries look at where you live and where you do the work. The UK, for example, does not tax a non-resident on work done abroad for British clients. Germany is stricter, because its law also reaches freelance work that is used in Germany. VAT follows its own rules.",
        seeAlso: { url: "/blog/posts/digital-nomad-taxes#do-you-owe-tax-in-a-country-because-your-clients-are-there", label: "Clients in one country, work in another" },
        source: { url: "https://www.gesetze-im-internet.de/estg/__49.html", label: "German Income Tax Act, section 49" },
      },
      {
        q: "Does a digital nomad visa make my income tax-free?",
        a: "No. The visa lets you stay and work remotely, and tax follows separate rules. In Malaysia, for example, an employee’s remote work is exempt only while the job there lasts 60 days or less, while Costa Rica asks its nomad permit holders for no local tax but does not make them tax residents either. Paraguay has no separate nomad visa, so remote workers apply for ordinary temporary residence.",
        seeAlso: { url: "/blog/posts/best-tax-residency-digital-nomads", label: "12 countries compared on tax, days and cost" },
      },
      {
        q: "What is an OECD tie-breaker rule?",
        a: "It is the part of a tax treaty that picks one country when two both treat you as resident. It looks in order at your permanent home, where your personal and economic life is closer, where you usually stay, and your nationality. If none of those decides, the two tax offices settle it between them. It only helps where the two countries have a treaty, and Paraguay has six in force: Chile, Taiwan, the United Arab Emirates, Uruguay, Qatar and Spain.",
        seeAlso: { url: "/blog/posts/dual-tax-residency-tie-breaker", label: "Tax resident in two countries: the tests in order" },
        source: { url: "https://www.dnit.gov.py/web/portal-institucional/cdi-%7C-convenios-de-doble-imposici%C3%B3n", label: "DNIT, tax treaties in force" },
      },
      {
        q: "Who can help me file taxes if I worked in several countries?",
        a: "An accountant in each country that expects a return from you, starting with the one who prepares your return now. Send them the tax year, your travel dates, where you did each job and how you were paid, and ask which returns they can file and where you need someone else. If you left the UK but still let a flat there, for example, the work covers both your leaving date and the rent.",
        seeAlso: { url: "/blog/posts/digital-nomad-taxes#which-uk-return-would-a-remote-worker-file-in-the-year-they-leave", label: "Worked example of a UK departure-year return" },
      },
      {
        q: "How do I compare prices for digital nomad tax filing help?",
        a: "Ask two preparers to quote for the same list of returns, and compare the price of each return, not the total. Give both the same tax year, countries, and personal and company returns, and say whether earlier years need correcting. Then ask who submits each return, whether advice on your residence is included, and what one more country would cost.",
        seeAlso: { url: "/blog/posts/digital-nomad-taxes", label: "What to send a tax preparer before they quote" },
      },
    ],
  },
  {
    id: 'exit',
    title: "Leaving your home country",
    intro: "Most people get the destination right and the exit wrong.",
    items: [
      {
        q: "How do I stop being UK tax resident?",
        a: "You become non-resident under HMRC’s Statutory Residence Test, which looks at a whole tax year from 6 April to 5 April. If you lived in the UK recently, fewer than 16 UK days in the year makes you non-resident, and above that it depends on your ties. You tell HMRC on the residence pages (SA109) if you file a tax return, or with form P85 if you don’t. You need both if you will work full time abroad for a UK employer for at least one full tax year. The year you leave is only split in two if you meet every condition of one of HMRC’s split-year cases, and UK rent stays taxable after you go.",
        seeAlso: { url: "/blog/posts/leaving-the-uk-tax-checklist", label: "Checklist for leaving the UK tax system" },
        source: { url: "https://www.gov.uk/tax-right-retire-abroad-return-to-uk", label: "GOV.UK, tax if you leave the UK" },
      },
      {
        q: "How do I stop being Spanish tax resident?",
        a: "You need a calendar year in which you spend 183 days or fewer in Spain and the main base of your work or business is somewhere else. Spain counts occasional absences as Spanish days unless you prove tax residence in another country. If your spouse and dependent children still live there, it presumes that you do too, until you show otherwise. Changing your address does not decide it.",
        seeAlso: { url: "/blog/posts/moving-from-spain-to-paraguay", label: "Moving from Spain to Paraguay, step by step" },
        source: { url: "https://sede.agenciatributaria.gob.es/Sede/en_gb/no-residentes/residencia-personas-fisicas-juridicas/persona-fisica-residente-espana.html", label: "Spanish Tax Agency, residence" },
      },
      {
        q: "What is the German Wegzugsteuer, and does it apply to me?",
        a: "It is Germany’s exit tax on company shares. It applies if you have held at least 1% of a company in the past five years and were fully taxable in Germany for at least seven of the last twelve years. Germany then taxes you as if you had sold the shares on the day you left. On request the tax can be paid in seven yearly instalments, usually against security. A freelancer with no company shares and no large fund holdings is not affected by it. Fund and ETF units count too if you held at least 1% of a fund in the past five years, or if your units in one fund cost you €500,000 or more, as long as they show a gain overall.",
        seeAlso: { url: "/blog/posts/moving-from-germany-to-paraguay", label: "Moving from Germany to Paraguay, exit tax included" },
        source: { url: "https://www.gesetze-im-internet.de/astg/__6.html", label: "German Foreign Tax Act, section 6" },
      },
      {
        q: "Is there an exit tax when I leave the Netherlands?",
        a: "Yes, if you own 5% or more of a company, such as your own BV, because leaving then counts as selling the shares. The tax is set down in a protective assessment, which can wait until you sell, take a dividend or the company stops. If you move outside the EU and the EEA, for example to Paraguay, you must give security for it. Smaller holdings of ordinary shares are due to be covered from 2029.",
        seeAlso: { url: "/blog/posts/leaving-the-netherlands-tax-residency", label: "Leaving the Netherlands and the Dutch exit tax" },
        source: { url: "https://www.belastingdienst.nl/wps/wcm/connect/en/individuals/content/protective-assessment-in-the-case-of-emigration", label: "Belastingdienst, assessment on emigration" },
      },
      {
        q: "Do I need to be tax resident somewhere?",
        a: "No law says that everyone must be, and you can be tax resident nowhere for a time. It rarely helps you. Banks ask for a country and a tax number, you cannot use a tax treaty, and Spain keeps counting your absences as Spanish days unless you prove tax residence elsewhere. That is why many people who travel full time choose one country as a base.",
        seeAlso: { url: "/blog/posts/can-digital-nomads-be-tax-resident-nowhere", label: "Can a digital nomad be tax resident nowhere?" },
      },
      {
        q: "How many days can I spend in my old country after I leave?",
        a: "Fewer than 16 days a tax year is the only UK number that is safe by itself if you lived there recently, and with fewer ties you can spend more. In Spain, more than 183 days in a calendar year makes you resident. In Germany a flat that you can use matters more than the number of days. Keep a dated travel record, because you may have to show it.",
        seeAlso: { url: "/blog/posts/uk-statutory-residence-test", label: "How many days you can spend in the UK" },
        source: { url: "https://www.gov.uk/government/publications/rdr3-statutory-residence-test-srt/guidance-note-for-statutory-residence-test-srt-rdr3", label: "HMRC, Statutory Residence Test" },
      },
      {
        q: "Can I keep my home, bank account or company in my old country?",
        a: "You can usually keep a bank account and a company, but a home that you can still use is a risk. In Germany a flat you can use is enough to keep you tax resident, and in the UK it counts as a tie. If you let the home, the rent stays taxable there. A UK company stays UK tax resident after its director moves away. Ask your bank first whether it keeps customers who live abroad.",
        seeAlso: { url: "/blog/posts/uk-to-paraguay-tax-residency", label: "Moving from the UK as an employee, freelancer or company owner" },
      },
      {
        q: "What if my partner or children stay behind?",
        a: "You can still leave, but it is one of the strongest ties there is. Spain presumes that you live where your spouse and dependent children live, until you show otherwise. The UK counts a resident partner or young child as a tie, which cuts the number of days you can visit. Paraguay residency does not change either rule, so have this checked before you rely on a leaving date.",
        seeAlso: { url: "/blog/posts/dual-tax-residency-tie-breaker", label: "How family and home decide tax residence" },
        source: { url: "https://www.gov.uk/government/publications/rdr3-statutory-residence-test-srt/guidance-note-for-statutory-residence-test-srt-rdr3", label: "HMRC, Statutory Residence Test" },
      },
      {
        q: "Can I move back later?",
        a: "Yes. If you have the right to live there you can go back, and you become tax resident there again under its normal rules. Watch the timing. The UK can tax some income and gains you received while you were away if you come back within five years and had lived there for at least four of the seven tax years before you left.",
        seeAlso: { url: "/blog/posts/leaving-the-uk-tax-checklist", label: "What follows you after you leave the UK" },
        source: { url: "https://www.gov.uk/hmrc-internal-manuals/residence-and-fig-regime-manual/rfig21510", label: "HMRC, temporary non-residence" },
      },
      {
        q: "What documents prove that I have left?",
        a: "A dated record of where you lived, worked and kept a home proves it best. Add the end of your lease or the sale of your home, your deregistration, your last tax return as a resident, your travel records, and the new country’s residence card and tax certificate. No single paper settles it, and a tax office can ask for this years later, so keep the file.",
        seeAlso: { url: "/blog/posts/dual-tax-residency-tie-breaker", label: "Records that show where you are tax resident" },
      },
    ],
  },
  {
    id: 'where',
    title: "Where to set up",
    intro: "How the options compare in 2026 for people who are not US citizens.",
    items: [
      {
        q: "What is the cheapest 0% tax residency I can get?",
        a: "For most people who keep travelling it is Paraguay. Doing the residency yourself costs about US$850 to US$1,400 before flights and hotels, plus a visa-waiver fee of about US$38 for most visa-free passports, and an agency that only handles the residency mostly charges US$1,500 to US$4,000 (December 2026 prices). Georgia’s official fees are lower, but tax residence there takes 183 days. Our full setup is $5,950 because it adds a US company, bank applications and a year of accounting. Paraguay’s 0% applies to income earned outside Paraguay.",
        seeAlso: { url: "/blog/posts/best-tax-residency-digital-nomads", label: "Official costs of 12 tax residencies" },
      },
      {
        q: "Which tax residency needs the fewest days?",
        a: "Paraguay, among the 12 countries we compared in December 2026. Its tax certificate rules set no minimum number of days, and one visit a year is enough while your residence is temporary. Cyprus comes next with a 60-day route that needs a home and work there, then the UAE with 90 days if you hold a permit and have a permanent home, job or business there. Most of the others ask for about 183.",
        seeAlso: { url: "/blog/posts/tax-residency-without-living-there", label: "Tax residency without living there" },
      },
      {
        q: "Which countries only tax local income?",
        a: "Paraguay, Panama, Uruguay and Georgia are the main ones on nomads’ lists, and each has its own limits. Paraguay charges 0% on personal income earned outside Paraguay. Georgia exempts a resident’s foreign income too, but it counts most freelance fees as Georgian. In Paraguay, Uruguay and Georgia, work you do while you are in the country counts as local income, even when the client is abroad.",
        seeAlso: { url: "/blog/posts/territorial-tax-countries", label: "Nine territorial tax countries compared" },
      },
      {
        q: "Why Paraguay over Dubai?",
        a: "Choose Paraguay if you keep travelling, because one visit a year is enough while your residence is temporary. Choose Dubai if you want to live there, because UAE tax residence takes 183 days a year, or 90 with a residence permit and a permanent home, job or business in the country. A third test has no fixed number of days, but your main home and the centre of your life have to be there. Paraguay charges 0% on income earned outside Paraguay. The UAE has no income tax on salary.",
        seeAlso: { url: "/blog/posts/paraguay-vs-dubai-tax-residency", label: "Paraguay vs Dubai tax residency compared" },
      },
      {
        q: "Is Portugal’s NHR still available?",
        a: "No, not for new arrivals. Portugal closed NHR from 1 January 2024, and people who already had it keep it until their ten years run out. Its replacement, IFICI, taxes qualifying Portuguese work income at 20% for ten years, but only for certain roles in science, innovation and similar fields. If you become tax resident in 2026, the general deadline to apply is 15 January 2027.",
        seeAlso: { url: "/blog/posts/portugal-nhr-replacement-2026", label: "Portugal NHR and IFICI explained" },
        source: { url: "https://info.portaldasfinancas.gov.pt/pt/apoio_contribuinte/questoes_frequentes/Pages/faqs-00643.aspx", label: "Portuguese tax authority, IFICI questions" },
      },
      {
        q: "Can I live in Bali, Bangkok or Tbilisi without setting anything up?",
        a: "For a few months, yes, if your visa allows it, but not for most of a year. Indonesia treats you as tax resident after more than 183 days in any 12 months, Thailand once you reach 180 days in a calendar year, and Georgia from 183 days in any 12 months. Work you do in Thailand or Georgia counts as local income there before that point. Your old country can also still count you as resident, because moving around does not end that.",
        seeAlso: { url: "/blog/posts/paraguay-residency-living-in-bali-or-thailand", label: "Living in Bali or Thailand with Paraguay as your base" },
        source: { url: "https://www.rd.go.th/english/6045.html", label: "Thai Revenue Department" },
      },
      {
        q: "What about Italy, Bulgaria or other low-tax EU countries?",
        a: "Bulgaria is the low one, with a flat 10% income tax. An employee on US$100,000 keeps about US$86,480 there in 2026, against about US$56,400 in Rome. You have to live there, though: tax residence takes more than 183 days in 12 months, or the centre of your life. Cyprus charges 0% up to €22,000 and then 20% to 35%, and has a 60-day route.",
        seeAlso: { url: "/blog/posts/remote-worker-take-home-pay-by-country", label: "Take-home pay in Italy, Bulgaria and 32 other countries" },
      },
    ],
  },
  {
    id: 'paraguay',
    title: "Paraguay residency and tax",
    intro: "What it takes, what it costs and what it does for your tax.",
    items: [
      {
        q: "How does Paraguay’s tax system work?",
        a: "Paraguay taxes income that comes from Paraguay and charges 0% personal income tax on income earned outside Paraguay. For work, the place where you do it decides, unless your client pays Paraguayan company tax or personal income tax. A website you build in Mexico for a German client is outside the tax, and the same job done in Asunción is taxed at 8% to 10% once such work brings in more than PYG 80 million a year (about US$12,800). A freelancer also owes 10% VAT on work done there.",
        seeAlso: { url: "/blog/posts/paraguay-foreign-income-tax", label: "Tax in Paraguay: rates and worked examples" },
        source: { url: "https://www.bacn.gov.py/leyes-paraguayas/9332/ley-n-6380-de-modernizaci-n-y-simplificaci-n-del-sistema-tributario-nacional", label: "Law 6380/2019, Articles 48, 60 and 69" },
      },
      {
        q: "Is the work I do while I am in Paraguay taxed there?",
        a: "Yes, even when the client is abroad. Income tax is 8% to 10% of your net income from that work, and none is due if it brings in PYG 80 million or less in the year, about US$12,800. A freelancer also owes 10% VAT from the first invoice. A consultant on US$60,000 a year who works two months from Asunción earns about US$10,000 there, so if she is taxed as a resident she owes no income tax and up to about US$910 of VAT. Someone who is not resident pays 10.5% of the fee, without the PYG 80 million line.",
        seeAlso: { url: "/blog/posts/paraguay-foreign-income-tax", label: "How to split income between two countries" },
        source: { url: "https://www.bacn.gov.py/leyes-paraguayas/9332/ley-n-6380-de-modernizaci-n-y-simplificaci-n-del-sistema-tributario-nacional", label: "Law 6380/2019, Articles 48, 60 and 69" },
      },
      {
        q: "Do I actually have to live in Paraguay?",
        a: "No. One visit a year is enough while your residence is temporary. Migraciones, the immigration office, can cancel temporary residence after more than one year of unjustified absence, and permanent residence after more than three. The tax certificate has no minimum number of days. Your old country still applies its own rules to you.",
        seeAlso: { url: "/blog/posts/maintaining-paraguay-residency", label: "How to keep your Paraguay residency" },
        source: { url: "https://migraciones.gov.py/migraciones-recuerda-las-causales-de-cancelacion-de-residencia-a-extranjeros-por-ausencia-injustificada-del-pais/", label: "Migraciones on absences" },
      },
      {
        q: "How often do I have to go back to Paraguay?",
        a: "Once a year while your residence is temporary, and at least once every three years after it becomes permanent. Count from the day you last left Paraguay, not from the date on your card. The yearly visit usually takes about 4 to 7 days, and we normally arrange your tax number on the first one.",
        seeAlso: { url: "/blog/posts/paraguay-residency-days-and-timeline", label: "Every visit and how long it takes" },
        source: { url: "https://migraciones.gov.py/migraciones-recuerda-las-causales-de-cancelacion-de-residencia-a-extranjeros-por-ausencia-injustificada-del-pais/", label: "Migraciones on absences" },
      },
      {
        q: "Can I get Paraguay residency without going there?",
        a: "No. Migraciones requires you to apply in person, so plan about 4 to 7 days in Asunción for the trip to file. With our team it’s one trip to set it up, then one visit a year. On your own, plan three trips in the first year, counting the first yearly visit. You can leave as soon as you have filed, and a legal representative can follow the case while you are away. Anyone who offers residency without a trip is not describing the ordinary route.",
        seeAlso: { url: "/blog/posts/is-paraguay-tax-residency-legit", label: "How to check a Paraguay residency provider" },
        source: { url: "https://migraciones.gov.py/residencia-temporal/", label: "Migraciones, temporary residence checklist" },
      },
      {
        q: "How long does Paraguay residency take to set up?",
        a: "You need about 4 to 7 days in Paraguay to file. With our team it’s one trip to set it up, then one visit a year. On your own, plan three trips in the first year, counting the first yearly visit. After you file we normally allow 2 to 4 months for the residence permit and 6 to 10 months for the cédula, the ID card, both counted from the application. A tax residence certificate takes about a year from filing. You can leave while you wait. These are our planning times in December 2026, not government deadlines.",
        seeAlso: { url: "/blog/posts/paraguay-residency-days-and-timeline", label: "How long Paraguay residency takes" },
      },
      {
        q: "What does Paraguay residency cost?",
        a: "About US$850 to US$1,400 on your own, mostly US$1,500 to US$4,000 with a residency-only agency, and $5,950 with our full setup, all before flights and hotels. The government fee inside those figures is PYG 2,926,925 in cash, about US$470. Most passports that enter without a visa also pay a visa-waiver fee of PYG 234,154, about US$38, which comes on top if you do it alone. With us, translations and apostilles are extra (December 2026 prices).",
        seeAlso: { url: "/blog/posts/paraguay-tax-residency-cost-2026", label: "What Paraguay residency costs, line by line" },
        source: { url: "https://migraciones.gov.py/aranceles-migratorios/", label: "Migraciones fees, in force since 1 July 2026" },
      },
      {
        q: "What does it cost each year after the first?",
        a: "About $1,400 to $1,800 a year with our team, for your lease renewal and accounting, including your US company’s filings. Your yearly trip comes on top. Permanent residence is a separate cost about two years in, and the government fee for it is the same PYG 2,926,925, about US$470.",
        seeAlso: { url: "/blog/posts/maintaining-paraguay-residency", label: "What continues after the first year" },
      },
      {
        q: "What documents do I need for Paraguay residency?",
        a: "A valid passport or national ID, proof of entry such as your entry stamp, a birth certificate, a police certificate and, if it applies to you, a marriage, divorce or death record. Papers from abroad need an apostille, or legalisation at the Paraguayan consulate if your country isn’t in the Hague Convention. They also need a Spanish translation, unless they are in Spanish or are Brazilian papers in Portuguese. The police certificate is asked for from the age of 14. You get two more records during the trip, one from INTERPOL and one from the Paraguayan police.",
        seeAlso: { url: "/blog/posts/paraguay-residency-requirements", label: "Paraguay residency requirements, document by document" },
        source: { url: "https://migraciones.gov.py/residencia-temporal/", label: "Migraciones, temporary residence checklist" },
      },
      {
        q: "Do I need to put US$5,000 in a Paraguayan bank?",
        a: "No. The official list for temporary residence has no bank deposit and no proof of income on it. The deposit belonged to the system before the 2022 migration law, and some websites still ask for it. You do need to show how you support yourself later, when you apply for permanent residence.",
        seeAlso: { url: "/blog/posts/paraguay-residency-without-investment", label: "Residency without a deposit or an investment" },
        source: { url: "https://migraciones.gov.py/residencia-temporal/", label: "Migraciones, temporary residence checklist" },
      },
      {
        q: "Does a Paraguay residence permit make me tax resident?",
        a: "No. The permit lets you live in Paraguay, and a separate certificate from the tax office, DNIT, shows that you are tax resident. A registered taxpayer needs a RUC tax number, up-to-date filings, a valid cédula and the official record of entries and exits. If DNIT accepts the application, it issues the certificate within ten working days of the day you apply, and it is valid for one year.",
        seeAlso: { url: "/blog/posts/paraguay-residency-ruc-tax-certificate", label: "The permit, cédula, RUC and tax certificate explained" },
        source: { url: "https://www.dnit.gov.py/en/web/portal-institucional/w/resolucion-general-n-65-20", label: "DNIT General Resolution 65/2020" },
      },
      {
        q: "Can my home country still tax me after I get Paraguay residency?",
        a: "Yes, until you have left it under its own rules. A Paraguayan permit or tax certificate does not cancel your old tax residence. Even after you leave, your old country can tax income that comes from there, such as rent from a flat. Paraguay has tax treaties in force with only six places, Chile, Taiwan, the United Arab Emirates, Uruguay, Qatar and Spain, so for most people there is no treaty to settle a double claim.",
        seeAlso: { url: "/blog/posts/paraguay-tax-residency-guide", label: "Paraguay tax residency, and what your old country can still tax" },
        source: { url: "https://www.dnit.gov.py/web/portal-institucional/cdi-%7C-convenios-de-doble-imposici%C3%B3n", label: "DNIT, tax treaties in force" },
      },
      {
        q: "Can my partner and children get residency too?",
        a: "Yes. Each person files their own application and pays their own fee, and your partner does not have to be married to you. For a child, both parents sign and at least one of them must hold residence or apply at the same time. If only one parent moves, you need a court order or a notarised authorisation from the other one.",
        seeAlso: { url: "/blog/posts/paraguay-residency-with-children", label: "Paraguay residency with children" },
        source: { url: "https://migraciones.gov.py/residencia-temporal/", label: "Migraciones, temporary residence checklist" },
      },
      {
        q: "When can I get permanent residence?",
        a: "In the three months before your temporary card expires, so up to two years after it is granted. This time you must show how you support yourself, for example with a work certificate if you are a remote worker. No minimum income is published. If you are late you can still apply up to one month after the card expires, with a fine of PYG 702,462, about US$113, and after that, and up to six months after the card expires, you can only ask to extend temporary residence. The permanent card is renewed every ten years.",
        seeAlso: { url: "/blog/posts/paraguay-permanent-residency", label: "Paraguay permanent residency: dates, papers and fees" },
        source: { url: "https://migraciones.gov.py/residencia-permanente-para-el-cambio-de-categoria-de-residente-temporal/", label: "Migraciones, change to permanent residence" },
      },
      {
        q: "Do I get a Paraguayan passport?",
        a: "No, residency gives you a residence card and an ID card, not a passport. You can apply for citizenship after three years as a permanent resident, but the Supreme Court expects a real home in Paraguay and no more than three months a year abroad. Most people who keep travelling stay residents, because the 0% on income earned outside Paraguay does not depend on citizenship.",
        seeAlso: { url: "/blog/posts/paraguay-passport-visa-free-countries", label: "Who can get a Paraguayan passport, and what it opens" },
      },
    ],
  },
  {
    id: 'compliance',
    title: "Is it legal, and will it hold up?",
    intro: "The questions you ask when your scam alarm goes off.",
    items: [
      {
        q: "Is Paraguay residency actually legitimate?",
        a: "Yes. Migraciones grants it under Law 6984/2022, and it approved 46,879 applications between January and September 2026, according to its own count. Bad sellers do exist, so check the company, the contract and the papers it promises before you pay.",
        seeAlso: { url: "/blog/posts/is-paraguay-tax-residency-legit", label: "Is Paraguay tax residency legit?" },
        source: { url: "https://migraciones.gov.py/dnm-alcanzo-un-nuevo-record-historico-de-residencias-y-supero-en-septiembre-el-total-de-solicitudes-durante-todo-2025/", label: "Migraciones, residence figures to September 2026" },
      },
      {
        q: "Is Paraguay tax residency a myth for digital nomads?",
        a: "No. The residency is real, and so is the 0% tax on income earned outside Paraguay. The myth is that a Paraguayan card ends your tax at home by itself. It works for people who really leave their old country and do their work outside Paraguay. It does not work for people who keep living at home and hold a card.",
        seeAlso: { url: "/blog/posts/paraguay-tax-residency-guide", label: "How Paraguay tax residency works" },
      },
      {
        q: "Is it legal to move my tax residence to pay less?",
        a: "Yes, as long as you really leave your old country and declare your income correctly. Paraguay’s 0% on income earned outside Paraguay is part of its tax law and not a special deal. It becomes illegal when someone hides income, or tells a tax office or a bank that they live somewhere they do not.",
        seeAlso: { url: "/blog/posts/is-paraguay-tax-residency-legit", label: "Is it legal to pay 0% tax through Paraguay?" },
        source: { url: "https://www.bacn.gov.py/leyes-paraguayas/9332/ley-n-6380-de-modernizaci-n-y-simplificaci-n-del-sistema-tributario-nacional", label: "Law 6380/2019, Articles 48, 60 and 69" },
      },
      {
        q: "Can I use Wise or Revolut if I live in Paraguay?",
        a: "No, not to open an account and hold money. Neither one had Paraguay on its list of supported countries when we checked on 23 December 2026. Dukascopy Bank, Xapo Bank and Bilder publish the countries they refuse, and Paraguay is not among them. Each provider still checks you and decides.",
        seeAlso: { url: "/blog/posts/paraguay-residency-banking", label: "Which banks take Paraguay residents" },
        source: { url: "https://wise.com/help/articles/2813542/where-do-i-need-to-live-to-hold-money-with-wise", label: "Wise, where you need to live" },
      },
      {
        q: "Will European banks accept Paraguay tax residency?",
        a: "Some will and some will not. Dukascopy Bank in Switzerland and Bilder in the UK do not list Paraguay among the countries they refuse, while Wise and Revolut do not take Paraguay residents (checked 23 December 2026). Expect to show your ID, your real address, your tax number and where your money comes from.",
        seeAlso: { url: "/blog/posts/bank-tax-residency-self-certification-paraguay", label: "What to give a bank that asks for your tax residence" },
      },
      {
        q: "What is CRS, and how does it affect me?",
        a: "CRS is the system that countries use to send each other bank account details automatically, and Paraguay is due to start by 2028. Your bank asks where you are tax resident and reports the account to its own tax office, which passes it on to that country if the two exchange data. If you have moved properly and told your banks the truth, this changes nothing for you.",
        seeAlso: { url: "/blog/posts/paraguay-crs-bank-reporting", label: "What banks report, and from when" },
        source: { url: "https://www.oecd.org/content/dam/oecd/en/networks/global-forum-tax-transparency/aeoi-commitments.pdf", label: "OECD list of commitments, 8 December 2026" },
      },
      {
        q: "Can my old country check me after I move?",
        a: "Yes. It can ask about the years before you left and the year you left, and a Paraguayan permit does not stop it. What protects you is a real move and the records to show it: travel dates, the end of your lease, your last return and your new tax certificate.",
        seeAlso: { url: "/blog/posts/european-nomad-tax-playbook", label: "Build your evidence file" },
      },
    ],
  },
  {
    id: 'crypto',
    title: "Crypto",
    intro: "For people with gains they have not taken yet.",
    items: [
      {
        q: "Can I cash out crypto tax-free in Paraguay?",
        a: "Not automatically, because Paraguay has no special exemption for crypto. A gain that counts as Paraguayan is taxed at 8%, a gain from outside Paraguay is not taxed there, and the tax law does not say where a coin is located. Get a written answer on your own case from an accountant in Paraguay before a large sale.",
        seeAlso: { url: "/blog/posts/paraguay-crypto-tax-residency", label: "Paraguay for crypto nomads" },
        source: { url: "https://www.bacn.gov.py/leyes-paraguayas/9332/ley-n-6380-de-modernizaci-n-y-simplificaci-n-del-sistema-tributario-nacional", label: "Law 6380/2019, Articles 48, 60 and 69" },
      },
      {
        q: "Do I have to report crypto in Paraguay?",
        a: "Yes, if you are resident and your crypto transactions pass US$5,000 in a year. General Resolution 47/2026 brought in a yearly information return, starting with the 2026 tax year. The US$5,000 counts what you moved and not what you gained, and it covers what you do on foreign platforms or without any platform. The first return covers 2026 and is due in March 2027.",
        seeAlso: { url: "/blog/posts/paraguay-crypto-tax-residency", label: "DNIT’s 2026 crypto reporting rules" },
        source: { url: "https://www.dnit.gov.py/en/web/portal-institucional/w/resoluci%C3%B3n-general-dnit-n%C2%B0-47/26", label: "DNIT General Resolution 47/2026" },
      },
      {
        q: "What counts as selling crypto for tax?",
        a: "In the UK, selling for money, swapping one coin for another, paying with coins and giving them away all count. A gift to your spouse, your civil partner or a charity is the exception. Moving coins between your own wallets does not. Other countries keep their own lists, so check the rules of the country where you are tax resident on the day.",
        seeAlso: { url: "/blog/posts/paraguay-crypto-tax-residency", label: "Build your transaction file first" },
        source: { url: "https://www.gov.uk/guidance/check-if-you-need-to-pay-tax-when-you-sell-cryptoassets", label: "GOV.UK, tax on cryptoassets" },
      },
      {
        q: "Are crypto-to-crypto swaps taxed?",
        a: "Yes, they can be, even if you never cash out to a bank. The UK treats a swap as selling the first coin at its value that day. Paraguay’s reporting rule also covers payments and exchanges made in crypto, so a year of swaps can take you over US$5,000.",
        seeAlso: { url: "/blog/posts/paraguay-crypto-tax-residency", label: "What to report, and what is taxed" },
        source: { url: "https://www.gov.uk/guidance/check-if-you-need-to-pay-tax-when-you-sell-cryptoassets", label: "GOV.UK, tax on cryptoassets" },
      },
      {
        q: "When should I sell if I am moving?",
        a: "After you have stopped being tax resident in your old country, because a gain you make before that day is normally taxed there. The date on your Paraguayan card does not decide it. Check for an exit tax first, and check what happens if you move back. The UK, for example, can tax some gains made while you were away if you return within five years.",
        seeAlso: { url: "/blog/posts/paraguay-crypto-tax-residency", label: "Moving does not erase the earlier tax position" },
        source: { url: "https://www.gov.uk/hmrc-internal-manuals/residence-and-fig-regime-manual/rfig21510", label: "HMRC, temporary non-residence" },
      },
    ],
  },
  {
    id: 'service',
    title: "The Nomad Tax Help service",
    intro: "What we do, what we don’t, and what it costs.",
    items: [
      {
        q: "What exactly does Nomad Tax Help do?",
        a: "Nomad Tax Help sets up Paraguay residency for digital nomads, remote workers and travelling founders, so they have a base while they keep travelling and pay 0% Paraguayan tax on income earned outside Paraguay. The full setup costs $5,950 and covers temporary residence, the cédula, the RUC tax number, the tax residence certificate process, a US company, help with bank applications, a 12-month lease and first-year accounting. Our team on the ground in Paraguay has worked with over 500 clients in person over the course of 10 years.",
        seeAlso: { url: "/services", label: "What our Paraguay residency service includes" },
      },
      {
        q: "Do you file my taxes?",
        a: "Yes for Paraguay and your US company in the first year, and no for the country you are leaving. The $5,950 setup includes a year of basic Paraguay accounting, so your Paraguayan returns are filed for you, and a US filing concierge for your US company. You arrange the return for your old country with an accountant there.",
        seeAlso: { url: "/services", label: "What the accounting covers" },
      },
      {
        q: "Are you tax advisers?",
        a: "No. Nomad Tax Help is a facilitator, not a law firm or a tax adviser, and we don’t give formal legal opinions. Licensed professionals do the accounting and legal work in your setup. Everything on this blog is general information, so have your own case checked before you act on it.",
        seeAlso: { url: "/our-story", label: "Who is behind Nomad Tax Help" },
      },
      {
        q: "What happens if Paraguay refuses my residency?",
        a: "You get 120% back if Paraguay refuses your residency after we’ve validated your documents. That is every dollar you paid us, plus 20% on top for your flights and your time. It does not cover a criminal record, inaccurate information, late documents or a missed appointment. We have a 100% approval rate so far.",
        seeAlso: { url: "/reviews", label: "Clients describe their own visits" },
        source: { url: "/terms#residency-guarantee", label: "Guarantee terms" },
      },
      {
        q: "What do the $7 masterclass and the done-for-you setup each include?",
        a: "The $7 masterclass teaches you to do your own residency, and the $5,950 setup has our team do it for you. With the setup we check your documents before you fly, go with you to every appointment, and take care of your residency, cédula, tax number, US company and bank applications. You can apply for a free call with Felix to talk the setup through first.",
        seeAlso: { url: "/blog/posts/paraguay-residency-diy-vs-agency", label: "Do it yourself, or hire someone?" },
      },
      {
        q: "Why don’t you serve US citizens?",
        a: "Because the United States taxes its citizens and green-card holders on their worldwide income wherever they live. Paraguay’s 0% on income earned outside Paraguay would not end their US tax, so they would pay for a setup that does not do what they want. They need an adviser who works on US returns.",
        seeAlso: { url: "/blog/posts/digital-nomad-taxes#what-if-you-are-a-us-citizen", label: "What US citizens should read instead" },
        source: { url: "https://www.irs.gov/individuals/international-taxpayers/foreign-earned-income-exclusion", label: "IRS, Americans abroad" },
      },
      {
        q: "What if I’ve already moved abroad without doing this properly?",
        a: "You can still sort it out, but not by backdating a new residency. First work out which country could count you as tax resident in each year since you left, because a Paraguayan setup does not cover the years before you had it. An accountant in that country can then tell you which returns are missing. Our free check asks 11 questions about the ties you may have left behind.",
        seeAlso: { url: "/tax-check", label: "Free check of your old tax ties" },
      },
    ],
  },
];

// Flat list of all questions for the FAQPage JSON-LD schema generator.
export const allFaqItems: FAQItem[] = faqSections.flatMap((s) => s.items);

// The answer as the page shows it, for the structured data and /ai/faq.json.
export const faqAnswerText = (item: FAQItem) =>
  `${item.a} See also: ${item.seeAlso.label}.${item.source ? ` Source: ${item.source.label}.` : ''}`;
