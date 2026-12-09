// "Rooms": useful web tools and destinations, shown on /rooms.
// Many sites block embedding, so rooms always open in a new tab.

export interface Room {
  name: string;
  description: string;
  url: string;
  icon: string;   // single emoji or symbol
  tag: string;    // short label above the title, e.g. 'STUDY TOOL'
}

export const rooms: Room[] = [
  // {
  //   name: 'Desmos Calculator',
  //   description: 'Free graphing calculator for math class.',
  //   url: 'https://www.desmos.com/calculator',
  //   icon: '∑',
  //   tag: 'STUDY TOOL',
  // },
];
