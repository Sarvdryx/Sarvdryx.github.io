---
title: 'PCA: giảm chiều dữ liệu mà giữ được nhiều thông tin nhất'
date: '2026-12-24'
summary: 'Giảm chiều dữ liệu mà giữ được nhiều thông tin nhất: từ ý tưởng, hiệp phương sai cho tới ví dụ tính tay và code NumPy.'
lessons:
- eigen-pca
tags:
- đại số tuyến tính
- PCA
- giảm chiều
lang: vi
---

> **Bài này trả lời:** nếu chỉ được giữ lại vài con số cho mỗi mẫu dữ liệu thì nên giữ những con số nào?
>
> **Nên đọc trước:** Trị riêng và vector riêng, phần hình chiếu trong Tích vô hướng.

Để khởi động sao cho các bạn dễ hình dung nhất, mình sẽ lấy ví dụ đơn giản sau. Giả sử chúng ta có một vật thể 3D và chúng ta muốn nhìn nó ở góc nhìn 2D sao cho lượng thông tin (hình dáng, cấu trúc,...) được bảo toàn tối đa. Đấy là ý tưởng cốt lõi của phép PCA.

## Ý tưởng

Dữ liệu nhiều chiều thường có các chiều đi cùng nhau, ví dụ chiều cao và cân nặng, hay hai pixel nằm cạnh nhau. Thông tin bị lặp, nên có thể mô tả gần đủ bằng ít số hơn.

PCA (Principal Component Analysis) tìm một hệ trục mới sao cho **trục đầu tiên nằm theo hướng dữ liệu trải rộng nhất**, trục thứ hai vuông góc với nó và trải rộng nhất trong phần còn lại, cứ thế tiếp tục. Muốn giảm chiều thì chỉ giữ vài trục đầu.

Vì sao "trải rộng" lại là thông tin? Nếu chiếu lên một hướng mà mọi điểm chụm vào một chỗ thì không còn phân biệt được điểm nào với điểm nào.

![Hình 1: trái là dữ liệu và hai trục chính, độ dài mũi tên tỉ lệ với độ lệch chuẩn theo hướng đó. Phải là dữ liệu sau khi chiếu lên trục chính thứ nhất, đoạn xám là phần bị mất.](figures/pca-projection.png)

## Kiến thức cần thêm: hiệp phương sai

Phần này chỉ giới thiệu vừa đủ dùng, chi tiết nằm ở cụm Xác suất thống kê.

Cho $N$ mẫu, đặc trưng $x$ có trung bình $\bar{x} = \frac1N\sum_i x_i$.

- **Phương sai** đo một đặc trưng phân tán bao nhiêu quanh trung bình: $\mathrm{Var}(x) = \frac1N\sum_i (x_i - \bar{x})^2$.
- **Hiệp phương sai** đo hai đặc trưng biến thiên cùng nhau thế nào: $\mathrm{Cov}(x, y) = \frac1N\sum_i (x_i - \bar{x})(y_i - \bar{y})$. Dương là cùng tăng, âm là một tăng một giảm, bằng $0$ là không tương quan tuyến tính.

Gom lại cho $D$ đặc trưng thì được **ma trận hiệp phương sai** $C \in \mathbb{R}^{D \times D}$. Gọi $X_c \in \mathbb{R}^{N \times D}$ là dữ liệu đã trừ trung bình, mỗi dòng một mẫu:

$$
C = \frac{1}{N} X_c^\top X_c, \qquad C_{jj} = \text{phương sai của đặc trưng } j, \quad C_{jk} = \text{hiệp phương sai của } j \text{ và } k.
$$

$C$ luôn đối xứng, nên theo định lý phổ nó có đủ vector riêng vuông góc nhau.

Nhiều thư viện chia cho $N - 1$ thay vì $N$. Các trục tìm được không đổi, chỉ trị riêng sai khác một hệ số.

## Vì sao đáp án là vector riêng

Chiếu các điểm đã trừ trung bình lên một hướng $\mathbf{u}$ có độ dài 1. Tọa độ mới là $X_c\mathbf{u}$, và phương sai của nó là

$$
\frac{1}{N}\|X_c \mathbf{u}\|^2 = \frac1N \mathbf{u}^\top X_c^\top X_c\, \mathbf{u} = \mathbf{u}^\top C\, \mathbf{u}.
$$

Bài toán: tìm $\mathbf{u}$ để $\mathbf{u}^\top C\mathbf{u}$ lớn nhất, với ràng buộc $\mathbf{u}^\top\mathbf{u} = 1$. Dùng nhân tử Lagrange:

$$
\mathcal{L} = \mathbf{u}^\top C\mathbf{u} - \lambda(\mathbf{u}^\top\mathbf{u} - 1), \qquad \nabla_{\mathbf{u}}\mathcal{L} = 2C\mathbf{u} - 2\lambda\mathbf{u} = \mathbf{0} \;\Rightarrow\; \boxed{C\mathbf{u} = \lambda\mathbf{u}}
$$

