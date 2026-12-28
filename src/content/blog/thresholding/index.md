---
title: 'Phân ngưỡng ảnh: Otsu và ngưỡng thích nghi'
date: '2026-12-28'
summary: Phân ngưỡng là gì, chọn ngưỡng tự động bằng phương pháp Otsu, ngưỡng thích nghi và chuẩn hóa ánh sáng cho ảnh chiếu sáng không đều, áp dụng trên ảnh đồng xu.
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
> **Nên đọc trước:** Ảnh số, Biến đổi mức xám và histogram, Lọc không gian.

## Phân ngưỡng

**Phân ngưỡng** (thresholding) chia các pixel của ảnh thành hai nhóm, **đối tượng** (foreground) và **nền** (background), bằng cách so mức xám của mỗi pixel với một ngưỡng $t$:

$$
g(x, y) = \begin{cases} 255 & \text{nếu } f(x, y) > t, \\ 0 & \text{nếu } f(x, y) \le t. \end{cases}
$$

Ảnh ra chỉ có hai giá trị nên gọi là **ảnh nhị phân**. Pixel trắng là đối tượng, pixel đen là nền.

Phép này dùng để tách vật ra khỏi nền khi hai phần có độ sáng khác nhau, như chữ trên giấy, tế bào trên lam kính hay linh kiện trên băng chuyền. Sau khi tách, ta mới đếm và đo từng vật được.

**Ví dụ.** Với $t = 100$:

$$
f = \begin{bmatrix} 52 & 60 & 180 \\ 58 & 170 & 175 \\ 55 & 100 & 101 \end{bmatrix} \quad\longrightarrow\quad g = \begin{bmatrix} 0 & 0 & 255 \\ 0 & 255 & 255 \\ 0 & 0 & 255 \end{bmatrix}.
$$

Bài này và hai bài sau dùng chung ảnh `coins` gồm 24 đồng xu sáng trên nền tối. Mục tiêu cuối cùng là đếm và đo từng đồng xu. Việc đầu tiên là chọn $t$.

## Phương pháp Otsu

**Phương pháp Otsu** tự động chọn ngưỡng sao cho hai nhóm pixel tạo ra tách xa nhau nhất. Nó dùng khi histogram của ảnh có hai đỉnh, một của nền và một của đối tượng. Ngưỡng tìm được nằm giữa hai đỉnh.

### Công thức Otsu

Ngưỡng $t$ chia ảnh thành nhóm $0$ (mức xám không quá $t$) và nhóm $1$ (mức xám lớn hơn $t$). Độ tách của hai nhóm được đo bằng **phương sai giữa hai lớp**:

$$
\sigma_B^2(t) = \omega_0\,\omega_1\,(\mu_0 - \mu_1)^2,
$$

trong đó $\omega_0, \omega_1$ là tỉ lệ pixel thuộc mỗi nhóm và $\mu_0, \mu_1$ là mức xám trung bình của mỗi nhóm.

- $(\mu_0 - \mu_1)^2$ lớn khi hai nhóm có độ sáng khác nhau nhiều.
- $\omega_0\,\omega_1$ lớn khi hai nhóm có số pixel gần bằng nhau, và gần $0$ khi một nhóm chỉ có vài pixel. Thừa số này ngăn việc chọn một ngưỡng chỉ tách ra vài pixel quá sáng hoặc quá tối.

Ngưỡng Otsu là giá trị của $t$ làm $\sigma_B^2(t)$ lớn nhất.

### Thuật toán Otsu

1. Tính tỉ lệ pixel $p_i$ ở mỗi mức xám $i$ từ histogram.
2. Với mỗi $t$ từ $0$ tới $255$, tính $\omega_0, \omega_1, \mu_0, \mu_1$ rồi tính $\sigma_B^2(t)$.
3. Chọn $t$ có $\sigma_B^2(t)$ lớn nhất.
4. Phân ngưỡng ảnh bằng $t$ đó.

**Ví dụ.** Ảnh $2 \times 4$:

$$
f = \begin{bmatrix} 1 & 1 & 7 & 7 \\ 1 & 2 & 6 & 7 \end{bmatrix}
$$

| $t$ | Nhóm 0 | Nhóm 1 | $\omega_0$ | $\omega_1$ | $\mu_0$ | $\mu_1$ | $\sigma_B^2$ |
|---|---|---|---|---|---|---|---|
| 1 | 1, 1, 1 | 2, 6, 7, 7, 7 | $0{,}375$ | $0{,}625$ | $1$ | $5{,}8$ | $5{,}4$ |
| 2 đến 5 | 1, 1, 1, 2 | 6, 7, 7, 7 | $0{,}5$ | $0{,}5$ | $1{,}25$ | $6{,}75$ | $\mathbf{7{,}56}$ |
| 6 | 1, 1, 1, 2, 6 | 7, 7, 7 | $0{,}625$ | $0{,}375$ | $2{,}2$ | $7$ | $5{,}4$ |

Các ngưỡng từ 2 đến 5 cho cùng một cách chia và đạt giá trị lớn nhất. Ta lấy ngưỡng nhỏ nhất, $t = 2$.

