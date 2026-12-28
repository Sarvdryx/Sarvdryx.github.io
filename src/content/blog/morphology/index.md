---
title: 'Phép toán hình thái: co, giãn, mở và đóng'
date: '2026-12-28'
summary: 'Phần tử cấu trúc, phép co, giãn, mở, đóng, gradient hình thái và top-hat: mỗi phép là gì, dùng để làm gì, công thức và ví dụ, áp dụng để dọn ảnh đồng xu.'
lessons:
- morphology
tags:
- xử lý ảnh
- hình thái học
- morphology
- opencv
lang: vi
---

> **Bài này trả lời:** làm sao xóa đốm, lấp lỗ trong ảnh nhị phân mà giữ được hình dạng đối tượng?
>
> **Nên đọc trước:** Phân ngưỡng ảnh.

## Phép toán hình thái

**Phép toán hình thái** (morphological operation) thay đổi hình dạng của các vùng trắng trong ảnh nhị phân, bằng cách xét mỗi pixel cùng các pixel xung quanh nó.

Nó dùng để sửa ảnh sau khi phân ngưỡng: xóa đốm nhỏ, lấp lỗ, tách hai vật dính nhau hoặc nối các đoạn bị đứt. Ảnh đồng xu ở bài trước còn đúng hai lỗi loại này, vài đốm trắng trên nền và nhiều lỗ đen trong đồng xu.

Cả bài dựa trên hai phép cơ bản là co và giãn. Phép mở và phép đóng là hai cách ghép chúng lại.

### Phần tử cấu trúc

**Phần tử cấu trúc** (structuring element) $B$ quy định những pixel nào được coi là xung quanh. Nó giống cửa sổ trong lọc không gian, nhưng có hình dạng tùy chọn và không có trọng số: mỗi vị trí chỉ thuộc hoặc không thuộc $B$.

![Hình 1: ba phần tử cấu trúc cỡ 5×5 hay dùng. Ô màu thuộc B, ô có viền đậm là tâm.](figures/morphology-elements.png)

## Phép co

**Phép co** (erosion) thu nhỏ vùng trắng. Pixel ra là trắng chỉ khi đặt tâm $B$ tại đó thì mọi pixel thuộc $B$ đều trắng.

Phép này xóa các đốm nhỏ hơn $B$ và tách hai vật nối nhau bằng một cầu mảnh. Đổi lại, mọi vật đều bị mỏng đi một lớp.

Với $B$ là tập các độ dời $(i, j)$ tính từ tâm, phép co lấy giá trị nhỏ nhất:

$$
(f \ominus B)(x, y) = \min_{(i, j) \in B} f(x + i,\ y + j).
$$

Trên ảnh chỉ có $0$ và $255$, giá trị nhỏ nhất bằng $255$ đúng khi mọi pixel trong $B$ đều trắng. Công thức này cũng dùng được cho ảnh xám, khi đó nó làm ảnh tối đi và xóa các chấm sáng nhỏ.

## Phép giãn

**Phép giãn** (dilation) mở rộng vùng trắng. Pixel ra là trắng khi có ít nhất một pixel thuộc $B$ là trắng.

Phép này lấp các lỗ nhỏ hơn $B$ và nối các đoạn bị đứt. Đổi lại, mọi vật đều dày thêm một lớp, kể cả đốm nhiễu.

$$
(f \oplus B)(x, y) = \max_{(i, j) \in B} f(x - i,\ y - j).
$$

Dấu trừ không làm thay đổi kết quả khi $B$ đối xứng qua tâm, như ba phần tử ở hình 1.

![Hình 2: phép co và phép giãn với B là hình vuông 3×3. Ô xanh là pixel trắng của ảnh. Ô nhạt có viền đứt là phần bị mất sau khi co, ô cam là phần thêm vào sau khi giãn.](figures/morphology-basic.png)

**Ví dụ trên ảnh xám.** Một hàng pixel có một đỉnh sáng $80$ và một điểm tối $2$, $B$ gồm ba ô ngang. Ở hai đầu chỉ lấy các pixel nằm trong ảnh:

| $f$ | 10 | 12 | 80 | 11 | 13 | 12 | 2 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|
| Co | 10 | 10 | 11 | 11 | 11 | 2 | 2 | 2 | 11 |
| Giãn | 12 | 80 | 80 | 80 | 13 | 13 | 12 | 12 | 12 |

