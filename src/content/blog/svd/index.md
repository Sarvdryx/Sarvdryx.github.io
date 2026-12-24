---
title: SVD và xấp xỉ low-rank
date: '2026-12-24'
summary: Tách một ma trận bất kỳ thành các lớp từ quan trọng nhất tới ít quan trọng nhất, dùng để nén ảnh, tính PCA và hiểu ý tưởng của LoRA.
lessons:
- svd
tags:
- đại số tuyến tính
- SVD
- low-rank
- nén ảnh
lang: vi
---

> **Bài này trả lời:** làm sao tách một ma trận bất kỳ thành các mảnh từ quan trọng nhất đến ít quan trọng nhất, rồi bỏ bớt mảnh nhỏ đi?
>
> **Nên đọc trước:** Trị riêng và vector riêng, PCA.

Ở bài PCA, chúng ta đã bỏ bớt chiều của dữ liệu mà vẫn giữ được phần lớn thông tin. Lần này mình thử làm điều tương tự với một tấm ảnh. Các bạn kéo xuống Hình 1 mà xem: ảnh ứng với $k = 20$ chỉ cần lưu lượng số bằng khoảng 8% so với ảnh gốc, vậy mà nhìn vào vẫn nhận ra ngay một người đang đứng chụp hình. Vậy làm sao biết phần nào quan trọng để giữ lại, phần nào bỏ đi được? Đó chính là việc của SVD.

## Vì sao cần SVD khi đã có trị riêng

Phân tích theo vector riêng chỉ dùng cho ma trận **vuông**, và chỉ đẹp khi ma trận đối xứng. Trong khi đó ảnh, bảng dữ liệu $N \times D$ hay trọng số của một lớp thường là hình chữ nhật. SVD dùng được cho **mọi** ma trận.

## Định nghĩa

**Định lý.** Mọi ma trận $A \in \mathbb{R}^{m \times n}$ đều viết được dưới dạng

$$
A = U \Sigma V^\top
$$

| Thành phần | Shape | Là gì |
|---|---|---|
| $U$ | $m \times m$ | các cột $\mathbf{u}_i$ trực chuẩn, gọi là vector kỳ dị trái |
| $\Sigma$ | $m \times n$ | chỉ có đường chéo khác $0$, là các **trị kỳ dị** $\sigma_1 \ge \sigma_2 \ge \dots \ge 0$ |
| $V$ | $n \times n$ | các cột $\mathbf{v}_i$ trực chuẩn, gọi là vector kỳ dị phải |

**Đọc theo hình học:** mọi phép biến đổi tuyến tính đều là xoay (hoặc lật) bằng $V^\top$, kéo giãn theo từng trục bằng $\Sigma$, rồi lại xoay (hoặc lật) bằng $U$.

## Liên hệ với trị riêng

Nhân $A^\top$ với $A$, phần $U$ triệt tiêu vì $U^\top U = I$:

$$
A^\top A = V \Sigma^\top U^\top U \Sigma V^\top = V (\Sigma^\top\Sigma) V^\top.
$$

Đây chính là phân tích trị riêng của ma trận đối xứng $A^\top A$. Vậy:

- Các $\mathbf{v}_i$ là vector riêng của $A^\top A$.
- $\sigma_i = \sqrt{\lambda_i(A^\top A)}$.
- Khi $\sigma_i > 0$ thì $\mathbf{u}_i = \frac{1}{\sigma_i} A\mathbf{v}_i$.

**Ví dụ tính tay.** $A = \begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix}$ cho $A^\top A = \begin{pmatrix} 25 & 20 \\ 20 & 25 \end{pmatrix}$.

- $(25 - \lambda)^2 - 20^2 = 0 \Rightarrow \lambda = 45$ hoặc $5$, nên $\sigma_1 = 3\sqrt5 \approx 6{,}71$ và $\sigma_2 = \sqrt5 \approx 2{,}24$.
- $\mathbf{v}_1 = \frac{1}{\sqrt2}(1, 1)$, $\mathbf{v}_2 = \frac{1}{\sqrt2}(1, -1)$.
- $\mathbf{u}_1 = \frac{1}{\sigma_1}A\mathbf{v}_1 = \frac{1}{\sqrt{10}}(1, 3)$, $\mathbf{u}_2 = \frac{1}{\sigma_2}A\mathbf{v}_2 = \frac{1}{\sqrt{10}}(3, -1)$.

## Xấp xỉ low-rank

Khai triển phép nhân $U\Sigma V^\top$ thành tổng các ma trận hạng 1:

$$
A = \sum_{i=1}^{r} \sigma_i\, \mathbf{u}_i \mathbf{v}_i^\top, \qquad r = \text{số trị kỳ dị khác } 0 = \text{hạng của } A.
$$

Mỗi số hạng là một "lớp", $\sigma_i$ cho biết lớp đó nặng bao nhiêu. Chỉ giữ $k$ lớp đầu:

$$
A_k = \sum_{i=1}^{k} \sigma_i\, \mathbf{u}_i\mathbf{v}_i^\top.
$$

**Định lý Eckart–Young.** Trong mọi ma trận có hạng không quá $k$, $A_k$ là ma trận gần $A$ nhất theo chuẩn Frobenius, và

$$
\|A - A_k\|_F = \sqrt{\sigma_{k+1}^2 + \dots + \sigma_r^2}.
$$

(Chuẩn Frobenius là chuẩn L2 khi coi cả ma trận như một vector dài.)

**Tiết kiệm được bao nhiêu?** Thay vì lưu $mn$ số, ta lưu $k$ cột $\mathbf{u}_i$, $k$ cột $\mathbf{v}_i$ và $k$ trị kỳ dị, tổng cộng $k(m + n + 1)$ số.

![Hình 1: cùng một ảnh dựng lại từ k lớp đầu tiên. Phần trăm là số lượng số phải lưu so với ảnh gốc.](figures/svd-image.png)

![Hình 2: trị kỳ dị của ảnh trên, trục đứng theo thang log. Chúng giảm rất nhanh ở đoạn đầu, đó là lý do chỉ vài chục lớp đã đủ nhìn ra ảnh.](figures/svd-spectrum.png)

## SVD và PCA là một

Với dữ liệu đã trừ trung bình $X_c = U\Sigma V^\top$:

$$
C = \frac1N X_c^\top X_c = V\, \frac{\Sigma^\top\Sigma}{N}\, V^\top.
$$

Vậy các trục chính của PCA là các cột của $V$, và $\lambda_i = \sigma_i^2 / N$. Các thư viện thường tính PCA bằng SVD vì không phải lập ma trận $C$ rất lớn, và sai số số học cũng nhỏ hơn.

## Gặp lại ở đâu trong deep learning

- **LoRA:** khi fine-tune mô hình lớn, thay vì học cả ma trận thay đổi $\Delta W \in \mathbb{R}^{m \times n}$, người ta học $\Delta W = BA$ với $B \in \mathbb{R}^{m \times k}$, $A \in \mathbb{R}^{k \times n}$ và $k$ rất nhỏ. Đây là ý tưởng low-rank, nhưng $A$ và $B$ được học bằng gradient chứ không lấy từ SVD.
- **Nén mô hình:** thay một lớp $W$ bằng hai lớp nhỏ lấy từ $W_k$.

## Thử bằng NumPy

```python
import numpy as np

A = np.array([[3., 0.], [4., 5.]])
U, s, Vt = np.linalg.svd(A)        # trả về V^T, không phải V
print("trị kỳ dị:", s.round(4), "| tính tay:", np.sqrt([45, 5]).round(4))
print("dựng lại đúng:", np.allclose(U @ np.diag(s) @ Vt, A))

A1 = s[0] * np.outer(U[:, 0], Vt[0])
print("xấp xỉ hạng 1:", A1.round(2).tolist())
print("sai số:", np.linalg.norm(A - A1).round(4), "= sigma_2")

# PCA bằng SVD, trên đúng bốn điểm của bài PCA
X = np.array([[5., 5.], [1., 1.], [4., 2.], [2., 4.]])
s = np.linalg.svd(X - X.mean(axis=0), compute_uv=False)
print("trị riêng PCA từ SVD:", (s**2 / len(X)).round(4))
```

Kết quả:

```text
trị kỳ dị: [6.7082 2.2361] | tính tay: [6.7082 2.2361]
dựng lại đúng: True
xấp xỉ hạng 1: [[1.5, 1.5], [4.5, 4.5]]
sai số: 2.2361 = sigma_2
trị riêng PCA từ SVD: [4. 1.]
```

## Chú ý

- `np.linalg.svd` trả về $V^\top$. Vector kỳ dị phải thứ $i$ là **dòng** `Vt[i]`.
- Với ma trận chữ nhật nên truyền `full_matrices=False` để không tạo ra $U$ hoặc $V$ to không cần thiết.
- Trị kỳ dị không phải trị riêng. Chúng chỉ trùng nhau khi $A$ đối xứng và mọi trị riêng không âm.
- $k(m + n + 1)$ có thể lớn hơn $mn$ nếu $k$ lớn, khi đó "nén" lại tốn chỗ hơn.

## Bài tiếp theo

Hết cụm Đại số tuyến tính. Cụm sau là Xác suất thống kê, bắt đầu từ phân phối, kỳ vọng và định lý Bayes.

## Tham khảo

- C. Eckart, G. Young, *The approximation of one matrix by another of lower rank*, Psychometrika, 1936.
- E. J. Hu và cộng sự, *LoRA: Low-Rank Adaptation of Large Language Models*, 2021.
- Ảnh trong Hình 1 là ảnh thử đã dùng ở bài Fourier.
- Code vẽ hình: `figures/svd_figures.py`.
