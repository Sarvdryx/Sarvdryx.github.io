---
title: Phép biến đổi Karhunen-Loève trên ảnh
date: '2026-12-28'
summary: 'KLT là PCA áp dụng lên ảnh: công thức, thuật toán trên các khối 8×8, ảnh cơ sở, nén bằng cách giữ ít hệ số, khử nhiễu và so sánh với DCT.'
lessons:
- klt
tags:
- xử lý ảnh
- karhunen-loeve
- PCA
- DCT
lang: vi
---

> **Bài này trả lời:** làm sao biểu diễn một ảnh bằng ít con số nhất mà vẫn gần với ảnh gốc?
>
> **Nên đọc trước:** [PCA](/blog/pca/), [Ảnh số](/blog/digital-image/).

## Phép biến đổi Karhunen-Loève

**Phép biến đổi Karhunen-Loève** (KLT) là [PCA](/blog/pca/) áp dụng lên ảnh. Nó đổi các giá trị pixel sang một hệ trục mới, trong đó phần lớn thông tin dồn vào vài trục đầu tiên.

KLT dùng để nén ảnh, bằng cách chỉ lưu hệ số của vài trục đầu, và để khử nhiễu, bằng cách bỏ các trục sau vốn chứa phần lớn nhiễu.

Việc này làm được vì các pixel cạnh nhau thường có giá trị gần bằng nhau. Trên ảnh `camera`, hệ số tương quan giữa hai pixel kề nhau theo chiều ngang là $0{,}978$. Biết một pixel là gần như đoán được pixel bên cạnh, nên lưu riêng cả hai là dư thừa.

![Hình 1: mỗi chấm là một cặp pixel kề nhau trên ảnh camera, giá trị pixel trái ở trục ngang và pixel phải ở trục dọc. Các chấm nằm dọc theo đường chéo, nên trục thứ nhất của KLT mang gần hết thông tin.](figures/klt-pairs.png)

## Công thức biến đổi

Cho các vector $\mathbf{x} \in \mathbb{R}^n$ có trung bình $\boldsymbol\mu$ và ma trận hiệp phương sai $C$. Gọi $\mathbf{a}_1, \dots, \mathbf{a}_n$ là các vector riêng của $C$, có độ dài $1$ và vuông góc với nhau, xếp theo trị riêng giảm dần $\lambda_1 \ge \lambda_2 \ge \dots \ge \lambda_n$. Hệ số của $\mathbf{x}$ trên trục thứ $i$ là

$$
y_i = \mathbf{a}_i^\top(\mathbf{x} - \boldsymbol\mu).
$$

Dựng lại $\mathbf{x}$ từ $m$ hệ số đầu:

$$
\hat{\mathbf{x}} = \boldsymbol\mu + \sum_{i=1}^{m} y_i\,\mathbf{a}_i.
$$

Với $m = n$ thì $\hat{\mathbf{x}} = \mathbf{x}$. Với $m < n$, trung bình của bình phương sai lệch bằng tổng các trị riêng của những trục bị bỏ:

$$
E\big[\|\mathbf{x} - \hat{\mathbf{x}}\|^2\big] = \lambda_{m+1} + \dots + \lambda_n.
$$

Không có hệ trục trực chuẩn nào cho sai lệch nhỏ hơn với cùng $m$. Hai kết quả này được chứng minh trong [bài PCA](/blog/pca/).

**Ví dụ.** Mỗi vector gồm hai pixel kề nhau, với

$$
\boldsymbol\mu = \begin{bmatrix} 100 \\ 100 \end{bmatrix}, \qquad C = \begin{bmatrix} 100 & 90 \\ 90 & 100 \end{bmatrix}.
$$

Trị riêng là $\lambda_1 = 190$, $\lambda_2 = 10$, ứng với $\mathbf{a}_1 = \frac{1}{\sqrt2}(1, 1)^\top$ và $\mathbf{a}_2 = \frac{1}{\sqrt2}(1, -1)^\top$. Trục thứ nhất đo độ sáng chung của hai pixel và chiếm $190/200 = 95\%$ tổng phương sai. Trục thứ hai đo chênh lệch giữa chúng.

Cặp pixel $\mathbf{x} = (120, 110)^\top$ có $\mathbf{x} - \boldsymbol\mu = (20, 10)^\top$, nên

$$
y_1 = \frac{20 + 10}{\sqrt2} \approx 21{,}2, \qquad y_2 = \frac{20 - 10}{\sqrt2} \approx 7{,}1.
$$

