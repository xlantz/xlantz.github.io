import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://xlantz.github.io',
  trailingSlash: 'always',
  redirects: { '/posts/reading-cultish-part-1/': '/posts/cultish-chapters-1-2/' },
  integrations: [
    sitemap({ filter: (page) => !page.includes('/read/') }),
  ],
});
