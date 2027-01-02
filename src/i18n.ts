export type Lang = 'vi';
export type Status = 'done' | 'review' | 'temp' | 'todo';

export const NAME = 'Nguyễn Nhựt Huy';
export const GITHUB = 'https://github.com/Sarvdryx';

export const ui = {
  vi: {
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
    blog: 'Bài viết',
    blogTitle: 'Bài viết',
    blogIntro: 'Đây là những bài viết mình ghi ra trong lộ trình học Deep Learning từ con số 0 của mình.',
    latestPosts: 'Bài viết',
    allPosts: 'Tất cả bài viết',
    prevPost: 'Bài trước',
    nextPost: 'Bài sau',
    minRead: 'phút đọc',
    lessonsIn: 'Các mục trong lộ trình mà bài này trình bày',
    onThisPage: 'Trong bài này',
    noPosts: 'Chưa có bài viết nào.',
    siteTitle: 'Nguyễn Nhựt Huy · Blog Computer Vision và AI',
    siteText: 'Blog học Computer Vision và AI từ con số 0: công thức, ví dụ tính tay và hình minh họa.',
    heroTitle: 'Máy tính nhìn thấy gì trong tấm ảnh này?',
    heroText:
      'Mình là Nguyễn Nhựt Huy, đang học Computer Vision từ con số 0 và viết lại từng bài. Mỗi phép trong ống kính là một bài có công thức, ví dụ và hình minh họa.',
    heroAlt: 'Ảnh cận mặt một con mèo vằn, mắt xanh vàng',
    pickOp: 'Chọn phép xử lý',
    readThis: 'Đọc bài này',
    learning: 'Đang học',
    openRoadmap: 'Mở cây kĩ năng',
    lessonsDone: 'bài đã nắm',
    roadmapTitle: 'Cây kĩ năng AI',
    roadmapIntro:
      'Mọi bài mình định học, xếp theo bài nào xây trên bài nào. Không có lịch: mình chọn bất kỳ bài nào mà các bài trước nó đã xong. Một bài được tính là đã nắm khi mình giải thích được mà không nhìn note, viết được phần lõi và trả lời được câu “vì sao không dùng X thay vì Y”.',
    path: 'Các nhánh nối với nhau thế nào',
    pathNote: 'Tầng 0–2 là phần chung. Sau đó CV và NLP chạy song song; nhánh kiến trúc hiện đại cần attention và Transformer của nhánh NLP. Nhánh hệ thống học được bất cứ lúc nào sau Tầng 2.',
    treeIntro:
      'Mỗi ô lục giác là một nhánh kiến thức, nối với nhau theo thứ tự nên học. Quanh ô là các viên kim cương, mỗi viên là một bài; viên sáng xanh là bài mình đã giải thích được mà không cần nhìn note. Không có lịch cố định: mình chọn bất kỳ bài nào mà các bài trước nó đã xong.',
    treeHint: 'Rê chuột vào một viên kim cương để xem tên bài; bấm vào viên xanh để đọc bài đó, bấm vào ô lục giác để xem hết các bài bên trong.',
    readPost: 'bấm để đọc',
    zoomImage: 'Phóng to hình',
    close: 'Đóng',
    routeNote: 'Đường màu cam dẫn tới phần đang học:',
    nextLesson: 'Bài tiếp theo:',
    noPost: 'chưa đăng bài',
    treeLabel: 'Cây kĩ năng',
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
