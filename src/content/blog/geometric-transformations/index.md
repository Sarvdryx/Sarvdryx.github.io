---
title: Biến đổi hình học và nội suy
date: '2026-12-28'
summary: Phép biến đổi tọa độ, ma trận affine, ánh xạ ngược và các cách nội suy, cài warp affine bằng NumPy.
lessons:
- geometric-transforms
tags:
- xử lý ảnh
- affine
- nội suy
- opencv
- numpy
lang: vi
---

> **Bài này trả lời:** xoay, co giãn hay nắn một bức ảnh được tính thế nào, và giá trị pixel ở vị trí mới lấy từ đâu?
>
> **Nên đọc trước:** Biến đổi mức xám và cân bằng histogram, phép nhân ma trận.

## Biến đổi tọa độ

Các phép trong bài trước thay giá trị của pixel và giữ nguyên vị trí. Muốn chỉnh một ảnh chụp bị nghiêng, đổi kích thước ảnh trước khi đưa vào mô hình, hay làm khớp hai ảnh chụp từ hai góc, ta phải làm ngược lại: giữ giá trị và đổi vị trí.

Một **biến đổi hình học** gồm hai hàm cho biết điểm $(x, y)$ của ảnh vào đi tới đâu:

$$
x' = T_x(x, y), \qquad y' = T_y(x, y),
$$

với $(x', y')$ là tọa độ trong ảnh ra. Gốc tọa độ ở góc trên bên trái, $x$ hướng sang phải, $y$ hướng xuống, và tâm của mỗi pixel nằm tại tọa độ nguyên.

Khi chưa biết dạng của $T_x, T_y$, người ta thường xấp xỉ chúng bằng đa thức bậc $m$:

$$
x' = \sum_{r=0}^{m}\sum_{k=0}^{m-r} a_{rk}\, x^r y^k, \qquad y' = \sum_{r=0}^{m}\sum_{k=0}^{m-r} b_{rk}\, x^r y^k,
$$

trong đó $a_{rk}, b_{rk}$ là các hệ số. Mỗi tọa độ có $(m+1)(m+2)/2$ hệ số. Hai dạng hay gặp nhất là **affine** (đa thức bậc một)

$$
x' = a_0 + a_1 x + a_2 y, \qquad y' = b_0 + b_1 x + b_2 y,
$$

và **bilinear**, là affine thêm số hạng tích $xy$:

$$
x' = a_0 + a_1 x + a_2 y + a_3 xy, \qquad y' = b_0 + b_1 x + b_2 y + b_3 xy.
$$

Affine giữ đường thẳng thành đường thẳng và giữ các đường song song. Bilinear có thể biến hình chữ nhật thành tứ giác bất kỳ, nhưng đường chéo có thể bị cong.

## Phép biến đổi affine

### Tọa độ thuần nhất

Viết affine theo ma trận:

$$
\begin{bmatrix} x' \\ y' \end{bmatrix} = \begin{bmatrix} a_1 & a_2 \\ b_1 & b_2 \end{bmatrix} \begin{bmatrix} x \\ y \end{bmatrix} + \begin{bmatrix} a_0 \\ b_0 \end{bmatrix}.
$$

Phần cộng thêm làm cho việc ghép nhiều phép biến đổi trở nên rườm rà. Ta thêm vào mỗi điểm một thành phần thứ ba bằng $1$, gọi là **tọa độ thuần nhất** (homogeneous coordinates). Khi đó cả phép biến đổi là một phép nhân ma trận:

$$
\begin{bmatrix} x' \\ y' \\ 1 \end{bmatrix} = \begin{bmatrix} a_1 & a_2 & a_0 \\ b_1 & b_2 & b_0 \\ 0 & 0 & 1 \end{bmatrix} \begin{bmatrix} x \\ y \\ 1 \end{bmatrix}.
$$

Hàng cuối luôn là $(0, 0, 1)$ nên OpenCV chỉ lưu hai hàng đầu, thành **ma trận affine** $2 \times 3$.

### Các phép cơ bản

