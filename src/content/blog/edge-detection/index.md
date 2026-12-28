---
title: 'Phát hiện cạnh: gradient, Laplace và Canny'
date: '2026-12-28'
summary: Đạo hàm rời rạc trên ảnh, các toán tử Roberts, Prewitt, Sobel, Frei-Chen, Laplace, Laplace của Gaussian và các bước của thuật toán Canny.
lessons:
- sobel
tags:
- xử lý ảnh
- phát hiện cạnh
- sobel
- canny
- opencv
lang: vi
---

> **Bài này trả lời:** làm sao tìm ra những vị trí mức xám đổi nhanh trên ảnh và thu chúng thành đường cạnh mảnh, liền?
>
> **Nên đọc trước:** Lọc không gian và làm trơn ảnh.

## Cạnh trên ảnh

**Cạnh** là nơi mức xám đổi nhanh trên một khoảng cách ngắn. Đường bao của vật, ranh giới giữa hai vùng vật liệu, mép bóng đổ đều cho ra cạnh. Ở bài trước, các bộ lọc làm trơn lấy trung bình để giảm sự khác nhau giữa các pixel lân cận. Ở đây ta làm việc ngược lại: đo sự khác nhau đó.

Cắt ngang một cạnh theo một hàng pixel, ta gặp vài dạng hay dùng làm mô hình. **Cạnh bậc thang** (step edge) nhảy từ mức $a$ sang mức $b$ ngay giữa hai pixel. **Cạnh dốc** (ramp edge) chuyển từ $a$ sang $b$ qua một hay vài pixel trung gian, đây là dạng thường gặp trên ảnh thật vì ống kính và cảm biến làm nhòe. Ngoài ra còn đường mảnh (line) và đỉnh (roof), mức xám tăng rồi giảm. Gọi $h = b - a$ là độ cao của bậc.

## Đạo hàm rời rạc

Đạo hàm đo tốc độ thay đổi, nhưng ảnh chỉ có giá trị tại các điểm nguyên nên ta thay đạo hàm bằng hiệu giữa các pixel. Xét theo chiều ngang, bỏ qua $y$. **Sai phân lùi** lấy pixel hiện tại trừ pixel bên trái:

$$
f_x(x) \approx f(x) - f(x - 1).
$$

**Sai phân trung tâm** lấy pixel bên phải trừ pixel bên trái, bỏ qua pixel ở giữa:

$$
f_x(x) \approx f(x + 1) - f(x - 1).
$$

Hai pixel này cách nhau $2$ đơn vị, nên muốn ra đúng độ dốc trên mỗi pixel thì chia cho $2$. Khi chỉ cần so lớn nhỏ, người ta thường bỏ hệ số này, và bài cũng bỏ trong các ví dụ.

**Ví dụ.** Cạnh bậc thang và cạnh dốc có một pixel trung gian $c = (a + b)/2$:

| Hàng pixel | $a$ | $a$ | $a$ | $a$ | $c$ hoặc $b$ | $b$ | $b$ | $b$ |
|---|---|---|---|---|---|---|---|---|
| Bậc thang, sai phân lùi | $0$ | $0$ | $0$ | $0$ | $h$ | $0$ | $0$ | $0$ |
| Bậc thang, sai phân trung tâm | $0$ | $0$ | $0$ | $h$ | $h$ | $0$ | $0$ | $0$ |
| Dốc, sai phân lùi | $0$ | $0$ | $0$ | $0$ | $h/2$ | $h/2$ | $0$ | $0$ |
| Dốc, sai phân trung tâm | $0$ | $0$ | $0$ | $h/2$ | $h$ | $h/2$ | $0$ | $0$ |

Ở hàng bậc thang, cột thứ năm mang giá trị $b$; ở hàng dốc, cột đó mang $c$. Với cạnh dốc, sai phân trung tâm đạt đỉnh đúng tại pixel giữa cạnh, còn sai phân lùi cho hai giá trị bằng nhau, lệch nửa pixel. Với cạnh bậc thang thì ngược lại: ranh giới nằm giữa hai pixel, sai phân trung tâm cho đáp ứng rộng $2$ pixel.

