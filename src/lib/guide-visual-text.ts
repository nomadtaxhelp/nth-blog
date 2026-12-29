// The guide diagrams (src/components/visuals) in plain text, for the .md copy of each guide and llms-full.txt.
export const guideVisualText: Record<string, string> = {
  PapersPath: `**Diagram: how each paper unlocks the next one**

1. Residence permit (carnet), from Migraciones.
2. ID card (cédula), from the National Police, once the permit is granted.
3. Tax number (RUC), from DNIT. You need the cédula to register.
4. Tax residency certificate, from DNIT. The application takes a valid cédula, a RUC with its returns and payments up to date, and the record of your entries and exits from Migraciones.`,
  FirstTrip: `**Diagram: the trip to file, office by office**

1. At home: your ID, birth certificate, police certificate and any marriage or divorce record. The records need an apostille or legalisation, and a Spanish translation if they are in another language.
2. Paraguayan border: your passport or entry card is stamped, which is your proof of entry.
3. INTERPOL: you get your INTERPOL record.
4. National Police: you get the police record for foreigners.
5. Migraciones: you hand in the whole folder with certified copies, sign two declarations and pay the government fee. You leave with a filing receipt and provisional status.`,
  IncomeMap: `**Diagram: which side of the border is your income on?**

- Outside Paraguay, 0%: work done in another country for clients abroad, pay from your own foreign company for work done abroad, and income from assets held abroad in your own name.
- Inside Paraguay, 8% to 10%: the same work done from a flat in Asunción, once it brings in more than PYG 80 million a year. Gains on assets in Paraguay, and dividends from a Paraguayan company: 8%.
- One project, two countries: code written in Colombia is 0%, testing done in Asunción is taxed.
- Earned outside, but taxed as if it were inside: work abroad for a client who pays Paraguayan company tax or personal income tax, if you come under the personal income tax too. Money earned abroad through a Paraguayan company pays 10% company tax: foreign dividends and bank interest always count, and other foreign income doesn't if it already paid at least that much income tax abroad.
- This is income tax only. Freelance work done from Paraguay also carries VAT, from the first invoice.`,
  SetupMap: `**Diagram: where the money goes, and who asks about it**

Your clients pay your US LLC. The LLC pays its own costs and sends the profit to your personal account as an owner distribution. You pay your rent, food and travel from there.

- The bank asks what the company does, who owns it and where you really live.
- The IRS asks for Form 5472 for any year with a reportable transaction.
- Paraguay asks where you did the work: outside Paraguay is 0%, inside is 8% to 10% income tax, and VAT on the fee.
- Your old country asks whether you have really stopped being resident there.`,
  ResidencyYears: `**Diagram: your residency, year by year**

1. Trip to file: you file for temporary residence, which lasts up to two years.
2. Within a year of leaving: first yearly visit. No more than one year away in a row while you are temporary.
3. Last three months of the temporary card: second yearly visit, and you apply for permanent residence.
4. As a permanent resident: no more than three years away in a row, and a new card every ten years.`,
  CostSteps: `**Diagram: what you pay at each step, doing it yourself (an example for one adult from Europe)**

- At home, certificates with apostilles: US$225
- Return flights: US$1,300
- Six nights in Asunción, food and taxis: US$620
- Translations, police records and certified copies: US$340
- Government fee for the residence, at Migraciones: US$470
- ID card and the papers it needs, once the permit is granted: US$90
- The paperwork and the trip to file: US$3,045, or US$3,083 if your passport pays the US$38 visa-waiver fee

On your own you normally make three trips in the first year, counting the first yearly visit. With our team it’s one trip to set it up, then one visit a year.`,
  PermitsByYear: `**Chart: Paraguay residence permits granted, 2024 to June 2026**

- 2024: 28,464 (21,843 temporary and 6,621 permanent)
- 2025: 40,600 (29,976 temporary and 10,624 permanent)
- January to June 2025: 16,456 (the first count, in July 2025, was 16,406: 12,370 temporary and 4,036 permanent)
- January to June 2026: 29,765 (23,833 temporary and 5,932 permanent)

The first six months of 2026 already passed the whole of 2024. These are permits granted, not people living in Paraguay. Source: Migraciones, collected by Nomad Tax Help.`,
  PermitsByNationality: `**Chart: Permits by nationality, 2024 and 2025: the eight behind Brazil and Argentina**

- Germany: 1,071 in 2024, 1,652 in 2025 (+54%)
- Bolivia: 794, then 1,357 (+71%)
- Spain: 466, then 1,023 (+120%)
- Venezuela: 382, then 847 (+122%)
- Netherlands: 267, then 772 (+189%)
- United States: 416, then 736 (+77%)
- Russia: 416, then 509 (+22%)
- France: not in the top ten in 2024, then 472

In 2024 Venezuela and the Netherlands were both behind the United States and Russia, and in 2025 both passed them. These are the eight of 2025. Uruguay, ninth in 2024 with 358, is not shown. Brazil (23,526 in 2025) and Argentina (4,366) are left out, because beside their bars you could not compare the others. Source: Migraciones, collected by Nomad Tax Help. We calculated the percentages.`,
  CedulaPapers: `**Diagram: what you collect for the ID card, and what each paper needs first**

1. Migraciones, once your residence is granted: the residence card and the residence certificate.
2. In either order: the certificate of life and residence from your local police station, and a new INTERPOL record.
3. The police personnel office, then police headquarters: two stamps on each of those two papers.
4. Register of Foreigners, which asks to see the same two papers: the Register of Foreigners card.
5. In either order: a notary's certified copies of the residence card, the Register card and your ID from home, and the police record for foreigners from the police IT department.
6. Identification Department: you hand in all of it with your birth and police certificates from home, give your photo and fingerprints, and pay PYG 8,500. You leave with a receipt. The published wait for the card is 90 working days.`,
  BankStages: `**Diagram: which accounts open up as your papers arrive**

- From the day you file, with only a receipt: accounts abroad that take your passport. Give your real address.
- From the residence card, after 2 to 4 months: Banco Basa, by its list for foreigners, with your passport stamped by Paraguay's foreign ministry or a consulate, your residence card certified by a notary, and proof of income. Ask whether it wants the cédula too. Its list of proofs is written for local work.
- From the cédula, after 6 to 10 months: Itaú's digital account, with a selfie. Guaraníes only, up to three minimum salaries a month unless a branch raises the limit.
- From the RUC and some months of returns: a full local account, on your own returns. From the self-employed, Basa takes three VAT returns and the latest income tax payment as proof of income.

If you have foreign income and none of Basa's local proofs, the account abroad may have to carry you until the cédula, 6 to 10 months after you file. The months are what we normally plan on.`,
  PoliceCertificateClock: `**Diagram: when to order the police certificate, an example from Ireland**

- 26 April to mid-May, three weeks: you order the Garda certificate.
- Mid-May to the end of May, two weeks: the apostille, with the post.
- The first week of June: a week in Paraguay for the translation.
- 7 June: you file in Paraguay.
- Mid-May to mid-November, six months: the certificate is valid. The six months start on the date of issue, so the apostille and the post use up the first weeks of them. With these dates more than five months are left when you file.`,
};
