---
title: 'Phân ngưỡng ảnh: Otsu và ngưỡng thích nghi'
date: '2026-12-28'
summary: Chọn ngưỡng bằng phương pháp Otsu, lý do một ngưỡng chung thất bại khi ánh sáng không đều, ngưỡng thích nghi và chuẩn hóa ánh sáng, đo trên ảnh đồng xu.
lessons:
- thresholding
tags:
- xử lý ảnh
- phân ngưỡng
- otsu
- opencv
lang: vi
---

> **Bài này trả lời:** làm sao quyết định pixel nào thuộc đối tượng, pixel nào thuộc nền?
>
> **Nên đọc trước:** Ảnh số, Làm trơn ảnh.

## Phân ngưỡng toàn cục

Các phép xử lý ở những bài trước, như làm trơn, phát hiện cạnh hay lọc trong miền tần số, đều nhận vào một ảnh và trả về một ảnh. Để đếm hoặc đo một vật, ta cần thêm một quyết định cho từng pixel: nó thuộc **đối tượng** (foreground) hay thuộc **nền** (background).

Cách đơn giản nhất là **phân ngưỡng** (thresholding). Chọn một số $t$, rồi từ ảnh xám $f(x, y)$ tạo ảnh nhị phân $g(x, y)$:

$$
g(x, y) = \begin{cases} 255 & \text{nếu } f(x, y) > t, \\ 0 & \text{nếu } f(x, y) \le t. \end{cases}
$$

Pixel trắng (255) được xem là đối tượng, pixel đen là nền. Khi đối tượng tối hơn nền thì ta đảo hai giá trị 255 và 0. Ngưỡng $t$ dùng chung cho mọi pixel nên cách này gọi là phân ngưỡng **toàn cục**.

**Ví dụ.** Với $t = 100$:

$$
f = \begin{bmatrix} 52 & 60 & 180 \\ 58 & 170 & 175 \\ 55 & 100 & 101 \end{bmatrix} \quad\Rightarrow\quad g = \begin{bmatrix} 0 & 0 & 255 \\ 0 & 255 & 255 \\ 0 & 0 & 255 \end{bmatrix}.
$$

Pixel có giá trị đúng bằng $100$ thuộc nền, vì điều kiện là lớn hơn hẳn $t$.

## Chọn ngưỡng từ histogram

Trong bài này và hai bài sau, ta dùng ảnh `coins` của scikit-image: 24 đồng xu sáng trên nền tối, cỡ $384 \times 303$. Mục tiêu cuối cùng là đếm và đo từng đồng xu.

Để chọn $t$, ta nhìn vào histogram, tức là số pixel $n_i$ ứng với mỗi mức xám $i$ từ $0$ đến $L - 1 = 255$. Nếu đối tượng và nền có độ sáng khác nhau rõ rệt thì histogram có hai đỉnh, và ngưỡng nên nằm ở vùng trũng giữa hai đỉnh. Nếu chọn bằng mắt thì với mỗi ảnh mới ta lại phải xem histogram. Đỉnh cũng thường gồ ghề nên "vùng trũng" không xác định rõ. Ta cần một tiêu chí tính được bằng số.

## Phương pháp Otsu

Phương pháp Otsu thử mọi ngưỡng $t$, chấm điểm cách chia do mỗi ngưỡng tạo ra, rồi lấy ngưỡng có điểm cao nhất. Nó chỉ cần histogram.

### Hai lớp và phương sai giữa hai lớp

Gọi $p_i = n_i / (MN)$ là tỉ lệ pixel có mức xám $i$, với $M$ và $N$ là chiều rộng và chiều cao của ảnh. Ngưỡng $t$ chia các mức xám thành lớp $C_0 = \{0, \dots, t\}$ và lớp $C_1 = \{t + 1, \dots, L - 1\}$.

**Trọng số** $\omega_k$ của lớp $k \in \{0, 1\}$ là tỉ lệ pixel thuộc lớp đó, **trung bình** $\mu_k$ là mức xám trung bình và $\sigma_k^2$ là phương sai bên trong lớp:

$$
\omega_k = \sum_{i \in C_k} p_i, \qquad \mu_k = \frac{1}{\omega_k}\sum_{i \in C_k} i\,p_i, \qquad \sigma_k^2 = \frac{1}{\omega_k}\sum_{i \in C_k} (i - \mu_k)^2\,p_i.
$$

