// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  // Replace with the real domain at launch. Used for canonical links, sitemap and social tags.
  site: 'https://mingara-lifesaving.pages.dev',
  trailingSlash: 'always',
  build: {
    // Keep all CSS in external files so the Content-Security-Policy can forbid inline styles.
    inlineStylesheets: 'never',
  },
});
