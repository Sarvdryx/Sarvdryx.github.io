---
title: 'Phát hiện cạnh: gradient, Laplace và Canny'
date: '2026-12-28'
summary: Cạnh là gì, đạo hàm và gradient trên ảnh, các toán tử Sobel, Prewitt, Roberts, Frei-Chen, Laplace, Laplace của Gaussian và thuật toán Canny từng bước.
lessons:
- sobel
tags:
- xử lý ảnh
- phát hiện cạnh
- sobel
- canny
lang: vi
---

> **Bài này trả lời:** làm sao tìm ra những vị trí mức xám đổi nhanh trên ảnh và thu chúng thành đường cạnh mảnh, liền?
>
> **Nên đọc trước:** [Lọc không gian và làm trơn ảnh](/blog/image-smoothing/).

## Cạnh trên ảnh

**Cạnh** (edge) là nơi mức xám thay đổi nhanh trên một khoảng cách ngắn. Đường bao của vật, ranh giới giữa hai vật liệu và mép bóng đổ đều tạo ra cạnh.

**Phát hiện cạnh** đánh dấu những pixel nằm trên cạnh. Kết quả cho biết hình dạng của vật bằng một lượng dữ liệu nhỏ hơn ảnh gốc nhiều, và được dùng làm đầu vào cho các bước nhận dạng, đo đạc, làm khớp ảnh.

[Bài trước](/blog/image-smoothing/) dùng kernel để làm giảm sự khác nhau giữa các pixel lân cận. Bài này cũng dùng kernel, nhưng để đo sự khác nhau đó. Công cụ đo là đạo hàm.

## Đạo hàm trên ảnh

Đạo hàm cho biết một hàm thay đổi nhanh hay chậm. Ảnh chỉ có giá trị tại các pixel nên đạo hàm được thay bằng hiệu giữa các pixel, gọi là **sai phân**.

**Sai phân bậc một** đo mức thay đổi quanh một pixel. Dạng thường dùng là sai phân trung tâm, lấy pixel bên phải trừ pixel bên trái:

$$
f_x(x) \approx f(x + 1) - f(x - 1).
$$

**Sai phân bậc hai** đo xem mức thay đổi đang tăng hay giảm. Nó là hiệu của hai sai phân liền nhau:

$$
f_{xx}(x) \approx \big[f(x+1) - f(x)\big] - \big[f(x) - f(x-1)\big] = f(x+1) - 2f(x) + f(x-1).
$$

**Ví dụ.** Một hàng pixel đi từ vùng tối sang vùng sáng:

| $f$ | 0 | 0 | 0 | 50 | 100 | 100 | 100 |
|---|---|---|---|---|---|---|---|
| Bậc một | 0 | 0 | 50 | **100** | 50 | 0 | 0 |
| Bậc hai | 0 | 0 | 50 | **0** | -50 | 0 | 0 |

Pixel có giá trị 50 nằm giữa cạnh. Tại đó sai phân bậc một lớn nhất, còn sai phân bậc hai đi qua $0$ khi đổi từ dương sang âm. Từ đây có hai cách tìm cạnh:

- Tìm nơi đạo hàm bậc một lớn: các toán tử gradient và Canny.
- Tìm nơi đạo hàm bậc hai đổi dấu: toán tử Laplace và Laplace của Gaussian.

![Hình 1: mức xám dọc một hàng pixel qua cạnh, sai phân bậc một và bậc hai của nó, khi không có nhiễu (trái) và khi có nhiễu (phải).](figures/edge-profiles.png)

Hình 1 cho thấy nhiễu làm sai phân dao động mạnh, bậc hai nặng hơn bậc một. Vì vậy mọi phương pháp dưới đây đều phải kết hợp với làm trơn ở mức nào đó.

## Gradient của ảnh

**Gradient** của ảnh tại một pixel là vector gồm hai đạo hàm, một theo chiều ngang và một theo chiều dọc:

$$
\nabla f = \begin{bmatrix} f_x \\ f_y \end{bmatrix}.
$$

Theo tính chất của [gradient](/blog/gradient/), vector này chỉ về hướng mức xám tăng nhanh nhất. Từ nó ta tính được độ lớn $e$ và hướng $\psi$:

$$
e = \sqrt{f_x^2 + f_y^2}, \qquad \psi = \mathrm{atan2}(f_y,\ f_x).
$$

- $e$ cho biết cạnh mạnh hay yếu. Pixel có $e$ lớn hơn một ngưỡng được coi là pixel cạnh.
- $\psi$ là góc của vector gradient, vuông góc với đường cạnh. Hàm $\mathrm{atan2}$ là $\arctan(f_y/f_x)$ có xét dấu của cả hai thành phần nên trả về đủ mọi góc từ $-180°$ tới $180°$.

