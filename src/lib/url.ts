// Prefix internal paths with the site's base path, so links work both at
// https://studyshelf.org/ and at a preview URL like https://<user>.github.io/studyshelf/.
export function url(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${path.replace(/^\//, '')}`;
}