Nếu chỉ lưu $y_1$, cặp pixel dựng lại là $\hat{\mathbf{x}} = (100, 100)^\top + 21{,}2 \cdot \frac{1}{\sqrt2}(1, 1)^\top = (115, 115)^\top$. Ta dùng một số thay cho hai số và mỗi pixel lệch $5$ mức.

## KLT trên các khối của ảnh

Để áp dụng cho ảnh, ta cắt ảnh thành các **khối** $8 \times 8$ và coi mỗi khối là một vector $n = 64$ chiều. Ảnh $512 \times 512$ cho $64 \times 64 = 4096$ khối, đủ để tính trung bình và ma trận hiệp phương sai.

### Thuật toán KLT

1. Cắt ảnh thành các khối $8 \times 8$ không chồng nhau, duỗi mỗi khối thành một vector 64 số.
2. Tính vector trung bình $\boldsymbol\mu$ và ma trận hiệp phương sai $C$ cỡ $64 \times 64$ của các vector này.
3. Tính trị riêng và vector riêng của $C$, xếp theo trị riêng giảm dần.
4. Với mỗi khối, tính $m$ hệ số đầu $y_1, \dots, y_m$.
5. Khi cần xem ảnh, dựng lại từng khối từ $m$ hệ số rồi ghép các khối về vị trí cũ.

### Ảnh cơ sở

Mỗi vector riêng $\mathbf{a}_i$ có 64 số, xếp lại thành $8 \times 8$ thì được một **ảnh cơ sở**. Mỗi khối của ảnh bằng khối trung bình cộng với tổng của 64 ảnh cơ sở, ảnh thứ $i$ nhân với hệ số $y_i$.

![Hình 2: trái, 64 ảnh cơ sở tính từ ảnh camera, xếp theo trị riêng giảm dần từ trái sang phải, từ trên xuống. Phải, các trị riêng trên thang log.](figures/klt-basis.png)

Ảnh cơ sở đầu tiên gần như phẳng, ứng với độ sáng chung của khối. Các ảnh tiếp theo là chuyển sáng tối chậm theo chiều ngang và chiều dọc, càng về sau hoa văn càng mịn. Trị riêng giảm rất nhanh: $\lambda_1$ chiếm $93{,}1\%$ tổng, bốn trị riêng đầu chiếm $97{,}1\%$.

## Nén ảnh

Để nén, mỗi khối chỉ lưu $m$ hệ số thay cho 64 giá trị pixel. Sai lệch bình phương trung bình trên mỗi pixel (MSE) bằng sai lệch của một khối chia cho 64:

$$
\mathrm{MSE} = \frac{1}{64}\big(\lambda_{m+1} + \dots + \lambda_{64}\big).
$$

| $m$ | 1 | 4 | 8 | 16 |
|---|---|---|---|---|
| Số hệ số so với số pixel | 1/64 | 1/16 | 1/8 | 1/4 |
| MSE | $373{,}5$ | $154{,}6$ | $91{,}1$ | $52{,}1$ |
| PSNR (dB) | $22{,}4$ | $26{,}3$ | $28{,}6$ | $31{,}0$ |

