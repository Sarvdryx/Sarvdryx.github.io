---
title: Trị riêng và vector riêng
date: '2026-12-24'
summary: 'Những hướng không bị xoay đi khi nhân với ma trận: định nghĩa, cách tìm, chéo hóa ma trận, và vì sao ma trận đối xứng lại đặc biệt.'
lessons:
- eigenvalues
tags:
- đại số tuyến tính
- trị riêng
- vector riêng
lang: vi
---

> **Bài này trả lời:** khi một ma trận biến đổi cả không gian, có hướng nào không bị xoay đi không, và tìm chúng bằng cách nào?
>
> **Nên đọc trước:** Vector, ma trận (cần định thức), Tích vô hướng (cần khái niệm vuông góc).

Trị riêng và vector riêng là một nội dung không còn quá xa lạ gì với các bạn khi học đại số tuyến tính. Điển hình nhất là chúng ta hay gặp trong bài toán chéo hóa ma trận. Tuy nhiên, lúc đó chúng ta thường không biết vector riêng hay trị riêng thật sự có tác dụng gì. Trong PCA, chúng chính là công cụ tạo nên các tính chất điển hình của phép giảm chiều dữ liệu này. Sau đây chúng ta sẽ cùng ôn lại các điểm lý thuyết quan trọng.

## Định nghĩa

Cho $A$ là ma trận vuông cấp $n$. Vector $\mathbf{v} \neq \mathbf{0}$ là **vector riêng** của $A$ nếu có số $\lambda$ sao cho

$$
A\mathbf{v} = \lambda \mathbf{v}.
$$

Số $\lambda$ gọi là **trị riêng** ứng với $\mathbf{v}$.

Đa số vector khi nhân với $A$ sẽ vừa đổi độ dài vừa đổi phương. Vector riêng thì vẫn nằm trên đường thẳng cũ, chỉ bị kéo dài hoặc co lại $\lambda$ lần ($\lambda < 0$ thì quay ngược chiều).

![Hình 1: trái là trước khi nhân, phải là sau khi nhân với A. Mũi tên đỏ và xanh là hai vector riêng, vẫn nằm trên đường nét đứt cũ. Mũi tên xám không phải vector riêng nên bị lệch sang phương khác.](figures/eigen-directions.png)

## Cách tìm

Chuyển vế: $A\mathbf{v} = \lambda\mathbf{v} \iff (A - \lambda I)\mathbf{v} = \mathbf{0}$.

Ta cần nghiệm $\mathbf{v} \neq \mathbf{0}$. Nếu $A - \lambda I$ khả nghịch thì chỉ có nghiệm $\mathbf{v} = \mathbf{0}$, nên nó phải **không** khả nghịch, tức là

$$
\boxed{\det(A - \lambda I) = 0}
$$

Vế trái là một đa thức bậc $n$ theo $\lambda$, gọi là **đa thức đặc trưng**. Vậy có hai bước:

1. Giải $\det(A - \lambda I) = 0$ để tìm các $\lambda$.
2. Với từng $\lambda$, giải hệ $(A - \lambda I)\mathbf{v} = \mathbf{0}$ để tìm $\mathbf{v}$.

## Ví dụ tính tay

Lấy $A = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$.

**Bước 1.**

$$
\det\begin{pmatrix} 2-\lambda & 1 \\ 1 & 2-\lambda \end{pmatrix} = (2-\lambda)^2 - 1 = 0 \;\Rightarrow\; \lambda_1 = 3,\ \lambda_2 = 1.
$$

**Bước 2.**

- $\lambda_1 = 3$: $\begin{pmatrix} -1 & 1 \\ 1 & -1 \end{pmatrix}\mathbf{v} = \mathbf{0} \Rightarrow v_1 = v_2$, chọn $\mathbf{v}_1 = (1, 1)$.
- $\lambda_2 = 1$: $\begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}\mathbf{v} = \mathbf{0} \Rightarrow v_1 = -v_2$, chọn $\mathbf{v}_2 = (1, -1)$.

**Thử lại:** $A(1, 1)^\top = (3, 3)^\top = 3 \cdot (1, 1)^\top$. Đúng.

Mọi bội khác $0$ của vector riêng cũng là vector riêng, nên người ta thường chuẩn hóa về độ dài 1: $\mathbf{v}_1 = \frac{1}{\sqrt2}(1, 1)$.

**Kiểm tra nhanh kết quả:** tổng các trị riêng bằng tổng đường chéo (vết) của $A$, tích các trị riêng bằng $\det A$. Ở đây $3 + 1 = 2 + 2$ và $3 \cdot 1 = 4 - 1$.

## Chéo hóa ma trận

