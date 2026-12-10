// The game library. Every entry here gets a card on the home page
// and its own page at /sources/<slug>/.
//
// Two ways to add a game:
//   1. Self-hosted: put the game's files in public/play/<slug>/ (with an index.html)
//      and set  embed: '/play/<slug>/'
//   2. External: set  embed  to the full URL of an embeddable game page.
//
// Thumbnails go in public/thumbs/<slug>.png (16:9, about 640x360). If the image
// is missing, the card shows `emoji` on a `color` gradient instead.

export interface Game {
  slug: string;          // url-safe id, e.g. 'block-drop'
  name: string;          // display name
  description: string;   // one or two sentences
  category: Category;
  embed: string;         // '/play/<slug>/' or 'https://...'
  image?: string;        // '/thumbs/<slug>.png'
  color?: string;        // tile background, e.g. '#3b6fb5'
  emoji?: string;        // fallback art, e.g. '🧩'
  controls?: string;     // shown under the player
  added: string;         // 'YYYY-MM-DD', newest get a "New" badge
}

export const categories = [
  'Action',
  'Arcade',
  'Puzzle',
  'Strategy',
  'Board',
  'Sports',
  'Racing',
  'Driving',
  'Simulation',
  'Adventure',
  'Platformer',
  'Casual',
] as const;
export type Category = (typeof categories)[number];

import { flashGames } from './flash-games';

export const games: Game[] = [
  ...flashGames,  // Flash games: edit them in src/data/flash-games.ts

  // Example (copy, uncomment, and fill in):
  // {
  //   slug: 'block-drop',
  //   name: 'Block Drop',
  //   description: 'Stack falling blocks and clear lines before the board fills up.',
  //   category: 'Puzzle',
  //   embed: '/play/block-drop/',
  //   image: '/thumbs/block-drop.png',
  //   color: '#3b6fb5',
  //   emoji: '🧱',
  //   controls: 'Arrow keys to move and rotate. Space to drop.',
  //   added: '2026-12-09',
  // },
];
