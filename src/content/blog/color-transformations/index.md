---
title: Biến đổi mức xám và cân bằng histogram
date: '2026-12-28'
summary: Biến đổi điểm tuyến tính và phi tuyến, histogram, cân bằng và đặc tả histogram, hạn chế của phép toàn cục và CLAHE.
lessons:
- intensity-transforms
- histogram
tags:
- xử lý ảnh
- histogram
- gamma
- opencv
- numpy
lang: vi
---

> **Bài này trả lời:** làm sao để một ảnh quá tối, quá sáng hoặc nhạt nhòa trở nên rõ hơn, và chọn phép biến đổi dựa vào đâu?
>
> **Nên đọc trước:** Ảnh số: cấu tạo, định dạng file, hệ màu và các đặc trưng cơ bản.

## Biến đổi điểm

Trong bài trước, ảnh xám là hàm $f(x, y)$ nhận giá trị từ 0 tới $L - 1$, với $L = 256$. Ảnh chụp thiếu sáng dồn các giá trị này về phía 0, ảnh chụp trong sương mù dồn chúng vào một dải hẹp ở giữa. Cách sửa đơn giản nhất là thay mỗi mức xám bằng một mức khác theo một quy tắc cố định:

$$
g(x, y) = T\big(f(x, y)\big),
$$

trong đó $g$ là ảnh kết quả và $T$ là hàm biến đổi mức xám. $T$ gọi là **biến đổi điểm** (point transform) vì giá trị ra tại một pixel chỉ phụ thuộc giá trị vào tại chính pixel đó.

Do $f$ chỉ nhận 256 giá trị, ta tính sẵn $T(0), T(1), \dots, T(255)$ thành một **bảng tra** (lookup table, LUT), rồi với mỗi pixel chỉ cần đọc bảng. Hàm $T$ phức tạp đến đâu thì chi phí trên ảnh vẫn là một lần đọc bảng cho mỗi pixel.

Độ dốc của $T$ cho biết tương phản thay đổi thế nào. Hai mức xám cách nhau một đoạn nhỏ $\Delta f$ sẽ cách nhau khoảng $T'(f)\,\Delta f$ sau biến đổi. Vùng có $T' > 1$ được giãn ra, vùng có $0 < T' < 1$ bị nén lại.

## Biến đổi tuyến tính

### Độ sáng và độ tương phản

Dạng đơn giản nhất của $T$ là đường thẳng:

$$
g(x, y) = a\, f(x, y) + b.
$$

Hệ số $b$ cộng cùng một lượng vào mọi pixel, làm ảnh sáng lên ($b > 0$) hoặc tối đi ($b < 0$) mà không đổi hiệu giữa các mức. Hệ số $a > 0$ nhân mọi hiệu mức xám lên $a$ lần: $a > 1$ tăng tương phản, $a < 1$ giảm tương phản. Khi $a = -1$ và $b = 255$ ta được ảnh âm bản.

### Kéo giãn tương phản

Thay vì đoán $a$ và $b$, ta có thể nêu yêu cầu: đoạn mức xám $[f_1, f_2]$ của ảnh vào phải thành đoạn $[g_1, g_2]$ của ảnh ra. Đường thẳng đi qua $(f_1, g_1)$ và $(f_2, g_2)$ là

$$
g = \frac{g_2 - g_1}{f_2 - f_1}\,(f - f_1) + g_1,
$$

tức là $a = (g_2 - g_1)/(f_2 - f_1)$ và $b = g_1 - a f_1$. Phép này gọi là **kéo giãn tương phản** (contrast stretching).

**Ví dụ.** Ảnh có các mức chủ yếu trong $[60, 180]$, cần kéo ra $[0, 255]$. Ta có $a = 255/120 = 2{,}125$. Mức 90 thành $2{,}125 \cdot 30 = 63{,}75$, làm tròn thành 64.