![Hình 1: mức xám dọc một hàng pixel đi qua cạnh dốc, sai phân bậc một và bậc hai (hiệu của hai sai phân bậc một liền nhau, xem mục Toán tử Laplace) của nó, khi không nhiễu (trái) và khi có nhiễu (phải). Sai phân bậc một đạt đỉnh tại giữa cạnh, sai phân bậc hai đổi dấu tại đó, và cả hai bị nhiễu làm khó đọc.](figures/edge-profiles.png)

## Vector gradient

Trên ảnh hai chiều, mức xám có thể đổi theo cả $x$ và $y$. **Gradient** là vector gồm hai đạo hàm riêng:

$$
\nabla f = \begin{pmatrix} f_x \\ f_y \end{pmatrix}, \qquad f_x = \frac{\partial f}{\partial x}, \quad f_y = \frac{\partial f}{\partial y}.
$$

Gradient chỉ hướng mức xám tăng nhanh nhất. Hai đại lượng suy ra từ nó là **độ lớn** $e$, cho biết cạnh mạnh cỡ nào, và **hướng** $\psi$:

$$
e(x, y) = \sqrt{f_x^2 + f_y^2}, \qquad \psi(x, y) = \mathrm{atan2}(f_y,\ f_x).
$$

$\mathrm{atan2}(f_y, f_x)$ là góc của vector $(f_x, f_y)$, xét cả dấu của hai thành phần nên trả về đủ vòng $(-180^\circ, 180^\circ]$. Công thức $\arctan(f_y / f_x)$ chỉ cho $(-90^\circ, 90^\circ)$, không phân biệt được hai vector ngược nhau và lỗi khi $f_x = 0$. Vì trục $y$ của ảnh hướng xuống, góc dương quay theo chiều kim đồng hồ trên màn hình. Đường cạnh **vuông góc** với gradient.

Để tính nhanh, $e$ đôi khi được xấp xỉ bằng $|f_x| + |f_y|$. Xấp xỉ này lớn hơn giá trị đúng tới $\sqrt2$ lần khi cạnh nghiêng $45^\circ$.

## Các toán tử gradient

Mỗi toán tử gradient là một cặp kernel, một cho mỗi thành phần. Sai phân hai pixel ở trên chỉ dùng một hàng nên rất nhạy với nhiễu; các toán tử sau dùng thêm pixel xung quanh.

### Roberts

**Toán tử Roberts** lấy sai phân theo hai đường chéo trong ô $2 \times 2$:

$$
g_1 = f(x, y) - f(x + 1, y + 1), \qquad g_2 = f(x, y + 1) - f(x + 1, y).
$$

Độ lớn là $\sqrt{g_1^2 + g_2^2}$. Hai sai phân cùng có tâm tại giao điểm của bốn pixel nên định vị cạnh tốt, nhưng chỉ dùng $4$ pixel nên nhiễu đi gần như nguyên vẹn vào kết quả. Hai sai phân đo theo đường chéo nên không phải $f_x, f_y$. Với quy ước dấu trên, $-g_1 \approx f_x + f_y$ và $g_2 \approx f_y - f_x$, do đó $\psi = \mathrm{atan2}(g_2, -g_1) + 45^\circ$.

### Prewitt, Sobel và Frei-Chen

Ba toán tử này dùng cửa sổ $3 \times 3$. Đặt tên tám lân cận theo chiều kim đồng hồ từ góc trên trái:

$$
\begin{pmatrix} A_0 & A_1 & A_2 \\ A_7 & f(x, y) & A_3 \\ A_6 & A_5 & A_4 \end{pmatrix}
$$

Cả ba có chung một công thức với tham số $k > 0$ là trọng số của hàng (hoặc cột) giữa:

$$
f_x \approx \frac{1}{k + 2}\Big[(A_2 + kA_3 + A_4) - (A_0 + kA_7 + A_6)\Big],
$$

$$
f_y \approx \frac{1}{k + 2}\Big[(A_6 + kA_5 + A_4) - (A_0 + kA_1 + A_2)\Big].
$$

