import { defineConfig } from 'astro/config';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

// Wrap a lone image in <figure> and use its alt text as the caption.
function figureImages() {
  return (tree) => {
    const walk = (node) => {
      if (!node.children) return;
      node.children = node.children.map((child) => {
        walk(child);
        const only = child.type === 'element' && child.tagName === 'p' && child.children.length === 1 ? child.children[0] : null;
        if (only && only.type === 'element' && only.tagName === 'img') {
          const alt = only.properties?.alt ?? '';
          const caption = alt
            ? [{ type: 'element', tagName: 'figcaption', properties: {}, children: [{ type: 'text', value: String(alt) }] }]
            : [];
          return { type: 'element', tagName: 'figure', properties: {}, children: [only, ...caption] };
        }
        return child;
      });
    };
    walk(tree);
  };
}

// Wrap each table in a div so a wide table scrolls on its own and a narrow one can fill the column.
function wrapTables() {
  return (tree) => {
    const walk = (node) => {
      if (!node.children) return;
      node.children = node.children.map((child) => {
        if (child.type === 'element' && child.tagName === 'table') {
          return { type: 'element', tagName: 'div', properties: { className: ['table-wrap'] }, children: [child] };
        }
        walk(child);
        return child;
      });
    };
    walk(tree);
  };
}

export default defineConfig({
  site: 'https://sarvdryx.github.io',
  trailingSlash: 'always',
  // The site used to have English pages and Vietnamese ones under /vi/. Keep old links working.
  redirects: {
    '/vi': '/',
    '/vi/roadmap': '/roadmap/',
    '/vi/blog': '/blog/',
    '/vi/blog/[slug]': '/blog/[slug]',
  },
  build: {
    // Put the CSS inside each HTML page instead of a separate hashed file. GitHub Pages caches HTML
    // for a few minutes, so after a deploy a cached page could point to a CSS file that no longer
    // exists and show up unstyled. With the CSS inlined, a page always carries its own styles.
    inlineStylesheets: 'always',
  },
  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [[rehypeKatex, { strict: false }], figureImages, wrapTables],
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' } },
  },
});
