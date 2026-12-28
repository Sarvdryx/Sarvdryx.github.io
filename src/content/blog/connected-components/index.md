---
title: Thành phần liên thông
date: '2026-12-28'
summary: Định nghĩa thành phần liên thông, thuật toán hai lượt với union-find, đo diện tích và trọng tâm, lọc theo diện tích và đếm đồng xu trên ảnh thật.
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

## Liên thông 4 và liên thông 8

Phép toán hình thái đã cho ta một mặt nạ đồng xu sạch. Trong đó mỗi pixel vẫn chỉ mang giá trị 0 hoặc 255, chưa cho biết nó thuộc đồng xu thứ mấy. Ta cần gom các pixel trắng chạm nhau thành từng nhóm và đánh số các nhóm.

"Chạm nhau" được định nghĩa bằng lân cận của pixel, đã gặp ở bài Ảnh số. Pixel $p = (x, y)$ có lân cận 4 và lân cận 8:

$$
N_4(p) = \{(x \pm 1, y),\ (x, y \pm 1)\}, \qquad N_8(p) = N_4(p) \cup \{(x \pm 1, y \pm 1)\}.
$$

Hai pixel trắng $p$ và $q$ **liên thông** nếu có một dãy pixel trắng $p = p_0, p_1, \dots, p_n = q$ trong đó $p_{k+1}$ thuộc lân cận của $p_k$. Dùng $N_4$ ta được liên thông 4, dùng $N_8$ được liên thông 8. Một **thành phần liên thông** (connected component) là một tập pixel trắng liên thông với nhau và không thể thêm pixel trắng nào khác mà vẫn liên thông.

**Ví dụ.** Đường chéo gồm năm pixel trắng:

$$
\begin{bmatrix} 1&0&0&0&0 \\ 0&1&0&0&0 \\ 0&0&1&0&0 \\ 0&0&0&1&0 \\ 0&0&0&0&1 \end{bmatrix}
$$

Các pixel này chỉ chạm nhau ở góc. Theo liên thông 4 có năm thành phần, theo liên thông 8 có một.

Với đối tượng là đồng xu hay nét chữ, liên thông 8 thường được dùng cho vùng trắng để các nét chéo mảnh không bị đứt. Khi đó nền nên được xét theo liên thông 4. Nếu cả hai cùng dùng liên thông 8 thì một vòng tròn vẽ bằng các pixel chéo vừa là một đường khép kín, vừa để nền bên trong "lọt" ra ngoài qua góc.

## Thuật toán hai lượt

Ta muốn tạo ảnh nhãn $\ell(x, y)$: bằng $0$ ở nền, và bằng $k \ge 1$ ở mọi pixel của thành phần thứ $k$. Một cách là tô loang từ từng pixel trắng chưa có nhãn. Thuật toán **hai lượt** (two-pass) chỉ quét ảnh theo thứ tự từ trái sang phải, từ trên xuống dưới.

Ở lượt một, khi tới pixel trắng $(x, y)$, các lân cận đã được quét gồm bên trái và phía trên (liên thông 4), thêm hai ô chéo phía trên (liên thông 8):

- Nếu không lân cận nào trắng, pixel nhận một nhãn tạm mới.
- Nếu có, pixel nhận nhãn nhỏ nhất trong số đó (code bên dưới dùng gốc nhỏ nhất của các nhãn này, kết quả cuối như nhau). Các nhãn khác nhau cùng xuất hiện được ghi là tương đương, vì chúng thuộc cùng một thành phần.

Ở lượt hai, mỗi nhãn tạm được thay bằng nhãn đại diện cho nhóm tương đương của nó, rồi đánh số lại thành $1, 2, 3, \dots$

### Union-find

Để quản lý các nhãn tương đương, ta dùng cấu trúc **union-find**. Mỗi nhãn $a$ có một cha `parent[a]`. Đi theo cha cho tới nhãn tự làm cha của mình thì gặp **gốc**, là đại diện của nhóm.

- `find(a)` trả về gốc của $a$. Trên đường đi, ta nối mỗi nhãn lên ông của nó để lần sau đi ngắn hơn.
- `union(a, b)` nối gốc lớn hơn vào gốc nhỏ hơn.

Chi phí mỗi thao tác rất nhỏ so với việc quét ảnh, nên thời gian chạy gần như tỉ lệ với số pixel $MN$.

### Chạy tay trên ma trận nhỏ

Xét ảnh $4 \times 6$ với liên thông 8:

$$
f = \begin{bmatrix} 1&0&1&0&0&0 \\ 1&0&1&0&0&1 \\ 1&1&1&0&1&0 \\ 0&0&0&0&0&0 \end{bmatrix}
$$

Các bước đáng chú ý của lượt một, với tọa độ $(x, y)$:

| Pixel | Nhãn của các lân cận đã quét | Nhãn gán | Ghi tương đương |
|---|---|---|---|
| $(0, 0)$ | không có | 1 mới | |
| $(2, 0)$ | không có | 2 mới | |
| $(5, 1)$ | không có | 3 mới | |
| $(1, 2)$ | 1 (trái), 1 (trên trái), 2 (trên phải) | 1 | $2 \to 1$ |
| $(2, 2)$ | 1 (trái), 2 (trên) | 1 | đã cùng nhóm |
| $(4, 2)$ | 3 (trên phải) | 3 | |