Cả ba đại lượng đều phụ thuộc $t$. Cho cả ảnh, gọi $\mu_T = \sum_i i\,p_i$ là trung bình và $\sigma_T^2 = \sum_i (i - \mu_T)^2 p_i$ là **phương sai toàn phần**. Hai số này không phụ thuộc $t$.

Một cách chia tốt cần mỗi lớp có các giá trị gần nhau và hai lớp cách xa nhau. Hai yêu cầu này được đo bằng **phương sai trong lớp** $\sigma_W^2$ và **phương sai giữa hai lớp** $\sigma_B^2$:

$$
\sigma_W^2 = \omega_0\sigma_0^2 + \omega_1\sigma_1^2, \qquad \sigma_B^2 = \omega_0(\mu_0 - \mu_T)^2 + \omega_1(\mu_1 - \mu_T)^2.
$$

Ngưỡng Otsu là

$$
t^* = \arg\max_t \ \sigma_B^2(t),
$$

nghĩa là giá trị của $t$ làm $\sigma_B^2(t)$ lớn nhất.

### Phân tích phương sai toàn phần

Công thức trên chỉ nhắc tới yêu cầu "hai lớp cách xa nhau". Yêu cầu còn lại được thỏa cùng lúc nhờ đẳng thức $\sigma_T^2 = \sigma_W^2 + \sigma_B^2$.

Để chứng minh, trong lớp $k$ ta viết $i - \mu_T = (i - \mu_k) + (\mu_k - \mu_T)$, rồi khai triển bình phương:

$$
\sum_{i \in C_k} (i - \mu_T)^2 p_i = \sum_{i \in C_k} (i - \mu_k)^2 p_i + 2(\mu_k - \mu_T)\sum_{i \in C_k} (i - \mu_k)\,p_i + (\mu_k - \mu_T)^2 \sum_{i \in C_k} p_i.
$$

Số hạng đầu bằng $\omega_k\sigma_k^2$. Số hạng giữa bằng $0$, vì $\sum_{i \in C_k} (i - \mu_k)p_i = \omega_k\mu_k - \mu_k\omega_k = 0$. Số hạng cuối bằng $\omega_k(\mu_k - \mu_T)^2$. Cộng kết quả của hai lớp được $\sigma_T^2 = \sigma_W^2 + \sigma_B^2$.

Vì $\sigma_T^2$ cố định, $\sigma_B^2$ tăng bao nhiêu thì $\sigma_W^2$ giảm bấy nhiêu. Ngưỡng làm $\sigma_B^2$ lớn nhất cũng làm $\sigma_W^2$ nhỏ nhất.

Để tính và để phân tích, ta rút gọn $\sigma_B^2$ thêm một bước. Ta có $\omega_0 + \omega_1 = 1$ và $\mu_T = \omega_0\mu_0 + \omega_1\mu_1$. Do đó

$$
\mu_0 - \mu_T = (1 - \omega_0)\mu_0 - \omega_1\mu_1 = \omega_1(\mu_0 - \mu_1), \qquad \mu_1 - \mu_T = -\omega_0(\mu_0 - \mu_1).
$$

Thay vào định nghĩa:

$$
\sigma_B^2 = \omega_0\omega_1^2(\mu_0 - \mu_1)^2 + \omega_1\omega_0^2(\mu_0 - \mu_1)^2 = \omega_0\omega_1(\omega_1 + \omega_0)(\mu_0 - \mu_1)^2 = \omega_0\,\omega_1\,(\mu_0 - \mu_1)^2.
$$

Thừa số $(\mu_0 - \mu_1)^2$ lớn khi trung bình hai lớp cách xa nhau. Thừa số $\omega_0\omega_1$ lớn nhất khi mỗi lớp chiếm một nửa số pixel và gần $0$ khi một lớp rất nhỏ.

### Ví dụ tính tay

Cho ảnh $2 \times 4$:

$$
f = \begin{bmatrix} 1 & 1 & 7 & 7 \\ 1 & 2 & 6 & 7 \end{bmatrix}.
$$

Ta có $p_1 = p_7 = 3/8$, $p_2 = p_6 = 1/8$ và $\mu_T = 4$.

