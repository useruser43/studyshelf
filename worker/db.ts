// Database helpers for the stats Worker. Tables are created on first use
// (CREATE ... IF NOT EXISTS), so a new or empty D1 database just works.

export interface Env {
  DB?: D1Database;
  ASSETS: Fetcher;
  ADMIN_KEY_SHA256?: string;
  DEV?: string;
}

let ready: Promise<void> | null = null;

export function ensureSchema(db: D1Database): Promise<void> {
  ready ??= db
    .batch([
      db.prepare('CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL)'),
      db.prepare('CREATE TABLE IF NOT EXISTS opens (slug TEXT NOT NULL, visitor TEXT NOT NULL, hour INTEGER NOT NULL, day TEXT NOT NULL, PRIMARY KEY (slug, visitor, hour))'),
      db.prepare('CREATE INDEX IF NOT EXISTS opens_day ON opens (day)'),
      db.prepare('CREATE TABLE IF NOT EXISTS open_totals (slug TEXT PRIMARY KEY, n INTEGER NOT NULL)'),
      db.prepare('CREATE TABLE IF NOT EXISTS reports (id INTEGER PRIMARY KEY, slug TEXT NOT NULL, visitor TEXT NOT NULL, day TEXT NOT NULL, note TEXT NOT NULL DEFAULT \'\', created TEXT NOT NULL, resolved TEXT, resolution TEXT, UNIQUE (slug, visitor, day))'),
    ])
    .then(() => undefined)
    .catch((e) => { ready = null; throw e; });
  return ready;
}

// A random salt kept in the database, so visitor hashes can't be reversed by
// trying every IP address (the repo is public, so it can't live in the code).
let saltCache: string | null = null;
export async function salt(db: D1Database): Promise<string> {
  if (saltCache) return saltCache;
  const fresh = [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, '0')).join('');
  await db.prepare('INSERT OR IGNORE INTO meta (k, v) VALUES (\'salt\', ?)').bind(fresh).run();
  saltCache = (await db.prepare('SELECT v FROM meta WHERE k = \'salt\'').first<string>('v')) ?? fresh;
  return saltCache;
}

export async function sha256(s: string): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export const today = (now = new Date()) => now.toISOString().slice(0, 10);
export const hourNumber = (now = new Date()) => Math.floor(now.getTime() / 3_600_000);

/** Anonymous visitor id: changes every day, holds no IP. */
export async function visitor(req: Request, s: string, day: string): Promise<string> {
  const ip = req.headers.get('CF-Connecting-IP') ?? req.headers.get('X-Forwarded-For') ?? 'local';
  const ua = req.headers.get('User-Agent') ?? '';
  return (await sha256(`${s}|${day}|${ip}|${ua}`)).slice(0, 32);
}