| Phép | Ma trận $2 \times 3$ | Tác dụng |
|---|---|---|
| Tịnh tiến | $\begin{bmatrix} 1 & 0 & t_x \\ 0 & 1 & t_y \end{bmatrix}$ | dời sang phải $t_x$, xuống dưới $t_y$ |
| Co giãn | $\begin{bmatrix} s_x & 0 & 0 \\ 0 & s_y & 0 \end{bmatrix}$ | nhân tọa độ với $s_x$, $s_y$, gốc đứng yên |
| Quay | $\begin{bmatrix} \cos\theta & -\sin\theta & 0 \\ \sin\theta & \cos\theta & 0 \end{bmatrix}$ | quay góc $\theta$ quanh gốc |
| Trượt ngang | $\begin{bmatrix} 1 & \lambda & 0 \\ 0 & 1 & 0 \end{bmatrix}$ | mỗi hàng dời ngang một đoạn $\lambda y$ |

Ma trận quay ở trên giống trong toán phổ thông, nhưng trục $y$ của ảnh hướng xuống nên với $\theta > 0$, ảnh trên màn hình quay theo chiều kim đồng hồ. Chẳng hạn $\theta = 90°$ đưa điểm $(1, 0)$, nằm bên phải gốc, tới $(0, 1)$, nằm bên dưới gốc. Hàm `cv2.getRotationMatrix2D` quy ước ngược lại: góc dương là ngược chiều kim đồng hồ trên màn hình.

![Hình 1: ảnh gốc và kết quả của tịnh tiến, co giãn, quay quanh tâm, trượt ngang và biến đổi phối cảnh. Phần không có dữ liệu được tô đen.](figures/gt-transforms.png)

### Ghép phép biến đổi

Áp $\mathbf{M}_1$ trước rồi tới $\mathbf{M}_2$ tương đương một phép duy nhất $\mathbf{M} = \mathbf{M}_2 \mathbf{M}_1$, với các ma trận $3 \times 3$. Ma trận áp trước đứng bên phải. Thứ tự có ý nghĩa: co giãn 2 lần rồi tịnh tiến $(3, 0)$ đưa điểm $(1, 1)$ tới $(5, 2)$, còn tịnh tiến trước rồi co giãn đưa nó tới $(8, 2)$.

Phép quay ở bảng trên xoay quanh góc trên trái, làm phần lớn ảnh chạy ra ngoài khung. Để quay quanh tâm $(c_x, c_y)$, ta dời tâm về gốc, quay, rồi dời trả lại:

$$
\mathbf{M} = \begin{bmatrix} 1 & 0 & c_x \\ 0 & 1 & c_y \\ 0 & 0 & 1 \end{bmatrix} \begin{bmatrix} \cos\theta & -\sin\theta & 0 \\ \sin\theta & \cos\theta & 0 \\ 0 & 0 & 1 \end{bmatrix} \begin{bmatrix} 1 & 0 & -c_x \\ 0 & 1 & -c_y \\ 0 & 0 & 1 \end{bmatrix}.
$$

Nhân ra được

$$
\mathbf{M} = \begin{bmatrix} \cos\theta & -\sin\theta & c_x - c_x\cos\theta + c_y\sin\theta \\ \sin\theta & \cos\theta & c_y - c_x\sin\theta - c_y\cos\theta \\ 0 & 0 & 1 \end{bmatrix}.
$$

**Ví dụ.** $\theta = 90°$, tâm $(2, 2)$. Hai hàng đầu là $(0, -1, 4)$ và $(1, 0, 0)$. Điểm $(3, 2)$, bên phải tâm, đi tới $x' = -2 + 4 = 2$, $y' = 3$, tức $(2, 3)$, bên dưới tâm.

### Xác định affine từ các cặp điểm

Khi làm khớp hai ảnh, ta không biết các hệ số mà chỉ biết vài cặp điểm tương ứng. Affine có 6 ẩn, mỗi cặp điểm cho 2 phương trình, nên cần 3 cặp điểm không thẳng hàng. Tương tự, bilinear có 8 ẩn và cần 4 cặp, đa thức bậc 2 có 12 ẩn và cần 6 cặp. Nhiều cặp hơn thì giải theo bình phương tối thiểu để giảm ảnh hưởng của sai số khi chọn điểm.

**Ví dụ.** Ba cặp $(0, 0) \to (10, 20)$, $(1, 0) \to (12, 20)$, $(0, 1) \to (11, 23)$. Cặp đầu cho $a_0 = 10$, $b_0 = 20$. Cặp thứ hai cho $a_1 = 2$, $b_1 = 0$. Cặp thứ ba cho $a_2 = 1$, $b_2 = 3$.

## Ánh xạ thuận và ánh xạ ngược

