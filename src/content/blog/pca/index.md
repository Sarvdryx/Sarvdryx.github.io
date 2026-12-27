---
title: 'PCA: giảm chiều dữ liệu mà giữ được nhiều thông tin nhất'
date: '2026-12-24'
summary: 'Giảm chiều dữ liệu mà giữ được nhiều thông tin nhất: từ ý tưởng đổi hệ trục, bài toán tối ưu với nhân tử Lagrange cho tới ví dụ tính tay và code NumPy.'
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
> **Nên đọc trước:** Ma trận trực giao, Tích vô hướng, Trị riêng và vector riêng. Phần hiệp phương sai nằm ở bài mở đầu Xác suất thống kê.

Để khởi động sao cho các bạn dễ hình dung nhất, mình sẽ lấy ví dụ đơn giản sau. Giả sử chúng ta có một vật thể 3D và chúng ta muốn nhìn nó ở góc nhìn 2D sao cho lượng thông tin (hình dáng, cấu trúc,...) được bảo toàn tối đa. Đấy là ý tưởng cốt lõi của phép PCA.

## Vấn đề

Một bức ảnh $1024 \times 1024$ có hơn $10^6$ điểm ảnh. Nếu coi mỗi điểm ảnh là một chiều thì mỗi bức ảnh là một vector trong không gian $10^6$ chiều. Nhưng với một bức ảnh thông thường (không nhiễu), hai điểm ảnh nằm cạnh nhau thường có giá trị gần giống nhau, tức là trong không gian $10^6$ chiều ấy thì đa phần là bị lặp thông tin. Không chỉ ảnh, dữ liệu nào cũng hay gặp chuyện này, ví dụ chiều cao và cân nặng thường tăng cùng nhau.

Ta cần tìm một phép biến đổi làm giảm được số chiều dữ liệu nhưng vẫn đảm bảo những yêu cầu sau:

- giảm số chiều mà vẫn bảo toàn phần lớn đặc trưng chính (các chiều mới có phương sai lớn và không tương quan với nhau)
- cực tiểu hóa lượng thông tin bị mất

**PCA** (Principal Component Analysis) là phép biến đổi đó. Từ đây tới hết phần Lagrange, mình sẽ cùng các bạn tự dựng ra nó từng bước một.

## Đổi hệ trục

Ý tưởng gốc: đổi hẳn sang một hệ trục tọa độ mới, sao cho vài trục đầu đã mô tả gần đủ dữ liệu. Cho $\mathbf{x} \in \mathbb{R}^n$ là một mẫu dữ liệu **đã trừ trung bình**, tức là gốc tọa độ được dời về tâm của dữ liệu. Gọi các trục mới là $\mathbf{a}_1, \dots, \mathbf{a}_n$, điều kiện là chúng phải trực chuẩn (trực giao và có độ dài bằng 1):

$$
\mathbf{a}_i^\top \mathbf{a}_i = 1, \qquad \mathbf{a}_i^\top \mathbf{a}_j = 0 \quad (i \neq j).
$$

Tọa độ của $\mathbf{x}$ trên trục $\mathbf{a}_i$ chính là độ dài hình chiếu của $\mathbf{x}$ xuống trục đó. Ở bài Tích vô hướng ta đã biết

$$
\mathbf{a}_i^\top \mathbf{x} = \|\mathbf{a}_i\|\, \|\mathbf{x}\| \cos\theta,
$$

mà $\|\mathbf{a}_i\| = 1$ nên chỉ còn lại $\|\mathbf{x}\|\cos\theta$, đúng bằng độ dài hình chiếu (có dấu). Đó là lý do ta ép các trục phải có độ dài 1. Vậy

$$
\boxed{y_i = \mathbf{a}_i^\top \mathbf{x}}
$$

Xếp các trục thành **cột** của ma trận $A = (\mathbf{a}_1\ \mathbf{a}_2\ \cdots\ \mathbf{a}_n)$ thì tính được cả $n$ tọa độ trong một phép nhân:

$$
\mathbf{y} = A^\top \mathbf{x}.
$$

