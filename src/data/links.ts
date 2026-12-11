// The study links on the home page, grouped by subject. Edit freely.

export interface StudyLink {
  name: string;
  url: string;
  description: string;
}

// Each site's icon, downloaded once into public/icons/ (e.g. en-wikipedia-org.png).
export const iconFor = (link: StudyLink) =>
  `/icons/${new URL(link.url).hostname.replace(/^www\./, '').replaceAll('.', '-')}.png`;

export interface LinkGroup {
  title: string;
  links: StudyLink[];
}

export const linkGroups: LinkGroup[] = [
  {
    title: 'Search & research',
    links: [
      { name: 'Google Scholar', url: 'https://scholar.google.com/', description: 'Papers, articles and citations' },
      { name: 'Wikipedia', url: 'https://en.wikipedia.org/', description: 'The free encyclopedia' },
      { name: 'Britannica', url: 'https://www.britannica.com/', description: 'Encyclopedia written by experts' },
    ],
  },
  {
    title: 'Math',
    links: [
      { name: 'Desmos', url: 'https://www.desmos.com/calculator', description: 'Graphing calculator' },
      { name: 'Wolfram Alpha', url: 'https://www.wolframalpha.com/', description: 'Solve and explain math step by step' },
      { name: 'GeoGebra', url: 'https://www.geogebra.org/', description: 'Geometry, algebra and graphing tools' },
    ],
  },
  {
    title: 'Writing & language',
    links: [
      { name: 'Merriam-Webster', url: 'https://www.merriam-webster.com/', description: 'Dictionary' },
      { name: 'Thesaurus.com', url: 'https://www.thesaurus.com/', description: 'Find a better word' },
      { name: 'Google Translate', url: 'https://translate.google.com/', description: 'Translate words and text' },
      { name: 'ZoteroBib', url: 'https://zbib.org/', description: 'Make a bibliography in any style' },
    ],
  },
  {
    title: 'Learning',
    links: [
      { name: 'Khan Academy', url: 'https://www.khanacademy.org/', description: 'Free lessons and practice in every subject' },
      { name: 'Quizlet', url: 'https://quizlet.com/', description: 'Flashcards and study sets' },
      { name: 'Crash Course', url: 'https://thecrashcourse.com/', description: 'Short video courses' },
    ],
  },
  {
    title: 'Science',
    links: [
      { name: 'Ptable', url: 'https://ptable.com/', description: 'Interactive periodic table' },
      { name: 'PhET Simulations', url: 'https://phet.colorado.edu/', description: 'Science and math simulations' },
    ],
  },
];
