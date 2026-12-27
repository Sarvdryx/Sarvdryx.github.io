# Báo cáo refactor site Astro (2026-12-27)

## 1. Kết luận

Cả 4 yêu cầu đã làm xong: skill tree kiểu game, gom tag, hiệu ứng động nhẹ, sửa render công thức và layout bài. Reviewer cho đạt sau 3 vòng (vòng 3 là vòng cuối). Build thành công, ra 10 trang, không thêm thư viện, không đụng nội dung bài (`src/content/blog/*`) và `skill-tree.json`. Chưa commit, chưa push.

3 lỗi nhỏ từ vòng trước đã sửa và reviewer đã kiểm trong code. Còn một trường hợp biên vô hại và một số thứ chưa kiểm (mục 5).

## 2. Đã làm gì

### 2.1 Skill tree (`Tree.astro`, `Roadmap.astro`, `Sky.astro`, `layout.ts`, `i18n.ts`)

Ý tưởng: giống bản đồ kỹ năng trong game. Mỗi section là một hub lục giác ở giữa, các bài của section xếp thành vòng kim cương quanh hub (tổng 320 viên).

- Đường nối giữa các nút có hiệu ứng phát sáng.
- 4 trạng thái nút: đã xong, đang học, sẵn sàng, khóa.
- Tooltip hiện khi hover hoặc khi focus bằng bàn phím.
- Click vào hub thì mở panel và đổi hash trên URL.
- Hai layout, đổi ở ngưỡng 720px.
- Thuần SVG và CSS. Cây và bầu trời cũ đã bỏ.
- SVG có `role=group` khi có tương tác.

### 2.2 Gom tag (`src/data/tags.ts`, file mới)

Trước: 17 tag thô, trong đó 11 tag chỉ có 1 bài, nên bộ lọc rất rời rạc. Nay gom thành 5 nhóm cộng nhóm "Khác":

1. Đại số tuyến tính
2. Giải tích & tối ưu
3. Giảm chiều & nén
4. Xử lý ảnh
5. Deep learning
6. Khác

Link cũ dạng `?tag=` vẫn dùng được nhờ alias. Tìm kiếm vẫn chạy trên tag thô. Chip lọc có `aria-pressed`.

### 2.3 Hiệu ứng động nhẹ (`Base.astro`, `Home.astro`, `global.css`)

- Fade-in khi cuộn tới.
- Số phần trăm đếm lên.
- Thanh tiến độ chạy ra.
- Gạch chân menu.
- Tất cả tắt khi hệ thống đặt `prefers-reduced-motion`.

### 2.4 Bài viết và công thức

- Blockquote: trước đây bị thụt 40px mặc định của trình duyệt, nay có vạch trái.
- Cột bài canh trái theo mép header.
- Bảng được bọc trong `div.table-wrap` (plugin `wrapTables` trong `astro.config.mjs`): rộng bằng cột (đo được 740 = 740), cuộn ngang khi tràn.
- Ảnh ở dark mode giảm sáng 12%, bo góc 12px, có viền và khung 4px. Áp cho mọi `.prose img`, không chỉ ảnh trong `figure`.
- Công thức display căn giữa, cuộn ngang khi dài.
- Chữ Việt trong `\text{}` (bài vectors-and-matrices, gradient, pca, svd): KaTeX 0.19.1 thiếu glyph ị, ạ, ỳ, ứ nên trước đây rơi sang font dự phòng. Nay dùng font của site.
- `.katex-mathml` luôn bị ẩn, để công thức không hiện đôi nếu `katex.css` tải hỏng.

## 3. Số liệu thật

| Chỉ số | Trước | Sau |
|---|---|---|
| Build | - | thành công, 10 trang |
| `.katex-error` | 0 | 0 |
| Chuỗi `$` thô trong bài | - | 0 |
| `dist` | 2767 KB | 2719 KB |
| `index.html` | 167844 B | 129232 B |
| `roadmap/index.html` | 251383 B | 215676 B |
| `roadmap/index.html` (gzip) | 53586 B | 33138 B |

`git status`: 13 file sửa cộng `src/data/tags.ts` mới. Không thêm thư viện.

Ghi chú: số liệu do engineer báo; quản lý sẽ tự build lại để kiểm.

## 4. Giả định

- Bản build gốc không có lỗi cú pháp KaTeX (`.katex-error` = 0). Vì vậy "lỗi công thức" được hiểu là: font chữ Việt, layout, và nguy cơ hiện đôi. Lỗi hiện đôi chưa tái hiện được.
- Dữ liệu không có prerequisite. Cạnh nối giữa các nút và ngưỡng "sẵn sàng" là do thiết kế, không phải suy ra từ dữ liệu.
- Khi thêm section mới ở cv-notes, phải sửa tọa độ trong `layout.ts` bằng tay.

## 5. Lỗi còn lại và phần chưa kiểm

Đã sửa (reviewer kiểm trong code, vòng 3):

- Ảnh inline chưa được làm tối ở dark mode: nay áp cho mọi `.prose img`.
- Rule `.katex-display` bị lặp: đã bỏ bản lặp.
- Nhóm "Khác" bị gắn thừa trong `tags.ts`: nay chỉ gắn khi bài không thuộc nhóm nào.

Lỗi còn lại, vô hại: link cũ `?tag=<tag lạ>` rơi vào "Khác", rồi bỏ lọc và hiện tất cả bài (`BlogIndex.astro:90`).

Chưa kiểm:

- Ảnh dark mode chưa chụp lại sau lần sửa cuối
- Firefox, Safari
- Cảm ứng thật
- Tab bàn phím thật
- Màn hình dưới 500px
- Tương phản màu bằng mắt

Review vòng 1 đã sửa: `role` của svg, tooltip bằng bàn phím, `role` của icon. Chưa có số liệu chi tiết về nội dung sửa ở vòng 2 và 3, ngoài các mục đã nêu ở trên.

## 6. Lệnh chạy tiếp

```
npm install
npm run build
npm run preview
```

Mở `/roadmap/`, `/blog/` và một bài có công thức để xem.

Nếu ưng, người dùng tự chạy (chưa ai commit hoặc push):

```
git add -A
git commit -m "Refactor skill tree, tags, motion, post layout"
git push
```