![Hình 1: ảnh coins, histogram cùng đường phương sai giữa hai lớp đạt đỉnh tại t = 107, và ảnh sau khi phân ngưỡng.](figures/thresholding-otsu.png)

### Liên hệ với phương sai trong mỗi lớp

Một cách chia tốt còn cần các pixel trong cùng nhóm có mức xám gần nhau, tức là phương sai trong mỗi nhóm nhỏ. Otsu thỏa luôn yêu cầu này. Gọi $\sigma_0^2, \sigma_1^2$ là phương sai của mỗi nhóm, $\mu_T$ và $\sigma_T^2$ là trung bình và phương sai của cả ảnh, ta có

$$
\sigma_T^2 = \underbrace{\omega_0\sigma_0^2 + \omega_1\sigma_1^2}_{\text{trong lớp}} + \underbrace{\omega_0\,\omega_1\,(\mu_0 - \mu_1)^2}_{\text{giữa hai lớp}}.
$$

Đẳng thức này có được bằng cách viết $i - \mu_T = (i - \mu_k) + (\mu_k - \mu_T)$ cho mỗi mức xám $i$ trong nhóm $k$, bình phương rồi lấy tổng có trọng số $p_i$. Số hạng chéo bằng $0$ vì tổng độ lệch quanh trung bình của nhóm bằng $0$.

$\sigma_T^2$ không phụ thuộc $t$. Do đó ngưỡng làm phần giữa hai lớp lớn nhất cũng làm phần trong lớp nhỏ nhất.

### Trường hợp Otsu cho kết quả kém

**Ánh sáng không đều.** Ở hình 1, một mảng nền ở góc trên bên trái bị chuyển thành trắng. Nền ở góc này có mức xám trung bình khoảng $120$, còn nền ở góc dưới bên trái chỉ khoảng $69$. Ngưỡng $107$ nằm giữa hai giá trị đó nên cùng là nền mà chỗ thành trắng, chỗ thành đen. Hai mục tiếp theo trình bày hai cách xử lý trường hợp này.

**Đối tượng quá nhỏ.** Khi đối tượng chiếm tỉ lệ rất thấp, $\omega_0\omega_1$ gần $0$ nên ngưỡng tách đúng không được điểm cao. Lấy một ảnh $256 \times 256$ có nền quanh mức $150$ và một hình vuông tối quanh mức $40$:

| Cạnh hình vuông | Tỉ lệ diện tích | Ngưỡng Otsu | Số pixel được xếp vào phần tối |
|---|---|---|---|
| 60 | $5{,}5\%$ | $75$ | 3600, đúng bằng hình vuông |
| 30 | $1{,}4\%$ | $72$ | 900, đúng bằng hình vuông |
| 20 | $0{,}6\%$ | $148$ | 29039, gồm gần nửa phần nền |

Với cạnh 20, Otsu chia đôi phần nền thay vì tách hình vuông.

## Ngưỡng thích nghi

**Ngưỡng thích nghi** (adaptive threshold) dùng cho mỗi pixel một ngưỡng riêng, tính từ độ sáng của vùng xung quanh nó. Nó dùng cho ảnh chiếu sáng không đều, như trang giấy chụp bằng điện thoại có bóng tay.

$$
T(x, y) = m_b(x, y) - C, \qquad g(x, y) = \begin{cases} 255 & \text{nếu } f(x, y) > T(x, y), \\ 0 & \text{ngược lại,} \end{cases}
$$

trong đó $m_b(x, y)$ là trung bình của cửa sổ $b \times b$ quanh pixel và $C$ là một hằng số. Ở chỗ sáng $m_b$ lớn nên ngưỡng cao, ở chỗ tối $m_b$ nhỏ nên ngưỡng thấp.

![Hình 2: mức xám dọc theo một hàng của ảnh coins. Ngưỡng Otsu là một đường ngang, ở bên trái nó ngang với mức của nền. Ngưỡng thích nghi giảm dần theo độ sáng nên cao hơn nền ở mọi chỗ.](figures/thresholding-profile.png)

### Thuật toán ngưỡng thích nghi

1. Với mỗi pixel, tính trung bình $m_b$ của cửa sổ $b \times b$ quanh nó.
2. Tính ngưỡng $T = m_b - C$.
3. Gán $255$ nếu pixel lớn hơn $T$, ngược lại gán $0$.

**Ví dụ.** Cửa sổ $3 \times 3$ với $C = -20$:

$$
\begin{bmatrix} 60 & 62 & 64 \\ 61 & 150 & 63 \\ 59 & 62 & 58 \end{bmatrix}, \qquad m_3 = \frac{639}{9} = 71, \qquad T = 71 + 20 = 91.
$$

Pixel ở tâm có $150 > 91$ nên thành trắng. Nếu cả vùng sáng thêm 80 mức thì tâm là $230$, $T = 171$ và kết quả vẫn là trắng.

### Chọn b và C

