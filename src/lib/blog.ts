import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from '../i18n';
import { groupsOf } from '../data/tags';

export type Post = CollectionEntry<'blog'>;

export const slugOf = (p: Post) => p.id.replace(/\/index$/, '');

export async function posts(): Promise<Post[]> {
  const all = await getCollection('blog');
  return all.sort((a, b) => +b.data.date - +a.data.date);
}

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

/** Topic groups of a post (see data/tags.ts): what the site shows and filters by instead of the raw tags. */
export const groupsOfPost = (p: Post) => groupsOf(p.data.tags);

/** Every topic group with the number of posts in it, most used first. */
export const tagCounts = (list: Post[]) => {
  const m = new Map<string, number>();
  for (const p of list) for (const t of groupsOfPost(p)) m.set(t, (m.get(t) ?? 0) + 1);
  return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'vi')).map(([tag, n]) => ({ tag, n }));
};

export const fmtDate = (d: Date, lang: Lang) =>
  d.toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
