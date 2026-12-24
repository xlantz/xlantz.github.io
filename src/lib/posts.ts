import { getCollection, type CollectionEntry } from 'astro:content';
import { SHELVES, type Shelf } from '../data/shelves';
import { site } from '../site.config';

export type Post = CollectionEntry<'posts'> | CollectionEntry<'fixturePosts'>;

export async function getPublishedPosts(): Promise<Post[]> {
  // Test modes: SITE_FIXTURES=1 builds with only the fixture posts,
  // SITE_NO_POSTS=1 builds with none (to check the empty state).
  if (process.env.SITE_NO_POSTS) return [];
  const all: Post[] = process.env.SITE_FIXTURES
    ? await getCollection('fixturePosts')
    : await getCollection('posts');
  const newest = all
    .filter((p) => !p.data.draft)
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf() || b.id.localeCompare(a.id));
  return groupSeries(newest);
}

/** Keeps newest-first order, but lists each series as one block in part order,
 *  placed where its newest post would appear. */
function groupSeries(posts: Post[]): Post[] {
  const out: Post[] = [];
  const done = new Set<string>();
  for (const p of posts) {
    const series = p.data.series;
    if (!series) { out.push(p); continue; }
    if (done.has(series)) continue;
    done.add(series);
    out.push(...posts.filter((q) => q.data.series === series)
      .sort((a, b) => (a.data.part ?? 0) - (b.data.part ?? 0)));
  }
  return out;
}

export async function getShelvesWithPosts(): Promise<Shelf[]> {
  const posts = await getPublishedPosts();
  const withPosts = SHELVES.filter((s) => posts.some((p) => p.data.shelf === s.id));
  // With the finance focus, the finance and tech shelves list first.
  if (site.focus !== 'finance') return withPosts;
  const first = (s: Shelf) => (s.id === 'finance' || s.id === 'tech' ? 0 : 1);
  return [...withPosts].sort((a, b) => first(a) - first(b));
}

export async function getStartHere(): Promise<Post[]> {
  return (await getPublishedPosts()).filter((p) => p.data.startHere).slice(0, 5);
}

export const postUrl = (p: Post) => `/posts/${p.id}/`;
export const formatDate = (d: Date) =>
  d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
