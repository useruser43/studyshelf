// Titles whose files live in Cloudflare R2 instead of public/ (too big for the
// git repo). The bucket "studyledge-files" is served at filesHost, and mirrors
// public/'s layout: apps/<slug>/... and flash/<slug>.swf.
// Upload with scripts/r2-upload.sh, then add the slug here.

export const filesHost = 'https://files.studyledge.com';

export const inStorage = new Set<string>([]);
