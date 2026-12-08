# Personal Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Alex Lanterman's personal brand site (direction A, "The Author") as a static Astro site served at the root of xlantz.github.io.

**Architecture:** Astro static site in the `xlantz/xlantz.github.io` repo, deployed by GitHub Actions to GitHub Pages. Posts are Markdown files in a content collection; shelves, the homepage lists and nav are generated from those posts, so anything without a finished post never renders. The email signup posts to a hosted newsletter form; the free chapter is an unlisted, noindex page.

**Tech Stack:** Astro 7.4, @astrojs/sitemap, @astrojs/rss 4.0, Node 22, node:test for build-output tests, GitHub Actions (`withastro/action`).

**Spec:** [Personal website design](https://claude.ai/artifact/4F7ri2mr7Umu8okuAZjG1F) (approved Dec 7, 2026) and the [direction A mockup](https://claude.ai/artifact/DkL8BvMVvd6zN62snFgKTz). Content rules for scam/persuasion work: [Brand Brief](https://claude.ai/artifact/BGBNbT1wvB1ZrYX6qFRib9).

## Global Constraints

- Colors: ground `#f7f2ea`, ink `#23201c`, muted `#4a443c`, accent slate blue `#3f5679` (hover `#2c3e5a`), secondary rust `#a4471f`, dark band `#23201c`, card `#fffdf9`, rule `#e3d9ca`.
- Fonts: Fraunces (600) headings, Inter (400/500/600) body, from Google Fonts.
- Hero label: "Linguist · Author · Student of Biblical Hebrew". Headline: "How language persuades us, and how to tell when it's being used against you." Intro line ends: "I read them the way I study scripture: closely, word by word, and in the original language when I can."
- Shelves, in order: Scams & Frauds (`scams`), Persuasion & Rhetoric (`persuasion`), Money & Belief (`money-belief`), Language (`language`).
- Finished work only: no "coming soon", no in-progress or not-started projects, no brainstorm topics. A shelf, the Latest list and Start here render only when they hold a published post.
- Book: "You're Not Bad at Languages", subtitle "The Real Tools a Linguist Uses to Learn Any Language", Amazon link `https://www.amazon.com/dp/B0HRNVH5RV`.
- Links: Math Journey `https://xlantz.github.io/math-journey/`, Scripture & Biblical Languages `https://xlantz.github.io/scripture-and-languages/`, YouTube `https://www.youtube.com/@xlantzA`, TikTok `https://www.tiktok.com/@xlantz`, Instagram `https://www.instagram.com/xlantz/`, LinkedIn `https://www.linkedin.com/in/alexander-lanterman/`, GitHub `https://github.com/xlantz`.
- Privacy: no phone number, no family details, no employer system names, loan data or figures beyond the public resume. No resume PDF (the current one carries a phone number) until Alex supplies one without it.
- Free chapter: Introduction + "Common Myths and Misconceptions" only, as a web page, never a downloadable file.
- No folder or page named `math-journey` or `scripture-and-languages` in this repo (those paths belong to Alex's other Pages repos).
- Assets: `author-photo.png` and `book-cover.jpg` from `/mnt/project-files/website-assets/`, resized for web.

## Review Focus

1. Zero published posts (the launch state): the build succeeds, the homepage shows no shelves, Latest or Start here, and nav has no Writing link. Test in Task 2 and Task 3.
2. A post with `draft: true` never appears in any page, list, RSS or sitemap. Test in Task 2.
3. A post without `youtubeId` renders with no empty embed box. Test in Task 2.
4. The free-chapter page is absent from the sitemap, RSS, nav and every other page's links, and carries `noindex`. Test in Task 5.
5. At 360px wide, no page scrolls sideways (grids collapse to one column). Checked by the CSS rule test in Task 1 and a manual check in Task 6.

---

### Task 1: Scaffold, base layout and deploy

**Files:**
- Create: `package.json`, `astro.config.mjs`, `src/site.config.ts`, `src/styles/global.css`, `src/layouts/Base.astro`, `src/components/Header.astro`, `src/components/Footer.astro`, `src/pages/index.astro` (placeholder), `.github/workflows/deploy.yml`, `tests/helpers.mjs`, `tests/layout.test.mjs`, `public/images/` (photo, cover)

**Interfaces:**
- Produces: `site` object from `src/site.config.ts` with `name`, `links` (keys above), `book {title, subtitle, amazonUrl, cover}`, `newsletter {formAction, freeChapterPath}`. `Base.astro` props `{title: string; description: string; noindex?: boolean}` with a default slot. `tests/helpers.mjs` exports `read(path: string): string` (reads `dist/<path>`) and `exists(path: string): boolean`.
- `npm test` runs `astro build && node --test tests/`. `SITE_FIXTURES=1` adds the fixture posts (Task 2).

- [ ] **Step 1: Write the failing test** `tests/layout.test.mjs`: `dist/index.html` contains `Alex Lanterman`, links to YouTube, TikTok, Instagram, Math Journey and Scripture & Biblical Languages URLs above, `fonts.googleapis.com/css2?family=Fraunces`, and does not match `/\d{3}[.\-) ]\d{3}[.\- ]\d{4}/` (no phone number); `global.css` contains a `@media (max-width: 720px)` rule setting grids to one column.
- [ ] **Step 2: Run `npm test`.** Expected: FAIL (no build yet).
- [ ] **Step 3: Implement** the files above. `astro.config.mjs`: `site: 'https://xlantz.github.io'`, sitemap integration. Header nav: The Book, Projects, Work, About (Writing added in Task 2). Footer: other projects + social links. `deploy.yml`: on push to `main`, `withastro/action` then `actions/deploy-pages`.
- [ ] **Step 4: Run `npm test`.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: scaffold site, base layout and Pages deploy`.

### Task 2: Posts, shelves and post pages

**Files:**
- Create: `src/content.config.ts`, `src/lib/posts.ts`, `src/data/shelves.ts`, `src/pages/writing/index.astro`, `src/pages/writing/[shelf].astro`, `src/pages/posts/[slug].astro`, `src/components/YouTube.astro`, `src/components/SourcesBox.astro`, `src/components/SignupBlock.astro`, `src/components/BookBlock.astro`, `src/pages/rss.xml.ts`, `tests/fixtures/posts/*.md` (3 published across `scams` and `language`, 1 with `youtubeId`, 1 `draft: true`), `tests/posts.test.mjs`
- Modify: `src/components/Header.astro` (Writing link when posts exist)

**Interfaces:**
- Post frontmatter schema: `title: string`, `date: date`, `shelf: 'scams'|'persuasion'|'money-belief'|'language'`, `summary: string`, `youtubeId?: string`, `sources?: {label: string; url: string}[]`, `startHere?: boolean`, `draft: boolean = false`.
- `src/lib/posts.ts`: `getPublishedPosts(): Promise<Post[]>` (drafts removed, newest first), `getShelvesWithPosts(): Promise<Shelf[]>`, `getStartHere(): Promise<Post[]>` (max 5).
- `shelves.ts`: `SHELVES: {id, title, blurb}[]` in Global Constraints order, blurbs from the mockup.

- [ ] **Step 1: Write failing tests** `tests/posts.test.mjs` (built with `SITE_FIXTURES=1`): the published fixture slugs exist under `posts/`; the draft slug exists nowhere in `dist` (grep all files) and not in `rss.xml`; `writing/scams/` and `writing/language/` exist, `writing/persuasion/` and `writing/money-belief/` do not; the video post HTML contains `youtube-nocookie.com/embed/<id>`; a non-video post contains no `youtube`; a post with `sources` renders a "Sources" heading. A second test, without `SITE_FIXTURES`: no `writing/` dir and no "Writing" in the header.
- [ ] **Step 2: Run** `SITE_FIXTURES=1 npm test` and `npm test`. Expected: FAIL.
- [ ] **Step 3: Implement.** Collection uses the glob loader on `src/content/posts`, plus `tests/fixtures/posts` when `process.env.SITE_FIXTURES`. Post page order: title, shelf, date, YouTube (if any), body, Sources (if any), SignupBlock, BookBlock. Scam posts get a "Case file" label.
- [ ] **Step 4: Run both test commands.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: posts collection, shelf pages and post layout`.

### Task 3: Homepage

**Files:**
- Modify: `src/pages/index.astro`
- Create: `src/components/Hero.astro`, `src/components/ShelfCards.astro`, `src/components/HebrewBand.astro`, `src/components/LatestList.astro`, `tests/home.test.mjs`

**Interfaces:**
- Consumes: `getShelvesWithPosts`, `getPublishedPosts` (first 3), `SignupBlock`, `BookBlock`, `site`.

- [ ] **Step 1: Write failing tests:** home contains the hero label, headline and intro line verbatim; contains `B0HRNVH5RV`; contains `scripture-and-languages`; contains no "coming soon" (case-insensitive) and no "Follow the series". Without fixtures: no "Start with a shelf" and no "Latest". With fixtures: both present, and only the two populated shelves appear.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement** to match the direction A mockup section order: hero (photo in arched frame) → book band → shelves → Hebrew band (button "Visit the scripture site") → Latest → footer.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: homepage`.

### Task 4: Book, Projects, Work, About and Start here pages

**Files:**
- Create: `src/pages/book.astro`, `src/pages/projects.astro`, `src/pages/work.astro`, `src/pages/about.astro`, `src/pages/start-here.astro`, `tests/pages.test.mjs`

- [ ] **Step 1: Write failing tests:** each page exists with its `<h1>`; Projects lists exactly the book, Math Journey and Scripture & Biblical Languages and does not contain "Kind Influence" or "Anatomy of a Scam"; Work contains "13" automated processes language and no "Norman", "Arivo" system internals beyond the employer name and title on the public resume; About lists the hobbies from the spec and the instruments as a past interest; `start-here/` exists only with fixtures.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.** Work copy: roles and education from the resume (Drive "Alex Lanterman Resume.docx"), automation story in general terms (about 66 to 69 hours a month saved, 13 processes), LinkedIn link, no PDF. About: short bio, hobbies, photo.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: book, projects, work, about and start-here pages`.

### Task 5: Email signup and free-chapter reader

**Files:**
- Create: `src/pages/read/[token].astro` (single static path from `site.newsletter.freeChapterPath`), `src/content/chapter/introduction.md`, `src/content/chapter/myths.md`, `src/styles/reader.css`, `src/scripts/reader-guard.ts`, `tests/reader.test.mjs`
- Modify: `astro.config.mjs` (sitemap `filter` excludes `/read/`), `src/components/SignupBlock.astro` (form `action` = `site.newsletter.formAction`, `method="post"`, email input with label)

**Interfaces:**
- `site.newsletter.formAction`: Buttondown embed URL `https://buttondown.com/api/emails/embed-subscribe/<username>`; `<username>` stays a clearly marked config value until Alex creates the account.

- [ ] **Step 1: Write failing tests:** the reader page exists at the configured path, contains `<meta name="robots" content="noindex, nofollow">`, the Introduction and "Common Myths and Misconceptions" headings, and a "Buy on Amazon" link after each; `reader.css` has `@media print` hiding the article; no other file in `dist` links to the reader path; `sitemap-*.xml` and `rss.xml` don't contain it; the signup form posts to `formAction`.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.** Convert the two sections from the manuscript (`Youre Not Bad at Languages - FULL MANUSCRIPT.docx`) to Markdown, keeping Alex's wording. Reader guard blocks `copy`, `cut`, `contextmenu`, and Ctrl/Cmd+S, P, C; CSS `user-select: none`. Path token: 16 random hex chars, generated once and stored in `site.config.ts`.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: newsletter signup and free-chapter reader`.

### Task 6: Posting workflow and launch checks

**Files:**
- Create: `src/content/posts/_TEMPLATE.md` (draft, excluded by the `_` prefix in the glob), `POSTING.md`, `README.md`

- [ ] **Step 1:** Write `POSTING.md`: publish from github.com in 5 steps (copy template, fill frontmatter, write, set `draft: false`, commit), how to add a YouTube ID, sources and `startHere`.
- [ ] **Step 2:** Run `npm test` and `SITE_FIXTURES=1 npm test`. Expected: all PASS.
- [ ] **Step 3:** Run `npx astro preview` and check home, a fixture post and the reader page at 360px and 1280px widths: no sideways scroll, photo and cover load.
- [ ] **Step 4: Commit** `docs: posting guide` and push to `main`. Expected: the deploy workflow succeeds and https://xlantz.github.io/ serves the homepage, while /math-journey/ and /scripture-and-languages/ still load.
