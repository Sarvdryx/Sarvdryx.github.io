---
title: Chuẩn L1/L2, tích vô hướng và cosine similarity
date: '2026-12-24'
summary: Cách đo độ dài của vector, độ lớn của ma trận và mức độ giống nhau giữa hai vector, nền tảng của kNN, tìm kiếm ảnh và attention.
lessons:
- norms-dot
tags:
- đại số tuyến tính
- cosine similarity
- deep learning
lang: vi
---

> **Bài này trả lời:** làm sao đo một vector dài bao nhiêu, và hai vector giống nhau đến mức nào?
>
> **Nên đọc trước:** Vector, ma trận và phép nhân ma trận.

Trong bài này chúng ta sẽ cùng tìm hiểu về chuẩn của vector, tích vô hướng và độ tương đồng cosine. Lý thuyết bài này đặc biệt quan trọng trong các bài toán tìm ảnh giống nhau bằng việc trích xuất vector đặc trưng rồi tính độ tương đồng cosine. Ngoài ra, trong cách phân loại ảnh truyền thống bằng thuật toán kNN, chuẩn vector còn được dùng để tính khoảng cách giữa hai ảnh dựa trên từng cặp pixel, khoảng cách càng nhỏ thì hai ảnh càng có khả năng giống nhau.

## Chuẩn của vector

**Định nghĩa.** Chuẩn (norm) là hàm $\|\cdot\|$ gán cho mỗi vector một độ dài, thỏa ba điều kiện:

1. $\|\mathbf{x}\| \ge 0$, và $\|\mathbf{x}\| = 0$ khi và chỉ khi $\mathbf{x} = \mathbf{0}$.
2. $\|\alpha \mathbf{x}\| = |\alpha|\, \|\mathbf{x}\|$.
3. Bất đẳng thức tam giác: $\|\mathbf{x} + \mathbf{y}\| \le \|\mathbf{x}\| + \|\mathbf{y}\|$.

Hai chuẩn dùng nhiều nhất:

$$
\|\mathbf{x}\|_1 = \sum_{i=1}^{n} |x_i|, \qquad \|\mathbf{x}\|_2 = \sqrt{\sum_{i=1}^{n} x_i^2}.
$$

**Ví dụ.** Với $\mathbf{x} = (3, -4)$: $\|\mathbf{x}\|_1 = 3 + 4 = 7$ và $\|\mathbf{x}\|_2 = \sqrt{9 + 16} = 5$.

- **L2** là khoảng cách đường chim bay.
- **L1** là quãng đường khi chỉ được đi dọc theo các trục, giống đi trong thành phố có đường ô bàn cờ.

![Hình 1: trái là tập các điểm có chuẩn bằng 1, với L1 là hình thoi, với L2 là hình tròn. Phải là hai cách đo khoảng cách từ gốc tới điểm (3, 4).](figures/norms-unit-ball.png)

**Khoảng cách** giữa hai vector là chuẩn của hiệu: $d(\mathbf{x}, \mathbf{y}) = \|\mathbf{x} - \mathbf{y}\|$.

**L1 và L2 khác nhau ở đâu khi dùng?** L2 bình phương từng thành phần nên một thành phần lệch lớn sẽ lấn át phần còn lại; L1 thì cộng đều. Trong regularization, L1 hay đẩy nhiều trọng số về đúng $0$ (nghiệm thưa, do hình thoi có góc nhọn nằm trên các trục), còn L2 kéo mọi trọng số nhỏ lại mà hiếm khi bằng $0$.

## Tích vô hướng

**Định nghĩa đại số.** Với $\mathbf{x}, \mathbf{y} \in \mathbb{R}^n$:

$$
\mathbf{x} \cdot \mathbf{y} = \mathbf{x}^\top \mathbf{y} = \sum_{i=1}^{n} x_i y_i.
$$

**Định nghĩa hình học.** Với $\theta$ là góc giữa hai vector khác $\mathbf{0}$:

$$
\mathbf{x} \cdot \mathbf{y} = \|\mathbf{x}\|_2\, \|\mathbf{y}\|_2 \cos\theta.
$$

