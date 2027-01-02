# Thêm hiệu ứng cho trang lộ trình và trang bài viết (2027-01-02)

## Tóm tắt
Đã làm xong và thử được trên máy. **Chưa commit, web thật chưa đổi.**
Bạn cần làm: xem thử, ưng thì bảo tôi commit và push.

## Đã thêm

| Bạn yêu cầu | Kết quả |
|---|---|
| Đường học sáng dần tới bài đang học | Đường màu cam chạy từ Tầng 0 tới phần đang học, ô bài tiếp theo nhấp nháy, có một dòng ghi tên bài đó. |
| Rê vào một ô thì hiện tóm tắt bài | Hiện thẻ có ảnh bìa, tên bài, tóm tắt. Chỉ với bài đã đăng; bài chưa đăng vẫn chỉ hiện tên. |
| Thanh tiến độ đọc | Vạch cam ở mép trên trang bài viết. |
| Bấm vào hình để phóng to | Bấm hình để mở, bấm chỗ bất kỳ hoặc phím Esc để đóng. |
| Rê vào link thì xem trước bài | Cùng loại thẻ như trên cây lộ trình. |

## Đã kiểm
- Thử tự động trên trình duyệt ở cỡ máy tính (nền sáng, nền tối) và cỡ điện thoại: không lỗi, không tràn ngang.
- 703 link tới bài viết vẫn mở đúng chỗ.
- Soát code tìm ra 5 lỗi (nặng nhất: dòng "bài tiếp theo" trong danh sách bị nhấp nháy rồi biến mất), đã sửa hết.

## Điều tôi tự chọn
- "Phần đang học" dùng cùng cách tính với trang chủ: nhánh cuối cùng đã bắt đầu mà chưa xong, hiện là Tầng 2.
- Trên điện thoại không có thẻ xem trước, vì ngón tay không rê được; chạm là mở bài.

## Cách xem thử
    cd /c/work/Sarvdryx.github.io && npm run build && npx astro preview
