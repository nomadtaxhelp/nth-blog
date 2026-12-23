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
