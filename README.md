# xlantz.github.io

Alex Lanterman's personal website, built with [Astro](https://astro.build) and deployed to GitHub Pages on every push to `main`.

- Publishing a post: see [POSTING.md](POSTING.md).
- Settings (links, book, newsletter): `src/site.config.ts`.
- Local development: `npm install`, then `npm run dev`.
- Tests: `npm test` (the real site), `SITE_FIXTURES=1 npm test` (sample posts only) and `SITE_NO_POSTS=1 npm test` (empty state, no posts).
