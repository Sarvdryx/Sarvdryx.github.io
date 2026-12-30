// The site files every post under one topic, taken from the branch of the skill tree its first lesson is in.
// Sections not listed here use their Vietnamese name from skill-tree.json.
export const OTHER = 'Khác';

/** Section id -> topic. The order is the order of the filter row. */
export const TOPICS: Record<string, string> = {
  'tier-0': 'Toán',
  'tier-0-tools': 'Python và công cụ',
  'tier-1': 'Machine learning',
  'tier-2': 'Neural network',
  'image-processing': 'Xử lý ảnh',
  'cv-architectures': 'Kiến trúc cổ điển',
  'cv-modern': 'Kiến trúc hiện đại',
  'cv-tasks': 'Bài toán CV',
  nlp: 'NLP',
  rag: 'LLM và RAG',
  compression: 'Tối ưu mô hình',
  gpu: 'GPU và CUDA',
  formats: 'Định dạng file',
  deployment: 'Triển khai',
};

/** Groups of Tier 0 that are maths; its other groups are tools. */
export const MATHS = ['Linear algebra', 'Calculus', 'Probability and statistics'];

/** Topic names used before; links that still carry them (?tag=...) open the new one. */
export const OLD_TOPICS: Record<string, string> = {
  'Đại số tuyến tính': 'Toán',
  'Giải tích & tối ưu': 'Toán',
  'Giảm chiều & nén': 'Toán',
  'Deep learning': 'Neural network',
  'Kiến trúc CV': 'Kiến trúc cổ điển',
};