| $t$ | $\omega_0$ | $\mu_0$ | $\mu_1$ | $\sigma_B^2 = \omega_0\omega_1(\mu_0 - \mu_1)^2$ |
|---|---|---|---|---|
| $1$ | $0{,}375$ | $1$ | $5{,}8$ | $0{,}375 \cdot 0{,}625 \cdot 4{,}8^2 = 5{,}4$ |
| $2$ đến $5$ | $0{,}5$ | $1{,}25$ | $6{,}75$ | $0{,}5 \cdot 0{,}5 \cdot 5{,}5^2 = 7{,}5625$ |
| $6$ | $0{,}625$ | $2{,}2$ | $7$ | $0{,}625 \cdot 0{,}375 \cdot 4{,}8^2 = 5{,}4$ |

Ở các ngưỡng còn lại có một lớp rỗng, ta quy ước $\sigma_B^2 = 0$. Giá trị lớn nhất là $7{,}5625$. Các mức $3, 4, 5$ không có pixel nào nên $t = 2, 3, 4, 5$ cho cùng một cách chia, và ta lấy giá trị nhỏ nhất $t^* = 2$.

Kiểm tra lại đẳng thức phương sai: $\sigma_T^2 = 7{,}75$, hai lớp $\{1,1,1,2\}$ và $\{6,7,7,7\}$ đều có phương sai $0{,}1875$, và $0{,}1875 + 7{,}5625 = 7{,}75$.

### Tính bằng tổng tích lũy

Tính lại $\mu_0, \mu_1$ từ đầu cho từng $t$ là lặp việc. Đặt

$$
\omega(t) = \sum_{i \le t} p_i, \qquad m(t) = \sum_{i \le t} i\,p_i.
$$

Khi đó $\omega_0 = \omega(t)$, $\mu_0 = m(t)/\omega(t)$ và $\mu_1 = (\mu_T - m(t))/(1 - \omega(t))$. Quy đồng:

$$
\mu_0 - \mu_1 = \frac{m(1 - \omega) - \omega(\mu_T - m)}{\omega(1 - \omega)} = \frac{m - \omega\,\mu_T}{\omega(1 - \omega)}.
$$

Thay vào $\sigma_B^2 = \omega(1 - \omega)(\mu_0 - \mu_1)^2$:

$$
\sigma_B^2(t) = \frac{\big(\mu_T\,\omega(t) - m(t)\big)^2}{\omega(t)\,\big(1 - \omega(t)\big)}.
$$

Hai mảng $\omega(t)$ và $m(t)$ là tổng tích lũy của $p_i$ và $i\,p_i$, tính một lần cho cả $256$ ngưỡng.

## Trường hợp Otsu cho kết quả kém

### Ánh sáng không đều

Trên ảnh `coins`, Otsu cho $t^* = 107$.

![Hình 1: ảnh coins, histogram cùng đường phương sai giữa hai lớp đạt đỉnh tại t = 107, và ảnh nhị phân có một mảng nền trắng lớn ở góc trên bên trái.](figures/thresholding-otsu.png)

Góc trên bên trái của nền bị chuyển thành trắng. Lý do là ánh sáng: trong ô $60 \times 60$ ở góc này, các pixel nền có mức xám trung bình khoảng $120$, còn ở góc dưới bên trái chỉ khoảng $69$. Ngưỡng $107$ nằm giữa hai giá trị đó, nên cùng là nền mà chỗ thành đen, chỗ thành trắng. Vùng trắng lớn nhất trong kết quả gồm 8792 pixel, là mảng nền này cùng một đồng xu dính vào nó, trong khi một đồng xu bình thường chỉ khoảng 1000 đến 3000 pixel.

### Đối tượng quá nhỏ

Trường hợp thứ hai không liên quan tới ánh sáng. Lấy một ảnh $256 \times 256$ có nền quanh mức $150$, độ lệch chuẩn $10$, trên đó có một hình vuông tối quanh mức $40$. Ta đổi cạnh hình vuông rồi chạy Otsu:

| Cạnh hình vuông | Tỉ lệ diện tích | $t^*$ | Số pixel bị xếp vào lớp tối |
|---|---|---|---|
| 20 | $0{,}6\%$ | $148$ | 29039 |
| 30 | $1{,}4\%$ | $72$ | 900 |
| 60 | $5{,}5\%$ | $75$ | 3600 |

Với cạnh $20$, hình vuông chỉ có $400$ pixel nhưng lớp tối có hơn $29000$ pixel, tức là ngưỡng đã cắt ngang phần nền. So hai cách cắt trên cùng ảnh đó:

| $t$ | Số pixel lớp tối | $\omega_0\omega_1$ | $\mu_1 - \mu_0$ | $\sigma_B^2$ |
|---|---|---|---|---|
| $95$ (tách đúng hình vuông) | 400 | $0{,}0061$ | $110{,}8$ | $74{,}5$ |
| $148$ (cắt nền làm đôi) | 29039 | $0{,}247$ | $17{,}4$ | $74{,}9$ |

Cách tách đúng có hai trung bình cách nhau rất xa nhưng $\omega_0\omega_1$ rất nhỏ. Cách cắt nền thì ngược lại và được điểm cao hơn một chút, nên Otsu chọn nó. Khi hình vuông còn nhỏ hơn nữa, điểm của cách tách đúng giảm tiếp.

Với ảnh `coins`, đồng xu chiếm khoảng một phần ba diện tích nên lỗi ở đây đến từ ánh sáng.

## Ngưỡng thích nghi

Vấn đề của ảnh `coins` là một số $t$ duy nhất không phù hợp cho mọi vị trí. **Ngưỡng thích nghi** (adaptive threshold) tính cho mỗi pixel một ngưỡng riêng từ vùng lân cận của nó:

$$
T(x, y) = m_b(x, y) - C, \qquad g(x, y) = \begin{cases} 255 & \text{nếu } f(x, y) > T(x, y), \\ 0 & \text{ngược lại.} \end{cases}
$$

Ở đây $m_b(x, y)$ là trung bình của cửa sổ $b \times b$ có tâm tại $(x, y)$, với $b$ lẻ (tham số `blockSize`), và $C$ là một hằng số trừ bớt. Ánh sáng thay đổi chậm nên $m_b$ tăng giảm theo nó, còn $f - m_b$ cho biết pixel sáng hơn hay tối hơn xung quanh.

Với đối tượng sáng trên nền tối như ở đây, ta cần $C < 0$. Khi đó $T = m_b + \lvert C \rvert$, và pixel phải sáng hơn trung bình lân cận ít nhất chừng ấy mới được coi là đối tượng. Nếu để $C = 0$ thì ở vùng chỉ có nền, các pixel dao động quanh trung bình và khoảng một nửa số đó thành trắng.

**Ví dụ.** Cửa sổ $3 \times 3$ với $C = -20$:

$$
\begin{bmatrix} 60 & 62 & 64 \\ 61 & 150 & 63 \\ 59 & 62 & 58 \end{bmatrix}, \qquad m_3 = \frac{639}{9} = 71, \qquad T = 71 + 20 = 91.
$$

Pixel ở tâm có $150 > 91$ nên thành trắng. Cộng $80$ vào cả chín giá trị, tức là chiếu sáng mạnh hơn, thì tâm là $230$ và $T = 171$: kết quả không đổi. Một ngưỡng toàn cục $t = 100$ chọn cho ảnh đầu sẽ biến cả cửa sổ thứ hai thành trắng.

Trọng số trong cửa sổ có thể đều nhau (`ADAPTIVE_THRESH_MEAN_C`) hoặc theo hàm Gauss (`ADAPTIVE_THRESH_GAUSSIAN_C`), khi đó pixel gần tâm ảnh hưởng nhiều hơn.

Kích thước $b$ phải lớn hơn đối tượng. Nếu cửa sổ nằm gọn bên trong một đồng xu thì $m_b$ xấp xỉ độ sáng của chính đồng xu, và phần giữa đồng xu không còn sáng hơn xung quanh. Cửa sổ quá lớn thì $m_b$ gần như không đổi trên cả ảnh và phương pháp trở lại thành ngưỡng toàn cục. Đường kính đồng xu trong ảnh vào khoảng $37$ đến $63$ pixel. Số đo với trọng số đều:

| $b$ | $C$ | Số vùng trắng | Vùng lớn nhất (pixel) |
|---|---|---|---|
| 31 | $-20$ | 253 | 1633 |
| 101 | $0$ | 167 | 3137 |
| 101 | $-10$ | 50 | 3085 |
| 101 | $-20$ | 36 | 3016 |

Với $b = 31$, đồng xu bị rỗng và vỡ thành nhiều mảnh. Với $b = 101$ và $C = -20$, số vùng gần con số 24 nhất. Với $C = -30$, số vùng tăng lại lên 49 vì các phần tối của đồng xu bị mất.

