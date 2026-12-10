// Turn a code word into the secret room address and its check value.
// Usage: node scripts/room-code.mjs <word>   → paste the output into src/data/room.ts
import { createHash } from 'node:crypto';

const word = (process.argv[2] ?? '').trim().toLowerCase();
if (!word) { console.error('usage: node scripts/room-code.mjs <word>'); process.exit(1); }
const sha = (s) => createHash('sha256').update(s).digest('hex');
const room = sha('studyledge:' + word).slice(0, 16);
console.log(`export const room = '${room}';\nexport const roomCheck = '${sha(room)}';`);