**Ví dụ.** Trong mặt phẳng, lấy hai trục mới là $\mathbf{a}_1 = \frac{1}{\sqrt2}(1, 1)$ và $\mathbf{a}_2 = \frac{1}{\sqrt2}(1, -1)$. Điểm $\mathbf{x} = (2, 2)$ có tọa độ mới là $y_1 = \frac{2 + 2}{\sqrt2} = 2\sqrt2$ và $y_2 = \frac{2 - 2}{\sqrt2} = 0$. Ở hệ trục cũ phải nhớ hai số, ở hệ trục mới chỉ cần một, vì số còn lại bằng 0.

## Đi ngược lại từ y ra x

Vì các trục là trực chuẩn với nhau nên $A$ là ma trận trực giao: $A A^\top = I$. Nhân $A$ vào bên trái hai vế của $\mathbf{y} = A^\top\mathbf{x}$, ta được

$$
\mathbf{x} = A\mathbf{y} = y_1\mathbf{a}_1 + y_2\mathbf{a}_2 + \dots + y_n\mathbf{a}_n = \sum_{i=1}^{n} y_i \mathbf{a}_i.
$$

Khỏi phải tính ma trận nghịch đảo. Tới đây ta chỉ mới đổi hệ trục, giữ đủ $n$ tọa độ nên chưa mất gì cả.

## Giảm chiều dữ liệu

Thay vì giữ cả $n$ tọa độ thì ta lấy $k$ cái đầu thôi:

$$
\hat{\mathbf{x}} = \sum_{i=1}^{k} y_i \mathbf{a}_i \qquad (k < n).
$$

Lúc này phần dữ liệu mất mát sẽ là

$$
\|\mathbf{x} - \hat{\mathbf{x}}\|^2 = \Big\|\sum_{i=k+1}^{n} y_i\mathbf{a}_i\Big\|^2 = \sum_{i=k+1}^{n}\sum_{j=k+1}^{n} y_i y_j\, \mathbf{a}_i^\top\mathbf{a}_j = \boxed{\sum_{i=k+1}^{n} y_i^2}
$$

Sở dĩ biến đổi ra được như trên là vì khi $i = j$ thì $\mathbf{a}_i^\top\mathbf{a}_i = 1$ nên chỉ còn $y_i^2$, còn khi $i \neq j$ thì $\mathbf{a}_i^\top\mathbf{a}_j = 0$ do điều kiện trực chuẩn ban đầu. Nói gọn lại: **mất mát là tổng bình phương các tọa độ bị bỏ**.

## Tối ưu mất mát trên toàn bộ tập dữ liệu

Công thức trên mới tính cho một điểm. Hệ trục $A$ thì dùng chung cho mọi điểm, nên ta cần chọn nó sao cho mất mát **trung bình** trên cả tập dữ liệu là nhỏ nhất. Cách làm là cực tiểu kỳ vọng của độ mất mát:

$$
E\big[\|\mathbf{x} - \hat{\mathbf{x}}\|^2\big] = E\Big[\sum_{i=k+1}^{n} y_i^2\Big].
$$

Một số thì bằng chuyển vị của chính nó, nên $y_i = \mathbf{a}_i^\top\mathbf{x} = \mathbf{x}^\top\mathbf{a}_i$ và $y_i^2 = \mathbf{a}_i^\top\mathbf{x}\,\mathbf{x}^\top\mathbf{a}_i$. Vì $\mathbf{a}_i$ không phụ thuộc vào mẫu nên ta kéo nó ra ngoài kỳ vọng:

$$
E\big[\|\mathbf{x} - \hat{\mathbf{x}}\|^2\big] = \sum_{i=k+1}^{n} \mathbf{a}_i^\top \underbrace{E[\mathbf{x}\mathbf{x}^\top]}_{C}\, \mathbf{a}_i = \sum_{i=k+1}^{n} \mathbf{a}_i^\top C\,\mathbf{a}_i.
$$

$C$ chính là **ma trận hiệp phương sai** của dữ liệu (nhờ $\mathbf{x}$ đã trừ trung bình). Đường chéo của nó là phương sai của từng chiều, các ô còn lại cho biết hai chiều biến thiên cùng nhau thế nào. Chi tiết nằm ở bài mở đầu Xác suất thống kê, còn ở đây chỉ cần nhớ hai điều:

- $C$ luôn đối xứng, nên theo định lý phổ nó có đủ $n$ vector riêng trực chuẩn.
- Với $N$ mẫu, xếp mỗi mẫu đã trừ trung bình thành một dòng của $X_c \in \mathbb{R}^{N \times n}$ thì $C = \frac1N X_c^\top X_c$.

## Giải bằng nhân tử Lagrange

Bài toán đặt ra:

$$
\min_{\mathbf{a}_i}\ \sum_{i=k+1}^{n} \mathbf{a}_i^\top C\,\mathbf{a}_i \qquad \text{với } \mathbf{a}_i^\top\mathbf{a}_i = 1,\ \ \mathbf{a}_i^\top\mathbf{a}_j = 0\ (i \neq j).
$$

Đây là hàm nhiều biến có ràng buộc nên ta áp nhân tử Lagrange. Tạm thời mình chỉ đưa ràng buộc độ dài vào, còn ràng buộc vuông góc lát nữa sẽ tự thỏa:

$$
F = \sum_{i=k+1}^{n} \mathbf{a}_i^\top C\,\mathbf{a}_i + \sum_{i=k+1}^{n} \lambda_i\big(1 - \mathbf{a}_i^\top\mathbf{a}_i\big).
$$

Lấy đạo hàm theo từng $\mathbf{a}_i$ rồi cho bằng $\mathbf{0}$ (vì $C$ đối xứng nên đạo hàm của $\mathbf{a}^\top C\mathbf{a}$ là $2C\mathbf{a}$):

$$
\frac{\partial F}{\partial \mathbf{a}_i} = 2C\mathbf{a}_i - 2\lambda_i\mathbf{a}_i = \mathbf{0} \;\Rightarrow\; \boxed{C\mathbf{a}_i = \lambda_i\mathbf{a}_i}
$$

Đây đúng là định nghĩa của vector riêng. **Các trục cần tìm là các vector riêng của ma trận hiệp phương sai.** Ràng buộc vuông góc cũng xong luôn, vì các vector riêng của ma trận đối xứng chọn được vuông góc với nhau.

**Sai số bằng bao nhiêu?** Thay ngược vào: $\mathbf{a}_i^\top C\,\mathbf{a}_i = \lambda_i\,\mathbf{a}_i^\top\mathbf{a}_i = \lambda_i$. Do đó

$$
\boxed{E\big[\|\mathbf{x} - \hat{\mathbf{x}}\|^2\big] = \sum_{i=k+1}^{n} \lambda_i}
$$

Sai số là **tổng các trị riêng ứng với những trục bị bỏ**. Muốn nó nhỏ nhất thì phải bỏ những trị riêng nhỏ nhất, tức là xếp $\lambda_1 \ge \lambda_2 \ge \dots \ge \lambda_n$ rồi giữ $k$ trục đầu. Các trục được giữ gọi là **trục chính**, còn các tọa độ $y_i$ trên đó gọi là **thành phần chính** (principal component), đúng cái tên của PCA.

## Mất ít nhất cũng là trải rộng nhất

Nhìn lại $\mathbf{a}_i^\top C\,\mathbf{a}_i = \lambda_i$. Vế trái là $E[y_i^2]$, mà $y_i$ có trung bình bằng 0, nên đó cũng là phương sai của $y_i$. Vậy **trị riêng $\lambda_i$ chính là phương sai của dữ liệu dọc theo trục $\mathbf{a}_i$**. Giữ các trị riêng lớn nhất nghĩa là giữ những hướng mà dữ liệu trải rộng nhất.

Vì sao "trải rộng" lại là thông tin? Quay lại vật thể 3D ở đầu bài: nếu chọn góc nhìn mà mọi điểm chụm vào một chỗ thì không còn phân biệt được điểm nào với điểm nào. Góc nhìn tốt là góc mà các điểm tách nhau ra nhiều nhất.

![Hình 1: trái là dữ liệu và hai trục chính, độ dài mũi tên tỉ lệ với độ lệch chuẩn theo hướng đó. Phải là dữ liệu sau khi chiếu lên trục chính thứ nhất, đoạn xám là phần bị mất.](figures/pca-projection.png)