Hai công thức cho cùng một số. Từ công thức hình học, dấu của tích vô hướng cho biết ngay:

| Dấu | Góc | Nghĩa |
|---|---|---|
| Dương | $\theta < 90^\circ$ | cùng hướng |
| Bằng $0$ | $\theta = 90^\circ$ | vuông góc (trực giao) |
| Âm | $\theta > 90^\circ$ | ngược hướng |

Lấy một vector tích vô hướng với chính nó thì ra bình phương độ dài: $\mathbf{x} \cdot \mathbf{x} = \|\mathbf{x}\|_2^2$.

**Hình chiếu.** Nếu $\mathbf{u}$ có độ dài bằng 1 thì $\mathbf{u} \cdot \mathbf{x} = \|\mathbf{x}\|\cos\theta$ là độ dài hình chiếu (có dấu) của $\mathbf{x}$ lên $\mathbf{u}$. Bài PCA dùng lại đúng ý này.

**Trong mạng neural,** một neuron tính $\mathbf{w} \cdot \mathbf{x} + b$. Có thể đọc là: $\mathbf{w}$ là một khuôn mẫu, input càng cùng hướng với khuôn mẫu thì điểm càng cao.

## Cosine similarity

Tích vô hướng lẫn cả độ dài vào kết quả. Muốn chỉ so **hướng**, ta chia bỏ độ dài:

$$
\cos(\mathbf{x}, \mathbf{y}) = \frac{\mathbf{x} \cdot \mathbf{y}}{\|\mathbf{x}\|_2\, \|\mathbf{y}\|_2} \in [-1, 1].
$$

Bằng $1$ là cùng hướng, $0$ là vuông góc, $-1$ là ngược hướng hoàn toàn.

**Ví dụ tính tay.** $\mathbf{a} = (1, 2)$, $\mathbf{b} = (2, 4)$, $\mathbf{c} = (2, 1)$:

- $\mathbf{a}$ và $\mathbf{b}$: tích vô hướng $= 10$, độ dài $\sqrt5$ và $\sqrt{20}$, cosine $= 10/\sqrt{100} = 1$.
- $\mathbf{a}$ và $\mathbf{c}$: tích vô hướng $= 4$, độ dài đều $\sqrt5$, cosine $= 4/5 = 0{,}8$.

Nhưng theo khoảng cách L2 thì $\mathbf{a}$ lại gần $\mathbf{c}$ hơn ($\sqrt2 \approx 1{,}41$) so với $\mathbf{b}$ ($\sqrt5 \approx 2{,}24$). **Hai thước đo có thể cho hai kết luận trái nhau**, nên phải chọn theo bài toán: độ dài có ý nghĩa thì dùng khoảng cách, chỉ quan tâm hướng (như embedding của câu hay ảnh) thì dùng cosine.

**Mối liên hệ.** Nếu cả hai vector đã được chuẩn hóa về độ dài 1 thì

$$
\|\mathbf{x} - \mathbf{y}\|_2^2 = \|\mathbf{x}\|^2 + \|\mathbf{y}\|^2 - 2\,\mathbf{x}\cdot\mathbf{y} = 2 - 2\cos(\mathbf{x}, \mathbf{y}).
$$

Khi đó xếp hạng theo khoảng cách L2 và theo cosine là như nhau.

## Chuẩn của ma trận

Với vector ta hỏi "nó dài bao nhiêu". Với ma trận cũng cần một con số như vậy, ví dụ để nói ma trận xấp xỉ $B$ lệch với ma trận gốc $A$ bao nhiêu, ta tính $\|A - B\|$. Có hai cách nghĩ.

**Cách 1: coi ma trận như một vector dài.** Duỗi $A \in \mathbb{R}^{m \times n}$ thành một vector $mn$ phần tử rồi lấy chuẩn L2, ta được **chuẩn Frobenius**:

$$
\|A\|_F = \sqrt{\sum_{i=1}^{m}\sum_{j=1}^{n} a_{ij}^2}.
$$

**Cách 2: coi ma trận như một phép biến đổi.** Hỏi xem $A$ kéo dài một vector nhiều nhất bao nhiêu lần:

$$
\|A\|_p = \max_{\mathbf{x} \neq \mathbf{0}} \frac{\|A\mathbf{x}\|_p}{\|\mathbf{x}\|_p}.
$$

Thay $p = 1$ và $p = 2$ thì được hai chuẩn hay gặp:

| Chuẩn | Công thức | Đọc là |
|---|---|---|
| Norm 1 | $\Vert A \Vert_1 = \max_j \sum_i \vert a_{ij} \vert$ | cột có tổng trị tuyệt đối lớn nhất |
| Norm 2 | $\Vert A \Vert_2 = \sqrt{\lambda_{\max}(A^\top A)}$ | độ kéo giãn lớn nhất theo khoảng cách thường |

$\lambda_{\max}$ là trị riêng lớn nhất, sẽ học ở bài sau. Căn bậc hai đó cũng chính là singular value lớn nhất $\sigma_1$ của $A$.

**Ví dụ tính tay.** $A = \begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix}$:

- $\|A\|_F = \sqrt{9 + 0 + 16 + 25} = \sqrt{50} \approx 7{,}07$.
- $\|A\|_1 = \max(3 + 4,\ 0 + 5) = 7$.
- $A^\top A = \begin{pmatrix} 25 & 20 \\ 20 & 25 \end{pmatrix}$ có trị riêng $45$ và $5$, nên $\|A\|_2 = \sqrt{45} \approx 6{,}71$.

Để ý $45 + 5 = 50$, đúng bằng $\|A\|_F^2$. Điều này luôn đúng: **chuẩn Frobenius gom tất cả singular values, còn norm 2 chỉ nhìn cái lớn nhất**:

$$
\|A\|_F = \sqrt{\sigma_1^2 + \sigma_2^2 + \dots + \sigma_r^2}, \qquad \|A\|_2 = \sigma_1 \le \|A\|_F.
$$

**Vì sao đúng?** Nhân với ma trận trực giao không đổi độ dài của từng cột (nhân bên trái) hay từng dòng (nhân bên phải), nên cũng không đổi chuẩn Frobenius của cả ma trận. Bỏ hai ma trận trực giao trong $A = U\Sigma V^\top$ đi thì chỉ còn $\|\Sigma\|_F$, mà $\Sigma$ chỉ có các $\sigma_i$ trên đường chéo. Hai công thức này sẽ dùng lại khi tính sai số ở bài SVD.

## Thử bằng NumPy

Các đoạn dưới đây nối tiếp nhau, chạy lần lượt từ trên xuống.

### Thư viện và kiểu dữ liệu

Bài này chỉ dùng **NumPy**, thư viện tính toán trên mảng số. Vector và ma trận đều là `ndarray`, đã nói kỹ ở bài trước.

```python
import numpy as np

a = np.array([1., 2.])
b = np.array([2., 4.])
c = np.array([2., 1.])
```

| Biến | Kiểu | Shape | Là gì |
|---|---|---|---|
| `a`, `b`, `c` | `ndarray`, số thực | `(2,)` | ba vector trong ví dụ tính tay |
| `E` (ở dưới) | `ndarray`, số thực | `(3, 2)` | ba vector xếp thành ba dòng |
| `A` (ở dưới) | `ndarray`, số thực | `(2, 2)` | ma trận để thử các chuẩn |

### Chuẩn L1 và L2

```python
x = np.array([3., -4.])
print("L1:", np.linalg.norm(x, 1))
print("L2:", np.linalg.norm(x))
```

Kết quả:

```text
L1: 7.0
L2: 5.0
```

- `np.linalg.norm(x, ord)`: tính chuẩn của `x`. Tham số thứ hai là loại chuẩn: `1` là L1. Không ghi gì thì mặc định là L2.

### Tích vô hướng và cosine

```python
def cosine(x, y):
    return x @ y / (np.linalg.norm(x) * np.linalg.norm(y))

print("a . b =", a @ b)
print("cosine(a, b) =", cosine(a, b).round(2), "| cosine(a, c) =", cosine(a, c).round(2))
```

Kết quả:

```text
a . b = 10.0
cosine(a, b) = 1.0 | cosine(a, c) = 0.8
```

