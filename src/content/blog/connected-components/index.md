---
title: Thành phần liên thông
date: '2026-12-28'
summary: Thành phần liên thông là gì, thuật toán hai lượt với union-find, đo diện tích và vị trí từng vật, lọc theo diện tích và quy trình đếm đồng xu từ đầu tới cuối.
lessons:
- connected-components
tags:
- xử lý ảnh
- connected components
- union-find
- opencv
lang: vi
---

> **Bài này trả lời:** làm sao biết mỗi pixel trắng thuộc vật nào, để đếm và đo từng vật?
>
> **Nên đọc trước:** Phép toán hình thái.

## Thành phần liên thông

**Thành phần liên thông** (connected component) là một nhóm pixel trắng nối liền với nhau và tách khỏi mọi pixel trắng khác. **Đánh nhãn** (labeling) là gán cho mỗi nhóm một số riêng $1, 2, 3, \dots$, còn nền mang số $0$.

Phép này dùng để đếm vật và để đo từng vật. Sau bài trước, ta đã có ảnh nhị phân sạch của 24 đồng xu, nhưng mỗi pixel chỉ có giá trị 0 hoặc 255, chưa cho biết nó thuộc đồng xu nào. Ảnh nhãn bổ sung thông tin đó.

### Liên thông 4 và liên thông 8

Hai pixel trắng được coi là nối với nhau tùy theo cách định nghĩa lân cận:

- **Liên thông 4**: chỉ tính bốn pixel chung cạnh.
- **Liên thông 8**: tính cả bốn pixel chéo góc.

![Hình 1: cùng một ảnh. Theo liên thông 4 có ba thành phần, theo liên thông 8 có hai, vì hai pixel chéo góc ở bên phải được nối lại.](figures/components-connectivity.png)

Liên thông 8 thường được dùng cho vật, để nét chéo mảnh không bị đứt thành nhiều mảnh. Khi đó nền nên xét theo liên thông 4. Nếu cả hai cùng dùng liên thông 8, nền bên trong một vòng tròn mảnh sẽ nối ra ngoài qua khe giữa hai pixel chéo.

## Thuật toán hai lượt

**Thuật toán hai lượt** (two-pass) đánh nhãn bằng cách quét ảnh hai lần từ trái sang phải, từ trên xuống dưới. Lượt một gán nhãn tạm và ghi lại những nhãn thuộc cùng một vật. Lượt hai thay nhãn tạm bằng nhãn cuối.

**Lượt một.** Với mỗi pixel trắng, xem các lân cận đã được quét, tức là bên trái và hàng phía trên:

1. Nếu không có lân cận nào trắng, gán một nhãn mới.
2. Nếu có, gán nhãn nhỏ nhất trong số nhãn của chúng.
3. Nếu các lân cận mang nhiều nhãn khác nhau, ghi lại rằng các nhãn đó tương đương.

**Lượt hai.** Thay mỗi nhãn bằng nhãn đại diện của nhóm tương đương, rồi đánh số lại từ $1$.

**Ví dụ.** Ảnh ở hình 1 với liên thông 8:

$$
f = \begin{bmatrix} 1&0&1&0&0&0 \\ 1&0&1&0&0&1 \\ 1&1&1&0&1&0 \\ 0&0&0&0&0&0 \end{bmatrix}
$$

| Pixel (cột, hàng) | Nhãn của lân cận đã quét | Việc làm |
|---|---|---|
| $(0, 0)$ | không có | nhãn mới 1 |
| $(2, 0)$ | không có | nhãn mới 2 |
| $(0, 1)$ | 1 | gán 1 |
| $(2, 1)$ | 2 | gán 2 |
| $(5, 1)$ | không có | nhãn mới 3 |
| $(0, 2)$ | 1 | gán 1 |
| $(1, 2)$ | 1 và 2 | gán 1, ghi 1 và 2 tương đương |
| $(2, 2)$ | 1 và 2 | gán 1 |
| $(4, 2)$ | 3 | gán 3 |

![Hình 2: nhãn sau lượt một và sau lượt hai. Nhãn 2 được thay bằng 1, nhãn 3 được đánh số lại thành 2.](figures/components-twopass.png)

Hai nhánh của hình chữ U nhận hai nhãn khác nhau, vì khi quét hàng đầu chưa biết chúng nối nhau ở phía dưới. Bước ghi tương đương giải quyết trường hợp này.

### Union-find

**Union-find** là cấu trúc dữ liệu dùng để ghi các nhãn tương đương. Mỗi nhãn trỏ tới một nhãn cha. Nhãn tự trỏ tới chính mình là đại diện của nhóm. Có hai thao tác:

- `find(a)`: đi theo cha từ `a` cho tới đại diện, dùng để biết `a` thuộc nhóm nào.
- `union(a, b)`: cho đại diện lớn hơn trỏ tới đại diện nhỏ hơn, dùng để gộp hai nhóm.

**Ví dụ.** Trong ảnh trên, sau khi gộp 1 và 2:

| Nhãn | 1 | 2 | 3 |
|---|---|---|---|
| Cha | 1 | 1 | 3 |

`find(2)` trả về 1 và `find(3)` trả về 3, nên có hai nhóm.

## Đo từng vật

Khi mỗi vật đã có nhãn riêng, các số đo được tính từ tập pixel $S_k$ mang nhãn $k$:

| Số đo | Cách tính | Cho biết |
|---|---|---|
| Diện tích $A_k$ | số pixel trong $S_k$ | vật to hay nhỏ |
| Trọng tâm $(\bar x_k, \bar y_k)$ | trung bình của $x$ và của $y$ trong $S_k$ | vị trí của vật |
| Khung bao | $x$, $y$ nhỏ nhất và lớn nhất trong $S_k$ | vùng ảnh chứa vật |
| Đường kính tương đương | $2\sqrt{A_k/\pi}$ | đường kính hình tròn có cùng diện tích |

**Ví dụ.** Vật số 2 ở hình 2 gồm hai pixel $(5, 1)$ và $(4, 2)$. Diện tích là $2$, trọng tâm là $(4{,}5;\ 1{,}5)$, khung bao rộng 2 và cao 2.

Hàm `cv2.connectedComponentsWithStats` làm cả hai việc, đánh nhãn và đo.

## Lọc theo diện tích

**Lọc theo diện tích** bỏ mọi thành phần có diện tích nhỏ hơn một ngưỡng $A_{\min}$. Nó dùng để xóa đốm nhiễu mà không làm thay đổi hình dạng của các vật còn lại.

1. Đánh nhãn và đo diện tích của từng thành phần.
2. Lập bảng cho biết nhãn nào được giữ, là các nhãn có $A_k \ge A_{\min}$. Nhãn $0$ của nền luôn bị bỏ.
3. Tra bảng cho mọi pixel: nhãn được giữ thành trắng, nhãn bị bỏ thành đen.

**Ví dụ.** Ba thành phần có diện tích $3, 1, 2$ và $A_{\min} = 2$. Nhãn 1 và 3 được giữ, nhãn 2 bị bỏ:

$$
\begin{bmatrix} 1&1&0&2 \\ 1&0&3&3 \end{bmatrix} \quad\longrightarrow\quad \begin{bmatrix} 255&255&0&0 \\ 255&0&255&255 \end{bmatrix}.
$$

Phép mở cũng xóa được đốm nhỏ nhưng theo tiêu chuẩn khác:

| | Phép mở | Lọc theo diện tích |
|---|---|---|
| Xóa vùng khi | không chứa nổi phần tử cấu trúc | có quá ít pixel |
| Đường mảnh và dài | bị xóa | được giữ |
| Hình dạng vật còn lại | có thể bị gọt góc | không đổi |

### Lấp lỗ

Lỗ là một vùng nền bị vật bao kín, nên cũng tìm được bằng thành phần liên thông: đánh nhãn cho **nền** theo liên thông 4, thành phần nào không chạm biên ảnh là lỗ, rồi tô trắng nó. So với phép đóng, cách này lấp được lỗ có kích thước bất kỳ và không nối nhầm hai vật nằm gần nhau, nhưng không lấp được khe hở thông ra ngoài.

## Đếm đồng xu

Ghép ba bài lại, quy trình đếm đồng xu gồm bốn bước:

1. Chuẩn hóa ánh sáng để nền đều.
2. Phân ngưỡng bằng Otsu để tách đồng xu khỏi nền.
3. Đóng rồi mở để lấp lỗ và xóa đốm.
4. Đánh nhãn, đếm và đo.

![Hình 3: bốn bước của quy trình trên ảnh coins.](figures/components-pipeline.png)

Số thành phần đếm được sau mỗi mức xử lý:

| Ảnh nhị phân | Số thành phần | Lớn nhất (pixel) |
|---|---|---|
| Otsu trên ảnh gốc | 96 | 8792 |
| Chuẩn hóa ánh sáng rồi Otsu | 32 | 2955 |
| Thêm đóng rồi mở | **24** | 3091 |

Kết quả cuối đúng bằng số đồng xu. Diện tích của chúng từ $1090$ đến $3091$ pixel, ứng với đường kính tương đương từ $37$ đến $63$ pixel.