$f_x$ là cột phải trừ cột trái, $f_y$ là hàng dưới trừ hàng trên (chiều $y$ tăng). **Prewitt** dùng $k = 1$, **Sobel** dùng $k = 2$, **Frei-Chen** dùng $k = \sqrt2$. Hệ số $\frac{1}{k+2}$ biến mỗi tổng thành trung bình có trọng số, nên trên cạnh dốc đứng ở ví dụ trên, giá trị tại cột $c$ đúng bằng $h$.

Kernel tương ứng (dùng với tương quan) tách được thành hai kernel một chiều:

$$
W_x = \frac{1}{k+2}\begin{pmatrix} -1 & 0 & 1 \\ -k & 0 & k \\ -1 & 0 & 1 \end{pmatrix} = \frac{1}{k+2}\begin{pmatrix} 1 \\ k \\ 1 \end{pmatrix}\begin{pmatrix} -1 & 0 & 1 \end{pmatrix}, \qquad W_y = W_x^\top.
$$

Vậy $W_x$ làm trơn theo chiều dọc rồi lấy sai phân trung tâm theo chiều ngang. Phần làm trơn giảm nhiễu mà không làm nhòe cạnh đứng, vì nó chạy dọc theo cạnh.

Các kernel này phản đối xứng nên tích chập và tương quan cho kết quả trái dấu nhau. Nếu viết $g = f * h$ thì kernel phải là bản lật, $\begin{pmatrix} 1 & 0 & -1 \end{pmatrix}$ theo chiều ngang. Đưa kernel dành cho tương quan vào tích chập sẽ làm $f_x, f_y$ đổi dấu: độ lớn giữ nguyên nhưng hướng quay $180^\circ$. `cv2.Sobel` tính theo quy ước ở trên và không chia cho $k + 2 = 4$.

### Đáp ứng trên cạnh chéo

Xét cạnh dốc nghiêng $45^\circ$, cửa sổ đặt tại một pixel $c = (a+b)/2$:

$$
\begin{pmatrix} c & b & b \\ a & c & b \\ a & a & c \end{pmatrix}
$$

Cột phải cho $b + kb + c$, cột trái cho $c + ka + a$, hiệu là $(1 + k)h$. Hàng dưới trừ hàng trên cho $-(1 + k)h$. Do đó

$$
e = \frac{\sqrt2\,(1 + k)}{k + 2}\,h.
$$

| Toán tử | $k$ | Cạnh đứng | Cạnh chéo $45^\circ$ |
|---|---|---|---|
| Prewitt | $1$ | $h$ | $0{,}94\,h$ |
| Sobel | $2$ | $h$ | $1{,}06\,h$ |
| Frei-Chen | $\sqrt2$ | $h$ | $h$ |

Với $k = \sqrt2$, tử số là $\sqrt2 + 2$, đúng bằng mẫu số, nên hai hướng cho cùng độ lớn. Sobel dùng $k = 2$ để tính được hoàn toàn bằng số nguyên.

### Ví dụ tính tay Sobel

Cửa sổ quanh một pixel:

$$
\begin{pmatrix} 20 & 20 & 80 \\ 20 & 60 & 100 \\ 40 & 90 & 100 \end{pmatrix}
$$

Dùng dạng không chia $4$ như OpenCV:

$$
G_x = (80 + 2 \cdot 100 + 100) - (20 + 2 \cdot 20 + 40) = 380 - 100 = 280,
$$

$$
G_y = (40 + 2 \cdot 90 + 100) - (20 + 2 \cdot 20 + 80) = 320 - 140 = 180.
$$

Độ lớn $\sqrt{280^2 + 180^2} \approx 332{,}9$ (chia $4$ được $83{,}2$), hướng $\mathrm{atan2}(180, 280) \approx 32{,}7^\circ$. Gradient chỉ sang phải và chếch xuống, về phía vùng sáng; đường cạnh đi từ góc dưới trái lên góc trên phải.