Nếu lấy $f_1, f_2$ là giá trị nhỏ nhất và lớn nhất của ảnh thì chỉ cần một pixel đen và một pixel trắng là $a = 1$, ảnh không đổi. Ảnh mặt trăng `moon` ở hình 2 là trường hợp này: giá trị nhỏ nhất là 0, lớn nhất là 255, trong khi 98% pixel nằm trong đoạn $[58, 141]$. Vì vậy người ta thường lấy phân vị, chẳng hạn mức mà 1% và 99% số pixel nằm dưới.

### Bão hòa và tràn số

Kết quả của $a f + b$ có thể vượt ra ngoài $[0, 255]$. Ta **cắt** (clip) về biên: giá trị âm thành 0, giá trị trên 255 thành 255. Mọi mức vượt biên nhận cùng một giá trị, nên chi tiết trong đó mất và không khôi phục được.

Nếu quên cắt mà tính thẳng trên `uint8`, số bị quay vòng theo modulo 256: $200 + 100$ thành 44, một pixel rất sáng trở thành tối. Cách đúng là tính bằng số thực, cắt, rồi mới đổi về `uint8`. Hàm `cv2.add` cũng tự cắt ở 255.

## Biến đổi phi tuyến

Đường thẳng giãn mọi mức xám như nhau. Khi cần giãn vùng tối mà nén vùng sáng, hoặc ngược lại, $T$ phải cong. Với mỗi hàm dưới đây, hằng số được chọn để $T(0) = 0$ và $T(255) = 255$.

### Hàm log

$$
g = c \ln(1 + f), \qquad c = \frac{255}{\ln 256} \approx 45{,}99,
$$

với $c$ là hằng số chuẩn hóa. Số $1$ được cộng vào vì $\ln 0$ không xác định. Độ dốc $T'(f) = c / (1 + f)$ rất lớn ở vùng tối và nhỏ ở vùng sáng.

Hàm log dùng khi dữ liệu có dải giá trị rất rộng, vài giá trị cực lớn còn phần lớn rất nhỏ. Ví dụ điển hình là biên độ của phổ Fourier: chia tuyến tính về $[0, 255]$ thì gần như cả ảnh đen, lấy log thì cấu trúc hiện ra. Khi input không nằm trong $[0, 255]$, ta thay $256$ trong công thức của $c$ bằng $1 + f_{\max}$, với $f_{\max}$ là giá trị lớn nhất.

### Hàm mũ

Hàm mũ làm việc ngược lại với log. Viết thẳng $g = e^{f}$ thì không dùng được vì $e^{255}$ lớn hơn $10^{110}$. Giải $f = c \ln(1 + g)$ theo $g$ ta được hàm mũ đã chuẩn hóa:

$$
g = e^{f / c} - 1,
$$

với cùng hằng số $c$ ở trên. Hàm này nén vùng tối và giãn vùng sáng, dùng khi chi tiết cần xem nằm ở vùng sáng.

### Hàm gamma

Log và mũ có độ cong cố định. **Hàm gamma** (lũy thừa) có một tham số $\gamma > 0$ điều chỉnh độ cong:

$$
g = 255 \left(\frac{f}{255}\right)^{\gamma}.
$$

Chia cho 255 đưa $f$ về $[0, 1]$, khoảng mà lũy thừa giữ nguyên hai đầu. Với $\gamma < 1$ ảnh sáng lên và vùng tối được giãn, với $\gamma > 1$ ảnh tối đi và vùng sáng được giãn, $\gamma = 1$ giữ nguyên. Màn hình cũng có đặc tính gần với $\gamma = 2{,}2$, nên giá trị trong file ảnh sRGB đã được mã hóa trước theo lũy thừa xấp xỉ $1/2{,}2$.

**Ví dụ.** Ba mức 10, 100, 200 qua các hàm:

| $f$ | log | mũ | $\gamma = 0{,}5$ | $\gamma = 2$ |
|---|---|---|---|---|
| 10 | 110 | 0 | 50 | 0 |
| 100 | 212 | 8 | 160 | 39 |
| 200 | 244 | 76 | 226 | 157 |