Hai nhánh của hình chữ U nhận hai nhãn khác nhau vì lúc quét hàng đầu chưa biết chúng nối với nhau ở dưới. Sau lượt một và lượt hai:

$$
\begin{bmatrix} 1&0&2&0&0&0 \\ 1&0&2&0&0&3 \\ 1&1&1&0&3&0 \\ 0&0&0&0&0&0 \end{bmatrix} \quad\longrightarrow\quad \begin{bmatrix} 1&0&1&0&0&0 \\ 1&0&1&0&0&2 \\ 1&1&1&0&2&0 \\ 0&0&0&0&0&0 \end{bmatrix}
$$

Kết quả có hai thành phần. Với liên thông 4, hai pixel chéo ở bên phải tách nhau, được ba thành phần.

![Hình 1: ma trận nhỏ sau lượt một với ba nhãn tạm, sau lượt hai theo liên thông 8 có hai thành phần, và theo liên thông 4 có ba thành phần.](figures/components-twopass.png)

## Bảng thống kê và trọng tâm

Có ảnh nhãn rồi thì đo từng vật chỉ còn là gom pixel theo nhãn. Với thành phần $k$, gọi $S_k = \{(x, y) : \ell(x, y) = k\}$. **Diện tích** là số pixel, **trọng tâm** (centroid) là trung bình tọa độ:

$$
A_k = \lvert S_k \rvert, \qquad \bar{x}_k = \frac{1}{A_k}\sum_{(x, y) \in S_k} x, \qquad \bar{y}_k = \frac{1}{A_k}\sum_{(x, y) \in S_k} y.
$$

**Khung bao** (bounding box) là hình chữ nhật nhỏ nhất chứa $S_k$, xác định bởi $x, y$ nhỏ nhất và lớn nhất. Với vật gần tròn, một số đo dễ hiểu là **đường kính tương đương** $d_k = 2\sqrt{A_k/\pi}$, đường kính của hình tròn có cùng diện tích.

**Ví dụ.** Thành phần 2 ở trên gồm $(5, 1)$ và $(4, 2)$: $A = 2$, trọng tâm $(4{,}5;\ 1{,}5)$, khung bao rộng 2 và cao 2.

Hàm `cv2.connectedComponentsWithStats` trả về bốn thứ: số nhãn $n$ (tính cả nền), ảnh nhãn kiểu `int32`, bảng `stats` cỡ $n \times 5$ và mảng `centroids` cỡ $n \times 2$. Mỗi dòng của `stats` ứng với một nhãn, gồm trái, trên, rộng, cao và diện tích. Dòng 0 là nền.

## Lọc theo diện tích

Đốm nhiễu thường nhỏ hơn nhiều so với vật thật. Ta bỏ mọi thành phần có $A_k < A_{\min}$. Cách làm không cần vòng lặp trên pixel: lập một **bảng tra** `keep` có $n$ phần tử, `keep[k]` đúng nếu giữ thành phần $k$, rồi lấy `keep[labels]`. Khi chỉ số là một mảng, NumPy trả về mảng cùng shape, mỗi nhãn được thay bằng giá trị tra được.

**Ví dụ.** Ảnh nhãn $2 \times 4$ với ba thành phần có diện tích $3, 1, 2$ và $A_{\min} = 2$:

$$
\ell = \begin{bmatrix} 1&1&0&2 \\ 1&0&3&3 \end{bmatrix}, \qquad \text{keep} = [\text{F}, \text{T}, \text{F}, \text{T}], \qquad \text{keep}[\ell] = \begin{bmatrix} \text{T}&\text{T}&\text{F}&\text{F} \\ \text{T}&\text{F}&\text{T}&\text{T} \end{bmatrix}.
$$

Phần tử `keep[0]` phải đặt là sai. Nền thường rất lớn nên qua được điều kiện diện tích, và khi đó mọi pixel nền thành trắng.

## Đếm đồng xu

### Kết quả đo

Đếm thành phần liên thông (8) trên các mặt nạ của ảnh `coins`:

| Mặt nạ | Số thành phần | Lớn nhất (pixel) |
|---|---|---|
| Otsu trên ảnh gốc | 96 | 8792 |
| Chia nền rồi Otsu | 32 | 2955 |
| Thêm đóng rồi mở (elip $5$) | 24 | 3091 |

Mặt nạ cuối cho đúng 24 thành phần, bằng số đồng xu trong ảnh. Diện tích của chúng từ $1090$ đến $3091$ pixel, ứng với đường kính tương đương từ $37$ đến $63$ pixel.

![Hình 2: 24 đồng xu, mỗi đồng một màu, có khung bao và số nhãn.](figures/components-coins.png)

