import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://sarvdryx.github.io',
  trailingSlash: 'always',
  build: {
    // Put the CSS inside each HTML page instead of a separate hashed file. GitHub Pages caches HTML
    // for a few minutes, so after a deploy a cached page could point to a CSS file that no longer
    // exists and show up unstyled. With the CSS inlined, a page always carries its own styles.
    inlineStylesheets: 'always',
  },
});