**Định nghĩa.** Ma trận vuông $A$ gọi là **chéo hóa được** nếu tồn tại ma trận khả nghịch $P$ sao cho

$$
P^{-1}AP = D \quad \text{là ma trận đường chéo}, \qquad \text{hay} \quad A = PDP^{-1}.
$$

**$P$ và $D$ lấy ở đâu ra?** Viết lại thành $AP = PD$ rồi nhìn từng cột: cột thứ $i$ cho $A\mathbf{p}_i = \lambda_i\mathbf{p}_i$. Đây đúng là định nghĩa vector riêng. Vậy **các cột của $P$ là vector riêng, đường chéo của $D$ là các trị riêng tương ứng**.

**Khi nào chéo hóa được?** $P$ phải khả nghịch, nên $A$ cần có đủ $n$ vector riêng độc lập tuyến tính. Cụ thể:

- Đa thức đặc trưng phải có đủ $n$ nghiệm thực (tính cả bội).
- Trị riêng bội $m$ phải cho đủ $m$ vector riêng độc lập tuyến tính.

Hệ quả hay dùng: nếu $A$ có $n$ trị riêng thực khác nhau thì chắc chắn chéo hóa được.

**Các bước:**

1. Giải $\det(A - \lambda I) = 0$, ghi lại các trị riêng và số bội. Thiếu nghiệm thực thì dừng, $A$ không chéo hóa được trên $\mathbb{R}$.
2. Với từng $\lambda_i$, giải $(A - \lambda_i I)\mathbf{v} = \mathbf{0}$. Số vector riêng độc lập ít hơn số bội thì dừng, $A$ không chéo hóa được.
3. Xếp các vector riêng thành cột của $P$, xếp trị riêng lên đường chéo của $D$ **theo đúng thứ tự đó**.

**Ví dụ.** $A = \begin{pmatrix} 1 & 3 & 3 \\ -3 & -5 & -3 \\ 3 & 3 & 1 \end{pmatrix}$ có $\det(A - \lambda I) = -(\lambda - 1)(\lambda + 2)^2$.

- $\lambda = 1$ (bội 1): nghiệm $(t, -t, t)$, chọn $(1, -1, 1)$.
- $\lambda = -2$ (bội 2): cả ba dòng của $A + 2I$ đều cho $x_1 + x_2 + x_3 = 0$, nghiệm $(-t-s,\ t,\ s)$, chọn được 2 vector $(-1, 1, 0)$ và $(-1, 0, 1)$. Bội 2 và có đủ 2 vector, nên chéo hóa được.

$$
P = \begin{pmatrix} 1 & -1 & -1 \\ -1 & 1 & 0 \\ 1 & 0 & 1 \end{pmatrix}, \qquad P^{-1}AP = \begin{pmatrix} 1 & 0 & 0 \\ 0 & -2 & 0 \\ 0 & 0 & -2 \end{pmatrix}.
$$

**Ví dụ không chéo hóa được.** $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$ có $\lambda = 1$ bội 2, nhưng hệ $(A - I)\mathbf{v} = \mathbf{0}$ chỉ cho các vector $(t, 0)$. Thiếu một vector riêng nên không lập được $P$.

**Chéo hóa để làm gì?** Trong hệ trục của các vector riêng, $A$ chỉ còn là phép kéo giãn từng trục nên tính gì cũng dễ. Ví dụ điển hình là lũy thừa, vì các cặp $P^{-1}P$ ở giữa triệt tiêu hết:

$$
A^k = (PDP^{-1})(PDP^{-1})\cdots(PDP^{-1}) = P D^k P^{-1}, \qquad D^k = \begin{pmatrix} \lambda_1^k & & \\ & \ddots & \\ & & \lambda_n^k \end{pmatrix}.
$$

## Ma trận đối xứng

Quay lại ma trận $\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$ ở phần tính tay. Nó đối xứng, và hai vector riêng vuông góc nhau: $(1,1)\cdot(1,-1) = 0$. Đây không phải trùng hợp.

**Định lý phổ.** Nếu $A$ là ma trận thực đối xứng thì mọi trị riêng của nó là số thực, và có thể chọn đủ $n$ vector riêng độ dài 1, đôi một vuông góc. Xếp chúng thành các cột của $Q$, xếp trị riêng lên đường chéo của $\Lambda$:

$$
A = Q \Lambda Q^\top, \qquad Q^\top Q = I.
$$

Đây vẫn là phép chéo hóa $A = PDP^{-1}$ ở trên, nhưng $P = Q$ là ma trận trực giao nên $Q^{-1} = Q^\top$, khỏi phải tính nghịch đảo. Ma trận đối xứng luôn chéo hóa được.