Cách cài đặt trực tiếp là duyệt từng pixel $(x, y)$ của ảnh vào, tính $(x', y')$, làm tròn, rồi ghi giá trị vào đó. Đây là **ánh xạ thuận** (forward mapping). Vì làm tròn, có pixel của ảnh ra được ghi nhiều lần, có pixel không được ghi lần nào và thành lỗ đen. Khi phóng to 2 lần, chỉ khoảng một phần tư số pixel ra được ghi. Trong [phần code](#ánh-xạ-thuận), quay ảnh $512 \times 512$ một góc $30°$ để lại 29 752 lỗ trong vùng ảnh sau khi quay.

**Ánh xạ ngược** (backward mapping) duyệt theo ảnh ra. Với mỗi pixel nguyên $(x', y')$, ta tìm điểm nguồn của nó:

$$
(x, y) = T^{-1}(x', y'),
$$

rồi lấy $g(x', y') = f(x, y)$. Mỗi pixel ra được tính đúng một lần nên không có lỗ. Với affine, giải phương trình $\mathbf{p}' = \mathbf{A}\mathbf{p} + \mathbf{t}$ được

$$
\mathbf{p} = \mathbf{A}^{-1}(\mathbf{p}' - \mathbf{t}),
$$

trong đó $\mathbf{p} = (x, y)^\top$, $\mathbf{p}' = (x', y')^\top$, $\mathbf{A}$ là khối $2 \times 2$ và $\mathbf{t} = (a_0, b_0)^\top$. Phép này đòi $\mathbf{A}$ khả nghịch, tức là biến đổi không ép ảnh thành một đường thẳng. Điểm nguồn rơi ra ngoài ảnh vào thì pixel ra nhận một giá trị quy ước, thường là 0.

![Hình 2: quay ảnh 30 độ quanh tâm bằng ánh xạ thuận (trái) và ánh xạ ngược (giữa). Bên phải phóng to một vùng của ảnh ánh xạ thuận để thấy các lỗ.](figures/gt-mapping.png)

## Nội suy

Điểm nguồn $(x, y) = T^{-1}(x', y')$ nói chung không có tọa độ nguyên, trong khi $f$ chỉ được biết tại tọa độ nguyên. **Nội suy** (interpolation) ước lượng $f(x, y)$ từ các pixel xung quanh.

### Láng giềng gần nhất

Cách đơn giản nhất là lấy pixel gần điểm nguồn nhất:

$$
g(x', y') = f\big(\mathrm{round}(x), \mathrm{round}(y)\big).
$$

Cách này nhanh và không sinh ra giá trị mới, nên dùng cho mask nhãn. Trên ảnh chụp, cạnh chéo thành hình bậc thang, và phóng to thì thấy các ô vuông.

### Song tuyến tính

**Nội suy song tuyến tính** (bilinear) dùng bốn pixel bao quanh điểm nguồn. Đặt

$$
l = \lfloor x \rfloor, \quad a = x - l, \qquad k = \lfloor y \rfloor, \quad b = y - k,
$$

với $\lfloor \cdot \rfloor$ là làm tròn xuống. Bốn pixel là $(l, k)$, $(l+1, k)$, $(l, k+1)$, $(l+1, k+1)$, còn $a, b \in [0, 1)$ là vị trí của điểm trong ô vuông đó. Phải dùng làm tròn xuống: nếu lấy $l = \mathrm{round}(x)$ thì khi phần lẻ lớn hơn $0{,}5$, $a$ bị âm và bốn pixel được chọn không còn bao quanh điểm.

Trước hết nội suy tuyến tính theo $x$ trên hàng $k$ và hàng $k+1$:

$$
f(x, k) \approx (1 - a)\, f(l, k) + a\, f(l+1, k),
$$

$$
f(x, k+1) \approx (1 - a)\, f(l, k+1) + a\, f(l+1, k+1).
$$

Sau đó nội suy theo $y$ giữa hai kết quả:

$$
f(x, y) \approx (1 - b)\, f(x, k) + b\, f(x, k+1).
$$

Thay hai dòng đầu vào dòng cuối:

$$
f(x, y) \approx (1-a)(1-b)\, f(l, k) + a(1-b)\, f(l+1, k) + (1-a)b\, f(l, k+1) + ab\, f(l+1, k+1).
$$

Bốn trọng số không âm và có tổng bằng $1$, nên kết quả luôn nằm giữa giá trị nhỏ nhất và lớn nhất của bốn pixel.

**Ví dụ.** Cho $f(10, 20) = 100$, $f(11, 20) = 200$, $f(10, 21) = 50$, $f(11, 21) = 90$ và điểm nguồn $(10{,}6;\ 20{,}25)$. Ta có $l = 10$, $a = 0{,}6$, $k = 20$, $b = 0{,}25$. Hàng trên cho $0{,}4 \cdot 100 + 0{,}6 \cdot 200 = 160$, hàng dưới cho $0{,}4 \cdot 50 + 0{,}6 \cdot 90 = 74$, kết quả là $0{,}75 \cdot 160 + 0{,}25 \cdot 74 = 138{,}5$. Láng giềng gần nhất sẽ lấy $f(11, 20) = 200$.

### Bicubic

**Nội suy bicubic** dùng $4 \times 4 = 16$ pixel xung quanh và trọng số là đa thức bậc ba theo khoảng cách. Ảnh phóng to sắc nét hơn song tuyến tính, đổi lại tính lâu hơn. Một số trọng số âm nên kết quả có thể vượt khỏi $[0, 255]$ ở cạnh mạnh và phải cắt.

![Hình 3: ảnh camera với một vùng 32×32 pixel được đánh dấu, và vùng đó phóng to 8 lần bằng láng giềng gần nhất, song tuyến tính và bicubic.](figures/gt-interpolation.png)

## Phóng to, thu nhỏ và aliasing

Đổi kích thước là phép co giãn kèm nội suy. OpenCV coi mỗi pixel là một ô vuông và canh cho mép hai ảnh trùng nhau, nên tọa độ nguồn là

$$
x = (x' + 0{,}5)\, s - 0{,}5, \qquad s = \frac{M}{M'},
$$

với $M$, $M'$ là chiều rộng ảnh vào và ảnh ra. Chiều dọc tính tương tự. Công thức này dùng cho nội suy song tuyến tính và bicubic. Riêng `cv2.INTER_NEAREST` lấy thẳng pixel $\lfloor x' s \rfloor$, không dịch nửa pixel.

Khi phóng to ($s < 1$), nội suy không thêm được chi tiết mới, chỉ làm chuyển tiếp giữa các pixel êm hơn. Khi thu nhỏ nhiều ($s > 2$), có vấn đề khác: láng giềng gần nhất và song tuyến tính chỉ đọc 1 hoặc 4 pixel quanh điểm nguồn, phần lớn pixel vào bị bỏ qua. Chi tiết nhỏ hơn khoảng cách lấy mẫu khi đó hiện ra thành hoa văn giả, gọi là **aliasing**. Ví dụ một hàng pixel xen kẽ $0, 255, 0, 255, \dots$, nếu cứ hai pixel lấy một thì được toàn $0$ hoặc toàn $255$, trong khi giá trị đại diện đúng là khoảng 128.

Cách khắc phục là loại bỏ chi tiết quá mịn trước khi lấy mẫu: làm mờ rồi mới thu nhỏ, hoặc dùng `cv2.INTER_AREA`, lấy trung bình mọi pixel vào nằm trong phạm vi của một pixel ra.

![Hình 4: ảnh gồm các vòng tròn ngày càng khít được thu nhỏ 4 lần. Láng giềng gần nhất và song tuyến tính sinh ra nhiều tâm vòng tròn giả rất rõ, với INTER_AREA các vòng giả mờ đi nhiều nhưng chưa mất hẳn.](figures/gt-aliasing.png)

## Biến đổi phối cảnh

Affine giữ các đường song song, nên không mô tả được ảnh chụp xiên một tờ giấy, trong đó hai mép song song hội tụ về xa. **Biến đổi phối cảnh** (homography) dùng ma trận $3 \times 3$ với hàng cuối tùy ý:

$$
x' = \frac{h_{11}x + h_{12}y + h_{13}}{h_{31}x + h_{32}y + h_{33}}, \qquad y' = \frac{h_{21}x + h_{22}y + h_{23}}{h_{31}x + h_{32}y + h_{33}},
$$

với $h_{ij}$ là các phần tử của ma trận. Nhân cả ma trận với một số khác $0$ không đổi kết quả, nên còn 8 ẩn và cần 4 cặp điểm, trong đó không có ba điểm nào thẳng hàng. Trong OpenCV là `cv2.getPerspectiveTransform` và `cv2.warpPerspective`. Ánh xạ ngược và nội suy làm như với affine.

## Code Python

### Thư viện và kiểu dữ liệu

Ảnh vào là `data.camera()`, ảnh xám `uint8` shape `(512, 512)`. Ma trận affine là mảng `float64` shape `(2, 3)`. Tọa độ nguồn của mọi pixel ra được giữ trong hai mảng số thực cùng shape với ảnh ra.

```python
import numpy as np
import cv2
from skimage import data

img = data.camera()
H, W = img.shape
```

### Ma trận affine

```python
def to3(M):
    return np.vstack([M, [0, 0, 1]])

def rotation(theta_deg, cx, cy):
    t = np.radians(theta_deg)
    R = np.array([[np.cos(t), -np.sin(t), 0], [np.sin(t), np.cos(t), 0], [0, 0, 1]])
    T1 = np.array([[1, 0, -cx], [0, 1, -cy], [0, 0, 1]])
    T2 = np.array([[1, 0, cx], [0, 1, cy], [0, 0, 1]])
    return (T2 @ R @ T1)[:2]

print(rotation(90, 2, 2).round(6) + 0)
print(rotation(90, 2, 2) @ [3, 2, 1])
M = rotation(30, (W - 1) / 2, (H - 1) / 2)
ref_M = cv2.getRotationMatrix2D(((W - 1) / 2, (H - 1) / 2), -30, 1.0)
print("khớp getRotationMatrix2D:", np.allclose(M, ref_M))

src = np.float32([[0, 0], [1, 0], [0, 1]])
dst = np.float32([[10, 20], [12, 20], [11, 23]])
print(cv2.getAffineTransform(src, dst) + 0)
```

Kết quả:

```text
[[ 0. -1.  4.]
 [ 1.  0.  0.]]
[2. 3.]
khớp getRotationMatrix2D: True
[[ 2.  1. 10.]
 [ 0.  3. 20.]]
```

- `T2 @ R @ T1`: `@` là nhân ma trận, `T1` được áp trước.
- `np.vstack`: ghép thêm hàng vào dưới ma trận. `np.radians`: đổi độ sang radian.
- `np.allclose`: `True` nếu hai mảng số thực gần bằng nhau.
- `[:2]`: giữ hai hàng đầu.
- `+ 0`: đổi `-0.` thành `0.` khi in.
- `cv2.getRotationMatrix2D(tâm, góc, tỉ_lệ)`: góc dương là ngược chiều kim đồng hồ, nên ta truyền $-30$.
- `cv2.getAffineTransform(src, dst)`: giải ma trận từ 3 cặp điểm.

### Ánh xạ thuận

```python
def transform_points(M, x, y):
    return (M[0, 0] * x + M[0, 1] * y + M[0, 2],
            M[1, 0] * x + M[1, 1] * y + M[1, 2])

ys, xs = np.indices((H, W))
xn, yn = transform_points(M, xs, ys)
xn, yn = np.rint(xn).astype(int), np.rint(yn).astype(int)
inside = (xn >= 0) & (xn < W) & (yn >= 0) & (yn < H)

forward = np.zeros_like(img)
forward[yn[inside], xn[inside]] = img[ys[inside], xs[inside]]
written = np.zeros((H, W), bool)
written[yn[inside], xn[inside]] = True

M_inv = np.linalg.inv(to3(M))[:2]
sx, sy = transform_points(M_inv, xs, ys)
covered = (sx >= 0) & (sx <= W - 1) & (sy >= 0) & (sy <= H - 1)
print("số lỗ:", int((covered & ~written).sum()), "trên", int(covered.sum()), "pixel")
```

Kết quả:

```text
số lỗ: 29752 trên 221156 pixel
```

- `np.indices((H, W))`: hai mảng chỉ số hàng và cột của mọi pixel.
- `forward[yn[inside], xn[inside]] = ...`: ghi theo cặp chỉ số. Nhiều pixel nguồn cùng đích thì chỉ một giá trị được giữ.
- `covered`: những pixel ra có điểm nguồn nằm trong ảnh vào. `~written` là phủ định của `written`.
- `np.zeros_like(img)`: mảng toàn 0 cùng shape và kiểu với `img`. `np.linalg.inv`: ma trận nghịch đảo.

### Warp affine bằng ánh xạ ngược

```python
def warp_affine(img, M, interp="linear"):
    H, W = img.shape
    M_inv = np.linalg.inv(to3(M))[:2]
    ys, xs = np.indices((H, W))
    x, y = transform_points(M_inv, xs, ys)

    pad = np.pad(img.astype(np.float64), 2)          # viền 0 rộng 2 pixel
    x = np.clip(x + 2, 0, W + 2)
    y = np.clip(y + 2, 0, H + 2)

    if interp == "nearest":
        out = pad[np.rint(y).astype(int), np.rint(x).astype(int)]
    else:
        l, k = np.floor(x).astype(int), np.floor(y).astype(int)
        a, b = x - l, y - k
        top = (1 - a) * pad[k, l] + a * pad[k, l + 1]
        bottom = (1 - a) * pad[k + 1, l] + a * pad[k + 1, l + 1]
        out = (1 - b) * top + b * bottom
    return np.rint(out).astype(np.uint8)
```

- `np.pad(img, 2)`: thêm viền 0, để điểm nguồn nằm ngoài ảnh nhận giá trị 0 mà không cần `if`. Tọa độ được cộng 2 cho khớp và cắt để chỉ số không vượt mảng.
- `pad[k, l]`: `k`, `l` là mảng shape `(H, W)`, kết quả cũng shape `(H, W)`.

### So với OpenCV

```python
for name, flag in [("nearest", cv2.INTER_NEAREST), ("linear", cv2.INTER_LINEAR)]:
    mine = warp_affine(img, M, name)
    ref = cv2.warpAffine(img, M, (W, H), flags=flag)
    diff = np.abs(mine.astype(int) - ref)
    print(f"{name:<8} lớn nhất {diff.max():>3} | trung bình {diff.mean():.4f} | pixel khác {(diff > 0).mean():.2%}")
```

Kết quả:

```text
nearest  lớn nhất   0 | trung bình 0.0000 | pixel khác 0.00%
linear   lớn nhất   1 | trung bình 0.0001 | pixel khác 0.01%
```

- `cv2.warpAffine(img, M, (W, H), flags=...)`: `M` là ma trận thuận, hàm tự tính nghịch đảo. Kích thước ra ghi theo thứ tự (rộng, cao).

Kết quả trên chạy với OpenCV 5.0. OpenCV 4.x tính `warpAffine` bằng số điểm cố định, tọa độ nguồn được làm tròn tới $1/32$ pixel: cũng đoạn code này với bản 4.10 cho `linear` lệch nhiều nhất 4 mức và 6,76% pixel khác, còn `nearest` vẫn trùng.

### Thu nhỏ và aliasing

```python
stripes = np.tile(np.array([0, 0, 0, 255], np.uint8), (8, 16))
for name, flag in [("nearest", cv2.INTER_NEAREST), ("linear", cv2.INTER_LINEAR), ("area", cv2.INTER_AREA)]:
    small = cv2.resize(stripes, (16, 4), interpolation=flag)
    print(f"{name:<8}", np.unique(small))
```

Kết quả:

```text
nearest  [0]
linear   [0]
area     [64]
```

- `np.tile(mảng, (8, 16))`: lặp mảng thành ảnh $8 \times 64$, cứ 4 cột thì có 1 cột trắng.
- `cv2.resize(..., (16, 4))`: thu nhỏ còn rộng 16, cao 4, tức là $s = 4$ theo chiều ngang.

Độ sáng trung bình của ảnh sọc là $255/4 \approx 64$. Chỉ `INTER_AREA` giữ được giá trị này, hai cách kia cho ảnh đen hoàn toàn.

## Dễ nhầm

- `cv2.warpAffine` và `cv2.resize` nhận kích thước `(rộng, cao)`, ngược với `img.shape`.
- Truyền ma trận nghịch đảo vào `cv2.warpAffine` mà không đặt cờ `cv2.WARP_INVERSE_MAP` thì ảnh bị biến đổi theo chiều ngược.
- Resize hay xoay mask nhãn bằng nội suy tuyến tính sinh ra giá trị nằm giữa hai nhãn. Dùng `cv2.INTER_NEAREST`.
- Biến đổi ảnh mà quên biến đổi tọa độ box, điểm mốc đi kèm bằng cùng ma trận.

## Bài tiếp theo

Aliasing cho thấy có lúc cần làm mờ ảnh trước khi xử lý tiếp. Lọc không gian và làm trơn ảnh tính mỗi pixel ra từ cả một vùng lân cận của pixel vào.

## Tham khảo

- Lý Quốc Ngọc, bài giảng *Digital Image & Video Processing*, chương 3.
- R. Szeliski, *Computer Vision: Algorithms and Applications*, mục về image warping.
- Tài liệu OpenCV: *Geometric Transformations of Images*, `cv2.warpAffine`, `cv2.resize`.
- Code vẽ hình: `figures/gt_figures.py`.