![Hình 2: ảnh gốc, trị tuyệt đối của hai thành phần gradient Sobel, độ lớn và hướng. Thành phần f_x làm nổi các cạnh đứng, f_y làm nổi các cạnh ngang. Ảnh hướng chỉ tô màu những pixel có độ lớn đáng kể, thanh màu ghi góc ψ theo độ.](figures/edge-gradient.png)

## Toán tử Laplace

Đỉnh của đạo hàm bậc một đánh dấu giữa cạnh, và tại đỉnh đó đạo hàm bậc hai đi qua $0$. Sai phân bậc hai theo $x$ là hiệu của hai sai phân bậc một liền nhau:

$$
f_{xx} \approx \big[f(x+1) - f(x)\big] - \big[f(x) - f(x-1)\big] = f(x+1) - 2f(x) + f(x-1).
$$

**Toán tử Laplace** cộng đạo hàm bậc hai theo hai chiều, $\nabla^2 f = f_{xx} + f_{yy}$:

$$
\nabla^2 f \approx f(x+1, y) + f(x-1, y) + f(x, y+1) + f(x, y-1) - 4f(x, y).
$$

Viết thành kernel, cùng với một biến thể tính cả bốn đường chéo:

$$
L_4 = \begin{pmatrix} 0 & 1 & 0 \\ 1 & -4 & 1 \\ 0 & 1 & 0 \end{pmatrix}, \qquad L_8 = \begin{pmatrix} 1 & 1 & 1 \\ 1 & -8 & 1 \\ 1 & 1 & 1 \end{pmatrix}.
$$

**Ví dụ.** Trên cạnh dốc $a, a, a, c, b, b, b$, sai phân bậc hai cho $0, 0, h/2, 0, -h/2, 0, 0$. Giá trị đổi từ dương sang âm và bằng $0$ đúng tại pixel $c$. Chỗ đổi dấu gọi là **zero crossing**. Trên cạnh bậc thang $a, a, b, b$, hai giá trị $h$ và $-h$ nằm liền nhau, điểm đổi dấu nằm giữa hai pixel.

Laplace là một kernel đối xứng, cho một số vô hướng và không cho biết hướng cạnh. Nhược điểm lớn nhất là nhạy với nhiễu. Theo công thức $\mathrm{Var} = \sigma_n^2\sum h^2$ ở bài trước, nhiễu độc lập độ lệch chuẩn $\sigma_n$ đi qua $L_4$ có độ lệch chuẩn $\sqrt{16 + 4}\,\sigma_n \approx 4{,}47\,\sigma_n$, còn qua $W_x$ của Sobel (có chia $4$) chỉ còn $\sqrt{12/16}\,\sigma_n \approx 0{,}87\,\sigma_n$.

## Laplace của Gaussian

Vì Laplace khuếch đại nhiễu, ta làm trơn bằng Gaussian trước:

$$
G(x, y) = \frac{1}{2\pi\sigma^2}\,e^{-\frac{x^2 + y^2}{2\sigma^2}},
$$

trong đó $x, y$ là tọa độ tính từ tâm kernel. Đạo hàm và tích chập đều tuyến tính và đổi thứ tự được cho nhau:

$$
\nabla^2(G * f) = (\nabla^2 G) * f.
$$

Nên thay vì lọc hai lần, ta tính trước kernel $\nabla^2 G$, gọi là **Laplace của Gaussian** (LoG). Đạo hàm $G$ theo $x$:

$$
\frac{\partial G}{\partial x} = -\frac{x}{\sigma^2}\,G, \qquad \frac{\partial^2 G}{\partial x^2} = -\frac{1}{\sigma^2}\,G + \frac{x^2}{\sigma^4}\,G = \frac{x^2 - \sigma^2}{\sigma^4}\,G.
$$

Theo $y$ tương tự. Cộng lại:

$$
\nabla^2 G = \frac{x^2 + y^2 - 2\sigma^2}{\sigma^4}\,G = \frac{1}{\pi\sigma^4}\left(\frac{x^2 + y^2}{2\sigma^2} - 1\right)e^{-\frac{x^2 + y^2}{2\sigma^2}}.
$$