Đọc từ phải sang trái: xoay sang hệ trục của các vector riêng ($Q^\top$), kéo giãn từng trục theo $\lambda_i$ ($\Lambda$), rồi xoay về ($Q$). **Mọi ma trận đối xứng đều chỉ là kéo giãn dọc theo các trục vuông góc.** Ma trận hiệp phương sai luôn đối xứng, nên PCA dựa hoàn toàn vào định lý này.

## Singular values

Trị riêng chỉ có ở ma trận vuông. Với ma trận $A \in \mathbb{R}^{m \times n}$ bất kỳ, ta nhân nó với chuyển vị của chính nó để được một ma trận vuông và đối xứng: $AA^\top$ (cấp $m$) hoặc $A^\top A$ (cấp $n$).

**Trị riêng của $AA^\top$ không bao giờ âm.** Lấy $\mathbf{u}$ là vector riêng độ dài 1 ứng với $\lambda$, nhân $\mathbf{u}^\top$ vào bên trái của $AA^\top\mathbf{u} = \lambda\mathbf{u}$:

$$
\lambda = \lambda\,\mathbf{u}^\top\mathbf{u} = \mathbf{u}^\top A A^\top \mathbf{u} = \|A^\top\mathbf{u}\|^2 \ge 0.
$$

Ma trận đối xứng có mọi trị riêng $\ge 0$ như vậy gọi là **nửa xác định dương**. Vì không âm nên luôn lấy căn được.

**Định nghĩa.** **Singular values** của $A$ là căn bậc hai của các trị riêng của $AA^\top$, xếp giảm dần:

$$
\sigma_i = \sqrt{\lambda_i(AA^\top)}, \qquad \sigma_1 \ge \sigma_2 \ge \dots \ge 0.
$$

Dùng $A^\top A$ cũng ra cùng các giá trị khác $0$, hai bên chỉ khác nhau ở số lượng số $0$. Số singular values khác $0$ đúng bằng hạng của $A$.

**Ví dụ.** $A = \begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix}$ cho $AA^\top = \begin{pmatrix} 9 & 12 \\ 12 & 41 \end{pmatrix}$. Đa thức đặc trưng là $\lambda^2 - 50\lambda + 225 = 0$, nên $\lambda = 45$ hoặc $5$. Vậy $\sigma_1 = \sqrt{45} \approx 6{,}71$ và $\sigma_2 = \sqrt5 \approx 2{,}24$. Để ý trị riêng của chính $A$ là $3$ và $5$, khác hẳn.

Đây là các số nằm trên đường chéo của $\Sigma$ trong SVD.

## Thử bằng NumPy

Các đoạn dưới đây nối tiếp nhau, chạy lần lượt từ trên xuống.

### Thư viện và kiểu dữ liệu

Bài này chỉ dùng **NumPy**. Các hàm tìm trị riêng nằm trong nhóm `np.linalg`:

| Hàm | Dùng cho | Trả về |
|---|---|---|
| `np.linalg.eigh(A)` | ma trận **đối xứng** | trị riêng (tăng dần) và vector riêng trực chuẩn |
| `np.linalg.eig(A)` | ma trận vuông bất kỳ | trị riêng (không theo thứ tự nào) và vector riêng |
| `np.linalg.eigvalsh(A)`, `np.linalg.eigvals(A)` | như hai hàm trên | chỉ trị riêng |

Trị riêng trả về là `ndarray` shape `(n,)`, vector riêng là `ndarray` shape `(n, n)`, **mỗi cột là một vector riêng**.

### Tìm trị riêng, vector riêng

```python
import numpy as np

A = np.array([[2., 1.], [1., 2.]])
lam, Q = np.linalg.eigh(A)

print("trị riêng:", lam.round(4))
print("Q =\n", Q.round(4))
```

Kết quả:

```text
trị riêng: [1. 3.]
Q =
 [[-0.7071  0.7071]
 [ 0.7071  0.7071]]
```

- `lam, Q = ...`: hàm trả về hai thứ cùng lúc, ta hứng bằng hai biến. Không đặt tên biến là `lambda` được vì đó là từ khóa của Python.
- `\n` trong chuỗi: xuống dòng.

### Kiểm tra định nghĩa

```python
v = Q[:, 1]
print("A v == lambda v:", np.allclose(A @ v, lam[1] * v))
print("Q Lambda Q^T == A:", np.allclose(Q @ np.diag(lam) @ Q.T, A))
```

Kết quả:

```text
A v == lambda v: True
Q Lambda Q^T == A: True
```

