// /sitemap.xml: every public page, for search engines.
import type { APIRoute } from 'astro';
import { games } from '../data/games';
import { url } from '../lib/url';

export const GET: APIRoute = ({ site }) => {
  const paths = ['/', '/break/', '/about/', '/privacy/', '/terms/', '/contact/', ...games.map((g) => `/break/${g.slug}/`)];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${new URL(url(p), site).href}</loc></url>`).join('\n')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
