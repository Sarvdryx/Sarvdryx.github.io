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

// Wood is drawn under the canopies, so each branch can simply end at its canopy's centre.
export const WOOD: { d: string; w: number; root?: boolean }[] = [
  { d: 'M700 860 L700 640', w: 34 },
  { d: 'M700 730 C610 690 520 640 430 590', w: 20 },
  { d: 'M430 590 C360 500 280 410 190 330', w: 12 },
  { d: 'M700 710 C800 680 900 640 990 600', w: 20 },
  { d: 'M990 600 C1080 520 1150 430 1220 350', w: 12 },
  { d: 'M700 650 C690 560 690 470 700 400', w: 17 },
  { d: 'M700 400 C620 340 520 290 440 250', w: 9 },
  { d: 'M700 400 C660 310 620 220 600 150', w: 9 },
  { d: 'M700 400 C720 310 745 220 760 150', w: 9 },
  { d: 'M700 400 C780 350 860 300 930 260', w: 9 },
  { d: 'M700 860 L700 980', w: 24, root: true },
  { d: 'M700 880 C610 960 520 1040 430 1110', w: 15, root: true },
  { d: 'M700 880 C790 970 880 1060 970 1150', w: 15, root: true },
];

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