![Hình 4: 24 đồng xu với khung bao và số nhãn.](figures/components-coins.png)

Có thể thay bước 3 bằng lọc theo diện tích rồi lấp lỗ. Để chọn $A_{\min}$, ta xếp diện tích của 32 thành phần sau bước 2 theo thứ tự tăng dần. Có 8 đốm không quá 4 pixel và 24 vùng trên 1000 pixel, giữa hai nhóm không có gì, nên $A_{\min} = 100$ tách được chúng và cũng cho 24.

![Hình 5: diện tích của 32 thành phần, trục dọc theo thang log. Tám đốm nhiễu nằm tách hẳn khỏi 24 đồng xu.](figures/components-area.png)

### Vật dính nhau và vật chạm biên

Ảnh `coins` không có hai trường hợp này, nhưng chúng thường gặp ở ảnh khác.

**Vật dính nhau** bị đếm thành một, có diện tích gần bằng tổng của chúng. Nếu chỗ dính hẹp, dùng phép co để cắt nó ra rồi mới đánh nhãn. Nếu hai vật chồng lên nhau nhiều thì cần thuật toán khác, thường là **watershed**.

**Vật chạm biên** bị cắt mất một phần nên diện tích và trọng tâm đo được đều sai. Khi đo kích thước nên loại các vật này. Nhận ra chúng bằng khung bao có cạnh trùng với mép ảnh.

## Code Python

### Thư viện và kiểu dữ liệu

Đầu vào là mặt nạ `uint8` hai giá trị 0 và 255. Ảnh nhãn dùng `int32` vì số thành phần có thể vượt quá 255.

```python
import numpy as np
import cv2
from skimage import data

img = data.coins()
disk = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
bg = cv2.GaussianBlur(img.astype(np.float32), (0, 0), 30)
norm = np.clip(np.rint(img / bg * bg.mean()), 0, 255).astype(np.uint8)
_, binary = cv2.threshold(norm, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
clean = cv2.morphologyEx(cv2.morphologyEx(binary, cv2.MORPH_CLOSE, disk), cv2.MORPH_OPEN, disk)
print(clean.shape, clean.dtype, np.unique(clean))
```

Kết quả:

```text
(303, 384) uint8 [  0 255]
```

- Đoạn này dựng lại mặt nạ của hai bài trước: chia nền, Otsu, đóng rồi mở.

### Union-find và hai lượt

```python
def find(parent, a):
    while parent[a] != a:
        parent[a] = parent[parent[a]]
        a = parent[a]
    return a

def label(binary, connectivity=8):
    offsets = [(0, -1), (-1, 0)]
    if connectivity == 8:
        offsets += [(-1, -1), (-1, 1)]
    h, w = binary.shape
    labels = np.zeros((h, w), np.int32)
    parent = [0]
    for y in range(h):
        for x in range(w):
            if not binary[y, x]:
                continue
            near = [labels[y + dy, x + dx] for dy, dx in offsets
                    if 0 <= y + dy and 0 <= x + dx < w and labels[y + dy, x + dx]]
            if not near:
                parent.append(len(parent))
                labels[y, x] = len(parent) - 1
                continue
            roots = [find(parent, a) for a in near]
            smallest = min(roots)
            for r in roots:
                parent[r] = smallest
            labels[y, x] = smallest
    roots = np.array([find(parent, a) for a in range(len(parent))])
    unique, new = np.unique(roots, return_inverse=True)
    return len(unique), new[labels].astype(np.int32)
```

- `offsets`: các độ dời `(dy, dx)` tới những lân cận đã quét, theo thứ tự hàng trước cột sau như NumPy.
- `parent` là list, phần tử 0 dành cho nền. `parent.append(len(parent))` tạo nhãn mới tự làm cha.
- Vòng `for r in roots` là phép `union`: mọi gốc trỏ về gốc nhỏ nhất.
- `np.unique(..., return_inverse=True)`: `new[a]` là thứ tự của gốc của nhãn `a` trong các gốc đã sắp xếp, tức là nhãn liên tiếp $0, 1, 2, \dots$
- `new[labels]`: tra bảng cho cả ảnh, đây là lượt hai.

### Ma trận nhỏ

```python
f = np.array([[1, 0, 1, 0, 0, 0],
              [1, 0, 1, 0, 0, 1],
              [1, 1, 1, 0, 1, 0],
              [0, 0, 0, 0, 0, 0]], np.uint8)
for c in [8, 4]:
    n, lab = label(f, c)
    print(f"liên thông {c}: {n - 1} thành phần")
    print(lab)
```

Kết quả:

```text
liên thông 8: 2 thành phần
[[1 0 1 0 0 0]
 [1 0 1 0 0 2]
 [1 1 1 0 2 0]
 [0 0 0 0 0 0]]
liên thông 4: 3 thành phần
[[1 0 1 0 0 0]
 [1 0 1 0 0 2]
 [1 1 1 0 3 0]
 [0 0 0 0 0 0]]
```

- `n` tính cả nền, giống quy ước của OpenCV.

### So với OpenCV

OpenCV có thể đánh số các thành phần theo thứ tự khác. Hai ảnh nhãn mô tả cùng một phân hoạch khi có một ánh xạ một-một giữa hai bộ số.

```python
def same_partition(a, b):
    pairs = np.unique(np.stack([a.ravel(), b.ravel()], axis=1), axis=0)
    return len(pairs) == len(np.unique(a)) == len(np.unique(b))

for name, m in [("chưa dọn", binary), ("đã dọn", clean)]:
    for c in [4, 8]:
        n, lab = label(m, c)
        n_cv, lab_cv = cv2.connectedComponents(m, connectivity=c)
        print(f"{name:<9} liên thông {c}: {n - 1:>3} {n_cv - 1:>3} "
              f"cùng phân hoạch: {same_partition(lab, lab_cv)}, cùng số: {np.array_equal(lab, lab_cv)}")
```

Kết quả:

```text
chưa dọn  liên thông 4:  70  70 cùng phân hoạch: True, cùng số: True
chưa dọn  liên thông 8:  32  32 cùng phân hoạch: True, cùng số: False
đã dọn    liên thông 4:  24  24 cùng phân hoạch: True, cùng số: True
đã dọn    liên thông 8:  24  24 cùng phân hoạch: True, cùng số: False
```

- `np.stack(..., axis=1)`: ghép thành mảng hai cột, mỗi dòng là cặp nhãn của một pixel. `np.unique(..., axis=0)` giữ lại các cặp khác nhau.

### Diện tích, khung bao, trọng tâm

```python
def measure(n, lab):
    ys, xs = np.indices(lab.shape)
    k, xs, ys = lab.ravel(), xs.ravel(), ys.ravel()
    area = np.bincount(k, minlength=n)
    centroids = np.stack([np.bincount(k, xs, n), np.bincount(k, ys, n)], axis=1) / area[:, None]
    lo = np.full((n, 2), max(lab.shape))
    hi = np.zeros((n, 2), int)
    np.minimum.at(lo, k, np.stack([xs, ys], axis=1))
    np.maximum.at(hi, k, np.stack([xs, ys], axis=1))
    stats = np.column_stack([lo, hi - lo + 1, area])
    return stats, centroids

n, labels = label(clean)
stats, centroids = measure(n, labels)
_, lab_cv, stats_cv, cent_cv = cv2.connectedComponentsWithStats(clean, connectivity=8)
order = [lab_cv[labels == i][0] for i in range(n)]
print("stats khớp    :", np.array_equal(stats, stats_cv[order]))
print("trọng tâm khớp:", np.allclose(centroids, cent_cv[order]))
area = stats[1:, 4]
d = 2 * np.sqrt(area / np.pi)
print("số đồng xu:", n - 1)
print("diện tích:", area.min(), "đến", area.max())
print(f"đường kính tương đương: {d.min():.1f} đến {d.max():.1f}")
```

Kết quả:

```text
stats khớp    : True
trọng tâm khớp: True
số đồng xu: 24
diện tích: 1090 đến 3091
đường kính tương đương: 37.3 đến 62.7
```

- `np.indices(shape)`: hai mảng chứa chỉ số hàng và cột của từng pixel.
- `np.bincount(k, xs, n)`: tham số thứ hai là trọng số, kết quả là tổng `xs` theo từng nhãn.
- `area[:, None]`: đổi shape `(n,)` thành `(n, 1)` để chia được cho mảng `(n, 2)`.
- `np.minimum.at(lo, k, v)`: với từng pixel, cập nhật `lo[k]` bằng min, kể cả khi một nhãn lặp nhiều lần.
- `stats_cv[order]`: sắp lại các dòng của OpenCV theo thứ tự nhãn của ta.

### Lọc diện tích và lấp lỗ

