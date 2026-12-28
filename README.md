# sarvdryx.github.io

Personal site of Nguyễn Nhựt Huy, built with [Astro](https://astro.build) and hosted on GitHub Pages.

- `/`: home page
- `/roadmap/`: AI skill tree with learning progress
- `/blog/`: blog posts with formulas rendered by KaTeX, search and topic filter (old `/vi/...` links redirect here)

## Where the data comes from

`src/data/skill-tree.json` is generated from `skill-tree.yaml` in the private `cv-notes` repo. Do not edit it here: change `skill-tree.yaml` in cv-notes and push. Its workflow exports the JSON (lesson titles and status only, no note content) and pushes it to this repo, which redeploys the site.

## Blog posts

`src/content/blog/<slug>/index.md` (plus the images next to it) is generated from the private `cv-notes` repo. Do not edit it here. A note in cv-notes becomes a post only when its front matter says `public: true`; the same workflow that sends the tree runs `python scripts/build.py --export-blog` and pushes the result here. A post lists the skill-tree lessons it covers (`lessons:` in the front matter) and links to them. Remove `public: true` from a note and the post disappears from the site at the next sync (it stays in git history, so never mark a note public if it must not be seen).

### Covers

Every post has a cover in `public/covers/<slug>.jpg`, shown on the cards, at the top of the post and in link previews. They are real photographs, and `scripts/covers.py` runs the operation of the lesson on them when there is one; it also makes the pictures inside the lens on the home page (`public/hero/`). The line under each cover (what it shows, who took the photo) is in `src/data/covers.ts`. For a new post, add a function named after its slug, add its line, and run `python scripts/covers.py <slug>`. Without a cover the site shows a coloured panel with the topic name.

The topic of a post and the previous/next links come from its place in the skill tree (`src/data/tags.ts`, `src/lib/blog.ts`), not from the tags in the note.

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
├── i18n.ts                all interface text (Vietnamese only)
├── layouts/Base.astro     header, footer, light/dark toggle
├── content/blog/          generated blog posts, do not edit
├── content.config.ts      schema of the blog posts
├── lib/blog.ts            list posts, reading time, dates
├── components/            Home, Lens, Roadmap, Tree, Sky, BlogIndex, BlogPost, PostCard, Cover
└── pages/                 pages (Vietnamese)
```

New portfolio pages go in `src/pages/`, with their text in `src/i18n.ts`, and a link in the header in `src/layouts/Base.astro`.
