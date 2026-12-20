// Layout of the illustrated tree (viewBox 1200 x 1250). Flat style: a brown trunk that forks,
// one cloud-shaped canopy per knowledge branch above the ground, and natural roots below it.
type P = [number, number];
export type Bez = [P, P, P, P];

export const VIEW = { w: 1200, h: 1250, ground: 720 };

/** Canopies, drawn back to front. `shade` picks one of the greens. */
export const CANOPIES: { id: string; x: number; y: number; shade: number }[] = [
  { id: 'gpu', x: 590, y: 135, shade: 4 },
  { id: 'formats', x: 726, y: 150, shade: 2 },
  { id: 'compression', x: 465, y: 200, shade: 3 },
  { id: 'deployment', x: 805, y: 245, shade: 1 },
  { id: 'rag', x: 955, y: 345, shade: 3 },
  { id: 'cv-tasks', x: 290, y: 300, shade: 0 },
  { id: 'nlp', x: 775, y: 440, shade: 2 },
  { id: 'cv-architectures', x: 440, y: 440, shade: 1 },
];
export const GREENS = ['#3b7a2a', '#4d9131', '#62a83a', '#7dbb3f', '#97cc4f'];

/** Branches inside the crown (mostly hidden by foliage, visible in the gaps). [curve, start width, end width] */
export const BRANCHES: [Bez, number, number][] = [
  [[[592, 560], [540, 520], [490, 470], [440, 440]], 34, 16],
  [[[440, 440], [390, 390], [340, 340], [290, 300]], 18, 8],
  [[[608, 560], [660, 520], [720, 470], [775, 440]], 34, 16],
  [[[775, 440], [840, 410], [900, 375], [955, 345]], 16, 7],
  [[[600, 560], [598, 470], [602, 360], [610, 280]], 30, 16],
  [[[610, 285], [560, 250], [510, 225], [465, 200]], 13, 6],
  [[[608, 285], [600, 230], [594, 180], [590, 135]], 12, 5],
  [[[612, 285], [655, 240], [700, 190], [726, 150]], 12, 5],
  [[[614, 290], [680, 275], [750, 262], [805, 245]], 13, 6],
];

/** Main roots, one per foundation tier: curve and where its label goes. */
export const ROOTS: { id: string; c: Bez; w: [number, number]; label: P }[] = [
  { id: 'tier-2', c: [[635, 735], [720, 800], [800, 860], [940, 905]], w: [40, 6], label: [1000, 960] },
  { id: 'tier-1', c: [[565, 735], [480, 800], [400, 870], [250, 930]], w: [40, 6], label: [215, 985] },
  { id: 'tier-0', c: [[600, 740], [585, 880], [625, 1010], [600, 1150]], w: [44, 6], label: [600, 1205] },
];
/** Thin decorative roots that carry no lessons. */
export const HAIR_ROOTS: [Bez, number, number][] = [
  [[[560, 728], [500, 745], [430, 750], [360, 775]], 14, 2],
  [[[640, 728], [700, 742], [780, 748], [850, 770]], 14, 2],
  [[[585, 740], [540, 820], [520, 900], [470, 980]], 12, 2],
  [[[615, 740], [660, 830], [690, 920], [740, 1010]], 12, 2],
];

export const SHORT: Record<string, { en: string; vi: string }> = {
  'tier-0': { en: 'Tier 0 · Math & tools', vi: 'Tầng 0 · Toán & công cụ' },
  'tier-1': { en: 'Tier 1 · ML basics', vi: 'Tầng 1 · ML cơ bản' },
  'tier-2': { en: 'Tier 2 · Neural networks', vi: 'Tầng 2 · Neural network' },
  'cv-architectures': { en: 'CV · Architectures', vi: 'CV · Kiến trúc' },
  'cv-tasks': { en: 'CV · Tasks', vi: 'CV · Bài toán' },
  nlp: { en: 'NLP · Language models', vi: 'NLP · Mô hình ngôn ngữ' },
  rag: { en: 'LLM apps & RAG', vi: 'LLM ứng dụng & RAG' },
  compression: { en: 'Model optimization', vi: 'Tối ưu mô hình' },
  gpu: { en: 'GPU & CUDA', vi: 'GPU & CUDA' },
  formats: { en: 'File formats', vi: 'Định dạng file' },
  deployment: { en: 'Deployment', vi: 'Triển khai' },
};

