import { defineConfig } from 'astro/config';

// SITE_URL / BASE_PATH are set by the deploy workflow.
// - Preview on GitHub Pages:   https://useruser43.github.io  +  /studyledge
// - Live on the custom domain: https://studyledge.com        +  /
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://studyledge.com',
  base: process.env.BASE_PATH ?? '/',
  output: 'static',
  trailingSlash: 'ignore',
});