MSE đo trên ảnh dựng lại trùng với giá trị tính từ công thức. PSNR được định nghĩa ở bài [Lọc không gian](/blog/image-smoothing/#so-sánh-các-bộ-lọc), càng lớn thì ảnh càng gần ảnh gốc.

![Hình 3: vùng ảnh gốc và ảnh dựng lại khi mỗi khối giữ 1, 4, 8 và 16 hệ số.](figures/klt-reconstruct.png)

Với $m = 1$, mỗi khối gần như chỉ có một màu. Với $m = 16$, ảnh đã khá gần bản gốc. Để giải nén còn phải lưu thêm $\boldsymbol\mu$ và $m$ ảnh cơ sở, nên tỉ lệ nén thật thấp hơn tỉ lệ số hệ số trong bảng.

## Khử nhiễu

Nhiễu ngẫu nhiên có phương sai $\sigma_n^2$ làm mọi trị riêng tăng thêm cùng một lượng $\sigma_n^2$, tức là nó chia đều cho 64 trục. Thông tin của ảnh lại dồn vào vài trục đầu. Bỏ các trục sau sẽ mất nhiều nhiễu và chỉ mất ít thông tin.

Cách làm giống hệt nén ảnh, chỉ khác là các khối lấy từ ảnh nhiễu. Kết quả trên ảnh `camera` có nhiễu $\sigma_n = 20$:

| $m$ | chưa lọc | 1 | 4 | 8 | 16 | 32 |
|---|---|---|---|---|---|---|
| PSNR (dB) | $22{,}4$ | $22{,}3$ | $25{,}6$ | $26{,}7$ | $26{,}3$ | $24{,}6$ |

![Hình 4: ảnh nhiễu và kết quả khử nhiễu khi giữ 1, 8 và 32 hệ số.](figures/klt-denoise.png)

Giữ quá ít hệ số thì mất chi tiết, giữ quá nhiều thì nhiễu quay lại. Ở đây $m = 8$ cho kết quả tốt nhất, $26{,}7$ dB, vẫn thấp hơn $28{,}0$ dB của lọc Gaussian. Nguyên nhân là mọi khối đều giữ cùng số hệ số dù khối đó phẳng hay nhiều chi tiết, và đường ghép giữa các khối bị lộ.

## So sánh với DCT

Hệ trục của KLT được tính từ chính ảnh đang xét, nên mỗi ảnh có một bộ ảnh cơ sở riêng, phải tính và lưu kèm. **DCT** (discrete cosine transform), dùng trong [JPEG](/blog/digital-image/#jpeg), thay chúng bằng một bộ ảnh cơ sở cố định gồm các dao động cos:

$$
F(u, v) = c(u)\,c(v)\sum_{x=0}^{7}\sum_{y=0}^{7} f(x, y)\cos\frac{(2x + 1)u\pi}{16}\cos\frac{(2y + 1)v\pi}{16},
$$

trong đó $F(u, v)$ là hệ số của dao động có tần số $u$ theo chiều ngang và $v$ theo chiều dọc, $u, v = 0, \dots, 7$. Các hằng số $c(0) = \sqrt{1/8}$ và $c(u) = \sqrt{2/8}$ với $u > 0$ làm cho ảnh cơ sở có độ dài $1$.

![Hình 5: 16 ảnh cơ sở đầu tiên của KLT tính từ ảnh camera và 16 ảnh cơ sở đầu tiên của DCT.](figures/klt-dct.png)

Phần năng lượng (tổng bình phương hệ số) nằm trong $m$ hệ số đầu tiên:

| $m$ | 1 | 4 | 8 | 16 |
|---|---|---|---|---|
| KLT | $93{,}1\%$ | $97{,}1\%$ | $98{,}3\%$ | $99{,}0\%$ |
| DCT | $93{,}1\%$ | $96{,}8\%$ | $98{,}3\%$ | $99{,}0\%$ |

KLT tốt nhất về lý thuyết, nhưng trên ảnh chụp DCT gần như bằng nó. DCT không cần tính trị riêng, không cần lưu ảnh cơ sở và có thuật toán nhanh, nên các chuẩn nén ảnh dùng DCT.

| | KLT | DCT |
|---|---|---|
| Ảnh cơ sở | tính từ dữ liệu | cố định |
| Phải lưu kèm khi nén | $\boldsymbol\mu$ và các ảnh cơ sở | không |
| Sai lệch với cùng số hệ số | nhỏ nhất | lớn hơn một chút |
| Dùng cho | phân tích dữ liệu, tập ảnh có nội dung giống nhau | nén ảnh thông thường |

## Dễ nhầm

- Phải trừ $\boldsymbol\mu$ trước khi tính $C$. Nếu không, trục đầu tiên chủ yếu mô tả vector trung bình.
- `np.linalg.eigh` trả trị riêng tăng dần. Quên đảo thứ tự là giữ đúng những trục yếu nhất.
- Tổng các $\lambda_i$ bị bỏ là sai số của cả vector $64$ chiều, muốn ra MSE trên mỗi pixel phải chia cho $64$.
- Dấu của vector riêng là tùy ý, nên ảnh cơ sở có thể bị đảo sáng tối giữa các lần chạy hay giữa các thư viện. Kết quả dựng lại không đổi.

## Bài tiếp theo

[Phép biến đổi Fourier](/blog/fourier/): cũng dùng cơ sở cố định như DCT, nhưng gồm các sóng sin và cos trải trên cả ảnh thay vì trên từng khối $8 \times 8$.

## Tham khảo

- Lý Quốc Ngọc, bài giảng *Digital Image & Video Processing*.
- R. Gonzalez, R. Woods, *Digital Image Processing*, phần biến đổi ảnh và nén ảnh.
- N. Ahmed, T. Natarajan, K. R. Rao, *Discrete Cosine Transform*, 1974.