Phép co xóa đỉnh $80$ nhưng làm điểm tối $2$ rộng ra. Phép giãn thì ngược lại.

## Phép mở

**Phép mở** (opening) là co rồi giãn với cùng phần tử cấu trúc:

$$
f \circ B = (f \ominus B) \oplus B.
$$

Nó dùng để xóa đốm trắng mà không làm vật nhỏ đi. Phép co xóa hẳn những vùng không chứa nổi $B$. Những vùng còn lại bị mỏng đi một lớp, và phép giãn trả lại lớp đó. Góc nhọn và những chỗ hẹp hơn $B$ thì không được trả lại, nên vật có thể bị bo góc.

## Phép đóng

**Phép đóng** (closing) là giãn rồi co với cùng phần tử cấu trúc:

$$
f \bullet B = (f \oplus B) \ominus B.
$$

Nó dùng để lấp lỗ đen và nối khe hẹp mà không làm vật to ra. Phép giãn lấp kín những lỗ không chứa nổi $B$. Những vùng trắng dày thêm một lớp, và phép co bỏ lớp đó đi.

![Hình 3: hàng trên là phép mở, đốm trắng biến mất ở bước co và không quay lại. Hàng dưới là phép đóng, lỗ đen được lấp ở bước giãn và không mở ra lại.](figures/morphology-open-close.png)

**Ví dụ trên ảnh xám.** Cùng hàng pixel ở trên:

| $f$ | 10 | 12 | 80 | 11 | 13 | 12 | 2 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|
| Mở | 10 | 11 | **11** | 11 | 11 | 11 | 2 | 11 | 11 |
| Đóng | 12 | 12 | 80 | 13 | 13 | 12 | **12** | 12 | 12 |

Phép mở cắt đỉnh $80$ và giữ điểm tối. Phép đóng lấp điểm tối $2$ và giữ đỉnh.

### Tính chất của phép mở và phép đóng

- Phép mở chỉ bớt đi, phép đóng chỉ thêm vào: $f \circ B \le f \le f \bullet B$ tại mọi pixel.
- Làm lại lần thứ hai với cùng $B$ không đổi gì thêm: $(f \circ B) \circ B = f \circ B$, và phép đóng cũng vậy. Muốn tác động mạnh hơn thì phải tăng cỡ của $B$.
- Mở vùng trắng tương đương với đóng vùng đen. Với $B$ đối xứng, đóng $f$ bằng cách lấy âm bản, mở, rồi lấy âm bản lần nữa.

## Dọn ảnh đồng xu

Ảnh đồng xu sau phân ngưỡng cần cả hai việc: lấp lỗ bằng phép đóng và xóa đốm bằng phép mở. Dùng phần tử elip $5 \times 5$ và đếm số vùng trắng cùng số pixel nằm trong lỗ:

| Cách làm | Số vùng trắng | Số pixel lỗ |
|---|---|---|
| Sau phân ngưỡng | 32 | 1830 |
| Chỉ mở | 30 | 839 |
| Chỉ đóng | 29 | 0 |
| Mở rồi đóng | 27 | 626 |
| Đóng rồi mở | **24** | **0** |

![Hình 4: ảnh đồng xu sau phân ngưỡng, sau phép đóng, và sau đóng rồi mở. Hàng dưới phóng to vùng trong khung cam.](figures/morphology-clean.png)

Đóng rồi mở cho đúng 24 vùng, bằng số đồng xu, và không còn lỗ. Thứ tự ngược lại kém hơn vì phép mở làm các lỗ trong đồng xu rộng ra trước, và phép đóng sau đó không lấp lại được hết. Với ảnh có nhiều đốm nhiễu nằm sát nhau thì nên mở trước, nếu không phép đóng sẽ nối các đốm thành mảng lớn.

## Chọn phần tử cấu trúc

**Cỡ** phải lớn hơn lỗi cần sửa, nhỏ hơn vật cần giữ và nhỏ hơn khoảng cách giữa các vật. Kết quả đóng rồi mở với phần tử elip cỡ $k$:

| $k$ | 3 | 5 | 7 | 9 | 15 |
|---|---|---|---|---|---|
| Số vùng trắng | 24 | 24 | 24 | 23 | 21 |
| Số pixel lỗ | 231 | 0 | 0 | 0 | 0 |

Cỡ 3 chưa lấp hết lỗ. Từ cỡ 9, phép đóng nối hai đồng xu nằm gần nhau thành một. Ta chọn 5.

