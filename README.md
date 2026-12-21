# sarvdryx.github.io

Personal site of Nguyen Nhut Huy, built with [Astro](https://astro.build) and hosted on GitHub Pages.

- `/` and `/vi/`: home page (English, Vietnamese)
- `/roadmap/` and `/vi/roadmap/`: AI skill tree with learning progress
- `/blog/` and `/vi/blog/`: blog posts (written in Vietnamese), with formulas rendered by KaTeX

## Where the data comes from

`src/data/skill-tree.json` is generated from `skill-tree.yaml` in the private `cv-notes` repo. Do not edit it here: change `skill-tree.yaml` in cv-notes and push. Its workflow exports the JSON (lesson titles and status only, no note content) and pushes it to this repo, which redeploys the site.

## Blog posts

`src/content/blog/<slug>/index.md` (plus the images next to it) is generated from the private `cv-notes` repo. Do not edit it here. A note in cv-notes becomes a post only when its front matter says `public: true`; the same workflow that sends the tree runs `python scripts/build.py --export-blog` and pushes the result here. A post lists the skill-tree lessons it covers (`lessons:` in the front matter) and links to them. Remove `public: true` from a note and the post disappears from the site at the next sync (it stays in git history, so never mark a note public if it must not be seen).

Formulas use `remark-math` + `rehype-katex`; the KaTeX stylesheet and fonts live in `public/katex/` so their URLs never change between deploys.

## Run locally

```
npm install
npm run dev        # http://localhost:4321
npm run build      # output in dist/
```

To preview a change to the tree before pushing cv-notes, run in cv-notes:

```
python scripts/build.py --export ../Sarvdryx.github.io/src/data/skill-tree.json
```

## Layout

```
src/
├── data/skill-tree.json   generated, do not edit
├── data/tree.ts           types and progress helpers
├── i18n.ts                all interface text in English and Vietnamese
├── layouts/Base.astro     header, footer, language switch
├── content/blog/          generated blog posts, do not edit
├── content.config.ts      schema of the blog posts
├── lib/blog.ts            list posts, reading time, dates
├── components/            Home, Roadmap, Tree, Sky, BlogIndex, BlogPost, PostCard
└── pages/                 English pages; pages/vi/ holds the Vietnamese ones
```

New portfolio pages go in `src/pages/` (English) and `src/pages/vi/` (Vietnamese), with their text in `src/i18n.ts`, and a link in the header in `src/layouts/Base.astro`.