![Hình 2: trái, vector gradient trên biên của một hình tròn sáng, luôn vuông góc với biên và chỉ về phía sáng. Phải, độ lớn của gradient.](figures/edge-vectors.png)

## Toán tử Sobel

**Toán tử Sobel** là hai kernel $3 \times 3$ dùng để tính $f_x$ và $f_y$:

$$
W_x = \begin{bmatrix} -1 & 0 & 1 \\ -2 & 0 & 2 \\ -1 & 0 & 1 \end{bmatrix}, \qquad W_y = \begin{bmatrix} -1 & -2 & -1 \\ 0 & 0 & 0 \\ 1 & 2 & 1 \end{bmatrix}.
$$

$W_x$ lấy cột phải trừ cột trái, $W_y$ lấy hàng dưới trừ hàng trên. So với sai phân chỉ dùng một hàng pixel, Sobel lấy tổng trên ba hàng với trọng số $1, 2, 1$. Phần tổng này có tác dụng làm trơn nên giảm bớt ảnh hưởng của nhiễu:

$$
W_x = \begin{bmatrix} 1 \\ 2 \\ 1 \end{bmatrix}\begin{bmatrix} -1 & 0 & 1 \end{bmatrix}.
$$

Đây là toán tử được dùng nhiều nhất để tính gradient của ảnh.

### Thuật toán tìm cạnh bằng Sobel

1. Lọc ảnh bằng $W_x$ để được $f_x$, bằng $W_y$ để được $f_y$. Phép lọc ở đây là [tương quan](/blog/image-smoothing/#tương-quan-và-tích-chập).
2. Tính độ lớn $e = \sqrt{f_x^2 + f_y^2}$ tại mỗi pixel.
3. Đánh dấu là cạnh những pixel có $e$ lớn hơn ngưỡng.

**Ví dụ.** Cửa sổ quanh một pixel:

$$
\begin{bmatrix} 20 & 20 & 80 \\ 20 & 60 & 100 \\ 40 & 90 & 100 \end{bmatrix}
$$

$$
f_x = (80 + 2 \cdot 100 + 100) - (20 + 2 \cdot 20 + 40) = 280,
$$

$$
f_y = (40 + 2 \cdot 90 + 100) - (20 + 2 \cdot 20 + 80) = 180.
$$

Độ lớn là $e = \sqrt{280^2 + 180^2} \approx 332{,}9$ và hướng là $\psi = \mathrm{atan2}(180, 280) \approx 32{,}7°$. Vì trục $y$ hướng xuống, gradient chỉ sang phải và chếch xuống, đúng về phía các giá trị lớn.

![Hình 3: ảnh gốc, trị tuyệt đối của hai thành phần gradient, độ lớn và hướng. Thành phần f_x làm nổi cạnh đứng, f_y làm nổi cạnh ngang. Màu ở hình cuối là góc ψ.](figures/edge-gradient.png)

### Các toán tử gradient khác

| Toán tử | Kernel theo $x$ | Khác với Sobel |
|---|---|---|
| Prewitt | $\begin{bmatrix} -1 & 0 & 1 \\ -1 & 0 & 1 \\ -1 & 0 & 1 \end{bmatrix}$ | ba hàng có trọng số bằng nhau |
| Frei-Chen | $\begin{bmatrix} -1 & 0 & 1 \\ -\sqrt2 & 0 & \sqrt2 \\ -1 & 0 & 1 \end{bmatrix}$ | cạnh đứng và cạnh chéo cho độ lớn bằng nhau |
| Roberts | $\begin{bmatrix} 1 & 0 \\ 0 & -1 \end{bmatrix}$ và $\begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}$ | chỉ dùng 4 pixel, tính theo hai đường chéo |

Prewitt và Frei-Chen có $W_y$ là chuyển vị của $W_x$ giống Sobel. Khi hai cạnh có cùng độ cao nhưng một cạnh đứng và một cạnh nghiêng $45°$, tỉ số độ lớn đo được giữa cạnh chéo và cạnh đứng là $0{,}94$ với Prewitt, $1{,}06$ với Sobel và $1$ với Frei-Chen.

Roberts tính nhanh và định vị cạnh tốt, nhưng không có phần làm trơn nên nhạy với nhiễu nhất trong bốn toán tử.

## Toán tử Laplace

**Toán tử Laplace** là tổng của hai đạo hàm bậc hai, theo chiều ngang và chiều dọc:

$$
\nabla^2 f = f_{xx} + f_{yy} \approx f(x+1, y) + f(x-1, y) + f(x, y+1) + f(x, y-1) - 4f(x, y).
$$

Viết thành kernel:

$$
L = \begin{bmatrix} 0 & 1 & 0 \\ 1 & -4 & 1 \\ 0 & 1 & 0 \end{bmatrix}.
$$

Cạnh nằm ở **zero crossing**, là nơi kết quả đổi dấu giữa hai pixel kề nhau. Ở vùng phẳng kết quả bằng $0$ nhưng không đổi dấu nên không bị tính là cạnh.

**Ví dụ.** Cạnh nhảy thẳng từ 0 lên 100 cho hai giá trị trái dấu nằm cạnh nhau, và cạnh nằm giữa hai pixel đó:

| $f$ | 0 | 0 | 0 | 100 | 100 | 100 |
|---|---|---|---|---|---|---|
| Laplace | 0 | 0 | **100** | **-100** | 0 | 0 |

So với gradient, Laplace chỉ cần một kernel và cho đường cạnh mảnh 1 pixel. Đổi lại, nó không cho biết hướng cạnh và rất nhạy với nhiễu. Nhiễu có độ lệch chuẩn $\sigma_n$ sau khi qua một kernel $h$ có độ lệch chuẩn $\sigma_n\sqrt{\sum h^2}$, với $L$ là $\sqrt{4 \cdot 1 + 16}\,\sigma_n \approx 4{,}5\,\sigma_n$. Do đó Laplace ít khi được dùng một mình.

![Hình 4: kết quả của Roberts, Sobel và trị tuyệt đối của Laplace trên ảnh sạch (hàng trên) và ảnh có nhiễu (hàng dưới).](figures/edge-compare.png)

## Laplace của Gaussian

**Laplace của Gaussian** (LoG) làm trơn ảnh bằng Gaussian rồi mới lấy Laplace. Nó khắc phục độ nhạy với nhiễu của Laplace và cho phép chọn cỡ của cạnh cần tìm.

Hai phép lọc liên tiếp ghép được thành một, vì $\nabla^2(G * f) = (\nabla^2 G) * f$ với $G$ là hàm Gaussian. Kernel ghép là

$$
\nabla^2 G(x, y) = \frac{1}{\pi\sigma^4}\left(\frac{x^2 + y^2}{2\sigma^2} - 1\right)e^{-\frac{x^2 + y^2}{2\sigma^2}},
$$

với $(x, y)$ là tọa độ tính từ tâm kernel. Kernel âm ở tâm và dương ở vành ngoài.

$\sigma$ quyết định cỡ của cạnh tìm được: $\sigma$ nhỏ giữ cả chi tiết mịn, $\sigma$ lớn chỉ còn các đường bao lớn.

### Thuật toán LoG

1. Tạo kernel $\nabla^2 G$ với bán kính khoảng $4\sigma$, rồi trừ đi trung bình của nó để tổng bằng $0$.
2. Lọc ảnh bằng kernel này.
3. Đánh dấu những cặp pixel kề nhau trái dấu và có hiệu lớn hơn một ngưỡng.

Ngưỡng ở bước 3 cần thiết vì ở vùng gần phẳng, kết quả dao động nhẹ quanh $0$ và đổi dấu rất nhiều lần.

![Hình 5: mặt cắt của kernel LoG với σ = 2, và các zero crossing trên ảnh camera khi không đặt ngưỡng và khi có đặt ngưỡng.](figures/edge-log.png)

## Thuật toán Canny

**Thuật toán Canny** tìm cạnh bằng gradient, sau đó thêm hai bước để đường cạnh mảnh 1 pixel và liền. Đây là phương pháp phát hiện cạnh được dùng phổ biến nhất trong xử lý ảnh cổ điển.

Hai bước thêm vào sửa hai nhược điểm của việc chỉ đặt ngưỡng cho độ lớn gradient:

- Cạnh tìm được dày vài pixel, vì các pixel sát cạnh cũng có độ lớn cao.
- Ngưỡng cao làm đứt những đoạn cạnh mờ, ngưỡng thấp lại giữ cả nhiễu.

Thuật toán gồm bốn bước:

1. **Làm trơn** ảnh bằng bộ lọc Gaussian để giảm nhiễu.
2. **Tính gradient** bằng Sobel, được độ lớn $e$ và hướng $\psi$.
3. **Làm mảnh cạnh** (non-maximum suppression, NMS): chỉ giữ pixel có $e$ lớn nhất khi đi ngang qua cạnh.
4. **Ngưỡng trễ** (hysteresis thresholding): dùng hai ngưỡng để nối các đoạn mờ với đoạn rõ.