**Hình dạng** nên giống vật cần giữ:

- Elip cho vật tròn.
- Hình chữ nhật cho vật có cạnh thẳng ngang dọc.
- Một hàng $1 \times k$ để chỉ giữ các đường ngang, một cột $k \times 1$ để chỉ giữ các đường dọc.

Phép mở xét hình dạng chứ không xét diện tích. Với phần tử vuông $3 \times 3$, một đường thẳng dày 1 pixel, dài 13 pixel bị xóa hoàn toàn, còn một khối $3 \times 3$ chỉ có 9 pixel được giữ nguyên.

## Các phép ghép khác

### Gradient hình thái

**Gradient hình thái** là hiệu của ảnh giãn và ảnh co. Nó cho đường viền của vật trên ảnh nhị phân, và cho biết nơi mức xám thay đổi mạnh trên ảnh xám:

$$
(f \oplus B) - (f \ominus B).
$$

Khác với gradient trong bài Phát hiện cạnh, nó không cho biết hướng của cạnh.

### Top-hat và black-hat

**Top-hat** là ảnh gốc trừ đi ảnh mở. Nó lấy ra các vật sáng nhỏ hơn $B$ và bỏ phần nền thay đổi chậm:

$$
f - (f \circ B).
$$

Khi $B$ lớn hơn mọi vật, phép mở xóa hết vật và chỉ còn nền, nên hiệu là các vật trên nền gần bằng $0$. Đây là cách thứ ba để xử lý ánh sáng không đều, bên cạnh hai cách ở bài trước. Trên ảnh `coins`, top-hat với elip cỡ $101$, rồi Otsu, rồi đóng và mở cỡ $5$ cũng cho 24 vùng.

**Black-hat** là ảnh đóng trừ đi ảnh gốc, $(f \bullet B) - f$. Nó lấy ra các vật tối nhỏ hơn $B$ trên nền sáng, như chữ trên trang giấy có bóng.

![Hình 5: gradient hình thái của ảnh đồng xu đã dọn, nền ước lượng bằng phép mở cỡ 101, và kết quả top-hat có nền gần đen đều.](figures/morphology-tophat.png)

## Code Python

### Thư viện và kiểu dữ liệu

Ảnh nhị phân là mảng `uint8` chỉ chứa 0 và 255. Phần tử cấu trúc là mảng `uint8` cỡ `(k, k)` chứa 0 và 1. `ndimage.binary_fill_holes` của SciPy được dùng để đếm pixel lỗ.

```python
import numpy as np
import cv2
from numpy.lib.stride_tricks import sliding_window_view
from scipy import ndimage
from skimage import data

img = data.coins()
bg = cv2.GaussianBlur(img.astype(np.float32), (0, 0), 30)
norm = np.clip(np.rint(img / bg * bg.mean()), 0, 255).astype(np.uint8)
_, binary = cv2.threshold(norm, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
print(binary.shape, binary.dtype, np.unique(binary))
```

Kết quả:

```text
(303, 384) uint8 [  0 255]
```

- Bốn dòng sau khi đọc ảnh lặp lại bước chia nền rồi Otsu của bài trước.

### Tạo phần tử cấu trúc

```python
square = cv2.getStructuringElement(cv2.MORPH_RECT, (3, 3))
cross = cv2.getStructuringElement(cv2.MORPH_CROSS, (3, 3))
disk = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
print(disk)
```

Kết quả:

```text
[[0 0 1 0 0]
 [1 1 1 1 1]
 [1 1 1 1 1]
 [1 1 1 1 1]
 [0 0 1 0 0]]
```

- `cv2.getStructuringElement(hình, (rộng, cao))`: tạo phần tử cấu trúc, tâm ở giữa.

### Co và giãn

```python
def morph(f, B, reduce, border):
    ry, rx = B.shape[0] // 2, B.shape[1] // 2
    padded = np.pad(f, ((ry, ry), (rx, rx)), constant_values=border)
    windows = sliding_window_view(padded, B.shape)
    return reduce(windows[..., B.astype(bool)], axis=-1)

def erode(f, B):
    return morph(f, B, np.min, 255)

def dilate(f, B):
    return morph(f, B[::-1, ::-1], np.max, 0)

def opening(f, B):
    return dilate(erode(f, B), B)

def closing(f, B):
    return erode(dilate(f, B), B)
```

