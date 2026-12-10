import { getCollection, type CollectionEntry } from 'astro:content';
import { SHELVES, type Shelf } from '../data/shelves';

export type Post = CollectionEntry<'posts'> | CollectionEntry<'fixturePosts'>;

export async function getPublishedPosts(): Promise<Post[]> {
  // Test modes: SITE_FIXTURES=1 builds with only the fixture posts,
  // SITE_NO_POSTS=1 builds with none (to check the empty state).
  if (process.env.SITE_NO_POSTS) return [];
  const all: Post[] = process.env.SITE_FIXTURES
    ? await getCollection('fixturePosts')
    : await getCollection('posts');
  return all
    .filter((p) => !p.data.draft)
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf() || b.id.localeCompare(a.id));
}

export async function getShelvesWithPosts(): Promise<Shelf[]> {
  const posts = await getPublishedPosts();
  return SHELVES.filter((s) => posts.some((p) => p.data.shelf === s.id));
}

export async function getStartHere(): Promise<Post[]> {
  return (await getPublishedPosts()).filter((p) => p.data.startHere).slice(0, 5);
}

export const postUrl = (p: Post) => `/posts/${p.id}/`;
export const formatDate = (d: Date) =>
  d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
