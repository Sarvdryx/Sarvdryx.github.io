---
title: 'Phép toán hình thái: co, giãn, mở và đóng'
date: '2026-12-28'
summary: Phép co, giãn, mở và đóng trên ảnh nhị phân và ảnh xám, cách chọn phần tử cấu trúc, gradient hình thái và top-hat, áp dụng để dọn ảnh đồng xu.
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

## Phần tử cấu trúc

Ở bài trước, chia nền rồi dùng Otsu cho ảnh đồng xu một ảnh nhị phân còn hai lỗi: vài đốm trắng nhỏ trên nền và nhiều lỗ đen bên trong đồng xu. Ngưỡng xét từng pixel theo giá trị của nó, nên không biết một pixel trắng nằm lẻ loi hay nằm giữa một đồng xu. **Phép toán hình thái** (morphology) quyết định lại mỗi pixel dựa trên các pixel xung quanh.

Vùng "xung quanh" được mô tả bằng **phần tử cấu trúc** (structuring element) $B$, một tập nhỏ các độ dời $(i, j)$ tính từ tâm. Vai trò của nó giống kernel trong lọc ảnh, nhưng không có trọng số: một vị trí chỉ thuộc hoặc không thuộc $B$. Ba hình thường dùng, cỡ $5 \times 5$:

$$
\text{vuông: } \begin{bmatrix} 1&1&1&1&1 \\ 1&1&1&1&1 \\ 1&1&1&1&1 \\ 1&1&1&1&1 \\ 1&1&1&1&1 \end{bmatrix} \quad \text{chữ thập: } \begin{bmatrix} 0&0&1&0&0 \\ 0&0&1&0&0 \\ 1&1&1&1&1 \\ 0&0&1&0&0 \\ 0&0&1&0&0 \end{bmatrix} \quad \text{elip: } \begin{bmatrix} 0&0&1&0&0 \\ 1&1&1&1&1 \\ 1&1&1&1&1 \\ 1&1&1&1&1 \\ 0&0&1&0&0 \end{bmatrix}
$$

## Phép co và phép giãn

### Định nghĩa trên tập hợp

Xem ảnh nhị phân là tập $A$ gồm tọa độ các pixel trắng. Ký hiệu $B_z = \{b + z : b \in B\}$ là phần tử cấu trúc $B$ dời tới điểm $z$.

**Phép co** (erosion) giữ lại các điểm $z$ mà khi đặt tâm $B$ tại đó thì $B$ nằm trọn trong $A$:

$$
A \ominus B = \{z : B_z \subseteq A\}.
$$

**Phép giãn** (dilation) là tập mọi tổng của một điểm thuộc $A$ và một độ dời thuộc $B$, tức là đặt một bản sao của $B$ lên mỗi pixel trắng rồi lấy hợp:

$$
A \oplus B = \{a + b : a \in A,\ b \in B\}.
$$

Với $B$ chứa tâm, phép co làm vùng trắng nhỏ đi và phép giãn làm vùng trắng lớn lên.

**Ví dụ.** $B$ là hình vuông $3 \times 3$. Ảnh $A$ có một khối trắng $4 \times 3$ và một đốm một pixel:

$$
A = \begin{bmatrix} 0&0&0&0&0&0&0 \\ 0&1&1&1&1&0&0 \\ 0&1&1&1&1&0&1 \\ 0&1&1&1&1&0&0 \\ 0&0&0&0&0&0&0 \end{bmatrix}, \qquad A \ominus B = \begin{bmatrix} 0&0&0&0&0&0&0 \\ 0&0&0&0&0&0&0 \\ 0&0&1&1&0&0&0 \\ 0&0&0&0&0&0&0 \\ 0&0&0&0&0&0&0 \end{bmatrix}.
$$

Chỉ hai vị trí đặt được trọn ô vuông $3 \times 3$ vào khối trắng. Đốm biến mất vì quanh nó toàn số 0. Giãn kết quả này bằng cùng $B$ được lại đúng khối $4 \times 3$, còn đốm không quay lại.

