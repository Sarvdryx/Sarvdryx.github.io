---
title: Chuẩn L1/L2, tích vô hướng và cosine similarity
date: '2026-12-24'
summary: Cách đo độ dài của vector và mức độ giống nhau giữa hai vector, nền tảng của kNN, tìm kiếm ảnh và attention.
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

## Thử bằng NumPy

```python
import numpy as np

def cosine(x, y):
    return x @ y / (np.linalg.norm(x) * np.linalg.norm(y))

a, b, c = np.array([1., 2.]), np.array([2., 4.]), np.array([2., 1.])
print("L1, L2 của (3, -4):", np.linalg.norm([3, -4], 1), np.linalg.norm([3, -4]))
print(f"a với b: cosine = {cosine(a, b):.2f}, khoảng cách L2 = {np.linalg.norm(a - b):.2f}")
print(f"a với c: cosine = {cosine(a, c):.2f}, khoảng cách L2 = {np.linalg.norm(a - c):.2f}")

# Tính cosine của mọi cặp trong một lần nhân ma trận: chuẩn hóa từng dòng rồi nhân với chuyển vị
E = np.stack([a, b, c])
E = E / np.linalg.norm(E, axis=1, keepdims=True)
print((E @ E.T).round(2))
```

Kết quả:

```text
L1, L2 của (3, -4): 7.0 5.0
a với b: cosine = 1.00, khoảng cách L2 = 2.24
a với c: cosine = 0.80, khoảng cách L2 = 1.41
[[1.  1.  0.8]
 [1.  1.  0.8]
 [0.8 0.8 1. ]]
```

Dòng cuối là cách các hệ tìm kiếm bằng embedding làm trong thực tế: một phép nhân ma trận cho ra điểm giống nhau của tất cả các cặp.

## Chú ý

- Vector $\mathbf{0}$ không có hướng nên cosine không xác định (chia cho 0). Code thật thường cộng một số $\varepsilon$ nhỏ ở mẫu.
- "L2 regularization" thường dùng $\|\mathbf{w}\|_2^2$ (có bình phương), không phải $\|\mathbf{w}\|_2$.
- `np.linalg.norm(X)` với $X$ là ma trận sẽ tính chuẩn của **cả ma trận**. Muốn tính theo từng dòng phải thêm `axis=1`.

## Bài tiếp theo

Ta đã biết ma trận biến một vector thành vector khác. Bài sau tìm những vector đặc biệt mà qua ma trận vẫn giữ nguyên phương.

## Tham khảo

- Slide Toán ứng dụng và thống kê, bài 2 (Vectors in Euclidean Spaces), HCMUS.
- Code vẽ hình: `figures/norms_figures.py`.
