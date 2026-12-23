# xlantz.github.io

Alex Lanterman's personal website, built with [Astro](https://astro.build) and deployed to GitHub Pages on every push to `main`.

- Publishing a post: see [POSTING.md](POSTING.md).
- Settings (links, book, newsletter): `src/site.config.ts`.
- Homepage focus: set `focus` in `src/site.config.ts` to `'finance'` (financial systems and automation first) or `'language'` (book, linguistics and persuasion first).
- Local development: `npm install`, then `npm run dev`.
- Tests: `npm test` (the real site), `SITE_FIXTURES=1 npm test` (sample posts only) and `SITE_NO_POSTS=1 npm test` (empty state, no posts).