- `Q[:, 1]`: dấu `:` nghĩa là "lấy hết". Vậy đây là mọi dòng của cột 1, tức **cột thứ hai** (Python đếm từ 0).
- `np.diag(lam)`: đưa vào một vector thì trả về ma trận đường chéo có vector đó nằm trên đường chéo.

### Khi trị riêng là số phức

```python
R = np.array([[0., -1.], [1., 0.]])   # phép quay 90 độ
print(np.linalg.eigvals(R))
```

Kết quả:

```text
[0.+1.j 0.-1.j]
```

- `R` không đối xứng nên phải dùng `eigvals`, không dùng `eigvalsh`.
- `1.j`: Python viết đơn vị ảo $i$ là `j`. Kết quả là $i$ và $-i$.

Phép quay $90^\circ$ làm lệch mọi vector nên không có vector riêng thực nào, trị riêng của nó là số phức. Ma trận không đối xứng có thể gặp trường hợp này.

### Chéo hóa

Lấy lại ma trận $3 \times 3$ và ma trận $P$ đã tìm bằng tay:

```python
B = np.array([[1., 3., 3.], [-3., -5., -3.], [3., 3., 1.]])
P = np.array([[1., -1., -1.], [-1., 1., 0.], [1., 0., 1.]])

P_inv = np.linalg.inv(P)
D = P_inv @ B @ P
print(D.round(4) + 0.)
```

Kết quả:

```text
[[ 1.  0.  0.]
 [ 0. -2.  0.]
 [ 0.  0. -2.]]
```

- `np.linalg.inv(P)`: ma trận nghịch đảo $P^{-1}$.
- `+ 0.`: chỉ để đổi `-0.` thành `0.` cho dễ nhìn, giá trị không đổi.

Dùng nó để tính lũy thừa:

```python
d = np.diag(D)
B5 = P @ np.diag(d**5) @ P_inv
print("khớp với B nhân 5 lần:", np.allclose(B5, np.linalg.matrix_power(B, 5)))
```

Kết quả:

```text
khớp với B nhân 5 lần: True
```

- `np.diag(D)`: đưa vào một **ma trận** thì `np.diag` làm ngược lại, lấy đường chéo ra thành vector.
- `d**5`: lũy thừa 5 từng phần tử.
- `np.linalg.matrix_power(B, 5)`: $B^5$ theo nghĩa nhân ma trận. Viết `B**5` là sai, vì đó là lũy thừa từng phần tử.

### Singular values

```python
C = np.array([[3., 0.], [4., 5.]])
lam = np.linalg.eigvalsh(C @ C.T)
print("căn trị riêng của C C^T:", np.sqrt(lam)[::-1].round(4))
print("NumPy tính thẳng       :", np.linalg.svd(C, compute_uv=False).round(4))
```

Kết quả:

```text
căn trị riêng của C C^T: [6.7082 2.2361]
NumPy tính thẳng       : [6.7082 2.2361]
```

- `np.sqrt(lam)`: căn bậc hai từng phần tử.
- `[::-1]`: đảo ngược thứ tự mảng, vì `eigvalsh` xếp tăng dần còn singular values xếp giảm dần.
- `np.linalg.svd(C, compute_uv=False)`: chỉ lấy singular values, không lấy $U$ và $V$.

## Chú ý

- $\mathbf{v}$ phải khác $\mathbf{0}$, nhưng $\lambda = 0$ thì được phép. Có $\lambda = 0$ nghĩa là $\det A = 0$.
- NumPy trả vector riêng theo **cột**: lấy `Q[:, i]`, không phải `Q[i]`.
- `eigh` xếp trị riêng tăng dần, còn PCA cần giảm dần, nhớ đảo lại. `eig` thì không đảm bảo thứ tự nào.
- Dấu của vector riêng không cố định: $\mathbf{v}$ và $-\mathbf{v}$ đều đúng, nên hai thư viện có thể cho kết quả ngược dấu nhau.
- Chéo hóa được và khả nghịch là hai chuyện khác nhau: $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$ khả nghịch mà không chéo hóa được, còn ma trận $0$ thì ngược lại.

## Bài tiếp theo

Nếu ma trận đối xứng đó mô tả độ phân tán của dữ liệu thì vector riêng chỉ ra hướng dữ liệu trải rộng nhất. Đó chính là PCA.

## Tham khảo

- Slide Đại số tuyến tính, chương 5 (Chéo hóa ma trận), HCMUS.
- Slide Toán ứng dụng và thống kê, bài Phân tích ma trận, HCMUS.
- H. Anton, C. Rorres, *Elementary Linear Algebra*, mục 9.4 (Singular Value Decomposition).
- Code vẽ hình: `figures/eigen_figures.py`.