![Hình 1: đồ thị các hàm biến đổi mức xám. Trái: ba đường thẳng với a, b khác nhau, có đoạn bị cắt ở 0 và 255. Phải: log, mũ và gamma, tất cả đi qua (0, 0) và (255, 255).](figures/ct-curves.png)

![Hình 2: hàng trên là ảnh mặt trăng gốc, cộng 60, nhân 2 và kéo giãn theo phân vị 1% và 99%. Hàng dưới là ảnh camera với gamma 0,5 và 2, tiếp theo là phổ Fourier của ảnh đó chia tuyến tính và lấy log.](figures/ct-examples.png)

Với ảnh màu, áp $T$ riêng cho từng kênh R, G, B sẽ làm đổi tỉ lệ giữa các kênh và có thể đổi màu. Muốn giữ sắc màu thì đổi sang HSV, chỉ biến đổi kênh $V$ rồi đổi về.

## Histogram

Các hàm trên đều đòi ta chọn $a, b, f_1, f_2$ hay $\gamma$ bằng cách nhìn ảnh và thử. Để chọn $T$ tự động, ta cần biết ảnh đang dùng các mức xám ra sao. **Histogram** của ảnh là số pixel ở mỗi mức:

$$
h(v) = \#\{(x, y) : f(x, y) = v\}, \qquad v = 0, 1, \dots, L-1,
$$

trong đó $\#$ là số phần tử của tập. Gọi $n = M \cdot N$ là số pixel thì $\sum_v h(v) = n$. Chia cho $n$ được xác suất để một pixel lấy ngẫu nhiên có mức $v$:

$$
p(v) = \frac{h(v)}{n}, \qquad \sum_{v=0}^{L-1} p(v) = 1.
$$

Cộng dồn các xác suất được **hàm phân bố tích lũy** (CDF):

$$
F(v) = \sum_{u=0}^{v} p(u).
$$

$F(v)$ là tỉ lệ pixel có mức không vượt quá $v$. Nó không giảm và bằng $1$ tại $v = L - 1$.

Ảnh tối có histogram dồn bên trái, ảnh tương phản thấp có histogram nằm trong một dải hẹp. Histogram bỏ hết thông tin vị trí: xáo trộn các pixel thì $h$ không đổi.

## Cân bằng histogram

Một cách để ảnh dùng hết dải mức xám là làm cho các mức có số pixel xấp xỉ nhau. **Cân bằng histogram** (histogram equalization) tìm $T$ sao cho histogram của ảnh ra phẳng nhất có thể.

### Suy ra phép biến đổi

Trước hết coi mức xám là biến liên tục trong $[0, 1]$ với mật độ xác suất $p_f$. Cho $g = T(f)$ với $T$ tăng ngặt, khả vi, từ $[0, 1]$ vào $[0, 1]$. Các pixel có mức trong khoảng nhỏ $[f, f + df]$ được đưa đúng vào khoảng $[g, g + dg]$, nên xác suất của hai khoảng bằng nhau:

$$
p_g(g)\, dg = p_f(f)\, df \quad\Longrightarrow\quad p_g(g) = \frac{p_f(f)}{T'(f)},
$$

với $p_g$ là mật độ của mức xám ra và $T'(f) = dg/df$. Ta muốn phân bố đều, tức $p_g(g) = 1$. Thay vào được $T'(f) = p_f(f)$. Lấy tích phân hai vế với điều kiện $T(0) = 0$:

$$
T(f) = \int_0^f p_f(w)\, dw.
$$

Vậy $T$ chính là CDF của ảnh vào. Ở những mức có nhiều pixel, $p_f$ lớn nên $T$ dốc và các mức này được giãn ra. Ở những mức hiếm, $T$ gần nằm ngang và các mức bị dồn lại.

### Dạng rời rạc

Thay tích phân bằng tổng và nhân với $L - 1$ để về lại thang 0 tới 255:

$$
g_k = \mathrm{round}\Big((L-1) \sum_{j=0}^{k} \frac{n_j}{n}\Big),
$$

trong đó $n_j = h(j)$ là số pixel mức $j$ và $g_k$ là mức ra của mức vào $k$. Nếu đặt $\mathrm{cdf}(k) = \sum_{j \le k} n_j$ (số đếm) thì $g_k = \mathrm{round}\big((L-1)\, \mathrm{cdf}(k)/n\big)$.

`cv2.equalizeHist` dùng công thức hơi khác:

$$
g_k = \mathrm{round}\Big((L-1)\, \frac{\mathrm{cdf}(k) - \mathrm{cdf}_{\min}}{n - \mathrm{cdf}_{\min}}\Big),
$$

với $\mathrm{cdf}_{\min}$ là giá trị cdf tại mức tối nhất có mặt trong ảnh. Công thức đầu đưa mức tối nhất tới $(L-1)\,\mathrm{cdf}_{\min}/n$, lớn hơn 0. Công thức sau đưa nó về đúng 0, còn mức sáng nhất về $L-1$ ở cả hai. Khi mức tối nhất chỉ chứa ít pixel thì hai kết quả gần như nhau. Trên ảnh `moon`, hai kết quả lệch nhau nhiều nhất 1 mức.

### Ví dụ tính tay

Ảnh 20 pixel với $L = 8$, chỉ dùng các mức từ 2 tới 6:

| Mức $k$ | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|
| Số pixel $n_k$ | 7 | 6 | 4 | 2 | 1 |
| $\mathrm{cdf}(k)$ | 7 | 13 | 17 | 19 | 20 |
| $7 \cdot \mathrm{cdf}(k)/20$ | $2{,}45$ | $4{,}55$ | $5{,}95$ | $6{,}65$ | $7$ |
| $g_k$, công thức đầu | 2 | 5 | 6 | 7 | 7 |
| $7 \cdot (\mathrm{cdf}(k) - 7)/13$ | $0$ | $3{,}23$ | $5{,}38$ | $6{,}46$ | $7$ |
| $g_k$, công thức OpenCV | 0 | 3 | 5 | 6 | 7 |

Ảnh ra trải trên dải rộng hơn 5 mức ban đầu, nhưng histogram của nó chưa phẳng. Mọi pixel cùng một mức vào phải nhận cùng một mức ra, nên 7 pixel ở mức 2 không thể chia cho nhiều mức. Hai mức hiếm có thể bị gộp làm một, như mức 5 và 6 ở công thức đầu.

## Đặc tả histogram

Cân bằng luôn nhắm tới phân bố đều. Đôi khi ta muốn ảnh ra có một histogram cho trước, ví dụ giống một ảnh khác chụp trong điều kiện tốt. Đó là **đặc tả histogram** (histogram specification, còn gọi là histogram matching).

Cho mật độ đích $p_g$. Cân bằng ảnh vào cho $s = T(f)$ có phân bố đều. Nếu cân bằng một ảnh có phân bố đích, với hàm

$$
G(g) = \int_0^g p_g(w)\, dw,
$$

thì $z = G(g)$ cũng có phân bố đều. Vì $s$ và $z$ có cùng phân bố, ta đặt $G(g) = s$ và giải ra

$$
g = G^{-1}\big(T(f)\big).
$$

Trong trường hợp rời rạc, $G$ là hàm bậc thang và không có hàm ngược theo nghĩa chặt. Một cách chọn là lấy mức $g$ nhỏ nhất thỏa $G(g) \ge T(f)$.

**Ví dụ.** Giữ ảnh vào ở trên, với $T$ tại các mức 2 tới 6 là $0{,}35;\ 0{,}65;\ 0{,}85;\ 0{,}95;\ 1$. Histogram đích có hai đỉnh:

| Mức $g$ | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| $p_g(g)$ | $0{,}2$ | $0{,}2$ | $0{,}1$ | $0$ | $0$ | $0{,}1$ | $0{,}2$ | $0{,}2$ |
| $G(g)$ | $0{,}2$ | $0{,}4$ | $0{,}5$ | $0{,}5$ | $0{,}5$ | $0{,}6$ | $0{,}8$ | $1$ |

Mức 2 có $T = 0{,}35$, giá trị $G$ đầu tiên không nhỏ hơn nó là $G(1) = 0{,}4$, nên mức 2 thành 1. Mức 3 có $T = 0{,}65$, thành 6. Các mức 4, 5, 6 có $T > 0{,}8$ nên đều thành 7.

![Hình 3: ảnh mặt trăng gốc, sau cân bằng histogram và sau đặc tả theo histogram của ảnh camera. Cột giữa là histogram, cột phải là CDF của từng ảnh. Đường nét đứt ở hàng cuối là CDF đích của ảnh camera.](figures/ct-histogram.png)

Histogram sau đặc tả chỉ gần giống đích, do mọi pixel cùng mức vẫn phải đi cùng nhau. Phân vị 50 và 75 của ảnh ra là 155 và 201, sát với 152 và 197 của ảnh `camera`. Phân vị 25 lệch nhiều hơn, 68 so với 35.

## CLAHE

Cân bằng và đặc tả ở trên là phép **toàn cục**: một bảng tra cho cả ảnh, tính từ histogram của cả ảnh. Cách này có hai hạn chế. Thứ nhất, ở vùng nền phẳng, rất nhiều pixel nằm trong vài mức sát nhau, $p_f$ tại đó lớn nên $T$ rất dốc, và nhiễu một hai mức bị khuếch đại thành hạt thấy rõ. Thứ hai, ảnh chiếu sáng không đều cần giãn vùng tối và vùng sáng theo hai cách khác nhau, điều một hàm $T$ duy nhất không làm được.

**CLAHE** (contrast limited adaptive histogram equalization) sửa cả hai:

1. Chia ảnh thành lưới các ô, ví dụ $8 \times 8$ ô, mỗi ô có histogram và bảng tra riêng.
2. Trước khi tính CDF của một ô, cắt mọi cột histogram cao quá một ngưỡng và chia đều phần cắt được cho tất cả các mức. Độ dốc của $T$ tỉ lệ với chiều cao cột, nên giới hạn chiều cao là giới hạn mức khuếch đại.
3. Giá trị ra của một pixel là trung bình có trọng số của kết quả tra từ bốn ô gần nhất, ô càng gần trọng số càng lớn (nội suy song tuyến tính), để không lộ đường ranh giữa các ô.

Trong OpenCV, tham số `clipLimit` là ngưỡng tính theo bội số của chiều cao cột trung bình (số pixel của ô chia 256). `clipLimit` càng lớn thì kết quả càng gần cân bằng thích nghi không giới hạn, tương phản mạnh và nhiễu nhiều.

![Hình 4: ảnh mặt trăng gốc, cân bằng toàn cục và CLAHE (clipLimit 2, lưới 8×8). Hàng dưới phóng to cùng một vùng nền phẳng, nơi cân bằng toàn cục tạo ra hạt rất rõ.](figures/ct-clahe.png)

Đo độ lệch chuẩn trên một mảng nền phẳng $40 \times 40$ của ảnh `moon` (xem [code](#cân-bằng-toàn-cục-và-clahe)): ảnh gốc $1{,}5$, sau cân bằng toàn cục $25{,}5$, sau CLAHE $3{,}9$. Trên mảng này cân bằng toàn cục khuếch đại dao động lên khoảng 17,5 lần, CLAHE khoảng 2,7 lần.

## Code Python

### Thư viện và kiểu dữ liệu

Ảnh vào là `data.moon()` (phần lớn pixel nằm trong dải hẹp) và `data.camera()`, đều là ảnh xám `uint8`. Bảng tra là mảng `uint8` shape `(256,)`, áp lên ảnh bằng cách dùng ảnh làm chỉ số: `lut[img]` trả về mảng cùng shape với `img`.

```python
import numpy as np
import cv2
from skimage import data

moon = data.moon()
print(moon.shape, moon.dtype, moon.min(), moon.max(), np.percentile(moon, [1, 99]))
```

Kết quả:

```text
(512, 512) uint8 0 255 [ 58. 141.]
```

- `np.percentile(moon, [1, 99])`: hai mức mà 1% và 99% số pixel nằm dưới.

### Biến đổi tuyến tính

```python
def to_uint8(x):
    return np.clip(np.rint(x), 0, 255).astype(np.uint8)

f = np.arange(256, dtype=np.float64)

def stretch_lut(f1, f2, g1=0, g2=255):
    return to_uint8((g2 - g1) / (f2 - f1) * (f - f1) + g1)

f1, f2 = np.percentile(moon, [1, 99])
out = stretch_lut(f1, f2)[moon]
print(stretch_lut(60, 180)[[30, 90, 200]], out.min(), out.max())

a = np.full((1, 3), 200, np.uint8)
b = np.full((1, 3), 100, np.uint8)
print(a + b, cv2.add(a, b))
```

Kết quả:

```text
[  0  64 255] 0 255
[[44 44 44]] [[255 255 255]]
```

- `np.rint`: làm tròn tới số nguyên gần nhất. `np.clip(x, 0, 255)`: cắt về $[0, 255]$.
- `lut[[30, 90, 200]]`: đọc cùng lúc ba mức trong bảng.
- `np.full((1, 3), 200, np.uint8)`: mảng $1 \times 3$ toàn giá trị 200.

### Biến đổi phi tuyến

```python
c = 255 / np.log(256)
luts = {
    "log": to_uint8(c * np.log1p(f)),
    "mũ": to_uint8(np.expm1(f / c)),
    "gamma 0.5": to_uint8(255 * (f / 255) ** 0.5),
    "gamma 2": to_uint8(255 * (f / 255) ** 2),
}
for name, lut in luts.items():
    print(f"{name:<10}", lut[[10, 100, 200]], "| hai đầu:", lut[0], lut[255])
print("khớp cv2.LUT:", np.array_equal(cv2.LUT(moon, luts["log"]), luts["log"][moon]))
```

Kết quả:

```text
log        [110 212 244] | hai đầu: 0 255
mũ         [ 0  8 76] | hai đầu: 0 255
gamma 0.5  [ 50 160 226] | hai đầu: 0 255
gamma 2    [  0  39 157] | hai đầu: 0 255
khớp cv2.LUT: True
```

- `np.log1p(f)`: $\ln(1 + f)$. `np.expm1(x)`: $e^{x} - 1$.
- `cv2.LUT(img, lut)`: áp bảng tra, cho cùng kết quả với `lut[img]`.
- `np.array_equal`: `True` nếu hai mảng cùng shape và bằng nhau từng phần tử.

### Cân bằng histogram

```python
def equalize_lut(img, shift=True):
    hist = np.bincount(img.ravel(), minlength=256)
    cdf = np.cumsum(hist)
    cdf_min = cdf[hist > 0][0] if shift else 0
    if img.size == cdf_min:                 # ảnh chỉ có một mức
        return np.arange(256, dtype=np.uint8)
    return to_uint8((cdf - cdf_min) * 255 / (img.size - cdf_min))

mine = equalize_lut(moon)[moon]
ref = cv2.equalizeHist(moon)
print("giống cv2.equalizeHist:", np.array_equal(mine, ref))
plain = equalize_lut(moon, shift=False)[moon]
print("mức nhỏ nhất:", plain.min(), mine.min())
print("sai khác lớn nhất giữa hai công thức:", np.abs(plain.astype(int) - mine).max())
```

Kết quả:

```text
giống cv2.equalizeHist: True
mức nhỏ nhất: 0 0
sai khác lớn nhất giữa hai công thức: 1
```

- `np.bincount(..., minlength=256)`: số pixel ở mỗi mức, đủ 256 phần tử.
- `np.cumsum`: tổng dồn. `cdf[hist > 0][0]`: cdf tại mức đầu tiên có pixel.
- `shift=False`: công thức không trừ $\mathrm{cdf}_{\min}$.

Kiểm tra lại ví dụ tính tay:

```python
levels = np.repeat([2, 3, 4, 5, 6], [7, 6, 4, 2, 1])
cdf = np.cumsum(np.bincount(levels, minlength=8))
present = [2, 3, 4, 5, 6]
print(np.rint(7 * cdf / 20).astype(int)[present])
print(np.rint(7 * (cdf - 7) / 13).astype(int)[present])
```

Kết quả:

```text
[2 5 6 7 7]
[0 3 5 6 7]
```

- `np.repeat(giá_trị, số_lần)`: tạo mảng 20 pixel đúng theo bảng.

### Đặc tả histogram

```python
target = np.array([4, 4, 2, 0, 0, 2, 4, 4])
G = np.cumsum(target) / target.sum()
T = cdf / levels.size
print(np.searchsorted(G, T)[present])

def match_lut(src, ref_img):
    T = np.cumsum(np.bincount(src.ravel(), minlength=256)) / src.size
    G = np.cumsum(np.bincount(ref_img.ravel(), minlength=256)) / ref_img.size
    return np.searchsorted(G, T).astype(np.uint8)

camera = data.camera()
matched = match_lut(moon, camera)[moon]
for name, img in [("moon", moon), ("camera", camera), ("matched", matched)]:
    print(f"{name:<8} phân vị 25, 50, 75:", np.percentile(img, [25, 50, 75]))
```

Kết quả:

```text
[1 6 7 7 7]
moon     phân vị 25, 50, 75: [110. 113. 117.]
camera   phân vị 25, 50, 75: [ 35. 152. 197.]
matched  phân vị 25, 50, 75: [ 68. 155. 201.]
```

- `np.searchsorted(G, T)`: với mỗi giá trị trong `T`, trả về chỉ số nhỏ nhất $g$ có $G(g) \ge T$. `G` phải không giảm.

### Cân bằng toàn cục và CLAHE

```python
glob = cv2.equalizeHist(moon)
clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
local = clahe.apply(moon)

patch = (slice(460, 500), slice(360, 400))
for name, img in [("gốc", moon), ("toàn cục", glob), ("CLAHE", local)]:
    print(f"{name:<9} độ lệch chuẩn nền: {img[patch].std():.1f}")
```

Kết quả:

```text
gốc       độ lệch chuẩn nền: 1.5
toàn cục  độ lệch chuẩn nền: 25.5
CLAHE     độ lệch chuẩn nền: 3.9
```

- `cv2.createCLAHE(...)`: tạo đối tượng CLAHE, `.apply(img)` chạy trên ảnh `uint8` một kênh.
- `patch`: cặp slice (hàng, cột) chọn một mảng nền phẳng.

## Dễ nhầm

- Tính `img + 50` trên `uint8` làm vùng sáng quay về tối.
- `cv2.convertScaleAbs(img, alpha=a, beta=b)` lấy trị tuyệt đối trước khi cắt, nên $a f + b = -30$ thành 30 thay vì 0.
- Áp gamma thẳng lên giá trị 0 tới 255 mà không chia 255 thì gần như mọi pixel bị bão hòa khi $\gamma > 1$.
- Cân bằng từng kênh R, G, B riêng rẽ làm lệch màu.
- Cân bằng histogram không thêm thông tin vào ảnh. Số mức xám khác nhau ở ảnh ra không thể nhiều hơn ảnh vào.

## Bài tiếp theo

Các phép trong bài này đổi giá trị pixel và giữ nguyên vị trí. Biến đổi hình học và nội suy làm việc còn lại: di chuyển pixel tới vị trí mới.

## Tham khảo

- Lý Quốc Ngọc, bài giảng *Digital Image & Video Processing*, chương 3.
- R. C. Gonzalez, R. E. Woods, *Digital Image Processing*, chương 3.
- K. Zuiderveld, *Contrast Limited Adaptive Histogram Equalization*, Graphics Gems IV, 1994.
- Tài liệu OpenCV: *Histogram Equalization*, `cv2.createCLAHE`.
- Code vẽ hình: `figures/ct_figures.py`.
