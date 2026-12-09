import { defineConfig } from 'astro/config';

// SITE_URL / BASE_PATH are set by the deploy workflow.
// - Preview on GitHub Pages:   https://useruser43.github.io  +  /studyshelf
// - Live on the custom domain: https://studyshelf.org        +  /
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://studyshelf.org',
  base: process.env.BASE_PATH ?? '/',
  output: 'static',
  trailingSlash: 'ignore',
});
