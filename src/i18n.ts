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
    lessonsIn: 'Các mục trong lộ trình mà bài này trình bày',
    onThisPage: 'Trong bài này',
    noPosts: 'Chưa có bài viết nào.',
    heroTitle: 'Web theo dõi lộ trình học AI',
    heroText:
      'Lộ trình chú trọng vào Computer Vision trước, sau đó là NLP. Trang này sẽ là trang bắt đầu theo dõi cây kĩ năng của mình trong lĩnh vực Computer Vision nói riêng và AI nói chung. Sau này mình sẽ phát triển nó thành một web portfolio.',
    treeStory:
      'Mình dùng một cây kĩ năng, giống trong game, để minh họa bộ kĩ năng AI của mình. Mỗi ô lục giác là một nhánh kiến thức, các đường nối cho thấy nhánh nào mở ra nhánh nào, và các viên kim cương quanh ô là từng bài. Rê chuột vào để xem cụ thể mình đã học được những gì.',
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
      'Mỗi ô lục giác là một nhánh kiến thức, nối với nhau theo thứ tự nên học. Quanh ô là các viên kim cương, mỗi viên là một bài; viên sáng xanh là bài mình đã giải thích được mà không cần nhìn note. Không có lịch cố định: mình chọn bất kỳ bài nào mà các bài trước nó đã xong.',
    treeHint: 'Rê chuột vào một viên kim cương để xem tên bài; bấm vào viên xanh để đọc bài đó, bấm vào ô lục giác để xem hết các bài bên trong.',
    readPost: 'bấm để đọc',
    noPost: 'chưa đăng bài',
    treeLabel: 'Cây kĩ năng',
    vitNote: 'ViT cần Transformer',
    hub: { done: 'Đã hoàn thành', active: 'Đang học', ready: 'Sẵn sàng', locked: 'Chưa mở khóa' },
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
