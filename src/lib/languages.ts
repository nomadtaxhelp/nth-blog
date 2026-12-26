// The German and the Dutch page (27 Dec 2026). Every word around the article (menu, offers, footer, small labels) is
// looked up here by its English text, so the two pages share the header, footer and offer cards of the rest of the
// blog. A missing translation stops the build. Our course, form, calls and support are in English, so every offer
// button says so.
import { choices, setup, masterclass } from './choices';

export type Lang = 'en' | 'de' | 'nl';

export const locales = { en: 'en-GB', de: 'de-DE', nl: 'nl-NL' } as const;

const words: Record<Exclude<Lang, 'en'>, Record<string, string>> = {
  de: {
    // Header
    Services: 'Leistungen', 'Client stories': 'Kundenstimmen', Guides: 'Ratgeber', About: 'Über uns',
    'Main navigation': 'Hauptmenü', Menu: 'Menü', 'Phone menu': 'Menü auf dem Handy',
    // Page
    Breadcrumb: 'Du bist hier', 'Table of contents': 'Inhalt', 'In this post': 'Auf dieser Seite', 'The short answer': 'Kurz gesagt',
    Updated: 'Stand', 'min read': 'Min. Lesezeit', 'Frequently asked questions': 'Häufige Fragen', Sources: 'Quellen', 'saved copy': 'archivierte Kopie',
    'Two ways to get your Paraguay residency': 'Zwei Wege zu deiner Aufenthaltsgenehmigung',
    'More in English': 'Mehr auf Englisch',
    'Image viewer': 'Bildanzeige', Close: 'Schließen',
    // Footer
    'Ready to get your Paraguay residency?': 'Bereit für deine Aufenthaltsgenehmigung?',
    'Have our team do it all for you, or learn how to do it yourself with the masterclass.': 'Unser Team übernimmt alles für dich, oder du lernst in der Masterclass, wie du es selbst machst. Beides ist auf Englisch.',
    'Paraguay residency': 'Paraguay', 'About us': 'Über uns', 'About Nomad Tax Help': 'Über Nomad Tax Help', Links: 'Links', Contact: 'Kontakt',
    'Paraguay residency services': 'Unsere Leistungen', 'For digital nomads': 'Für digitale Nomaden', 'For founders': 'Für Gründer',
    'Country guides': 'Ratgeber nach Ländern', 'Paraguay residency FAQs': 'Fragen und Antworten zu Paraguay',
    Pricing: 'Preise', 'Our 120% guarantee': 'Unsere 120-%-Garantie', 'Client reviews': 'Kundenstimmen',
    'Is Nomad Tax Help legit?': 'Ist Nomad Tax Help seriös?', 'Felix Yanez-Bowker': 'Felix Yanez-Bowker', 'Questions and answers': 'Fragen und Antworten',
    'Paraguay residency masterclass': 'Masterclass zu Paraguay',
    'All guides': 'Alle Ratgeber', FAQ: 'Häufige Fragen', Glossary: 'Glossar', 'Main Site': 'Startseite',
    'Legal and contact': 'Rechtliches und Kontakt', Privacy: 'Datenschutz', Terms: 'Nutzungsbedingungen',
    'Nomad Tax Help is a facilitator, not a law firm or tax adviser. We coordinate with licensed partners who are.': 'Nomad Tax Help ist weder Anwaltskanzlei noch Steuerberatung. Wir arbeiten mit zugelassenen Partnern zusammen, die das sind.',
    'All rights reserved.': 'Alle Rechte vorbehalten.',
  },
  nl: {
    Services: 'Diensten', 'Client stories': 'Klantverhalen', Guides: 'Gidsen', About: 'Over ons',
    'Main navigation': 'Hoofdmenu', Menu: 'Menu', 'Phone menu': 'Menu op je telefoon',
    Breadcrumb: 'Je bent hier', 'Table of contents': 'Inhoud', 'In this post': 'Op deze pagina', 'The short answer': 'Het korte antwoord',
    Updated: 'Bijgewerkt op', 'min read': 'min. leestijd', 'Frequently asked questions': 'Veelgestelde vragen', Sources: 'Bronnen', 'saved copy': 'bewaarde kopie',
    'Two ways to get your Paraguay residency': 'Twee manieren om je verblijfsvergunning te regelen',
    'More in English': 'Meer in het Engels',
    'Image viewer': 'Afbeelding bekijken', Close: 'Sluiten',
    'Ready to get your Paraguay residency?': 'Klaar om je verblijfsvergunning te regelen?',
    'Have our team do it all for you, or learn how to do it yourself with the masterclass.': 'Ons team regelt alles voor je, of je leert in de masterclass hoe je het zelf doet. Beide zijn in het Engels.',
    'Paraguay residency': 'Paraguay', 'About us': 'Over ons', 'About Nomad Tax Help': 'Over Nomad Tax Help', Links: 'Links', Contact: 'Contact',
    'Paraguay residency services': 'Diensten', 'For digital nomads': 'Voor digital nomads', 'For founders': 'Voor ondernemers',
    'Country guides': 'Gidsen per land', 'Paraguay residency FAQs': 'Vragen over Paraguay',
    Pricing: 'Prijzen', 'Our 120% guarantee': 'Onze 120%-garantie', 'Client reviews': 'Klantbeoordelingen',
    'Is Nomad Tax Help legit?': 'Is Nomad Tax Help te vertrouwen?', 'Felix Yanez-Bowker': 'Felix Yanez-Bowker', 'Questions and answers': 'Vragen en antwoorden',
    'Paraguay residency masterclass': 'Masterclass over Paraguay',
    'All guides': 'Alle gidsen', FAQ: 'Veelgestelde vragen', Glossary: 'Begrippenlijst', 'Main Site': 'Homepage',
    'Legal and contact': 'Voorwaarden en contact', Privacy: 'Privacy', Terms: 'Voorwaarden',
    'Nomad Tax Help is a facilitator, not a law firm or tax adviser. We coordinate with licensed partners who are.': 'Nomad Tax Help is geen advocatenkantoor of belastingadviseur. We werken samen met erkende partners die dat wel zijn.',
    'All rights reserved.': 'Alle rechten voorbehouden.',
  },
};