Kernel âm ở tâm, bằng $0$ trên đường tròn bán kính $\sqrt2\,\sigma$ và dương ở vành ngoài. Khi rời rạc hóa, lấy $r \approx 4\sigma$ rồi trừ đi trung bình của kernel để tổng đúng bằng $0$, nhờ đó vùng phẳng cho đáp ứng $0$. Cạnh là các zero crossing của ảnh sau lọc. Trong code ta tìm hai pixel kề nhau trái dấu. Cách này bỏ sót trường hợp giá trị đúng bằng $0$ nằm giữa hai pixel trái dấu, như cạnh dốc ở ví dụ trên, nhưng trên ảnh thật đã lọc bằng số thực thì hiếm gặp. Trên thực tế cần thêm điều kiện hiệu giữa chúng đủ lớn, nếu không vùng gần phẳng sẽ sinh ra rất nhiều zero crossing do dao động nhỏ.

$\sigma$ chọn thang của cạnh: $\sigma$ nhỏ giữ chi tiết mịn, $\sigma$ lớn chỉ còn đường bao lớn. Hiệu của hai Gaussian có $\sigma$ khác nhau (DoG) cho hình dạng gần giống LoG và hay được dùng để thay thế.

![Hình 3: bên trái là mặt cắt qua tâm của kernel LoG với σ = 2. Hai ảnh bên phải là zero crossing của LoG trên ảnh camera: không đặt ngưỡng và có đặt ngưỡng.](figures/edge-log.png)

## Thuật toán Canny

Độ lớn gradient cho cạnh dày vài pixel, và một ngưỡng duy nhất thì hoặc giữ nhiều nhiễu hoặc làm đứt cạnh. **Thuật toán Canny** (1986) được thiết kế theo ba tiêu chí: phát hiện đủ cạnh và ít báo nhầm, vị trí báo ra gần cạnh thật, mỗi cạnh chỉ báo một lần.

### Làm trơn và tính gradient

Làm trơn ảnh bằng Gaussian, rồi tính $f_x, f_y$ (thường bằng Sobel), độ lớn $e$ và hướng $\psi$ tại mỗi pixel.

### Non-maximum suppression

Cắt ngang một cạnh mờ, $e$ tăng dần đến đỉnh rồi giảm. **Non-maximum suppression** chỉ giữ pixel ở đỉnh. Hướng cần so sánh là hướng **gradient**, tức là đi ngang qua cạnh. Vì mỗi pixel chỉ có tám lân cận, $\psi$ được làm tròn về một trong bốn hướng (lấy theo modulo $180^\circ$):

| $\psi$ | Hai lân cận đem so |
|---|---|
| $0^\circ$ | trái và phải |
| $45^\circ$ | trên trái và dưới phải |
| $90^\circ$ | trên và dưới |
| $135^\circ$ | trên phải và dưới trái |

Nếu $e$ tại pixel đang xét nhỏ hơn một trong hai lân cận đó thì đặt về $0$. Việc đánh dấu dựa trên mảng $e$ ban đầu, nên thứ tự duyệt pixel không ảnh hưởng kết quả.

**Ví dụ.** Dọc theo hướng gradient đo được $e = 20, 55, 90, 60, 15$. Chỉ pixel có giá trị $90$ lớn hơn cả hai lân cận nên được giữ.

### Ngưỡng trễ

Sau bước trên, cạnh đã mảnh nhưng còn nhiều đoạn yếu do nhiễu. **Ngưỡng trễ** (hysteresis thresholding) dùng hai ngưỡng $t_0 < t_1$:

- pixel có $e > t_1$ là cạnh mạnh, được giữ;
- pixel có $e \le t_0$ bị bỏ;
- pixel ở giữa là cạnh yếu, chỉ được giữ nếu nối tới một cạnh mạnh qua một chuỗi pixel yếu kề nhau (kề theo tám hướng).

Một đường bao có đoạn mờ vẫn liền nhờ hai đầu rõ, còn những đốm nhiễu yếu đứng riêng thì mất. Tỉ lệ $t_1 : t_0$ thường chọn khoảng $2{:}1$ đến $3{:}1$.

