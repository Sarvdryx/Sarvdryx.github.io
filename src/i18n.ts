export type Lang = 'en' | 'vi';
export type Status = 'done' | 'review' | 'temp' | 'todo';

export const NAME = 'Nguyen Nhut Huy';
export const GITHUB = 'https://github.com/Sarvdryx';

export const ui = {
  en: {
    home: 'Home',
    roadmap: 'Roadmap',
    switchTo: 'VI',
    heroTitle: 'Learning AI in public',
    heroText:
      'Computer Vision first, NLP next. This site starts as the tracker for my skill tree and will grow into my portfolio.',
    progress: 'Progress',
    lessonsDone: 'lessons learned',
    coreDone: 'Core lessons (★)',
    openRoadmap: 'Open the roadmap',
    nextUp: 'Next core lesson in each branch',
    roadmapTitle: 'AI skill tree',
    roadmapIntro:
      'Every lesson I plan to learn, ordered by what it builds on. There are no dates: I pick any lesson whose earlier lessons are done. A lesson counts as learned when I can explain it without notes, write its core, and answer “why not X instead of Y”.',
    path: 'How the branches connect',
    pathNote: 'Tiers 0–2 are shared. CV and NLP then run in parallel; ViT needs the Transformer from NLP. Systems can be learned any time after Tier 2.',
    treeIntro:
      'The roots are the foundations; each cluster of leaves above the ground is one branch of knowledge. Every dot is one lesson, and a red fruit is a lesson I can explain without notes. There are no dates: I pick any lesson whose earlier lessons are done.',
    treeHint: 'Click a canopy or a root to see its lessons.',
    coreShort: 'core ★',
    filters: 'Filter',
    all: 'All',
    coreOnly: '★ core only',
    showing: 'Showing',
    of: 'of',
    lessons: 'lessons',
    built: 'Updated',
    source: 'Data comes from my private notes repository, cv-notes.',
    tracks: { core: 'Foundations', cv: 'Computer Vision', nlp: 'NLP', systems: 'Systems' },
    status: { done: 'Learned', review: 'To review', temp: 'Temporary note', todo: 'Not started' },
    statusHelp: {
      done: 'Can explain it without notes',
      review: 'Has a note, needs another pass',
      temp: 'Only a lab note so far, to rewrite',
      todo: 'Not started yet',
    },
  },
  vi: {
    home: 'Trang chủ',
    roadmap: 'Lộ trình',
    switchTo: 'EN',
    heroTitle: 'Học AI công khai',
    heroText:
      'Computer Vision trước, NLP sau. Trang này bắt đầu là nơi theo dõi cây kỹ năng của tôi và sẽ phát triển thành portfolio.',
    progress: 'Tiến độ',
    lessonsDone: 'bài đã nắm',
    coreDone: 'bài nền tảng (★)',
    openRoadmap: 'Xem lộ trình',
    nextUp: 'Bài nền tảng tiếp theo của từng nhánh',
    roadmapTitle: 'Cây kỹ năng AI',
    roadmapIntro:
      'Mọi bài tôi định học, xếp theo bài nào xây trên bài nào. Không có lịch: tôi chọn bất kỳ bài nào mà các bài trước nó đã xong. Một bài được tính là đã nắm khi tôi giải thích được mà không nhìn note, viết được phần lõi và trả lời được câu “vì sao không dùng X thay vì Y”.',
    path: 'Các nhánh nối với nhau thế nào',
    pathNote: 'Tầng 0–2 là phần chung. Sau đó CV và NLP chạy song song; ViT cần Transformer của nhánh NLP. Nhánh hệ thống học được bất cứ lúc nào sau Tầng 2.',
    treeIntro:
      'Rễ là phần nền tảng; mỗi tán lá trên mặt đất là một chùm kiến thức. Mỗi chấm là một bài, quả đỏ là bài tôi đã giải thích được mà không cần nhìn note. Không có lịch: tôi chọn bất kỳ bài nào mà các bài trước nó đã xong.',
    treeHint: 'Bấm vào một tán lá hoặc một rễ để xem các bài bên trong.',
    coreShort: 'bài ★',
    filters: 'Lọc',
    all: 'Tất cả',
    coreOnly: 'Chỉ bài ★',
    showing: 'Đang hiện',
    of: 'trên',
    lessons: 'bài',
    built: 'Cập nhật',
    source: 'Dữ liệu lấy từ repo ghi chú riêng tư của tôi, cv-notes.',
    tracks: { core: 'Nền tảng', cv: 'Computer Vision', nlp: 'NLP', systems: 'Hệ thống' },
    status: { done: 'Đã nắm', review: 'Cần ôn', temp: 'Note tạm', todo: 'Chưa học' },
    statusHelp: {
      done: 'Giải thích được mà không nhìn note',
      review: 'Đã có note, cần ôn lại',
      temp: 'Mới có note trong bài lab, cần viết lại',
      todo: 'Chưa bắt đầu',
    },
  },
} as const;

export const href = (lang: Lang, path: string) => (lang === 'en' ? path : `/vi${path}`);
