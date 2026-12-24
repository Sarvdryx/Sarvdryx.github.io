---
title: Trị riêng và vector riêng
date: '2026-12-24'
summary: 'Những hướng không bị xoay đi khi nhân với ma trận: định nghĩa, cách tìm, và vì sao ma trận đối xứng lại đặc biệt.'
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

## Ma trận đối xứng

Ma trận trong ví dụ trên đối xứng, và hai vector riêng vuông góc nhau: $(1,1)\cdot(1,-1) = 0$. Đây không phải trùng hợp.

**Định lý phổ.** Nếu $A$ là ma trận thực đối xứng thì mọi trị riêng của nó là số thực, và có thể chọn đủ $n$ vector riêng độ dài 1, đôi một vuông góc. Xếp chúng thành các cột của $Q$, xếp trị riêng lên đường chéo của $\Lambda$:

$$
A = Q \Lambda Q^\top, \qquad Q^\top Q = I.
$$

Đọc từ phải sang trái: xoay sang hệ trục của các vector riêng ($Q^\top$), kéo giãn từng trục theo $\lambda_i$ ($\Lambda$), rồi xoay về ($Q$). **Mọi ma trận đối xứng đều chỉ là kéo giãn dọc theo các trục vuông góc.** Ma trận hiệp phương sai luôn đối xứng, nên PCA dựa hoàn toàn vào định lý này.

## Thử bằng NumPy

```python
import numpy as np

A = np.array([[2., 1.], [1., 2.]])
lam, Q = np.linalg.eigh(A)      # eigh: dành riêng cho ma trận đối xứng, trị riêng xếp tăng dần
print("trị riêng:", lam.round(4))
print("vector riêng (mỗi CỘT là một vector):\n", Q.round(4))
print("A v = lambda v:", np.allclose(A @ Q[:, 1], lam[1] * Q[:, 1]))
print("Q Lambda Q^T == A:", np.allclose(Q @ np.diag(lam) @ Q.T, A))

R = np.array([[0., -1.], [1., 0.]])   # phép quay 90 độ
print("trị riêng của phép quay:", np.linalg.eigvals(R))
```

Kết quả:

```text
trị riêng: [1. 3.]
vector riêng (mỗi CỘT là một vector):
 [[-0.7071  0.7071]
 [ 0.7071  0.7071]]
A v = lambda v: True
Q Lambda Q^T == A: True
trị riêng của phép quay: [0.+1.j 0.-1.j]
```

Phép quay $90^\circ$ làm lệch mọi vector nên không có vector riêng thực nào, trị riêng của nó là số phức. Ma trận không đối xứng có thể gặp trường hợp này.

## Chú ý

- $\mathbf{v}$ phải khác $\mathbf{0}$, nhưng $\lambda = 0$ thì được phép. Có $\lambda = 0$ nghĩa là $\det A = 0$.
- NumPy trả vector riêng theo **cột**: lấy `Q[:, i]`, không phải `Q[i]`.
- `eigh` xếp trị riêng tăng dần, còn PCA cần giảm dần, nhớ đảo lại. `eig` thì không đảm bảo thứ tự nào.
- Dấu của vector riêng không cố định: $\mathbf{v}$ và $-\mathbf{v}$ đều đúng, nên hai thư viện có thể cho kết quả ngược dấu nhau.

## Bài tiếp theo

Nếu ma trận đối xứng đó mô tả độ phân tán của dữ liệu thì vector riêng chỉ ra hướng dữ liệu trải rộng nhất. Đó chính là PCA.

## Tham khảo

- Slide Đại số tuyến tính, chương 5 (Chéo hóa ma trận), HCMUS.
- Slide Toán ứng dụng và thống kê, bài Phân tích ma trận, HCMUS.
- Code vẽ hình: `figures/eigen_figures.py`.