## Chuẩn hóa ánh sáng

Ngưỡng thích nghi gộp việc bù ánh sáng và việc phân ngưỡng vào một bước. Ta cũng có thể làm riêng: sửa ảnh cho nền đều trước, rồi mới dùng Otsu.

Theo mô hình tạo ảnh ở bài Ảnh số, $f(x, y) = R(x, y)\cdot I(x, y)$, trong đó $R$ là hệ số phản xạ của bề mặt (thứ ta quan tâm) và $I$ là cường độ chiếu sáng, thay đổi chậm theo vị trí. Lọc Gaussian với $\sigma$ lớn làm mất các chi tiết nhỏ và giữ lại phần thay đổi chậm, nên kết quả lọc $B(x, y)$ được dùng làm ước lượng nền. Chia ảnh cho nền:

$$
f_n(x, y) = \frac{f(x, y)}{B(x, y)}\cdot \bar{B},
$$

với $\bar{B}$ là trung bình của $B$ trên cả ảnh, nhân vào để đưa giá trị về thang cũ. Phép chia phù hợp với mô hình nhân: cùng một bề mặt được chiếu sáng gấp đôi thì cả $f$ và $B$ gấp đôi, tỉ số không đổi.

**Ví dụ.** Một đồng xu phản xạ gấp đôi nền. Ở chỗ sáng nền là $120$ và xu là $240$, ở chỗ tối nền là $60$ và xu là $120$. Không ngưỡng nào tách được cả hai, vì nền sáng và xu tối cùng bằng $120$. Sau khi chia cho nền (giả sử $\bar{B} = 90$), cả hai chỗ đều cho nền $90$ và xu $180$.

Độ lớn $\sigma$ đóng vai trò giống $b$. Trên ảnh `coins`, chuẩn hóa rồi chạy Otsu cho:

| $\sigma$ | 5 | 10 | 30 | 100 |
|---|---|---|---|---|
| Số vùng trắng | 164 | 485 | 32 | 71 |

Với $\sigma$ nhỏ, "nền" ước lượng được còn chứa hình dạng đồng xu, chia xong thì đồng xu mất đi. Ta chọn $\sigma = 30$. Ước lượng này vẫn bị các đồng xu kéo lên một phần, nên nó không phải độ sáng thật của nền, nhưng đủ đều để một ngưỡng chung dùng được.

![Hình 2: ảnh nền ước lượng bằng lọc Gaussian, ảnh sau khi chia cho nền, và histogram trước và sau chuẩn hóa.](figures/thresholding-normalize.png)

## So sánh ba cách

| Cách | Số vùng trắng | Vùng lớn nhất (pixel) |
|---|---|---|
| Otsu toàn cục | 96 | 8792 |
| Ngưỡng thích nghi, $b = 101$, $C = -20$ | 36 | 3016 |
| Chia nền $\sigma = 30$ rồi Otsu | 32 | 2955 |

![Hình 3: ảnh gốc và ba ảnh nhị phân tạo bởi Otsu toàn cục, ngưỡng thích nghi, chia nền rồi Otsu.](figures/thresholding-compare.png)

Hai cách sau bỏ được mảng nền trắng lớn, dù ngưỡng thích nghi còn để lại vài mảng nhỏ ở góc ảnh. Kết quả chia nền có 32 vùng, nhiều hơn 24, và trên nhiều đồng xu còn các lỗ đen. Hai lỗi này được xử lý ở bài sau.

## Code Python

### Thư viện và kiểu dữ liệu

`numpy` chứa ảnh dưới dạng mảng, `cv2` (OpenCV) dùng để so kết quả, `skimage.data` cung cấp ảnh mẫu. Ảnh `coins` là mảng 2 chiều shape `(303, 384)`, dtype `uint8`.

```python
import numpy as np
import cv2
from skimage import data

img = data.coins()
print(img.shape, img.dtype, img.min(), img.max())
```

Kết quả:

```text
(303, 384) uint8 1 252
```

- `img.shape` là `(cao, rộng)`, và pixel $(x, y)$ được truy cập bằng `img[y, x]`.

### Hàm phân ngưỡng

```python
def binarize(gray, t):
    return np.where(gray > t, 255, 0).astype(np.uint8)

f = np.array([[52, 60, 180], [58, 170, 175], [55, 100, 101]], np.uint8)
print(binarize(f, 100))
```

Kết quả:

