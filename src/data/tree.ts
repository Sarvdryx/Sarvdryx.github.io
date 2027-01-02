import raw from './skill-tree.json';
import type { Status } from '../i18n';

export type Track = 'core' | 'cv' | 'nlp' | 'systems';
export interface Lesson { id: string; en: string; vi: string; core: boolean; status: 'todo' | 'review' | 'done'; hasNote: boolean; temp: boolean }
export interface Group { en: string; vi: string; lessons: Lesson[] }
export interface Section { id: string; track: Track; en: string; vi: string; notice?: { en: string; vi: string }; groups: Group[] }

// The tree as cv-notes exports it, one entry per lesson. Pages show `treeWithPosts()` from lib/tree.ts instead.
export const sections = (raw as { sections: Section[] }).sections;

export const shown = (l: Lesson): Status =>
  l.status === 'done' ? 'done' : l.status === 'review' ? 'review' : l.temp ? 'temp' : 'todo';

export const allLessons = <L extends Lesson>(s: { groups: { lessons: L[] }[] }[]) => s.flatMap((x) => x.groups.flatMap((g) => g.lessons));

export const stats = (ls: Lesson[]) => {
  const done = ls.filter((l) => l.status === 'done').length;
  return { done, total: ls.length, pct: ls.length ? Math.round((100 * done) / ls.length) : 0 };
};

export const tracks: Track[] = ['core', 'cv', 'nlp', 'systems'];
