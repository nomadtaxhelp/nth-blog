// The words of Felix's YouTube films, for "Read the film" under each player and the transcript in the page data, and the
// films that sit beside a step inside a guide (StepFilm.astro). The texts were corrected by hand from the caption files.
import comparison from './film-text/comparison.txt?raw';
import doneForYou from './film-text/done-for-you.txt?raw';
import wholeSetup from './film-text/whole-setup.txt?raw';
import banking from '../../public/videos/felix-paraguay-banking-20261210.txt?raw';

const paragraphs = (text: string) => text.trim().split(/\r?\n\r?\n/).filter((part) => /^\d+:\d\d\s/.test(part))
  .map((part) => { const [, time, words] = part.match(/^(\d+:\d\d)\s+([\s\S]+)$/)!; return { time: time.replace(/^0(\d)/, '$1'), words }; });

export const filmText: Record<string, { time: string; words: string }[]> = {
  fFu8Ag2YGUA: paragraphs(comparison),
  '4B19iCmO1Zw': paragraphs(doneForYou),
  eRDEvaGMi1A: paragraphs(wholeSetup),
  'vWJ5DqYN-tk': paragraphs(banking),
};

// Printed above a film's words on the page, in the .md copy and in the page data. The words stay as spoken.
const plain = 'Felix’s words are lightly edited for reading. Where a figure differs from the guide, use the guide, because it is newer. The 0% in Paraguay is for income earned outside Paraguay.';
const oecd = `${plain} “OECD-aligned” is Felix’s own description: the OECD does not approve or certify residencies.`;
export const filmNote: Record<string, string> = {
  fFu8Ag2YGUA: `${plain} Six points are shorter in the film than in the rules. The UAE also has a 90-day route, for people with a residence permit and a home, job or business there, and a test for people whose main home and centre of life are in the UAE. Paraguay’s 0% on capital gains is for gains from outside Paraguay, and most gains on things you own in Paraguay are taxed at 8%. A US LLC doesn’t make income tax free by itself: what counts is where you do the work and who pays for it. Panama also accepts a permanent home there instead of the days. UAE company tax is 9% on taxable profit above AED 375,000, not on revenue. Georgia’s 1% rate runs up to GEL 500,000 of turnover a year (about US$193,000).`,
  '4B19iCmO1Zw': `${oecd} The 100% approval rate is our record so far.`,
  eRDEvaGMi1A: oecd,
  'vWJ5DqYN-tk': plain,
};

export const stepFilms = {
  setup: {
    title: 'Paraguay residency and tax setup, explained by Felix',
    youtubeId: 'x6Fyx7-F5gY',
    poster: 'https://nomadtaxhelp.com/blog/images/youtube/felix-setup.jpg',
    duration: 'PT5M40S',
    page: { href: '/videos/paraguay-setup-explained', label: 'Read what Felix says, chapter by chapter' },
  },
  comparison: {
    title: 'Paraguay vs Dubai vs Georgia: best tax residency for nomads?',
    youtubeId: 'fFu8Ag2YGUA',
    poster: 'https://nomadtaxhelp.com/blog/images/youtube/felix-paraguay-vs-alternatives.jpg',
    duration: 'PT5M35S',
    page: { href: '/blog/posts/best-tax-residency-digital-nomads', label: 'See Felix’s film with its chapters and full text' },
  },
};
