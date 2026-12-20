# sarvdryx.github.io

Personal site of Nguyen Nhut Huy, built with [Astro](https://astro.build) and hosted on GitHub Pages.

- `/` and `/vi/`: home page (English, Vietnamese)
- `/roadmap/` and `/vi/roadmap/`: AI skill tree with learning progress

## Where the data comes from

`src/data/skill-tree.json` is generated from `skill-tree.yaml` in the private `cv-notes` repo. Do not edit it here: change `skill-tree.yaml` in cv-notes and push. Its workflow exports the JSON (lesson titles and status only, no note content) and pushes it to this repo, which redeploys the site.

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
├── components/            Home, Roadmap, Node (one box in the branch diagram)
└── pages/                 English pages; pages/vi/ holds the Vietnamese ones
```

New portfolio pages go in `src/pages/` (English) and `src/pages/vi/` (Vietnamese), with their text in `src/i18n.ts`, and a link in the header in `src/layouts/Base.astro`.