```text
[[  0   0 255]
 [  0 255 255]
 [  0   0 255]]
```

- `np.where(điều_kiện, a, b)`: lấy `a` ở chỗ điều kiện đúng, `b` ở chỗ sai.
- `.astype(np.uint8)`: đổi kiểu số về `uint8`, kiểu mà OpenCV dùng cho ảnh.

### Otsu vector hóa

```python
def otsu_threshold(gray):
    p = np.bincount(gray.ravel(), minlength=256) / gray.size
    omega = np.cumsum(p)
    m = np.cumsum(p * np.arange(256))
    mu_T = m[-1]
    num = (mu_T * omega - m) ** 2
    den = omega * (1 - omega)
    var_b = np.divide(num, den, out=np.zeros(256), where=den > 1e-12)
    return int(np.argmax(var_b)), var_b

small = np.array([[1, 1, 7, 7], [1, 2, 6, 7]], np.uint8)
t, var_b = otsu_threshold(small)
print("t* =", t)
print(var_b[:8])
```

Kết quả:

```text
t* = 2
[0.     5.4    7.5625 7.5625 7.5625 7.5625 5.4    0.    ]
```

- `gray.ravel()`: duỗi ảnh thành mảng 1 chiều. `np.bincount(..., minlength=256)`: đếm số lần xuất hiện của mỗi số từ 0 tới 255, tức là histogram.
- `np.cumsum`: tổng tích lũy, phần tử thứ `t` là tổng từ đầu đến `t`.
- `np.divide(..., where=...)`: chỉ chia ở chỗ điều kiện đúng, chỗ còn lại giữ giá trị của `out`. Nhờ vậy lớp rỗng không gây lỗi chia cho 0.
- `np.argmax`: vị trí của giá trị lớn nhất, nếu bằng nhau thì lấy vị trí đầu tiên.

### So với OpenCV

```python
for name in ["coins", "camera", "page", "text", "moon"]:
    a = getattr(data, name)()
    mine, _ = otsu_threshold(a)
    t_cv, out_cv = cv2.threshold(a, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    print(f"{name:<7} {mine:>3} {int(t_cv):>3} {np.array_equal(binarize(a, mine), out_cv)}")
```

Kết quả:

```text
coins   107 107 True
camera  102 102 True
page    157 157 True
text    109 109 True
moon     87  87 True
```

- `getattr(data, name)()`: gọi hàm `data.coins()`, `data.camera()`... theo tên.
- `cv2.threshold(ảnh, t, giá_trị_trắng, kiểu)`: trả về ngưỡng đã dùng và ảnh kết quả. Cờ `THRESH_OTSU` bảo OpenCV tự tính ngưỡng và bỏ qua tham số `t`.
- Cột 2 và 3 là ngưỡng của ta và của OpenCV, cột cuối cho biết hai ảnh có giống hệt nhau không.

### Đối tượng nhỏ

```python
rng = np.random.default_rng(0)
for side in [20, 30, 60]:
    noisy = rng.normal(150, 10, (256, 256))
    noisy[100:100 + side, 100:100 + side] = rng.normal(40, 10, (side, side))
    noisy = np.clip(np.rint(noisy), 0, 255).astype(np.uint8)
    t, var_b = otsu_threshold(noisy)
    print(f"cạnh {side}: t* = {t}, số pixel tối = {(noisy <= t).sum()}, "
          f"điểm tại t* = {var_b[t]:.1f}, tại 95 = {var_b[95]:.1f}")
```

Kết quả:

```text
cạnh 20: t* = 148, số pixel tối = 29039, điểm tại t* = 74.9, tại 95 = 74.5
cạnh 30: t* = 72, số pixel tối = 900, điểm tại t* = 163.3, tại 95 = 163.3
cạnh 60: t* = 75, số pixel tối = 3600, điểm tại t* = 630.6, tại 95 = 630.6
```

- `rng.normal(trung_bình, độ_lệch_chuẩn, shape)`: số ngẫu nhiên theo phân phối Gauss. `default_rng(0)` cố định hạt giống.
- `np.rint` làm tròn, `np.clip` chặn giá trị trong đoạn $[0, 255]$ trước khi đổi sang `uint8`.

### Hàm ngưỡng thích nghi