- `sliding_window_view(padded, B.shape)`: mảng `(cao, rộng, k, k)`, mỗi vị trí là một cửa sổ.
- `windows[..., mặt_nạ]`: `...` giữ hai chiều đầu, mặt nạ bool chỉ lấy các ô thuộc $B$, được mảng `(cao, rộng, số_ô)`.
- `B[::-1, ::-1]`: lật $B$ qua tâm, ứng với dấu trừ trong định nghĩa phép giãn.
- `border`: giá trị của phần nằm ngoài ảnh, $255$ khi co và $0$ khi giãn. Hai giá trị này không bao giờ thắng khi lấy min hoặc max, nên kết quả ở mép chỉ phụ thuộc các pixel thật. OpenCV cũng làm vậy.
- `reduce` là hàm được truyền vào như một tham số: `np.min` hoặc `np.max`.

### Ví dụ một chiều

```python
row = np.array([[10, 12, 80, 11, 13, 12, 2, 11, 12]], np.uint8)
line = np.ones((1, 3), np.uint8)
for name, op in [("co", erode), ("giãn", dilate), ("mở", opening), ("đóng", closing)]:
    print(f"{name:<5}", op(row, line)[0])
```

Kết quả:

```text
co    [10 10 11 11 11  2  2  2 11]
giãn  [12 80 80 80 13 13 12 12 12]
mở    [10 11 11 11 11 11  2 11 11]
đóng  [12 12 80 13 13 12 12 12 12]
```

- `np.ones((1, 3))`: phần tử cấu trúc 1 hàng, 3 cột.

### So với OpenCV

```python
for B in [square, cross, disk]:
    pairs = [
        (erode(img, B), cv2.erode(img, B)),
        (dilate(img, B), cv2.dilate(img, B)),
        (opening(img, B), cv2.morphologyEx(img, cv2.MORPH_OPEN, B)),
        (closing(img, B), cv2.morphologyEx(img, cv2.MORPH_CLOSE, B)),
    ]
    print(B.shape, [np.array_equal(a, b) for a, b in pairs])
```

Kết quả:

```text
(3, 3) [True, True, True, True]
(3, 3) [True, True, True, True]
(5, 5) [True, True, True, True]
```

- `cv2.morphologyEx(ảnh, phép, B)`: phép ghép, chọn bằng cờ `MORPH_OPEN`, `MORPH_CLOSE`, `MORPH_GRADIENT`, `MORPH_TOPHAT`, `MORPH_BLACKHAT`.
- Ta so trên ảnh xám, nên hàm tự viết đúng cho cả ảnh xám và ảnh nhị phân.

### Kiểm chứng tính chất

```python
o, c = opening(img, disk), closing(img, disk)
print("mở <= gốc <= đóng:", bool(np.all(o <= img)), bool(np.all(img <= c)))
print("lũy đẳng         :", np.array_equal(opening(o, disk), o), np.array_equal(closing(c, disk), c))
print("đối ngẫu         :", np.array_equal(c, 255 - opening(255 - img, disk)))
```

Kết quả:

```text
mở <= gốc <= đóng: True True
lũy đẳng         : True True
đối ngẫu         : True
```

- `np.all`: đúng khi mọi phần tử đúng.
- `255 - img`: ảnh âm bản, đóng vai phần bù.

### Dọn mặt nạ đồng xu

```python
def count(b):
    n_regions = cv2.connectedComponents(b, connectivity=8)[0] - 1
    holes = ndimage.binary_fill_holes(b > 0).sum() - (b > 0).sum()
    return n_regions, int(holes)

results = {
    "phân ngưỡng": binary,
    "chỉ mở": opening(binary, disk),
    "chỉ đóng": closing(binary, disk),
    "mở rồi đóng": closing(opening(binary, disk), disk),
    "đóng rồi mở": opening(closing(binary, disk), disk),
}
for name, b in results.items():
    print(f"{name:<12}", count(b))
clean = results["đóng rồi mở"]
```

Kết quả:

```text
phân ngưỡng  (32, 1830)
chỉ mở       (30, 839)
chỉ đóng     (29, 0)
mở rồi đóng  (27, 626)
đóng rồi mở  (24, 0)
```

- `cv2.connectedComponents`: đếm số vùng liền nhau, tính cả nền. Thuật toán được trình bày ở bài sau.
- `binary_fill_holes`: lấp mọi lỗ, lấy hiệu số pixel trắng trước và sau được số pixel lỗ.

