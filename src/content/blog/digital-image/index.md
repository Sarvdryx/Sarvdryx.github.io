---
title: 'Ảnh số: cấu tạo, định dạng file, hệ màu và các đặc trưng cơ bản'
date: '2026-12-28'
summary: Ảnh số là gì, các định dạng BMP, PNG, GIF, JPEG, WebP lưu ảnh theo ý tưởng nào, các hệ màu RGB, xám, HSV, quan hệ giữa các pixel và ba đặc trưng màu, kết cấu, hình dạng.
lessons:
- digital-image
- image-formats
- color-layout
- pixel-relations
- image-features
tags:
- xử lý ảnh
- ảnh số
- hệ màu
- opencv
- numpy
lang: vi
---

> **Bài này trả lời:** ảnh số gồm những gì, được lưu thành file thế nào, màu được biểu diễn ra sao và mô tả một ảnh bằng những con số nào?
>
> **Nên đọc trước:** phần cơ bản về mảng của [NumPy](https://numpy.org/doc/stable/user/absolute_beginners.html).

## Cấu tạo của ảnh số

**Ảnh số** là một lưới các ô gọi là **pixel**, mỗi pixel mang một hoặc vài con số cho biết độ sáng hoặc màu tại vị trí đó.

### Sự tạo ảnh

Ánh sáng từ nguồn chiếu vào vật, phản xạ qua ống kính rồi tới cảm biến. Độ sáng thu được tại điểm $(x, y)$ là

$$
E(x, y) = i(x, y)\, r(x, y),
$$

trong đó $i(x, y)$ là cường độ ánh sáng chiếu tới và $r(x, y) \in [0, 1]$ là tỉ lệ ánh sáng mà bề mặt phản xạ. Cùng một tờ giấy đặt trong bóng râm thì $i$ giảm nên $E$ giảm, còn $r$ không đổi.

### Lấy mẫu và lượng tử hóa

$E(x, y)$ liên tục cả về vị trí lẫn giá trị. Để lưu được, ta rời rạc hóa qua hai bước:

- **Lấy mẫu** (sampling): chia mặt ảnh thành lưới $M \times N$ ô, mỗi ô lấy một giá trị. Bước này quyết định độ phân giải.
- **Lượng tử hóa** (quantization): làm tròn mỗi giá trị về một trong $L$ mức. Với $b$ bit cho mỗi giá trị thì $L = 2^b$, thường dùng $b = 8$ và $L = 256$.

![Hình 1: hàng trên là cùng một ảnh lấy mẫu ở 512, 128, 64 và 32 pixel mỗi chiều. Hàng dưới giữ nguyên 512 pixel mỗi chiều và giảm còn 256, 16, 4 và 2 mức xám.](figures/di-sampling.png)

Lấy mẫu quá thưa làm mất chi tiết nhỏ. Quá ít mức xám làm vùng chuyển sắc bị chia thành từng mảng.

### Hàm ảnh

Sau hai bước trên, ảnh một kênh là một hàm rời rạc:

$$
f: [0..M-1] \times [0..N-1] \to [0..L-1],
$$

với $M$ là số cột, $N$ là số hàng và $f(x, y)$ là mức xám tại cột $x$, hàng $y$. Gốc tọa độ ở góc trên bên trái, $x$ tăng sang phải, $y$ tăng xuống dưới.

Ảnh màu gồm nhiều hàm như vậy cùng kích thước, mỗi hàm là một **kênh** (channel):

$$
f(x, y) = \big(f_1(x, y),\ f_2(x, y),\ \dots,\ f_n(x, y)\big).
$$

Ảnh RGB có $n = 3$ kênh.

## Định dạng file

**Định dạng file ảnh** là quy ước ghi các pixel thành dãy byte. Nếu ghi thẳng, một ảnh RGB 8 bit cỡ $1920 \times 1080$ cần $1920 \cdot 1080 \cdot 3 = 6\,220\,800$ byte, khoảng 6,2 MB. Vì vậy phần lớn định dạng có nén, theo một trong hai kiểu:

- **Không mất dữ liệu** (lossless): giải nén ra đúng từng giá trị ban đầu.
- **Mất dữ liệu** (lossy): giải nén ra ảnh gần giống, đổi lại file nhỏ hơn nhiều.

### BMP

**BMP** (Bitmap) lưu thẳng giá trị của từng pixel, thường không nén.

File gồm phần đầu ghi kích thước ảnh và số bit mỗi pixel, theo sau là các hàng pixel. Cách này đơn giản và đọc nhanh, nhưng file lớn gần bằng dung lượng gốc.

### PNG

**PNG** (Portable Network Graphics) nén không mất dữ liệu bằng cách lưu phần chênh lệch giữa mỗi pixel và các pixel bên cạnh, rồi nén dãy chênh lệch đó.

Các pixel cạnh nhau thường gần bằng nhau, nên dãy chênh lệch có nhiều số gần $0$ và lặp lại. Thuật toán DEFLATE, cũng dùng trong file zip, nén tốt loại dữ liệu này. Ví dụ hàng $100, 101, 101, 103$ được đổi thành $100, 1, 0, 2$.

PNG hỗ trợ nền trong suốt. Nó hợp với ảnh chụp màn hình, logo, biểu đồ và mọi dữ liệu không được phép sai giá trị.

### GIF

**GIF** (Graphics Interchange Format) lưu một bảng tối đa 256 màu, còn mỗi pixel chỉ ghi số thứ tự của màu trong bảng.

Dãy số thứ tự được nén không mất dữ liệu bằng thuật toán LZW. Ảnh có nhiều hơn 256 màu phải giảm màu trước khi lưu nên ảnh chụp bị xấu đi. Một file GIF chứa được nhiều khung hình, vì vậy nó thường dùng cho ảnh động ngắn.

### JPEG

**JPEG** (Joint Photographic Experts Group) nén mất dữ liệu bằng cách bỏ bớt những chi tiết mà mắt người khó nhận ra.

Mắt kém nhạy với thay đổi về màu hơn thay đổi về độ sáng, và kém nhạy với chi tiết rất mịn. JPEG dùng hai tính chất này qua bốn bước:

1. Tách ảnh thành một kênh độ sáng $Y$ và hai kênh màu $C_b, C_r$, thường giảm độ phân giải của hai kênh màu.
2. Chia mỗi kênh thành các khối $8 \times 8$ và dùng phép **DCT** (discrete cosine transform) để viết mỗi khối thành tổng các dao động từ chậm tới nhanh.
3. Làm tròn mạnh hệ số của các dao động nhanh, tức là các chi tiết mịn. Phần lớn hệ số này thành $0$.
4. Nén dãy hệ số bằng mã Huffman.

Bước 3 làm mất nhiều dữ liệu nhất và được điều chỉnh bằng tham số quality. Quality thấp cho file nhỏ nhưng lộ ranh giới các khối $8 \times 8$.

![Hình 2: một vùng ảnh gốc, vùng đó sau khi nén JPEG quality 10 (thấy rõ các khối vuông) và sai khác giữa hai ảnh, nhân 5 lần để dễ nhìn.](figures/di-jpeg.png)

JPEG hợp với ảnh chụp. Nó không hỗ trợ nền trong suốt.

### WebP

**WebP** là định dạng ảnh do Google phát triển cho web, nén bằng cách đoán mỗi khối pixel từ các khối đã lưu trước đó rồi chỉ lưu phần đoán sai.

WebP có hai chế độ:

- Chế độ mất dữ liệu lấy từ cách nén khung hình của video VP8. Phần đoán sai được biến đổi và làm tròn tương tự JPEG. Do phần này nhỏ hơn khối gốc, file thường nhỏ hơn JPEG ở chất lượng tương đương.
- Chế độ không mất dữ liệu cũng đoán pixel từ các pixel lân cận như PNG, nhưng có thêm các phép biến đổi màu và thường cho file nhỏ hơn PNG.

WebP hỗ trợ cả nền trong suốt và ảnh động. Các trình duyệt hiện nay đều đọc được, còn một số phần mềm cũ thì không.

### So sánh

| Định dạng | Kiểu nén | Ý tưởng lưu | Dùng cho |
|---|---|---|---|
| BMP | thường không nén | ghi thẳng từng pixel | trao đổi dữ liệu đơn giản |
| PNG | không mất dữ liệu | chênh lệch với pixel bên cạnh | đồ họa, ảnh chụp màn hình, mask |
| GIF | không mất dữ liệu, tối đa 256 màu | bảng màu và số thứ tự màu | ảnh động ngắn |
| JPEG | mất dữ liệu | bỏ chi tiết mắt khó thấy | ảnh chụp |
| WebP | cả hai | đoán khối rồi lưu phần sai | ảnh trên web |

Kích thước đo trên ảnh `astronaut` cỡ $512 \times 512$, dung lượng gốc 786 432 byte (xem [code](#kích-thước-file-và-sai-khác)). Sai khác là trung bình trị tuyệt đối của hiệu giữa ảnh giải nén và ảnh gốc.

| Cách lưu | Số byte | So với dung lượng gốc | Sai khác |
|---|---|---|---|
| BMP | 786 486 | 100% | $0$ |
| PNG | 464 915 | 59,1% | $0$ |
| WebP không mất dữ liệu | 340 874 | 43,3% | $0$ |
| JPEG quality 75 | 40 240 | 5,1% | $3{,}17$ |
| WebP quality 75 | 25 812 | 3,3% | $3{,}08$ |
| JPEG quality 10 | 11 564 | 1,5% | $7{,}73$ |

**Mask nhãn** trong bài toán segmentation là ảnh mà giá trị pixel là số hiệu của lớp, chẳng hạn 0 là nền, 1 và 2 là hai loại vật. JPEG làm đổi các số này nên mask phải lưu bằng định dạng không mất dữ liệu, thường là PNG.

## Hệ màu

**Hệ màu** (color space) là quy ước biểu diễn một màu bằng vài con số.

### RGB

**RGB** biểu diễn một màu bằng lượng ánh sáng đỏ $R$ (red), lục $G$ (green) và lam $B$ (blue) cộng lại. Với ảnh 8 bit, mỗi thành phần từ 0 tới 255.

| Màu | $(R, G, B)$ |
|---|---|
| Đen | $(0, 0, 0)$ |
| Trắng | $(255, 255, 255)$ |
| Đỏ | $(255, 0, 0)$ |
| Vàng (đỏ cộng lục) | $(255, 255, 0)$ |
| Xám | $R = G = B$ |

![Hình 3: trái, ánh sáng đỏ, lục, lam chồng lên nhau tạo ra vàng, tím hồng, xanh lơ và trắng. Phải, khối lập phương RGB, mỗi trục là một thành phần.](figures/di-rgb.png)

![Hình 4: một ảnh màu và ba kênh R, G, B của nó. Pixel càng sáng thì thành phần đó càng lớn, bộ đồ màu cam sáng ở kênh R và tối ở kênh B.](figures/di-rgb-channels.png)

Màn hình và cảm biến máy ảnh làm việc với ba màu này nên RGB là hệ dùng để thu và hiển thị ảnh. Trong RGB, màu và độ sáng nằm lẫn trong cả ba số: vật tối đi thì cả $R$, $G$, $B$ cùng giảm.

### Ảnh xám

**Ảnh xám** (grayscale) biểu diễn mỗi pixel bằng một số duy nhất là độ sáng, từ 0 (đen) tới 255 (trắng). Nó dùng cho các thuật toán chỉ cần độ sáng, chẳng hạn tìm cạnh.

### HSV

**HSV** biểu diễn một màu bằng ba thành phần tách riêng loại màu khỏi độ sáng:

- $H$ (hue, sắc màu): loại màu, là một góc trên vòng tròn màu từ $0$ tới $360$ độ. Đỏ ở $0$, vàng ở $60$, lục ở $120$, lam ở $240$ độ.
- $S$ (saturation, độ bão hòa): màu đậm hay nhạt, từ $0$ (xám hoặc trắng) tới $1$ (màu thuần).
- $V$ (value, giá trị): màu sáng hay tối, từ $0$ (đen) tới $1$ (sáng nhất).

![Hình 5: trái, vòng tròn màu với góc là H và khoảng cách tới tâm là S, khi V bằng 1. Phải, mọi màu có cùng H bằng 20 độ khi S và V thay đổi.](figures/di-hsv.png)

![Hình 6: cùng ảnh ở hình 4 và ba kênh H, S, V. Kênh H được tô bằng màu tương ứng với góc, và không đáng tin ở vùng gần xám hoặc đen.](figures/di-hsv-channels.png)

HSV tiện cho việc tách vật theo màu. Khi vật nằm trong bóng râm, chủ yếu $V$ thay đổi còn $H$ gần như giữ nguyên, nên chỉ cần đặt một khoảng cho $H$. Màu đỏ nằm ở cả hai đầu của khoảng $[0, 360)$, vì vậy tách màu đỏ phải lấy hai khoảng.

## Chuyển đổi hệ màu

### RGB sang ảnh xám

$$
Y = 0{,}299\,R + 0{,}587\,G + 0{,}114\,B.
$$

$Y$ là độ sáng. Mắt người nhạy nhất với màu lục và kém nhạy nhất với màu lam nên hai trọng số này lớn nhất và nhỏ nhất.

**Ví dụ.** Màu cam $(200, 100, 50)$ có $Y = 59{,}8 + 58{,}7 + 5{,}7 = 124{,}2$, làm tròn thành 124.

### RGB sang HSV

Chia $R, G, B$ cho 255 để về $[0, 1]$, rồi đặt $m = \min(R, G, B)$ và $C = V - m$. Khi đó

$$
V = \max(R, G, B), \qquad S = \begin{cases} C / V & \text{nếu } V > 0, \\ 0 & \text{nếu } V = 0, \end{cases}
$$

$$
H = 60 \cdot \begin{cases} \big((G - B)/C\big) \bmod 6 & \text{nếu } V = R, \\ (B - R)/C + 2 & \text{nếu } V = G, \\ (R - G)/C + 4 & \text{nếu } V = B. \end{cases}
$$

Khi $C = 0$ màu là xám, $H$ không xác định và được quy ước bằng $0$.

**Ví dụ.** Màu cam $(200, 100, 50)$: $V = 200/255 \approx 0{,}78$, $S = (200 - 50)/200 = 0{,}75$. Thành phần lớn nhất là $R$ nên $H = 60 \cdot (100 - 50)/(200 - 50) = 20$ độ. Cùng màu đó tối đi một nửa, $(100, 50, 25)$, vẫn có $H = 20$ độ và $S = 0{,}75$, chỉ $V$ giảm còn $0{,}39$.

### HSV sang RGB

Đặt $C = V S$, $m = V - C$, $H' = H/60$ và $X = C\,\big(1 - \lvert (H' \bmod 2) - 1 \rvert\big)$. Lấy $(R_1, G_1, B_1)$ theo bảng rồi cộng $m$ vào cả ba thành phần:

| $H'$ | $[0, 1)$ | $[1, 2)$ | $[2, 3)$ | $[3, 4)$ | $[4, 5)$ | $[5, 6)$ |
|---|---|---|---|---|---|---|
| $(R_1, G_1, B_1)$ | $(C, X, 0)$ | $(X, C, 0)$ | $(0, C, X)$ | $(0, X, C)$ | $(X, 0, C)$ | $(C, 0, X)$ |

**Ví dụ.** $H = 20$, $S = 0{,}75$ và $V = 200$ (thang 255) cho $C = 150$, $m = 50$, $H' = 1/3$, $X = 150 \cdot (1 - 2/3) = 50$. Ta được $(150, 50, 0)$, cộng $50$ thành $(200, 100, 50)$.

## Quan hệ không gian giữa các pixel

Nhiều phép xử lý như làm trơn, tìm cạnh, gom vùng cần biết pixel nào đứng cạnh pixel nào và cách nhau bao xa.

### Lân cận

Cho pixel $p = (x, y)$. **Lân cận 4** $N_4(p)$ gồm bốn pixel chung cạnh:

$$
N_4(p) = \{(x+1, y),\ (x-1, y),\ (x, y+1),\ (x, y-1)\}.
$$

**Lân cận chéo** $N_D(p)$ gồm bốn pixel chỉ chung đỉnh với $p$:

$$
N_D(p) = \{(x+1, y+1),\ (x+1, y-1),\ (x-1, y+1),\ (x-1, y-1)\}.
$$

**Lân cận 8** là hợp của hai tập: $N_8(p) = N_4(p) \cup N_D(p)$. Pixel nằm ở biên ảnh có ít lân cận hơn vì một số vị trí rơi ra ngoài.

### Khoảng cách

Khoảng cách **Minkowski** bậc $r$ giữa hai điểm $p, q$ trong không gian $n$ chiều là

$$
d_r(p, q) = \Big(\sum_{i=1}^{n} \lvert p_i - q_i \rvert^{r}\Big)^{1/r},
$$

với $p_i, q_i$ là tọa độ thứ $i$ của $p$ và $q$. Ba trường hợp hay dùng trên ảnh ($n = 2$):

- $r = 1$, khoảng cách $L_1$ (city-block): $\lvert p_1 - q_1 \rvert + \lvert p_2 - q_2 \rvert$.
- $r = 2$, khoảng cách $L_2$ (Euclid).
- $r \to \infty$, khoảng cách $L_\infty$ (chessboard): $\max\big(\lvert p_1 - q_1 \rvert, \lvert p_2 - q_2 \rvert\big)$.

**Ví dụ.** $p = (2, 3)$, $q = (5, 7)$ có hiệu tọa độ 3 và 4. Vậy $d_1 = 7$, $d_2 = \sqrt{9 + 16} = 5$, $d_\infty = 4$.

Theo các định nghĩa này, $N_4(p)$ là các pixel có $d_1 = 1$, còn $N_8(p)$ là các pixel có $d_\infty = 1$.

**Mặt cầu đơn vị** là tập các điểm cách gốc đúng 1. Nó là hình thoi với $L_1$, hình tròn với $L_2$ và hình vuông với $L_\infty$. Khi $r < 1$, $d_r$ vi phạm bất đẳng thức tam giác nên không còn là khoảng cách theo nghĩa toán học.

![Hình 7: trái, lân cận 4 (xanh) và lân cận chéo (cam) của pixel p. Phải, mặt cầu đơn vị của khoảng cách Minkowski với r bằng 0,5, 1, 2 và vô cùng.](figures/di-neighbors.png)

## Các đặc trưng cơ bản

**Đặc trưng** (feature) là một dãy số ngắn mô tả nội dung của ảnh, dùng để so sánh hoặc phân loại ảnh thay cho toàn bộ pixel. Ba nhóm cơ bản là màu, kết cấu và hình dạng.

### Đặc trưng màu

**Histogram màu** cho biết mỗi màu chiếm bao nhiêu phần của ảnh. Chia các màu thành $K$ nhóm, thành phần thứ $i$ là

$$
h(i) = \frac{\text{số pixel thuộc nhóm màu } i}{\text{tổng số pixel}}, \qquad i = 0, \dots, K - 1.
$$

**Ví dụ.** Ảnh 100 pixel có 60 pixel cam, 30 pixel lam và 10 pixel đen cho $h = (0{,}6;\ 0{,}3;\ 0{,}1)$.

Cách chia nhóm thường dùng là chia trong HSV: 12 khoảng cho $H$, 3 cho $S$, 3 cho $V$, được $K = 12 \cdot 3 \cdot 3 = 108$ nhóm.

![Hình 8: ảnh gốc, ảnh chỉ còn 108 màu và histogram màu tương ứng, mỗi cột tô bằng màu của nhóm.](figures/di-feature-color.png)

### Đặc trưng kết cấu

**Kết cấu** (texture) là kiểu lặp lại của mức xám trên bề mặt, như gạch, cỏ, vải. Một số đo đơn giản là **độ tương phản**: trung bình của bình phương hiệu giữa hai pixel kề nhau theo phương ngang,

$$
\text{contrast} = \frac{1}{n_c} \sum_{(x, y)} \big(f(x + 1, y) - f(x, y)\big)^2,
$$

với $n_c$ là số cặp pixel kề nhau. Bề mặt mịn có giá trị nhỏ, bề mặt nhiều vân có giá trị lớn.

**Ví dụ.** Hàng $0, 0, 1, 1$ có ba hiệu $0, 1, 0$ nên contrast bằng $1/3$. Hàng $0, 1, 0, 1$ có ba hiệu $1, -1, 1$ nên contrast bằng $1$. Hai hàng có histogram giống nhau, độ tương phản phân biệt được chúng.

Trong các thư viện, số này được tính qua ma trận **GLCM** (gray-level co-occurrence matrix). Phần tử $P(a, b)$ của nó là tỉ lệ các cặp kề nhau có mức xám lần lượt là $a$ và $b$, và $\text{contrast} = \sum_{a, b} (a - b)^2 P(a, b)$ cho cùng kết quả.

![Hình 9: ba bề mặt và độ tương phản đo theo phương ngang.](figures/di-feature-texture.png)

### Đặc trưng hình dạng

**Histogram hướng cạnh** (edge direction histogram, EDH) cho biết các cạnh trong ảnh quay về những hướng nào. Tại mỗi pixel cạnh, hướng là góc $\alpha$ mà mức xám tăng nhanh nhất. Chia $360$ độ thành 72 khoảng, mỗi khoảng 5 độ:

$$
\mathrm{EDH}(i) = \frac{\text{số pixel cạnh có } 5i \le \alpha < 5(i + 1)}{\text{tổng số pixel cạnh}}, \qquad i = 0, \dots, 71.
$$

**Ví dụ.** Hình vuông có bốn cạnh nên EDH có bốn cột cao tại $0$, $90$, $180$ và $270$ độ. Hình tam giác đều có ba cụm cột quanh $30$, $150$ và $270$ độ.

![Hình 10: hình vuông và hình tam giác đều cùng với EDH của chúng.](figures/di-feature-shape.png)

Cách tìm pixel cạnh và tính $\alpha$ nằm trong bài Phát hiện cạnh.

## Code Python

### Thư viện và kiểu dữ liệu

`numpy` chứa ảnh dưới dạng mảng, `cv2` (OpenCV) mã hóa file và đổi hệ màu, `skimage.data` cung cấp ảnh mẫu. Ảnh `astronaut` là ảnh màu RGB shape `(512, 512, 3)`, `camera` là ảnh xám shape `(512, 512)`, đều kiểu `uint8`.

```python
import numpy as np
import cv2
from skimage import data
from skimage.feature import graycomatrix, graycoprops

rgb = data.astronaut()
print(rgb.shape, rgb.dtype, rgb.nbytes)
```

Kết quả:

```text
(512, 512, 3) uint8 786432
```

- `rgb.nbytes`: số byte của mảng, bằng $512 \cdot 512 \cdot 3$.

### Giảm độ phân giải và số mức xám

```python
gray = data.camera()
small = gray[::8, ::8]
levels4 = (gray // 64) * 64
print(small.shape, np.unique(levels4))
```

Kết quả:

```text
(64, 64) [  0  64 128 192]
```

- `gray[::8, ::8]`: cứ 8 hàng và 8 cột lấy một pixel.
- `gray // 64`: chia lấy phần nguyên, rồi nhân lại 64 để đưa mỗi giá trị về đầu dưới của khoảng chứa nó. Chẳng hạn 150 thành 128.
- `np.unique`: các giá trị khác nhau có trong mảng, xếp tăng dần.

### Kích thước file và sai khác

```python
bgr = rgb[:, :, ::-1]

def encode(img_bgr, ext, params=()):
    ok, buf = cv2.imencode(ext, img_bgr, list(params))
    assert ok
    return len(buf), cv2.imdecode(buf, cv2.IMREAD_UNCHANGED)

cases = [("BMP", ".bmp", ()), ("PNG", ".png", ())]
cases += [(f"JPEG {q}", ".jpg", (cv2.IMWRITE_JPEG_QUALITY, q)) for q in (95, 75, 10)]
cases += [("WebP 75", ".webp", (cv2.IMWRITE_WEBP_QUALITY, 75)), ("WebP 101", ".webp", (cv2.IMWRITE_WEBP_QUALITY, 101))]
for name, ext, params in cases:
    size, out = encode(bgr, ext, params)
    err = np.abs(out.astype(int) - bgr.astype(int)).mean()
    print(f"{name:<8} {size:>7} byte {size / bgr.nbytes:6.1%}  sai khác {err:.2f}")
```

Kết quả:

```text
BMP       786486 byte 100.0%  sai khác 0.00
PNG       464915 byte  59.1%  sai khác 0.00
JPEG 95    99308 byte  12.6%  sai khác 1.95
JPEG 75    40240 byte   5.1%  sai khác 3.17
JPEG 10    11564 byte   1.5%  sai khác 7.73
WebP 75    25812 byte   3.3%  sai khác 3.08
WebP 101  340874 byte  43.3%  sai khác 0.00
```

- `rgb[:, :, ::-1]`: đảo thứ tự kênh từ RGB thành BGR, vì OpenCV coi ảnh màu là BGR.
- `cv2.imencode`: nén ảnh thành mảng byte trong bộ nhớ, `len(buf)` là kích thước file.
- `cv2.imdecode(..., cv2.IMREAD_UNCHANGED)`: giải nén, giữ nguyên số kênh.
- `IMWRITE_WEBP_QUALITY` lớn hơn 100 là chế độ không mất dữ liệu.
- `assert ok`: dừng chương trình nếu nén thất bại.
- `{size:>7}` canh phải trong 7 ký tự, `{name:<8}` canh trái, `{x:6.1%}` in dạng phần trăm với một chữ số thập phân.

Mask nhãn với ba giá trị 0, 1, 2:

```python
mask = np.zeros((64, 64), np.uint8)
cv2.circle(mask, (22, 22), 14, 1, -1)
cv2.rectangle(mask, (30, 30), (55, 55), 2, -1)
for ext in (".png", ".jpg"):
    _, out = encode(mask, ext)
    print(ext, "số pixel bị đổi:", int((out != mask).sum()), "| các giá trị:", np.unique(out))
```

Kết quả:

```text
.png số pixel bị đổi: 0 | các giá trị: [0 1 2]
.jpg số pixel bị đổi: 46 | các giá trị: [0 1 2]
```

- `cv2.circle(mask, tâm, bán_kính, giá_trị, -1)`: vẽ hình tròn đặc, `-1` là tô kín.

### Đổi sang ảnh xám và HSV

```python
w = np.array([0.299, 0.587, 0.114])
my_gray = np.rint(rgb @ w).astype(np.uint8)
cv_gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
print("xám, sai khác lớn nhất:", np.abs(my_gray.astype(int) - cv_gray).max())
```

Kết quả:

```text
xám, sai khác lớn nhất: 1
```

- `rgb @ w`: nhân trọng số theo trục cuối, kết quả shape `(512, 512)`.
- OpenCV tính bằng số nguyên nên có thể lệch 1 mức so với tính bằng số thực.

```python
def rgb_to_hsv(img):
    a = img.astype(np.float64) / 255
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    v = a.max(axis=-1)
    c = v - a.min(axis=-1)
    safe_c = np.where(c > 0, c, 1)
    h = np.select(
        [c == 0, v == r, v == g],
        [0, ((g - b) / safe_c) % 6, (b - r) / safe_c + 2],
        default=(r - g) / safe_c + 4,
    ) * 60
    s = c / np.where(v > 0, v, 1)
    return h, s, v

for color in [(200, 100, 50), (100, 50, 25)]:
    px = np.array([[color]], np.uint8)
    h, s, v = rgb_to_hsv(px)
    print(color, f"H={h[0, 0]:.0f} S={s[0, 0]:.2f} V={v[0, 0]:.2f}", cv2.cvtColor(px, cv2.COLOR_RGB2HSV)[0, 0])

h, s, v = rgb_to_hsv(rgb)
mine = np.stack([h / 2, s * 255, v * 255], axis=-1)
diff = np.abs(mine - cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV))
diff[..., 0] = np.minimum(diff[..., 0], 180 - diff[..., 0])
print("sai khác lớn nhất H, S, V:", diff.max(axis=(0, 1)).round(2))
```

Kết quả:

```text
(200, 100, 50) H=20 S=0.75 V=0.78 [ 10 191 200]
(100, 50, 25) H=20 S=0.75 V=0.39 [ 10 191 100]
sai khác lớn nhất H, S, V: [0.54 0.51 0.  ]
```

- `np.select(điều_kiện, giá_trị, default)`: với mỗi phần tử lấy giá trị ứng với điều kiện đúng đầu tiên.
- `a[..., 0]`: lấy kênh đầu, `...` thay cho mọi trục phía trước. `axis=-1` là trục cuối, ở đây là trục kênh.
- `np.stack(..., axis=-1)`: ghép ba mảng 2D thành ảnh ba kênh.
- `safe_c`: thay $C = 0$ bằng 1 để tránh chia cho $0$, kết quả ở các vị trí đó đã được `c == 0` xử lý.
- `np.minimum(d, 180 - d)`: $H$ là góc nên 0 và 179 chỉ cách nhau 1.

### Khoảng cách Minkowski

```python
p, q = np.array([2, 3]), np.array([5, 7])
for r in (1, 2, np.inf):
    print(r, np.linalg.norm(p - q, ord=r))
```

Kết quả:

```text
1 7.0
2 5.0
inf 4.0
```

- `np.linalg.norm(..., ord=r)`: chuẩn $L_r$ của vector hiệu.

### Histogram màu 108 thành phần

```python
hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)

def color_hist(hsv):
    qh = hsv[..., 0].astype(int) * 12 // 180
    qs = hsv[..., 1].astype(int) * 3 // 256
    qv = hsv[..., 2].astype(int) * 3 // 256
    index = 9 * qh + 3 * qs + qv
    return np.bincount(index.ravel(), minlength=108) / index.size

hist = color_hist(hsv)
ref = cv2.calcHist([hsv], [0, 1, 2], None, [12, 3, 3], [0, 180, 0, 256, 0, 256])
print(hist.shape, round(float(hist.sum()), 6))
print("khớp calcHist:", np.allclose(hist, ref.ravel() / hsv[..., 0].size))
print("3 màu nhiều nhất:", np.argsort(hist)[::-1][:3], np.sort(hist)[::-1][:3].round(3))
```

Kết quả:

```text
(108,) 1.0
khớp calcHist: True
3 màu nhiều nhất: [2 0 8] [0.19  0.119 0.117]
```

- `np.bincount(..., minlength=108)`: đếm số lần xuất hiện của từng chỉ số, đủ 108 ô kể cả ô trống.
- `cv2.calcHist`: các tham số là list ảnh, các kênh, mask, số khoảng và miền giá trị của từng kênh. Kết quả shape `(12, 3, 3)`, `ravel()` duỗi theo đúng thứ tự chỉ số $i$.
- `np.allclose`: `True` nếu hai mảng số thực gần bằng nhau. `np.argsort(hist)[::-1][:3]`: chỉ số của ba phần tử lớn nhất.

### Độ tương phản và GLCM

```python
A = np.tile(np.array([0, 0, 1, 1], np.uint8), (4, 1))
B = np.tile(np.array([0, 1, 0, 1], np.uint8), (4, 1))

def contrast(img):
    img = img.astype(float)
    return ((img[:, 1:] - img[:, :-1]) ** 2).mean()

for name, img in [("A", A), ("B", B)]:
    P = graycomatrix(img, distances=[1], angles=[0], levels=2, normed=True)
    print(name, round(contrast(img), 4), round(float(graycoprops(P, "contrast")[0, 0]), 4))
```

Kết quả:

```text
A 0.3333 0.3333
B 1.0 1.0
```

- `img[:, 1:] - img[:, :-1]`: hiệu giữa pixel bên phải và bên trái của mọi cặp ngang.
- `np.tile(hàng, (4, 1))`: xếp một hàng thành 4 hàng.
- `graycomatrix`, `graycoprops`: hàm tính GLCM và độ tương phản của scikit-image, `angles=[0]` là phương ngang.

### Histogram hướng cạnh

```python
def edh(gray):
    edges = cv2.Canny(gray, 100, 200) > 0
    gx = cv2.Sobel(gray, cv2.CV_64F, 1, 0)
    gy = cv2.Sobel(gray, cv2.CV_64F, 0, 1)
    alpha = np.degrees(np.arctan2(gy[edges], gx[edges])) % 360
    return np.bincount((alpha // 5).astype(int), minlength=72) / edges.sum()

square = np.zeros((200, 200), np.uint8)
square[50:150, 50:150] = 255
e = edh(square)
top = np.sort(np.argsort(e)[-4:])
print("góc:", top * 5, "tỉ lệ:", e[top].round(3))
```

Kết quả:

```text
góc: [  0  90 180 270] tỉ lệ: [0.247 0.247 0.247 0.247]
```

- `cv2.Canny(gray, 100, 200)`: tìm pixel cạnh, hai số là hai ngưỡng.
- `cv2.Sobel(..., 1, 0)`, `(..., 0, 1)`: đạo hàm theo $x$ và theo $y$.
- `np.arctan2(gy, gx)`: góc của vector $(g_x, g_y)$. `% 360` đưa góc âm về $[0, 360)$.

## Dễ nhầm

- `cv2.imread` trả về ảnh theo thứ tự BGR. Hiển thị thẳng bằng matplotlib thì đỏ và lam đổi chỗ.
- Với ảnh 8 bit, OpenCV lưu $H$ bằng một nửa số độ, từ 0 tới 179, còn $S$ và $V$ từ 0 tới 255. Màu cam ở ví dụ trên là $(10, 191, 200)$.
- Lưu lại file JPEG thành PNG không khôi phục được phần dữ liệu đã mất.
- Lưu mask nhãn bằng JPEG làm sai nhãn.

## Bài tiếp theo

Ảnh chụp thường quá tối, quá sáng hoặc chỉ dùng một dải hẹp mức xám. Biến đổi mức xám và cân bằng histogram trình bày cách sửa bằng các hàm áp lên từng pixel.

## Tham khảo

- Lý Quốc Ngọc, bài giảng *Digital Image & Video Processing*, chương 2.
- R. C. Gonzalez, R. E. Woods, *Digital Image Processing*, chương 2.
- G. K. Wallace, *The JPEG Still Picture Compression Standard*, 1992.
- Google, *WebP Compression Techniques*, [developers.google.com/speed/webp](https://developers.google.com/speed/webp/docs/compression).
- ITU-R Recommendation BT.601.
- Tài liệu OpenCV: *Color conversions*, `cv2.imencode`.
- Code vẽ hình: `figures/di_figures.py`.