```python
from numpy.lib.stride_tricks import sliding_window_view

def adaptive_mean(gray, b, C):
    padded = np.pad(gray, b // 2, mode="edge").astype(np.int64)
    windows = sliding_window_view(padded, (b, b))
    mean = np.rint(windows.sum(axis=(2, 3)) / (b * b))
    return np.where(gray > mean - C, 255, 0).astype(np.uint8)

mine = adaptive_mean(img, 101, -20)
ref = cv2.adaptiveThreshold(img, 255, cv2.ADAPTIVE_THRESH_MEAN_C, cv2.THRESH_BINARY, 101, -20)
print("khớp OpenCV:", np.array_equal(mine, ref))
```

Kết quả:

```text
khớp OpenCV: True
```

- `np.pad(..., mode="edge")`: thêm viền bằng cách lặp pixel ở mép, giống cách `adaptiveThreshold` xử lý biên.
- `sliding_window_view(a, (b, b))`: mảng 4 chiều, `[y, x]` là cửa sổ `b × b` tại vị trí đó, không sao chép dữ liệu. Cách tính tổng này tốn $b^2$ phép cộng mỗi pixel, đủ dùng cho ảnh nhỏ.
- `np.rint(...)`: OpenCV làm tròn trung bình thành số nguyên trước khi so, ta làm theo để khớp từng pixel.

### Chia nền rồi Otsu

```python
def normalize_light(gray, sigma):
    bg = cv2.GaussianBlur(gray.astype(np.float32), (0, 0), sigma)
    out = gray / bg * bg.mean()
    return np.clip(np.rint(out), 0, 255).astype(np.uint8), bg

norm, bg = normalize_light(img, 30)
t_norm, _ = otsu_threshold(norm)
binary = binarize(norm, t_norm)
print("t* sau chuẩn hóa:", t_norm)
```

Kết quả:

```text
t* sau chuẩn hóa: 114
```

- `cv2.GaussianBlur(ảnh, (0, 0), sigma)`: kích thước kernel `(0, 0)` nghĩa là để OpenCV tự chọn theo `sigma`.
- Đổi sang `float32` trước khi lọc để nền không bị làm tròn.

### Đếm vùng trắng

Để so ba cách, ta đếm số vùng trắng liền nhau bằng hàm có sẵn của OpenCV. Thuật toán của nó là nội dung bài Thành phần liên thông.

```python
def count_regions(b):
    n, _, stats, _ = cv2.connectedComponentsWithStats(b, connectivity=8)
    return n - 1, int(stats[1:, cv2.CC_STAT_AREA].max())

t_otsu, _ = otsu_threshold(img)
for name, b in [("Otsu", binarize(img, t_otsu)), ("thích nghi", mine), ("chia nền", binary)]:
    print(f"{name:<11}", count_regions(b))
```

Kết quả:

```text
Otsu        (96, 8792)
thích nghi  (36, 3016)
chia nền    (32, 2955)
```

- `n` tính cả nền nên số vùng trắng là `n - 1`. `stats[1:, ...]` bỏ dòng của nền.

## Dễ nhầm

- OpenCV dùng điều kiện `> t`, không phải `>= t`. Viết nhầm thì các pixel bằng đúng $t$ đổi lớp.
- `cv2.threshold` trả về một cặp `(t, ảnh)`. Gán thẳng vào một biến rồi đưa vào hàm khác sẽ lỗi.
- Đối tượng sáng trên nền tối cần $C$ âm trong `adaptiveThreshold`. Dùng $C$ dương như khi tìm chữ tối trên giấy trắng thì phần lớn nền thành trắng.
- `gray / bg` với `bg` kiểu `uint8` có thể chia cho 0, và kết quả chưa `clip` mà đổi sang `uint8` sẽ bị tràn số.
- Otsu luôn trả về một ngưỡng, kể cả khi ảnh chỉ toàn nền. Cần kiểm tra riêng xem ảnh có đối tượng hay không.

## Bài tiếp theo

Phép toán hình thái: xóa các đốm nhỏ và lấp các lỗ còn lại trong ảnh nhị phân.

## Tham khảo

- N. Otsu, *A Threshold Selection Method from Gray-Level Histograms*, 1979.
- R. C. Gonzalez, R. E. Woods, *Digital Image Processing*, chương 10.
- Tài liệu OpenCV, [Image Thresholding](https://docs.opencv.org/4.x/d7/d4d/tutorial_py_thresholding.html).
- Code vẽ hình: `figures/thresholding_figures.py`.
