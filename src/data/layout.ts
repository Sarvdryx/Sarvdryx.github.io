// Layout of the skill tree. Two layouts of the same graph: `wide` for desktop and `narrow` for phones.
// Every section is one hexagon hub with a ring of diamonds (one per lesson); hubs are joined by glowing edges.
export type Pt = [number, number];
export type Kind = 'wide' | 'narrow';

export interface Edge { from: string; to: string; soft?: boolean }
export interface Geo {
  w: number; h: number;
  hub: number;      // hexagon radius
  minRing: number;  // smallest radius of the lesson ring
  gap: number;      // arc length given to one lesson on the ring
  gem: [number, number]; // half width, half height of a lesson diamond
  font: number; sub: number;
  pos: Record<string, Pt>;
  lanes?: Record<string, number>; // x of the control points for edges that run along the border
}

/** Who leads to whom. `soft` edges are dashed: only a loose order, not a hard requirement. */
export const EDGES: Edge[] = [
  { from: 'tier-0', to: 'tier-1' },
  { from: 'tier-1', to: 'tier-2' },
  { from: 'tier-0', to: 'image-processing' },
  { from: 'image-processing', to: 'cv-architectures' },
  { from: 'tier-2', to: 'cv-architectures' },
  { from: 'cv-architectures', to: 'cv-tasks' },
  { from: 'cv-architectures', to: 'cv-modern' },
  { from: 'cv-modern', to: 'cv-tasks', soft: true },
  { from: 'tier-2', to: 'nlp' },
  { from: 'nlp', to: 'rag' },
  { from: 'tier-2', to: 'compression' },
  { from: 'tier-2', to: 'gpu' },
  { from: 'compression', to: 'formats', soft: true },
  { from: 'gpu', to: 'deployment', soft: true },
  // Attention for images needs the Transformer from the NLP branch.
  { from: 'nlp', to: 'cv-modern' },
];

export const GEO: Record<Kind, Geo> = {
  wide: {
    w: 1000, h: 985, hub: 30, minRing: 44, gap: 5.6, gem: [2.4, 3.4], font: 16, sub: 13,
    pos: {
      'tier-0': [500, 85], 'tier-1': [500, 255], 'tier-2': [500, 425],
      'image-processing': [130, 425],
      'cv-architectures': [130, 650], nlp: [400, 650], compression: [670, 650], gpu: [880, 650],
      'cv-tasks': [110, 835], 'cv-modern': [305, 835], rag: [500, 835], formats: [700, 835], deployment: [885, 835],
    },
  },
  narrow: {
    w: 390, h: 1430, hub: 22, minRing: 32, gap: 3.9, gem: [1.6, 2.3], font: 12.5, sub: 10.5,
    pos: {
      'tier-0': [195, 70], 'tier-1': [195, 210], 'tier-2': [195, 350],
      'image-processing': [95, 510],
      'cv-architectures': [95, 680], nlp: [295, 680],
      'cv-modern': [95, 855], rag: [295, 855],
      'cv-tasks': [95, 1030],
      compression: [95, 1190], gpu: [295, 1190],
      formats: [95, 1340], deployment: [295, 1340],
    },
    lanes: { 'tier-0>image-processing': 5, 'cv-architectures>cv-tasks': -20, 'tier-2>compression': -25, 'tier-2>gpu': 415 },
  },
};

export const SHORT: Record<string, { en: string; vi: string }> = {
  'tier-0': { en: 'Tier 0 · Math & tools', vi: 'Tầng 0 · Toán & công cụ' },
  'tier-1': { en: 'Tier 1 · ML basics', vi: 'Tầng 1 · ML cơ bản' },
  'tier-2': { en: 'Tier 2 · Neural networks', vi: 'Tầng 2 · Neural network' },
  'image-processing': { en: 'CV · Image processing', vi: 'CV · Xử lý ảnh' },
  'cv-architectures': { en: 'CV · Classic', vi: 'CV · Cổ điển' },
  'cv-modern': { en: 'CV · Modern', vi: 'CV · Hiện đại' },
  'cv-tasks': { en: 'CV · Tasks', vi: 'CV · Bài toán' },
  nlp: { en: 'NLP · Language models', vi: 'NLP · Mô hình ngôn ngữ' },
  rag: { en: 'LLM apps & RAG', vi: 'LLM ứng dụng & RAG' },
  compression: { en: 'Model optimization', vi: 'Tối ưu mô hình' },
  gpu: { en: 'GPU & CUDA', vi: 'GPU & CUDA' },
  formats: { en: 'File formats', vi: 'Định dạng file' },
  deployment: { en: 'Deployment', vi: 'Triển khai' },
};

const f = (n: number) => +n.toFixed(1);

/** Pointy-top hexagon of radius r around (0, 0). */
export const hexPath = (r: number) =>
  'M' + Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return `${f(r * Math.cos(a))} ${f(r * Math.sin(a))}`;
  }).join('L') + 'Z';

/** Diamond centred on (0, 0). */
export const gemPath = (w: number, h: number) => `M0 ${-h}L${w} 0L0 ${h}L${-w} 0Z`;

/** Radius of the lesson ring: grows with the number of lessons so the diamonds never overlap. */
export const ringOf = (g: Geo, n: number) => Math.max(g.minRing, f((n * g.gap) / (2 * Math.PI)));

/** Position of lesson i of n on the ring, clockwise from the top. */
export const onRing = (r: number, i: number, n: number): Pt => {
  const a = -Math.PI / 2 + ((i + 0.5) / n) * Math.PI * 2;
  return [f(r * Math.cos(a)), f(r * Math.sin(a))];
};

/** Path of an edge between two hub centres (hubs are drawn on top, so ends are hidden behind them). */
export const edgePath = (g: Geo, e: Edge) => {
  const [x1, y1] = g.pos[e.from], [x2, y2] = g.pos[e.to];
  if (y1 === y2) return `M${x1} ${y1}H${x2}`;
  const lane = g.lanes?.[`${e.from}>${e.to}`];
  if (lane !== undefined) return `M${x1} ${y1}C${lane} ${y1 + 60} ${lane} ${y2 - 90} ${x2} ${y2}`;
  const my = (y1 + y2) / 2;
  return `M${x1} ${y1}C${x1} ${my} ${x2} ${my} ${x2} ${y2}`;
};

export const pillWidth = (g: Geo, text: string) => Math.round(text.length * g.font * 0.58 + 24);