### Kích thước và hình dạng

```python
for k in [3, 5, 7, 9, 15]:
    B = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))
    print(f"k={k:<3}", count(opening(closing(binary, B), B)))

shapes = {name: np.zeros((15, 19), np.uint8) for name in ["đốm", "khối 3", "khối 5", "đường"]}
shapes["đốm"][7, 9] = 255
shapes["khối 3"][6:9, 8:11] = 255
shapes["khối 5"][5:10, 7:12] = 255
shapes["đường"][7, 3:16] = 255

kernels = [cv2.getStructuringElement(cv2.MORPH_RECT, (k, k)) for k in [3, 5, 7]] + [cross]
for name, s in shapes.items():
    print(f"{name:<6}", int((s > 0).sum()), "->", [int((opening(s, B) > 0).sum()) for B in kernels])
```

Kết quả:

```text
k=3   (24, 231)
k=5   (24, 0)
k=7   (24, 0)
k=9   (23, 0)
k=15  (21, 0)
đốm    1 -> [0, 0, 0, 0]
khối 3 9 -> [9, 0, 0, 5]
khối 5 25 -> [25, 25, 0, 21]
đường  13 -> [0, 0, 0, 0]
```

- Mỗi dòng cuối ghi số pixel ban đầu và số pixel còn lại sau phép mở với phần tử vuông cỡ 3, 5, 7 và chữ thập cỡ 3.
- `shapes["khối 5"][5:10, 7:12] = 255`: tô trắng hàng 5 đến 9, cột 7 đến 11.

### Gradient và top-hat

```python
gradient = dilate(img, square) - erode(img, square)
print("gradient khớp:", np.array_equal(gradient, cv2.morphologyEx(img, cv2.MORPH_GRADIENT, square)))

for k in [31, 101]:
    big = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))
    tophat = cv2.morphologyEx(img, cv2.MORPH_TOPHAT, big)
    _, bt = cv2.threshold(tophat, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    bt = opening(closing(bt, disk), disk)
    print(f"top-hat k={k:<4}", count(bt)[0], "vùng,", int((bt > 0).sum()), "pixel trắng")
```

Kết quả:

```text
gradient khớp: True
top-hat k=31   24 vùng, 35319 pixel trắng
top-hat k=101  24 vùng, 38389 pixel trắng
```

- `dilate(...) - erode(...)`: phép trừ trên `uint8` không bị tràn vì ảnh giãn luôn lớn hơn hoặc bằng ảnh co.
- Với $k$ lớn, hàm `erode` tự viết ở trên tốn bộ nhớ vì gom cả $k^2$ giá trị, nên đoạn top-hat dùng OpenCV.

## Dễ nhầm

- Phép toán tác động lên vùng **trắng**. Đối tượng tối trên nền sáng mà không đảo ảnh trước thì "mở" sẽ có tác dụng như lấp lỗ của đối tượng.
- Hai lần phép mở $3 \times 3$ không bằng một lần $5 \times 5$, vì phép mở lũy đẳng. Trong OpenCV, `MORPH_OPEN` với `iterations=2` là co hai lần rồi giãn hai lần, khác với gọi phép mở hai lần.
- `cv2.dilate` không lật phần tử cấu trúc. Với $B$ không đối xứng, kết quả khác định nghĩa $A \oplus B$ ở trên, cần truyền `B[::-1, ::-1]`. Nếu tâm của $B$ không nằm chính giữa thì phải đổi cả `anchor` theo.
- `getStructuringElement` với `MORPH_ELLIPSE` cỡ nhỏ không tròn hẳn. Cỡ $3$ cho ra hình chữ thập.
- Trừ hai ảnh `uint8` theo thứ tự sai, ví dụ ảnh co trừ ảnh gốc, sẽ tràn số thành giá trị lớn.

## Bài tiếp theo

Ảnh đã sạch nhưng mới chỉ là các pixel trắng và đen. Để biết mỗi pixel thuộc đồng xu nào, ta cần thành phần liên thông.

## Tham khảo

- R. C. Gonzalez, R. E. Woods, *Digital Image Processing*, chương 9.
- J. Serra, *Image Analysis and Mathematical Morphology*, 1982.
- Tài liệu OpenCV, [Morphological Transformations](https://docs.opencv.org/4.x/d9/d61/tutorial_py_morphological_ops.html).
- Code vẽ hình: `figures/morphology_figures.py`.