Vậy $\mathbf{u}$ phải là vector riêng của $C$. Thay ngược lại: $\mathbf{u}^\top C\mathbf{u} = \lambda$. **Trị riêng chính là phương sai theo hướng đó**, nên trục tốt nhất là vector riêng có trị riêng lớn nhất.

## Các bước của PCA

1. Trừ trung bình từng cột: $X_c = X - \bar{\mathbf{x}}$.
2. Tính $C = \frac1N X_c^\top X_c$.
3. Tìm trị riêng, vector riêng của $C$, sắp theo trị riêng **giảm dần**.
4. Giữ $k$ vector riêng đầu làm các cột của $W_k \in \mathbb{R}^{D \times k}$.
5. Tọa độ mới: $Z = X_c W_k \in \mathbb{R}^{N \times k}$. Dựng lại gần đúng: $\hat{X} = Z W_k^\top + \bar{\mathbf{x}}$.

**Chọn $k$ thế nào?** Nhìn tỉ lệ phương sai giữ lại, thường lấy $k$ nhỏ nhất để đạt khoảng 90 đến 95%:

$$
\frac{\lambda_1 + \dots + \lambda_k}{\lambda_1 + \dots + \lambda_D}.
$$

## Ví dụ tính tay

Bốn điểm $(5,5),\ (1,1),\ (4,2),\ (2,4)$. Trung bình là $(3, 3)$. Trừ đi thì còn $(2,2),\ (-2,-2),\ (1,-1),\ (-1,1)$.

$$
C = \frac14\begin{pmatrix} 4+4+1+1 & 4+4-1-1 \\ 4+4-1-1 & 4+4+1+1 \end{pmatrix} = \begin{pmatrix} 2{,}5 & 1{,}5 \\ 1{,}5 & 2{,}5 \end{pmatrix}.
$$

$\det(C - \lambda I) = (2{,}5 - \lambda)^2 - 1{,}5^2 = 0$ cho $\lambda_1 = 4$ với $\mathbf{u}_1 = \frac{1}{\sqrt2}(1,1)$, và $\lambda_2 = 1$ với $\mathbf{u}_2 = \frac{1}{\sqrt2}(1,-1)$.

Chỉ giữ $\mathbf{u}_1$ thì còn $4/5 = 80\%$ phương sai. Tọa độ mới của điểm $(5,5)$ là $(2,2)\cdot\mathbf{u}_1 = 2\sqrt2 \approx 2{,}83$. Hai điểm $(4,2)$ và $(2,4)$ đều chiếu về $0$: chúng chỉ khác nhau theo hướng $\mathbf{u}_2$ đã bị bỏ.

## Thử bằng NumPy

Mình viết đúng năm bước ở trên, mỗi bước vài dòng, trên bốn điểm của ví dụ tính tay. Các đoạn nối tiếp nhau, chạy lần lượt từ trên xuống.

### Thư viện và kiểu dữ liệu

Bài này chỉ dùng **NumPy**, mọi biến đều là `ndarray` số thực. $N = 4$ mẫu, $D = 2$ đặc trưng, giữ lại $k = 1$ chiều.

| Biến | Shape | Là gì |
|---|---|---|
| `X` | `(4, 2)` | dữ liệu gốc, mỗi dòng một mẫu |
| `mean` | `(2,)` | trung bình của từng đặc trưng |
| `Xc` | `(4, 2)` | dữ liệu đã trừ trung bình |
| `C` | `(2, 2)` | ma trận hiệp phương sai |
| `lam`, `U` | `(2,)`, `(2, 2)` | trị riêng, vector riêng (theo cột) |
| `W` | `(2, 1)` | $k$ vector riêng đầu tiên |
| `Z` | `(4, 1)` | tọa độ mới, đã giảm chiều |

### Bước 1: trừ trung bình

```python
import numpy as np

X = np.array([[5., 5.], [1., 1.], [4., 2.], [2., 4.]])
mean = X.mean(axis=0)
Xc = X - mean
print("trung bình:", mean)
print("Xc =", Xc.tolist())
```

Kết quả:

```text
trung bình: [3. 3.]
Xc = [[2.0, 2.0], [-2.0, -2.0], [1.0, -1.0], [-1.0, 1.0]]
```

- `X.mean(axis=0)`: lấy trung bình **dọc theo các dòng**, nên mỗi cột (mỗi đặc trưng) ra một số. Quên `axis=0` thì NumPy lấy trung bình của cả ma trận.
- `X - mean`: `(4, 2)` trừ `(2,)`, NumPy tự trừ `mean` vào từng dòng (broadcasting).

### Bước 2: ma trận hiệp phương sai

```python
C = Xc.T @ Xc / len(X)
print(C)
```

