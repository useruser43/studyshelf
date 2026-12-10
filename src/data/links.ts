// The study links on the home page, grouped by subject. Edit freely.

export interface StudyLink {
  name: string;
  url: string;
  description: string;
  emoji: string;
}

export interface LinkGroup {
  title: string;
  links: StudyLink[];
}

export const linkGroups: LinkGroup[] = [
  {
    title: 'Search & research',
    links: [
      { name: 'Google Scholar', url: 'https://scholar.google.com/', description: 'Papers, articles and citations', emoji: '🎓' },
      { name: 'Wikipedia', url: 'https://en.wikipedia.org/', description: 'The free encyclopedia', emoji: '📖' },
      { name: 'Britannica', url: 'https://www.britannica.com/', description: 'Encyclopedia written by experts', emoji: '🏛️' },
    ],
  },
  {
    title: 'Math',
    links: [
      { name: 'Desmos', url: 'https://www.desmos.com/calculator', description: 'Graphing calculator', emoji: '📈' },
      { name: 'Wolfram Alpha', url: 'https://www.wolframalpha.com/', description: 'Solve and explain math step by step', emoji: '🧮' },
      { name: 'GeoGebra', url: 'https://www.geogebra.org/', description: 'Geometry, algebra and graphing tools', emoji: '📐' },
    ],
  },
  {
    title: 'Writing & language',
    links: [
      { name: 'Merriam-Webster', url: 'https://www.merriam-webster.com/', description: 'Dictionary', emoji: '📕' },
      { name: 'Thesaurus.com', url: 'https://www.thesaurus.com/', description: 'Find a better word', emoji: '🔤' },
      { name: 'Google Translate', url: 'https://translate.google.com/', description: 'Translate words and text', emoji: '🌐' },
      { name: 'ZoteroBib', url: 'https://zbib.org/', description: 'Make a bibliography in any style', emoji: '📝' },
    ],
  },
  {
    title: 'Learning',
    links: [
      { name: 'Khan Academy', url: 'https://www.khanacademy.org/', description: 'Free lessons and practice in every subject', emoji: '🌱' },
      { name: 'Quizlet', url: 'https://quizlet.com/', description: 'Flashcards and study sets', emoji: '🗂️' },
      { name: 'Crash Course', url: 'https://thecrashcourse.com/', description: 'Short video courses', emoji: '🎬' },
    ],
  },
  {
    title: 'Science',
    links: [
      { name: 'Ptable', url: 'https://ptable.com/', description: 'Interactive periodic table', emoji: '⚗️' },
      { name: 'PhET Simulations', url: 'https://phet.colorado.edu/', description: 'Science and math simulations', emoji: '🔬' },
    ],
  },
];