export function translator(lang: Lang) {
  return (english: string) => {
    if (lang === 'en') return english;
    const found = words[lang][english];
    if (!found) throw new Error(`src/lib/languages.ts has no ${lang} words for "${english}"`);
    return found;
  };
}

// Below the logo in the footer, where English pages print the description of the company record.
export const footerText = {
  de: 'Nomad Tax Help hilft digitalen Nomaden, Remote-Arbeitern und Gründern, sich in Paraguay eine feste Basis aufzubauen. Die verlinkten Seiten und unsere Betreuung sind auf Englisch.',
  nl: 'Nomad Tax Help helpt digital nomads, ondernemers en mensen die op afstand werken aan een vaste basis in Paraguay. De pagina’s waar we naar linken en onze begeleiding zijn in het Engels.',
};

// Said before anything is offered: the reader's language stops at this page.
export const englishNotice = {
  de: {
    title: 'Wir arbeiten auf Englisch',
    text: 'Nur diese Seite ist auf Deutsch. Unser Videokurs, das Anmeldeformular, alle Gespräche und die Betreuung sind auf Englisch. Buchst du unseren Komplettservice, kommt jemand aus unserem Team mit zu den Behörden in Paraguay und übersetzt aus dem Spanischen.',
  },
  nl: {
    title: 'Wij werken in het Engels',
    text: 'Alleen deze pagina is in het Nederlands. Onze videocursus, het aanvraagformulier, alle gesprekken en de begeleiding zijn in het Engels. Kies je voor de volledige begeleiding, dan gaat er in Paraguay iemand van ons team mee naar elke afspraak en vertaalt die het Spaans voor je.',
  },
};

const offersIn: Record<Exclude<Lang, 'en'>, { setup: Omit<typeof setup, 'href'>; masterclass: Omit<typeof masterclass, 'href'>; approval: string; story: string }> = {
  de: {
    setup: {
      title: 'Unser Team macht es für dich',
      text: 'Wir kümmern uns um deine Aufenthaltsgenehmigung, die Cédula, die Steuernummer, deine US-Firma und die Kontoanträge. Wir holen dich am Flughafen ab und sind bei jedem Termin dabei. Das kostet 5.950 Dollar, inklusive der staatlichen Gebühr für die befristete Aufenthaltsgenehmigung. Lehnt Paraguay ab, nachdem wir deine Unterlagen freigegeben haben, bekommst du 120 % deiner Zahlung zurück.',
      short: 'Aufenthaltsgenehmigung, Cédula, Steuernummer, US-Firma und Kontoanträge, mit unserem Team an deiner Seite.',
      button: 'Zum Komplettservice (auf Englisch)',
      label: 'Komplettservice (Englisch)',
    },
    masterclass: {
      title: 'Du machst es selbst',
      text: 'Die Masterclass für 7 Dollar zeigt dir Schritt für Schritt, wie du die Aufenthaltsgenehmigung selbst beantragst.',
      short: 'Die Masterclass für 7 Dollar zeigt dir Schritt für Schritt, wie es geht.',
      button: 'Zur Masterclass für 7 Dollar (auf Englisch)',
      label: 'Masterclass 7 $ (Englisch)',
    },
    approval: 'Bisher wurden 100 % unserer Anträge genehmigt.',
    story: 'Kunden erzählen davon im Video (auf Englisch)',
  },
  nl: {
    setup: {
      title: 'Ons team regelt het voor je',
      text: 'We regelen je verblijfsvergunning, je cédula, je belastingnummer, je Amerikaanse bedrijf en je bankaanvragen. We halen je op van het vliegveld en gaan mee naar elke afspraak. Dat kost 5.950 dollar, inclusief de overheidskosten voor je tijdelijke verblijfsvergunning. Wijst Paraguay je aanvraag af nadat wij je documenten hebben goedgekeurd, dan krijg je 120% terug.',
      short: 'Verblijfsvergunning, cédula, belastingnummer, Amerikaans bedrijf en bankaanvragen, met ons team naast je.',
      button: 'Bekijk de volledige begeleiding (in het Engels)',
      label: 'Volledige begeleiding (Engels)',
    },
    masterclass: {
      title: 'Je regelt het zelf',
      text: 'De masterclass van 7 dollar laat je stap voor stap zien hoe je de verblijfsvergunning zelf aanvraagt.',
      short: 'De masterclass van 7 dollar laat je stap voor stap zien hoe het moet.',
      button: 'Bekijk de masterclass van 7 dollar (in het Engels)',
      label: 'Masterclass $ 7 (Engels)',
    },
    approval: 'Tot nu toe is 100% van onze aanvragen goedgekeurd.',
    story: 'Klanten vertellen erover op video (in het Engels)',
  },
};

// The offers of choices.ts, in the same order and with the same links, in the words of the page.
export function offersFor(lang: Lang, pathname: string) {
  const english = choices(pathname);
  if (lang === 'en') return english;
  const { setup: ours, masterclass: own } = offersIn[lang];
  return english.map((offer) => ({ ...offer, ...(offer.href === setup.href ? ours : own) }));
}
export const proofIn = (lang: Exclude<Lang, 'en'>) => ({ approval: offersIn[lang].approval, story: { href: 'https://nomadtaxhelp.com/reviews', label: offersIn[lang].story } });