- `x @ y`: với hai vector 1 chiều thì `@` chính là tích vô hướng, trả về một số.
- `def ten_ham(tham số): return ...`: định nghĩa hàm. Hàm `cosine` chép đúng công thức: tích vô hướng chia cho tích hai độ dài.

### Khoảng cách L2

```python
print("|a - b| =", np.linalg.norm(a - b).round(2))
print("|a - c| =", np.linalg.norm(a - c).round(2))
```

Kết quả:

```text
|a - b| = 2.24
|a - c| = 1.41
```

- `a - b`: trừ từng phần tử, ra vector hiệu. Lấy chuẩn của nó là được khoảng cách.

Đúng như đã tính tay: theo cosine thì `a` giống `b` hơn, theo khoảng cách thì `a` gần `c` hơn.

### Cosine của mọi cặp trong một lần nhân

```python
E = np.stack([a, b, c])
do_dai = np.linalg.norm(E, axis=1, keepdims=True)
print("shape của E:", E.shape, "| shape của do_dai:", do_dai.shape)

E = E / do_dai
print((E @ E.T).round(2))
```

Kết quả:

```text
shape của E: (3, 2) | shape của do_dai: (3, 1)
[[1.  1.  0.8]
 [1.  1.  0.8]
 [0.8 0.8 1. ]]
```

- `np.stack([a, b, c])`: xếp ba vector chồng lên nhau thành ma trận, mỗi vector một dòng.
- `axis=1`: tính chuẩn dọc theo chiều cột, tức là **mỗi dòng ra một số**.
- `keepdims=True`: giữ kết quả ở shape `(3, 1)` thay vì `(3,)`, để chia được cho từng dòng của `E`.
- `E / do_dai`: `(3, 2)` chia cho `(3, 1)`. NumPy tự lặp lại cột duy nhất của `do_dai` cho đủ 2 cột, cơ chế này gọi là **broadcasting**.
- `E @ E.T`: phần tử $(i, j)$ là tích vô hướng của dòng $i$ và dòng $j$. Các dòng đã có độ dài 1 nên đó chính là cosine.

Đây là cách các hệ tìm kiếm bằng embedding làm trong thực tế: một phép nhân ma trận cho ra điểm giống nhau của tất cả các cặp.

### Chuẩn của ma trận

```python
A = np.array([[3., 0.], [4., 5.]])
print("Frobenius:", np.linalg.norm(A).round(4))
print("norm 1:", np.linalg.norm(A, 1))
print("norm 2:", np.linalg.norm(A, 2).round(4))
```

Kết quả:

```text
Frobenius: 7.0711
norm 1: 7.0
norm 2: 6.7082
```

- Vẫn là hàm `np.linalg.norm`, nhưng khi đưa vào một ma trận thì ý nghĩa đổi: không ghi gì là Frobenius, `1` là tổng cột lớn nhất, `2` là singular value lớn nhất.

## Chú ý

- Vector $\mathbf{0}$ không có hướng nên cosine không xác định (chia cho 0). Code thật thường cộng một số $\varepsilon$ nhỏ ở mẫu.
- "L2 regularization" thường dùng $\|\mathbf{w}\|_2^2$ (có bình phương), không phải $\|\mathbf{w}\|_2$.
- `np.linalg.norm(X)` với $X$ là ma trận sẽ tính chuẩn Frobenius của **cả ma trận**. Muốn tính theo từng dòng phải thêm `axis=1`.
- Cùng ký hiệu $\|\cdot\|_1$, $\|\cdot\|_2$ nhưng với vector và với ma trận là hai công thức khác nhau. Norm 2 của ma trận **không phải** căn của tổng bình phương các phần tử, cái đó là Frobenius.

## Bài tiếp theo

Ta đã biết ma trận biến một vector thành vector khác. Bài sau tìm những vector đặc biệt mà qua ma trận vẫn giữ nguyên phương.

## Tham khảo

- Slide Toán ứng dụng và thống kê, bài 2 (Vectors in Euclidean Spaces), HCMUS.
- G. H. Golub, C. F. Van Loan, *Matrix Computations*, chương 2, cho phần chuẩn của ma trận.
- Code vẽ hình: `figures/norms_figures.py`.