### Định nghĩa trên ảnh xám

Với ảnh xám $f$, "nằm trọn trong $A$" được thay bằng giá trị nhỏ nhất, "chạm vào $A$" được thay bằng giá trị lớn nhất:

$$
(f \ominus B)(x, y) = \min_{(i, j) \in B} f(x + i, y + j), \qquad (f \oplus B)(x, y) = \max_{(i, j) \in B} f(x - i, y - j).
$$

Trên ảnh chỉ có hai giá trị 0 và 255, min bằng 255 đúng khi mọi pixel trong $B$ đều trắng, nên hai định nghĩa trùng nhau. Dấu trừ trong phép giãn đến từ $a + b = z$, tức là $a = z - b$. Với phần tử đối xứng qua tâm, như ba hình ở trên, dấu này không làm thay đổi kết quả.

**Ví dụ.** Một hàng pixel, $B$ gồm ba ô ngang, ở hai đầu chỉ lấy các pixel nằm trong ảnh:

| Vị trí | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|---|
| $f$ | 10 | 12 | 80 | 11 | 13 | 12 | 2 | 11 | 12 |
| co (min) | 10 | 10 | 11 | 11 | 11 | 2 | 2 | 2 | 11 |
| giãn (max) | 12 | 80 | 80 | 80 | 13 | 13 | 12 | 12 | 12 |

Phép co làm mất đỉnh sáng $80$ nhưng lan rộng điểm tối $2$. Phép giãn thì ngược lại.

## Phép mở và phép đóng

### Định nghĩa

Co và giãn đều làm đổi kích thước đối tượng. Thực hiện lần lượt cả hai thì kích thước được trả lại gần như cũ. **Phép mở** (opening) là co rồi giãn, **phép đóng** (closing) là giãn rồi co:

$$
A \circ B = (A \ominus B) \oplus B, \qquad A \bullet B = (A \oplus B) \ominus B.
$$

Phép mở xóa các phần trắng không chứa nổi $B$. Phép đóng lấp các phần đen không chứa nổi $B$. Áp dụng cho hàng pixel ở trên:

| Vị trí | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|---|
| $f$ | 10 | 12 | 80 | 11 | 13 | 12 | 2 | 11 | 12 |
| mở | 10 | 11 | 11 | 11 | 11 | 11 | 2 | 11 | 11 |
| đóng | 12 | 12 | 80 | 13 | 13 | 12 | 12 | 12 | 12 |

Phép mở cắt đỉnh $80$ và giữ nguyên chỗ trũng $2$. Phép đóng lấp chỗ trũng thành $12$ và giữ đỉnh.

### Tính chất

**Mở không lớn hơn ảnh gốc, đóng không nhỏ hơn.** Lấy $z \in A \circ B$. Theo định nghĩa phép giãn, $z = a + b$ với $a \in A \ominus B$ và $b \in B$. Vì $a \in A \ominus B$ nên $B_a \subseteq A$, do đó $z = a + b \in A$. Vậy $A \circ B \subseteq A$. Với phép đóng, lấy $a \in A$: mọi điểm $a + b$ đều thuộc $A \oplus B$, tức là $B_a \subseteq A \oplus B$, nên $a \in A \bullet B$. Trên ảnh xám hai tính chất này là $f \circ B \le f \le f \bullet B$ tại mọi pixel.

**Lũy đẳng.** $(A \circ B) \circ B = A \circ B$ và $(A \bullet B) \bullet B = A \bullet B$. Chạy phép mở lần thứ hai với cùng $B$ không đổi gì thêm. Muốn tác động mạnh hơn thì phải tăng kích thước $B$.

**Đối ngẫu.** Ký hiệu $A^c$ là phần bù (các pixel đen) và $\hat{B} = \{-b : b \in B\}$. Một điểm $z$ không thuộc $A \ominus B$ khi có $b \in B$ sao cho $z + b \in A^c$, tức là $z = c + (-b)$ với $c \in A^c$. Do đó