Bài báo gốc còn chạy các bước trên với nhiều giá trị $\sigma$ tăng dần rồi tổng hợp kết quả qua các thang (feature synthesis). `cv2.Canny` chỉ làm một thang, và cũng không tự làm trơn ảnh.

![Hình 4: các bước của Canny trên ảnh camera: ảnh làm trơn, độ lớn gradient, sau non-maximum suppression và sau ngưỡng trễ.](figures/edge-canny.png)

## Code Python

### Thư viện và kiểu dữ liệu

**NumPy**, **OpenCV** (`cv2`) và `skimage.data`. Ảnh `s` là `uint8` shape `(512, 512)`. Đạo hàm có dấu và vượt quá 255, nên mọi phép tính dùng `float64`.

### Sai phân trên một hàng pixel

```python
import numpy as np
import cv2
from skimage import data

step = np.array([0, 0, 0, 0, 100, 100, 100, 100], float)
ramp = np.array([0, 0, 0, 0, 50, 100, 100, 100], float)
for name, f in [("bậc thang", step), ("dốc", ramp)]:
    p = np.pad(f, 1, mode="edge")
    print(f"{name:<10}lùi      :", (p[1:-1] - p[:-2]).astype(int))
    print(f"{'':<10}trung tâm:", (p[2:] - p[:-2]).astype(int))
    print(f"{'':<10}bậc hai  :", (p[2:] - 2 * p[1:-1] + p[:-2]).astype(int))
```

Kết quả:

```text
bậc thang lùi      : [  0   0   0   0 100   0   0   0]
          trung tâm: [  0   0   0 100 100   0   0   0]
          bậc hai  : [   0    0    0  100 -100    0    0    0]
dốc       lùi      : [ 0  0  0  0 50 50  0  0]
          trung tâm: [  0   0   0  50 100  50   0   0]
          bậc hai  : [  0   0   0  50   0 -50   0   0]
```

- `p[1:-1]`: hàng gốc. `p[:-2]` và `p[2:]` là hàng đó nhìn lệch sang trái và phải một pixel.

### Họ Prewitt, Sobel, Frei-Chen

```python
def kernels(k):
    wx = np.outer([1, k, 1], [-1, 0, 1]) / (k + 2)
    return wx, wx.T

win = np.array([[20, 20, 80], [20, 60, 100], [40, 90, 100]], float)
wx, wy = kernels(2)
gx, gy = (win * wx * 4).sum(), (win * wy * 4).sum()
print(f"Gx = {gx:.0f}, Gy = {gy:.0f}, độ lớn = {np.hypot(gx, gy):.1f}, hướng = {np.degrees(np.arctan2(gy, gx)):.1f} độ")

diag = np.array([[0.5, 1, 1], [0, 0.5, 1], [0, 0, 0.5]])
for name, k in [("Prewitt", 1), ("Sobel", 2), ("Frei-Chen", np.sqrt(2))]:
    wx, wy = kernels(k)
    print(f"{name:<10}cạnh chéo: {np.hypot((diag * wx).sum(), (diag * wy).sum()):.3f} h")
```

Kết quả:

```text
Gx = 280, Gy = 180, độ lớn = 332.9, hướng = 32.7 độ
Prewitt   cạnh chéo: 0.943 h
Sobel     cạnh chéo: 1.061 h
Frei-Chen cạnh chéo: 1.000 h
```

- `np.outer([1, k, 1], [-1, 0, 1])`: cột làm trơn nhân hàng sai phân, ra kernel $3 \times 3$.
- `np.arctan2(gy, gx)`: tham số đầu là thành phần $y$. `np.degrees` đổi radian sang độ.
- `diag`: cạnh chéo với $a = 0$, $b = 1$ nên $h = 1$.

### Gradient trên cả ảnh

