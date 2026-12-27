// Posts come from cv-notes with free-form tags (about 17 distinct ones for 7 posts). The site shows
// a small set of topic groups instead, so the filter row stays short. Add a raw tag to a group here
// when a new post brings one; tags that are not listed fall into OTHER.
export const OTHER = 'Khác';

/** Group label -> raw tags (compared without accents or case). Order here is the tie-break order of the filter row. */
export const TAG_GROUPS: Record<string, string[]> = {
  'Đại số tuyến tính': ['đại số tuyến tính', 'ma trận', 'trị riêng', 'vector riêng', 'cosine similarity', 'svd', 'low-rank'],
  'Giải tích & tối ưu': ['giải tích', 'gradient', 'đạo hàm'],
  'Giảm chiều & nén': ['pca', 'giảm chiều', 'svd', 'low-rank', 'nén ảnh'],
  'Xử lý ảnh': ['xử lý ảnh', 'fourier', 'tần số', 'opencv', 'nén ảnh'],
  'Deep learning': ['deep learning'],
};

const key = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase().trim();

const byRaw = new Map<string, string[]>();
for (const [group, raws] of Object.entries(TAG_GROUPS))
  for (const raw of raws) byRaw.set(key(raw), [...(byRaw.get(key(raw)) ?? []), group]);

/** Groups of one raw tag (a tag can belong to more than one, e.g. SVD). */
export const groupsOfTag = (raw: string): string[] => byRaw.get(key(raw)) ?? [OTHER];

/** Groups of a whole post, without repeats, in the order of TAG_GROUPS. */
export const groupsOf = (rawTags: string[]): string[] => {
  // OTHER only when a post has no tag in any group; one unknown tag next to known ones is ignored.
  const known = rawTags.flatMap((t) => byRaw.get(key(t)) ?? []);
  const set = new Set(known.length ? known : [OTHER]);
  const order = [...Object.keys(TAG_GROUPS), OTHER];
  return order.filter((g) => set.has(g));
};

/** Old links used a raw tag (?tag=giải tích): map it to its first group. */
export const aliasOf = (raw: string): string => (Object.keys(TAG_GROUPS).includes(raw) || raw === OTHER ? raw : groupsOfTag(raw)[0]);