**Cửa sổ $b$** phải lớn hơn đối tượng. Nếu cửa sổ nằm gọn trong một đồng xu thì $m_b$ bằng độ sáng của chính đồng xu, và phần giữa đồng xu bị coi là nền. Cửa sổ quá lớn thì $m_b$ gần như không đổi và phương pháp trở lại thành một ngưỡng chung.

**Hằng số $C$** quyết định pixel phải khác xung quanh bao nhiêu mới được tính. Với đối tượng sáng trên nền tối, chọn $C < 0$ để ngưỡng cao hơn trung bình. Nếu $C = 0$, ở vùng chỉ có nền, khoảng một nửa số pixel lớn hơn trung bình và thành đốm trắng.

Đồng xu trong ảnh có đường kính từ $37$ đến $63$ pixel. Số vùng trắng đếm được, trong khi đáp án đúng là 24:

| $b$ | $C$ | Số vùng trắng | Nhận xét |
|---|---|---|---|
| 31 | $-20$ | 253 | cửa sổ nhỏ hơn đồng xu, đồng xu bị rỗng và vỡ |
| 101 | $0$ | 167 | nền đầy đốm |
| 101 | $-10$ | 50 | còn nhiều đốm |
| 101 | $-20$ | 36 | gần đúng nhất |

## Chuẩn hóa ánh sáng

**Chuẩn hóa ánh sáng** sửa cho độ sáng của nền đều trên cả ảnh, sau đó dùng Otsu như bình thường. Nó cùng mục đích với ngưỡng thích nghi, và cho thêm một ảnh xám đã được sửa để dùng cho việc khác.

Theo mô hình tạo ảnh, mức xám bằng tích của cường độ chiếu sáng và độ phản xạ của bề mặt. Nếu biết độ sáng nền $B(x, y)$ thì chia cho nó sẽ khử được ảnh hưởng của chiếu sáng:

$$
f_n(x, y) = \frac{f(x, y)}{B(x, y)}\cdot \bar{B},
$$

với $\bar{B}$ là trung bình của $B$, nhân vào để đưa kết quả về thang mức xám ban đầu.

### Thuật toán chuẩn hóa ánh sáng

1. Lọc ảnh bằng bộ lọc Gaussian có $\sigma$ lớn. Các chi tiết bị xóa đi, phần còn lại thay đổi chậm và được dùng làm $B$.
2. Chia ảnh cho $B$ rồi nhân với $\bar{B}$.
3. Dùng Otsu trên ảnh vừa nhận được.

**Ví dụ.** Đồng xu phản xạ gấp đôi nền. Ở chỗ sáng, nền là $120$ và đồng xu là $240$. Ở chỗ tối, nền là $60$ và đồng xu là $120$. Không ngưỡng nào tách đúng cả hai chỗ, vì nền sáng và đồng xu tối cùng bằng $120$. Chia cho nền rồi nhân với $\bar{B} = 90$, cả hai chỗ đều có nền $90$ và đồng xu $180$.

![Hình 3: hàng trên là ảnh nền ước lượng bằng lọc Gaussian và ảnh sau khi chia cho nền. Hàng dưới là histogram trước và sau, sau chuẩn hóa hai đỉnh tách rõ.](figures/thresholding-normalize.png)

$\sigma$ phải đủ lớn để đồng xu bị xóa khỏi $B$. Với ảnh `coins`, $\sigma = 30$ cho 32 vùng trắng, còn $\sigma = 10$ cho 485 vùng vì $B$ vẫn chứa hình các đồng xu.

## So sánh ba cách

| Cách | Số vùng trắng | Vùng lớn nhất (pixel) |
|---|---|---|
| Otsu | 96 | 8792 |
| Ngưỡng thích nghi, $b = 101$, $C = -20$ | 36 | 3016 |
| Chuẩn hóa ánh sáng, $\sigma = 30$, rồi Otsu | 32 | 2955 |

![Hình 4: ảnh gốc và ba ảnh nhị phân.](figures/thresholding-compare.png)

Vùng 8792 pixel của Otsu là mảng nền ở góc trên bên trái cùng một đồng xu dính vào nó, trong khi một đồng xu chỉ khoảng 1000 đến 3000 pixel. Hai cách sau không còn mảng này.

Cách tốt nhất vẫn cho 32 vùng thay vì 24, do còn vài đốm nhỏ trên nền, và bên trong đồng xu có nhiều lỗ đen. Bài sau xử lý hai lỗi đó.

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

### Otsu

Để không phải tính lại hai trung bình cho từng $t$, ta dùng tổng dồn $\omega(t) = \sum_{i \le t} p_i$ và $m(t) = \sum_{i \le t} i\,p_i$. Khi đó $\mu_0 = m/\omega$, $\mu_1 = (\mu_T - m)/(1 - \omega)$, thay vào công thức và rút gọn được

$$
\sigma_B^2(t) = \frac{\big(\mu_T\,\omega(t) - m(t)\big)^2}{\omega(t)\,\big(1 - \omega(t)\big)}.
$$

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
- `np.divide(..., where=...)`: chỉ chia ở chỗ điều kiện đúng, chỗ còn lại giữ giá trị của `out`. Nhờ vậy nhóm rỗng không gây lỗi chia cho 0.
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