```python
def correlate3(f, w):
    p = np.pad(f.astype(float), 1, mode="reflect")
    H, W = f.shape
    return sum(w[j, i] * p[j:j+H, i:i+W] for j in range(3) for i in range(3))

s = data.camera()
wx, wy = kernels(2)
fx, fy = correlate3(s, 4 * wx), correlate3(s, 4 * wy)
print("fx khớp cv2.Sobel:", np.array_equal(fx, cv2.Sobel(s, cv2.CV_64F, 1, 0, ksize=3)))
print("fy khớp cv2.Sobel:", np.array_equal(fy, cv2.Sobel(s, cv2.CV_64F, 0, 1, ksize=3)))
flipped = cv2.filter2D(s.astype(float), -1, cv2.flip(4 * wx, -1))
print("kernel lật cho kết quả trái dấu:", np.array_equal(flipped, -fx))
```

Kết quả:

```text
fx khớp cv2.Sobel: True
fy khớp cv2.Sobel: True
kernel lật cho kết quả trái dấu: True
```

- `4 * wx`: bỏ phép chia cho 4 để so với `cv2.Sobel`.
- `cv2.CV_64F`: kiểu ảnh ra là `float64`, giữ được giá trị âm.
- `1, 0`: bậc đạo hàm theo $x$ và theo $y$.

### Laplace và độ nhạy với nhiễu

```python
L4 = np.array([[0, 1, 0], [1, -4, 1], [0, 1, 0]], float)
print("khớp cv2.Laplacian:", np.array_equal(correlate3(s, L4), cv2.Laplacian(s, cv2.CV_64F, ksize=1)))

noise = np.random.default_rng(0).normal(0, 1, (512, 512))
print(f"std qua Laplace: {correlate3(noise, L4).std():.2f} | qua Sobel chia 4: {correlate3(noise, wx).std():.2f}")
```

Kết quả:

```text
khớp cv2.Laplacian: True
std qua Laplace: 4.48 | qua Sobel chia 4: 0.87
```

- `ksize=1`: với `cv2.Laplacian`, giá trị này chọn đúng kernel $L_4$. Các `ksize` lớn hơn dùng kernel khác.

### Laplace của Gaussian

```python
def log_kernel(sigma):
    r = int(np.ceil(4 * sigma))
    y, x = np.mgrid[-r:r+1, -r:r+1]
    q = (x**2 + y**2) / (2 * sigma**2)
    h = (q - 1) * np.exp(-q) / (np.pi * sigma**4)
    return h - h.mean()

def zero_crossings(g, thresh):
    out = np.zeros(g.shape, bool)
    for a, b, o in [(g[:, :-1], g[:, 1:], out[:, :-1]), (g[:-1], g[1:], out[:-1])]:
        o |= (a * b < 0) & (np.abs(a - b) > thresh)
    return out

h = log_kernel(2.0)
g = cv2.filter2D(s.astype(float), -1, h)
print("kích thước kernel:", h.shape, "| tổng:", round(float(h.sum()), 12) + 0.0)
for t in [0, 4]:
    print(f"ngưỡng {t}: {zero_crossings(g, t).mean():.1%} pixel là zero crossing")
```

Kết quả:

```text
kích thước kernel: (17, 17) | tổng: 0.0
ngưỡng 0: 25.3% pixel là zero crossing
ngưỡng 4: 1.4% pixel là zero crossing
```

- `np.mgrid[-r:r+1, -r:r+1]`: hai mảng tọa độ, `y` đổi theo hàng, `x` đổi theo cột.
- `o` là một view của `out`, nên `o |= ...` ghi thẳng vào `out`.
- `a * b < 0`: hai pixel kề nhau trái dấu.

### Canny bản gọn

