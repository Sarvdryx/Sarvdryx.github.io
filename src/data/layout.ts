// Positions of every section in the big tree (viewBox 1400 x 1180).
// Roots (below the ground) hold the foundations; the trunk splits into CV (left), NLP (right) and Systems (crown).
export const VIEW = { w: 1400, h: 1310, ground: 860 };

export const NODES: Record<string, { x: number; y: number }> = {
  'tier-2': { x: 700, y: 980 },
  'tier-1': { x: 430, y: 1110 },
  'tier-0': { x: 970, y: 1150 },
  'cv-architectures': { x: 430, y: 590 },
  'cv-tasks': { x: 190, y: 330 },
  nlp: { x: 990, y: 600 },
  rag: { x: 1220, y: 350 },
  compression: { x: 440, y: 250 },
  gpu: { x: 600, y: 150 },
  formats: { x: 760, y: 150 },
  deployment: { x: 930, y: 260 },
};

// Wood is drawn under the canopies. Each piece is a cubic Bézier [start, control 1, control 2, end]
// with a width at the start and at the end, so branches taper like real wood.
type P = [number, number];
export const WOOD: { p: [P, P, P, P]; w: [number, number]; root?: boolean }[] = [
  { p: [[700, 880], [700, 800], [700, 720], [700, 640]], w: [58, 36] },
  { p: [[700, 740], [610, 700], [520, 640], [430, 590]], w: [30, 16] },
  { p: [[430, 590], [360, 500], [280, 410], [190, 330]], w: [17, 8] },
  { p: [[700, 715], [800, 685], [900, 645], [990, 600]], w: [30, 16] },
  { p: [[990, 600], [1080, 520], [1150, 430], [1220, 350]], w: [16, 7] },
  { p: [[700, 660], [688, 570], [688, 470], [700, 400]], w: [30, 16] },
  { p: [[700, 405], [620, 345], [520, 290], [440, 250]], w: [13, 6] },
  { p: [[700, 405], [660, 315], [620, 220], [600, 150]], w: [12, 5] },
  { p: [[700, 405], [720, 315], [745, 220], [760, 150]], w: [12, 5] },
  { p: [[700, 405], [780, 355], [860, 305], [930, 260]], w: [13, 6] },
  { p: [[700, 860], [700, 900], [700, 940], [700, 980]], w: [34, 16], root: true },
  { p: [[690, 870], [610, 960], [520, 1040], [430, 1110]], w: [24, 8], root: true },
  { p: [[710, 870], [790, 970], [880, 1060], [970, 1150]], w: [24, 8], root: true },
  { p: [[670, 865], [600, 900], [540, 905], [480, 930]], w: [10, 2], root: true },
  { p: [[730, 865], [800, 895], [860, 900], [920, 940]], w: [10, 2], root: true },
];

/** Outline of a Bézier stroke whose width changes linearly from w0 to w1, with round ends. */
export const taper = (p: [P, P, P, P], w0: number, w1: number, steps = 28) => {
  const L: P[] = [], R: P[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, u = 1 - t;
    const x = u ** 3 * p[0][0] + 3 * u * u * t * p[1][0] + 3 * u * t * t * p[2][0] + t ** 3 * p[3][0];
    const y = u ** 3 * p[0][1] + 3 * u * u * t * p[1][1] + 3 * u * t * t * p[2][1] + t ** 3 * p[3][1];
    let dx = 3 * u * u * (p[1][0] - p[0][0]) + 6 * u * t * (p[2][0] - p[1][0]) + 3 * t * t * (p[3][0] - p[2][0]);
    let dy = 3 * u * u * (p[1][1] - p[0][1]) + 6 * u * t * (p[2][1] - p[1][1]) + 3 * t * t * (p[3][1] - p[2][1]);
    const n = Math.hypot(dx, dy) || 1;
    dx /= n; dy /= n;
    const h = (w0 + (w1 - w0) * t) / 2;
    L.push([x - dy * h, y + dx * h]);
    R.push([x + dy * h, y - dx * h]);
  }
  const f = (q: P) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
  const r1 = w1 / 2, r0 = w0 / 2;
  return `M${L.map(f).join('L')}A${r1} ${r1} 0 0 0 ${f(R[R.length - 1])}L${R.reverse().map(f).join('L')}A${r0} ${r0} 0 0 0 ${f(L[0])}Z`;
};

// Short labels drawn under each canopy.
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