$$
(A \ominus B)^c = A^c \oplus \hat{B}, \qquad (A \circ B)^c = A^c \bullet \hat{B}.
$$

Đẳng thức thứ hai có được khi áp dụng đẳng thức thứ nhất (và dạng tương ứng cho phép giãn) hai lần. Co vùng trắng cũng là giãn vùng đen. Với $B$ đối xứng trên ảnh `uint8`: đóng $f$ bằng $255$ trừ đi kết quả mở ảnh âm bản $255 - f$.

### Dọn ảnh đồng xu

Ảnh cần cả hai việc: xóa đốm (mở) và lấp lỗ (đóng). Dùng phần tử elip $5 \times 5$ và đo số vùng trắng cùng số pixel lỗ, tức là pixel đen bị vùng trắng bao kín:

| Cách làm | Số vùng trắng | Số pixel lỗ |
|---|---|---|
| Ảnh sau phân ngưỡng | 32 | 1830 |
| Chỉ mở | 30 | 839 |
| Chỉ đóng | 29 | 0 |
| Mở rồi đóng | 27 | 626 |
| Đóng rồi mở | 24 | 0 |

![Hình 1: ảnh đồng xu sau phân ngưỡng, sau phép đóng, và sau đóng rồi mở. Lỗ trong đồng xu được lấp, đốm trên nền bị xóa.](figures/morphology-clean.png)

Thứ tự có ảnh hưởng. Nếu mở trước, phép co làm các lỗ rộng ra, một số chỗ mỏng trên đồng xu đứt rời, và phép đóng sau đó không nối lại được hết. Đóng trước thì lỗ được lấp khi đồng xu còn nguyên, sau đó phép mở chỉ còn phải xóa đốm. Kết quả có đúng 24 vùng trắng. Thứ tự này phù hợp với ảnh đang xét; ảnh có đốm nhiễu dày sát nhau thì đóng trước có thể dính các đốm thành mảng lớn.

## Chọn phần tử cấu trúc

Phép mở giữ một pixel trắng khi có một vị trí đặt $B$ nằm trọn trong vùng trắng và phủ lên pixel đó. Tiêu chuẩn này dựa trên **hình dạng**, không dựa trên diện tích. Bảng sau cho số pixel còn lại của bốn đối tượng sau phép mở:

| Đối tượng (số pixel) | Vuông $3$ | Vuông $5$ | Vuông $7$ | Chữ thập $3$ |
|---|---|---|---|---|
| Đốm $1 \times 1$ (1) | 0 | 0 | 0 | 0 |
| Khối $5 \times 5$ (25) | 25 | 25 | 0 | 21 |
| Đường $1 \times 13$ (13) | 0 | 0 | 0 | 0 |
| Đĩa elip $9 \times 9$ (57) | 55 | 49 | 49 | 53 |

Đường thẳng mảnh có 13 pixel bị xóa ngay ở cỡ $3$, trong khi khối đặc 25 pixel còn nguyên tới cỡ $5$. Hình của $B$ cũng quyết định phần nào bị gọt: hình vuông gọt cung tròn của đĩa, chữ thập gọt bốn góc của khối vuông. Đối tượng tròn thường dùng phần tử elip, đối tượng có cạnh thẳng ngang dọc dùng hình chữ nhật, và muốn giữ riêng các đường ngang thì dùng phần tử $1 \times k$.

Kích thước được chọn theo hai giới hạn: lớn hơn lỗi cần xóa, nhỏ hơn đối tượng và khoảng cách giữa các đối tượng. Trên ảnh đồng xu, đóng rồi mở bằng elip cỡ $k$:

| $k$ | 3 | 5 | 7 | 9 | 15 |
|---|---|---|---|---|---|
| Số vùng trắng | 24 | 24 | 24 | 23 | 21 |
| Số pixel lỗ | 231 | 0 | 0 | 0 | 0 |

Cỡ $3$ chưa lấp hết lỗ. Từ cỡ $9$, phép đóng bắt đầu nối hai đồng xu gần nhau, nơi hẹp nhất chỉ cách khoảng 8 pixel. Ta chọn $5$.

