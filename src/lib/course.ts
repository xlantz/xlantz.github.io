import { getCollection, type CollectionEntry } from 'astro:content';
import { lessonById } from '../data/course';

export type LessonPage = CollectionEntry<'course'>;

/** Published free-lesson pages, in syllabus order. Fails the build if a file
 *  names an unknown lesson or a paid one: paid lessons must never be in this
 *  public repository. */
export async function getLessonPages(): Promise<LessonPage[]> {
  const all = await getCollection('course');
  for (const page of all) {
    const lesson = lessonById(page.data.lesson);
    if (!lesson) throw new Error(`Course file "${page.id}" names lesson ${page.data.lesson}, which isn't in src/data/course.ts.`);
    if (lesson.tier !== 'free') throw new Error(`Course file "${page.id}" is lesson ${lesson.id}, a paid lesson. Paid lessons can't live in this public repository.`);
  }
  const order = (id: string) => id.split('.').map(Number).reduce((a, n) => a * 100 + n, 0);
  return all.filter((p) => !p.data.draft).sort((a, b) => order(a.data.lesson) - order(b.data.lesson));
}
