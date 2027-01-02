import { sections as raw, allLessons, stats, type Lesson, type Section } from '../data/tree';
import { posts, slugOf } from './blog';

/** One diamond: a lesson of the roadmap, or a published post together with every lesson it covers. */
export interface Item extends Lesson { url?: string }
export interface ItemSection extends Omit<Section, 'groups'> { groups: { en: string; vi: string; lessons: Item[] }[] }

// Status of a merged diamond: the least finished of its lessons.
const worst = (ls: Lesson[]): Lesson['status'] =>
  (['todo', 'review', 'done'] as const).find((s) => ls.some((l) => l.status === s))!;

/**
 * The skill tree with one entry per published post. A post names the lessons it covers in its front matter
 * (`lessons: [...]`); inside a section those lessons become one entry, placed where the first of them was,
 * with the title and the link of the post. Lessons without a post stay as they are.
 */
export async function treeWithPosts(): Promise<ItemSection[]> {
  const order = raw.flatMap((s) => s.groups.flatMap((g) => g.lessons.map((l) => l.id)));
  const firstAt = (ids: string[]) => Math.min(...ids.map((id) => order.indexOf(id)).filter((i) => i >= 0));
  // A lesson named by two posts belongs to the post that comes first in the tree.
  const owner = new Map<string, { slug: string; title: string }>();
  const all = (await posts()).filter((p) => p.data.lessons.length).sort((a, b) => firstAt(a.data.lessons) - firstAt(b.data.lessons));
  for (const p of all) for (const id of p.data.lessons) if (!owner.has(id)) owner.set(id, { slug: slugOf(p), title: p.data.title });

  return raw.map((s) => {
    const inSection = s.groups.flatMap((g) => g.lessons);
    const used = new Set<string>();
    const groups = s.groups.map((g) => ({
      ...g,
      lessons: g.lessons.flatMap((l): Item[] => {
        const post = owner.get(l.id);
        if (!post) return [l];
        if (used.has(post.slug)) return [];
        used.add(post.slug);
        const covered = inSection.filter((x) => owner.get(x.id)?.slug === post.slug);
        return [{
          ...l, en: post.title, vi: post.title, status: worst(covered), core: covered.some((x) => x.core),
          hasNote: true, temp: covered.some((x) => x.temp), url: `/blog/${post.slug}/`,
        }];
      }),
    }));
    return { ...s, groups: groups.filter((g) => g.lessons.length) };
  });
}

/** The branch being learned (the last one started and not finished) and its next core lessons. */
export function studyNow(sections: ItemSection[]) {
  const now = sections.filter((s) => { const x = stats(allLessons([s])); return x.done > 0 && x.done < x.total; }).at(-1);
  const next = now ? allLessons([now]).filter((l) => l.core && l.status !== 'done').slice(0, 2) : [];
  return { now, next };
}