## Gradient, top-hat và black-hat

Lấy hiệu giữa các phép trên cho ba công cụ hay dùng.

**Gradient hình thái** là $(f \oplus B) - (f \ominus B)$, tức max trừ min trong lân cận. Nó lớn ở nơi độ sáng thay đổi, giống độ lớn gradient trong bài phát hiện cạnh, nhưng không cho biết hướng. Trên ảnh nhị phân, gradient là một dải viền bao quanh đối tượng. Nếu chỉ cần lớp pixel ngoài cùng nằm bên trong đối tượng thì lấy **biên** $\beta(A) = A - (A \ominus B)$.

**Top-hat** là $f - (f \circ B)$. Khi $B$ lớn hơn các đối tượng sáng, phép mở xóa hết chúng và còn lại nền. Trừ đi thì được các đối tượng trên nền gần bằng 0. Đây là một cách khác để xử lý ánh sáng không đều của bài trước, với ước lượng nền lấy từ phép mở thay cho lọc Gaussian. Đường kính đồng xu lớn nhất khoảng 63 pixel, nên ta dùng elip cỡ $101$: top-hat rồi Otsu, sau đó đóng rồi mở cỡ $5$. Code bên dưới cho kết quả 24 vùng. Với cỡ $31$, nhỏ hơn đồng xu, phép mở giữ phần giữa đồng xu lại trong ước lượng nền. Kết quả vẫn đếm được 24 vùng nhưng nhiều đồng xu bị khuyết, nên số vùng đúng chưa đủ để kết luận mặt nạ đúng.

**Black-hat** là $(f \bullet B) - f$, làm nổi các chi tiết tối nhỏ hơn $B$ trên nền sáng, ví dụ chữ trên trang giấy chụp bị bóng.

![Hình 2: biên của các đồng xu, ảnh nền ước lượng bằng phép mở cỡ 101, và ảnh top-hat có nền gần đen đều.](figures/morphology-tophat.png)

## Xử lý biên

Ở mép ảnh, một phần của $B$ nằm ngoài. OpenCV mặc định coi phần ngoài là $255$ khi co và $0$ khi giãn. Vì $\min(v, 255) = v$ và $\max(v, 0) = v$, các pixel giả này không bao giờ được chọn, và kết quả ở mép là min hoặc max của những pixel thật.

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

shapes = {name: np.zeros((15, 19), np.uint8) for name in ["đốm", "khối", "đường", "đĩa"]}
shapes["đốm"][7, 9] = 255
shapes["khối"][5:10, 7:12] = 255
shapes["đường"][7, 3:16] = 255
shapes["đĩa"][3:12, 5:14] = 255 * cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))

kernels = [cv2.getStructuringElement(cv2.MORPH_RECT, (k, k)) for k in [3, 5, 7]] + [cross]
for name, s in shapes.items():
    print(f"{name:<6}", [int((opening(s, B) > 0).sum()) for B in kernels])
```

Kết quả:

```text
k=3   (24, 231)
k=5   (24, 0)
k=7   (24, 0)
k=9   (23, 0)
k=15  (21, 0)
đốm    [0, 0, 0, 0]
khối   [25, 25, 0, 21]
đường  [0, 0, 0, 0]
đĩa    [55, 49, 49, 53]
```

- `shapes["khối"][5:10, 7:12] = 255`: tô trắng hàng 5 đến 9, cột 7 đến 11.

### Biên và top-hat

```python
boundary = clean - erode(clean, square)
gradient = dilate(img, square) - erode(img, square)
print("số pixel biên:", int((boundary > 0).sum()))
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
số pixel biên: 4245
gradient khớp: True
top-hat k=31   24 vùng, 35319 pixel trắng
top-hat k=101  24 vùng, 38389 pixel trắng
```

- `clean - erode(clean, square)`: phép trừ không bị tràn số vì ảnh co luôn nhỏ hơn hoặc bằng ảnh gốc. Với `gradient` cũng vậy.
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
