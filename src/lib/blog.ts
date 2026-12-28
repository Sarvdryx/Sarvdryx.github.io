import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from '../i18n';
import { sections } from '../data/tree';
import { TOPICS, MATHS, OTHER } from '../data/tags';
import { existsSync } from 'node:fs';

export type Post = CollectionEntry<'blog'>;

export const slugOf = (p: Post) => p.id.replace(/\/index$/, '');

// Where each lesson sits in the skill tree: its position in reading order and its topic.
const place = new Map<string, { at: number; topic: string }>();
for (const s of sections) for (const g of s.groups) for (const l of g.lessons) {
  const key = s.id === 'tier-0' && !MATHS.includes(g.en) ? 'tier-0-tools' : s.id;
  place.set(l.id, { at: place.size, topic: TOPICS[key] ?? s.vi });
}
const placeOf = (p: Post) => p.data.lessons.map((id) => place.get(id)).find(Boolean);

/** Newest first; posts of the same day follow the order of the skill tree. */
export async function posts(): Promise<Post[]> {
  const all = await getCollection('blog');
  return all.sort((a, b) => +b.data.date - +a.data.date || readingOrder(a, b));
}
export const readingOrder = (a: Post, b: Post) => (placeOf(a)?.at ?? Infinity) - (placeOf(b)?.at ?? Infinity) || a.id.localeCompare(b.id);

/** Cover drawn by scripts/covers.py, or undefined when the post has none yet. */
export const coverOf = (p: Post) => (existsSync(`public/covers/${slugOf(p)}.jpg`) ? `/covers/${slugOf(p)}.jpg` : undefined);

/** Rough reading time: about 200 words a minute, ignoring code and display formulas. */
export const readMinutes = (body = '') => {
  const text = body.replace(/```[\s\S]*?```/g, '').replace(/\$\$[\s\S]*?\$\$/g, '');
  return Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 200));
};

/** Lower case, no accents ("Giải tích" -> "giai tich") so people can search without typing Vietnamese marks. */
export const norm = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase();

/** A post body as plain text for the search index: no code, formulas, tags or markdown marks. */
export const plainText = (md = '') =>
  md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/\$[^$\n]+\$/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#*_`|>~-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** The topic of a post, from the branch of the skill tree it belongs to. */
export const topicOf = (p: Post) => placeOf(p)?.topic ?? OTHER;

/** Topics that have posts, in the order of the skill tree, with the number of posts. */
export const topicCounts = (list: Post[]) => {
  const order = [...Object.values(TOPICS), OTHER];
  const m = new Map<string, number>();
  for (const p of list) m.set(topicOf(p), (m.get(topicOf(p)) ?? 0) + 1);
  return [...m].sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0])).map(([tag, n]) => ({ tag, n }));
};

export const fmtDate = (d: Date, lang: Lang) =>
  d.toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
