export type Lang = 'vi';
export type Status = 'done' | 'review' | 'temp' | 'todo';

export const NAME = 'Nguyen Nhut Huy';
export const GITHUB = 'https://github.com/Sarvdryx';

export const ui = {
  vi: {
    home: 'Trang chủ',
    roadmap: 'Lộ trình',
    themeToggle: 'Chuyển giao diện sáng/tối',
    searchPlaceholder: 'Tìm bài viết...',
    searchLabel: 'Tìm trong blog',
    allTags: 'Tất cả',
    tagFilter: 'Lọc theo tag',
    showingPosts: 'Hiển thị',
    ofPosts: 'trên',
    postsWord: 'bài',
    noMatch: 'Không có bài nào khớp. Thử bỏ bớt từ khóa hoặc chọn "Tất cả".',
    clearFilter: 'Xóa bộ lọc',
    blog: 'Blog',
    blogTitle: 'Blog',
    blogIntro: 'Đây là những bài viết mình ghi ra trong lộ trình học Deep Learning từ con số 0 của mình.',
    latestPosts: 'Bài viết mới',
    allPosts: 'Tất cả bài viết',
    minRead: 'phút đọc',
    lessonsIn: 'Các bài trong cây kĩ năng',
    onThisPage: 'Trong bài này',
    noPosts: 'Chưa có bài viết nào.',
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
      'Mọi bài mình định học, xếp theo bài nào xây trên bài nào. Không có lịch: mình chọn bất kỳ bài nào mà các bài trước nó đã xong. Một bài được tính là đã nắm khi mình giải thích được mà không nhìn note, viết được phần lõi và trả lời được câu “vì sao không dùng X thay vì Y”.',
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

// The site is Vietnamese only; `lang` is kept in the signature so components stay unchanged.
export const href = (_lang: Lang, path: string) => path;