```python
def area_filter(binary, min_area):
    n, lab, st, _ = cv2.connectedComponentsWithStats(binary, connectivity=8)
    keep = st[:, cv2.CC_STAT_AREA] >= min_area
    keep[0] = False
    return (keep[lab] * 255).astype(np.uint8)

def fill_holes(binary):
    n, lab = cv2.connectedComponents(255 - binary, connectivity=4)
    border = np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])
    outside = np.zeros(n, bool)
    outside[border] = True
    outside[0] = False
    return np.where(outside[lab], 0, 255).astype(np.uint8)

def count(m):
    return cv2.connectedComponents(m, connectivity=8)[0] - 1

filtered = area_filter(binary, 100)
filled = fill_holes(filtered)
opened = cv2.morphologyEx(binary, cv2.MORPH_OPEN, disk)
print("lọc diện tích :", count(filtered), "| phép mở:", count(opened))
print("tổng diện tích:", int((filled > 0).sum()), "| đóng rồi mở:", int((clean > 0).sum()))
```

Kết quả:

```text
lọc diện tích : 24 | phép mở: 30
tổng diện tích: 38626 | đóng rồi mở: 38711
```

- `255 - binary`: đảo ảnh để nền và lỗ thành vùng được đánh nhãn. Nhãn 0 của lần này là các pixel trắng ban đầu.
- `lab[0]`, `lab[-1]`, `lab[:, 0]`, `lab[:, -1]`: bốn cạnh của ảnh nhãn.
- `outside[lab]`: đúng ở phần nền nối ra biên. Mọi pixel còn lại, gồm vật và lỗ, thành trắng.

### Vật dính nhau và vật chạm biên

```python
_, otsu = cv2.threshold(img, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
print("Otsu trên ảnh gốc:", count(otsu), "thành phần")

two = np.zeros((60, 100), np.uint8)
cv2.circle(two, (32, 30), 20, 255, -1)
cv2.circle(two, (68, 30), 20, 255, -1)
big = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (21, 21))
print("hai đĩa dính:", count(two), "| sau khi co:", count(cv2.erode(two, big)))

def touches_border(st, shape):
    x, y, w, h = st[:, 0], st[:, 1], st[:, 2], st[:, 3]
    return (x == 0) | (y == 0) | (x + w == shape[1]) | (y + h == shape[0])

for name, m in [("cả ảnh", clean), ("cắt còn 340 cột", clean[:, :340])]:
    n, _, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
    print(f"{name}: {n - 1} vùng, chạm biên {int(touches_border(st[1:], m.shape).sum())}")
```

Kết quả:

```text
Otsu trên ảnh gốc: 96 thành phần
hai đĩa dính: 1 | sau khi co: 2
cả ảnh: 24 vùng, chạm biên 0
cắt còn 340 cột: 24 vùng, chạm biên 4
```

- `cv2.circle(ảnh, tâm, bán_kính, màu, -1)`: vẽ hình tròn, độ dày `-1` nghĩa là tô đặc. Tâm ghi theo `(x, y)`.
- `clean[:, :340]`: giữ 340 cột đầu, để một số đồng xu bị cắt ở mép phải.

## Dễ nhầm

- `n` do OpenCV trả về tính cả nền, số vật là `n - 1`. Khi tính min, max, trung bình diện tích phải bỏ dòng 0 của `stats`.
- Mọi pixel khác 0 đều được coi là vật. Đối tượng tối trên nền sáng phải đảo mặt nạ trước, nếu không ta đếm các vùng nền.
- `connectedComponents` mặc định liên thông 8. `scipy.ndimage.label` mặc định liên thông 4, hai hàm có thể cho số đếm khác nhau trên cùng mặt nạ.
- Đếm đúng 24 chưa chắc mọi vùng đều đúng: mất một đồng xu và còn sót một đốm cũng cho tổng là 24. Nên xem thêm khoảng diện tích và vẽ khung bao lên ảnh.
- Đưa ảnh xám chưa phân ngưỡng vào thì gần như cả ảnh là một thành phần, vì rất ít pixel đúng bằng 0.
- Số thứ tự nhãn không ổn định giữa các thư viện. Muốn chỉ một vật cụ thể thì dựa vào trọng tâm hoặc khung bao.

## Bài tiếp theo

Trong ba bài về ảnh đồng xu, $\sigma$, cỡ cửa sổ, phần tử cấu trúc và $A_{\min}$ đều được chọn bằng tay, và ảnh khác có thể cần bộ số khác. Mạng tích chập giữ phép trượt kernel trên ảnh nhưng học trọng số của kernel từ dữ liệu.

## Tham khảo

- R. C. Gonzalez, R. E. Woods, *Digital Image Processing*, chương 2 và chương 9.
- A. Rosenfeld, J. Pfaltz, *Sequential Operations in Digital Picture Processing*, 1966.
- Tài liệu OpenCV, `cv2.connectedComponentsWithStats`.
- Lý Quốc Ngọc, bài giảng *Digital Image & Video Processing*, chương 2.
- Code vẽ hình: `figures/components_figures.py`.