Kết quả:

```text
[[2.5 1.5]
 [1.5 2.5]]
```

- `Xc.T @ Xc`: shape `(2, 4)` nhân `(4, 2)` ra `(2, 2)`.
- `len(X)`: số dòng của `X`, tức là $N$.

### Bước 3: trị riêng, vector riêng, xếp giảm dần

```python
lam, U = np.linalg.eigh(C)
order = np.argsort(lam)[::-1]
lam, U = lam[order], U[:, order]
print("thứ tự:", order, "| trị riêng:", lam.round(4))
```

Kết quả:

```text
thứ tự: [1 0] | trị riêng: [4. 1.]
```

- `np.linalg.eigh(C)`: trị riêng và vector riêng của ma trận đối xứng, trị riêng xếp **tăng dần**.
- `np.argsort(lam)`: trả về **vị trí** của các phần tử nếu xếp tăng dần, không phải giá trị. `[::-1]` đảo ngược lại thành giảm dần.
- `U[:, order]`: sắp lại các **cột** của `U` theo đúng thứ tự mới, để cột thứ $i$ vẫn đi với trị riêng thứ $i$.

### Bước 4: giữ k trục đầu

```python
k = 1
W = U[:, :k]
print("shape của W:", W.shape, "| tỉ lệ phương sai giữ lại:", (lam[:k].sum() / lam.sum()).round(2))
```

Kết quả:

```text
shape của W: (2, 1) | tỉ lệ phương sai giữ lại: 0.8
```

- `U[:, :k]`: mọi dòng, các cột từ đầu tới **trước** cột `k`. Kết quả vẫn là ma trận 2 chiều.
- `lam[:k].sum()`: tổng `k` trị riêng đầu.

### Bước 5: tọa độ mới và dựng lại

```python
Z = Xc @ W
if Z[0, 0] < 0:          # dấu của vector riêng là tùy ý, chọn dấu dương cho điểm đầu
    W, Z = -W, -Z
print("tọa độ mới:", Z.ravel().round(2) + 0.)

X_hat = Z @ W.T + mean
print("dựng lại:", X_hat.round(2).tolist())
```

Kết quả:

```text
tọa độ mới: [ 2.83 -2.83  0.    0.  ]
dựng lại: [[5.0, 5.0], [1.0, 1.0], [3.0, 3.0], [3.0, 3.0]]
```

- `Xc @ W`: chiếu từng mẫu lên các trục đã giữ, `(4, 2)` nhân `(2, 1)` ra `(4, 1)`.
- `Z.ravel()`: duỗi mảng thành 1 chiều để in cho gọn. `+ 0.` để đổi `-0.` thành `0.`.
- `Z @ W.T + mean`: quay về hệ trục cũ rồi cộng trung bình lại. Kết quả chỉ gần đúng vì đã bỏ một trục.

### Sai số khi dựng lại

```python
sai_so = ((X - X_hat) ** 2).sum(axis=1).mean()
print("sai số trung bình:", sai_so.round(4))
```

Kết quả:

```text
sai số trung bình: 1.0
```

- `** 2`: bình phương từng phần tử.
- `.sum(axis=1)`: cộng theo từng dòng, ra bình phương khoảng cách của mỗi mẫu. `.mean()` lấy trung bình trên các mẫu.

Sai số trung bình khi dựng lại đúng bằng $\lambda_2 = 1$, tức là **tổng các trị riêng bị bỏ**. Vậy "giữ phương sai lớn nhất" và "mất ít nhất khi dựng lại" là một.

## Chú ý

- **Quên trừ trung bình:** trục đầu tiên khi đó chỉ về phía điểm trung bình chứ không phải hướng dữ liệu trải rộng.
- **Đơn vị khác nhau:** đặc trưng đo bằng mm có phương sai lớn gấp triệu lần khi đo bằng m, và sẽ chiếm hết trục đầu. Nếu các đặc trưng khác đơn vị thì chia thêm cho độ lệch chuẩn.
- **Rò rỉ dữ liệu:** trung bình và $W_k$ chỉ được tính trên tập train, rồi áp dụng cho val và test.
- **PCA không biết nhãn.** Hướng trải rộng nhất chưa chắc là hướng tách các lớp tốt nhất.

## Bài tiếp theo

Với ảnh $1024 \times 1024$ thì $C$ có $10^{12}$ phần tử, không thể tính trực tiếp. SVD cho ra cùng kết quả mà không cần lập $C$. Ứng dụng PCA vào xử lý ảnh nằm ở phép biến đổi Karhunen–Loève.

## Tham khảo

- Slide Toán ứng dụng và thống kê, bài Phân tích ma trận, HCMUS.
- I. Goodfellow, Y. Bengio, A. Courville, *Deep Learning*, chương 2.
- Code vẽ hình: `figures/pca_figures.py`.
