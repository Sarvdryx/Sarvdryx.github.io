export type Lang = 'en' | 'vi';
export type Status = 'done' | 'review' | 'temp' | 'todo';

export const NAME = 'Nguyen Nhut Huy';
export const GITHUB = 'https://github.com/Sarvdryx';

export const ui = {
  en: {
    home: 'Home',
    roadmap: 'Roadmap',
    blog: 'Blog',
    blogTitle: 'Blog',
    blogIntro: 'Notes from relearning deep learning from scratch: I write to learn, to review and to share.',
    latestPosts: 'Latest posts',
    allPosts: 'All posts',
    minRead: 'min read',
    lessonsIn: 'Skill-tree lessons in this post',
    onThisPage: 'On this page',
    noPosts: 'No posts yet.',
    viOnly: 'This post is written in Vietnamese.',
    switchTo: 'VI',
    heroTitle: 'A tracker for my AI learning path',
    heroText:
      'The path focuses on Computer Vision first, then NLP. This page is where I start tracking my skill tree in Computer Vision in particular and AI in general. Later I will grow it into a portfolio site.',
    treeStory:
      'I use a tree to illustrate my AI skill set. The roots are the core foundations and each canopy is a cluster of knowledge; hover over any of them to see exactly what I have learned.',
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
      'The roots are the core foundations and each canopy is a cluster of knowledge. Every dot is one lesson; a red fruit is a lesson I can explain without notes. There are no fixed dates: I pick any lesson whose earlier lessons are done.',
    treeHint: 'Hover over a dot to see the lesson; click a canopy or a root to see all its lessons.',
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
    blog: 'Blog',
    blogTitle: 'Blog',
    blogIntro: 'Ghi chú khi mình học lại Deep Learning từ đầu: viết để học, để ôn tập và để chia sẻ.',
    latestPosts: 'Bài viết mới',
    allPosts: 'Tất cả bài viết',
    minRead: 'phút đọc',
    lessonsIn: 'Các bài trong cây kĩ năng',
    onThisPage: 'Trong bài này',
    noPosts: 'Chưa có bài viết nào.',
    viOnly: '',
    switchTo: 'EN',
    heroTitle: 'Web theo dõi lộ trình học AI',
    heroText:
      'Lộ trình chú trọng vào Computer Vision trước, sau đó là NLP. Trang này sẽ là trang bắt đầu theo dõi cây kĩ năng của mình trong lĩnh vực Computer Vision nói riêng và AI nói chung. Sau này mình sẽ phát triển nó thành một web portfolio.',
    treeStory:
      'Mình sẽ dùng một cái cây để minh họa cho bộ kĩ năng của mình trong lĩnh vực AI. Rễ cây là phần nền tảng cốt lõi, mỗi tán lá là một chùm kiến thức, các bạn có thể rê chuột vào từng cái để xem cụ thể mình đã học được những gì.',
    progress: 'Tiến độ',
    lessonsDone: 'bài đã nắm',
    coreDone: 'bài nền tảng (★)',
    openRoadmap: 'Xem lộ trình',
    nextUp: 'Bài nền tảng tiếp theo của từng nhánh',
    roadmapTitle: 'Cây kĩ năng AI',
    roadmapIntro:
      'Mọi bài tôi định học, xếp theo bài nào xây trên bài nào. Không có lịch: tôi chọn bất kỳ bài nào mà các bài trước nó đã xong. Một bài được tính là đã nắm khi tôi giải thích được mà không nhìn note, viết được phần lõi và trả lời được câu “vì sao không dùng X thay vì Y”.',
    path: 'Các nhánh nối với nhau thế nào',
    pathNote: 'Tầng 0–2 là phần chung. Sau đó CV và NLP chạy song song; ViT cần Transformer của nhánh NLP. Nhánh hệ thống học được bất cứ lúc nào sau Tầng 2.',
    treeIntro:
      'Rễ cây là phần nền tảng cốt lõi, mỗi tán lá là một chùm kiến thức. Mỗi chấm là một bài, quả đỏ là bài mình đã giải thích được mà không cần nhìn note. Không có lịch cố định: mình chọn bất kỳ bài nào mà các bài trước nó đã xong.',
    treeHint: 'Rê chuột vào một chấm để xem tên bài; bấm vào tán lá hoặc rễ để xem hết các bài bên trong.',
    coreShort: 'bài ★',
    filters: 'Lọc',
    all: 'Tất cả',
    coreOnly: 'Chỉ bài ★',
    showing: 'Đang hiện',
    of: 'trên',
    lessons: 'bài',
    built: 'Cập nhật',
    source: 'Dữ liệu lấy từ repo ghi chú riêng tư của mình, cv-notes.',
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