// ---------- geometry helpers ----------
export const at = (c: Bez, t: number): P => {
  const u = 1 - t;
  return [0, 1].map((k) => u ** 3 * c[0][k] + 3 * u * u * t * c[1][k] + 3 * u * t * t * c[2][k] + t ** 3 * c[3][k]) as P;
};
const tangent = (c: Bez, t: number): P => {
  const u = 1 - t;
  const d = [0, 1].map((k) => 3 * u * u * (c[1][k] - c[0][k]) + 6 * u * t * (c[2][k] - c[1][k]) + 3 * t * t * (c[3][k] - c[2][k]));
  const n = Math.hypot(d[0], d[1]) || 1;
  return [d[0] / n, d[1] / n];
};
const f = (q: P) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`;

/** Outline of a Bézier whose width goes from w0 to w1, with round ends. */
export const taper = (c: Bez, w0: number, w1: number, steps = 28) => {
  const L: P[] = [], R: P[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, [x, y] = at(c, t), [dx, dy] = tangent(c, t), h = (w0 + (w1 - w0) * t) / 2;
    L.push([x - dy * h, y + dx * h]);
    R.push([x + dy * h, y - dx * h]);
  }
  return `M${L.map(f).join('L')}A${w1 / 2} ${w1 / 2} 0 0 0 ${f(R[R.length - 1])}L${R.reverse().map(f).join('L')}A${w0 / 2} ${w0 / 2} 0 0 0 ${f(L[0])}Z`;
};

/** Side rootlets growing out of a main root, so it looks natural rather than a single line. */
export const rootlets = (c: Bez, w0: number, seed: number): [Bez, number, number][] => {
  const out: [Bez, number, number][] = [];
  [0.3, 0.48, 0.64, 0.8].forEach((t, i) => {
    const p = at(c, t), [dx, dy] = tangent(c, t), side = (i + seed) % 2 ? 1 : -1;
    const len = 70 + ((i * 37 + seed * 13) % 50);
    const nx = -dy * side, ny = dx * side;
    const end: P = [p[0] + (dx * 0.6 + nx) * len, p[1] + (dy * 0.6 + ny) * len + 25];
    const c1: P = [p[0] + nx * len * 0.35, p[1] + ny * len * 0.35];
    const c2: P = [end[0] - dx * len * 0.3, end[1] - dy * len * 0.2 - 10];
    out.push([[p, c1, c2, end], Math.max(3, w0 * (1 - t) * 0.45), 1.5]);
  });
  return out;
};

/** Evenly spaced points along a list of curves (for the lesson nodules on the roots). */
export const spread = (curves: Bez[], n: number, from = 0.12): { p: P; d: P }[] => {
  const samples: { p: P; d: P }[] = [];
  curves.forEach((c, ci) => {
    for (let i = 0; i <= 60; i++) {
      const t = (ci === 0 ? from : 0.25) + (i / 60) * (1 - (ci === 0 ? from : 0.25) - 0.04);
      samples.push({ p: at(c, t), d: tangent(c, t) });
    }
  });
  const cum = [0];
  for (let i = 1; i < samples.length; i++) {
    const a = samples[i - 1].p, b = samples[i].p;
    const jump = Math.hypot(b[0] - a[0], b[1] - a[1]);
    cum.push(cum[i - 1] + (jump > 40 ? 30 : jump));
  }
  const total = cum[cum.length - 1];
  return Array.from({ length: n }, (_, k) => {
    const target = ((k + 0.5) / n) * total;
    let i = cum.findIndex((v) => v >= target);
    if (i < 0) i = samples.length - 1;
    return samples[i];
  });
};