![Hình 6: các bước của Canny trên ảnh camera: ảnh làm trơn, độ lớn gradient, sau khi làm mảnh và sau ngưỡng trễ.](figures/edge-canny.png)

### Làm mảnh cạnh

Mỗi pixel được so với hai pixel nằm hai bên nó **theo hướng gradient**, tức là đi ngang qua cạnh. Nếu $e$ của nó nhỏ hơn một trong hai pixel đó thì bị đặt về $0$. Hướng gradient được làm tròn về bốn hướng:

| $\psi$ (bỏ qua chiều) | Hai pixel đem so |
|---|---|
| $0°$ | trái và phải |
| $45°$ | trên trái và dưới phải |
| $90°$ | trên và dưới |
| $135°$ | trên phải và dưới trái |

**Ví dụ.** Đi ngang qua một cạnh, độ lớn lần lượt là $20, 55, 90, 60, 15$. Chỉ pixel có $e = 90$ lớn hơn cả hai bên nên được giữ, kết quả là $0, 0, 90, 0, 0$.

### Ngưỡng trễ

Chọn hai ngưỡng $t_0 < t_1$, thường $t_1$ gấp 2 đến 3 lần $t_0$:

- $e > t_1$: pixel cạnh mạnh, được giữ.
- $e \le t_0$: bị bỏ.
- Nằm giữa: pixel cạnh yếu, chỉ được giữ nếu nối tới một pixel mạnh qua các pixel yếu kề nhau.

**Ví dụ.** Với $t_0 = 50$, $t_1 = 150$ và các pixel liên tiếp dọc theo một đường cạnh:

| $e$ | 160 | 90 | 70 | 40 | 90 | 60 |
|---|---|---|---|---|---|---|
| Loại | mạnh | yếu | yếu | bỏ | yếu | yếu |
| Kết quả | giữ | giữ | giữ | bỏ | bỏ | bỏ |

Hai pixel yếu 90 và 70 ở bên trái nối liền với pixel mạnh nên được giữ. Hai pixel yếu ở bên phải bị pixel 40 ngăn cách nên bị bỏ, dù có một pixel cùng độ lớn 90.

## Chọn phương pháp

| Phương pháp | Kết quả | Dùng khi |
|---|---|---|
| Sobel | độ lớn và hướng tại mọi pixel | cần gradient cho bước sau, như tính đặc trưng |
| Laplace | zero crossing, không có hướng | ảnh rất ít nhiễu, hoặc dùng để làm sắc ảnh |
| LoG | zero crossing theo cỡ $\sigma$ | cần chọn cỡ của chi tiết |
| Canny | đường cạnh mảnh, liền | cần bản đồ cạnh để tìm đường bao, đường thẳng |

## Dễ nhầm

- Đưa kernel Sobel vào phép tích chập thay cho tương quan làm $f_x$, $f_y$ đổi dấu, nên hướng gradient quay $180°$.
- Tính Sobel trên `uint8` rồi để đầu ra `uint8` (`ddepth=-1`) sẽ mất toàn bộ cạnh có đạo hàm âm. Dùng `cv2.CV_64F` rồi mới lấy trị tuyệt đối.
- Trong `atan2`, $f_y$ đứng trước $f_x$.
- Hướng gradient vuông góc với đường cạnh. Bước làm mảnh so sánh theo hướng gradient; so dọc theo cạnh sẽ làm đứt các đường.
- `cv2.Canny` không làm trơn Gaussian bên trong. Ảnh nhiễu cần được lọc trước.
- Ngưỡng của Canny tính trên gradient Sobel chưa chia $4$, nên có thể lớn hơn $255$.

## Bài tiếp theo

[Phép biến đổi Karhunen-Loève trên ảnh](/blog/karhunen-loeve/): các phép xử lý tới đây đều làm việc trực tiếp trên pixel, bài sau biểu diễn ảnh trong một hệ cơ sở khác.

## Tham khảo

- Lý Quốc Ngọc, bài giảng *Digital Image & Video Processing*, chương 3 (Edge Detection).
- J. Canny, *A Computational Approach to Edge Detection*, IEEE TPAMI, 1986.
- D. Marr, E. Hildreth, *Theory of Edge Detection*, 1980.
- W. Frei, C. C. Chen, *Fast Boundary Detection: A Generalization and a New Algorithm*, 1977.
- R. Gonzalez, R. Woods, *Digital Image Processing*, chương 10.
- Tài liệu OpenCV, *Canny Edge Detection*.
