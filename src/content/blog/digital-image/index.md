---
title: 'Ảnh số: cấu tạo, định dạng file, hệ màu và các đặc trưng cơ bản'
date: '2026-12-28'
summary: Ảnh số được tạo ra, lưu trong bộ nhớ và trong file thế nào, các hệ màu RGB, xám, HSV, quan hệ giữa các pixel và ba nhóm đặc trưng màu, kết cấu, hình dạng.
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

> **Bài này trả lời:** một bức ảnh trong máy tính gồm những con số nào, chúng được lưu ra sao và từ chúng rút ra được những mô tả gì?
>
> **Nên đọc trước:** phần cơ bản về mảng của [NumPy](https://numpy.org/doc/stable/user/absolute_beginners.html).

## Sự tạo ảnh

### Ánh sáng và cảm biến

Ảnh chụp bắt đầu từ ánh sáng. Nguồn sáng chiếu vào vật, bề mặt vật phản xạ một phần, và một phần ánh sáng phản xạ đi qua ống kính tới mặt cảm biến. Mắt người và máy ảnh thông thường chỉ ghi nhận dải bước sóng khoảng 380 tới 750 nm của phổ điện từ.

Độ sáng tại một điểm trên mặt ảnh thường được mô hình hóa bằng tích

$$
E(x, y) = i(x, y)\, r(x, y),
$$

trong đó $(x, y)$ là tọa độ trên mặt ảnh, $i(x, y)$ là cường độ chiếu sáng tại điểm tương ứng của cảnh, $r(x, y) \in [0, 1]$ là tỉ lệ ánh sáng mà bề mặt phản xạ và $E(x, y)$ là độ sáng thu được. Cùng một tờ giấy, khi nằm trong bóng râm thì $i$ giảm nên $E$ giảm, dù $r$ không đổi.

Vị trí của điểm ảnh được xác định bằng phép chiếu phối cảnh. Với máy ảnh lỗ kim có tiêu cự $\lambda$, điểm $(X, Y, Z)$ trong không gian ($Z$ là khoảng cách dọc theo trục quang) được chiếu lên mặt ảnh tại

$$
u = \frac{\lambda X}{Z}, \qquad v = \frac{\lambda Y}{Z},
$$

với $(u, v)$ là tọa độ tính từ tâm ảnh. Vật ở xa gấp đôi thì ảnh của nó nhỏ đi một nửa, và thông tin về độ sâu $Z$ bị mất.

Cảm biến là một lưới các phần tử nhạy sáng. Mỗi phần tử tích điện tỉ lệ với lượng ánh sáng rơi vào nó trong thời gian phơi sáng. Để ghi được màu, cảm biến phổ biến phủ lên lưới một bộ lọc màu kiểu Bayer, mỗi phần tử chỉ nhận đỏ, lục hoặc lam. Hai màu còn thiếu tại mỗi vị trí được nội suy từ các phần tử bên cạnh (demosaicing).

### Lấy mẫu và lượng tử hóa

Độ sáng $E(x, y)$ là hàm liên tục theo cả vị trí và giá trị, còn máy tính chỉ lưu được hữu hạn số. Việc rời rạc hóa gồm hai bước. **Lấy mẫu** (sampling) chia mặt ảnh thành lưới $M \times N$ ô, mỗi ô cho một giá trị. **Lượng tử hóa** (quantization) làm tròn giá trị đó về một trong $L$ mức. Với $b$ bit cho mỗi giá trị thì $L = 2^b$, phổ biến nhất là $b = 8$ và $L = 256$.

Để giảm một ảnh 8 bit xuống còn $L'$ mức, ta chia đoạn $[0, 256)$ thành $L'$ khoảng rộng $\Delta = 256 / L'$ và thay mỗi giá trị bằng đầu dưới của khoảng chứa nó:

$$
g(x, y) = \left\lfloor \frac{f(x, y)}{\Delta} \right\rfloor \Delta,
$$

với $f$ là ảnh gốc, $g$ là ảnh kết quả và $\lfloor \cdot \rfloor$ là làm tròn xuống.

**Ví dụ.** Với $L' = 4$ thì $\Delta = 64$. Giá trị $f = 150$ cho $g = \lfloor 150 / 64 \rfloor \cdot 64 = 128$. Mọi giá trị từ 128 tới 191 đều thành 128.

![Hình 1: hàng trên là cùng một ảnh lấy mẫu ở 512, 128, 64 và 32 pixel mỗi chiều, lưới càng thưa càng thấy rõ các ô vuông. Hàng dưới giữ nguyên 512 pixel mỗi chiều và giảm còn 256, 16, 4 và 2 mức xám, ít mức thì vùng chuyển sắc bị chia thành từng mảng.](figures/di-sampling.png)

Lấy mẫu quá thưa làm mất chi tiết nhỏ. Quá ít mức xám thì vùng sáng tối chuyển dần, như bầu trời, xuất hiện các đường viền giả.

## Hàm ảnh

Sau hai bước trên, ảnh một kênh là một hàm rời rạc, gọi là **hàm ảnh đơn phổ**:

$$
f: [0..M-1] \times [0..N-1] \to [0..L-1].
$$

Ở đây $M$ là số pixel theo chiều ngang, $N$ là số pixel theo chiều dọc, $L$ là số mức xám, và $f(x, y)$ là mức xám tại cột $x$, hàng $y$. Gốc tọa độ nằm ở góc trên bên trái, $x$ tăng sang phải, $y$ tăng xuống dưới.

Một số đo tại mỗi vị trí không đủ để ghi màu. **Ảnh đa phổ** gồm $n$ hàm ảnh đơn phổ cùng kích thước:

$$
f_{\text{MUL}}(x, y) = \big(f_1(x, y), f_2(x, y), \dots, f_n(x, y)\big),
$$

trong đó mỗi $f_i$ là một **kênh** (channel). Ảnh màu có $n = 3$ kênh đỏ, lục, lam.

## Ảnh trong bộ nhớ

Trong NumPy và OpenCV, ảnh xám là mảng shape `(N, M)` và ảnh màu là mảng shape `(N, M, 3)`: chiều cao đứng trước chiều rộng. Vì chỉ số đầu là hàng, giá trị $f(x, y)$ được đọc bằng `img[y, x]`.

Kiểu dữ liệu thường gặp là `uint8`, số nguyên không dấu 8 bit, nhận giá trị 0 tới 255. Phép tính trên `uint8` bị quay vòng theo modulo 256: $200 + 100$ cho ra 44. Muốn tính toán thì đổi sang `float32` hoặc `int16` trước.

Có hai quy ước xếp trục. Với **HWC** (cao, rộng, kênh), ba giá trị của một pixel nằm cạnh nhau, đây là cách của OpenCV, NumPy và Pillow. Với **CHW** (kênh, cao, rộng), mỗi kênh là một mảng 2D liền khối, đây là quy ước của PyTorch. Đổi giữa hai quy ước là hoán vị trục, và `chw[c, y, x]` bằng `hwc[y, x, c]`.

Thứ tự kênh cũng có hai quy ước. OpenCV đọc và ghi ảnh màu theo **BGR**, còn matplotlib, Pillow và phần lớn mô hình deep learning dùng **RGB**. Đưa ảnh BGR vào chỗ cần RGB không gây lỗi, chỉ có đỏ và lam đổi chỗ cho nhau.

Dung lượng thô, tức là số byte khi chưa nén, bằng

$$
S = M \cdot N \cdot C \cdot \frac{b}{8},
$$

với $C$ là số kênh và $b$ là số bit cho mỗi giá trị.

**Ví dụ.** Một khung hình Full HD màu 8 bit có $M = 1920$, $N = 1080$, $C = 3$, nên $S = 1920 \cdot 1080 \cdot 3 = 6\,220\,800$ byte, khoảng 6,2 MB. Video 30 khung hình mỗi giây ở dạng thô cần gần 187 MB cho mỗi giây.

## Định dạng file

Dung lượng thô quá lớn để lưu trữ và truyền đi, nên file ảnh thường được nén. **Nén không mất dữ liệu** (lossless) cho phép khôi phục đúng từng giá trị. **Nén mất dữ liệu** (lossy) chấp nhận sai khác nhỏ để file nhỏ hơn nhiều.

### BMP và PNG

BMP thông thường lưu thẳng các giá trị pixel sau một phần đầu file (header), mỗi hàng được đệm cho tròn bội số của 4 byte, nên file xấp xỉ dung lượng thô.

PNG nén không mất dữ liệu qua hai bước. Bước lọc thay mỗi byte bằng hiệu giữa nó và một giá trị dự đoán từ pixel bên trái, bên trên. Ảnh có nhiều vùng trơn nên các hiệu này phần lớn gần $0$. Sau đó thuật toán DEFLATE (cũng dùng trong file zip) nén dãy số. Ảnh đồ họa, ảnh chụp màn hình nén rất tốt, ảnh chụp có nhiễu thì nén được ít.

### JPEG

JPEG nén mất dữ liệu, dựa trên việc mắt người kém nhạy với thay đổi về màu hơn về độ sáng, và kém nhạy với chi tiết rất mịn. Các bước chính như sau.

1. Đổi RGB sang **YCbCr**: $Y$ là độ sáng, $C_b$ và $C_r$ là hai kênh chứa hiệu màu lam và đỏ so với độ sáng.
2. Giảm mẫu màu (chroma subsampling), thường theo kiểu 4:2:0: giữ nguyên $Y$, còn $C_b$, $C_r$ giảm một nửa theo mỗi chiều. Số giá trị cần lưu giảm một nửa, từ 3 xuống 1,5 giá trị trên mỗi pixel.
3. Chia mỗi kênh thành các khối $8 \times 8$ và áp dụng **DCT** (discrete cosine transform). DCT viết khối ảnh thành tổng của 64 mẫu dao động cos có tần số từ thấp tới cao, kết quả là 64 hệ số. Hệ số đầu tiên tỉ lệ với độ sáng trung bình của khối.
4. Lượng tử hóa: mỗi hệ số $F$ được chia cho một bước $Q$ rồi làm tròn thành $\hat{F} = \mathrm{round}(F / Q)$. Bước $Q$ lấy từ một bảng $8 \times 8$, lớn hơn ở tần số cao. Khi giải nén, hệ số được khôi phục xấp xỉ bằng $\hat{F} \cdot Q$.
5. Mã hóa không mất dữ liệu (thường là mã Huffman) dãy hệ số, trong đó có nhiều số $0$.

**Ví dụ.** Hệ số $F = -415$ với $Q = 16$ cho $\hat{F} = \mathrm{round}(-25{,}94) = -26$, khôi phục được $-26 \cdot 16 = -416$. Hệ số $F = 7$ ở tần số cao với $Q = 50$ cho $\hat{F} = 0$ và bị mất hẳn.

Sai số đến chủ yếu từ bước 2 và bước 4. Tham số quality (0 tới 100) điều chỉnh bảng $Q$: quality thấp thì $Q$ lớn, file nhỏ và sai khác nhiều. Ở quality thấp ta thấy rõ ranh giới các khối $8 \times 8$ và các gợn quanh cạnh sắc.

Đo trên ảnh `astronaut` cỡ $512 \times 512$, dung lượng thô 786 432 byte (xem [code](#kích-thước-file-và-sai-khác)):

| Định dạng | Số byte | So với dung lượng thô | Sai khác trung bình |
|---|---|---|---|
| BMP | 786 486 | 100% | $0$ |
| PNG | 464 915 | 59,1% | $0$ |
| JPEG quality 95 | 99 308 | 12,6% | $1{,}95$ |
| JPEG quality 75 | 40 240 | 5,1% | $3{,}17$ |
| JPEG quality 10 | 11 564 | 1,5% | $7{,}73$ |

Sai khác trung bình là trung bình trị tuyệt đối của hiệu giữa ảnh giải nén và ảnh gốc, tính trên mọi pixel và kênh.

![Hình 2: một vùng ảnh gốc, cùng vùng đó sau khi nén JPEG quality 10 (thấy rõ các khối 8×8, và các mảng màu 16×16 do kênh màu bị giảm mẫu) và trị tuyệt đối của sai khác được nhân 5 lần để dễ nhìn.](figures/di-jpeg.png)

### WebP và mask nhãn

WebP có cả chế độ mất dữ liệu và không mất dữ liệu, thường cho file nhỏ hơn JPEG hoặc PNG ở cùng chất lượng và được dùng nhiều trên web.

Trong bài toán segmentation, **mask nhãn** là ảnh mà giá trị mỗi pixel là số hiệu của lớp, ví dụ 0 là nền, 1 và 2 là hai loại vật. Các số này không được phép thay đổi. JPEG làm sai lệch giá trị, nhất là ở ranh giới giữa các vùng, và sinh ra những số không ứng với lớp nào hoặc ứng với lớp khác. Trong [thử nghiệm](#kích-thước-file-và-sai-khác) với mask ba nhãn cỡ $64 \times 64$, JPEG đổi nhãn của 46 pixel, còn PNG không đổi pixel nào. Vì vậy mask phải lưu bằng định dạng không mất dữ liệu, thường là PNG.

## Hệ màu

Một **hệ màu** (color space) là cách dùng vài con số để biểu diễn một màu. Đổi hệ màu làm thay đổi ý nghĩa của từng kênh, và có việc làm trên hệ này dễ hơn trên hệ kia.

### RGB và ảnh xám

Trong RGB, mỗi màu là bộ ba $(R, G, B)$, mỗi thành phần từ 0 tới 255, là lượng ánh sáng đỏ, lục, lam được cộng lại. $(0, 0, 0)$ là đen, $(255, 255, 255)$ là trắng, $(255, 255, 0)$ là vàng. Các bộ $R = G = B$ là các mức xám.

Nhiều thuật toán chỉ cần độ sáng. Công thức ITU-R BT.601, cũng là công thức OpenCV dùng khi đổi sang ảnh xám, là

$$
Y = 0{,}299\,R + 0{,}587\,G + 0{,}114\,B.
$$

Trọng số khác nhau vì mắt người nhạy với màu lục nhất và kém nhạy với màu lam nhất. Tổng ba trọng số bằng $1$ nên một màu xám giữ nguyên giá trị.

**Ví dụ.** Màu cam $(200, 100, 50)$ có $Y = 59{,}8 + 58{,}7 + 5{,}7 = 124{,}2$, làm tròn thành 124.

### HSV

Giả sử cần tìm mọi pixel màu cam trong ảnh. Trong RGB, cam ngoài nắng là $(200, 100, 50)$, cũng vật đó trong bóng râm có thể là $(100, 50, 25)$: cả ba số đều đổi. Ta muốn một hệ tách riêng loại màu ra khỏi độ sáng. **HSV** gồm sắc màu $H$ (hue, góc trên vòng màu, $[0, 360)$ độ), độ bão hòa $S$ (saturation, $[0, 1]$, bằng $0$ là xám) và độ sáng $V$ (value, $[0, 1]$).

**RGB sang HSV.** Chuẩn hóa $R, G, B$ về $[0, 1]$, đặt $V = \max(R, G, B)$, $m = \min(R, G, B)$ và $C = V - m$ (chroma). Khi đó

$$
S = C / V \text{ nếu } V > 0, \qquad S = 0 \text{ nếu } V = 0.
$$

Sắc màu phụ thuộc vào kênh lớn nhất, với $C > 0$:

| Kênh lớn nhất | $H$ (độ) |
|---|---|
| $R$ | $60 \cdot \big(((G - B)/C) \bmod 6\big)$ |
| $G$ | $60 \cdot \big((B - R)/C + 2\big)$ |
| $B$ | $60 \cdot \big((R - G)/C + 4\big)$ |

Khi $C = 0$ màu là xám, $H$ không xác định và được quy ước bằng $0$.

**HSV sang RGB.** Tính $C = V S$, $H' = H / 60$, $X = C\,\big(1 - \lvert (H' \bmod 2) - 1 \rvert\big)$ và $m = V - C$. Chọn bộ $(R_1, G_1, B_1)$ theo $H'$ rồi cộng $m$ vào cả ba: $(R, G, B) = (R_1 + m,\ G_1 + m,\ B_1 + m)$.

| $H'$ | $[0, 1)$ | $[1, 2)$ | $[2, 3)$ | $[3, 4)$ | $[4, 5)$ | $[5, 6)$ |
|---|---|---|---|---|---|---|
| $(R_1, G_1, B_1)$ | $(C, X, 0)$ | $(X, C, 0)$ | $(0, C, X)$ | $(0, X, C)$ | $(X, 0, C)$ | $(C, 0, X)$ |

**Ví dụ.** Với màu cam $(200, 100, 50)$, ta tính trên thang 0 tới 255 cho gọn vì $S$ và $H$ chỉ phụ thuộc vào tỉ số. $V = 200$, $m = 50$, $C = 150$, $S = 150/200 = 0{,}75$. Kênh lớn nhất là $R$ nên $H = 60 \cdot (100 - 50)/150 = 20$ độ. Đổi ngược lại: $H' = 1/3$, $X = 150 \cdot (1 - \lvert 1/3 - 1 \rvert) = 50$, $(R_1, G_1, B_1) = (150, 50, 0)$, cộng $m = 50$ được $(200, 100, 50)$.

Màu trong bóng râm $(100, 50, 25)$ có $V = 100$, $C = 75$, $S = 0{,}75$, $H = 20$ độ. Chỉ $V$ thay đổi. Vì vậy khi tách theo màu, ta đặt khoảng cho $H$ và $S$ và để khoảng của $V$ rộng. Điều này đúng khi ánh sáng chỉ mạnh yếu khác nhau. Nếu ánh sáng đổi màu (đèn vàng, trời xanh) thì $H$ cũng lệch.

Với ảnh `uint8`, OpenCV lưu $H$ bằng một nửa số độ để vừa trong một byte, nên $H$ nằm trong 0 tới 179, còn $S$ và $V$ nằm trong 0 tới 255. Màu cam ở trên là $(10, 191, 200)$. Vì $H$ là góc, màu đỏ nằm ở cả hai đầu dải, gần 0 và gần 179, và muốn tách màu đỏ phải gộp hai khoảng.

## Quan hệ không gian giữa các pixel

Cho tới đây mỗi pixel được xét riêng. Nhiều phép xử lý (làm trơn, tìm cạnh, gom vùng) cần biết pixel nào đứng cạnh pixel nào và cách nhau bao xa.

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

**Mặt cầu đơn vị** là tập các điểm cách gốc đúng 1. Với $L_1$ nó là hình thoi, với $L_2$ là hình tròn, với $L_\infty$ là hình vuông. Khi $r < 1$ hình bị lõm vào và $d_r$ không còn là khoảng cách theo nghĩa toán học vì vi phạm bất đẳng thức tam giác. Chẳng hạn với $r = 0{,}5$, ba điểm $(0, 0)$, $(1, 0)$, $(1, 1)$ cho $d_r$ giữa điểm đầu và điểm cuối bằng $(1 + 1)^2 = 4$, lớn hơn tổng hai chặng là $1 + 1 = 2$.

![Hình 3: trái, lân cận 4 (xanh) và lân cận chéo (cam) của pixel p. Phải, mặt cầu đơn vị của khoảng cách Minkowski với r bằng 0,5, 1, 2 và vô cùng.](figures/di-neighbors.png)

## Các đặc trưng cơ bản

Hai ảnh chụp cùng một cảnh hầu như không trùng nhau từng pixel, chỉ cần lệch vài pixel là hiệu của chúng đã lớn. Để so sánh hay phân loại ảnh, ta rút từ ảnh một vector ngắn hơn, ít thay đổi trước những khác biệt không quan trọng, gọi là **đặc trưng** (feature). Ba nhóm cơ bản là màu, kết cấu và hình dạng.

### Đặc trưng màu

**Histogram màu** đếm tỉ lệ pixel rơi vào mỗi màu. Có $256^3$ màu RGB, quá nhiều để đếm, nên trước hết ta lượng tử hóa trong HSV: $H$ chia 12 khoảng (mỗi khoảng 30 độ), $S$ chia 3, $V$ chia 3, tổng cộng $12 \cdot 3 \cdot 3 = 108$ màu. Gọi $q_H \in [0..11]$, $q_S, q_V \in [0..2]$ là số thứ tự khoảng, màu lượng tử có chỉ số $i = 9 q_H + 3 q_S + q_V$. Histogram là vector 108 thành phần

$$
h(i) = \frac{N(i)}{n}, \qquad i = 0, \dots, 107,
$$

với $N(i)$ là số pixel có màu $i$ và $n = M \cdot N$ là tổng số pixel. Chia cho $n$ làm tổng các thành phần bằng $1$, nên ảnh khác kích thước vẫn so được với nhau.

**Ví dụ.** Màu cam có $H = 20$ độ, $S = 0{,}75$, $V = 200/255 = 0{,}78$ cho $q_H = 0$, $q_S = 2$, $q_V = 2$, nên $i = 8$.

Histogram màu không giữ vị trí: xáo trộn các pixel của ảnh thì $h$ không đổi.

### Đặc trưng kết cấu

**Kết cấu** (texture) mô tả cách mức xám thay đổi theo không gian, ví dụ vân gỗ, vải, cỏ. Một cách định lượng là ma trận đồng xuất hiện mức xám **GLCM**. Chọn một độ dời, chẳng hạn sang phải một pixel, rồi đặt $P(a, b)$ là tỉ lệ các cặp pixel có $f(x, y) = a$ và $f(x+1, y) = b$. Từ $P$ tính được độ tương phản

$$
\text{contrast} = \sum_{a, b} (a - b)^2\, P(a, b),
$$

bằng $0$ khi hai pixel trong mọi cặp giống nhau và lớn khi mức xám đổi mạnh giữa hai pixel kề nhau.

**Ví dụ.** Hai ảnh $4 \times 4$ có hai mức 0 và 1. Mỗi hàng của ảnh A là $0, 1, 0, 1$, mỗi hàng của ảnh B là $0, 0, 1, 1$. Cả hai có 8 pixel bằng 0 và 8 pixel bằng 1 nên histogram giống hệt nhau. Mỗi hàng có 3 cặp ngang. Ở A cả 3 cặp đều khác mức nên contrast $= 1$. Ở B chỉ 1 trong 3 cặp khác mức nên contrast $= 1/3$. Nếu đổi độ dời sang phương dọc thì cả hai đều có contrast $0$, vì vậy người ta thường tính GLCM theo nhiều hướng.

### Đặc trưng hình dạng

Hình dạng của vật thể hiện qua các **cạnh** (edge), là nơi mức xám thay đổi đột ngột. **Edge Direction Histogram** (EDH) thống kê hướng của các pixel cạnh. Tại mỗi pixel cạnh ta có một hướng $\alpha \in [0, 360)$ độ, là hướng mà mức xám tăng nhanh nhất (hướng của gradient). Cách tìm pixel cạnh và tính gradient được trình bày trong bài Phát hiện cạnh.

EDH gồm 73 thành phần. 72 thành phần đầu ứng với 72 khoảng hướng rộng 5 độ, khoảng $i$ là $5i \le \alpha < 5(i+1)$:

$$
\mathrm{EDH}(i) = \frac{m(i)}{n_E}, \qquad i = 0, \dots, 71,
$$

với $m(i)$ là số pixel cạnh có hướng trong khoảng $i$ và $n_E$ là tổng số pixel cạnh. Thành phần cuối ghi tỉ lệ pixel không nằm trên cạnh:

$$
\mathrm{EDH}(72) = \frac{n - n_E}{n},
$$

trong đó $n$ là số pixel của ảnh.

**Ví dụ.** Một hình vuông sáng trên nền tối có bốn cạnh thẳng. Gradient hướng vào trong hình, ứng với $\alpha$ bằng 0, 90, 180 và 270 độ (vì trục $y$ hướng xuống nên 90 độ là chỉ xuống). EDH có bốn giá trị lớn tại $i = 0, 18, 36, 54$, mỗi giá trị khoảng $0{,}25$. Với một hình tròn có biên mờ (đã làm trơn), các hướng trải ra khắp 72 khoảng. Nếu hình tròn chỉ có hai mức đen trắng thì Sobel $3 \times 3$ chỉ cho ra ít hướng khác nhau, nên nhiều khoảng bị trống.

![Hình 4: hàng trên là ảnh astronaut, ảnh sau khi lượng tử hóa còn 108 màu và histogram 108 thành phần. Hàng dưới là ảnh coffee, các pixel cạnh và 72 thành phần hướng của EDH.](figures/di-features.png)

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
- `gray // 64`: chia lấy phần nguyên, chính là $\lfloor f / \Delta \rfloor$ với $\Delta = 64$.
- `np.unique`: các giá trị khác nhau có trong mảng, xếp tăng dần.

### HWC, CHW, BGR

```python
chw = np.transpose(rgb, (2, 0, 1))
bgr = rgb[:, :, ::-1]
print(chw.shape, bgr.shape)
print(chw[0, 10, 20] == rgb[10, 20, 0], bgr[10, 20, 2] == rgb[10, 20, 0])
print(np.shares_memory(rgb, chw), np.shares_memory(rgb, bgr))
print(np.array([200], np.uint8) + np.array([100], np.uint8))
```

Kết quả:

```text
(3, 512, 512) (512, 512, 3)
True True
True True
[44]
```

- `np.transpose(rgb, (2, 0, 1))`: trục mới thứ nhất là trục kênh cũ, sau đó tới hàng và cột.
- `::-1`: đảo thứ tự trục kênh, RGB thành BGR.
- `np.shares_memory`: cả hai phép trên chỉ tạo view, sửa view là sửa luôn ảnh gốc. Dùng `.copy()` khi cần bản riêng.

### Kích thước file và sai khác

```python
def encode(img_bgr, ext, params=()):
    ok, buf = cv2.imencode(ext, img_bgr, list(params))
    assert ok
    return len(buf), cv2.imdecode(buf, cv2.IMREAD_UNCHANGED)

cases = [("BMP", ".bmp", ()), ("PNG", ".png", ())]
cases += [(f"JPEG {q}", ".jpg", (cv2.IMWRITE_JPEG_QUALITY, q)) for q in (95, 75, 10)]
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
```

- `cv2.imencode`: nén ảnh thành mảng byte trong bộ nhớ, `len(buf)` là kích thước file. OpenCV coi input là BGR.
- `cv2.imdecode(..., cv2.IMREAD_UNCHANGED)`: giải nén, giữ nguyên số kênh.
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

### GLCM

```python
A = np.tile(np.array([0, 1, 0, 1], np.uint8), (4, 1))
B = np.tile(np.array([0, 0, 1, 1], np.uint8), (4, 1))

def glcm_contrast(img, levels=2):
    left, right = img[:, :-1].ravel(), img[:, 1:].ravel()
    P = np.bincount(left.astype(int) * levels + right, minlength=levels**2).reshape(levels, levels) / left.size
    a, b = np.indices(P.shape)
    return ((a - b) ** 2 * P).sum()

for name, img in [("A", A), ("B", B)]:
    G = graycomatrix(img, distances=[1], angles=[0], levels=2, normed=True)
    print(name, round(float(glcm_contrast(img)), 4), round(float(graycoprops(G, "contrast")[0, 0]), 4))
```

Kết quả:

```text
A 1.0 1.0
B 0.3333 0.3333
```

- `img[:, :-1]`, `img[:, 1:]`: pixel bên trái và bên phải của mọi cặp ngang.
- `graycomatrix`: hàm tính GLCM của scikit-image, `angles=[0]` là phương ngang.
- `np.tile(hàng, (4, 1))`: xếp một hàng thành 4 hàng. `np.indices(P.shape)`: chỉ số hàng `a` và cột `b` của từng ô trong `P`.

### Edge Direction Histogram

```python
def edh(gray):
    edges = cv2.Canny(gray, 100, 200) > 0
    gx = cv2.Sobel(gray, cv2.CV_64F, 1, 0)
    gy = cv2.Sobel(gray, cv2.CV_64F, 0, 1)
    alpha = np.degrees(np.arctan2(gy[edges], gx[edges])) % 360
    bins = (alpha // 5).astype(int)
    m = np.bincount(bins, minlength=72)
    return np.append(m / edges.sum(), 1 - edges.mean())

square = np.zeros((200, 200), np.uint8)
square[50:150, 50:150] = 255
e = edh(square)
top = np.sort(np.argsort(e[:72])[-4:])
print(e.shape, "bốn khoảng lớn nhất:", top, e[top].round(3), "| không phải cạnh:", e[72].round(3))
```

Kết quả:

```text
(73,) bốn khoảng lớn nhất: [ 0 18 36 54] [0.247 0.247 0.247 0.247] | không phải cạnh: 0.99
```

- `cv2.Canny(gray, 100, 200)`: ảnh cạnh, hai số là hai ngưỡng.
- `cv2.Sobel(..., 1, 0)`, `(..., 0, 1)`: đạo hàm theo $x$ và theo $y$.
- `np.arctan2(gy, gx)`: góc của vector $(g_x, g_y)$, đủ bốn góc phần tư. `% 360` đưa góc âm về $[0, 360)$.
- `np.append(..., 1 - edges.mean())`: thêm thành phần thứ 73 là tỉ lệ pixel không phải cạnh.

Bốn khoảng này chiếm khoảng 98,8% số pixel cạnh. Số còn lại nằm ở các góc hình vuông, nơi hướng gradient chéo.

## Dễ nhầm

- `img.shape` là `(cao, rộng, kênh)`, còn nhiều hàm OpenCV như `cv2.resize` nhận kích thước theo `(rộng, cao)`.
- `cv2.imread` trả về BGR. Hiển thị thẳng bằng matplotlib thì đỏ và lam đổi chỗ.
- Cộng trừ trực tiếp trên `uint8` bị quay vòng, không có cảnh báo khi tính trên mảng.
- Ngưỡng $H$ lấy từ công cụ dùng thang 0 tới 360 phải chia đôi trước khi dùng với OpenCV.
- Lưu mask bằng JPEG, hoặc resize mask bằng nội suy tuyến tính, đều làm sai nhãn.

## Bài tiếp theo

Ảnh chụp thường quá tối, quá sáng hoặc chỉ dùng một dải hẹp mức xám. Biến đổi mức xám và cân bằng histogram trình bày cách sửa bằng các hàm áp lên từng pixel.

## Tham khảo

- Lý Quốc Ngọc, bài giảng *Digital Image & Video Processing*, chương 2.
- R. C. Gonzalez, R. E. Woods, *Digital Image Processing*, chương 2.
- G. K. Wallace, *The JPEG Still Picture Compression Standard*, 1992.
- ITU-R Recommendation BT.601.
- Tài liệu OpenCV: *Color conversions*, `cv2.imencode`.
- Code vẽ hình: `figures/di_figures.py`.