```python
def shifted(m, dy, dx):
    return np.pad(m, 1)[1+dy:1+dy+m.shape[0], 1+dx:1+dx+m.shape[1]]

def nms(mag, gx, gy):
    angle = np.degrees(np.arctan2(gy, gx)) % 180
    bins = ((angle + 22.5) // 45).astype(int) % 4
    out = np.zeros_like(mag)
    for b, (dy, dx) in enumerate([(0, 1), (1, 1), (1, 0), (1, -1)]):
        keep = (bins == b) & (mag > shifted(mag, -dy, -dx)) & (mag >= shifted(mag, dy, dx))
        out[keep] = mag[keep]
    return out

def hysteresis(thin, low, high):
    n, labels = cv2.connectedComponents((thin > low).astype(np.uint8), connectivity=8)
    return np.isin(labels, np.unique(labels[thin > high]))

blur = cv2.GaussianBlur(s, (0, 0), 1.4)
kw = dict(ksize=3, borderType=cv2.BORDER_REPLICATE)
gx = cv2.Sobel(blur, cv2.CV_64F, 1, 0, **kw)
gy = cv2.Sobel(blur, cv2.CV_64F, 0, 1, **kw)
mag = np.hypot(gx, gy)
thin = nms(mag, gx, gy)
ours = hysteresis(thin, 50, 150)
ref = cv2.Canny(blur, 50, 150, L2gradient=True) > 0

for name, m in [("e > 50", mag > 50), ("sau NMS", thin > 50), ("sau ngưỡng trễ", ours), ("cv2.Canny", ref)]:
    print(f"{name:<16}{int(m.sum()):>6} pixel")
both = (ours & ref).sum()
print(f"trùng: {both / ours.sum():.1%} cạnh của ta, {both / ref.sum():.1%} cạnh của OpenCV")
```

Kết quả:

```text
e > 50           31850 pixel
sau NMS           9304 pixel
sau ngưỡng trễ    6395 pixel
cv2.Canny         6391 pixel
trùng: 99.9% cạnh của ta, 100.0% cạnh của OpenCV
```

- `shifted(m, dy, dx)`: phần tử `[y, x]` là `m[y + dy, x + dx]`, ngoài ảnh là 0.
- `(angle + 22.5) // 45`: làm tròn góc về bội gần nhất của $45^\circ$. `% 4` gộp $180^\circ$ với $0^\circ$.
- `cv2.connectedComponents`: đánh số các vùng liên thông của ảnh nhị phân. `np.isin` giữ những vùng có ít nhất một pixel mạnh.
- `L2gradient=True`: dùng $\sqrt{f_x^2 + f_y^2}$. Mặc định `cv2.Canny` dùng $|f_x| + |f_y|$.

Hai kết quả không trùng tuyệt đối. OpenCV tính bằng số nguyên, chia hướng bằng phép so tỉ số với $\tan 22{,}5^\circ$ thay cho góc thực, và có quy tắc riêng khi hai pixel kề nhau bằng $e$. Một pixel lệch ở bước NMS còn có thể làm cả đoạn yếu nối với nó được giữ hoặc bỏ.

## Dễ nhầm

- Tính Sobel trên `uint8` rồi để đầu ra `uint8` (`ddepth=-1`) sẽ mất toàn bộ cạnh có đạo hàm âm. Dùng `cv2.CV_64F` rồi mới lấy trị tuyệt đối.
- Trong `atan2`, $f_y$ đứng trước $f_x$.
- Hướng gradient vuông góc với đường cạnh. NMS so sánh dọc theo gradient; so dọc theo cạnh sẽ làm đứt đoạn các đường.
- `cv2.Canny` không làm trơn Gaussian bên trong. Ảnh nhiễu cần được lọc trước.
- Ngưỡng của Canny tính trên gradient Sobel chưa chia $4$, nên có thể lớn hơn $255$.

## Bài tiếp theo

Phép biến đổi Karhunen-Loève trên ảnh: các phép xử lý tới đây đều làm việc trực tiếp trên pixel, bài sau biểu diễn ảnh trong một hệ cơ sở khác.

## Tham khảo

- Lý Quốc Ngọc, bài giảng *Digital Image & Video Processing*, chương 3 (Edge Detection).
- J. Canny, *A Computational Approach to Edge Detection*, IEEE TPAMI, 1986.
- D. Marr, E. Hildreth, *Theory of Edge Detection*, 1980.
- W. Frei, C. C. Chen, *Fast Boundary Detection: A Generalization and a New Algorithm*, 1977.
- R. Gonzalez, R. Woods, *Digital Image Processing*, chương 10.
- Tài liệu OpenCV, *Canny Edge Detection*.
- Code vẽ hình: `figures/edge_figures.py`.
