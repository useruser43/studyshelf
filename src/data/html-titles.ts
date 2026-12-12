// HTML5 titles, self-hosted: each one is a folder public/apps/<slug>/ with an
// index.html, shown in a frame on its title page.
// Imported from github.com/HTML5GameArchive/gfiles on 2026-12-10. Trackers and
// other sites' ads were stripped with scripts/clean-html-title.py; titles that
// were broken, ad-heavy, needed outside servers, or had a file over 25 MiB
// (the Cloudflare limit) were left out.
//
// To add one: put its folder in public/apps/<slug>/, run the clean script on
// it, and add a row below.

import type { Category, Game } from './games';
import { colorFor, emojiFor, imageFor } from './flash-games';

type Row = [slug: string, name: string, category: Category, description: string];

const rows: Row[] = [
  ['2048', '2048', 'Puzzle', 'Slide matching tiles together to reach 2048.'],
  ['asteroids', 'Asteroids', 'Arcade', 'Steer your ship and blast drifting rocks before they hit you.'],
  ['basket-bros', 'Basket Bros', 'Sports', 'Fast arcade basketball with goofy physics.'],
  ['basketball-legends', 'Basketball Legends', 'Sports', 'Two-on-two basketball with special moves and dunks.'],
  ['basketball-stars', 'Basketball Stars', 'Sports', 'One-on-one street basketball with flashy shots.'],
  ['bitlife', 'BitLife', 'Simulation', 'Live a whole life one choice at a time, from birth to old age.'],
  ['breakout', 'Breakout', 'Arcade', 'Bounce the ball off your paddle to break every brick.'],
  ['chess', 'Chess', 'Board', 'Classic chess against the computer.'],
  ['clicker-heroes', 'Clicker Heroes', 'Casual', 'Click to defeat monsters and hire heroes to do it for you.'],
  ['cluster-rush', 'Cluster Rush', 'Platformer', 'Leap between speeding trucks without falling off.'],
  ['cookie-clicker', 'Cookie Clicker', 'Casual', 'Bake cookies, buy grandmas, and build a cookie empire.'],
  ['cubefield', 'Cubefield', 'Arcade', 'Weave through an endless field of cubes at high speed.'],
  ['cut-the-rope', 'Cut the Rope', 'Puzzle', 'Cut the ropes to drop candy into Om Nom\'s mouth.'],
  ['cut-the-rope-time-travel', 'Cut the Rope Time Travel', 'Puzzle', 'Feed two Om Noms across different eras.'],
  ['dino-run', 'Dino Run', 'Arcade', 'Jump the cacti as the dinosaur runs faster and faster.'],
  ['doodle-jump', 'Doodle Jump', 'Arcade', 'Bounce higher and higher on an endless column of platforms.'],
  ['drive-mad', 'Drive Mad', 'Driving', 'Get your truck across wild physics tracks in one piece.'],
  ['flappy-bird', 'Flappy Bird', 'Arcade', 'Tap to flap through the pipes.'],
  ['gladihoppers', 'Gladihoppers', 'Action', 'Hop-fight in the arena with floppy gladiators.'],
  ['hexgl', 'HexGL', 'Racing', 'Futuristic hover racing at very high speed.'],
  ['highway-traffic', 'Highway Traffic', 'Driving', 'Weave through highway traffic as fast as you dare.'],
  ['monkey-mart', 'Monkey Mart', 'Simulation', 'Run a supermarket staffed by monkeys.'],
  ['retro-bowl', 'Retro Bowl', 'Sports', 'Coach your own retro football team, on and off the field.'],
  ['rooftop-snipers', 'Rooftop Snipers', 'Action', 'Two-button rooftop shootouts, solo or with a friend.'],
  ['run-3', 'Run 3', 'Platformer', 'Run and jump through a space tunnel, turning the walls into floors.'],
  ['slope', 'Slope', 'Arcade', 'Steer a ball down an endless sloped track.'],
  ['snake-classic', 'Snake Classic', 'Arcade', 'Eat apples and grow without hitting your tail.'],
  ['space-invaders', 'Space Invaders', 'Arcade', 'Shoot down the invading aliens before they land.'],
  ['stack', 'Stack', 'Arcade', 'Stack sliding blocks as high as you can.'],
  ['subway-surfers-nyc', 'Subway Surfers NYC', 'Arcade', 'Train-dodging through New York.'],
  ['subway-surfers-singapore', 'Subway Surfers Singapore', 'Arcade', 'Train-dodging through Singapore.'],
  ['tiny-fishing', 'Tiny Fishing', 'Casual', 'Cast your line deeper and catch rarer fish.'],
  ['tunnel-rush', 'Tunnel Rush', 'Arcade', 'Dodge obstacles in a spinning tunnel.'],
  ['vex-3', 'Vex 3', 'Platformer', 'Run, jump, and slide past deadly traps.'],
  ['vex-4', 'Vex 4', 'Platformer', 'More trap-filled stick-figure levels.'],
  ['vex-5', 'Vex 5', 'Platformer', 'Even more traps and harder levels.'],
  ['vex-6', 'Vex 6', 'Platformer', 'The sixth set of trap-filled levels.'],
];

export const htmlTitles: Game[] = rows.map(([slug, name, category, description]) => ({
  slug,
  name,
  description,
  category,
  embed: `/apps/${slug}/`,
  image: imageFor(slug),
  color: colorFor(slug),
  emoji: emojiFor[category],
  controls: 'Click inside first so it gets your keyboard. Most use the mouse, arrow keys, or WASD.',
  added: '2026-12-10',
}));
