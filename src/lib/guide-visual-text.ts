// The guide diagrams (src/components/visuals) in plain text, for the .md copy of each guide and llms-full.txt.
export const guideVisualText: Record<string, string> = {
  PapersPath: `**Diagram: how each paper unlocks the next one**

1. Residence permit (carnet), from Migraciones.
2. ID card (cédula), from the National Police, once the permit is granted.
3. Tax number (RUC), from DNIT. You need the cédula to register.
4. Tax residency certificate, from DNIT. The application takes a valid cédula, a RUC with its returns and payments up to date, and the record of your entries and exits from Migraciones.`,
  FirstTrip: `**Diagram: your first trip, office by office**

1. At home: your ID, birth certificate, police certificate and any marriage or divorce record. The records need an apostille and a Spanish translation.
2. Paraguayan border: your passport or entry card is stamped, which is your proof of entry.
3. INTERPOL: you get your INTERPOL record.
4. National Police: you get the police record for foreigners.
5. Migraciones: you hand in the whole folder with certified copies, sign two declarations and pay the government fee. You leave with a filing receipt and provisional status.`,
  IncomeMap: `**Diagram: which side of the border is your income on?**

- Outside Paraguay, 0%: work done in another country for clients abroad, pay from your own foreign company for work done abroad, and income from assets held abroad in your own name.
- Inside Paraguay, 8% to 10%: the same work done from a flat in Asunción, once it brings in more than PYG 80 million a year. Gains on assets in Paraguay, and dividends from a Paraguayan company: 8%.
- One project, two countries: code written in Colombia is 0%, testing done in Asunción is taxed.
- Earned outside, but taxed as if it were inside: work abroad for a client who is a Paraguayan taxpayer, if you are one too, and money earned abroad through a Paraguayan company.
- This is income tax only. Freelance work done from Paraguay also carries VAT, from the first invoice.`,
  SetupMap: `**Diagram: where the money goes, and who asks about it**

Your clients pay your US LLC. The LLC pays its own costs and sends the profit to your personal account as an owner distribution. You pay your rent, food and travel from there.

- The bank asks what the company does, who owns it and where you really live.
- The IRS asks for Form 5472 for any year with a reportable transaction.
- Paraguay asks where you did the work: outside Paraguay is 0%, inside is 8% to 10% income tax, and VAT on the fee.
- Your old country asks whether you have really stopped being resident there.`,
  ResidencyYears: `**Diagram: your residency, year by year**

1. First trip: you file for temporary residence, which lasts up to two years.
2. Within a year of leaving: first return visit. No more than one year away in a row while you are temporary.
3. Last three months of the temporary card: second return visit, and you apply for permanent residence.
4. As a permanent resident: no more than three years away in a row, and a new card every ten years.`,
  CostSteps: `**Diagram: what you pay at each step, doing it yourself (an example for one adult from Europe)**

- At home, certificates with apostilles: US$225
- Return flights: US$1,300
- Six nights in Asunción, food and taxis: US$620
- Translations, police records and certified copies: US$340
- Government fee for the residence, at Migraciones: US$470
- ID card and the certificate it needs, once the permit is granted: US$40
- First year, with one trip: US$2,995`,
};