Số đếm đúng chưa đảm bảo mặt nạ đúng: một đồng xu bị mất và một đốm còn sót cũng cho tổng là 24. Vì vậy nên xem thêm khoảng diện tích và vẽ khung bao lên ảnh. Trên ảnh chưa dọn, 32 thành phần chia thành hai nhóm tách hẳn nhau: 8 đốm không quá 4 pixel và 24 vùng từ hơn 1000 pixel. Mọi $A_{\min}$ nằm giữa hai nhóm, chẳng hạn $100$, đều cho 24.

![Hình 3: diện tích 32 thành phần trước khi dọn, trục tung thang logarit, với khoảng trống lớn giữa đốm nhiễu và đồng xu.](figures/components-area.png)

### Đồng xu dính nhau và chạm biên

Trong mặt nạ cuối không đồng nào dính nhau hay chạm biên ảnh. Với ảnh khác thì hai trường hợp này hay xảy ra.

Nếu hai vật chạm nhau, dù chỉ qua một cầu nối mảnh, chúng thành một thành phần, có diện tích xấp xỉ tổng hai vật. Ta phát hiện được nhờ diện tích hoặc tỉ lệ khung bao bất thường. Khi cầu nối hẹp hơn nhiều so với vật, có thể co mặt nạ bằng phần tử đủ lớn để cắt cầu, đánh nhãn, rồi giãn lại từng nhãn. Trong thử nghiệm ở mục code, hai đĩa bán kính 20 đặt chồng nhẹ cho một thành phần, sau khi co bằng elip $21$ thì thành hai. Phép co như vậy có thể xóa mất vật nhỏ, và không tách được hai vật chồng lên nhau nhiều. Khi đó người ta dùng thuật toán **watershed** trên ảnh khoảng cách tới nền.

Vật chạm biên bị cắt mất một phần nên diện tích và trọng tâm đo được đều sai. Thông thường ta vẫn đếm chúng nhưng loại khỏi phép đo kích thước, hoặc loại khỏi cả hai nếu chỉ thống kê các vật nằm trọn trong ảnh. Nhận biết bằng khung bao: trái hoặc trên bằng $0$, hoặc trái cộng rộng bằng $M$, hoặc trên cộng cao bằng $N$.

## Lọc diện tích và phép mở

Cả hai đều xóa được đốm trắng nhỏ, nhưng theo tiêu chuẩn khác nhau.

| | Phép mở | Lọc diện tích |
|---|---|---|
| Xóa một vùng khi | không đặt trọn được $B$ vào trong | diện tích nhỏ hơn $A_{\min}$ |
| Đường dài mảnh hơn $B$ | bị xóa | được giữ nếu đủ pixel |
| Hình dạng vật được giữ | bị gọt góc, chỗ mỏng | không đổi |
| Lỗ bên trong vật | không lấp | không lấp |

Trên mặt nạ chưa dọn, lọc diện tích với $A_{\min} = 100$ cho ngay 24 thành phần, còn riêng phép mở elip $5$ cho 30, vì một số đồng xu nhiều lỗ bị vỡ. Lọc diện tích không lấp lỗ, nhưng bài toán lỗ cũng giải được bằng thành phần liên thông: đánh nhãn **nền** theo liên thông 4, thành phần nền nào không chạm biên ảnh là lỗ, và ta tô trắng nó.

Hai bước đó, lọc đốm rồi lấp lỗ, cho 24 vùng với tổng diện tích $38\,626$ pixel, gần bằng $38\,711$ pixel của cách đóng rồi mở. Trên ảnh này hai cách cho kết quả tương đương. Chúng khác nhau khi mép vật có khe hở: khe thông ra nền không được tính là lỗ, còn phép đóng thì lấp được khe hẹp hơn phần tử cấu trúc. Phép đóng cũng có thể nối hai vật ở gần nhau, điều mà lọc diện tích và lấp lỗ không làm.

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

### Mặt nạ Otsu, vật dính nhau, vật chạm biên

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
- Đưa ảnh xám chưa phân ngưỡng vào thì gần như cả ảnh là một thành phần, vì rất ít pixel đúng bằng 0.
- Số thứ tự nhãn không ổn định giữa các thư viện. Muốn chỉ một vật cụ thể thì dựa vào trọng tâm hoặc khung bao.

## Bài tiếp theo

Qua ba bài, Otsu tự tính được ngưỡng, còn $\sigma$, cỡ cửa sổ, phần tử cấu trúc và $A_{\min}$ đều do ta chọn bằng tay cho ảnh đồng xu, và ảnh khác có thể cần bộ số khác. Mạng tích chập giữ phép trượt kernel trên ảnh nhưng học trọng số của kernel từ dữ liệu.

## Tham khảo

- R. C. Gonzalez, R. E. Woods, *Digital Image Processing*, chương 2 và chương 9.
- A. Rosenfeld, J. Pfaltz, *Sequential Operations in Digital Picture Processing*, 1966.
- Tài liệu OpenCV, `cv2.connectedComponentsWithStats`.
- Lý Quốc Ngọc, bài giảng *Digital Image & Video Processing*, chương 2.
- Code vẽ hình: `figures/components_figures.py`.