Giờ kiểm lại hai yêu cầu đặt ra ở phần [Vấn đề](#vấn-đề):

- **Phương sai lớn và không tương quan với nhau:** phương sai của $y_i$ là $\lambda_i$ và ta giữ các $\lambda_i$ lớn nhất. Với $i \neq j$ thì hiệp phương sai $E[y_i y_j] = \mathbf{a}_i^\top C\,\mathbf{a}_j = \lambda_j\,\mathbf{a}_i^\top\mathbf{a}_j = 0$, nên các chiều mới không còn lặp thông tin của nhau (theo nghĩa tuyến tính).
- **Mất ít thông tin nhất:** sai số là tổng các trị riêng nhỏ nhất, không có hệ trục trực chuẩn nào cho sai số nhỏ hơn.

## Các bước của PCA

1. Trừ trung bình từng cột: $X_c = X - \bar{\mathbf{x}}$, mỗi dòng của $X \in \mathbb{R}^{N \times n}$ là một mẫu.
2. Tính $C = \frac1N X_c^\top X_c$.
3. Tìm trị riêng, vector riêng của $C$, sắp theo trị riêng **giảm dần**.
4. Giữ $k$ vector riêng đầu làm các cột của $A_k \in \mathbb{R}^{n \times k}$.
5. Tọa độ mới: $Y = X_c A_k \in \mathbb{R}^{N \times k}$. Dựng lại gần đúng: $\hat{X} = Y A_k^\top + \bar{\mathbf{x}}$. Đây là $\mathbf{y} = A^\top\mathbf{x}$ và $\hat{\mathbf{x}} = \sum y_i\mathbf{a}_i$ ở trên, viết cho cả $N$ mẫu cùng lúc. Mỗi mẫu nằm theo dòng nên công thức bị chuyển vị.

**Chọn $k$ thế nào?** Nhìn tỉ lệ phương sai giữ lại, thường lấy $k$ nhỏ nhất để đạt khoảng 90 đến 95%:

$$
\frac{\lambda_1 + \dots + \lambda_k}{\lambda_1 + \dots + \lambda_n}.
$$

## Ví dụ tính tay

Bốn điểm $(5,5),\ (1,1),\ (4,2),\ (2,4)$. Trung bình là $(3, 3)$. Trừ đi thì còn $(2,2),\ (-2,-2),\ (1,-1),\ (-1,1)$.

$$
C = \frac14\begin{pmatrix} 4+4+1+1 & 4+4-1-1 \\ 4+4-1-1 & 4+4+1+1 \end{pmatrix} = \begin{pmatrix} 2{,}5 & 1{,}5 \\ 1{,}5 & 2{,}5 \end{pmatrix}.
$$

$\det(C - \lambda I) = (2{,}5 - \lambda)^2 - 1{,}5^2 = 0$ cho $\lambda_1 = 4$ với $\mathbf{a}_1 = \frac{1}{\sqrt2}(1,1)$, và $\lambda_2 = 1$ với $\mathbf{a}_2 = \frac{1}{\sqrt2}(1,-1)$.

Chỉ giữ $\mathbf{a}_1$ thì còn $4/5 = 80\%$ phương sai. Tọa độ mới của điểm $(5,5)$ là $(2,2)\cdot\mathbf{a}_1 = 2\sqrt2 \approx 2{,}83$. Hai điểm $(4,2)$ và $(2,4)$ đều chiếu về $0$: chúng chỉ khác nhau theo hướng $\mathbf{a}_2$ đã bị bỏ.

## Thử bằng NumPy

Mình viết đúng năm bước ở trên, mỗi bước vài dòng, trên bốn điểm của ví dụ tính tay. Các đoạn nối tiếp nhau, chạy lần lượt từ trên xuống.

### Thư viện và kiểu dữ liệu

Bài này chỉ dùng **NumPy**, mọi biến đều là `ndarray` số thực. $N = 4$ mẫu, $n = 2$ chiều, giữ lại $k = 1$ chiều.

| Biến | Shape | Là gì |
|---|---|---|
| `X` | `(4, 2)` | dữ liệu gốc, mỗi dòng một mẫu |
| `mean` | `(2,)` | trung bình của từng đặc trưng |
| `Xc` | `(4, 2)` | dữ liệu đã trừ trung bình |
| `C` | `(2, 2)` | ma trận hiệp phương sai |
| `lam`, `A` | `(2,)`, `(2, 2)` | trị riêng, vector riêng (theo cột) |
| `Ak` | `(2, 1)` | $A_k$, gồm $k$ vector riêng đầu tiên |
| `Y` | `(4, 1)` | tọa độ mới, đã giảm chiều |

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
lam, A = np.linalg.eigh(C)
order = np.argsort(lam)[::-1]
lam, A = lam[order], A[:, order]
print("thứ tự:", order, "| trị riêng:", lam.round(4))
```

Kết quả:

```text
thứ tự: [1 0] | trị riêng: [4. 1.]
```

- `np.linalg.eigh(C)`: trị riêng và vector riêng của ma trận đối xứng, trị riêng xếp **tăng dần**.
- `np.argsort(lam)`: trả về **vị trí** của các phần tử nếu xếp tăng dần, không phải giá trị. `[::-1]` đảo ngược lại thành giảm dần.
- `A[:, order]`: sắp lại các **cột** của `A` theo đúng thứ tự mới, để cột thứ $i$ vẫn đi với trị riêng thứ $i$.

### Bước 4: giữ k trục đầu

```python
k = 1
Ak = A[:, :k]
print("shape của Ak:", Ak.shape, "| tỉ lệ phương sai giữ lại:", (lam[:k].sum() / lam.sum()).round(2))
```

Kết quả:

```text
shape của Ak: (2, 1) | tỉ lệ phương sai giữ lại: 0.8
```

- `A[:, :k]`: mọi dòng, các cột từ đầu tới **trước** cột `k`. Kết quả vẫn là ma trận 2 chiều.
- `lam[:k].sum()`: tổng `k` trị riêng đầu.

### Bước 5: tọa độ mới và dựng lại

```python
Y = Xc @ Ak
if Y[0, 0] < 0:          # dấu của vector riêng là tùy ý, chọn dấu dương cho điểm đầu
    Ak, Y = -Ak, -Y
print("tọa độ mới:", Y.ravel().round(2) + 0.)

X_hat = Y @ Ak.T + mean
print("dựng lại:", X_hat.round(2).tolist())
```

Kết quả:

```text
tọa độ mới: [ 2.83 -2.83  0.    0.  ]
dựng lại: [[5.0, 5.0], [1.0, 1.0], [3.0, 3.0], [3.0, 3.0]]
```

- `Xc @ Ak`: chiếu từng mẫu lên các trục đã giữ, `(4, 2)` nhân `(2, 1)` ra `(4, 1)`.
- `Y.ravel()`: duỗi mảng thành 1 chiều để in cho gọn. `+ 0.` để đổi `-0.` thành `0.`.
- `Y @ Ak.T + mean`: quay về hệ trục cũ rồi cộng trung bình lại. Kết quả chỉ gần đúng vì đã bỏ một trục.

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

Sai số trung bình khi dựng lại đúng bằng $\lambda_2 = 1$, tức là **tổng các trị riêng bị bỏ**, khớp với công thức đã chứng minh bằng nhân tử Lagrange.

## Chú ý

- **Quên trừ trung bình:** trục đầu tiên khi đó chỉ về phía điểm trung bình chứ không phải hướng dữ liệu trải rộng.
- **Đơn vị khác nhau:** đặc trưng đo bằng mm có phương sai lớn gấp triệu lần khi đo bằng m, và sẽ chiếm hết trục đầu. Nếu các đặc trưng khác đơn vị thì chia thêm cho độ lệch chuẩn.
- **Rò rỉ dữ liệu:** trung bình và $A_k$ chỉ được tính trên tập train, rồi áp dụng cho val và test.
- **PCA không biết nhãn.** Hướng trải rộng nhất chưa chắc là hướng tách các lớp tốt nhất.

## Bài tiếp theo

Với ảnh $1024 \times 1024$ thì $C$ có $10^{12}$ phần tử, không thể tính trực tiếp. SVD cho ra cùng kết quả mà không cần lập $C$. Ứng dụng PCA vào xử lý ảnh nằm ở phép biến đổi Karhunen–Loève.

## Tham khảo

- Slide Toán ứng dụng và thống kê, bài Phân tích ma trận, HCMUS.
- I. Goodfellow, Y. Bengio, A. Courville, *Deep Learning*, chương 2.
- Code vẽ hình: `figures/pca_figures.py`.
