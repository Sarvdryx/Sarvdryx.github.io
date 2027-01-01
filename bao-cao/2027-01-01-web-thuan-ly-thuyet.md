# Web thuần lý thuyết: báo cáo chặng 1 (2027-01-01)

## Kết luận
Lỗi hiển thị công thức đã sửa và nội dung bạn nêu đã viết lại. Build 46 trang, quét không còn lỗi KaTeX.
Chưa commit, chưa đưa lên web.

## Đã làm
- AdamW và perceptron: khối `$$` bị script xuất bài làm hỏng (`scripts/build.py`).
- Loss LeNet và chỉ số dưới toàn site: CSS KaTeX khác bản sinh HTML, đã ghim 0.16.47.
- 6@28x28: đúng là không đồng nhất (hình theo `kênh@cao×rộng`), đã ghi chú và thống nhất cao×rộng×kênh.
  Còn `vgg-inception.md:118` viết C×H×W.
- Thêm: tương quan chéo và tích chập (bài CNN); tensor, logit, inference (bài forward pass); kênh, feature map (bài CNN).
  Chỉ rà một số thuật ngữ thường gặp, chưa rà hết từng bài.
- Dilated, receptive field, DeepLabv3, transposed: viết lại, thêm 3 hình.
- Reviewer soát một lượt, các lỗi được nêu đã sửa.

## Bài đã viết nhưng chưa lên web
43 bài `public: true` đều đã xuất. Các ghi chú sau chưa public:

| Ghi chú | Tình trạng | Gợi ý |
|---|---|---|
| cnn/convnext.md | tiếng Việt, gần đủ, `public: false`, status review | đăng sau khi bạn đọc duyệt |
| data-and-evaluation: evaluation-metrics, dataset-splits, reproducible-data-pipeline | tiếng Anh | nên viết lại tiếng Việt: 2 bài đầu |
| ml-basics: knn, linear-classification, softmax-gradient, softmax-inline-questions-and-tuning | tiếng Anh, theo bài tập CS231n | nên viết lại; 2 bài sau là lời giải bài tập, không nên đăng nguyên |
| training/optimization-basics.md | tiếng Anh, trùng bài gradient-descent và optimizers | bỏ |
| classical-cv: filtering, histogram, color-and-layout, correlation-vs-convolution, 2 proofs | tiếng Anh, ghi chú theo code | gộp 2 proofs vào bài thresholding và smoothing |
| core/tools/numpy (5), python-pytorch (4) | về code | không đăng theo định hướng mới |
| cv/school/labs/lab02 | ghi chú lab | không đăng |

## Ý kiến về hướng đi
- **Thuần lý thuyết: đồng ý.** Nên giữ công thức, ví dụ tính tay, hình. Bỏ khối code và mục "Code ...".
  Cái mất: phần "kiểm chứng bằng PyTorch"; ví dụ tính tay đủ thay.
- **Cây lộ trình:** bỏ nhóm Python/NumPy, PyTorch, công cụ làm việc, CUDA. Bài Git cũng là công cụ, nên bỏ.
  Tiến độ trên web sẽ đổi. Cây cũng là sổ học của bạn, nên ẩn trên web tốt hơn xóa khỏi `skill-tree.yaml`.
- **Trắc nghiệm:** đáng làm nhất. Mỗi bài 5–8 câu, chấm ngay, có giải thích. Câu hỏi tự soạn theo dạng Olympic AI,
  không chép đề của người khác.
- **Tương tác:** chỉ làm ở chỗ khó hình dung (trượt kernel, stride/padding/dilation, transposed, learning rate).
- **Xuất file:** PDF dễ (CSS in); DOCX cần pandoc lúc build, công thức và hình phải kiểm riêng.
- Thứ tự: bỏ code → trắc nghiệm → PDF/DOCX → tương tác.

## Giả định
- "Chưa up" hiểu là ghi chú trong cv-notes chưa có trên web.
- "Viên kim cương" là bài học trên trang Lộ trình.
- Chỉ sửa trên máy, không commit hay push.

## Xem thử
    cd C:\work\Sarvdryx.github.io; npm run build; npx astro preview

## Chặng 2: bỏ code (cùng ngày)
Đã bỏ khối code khỏi bài viết, ẩn các bài code và Git khỏi cây lộ trình (40/181), còn 41 bài. Build 44 trang, không lỗi KaTeX.
Đã commit và push ở cả hai repo (các dòng "chưa commit" ở trên là của chặng 1).
