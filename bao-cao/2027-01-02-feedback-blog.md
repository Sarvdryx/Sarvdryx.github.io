# Sửa blog theo feedback ngày 2027-01-02

## Kết luận
Các mục A và B đã làm, trừ phần "lướt các bài ngoài CNN" của A1. Commit local ở cả hai repo, **chưa push**, nên web thật chưa đổi.

## Đã làm
- **Link giữa các bài:** `cv-notes/scripts/build.py` giữ link tới bài đã đăng thành `/blog/<slug>/#anchor`; link tới ghi chú chưa đăng chỉ còn chữ.
- **A1, bớt ví dụ:** resnet và các bài CNN.
- **A2, bỏ lặp:** thay bằng 1-2 câu và link tới bài gốc. Bài MobileNet bỏ một hình.
- **A3, A4:** thêm đoạn nối hình 5 với hình 7 (DenseNet) và "các khối nối với nhau bằng gì" (MobileNet).
- **B1:** CV cổ điển 9/9; bỏ convexity, linear-classifier, trees, kmeans; note ở Tầng 1; đăng bài confusion matrix (có hình PR curve và ảnh bìa). Ghi chú tiếng Anh giữ nguyên.
- **B2:** neo task trong `skill-tree.yaml`, chưa viết bài.
- **C:** chỉ là danh sách để chọn, chưa viết thêm bài nào.

## Số liệu kiểm tra
- `npm run build` xong, không lỗi KaTeX; 703 link `/blog/` trong `dist`, 0 hỏng (đã đối chiếu anchor).
- 42 bài được xuất. Trang Lộ trình trong `dist` có note, không còn 4 bài đã bỏ.
- Reviewer soát chặng 2 (4 lỗi) và chặng 3 (3 lỗi), đã sửa hết. Chặng 1 không gọi reviewer.

## Giả định
- Bản tiếng Anh của note Tầng 1 là tự dịch.
- Bài confusion matrix là file mới `core/data-and-evaluation/classification-metrics.md`, không đăng đè ghi chú cũ.
- Ảnh bìa dùng ảnh đồng xu có sẵn trong scikit-image. Mặt nạ tham chiếu dựng bằng watershed, không phải nhãn gán tay.

## Còn lại
- Chưa ai xem trang bằng trình duyệt.
- Các bài ngoài CNN và `conv-variants` chưa được bớt ví dụ.
- `linear-regression` đang `done` nhưng không có ghi chú (có từ trước).

## Lệnh chạy tiếp
    cd /c/work/Sarvdryx.github.io && npm run build && npx astro preview
Khi đồng ý đăng: push nhánh hiện tại của từng repo (`cv-notes`: `docs/cnn-series`, site: `feat/cv-modern-branch`) rồi mở PR vào `main`.
Workflow sync chỉ chạy khi `cv-notes` được đưa lên `main`.
