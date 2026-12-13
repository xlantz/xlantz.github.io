import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://xlantz.github.io',
  trailingSlash: 'always',
  redirects: {
    '/posts/reading-cultish-part-1/': '/posts/the-word-cult/',
    '/posts/cultish-chapters-1-2/': '/posts/the-word-cult/',
    '/posts/cultish-chapter-3/': '/posts/the-word-cult/',
    '/posts/cultish-chapter-4/': '/posts/the-word-cult/',
  },
  integrations: [
    sitemap({ filter: (page) => !page.includes('/read/') }),
  ],
});
