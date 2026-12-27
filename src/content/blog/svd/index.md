---
title: SVD và xấp xỉ low-rank
date: '2026-12-24'
summary: 'Phân tích một ma trận bất kỳ thành U, Sigma, V: vì sao gọi là singular value, compact và truncated SVD, sai số của phép xấp xỉ và ứng dụng nén ảnh.'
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
> **Nên đọc trước:** Ma trận trực giao và hạng, Chuẩn của ma trận, Chéo hóa và singular values, PCA.

Ở bài PCA, chúng ta đã bỏ bớt chiều của dữ liệu mà vẫn giữ được phần lớn thông tin. Lần này mình thử làm điều tương tự với một tấm ảnh. Các bạn kéo xuống Hình 1 mà xem: ảnh ứng với $k = 20$ chỉ cần lưu lượng số bằng khoảng 8% so với ảnh gốc, vậy mà nhìn vào vẫn nhận ra ngay một người đang đứng chụp hình. Vậy làm sao biết phần nào quan trọng để giữ lại, phần nào bỏ đi được? Đó chính là việc của SVD.

## Định nghĩa SVD

Một ma trận $A_{m \times n}$ bất kỳ đều có thể được phân tích thành dạng

$$
A_{m \times n} = U_{m \times m}\, \Sigma_{m \times n}\, (V_{n \times n})^\top \tag{1}
$$

Trong đó $U$ và $V$ là các ma trận trực giao, $\Sigma$ là ma trận đường chéo không vuông với các phần tử trên đường chéo $\sigma_1 \ge \sigma_2 \ge \dots \ge \sigma_r > 0 = 0 = \dots = 0$ và $r$ là rank của ma trận $A$.

## Lý giải cái tên Singular Value Decomposition

Nhân $A$ với chuyển vị của chính nó, ta được:

$$
\begin{aligned} AA^\top &= U\Sigma V^\top (U\Sigma V^\top)^\top \\ &= U\Sigma V^\top V \Sigma^\top U^\top \\ &= U\Sigma\Sigma^\top U^\top = U\Sigma\Sigma^\top U^{-1} \end{aligned} \tag{2}
$$

Để ý thấy rằng $\Sigma\Sigma^\top$ là một ma trận với các phần tử nằm trên đường chéo là $\sigma_1^2, \sigma_2^2, \dots$ Vậy biến đổi ở trên chính là chéo hóa của ma trận $AA^\top$ với $\sigma_1^2, \sigma_2^2, \dots$ là các trị riêng của $AA^\top$. Căn bậc hai của các trị riêng $\lambda_i$ của $AA^\top$ là $\sigma_i$, hay còn được gọi là singular values. Cái tên SVD xuất phát từ đây.

## Thuật toán SVD

Công thức (2) cũng chỉ luôn cách tính tay:

1. Tính $AA^\top$, tìm các trị riêng $\lambda_i$ và xếp giảm dần. Lấy $\sigma_i = \sqrt{\lambda_i}$, đặt lên đường chéo của $\Sigma$.
2. Tìm các vector riêng trực chuẩn $\mathbf{u}_i$ của $AA^\top$, xếp thành các cột của $U$.
3. Với mỗi $\sigma_i > 0$, tính $\mathbf{v}_i = \dfrac{1}{\sigma_i} A^\top \mathbf{u}_i$, xếp thành các cột của $V$. Nếu chưa đủ $n$ cột thì thêm các vector trực chuẩn bất kỳ cho đủ.

Bước 3 lấy từ đâu? Chuyển vị hai vế của (1) rồi nhân với $U$ thì được $A^\top U = V\Sigma^\top$, nhìn cột thứ $i$ là $A^\top\mathbf{u}_i = \sigma_i\mathbf{v}_i$.

**Ví dụ tính tay.** $A = \begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix}$ cho $AA^\top = \begin{pmatrix} 9 & 12 \\ 12 & 41 \end{pmatrix}$.

- $\lambda^2 - 50\lambda + 225 = 0 \Rightarrow \lambda = 45$ hoặc $5$, nên $\sigma_1 = 3\sqrt5$ và $\sigma_2 = \sqrt5$.
- $\mathbf{u}_1 = \frac{1}{\sqrt{10}}(1, 3)$, $\mathbf{u}_2 = \frac{1}{\sqrt{10}}(3, -1)$.
- $\mathbf{v}_1 = \frac{1}{\sigma_1}A^\top\mathbf{u}_1 = \frac{1}{\sqrt2}(1, 1)$, $\mathbf{v}_2 = \frac{1}{\sigma_2}A^\top\mathbf{u}_2 = \frac{1}{\sqrt2}(1, -1)$.

## Compact SVD

Công thức (1) có thể được viết thành dạng tổng các ma trận rank 1 như sau

$$
A = \sigma_1 \mathbf{u}_1\mathbf{v}_1^\top + \sigma_2 \mathbf{u}_2\mathbf{v}_2^\top + \dots + \sigma_r \mathbf{u}_r\mathbf{v}_r^\top
$$

Trong cách biểu diễn này thì $A$ chỉ phụ thuộc vào con số $r$, chính là $r$ cột đầu tiên của $U$, $V$ và $r$ giá trị khác 0 trên đường chéo của ma trận $\Sigma$. Compact SVD là

$$
A = U_r \Sigma_r (V_r)^\top
$$

Với $U_r$, $V_r$ lần lượt là ma trận được tạo bởi $r$ cột đầu tiên của $U$ và $V$. $\Sigma_r$ là ma trận con được tạo ra bằng cách lấy $r$ hàng và cột đầu tiên của $\Sigma$. Ý nghĩa của compact SVD là nếu kích thước của ma trận gốc $A$ là $m, n \gg r$ thì việc lưu trữ như thế này là lợi thế về mặt bộ nhớ.

Nếu các bạn chưa hình dung thì mình sẽ đến với một ví dụ nhỏ là ma trận $A$ có kích thước $3 \times 4$ như sau

$$
A = \begin{pmatrix} 4 & 4 & 0 & 0 \\ 5 & 5 & 3 & 3 \\ 2 & 2 & 6 & 6 \end{pmatrix}.
$$

Ma trận này có $r = 2$, với $\sigma_1 = 12$ và $\sigma_2 = 6$. SVD đầy đủ là

$$
A = \underset{U\ (3 \times 3)}{\frac13\begin{pmatrix} 1 & 2 & 2 \\ 2 & 1 & -2 \\ 2 & -2 & 1 \end{pmatrix}}\ \underset{\Sigma\ (3 \times 4)}{\begin{pmatrix} 12 & 0 & 0 & 0 \\ 0 & 6 & 0 & 0 \\ 0 & 0 & 0 & 0 \end{pmatrix}}\ \underset{V^\top\ (4 \times 4)}{\frac12\begin{pmatrix} 1 & 1 & 1 & 1 \\ 1 & 1 & -1 & -1 \\ 1 & -1 & 1 & -1 \\ 1 & -1 & -1 & 1 \end{pmatrix}}.
$$

Cột thứ 3 của $U$ và hai dòng cuối của $V^\top$ đều bị nhân với 0, nên bỏ đi cũng không mất gì. Phần còn lại chính là compact SVD:

$$
A = \underset{U_2\ (3 \times 2)}{\frac13\begin{pmatrix} 1 & 2 \\ 2 & 1 \\ 2 & -2 \end{pmatrix}}\ \underset{\Sigma_2\ (2 \times 2)}{\begin{pmatrix} 12 & 0 \\ 0 & 6 \end{pmatrix}}\ \underset{V_2^\top\ (2 \times 4)}{\frac12\begin{pmatrix} 1 & 1 & 1 & 1 \\ 1 & 1 & -1 & -1 \end{pmatrix}}.
$$

Viết thành tổng các ma trận rank 1 thì là

$$
A = \underset{\sigma_1\mathbf{u}_1\mathbf{v}_1^\top}{\begin{pmatrix} 2 & 2 & 2 & 2 \\ 4 & 4 & 4 & 4 \\ 4 & 4 & 4 & 4 \end{pmatrix}} + \underset{\sigma_2\mathbf{u}_2\mathbf{v}_2^\top}{\begin{pmatrix} 2 & 2 & -2 & -2 \\ 1 & 1 & -1 & -1 \\ -2 & -2 & 2 & 2 \end{pmatrix}}.
$$

Ví dụ này nhỏ nên chưa thấy lợi về bộ nhớ: compact SVD cần $3\cdot2 + 2 + 4\cdot2 = 16$ số, còn $A$ chỉ có 12 số. Nhưng với ma trận $1000 \times 2000$ có $r = 10$ thì chỉ cần $10\,(1000 + 2000 + 1) = 30\,010$ số thay vì $2\,000\,000$, tức là khoảng 1,5%.

## Truncated SVD

Đúng như cái tên, ma trận $A$ trong đây sẽ được xấp xỉ bằng một ma trận $A_k$ khác được loại bỏ các giá trị $\sigma_i$. Trong ma trận $\Sigma$, các giá trị trên đường chéo là không âm và giảm dần. Thông thường, chỉ một lượng nhỏ các $\sigma_i$ mang giá trị lớn, các giá trị còn lại thường xấp xỉ 0. Vì vậy ta có thể xấp xỉ được ma trận $A$ bằng tổng $k < r$ ma trận có rank 1

$$
A \approx A_k = U_k \Sigma_k (V_k)^\top = \sigma_1 \mathbf{u}_1\mathbf{v}_1^\top + \sigma_2 \mathbf{u}_2\mathbf{v}_2^\top + \dots + \sigma_k \mathbf{u}_k\mathbf{v}_k^\top
$$

Đến đây các bạn thấy nó na ná phép PCA đúng không, cũng là ý tưởng giữ lại $k$ phần tử mang giá trị lớn, loại bỏ các giá trị nhỏ để cho ra phép xấp xỉ có lượng thông tin mất mát là nhỏ nhất. Đối với sai số của phép SVD này cũng cho ra công thức gần giống với hàm mất mát của PCA.

**Định lý:** Sai số của phép xấp xỉ truncated SVD chính là căn bậc 2 của tổng bình phương các singular values mà ta đã bỏ qua, được định nghĩa là chuẩn Frobenius của hiệu 2 ma trận:

$$
\|A - A_k\|_F^2 = \sum_{i=k+1}^{r} \sigma_i^2
$$

Sai số của phép xấp xỉ sẽ càng nhỏ nếu như giá trị ta bỏ đi càng nhỏ, có thể dùng công thức sau để tính toán lượng thông tin cần bỏ đi sao cho lượng thông tin giữ lại đúng ý ta muốn (ở đây là giữ ít nhất 90%)

$$
\frac{\sum_{i=1}^{k} \sigma_i^2}{\sum_{j=1}^{r} \sigma_j^2} \ge 0{,}9
$$

## Best rank k approximation

Nghiệm của bài toán tối ưu sau chính là ma trận $A_k$ với điều kiện hạng của ma trận $B$ bằng đúng $k$:

$$
\min_{B} \|A - B\|_F
$$

với sai số

$$
\|A - A_k\|_F^2 = \sum_{i=k+1}^{r} \sigma_i^2.
$$

Tương tự, $A_k$ cũng là nghiệm của bài toán tối ưu khi dùng norm 2:

$$
\min_{B} \|A - B\|_2
$$

với sai số

$$
\|A - A_k\|_2^2 = \sigma_{k+1}^2.
$$

## Ứng dụng của SVD trong nén ảnh

Một ảnh xám là một ma trận, nên ta áp dụng truncated SVD thẳng lên nó. Mình thử với một ảnh xám cỡ $512 \times 512$:

![Hình 1: cùng một ảnh dựng lại từ k singular values đầu tiên, phần trăm là lượng thông tin giữ lại. k = 5 chỉ thấy bóng người, k = 20 đã nhận ra người chụp hình, k = 50 thì gần giống ảnh gốc, chỉ còn hơi nhiễu ở nền trời.](figures/svd-image.png)

![Hình 2: a) các singular values của ảnh theo thang log, giảm rất nhanh ở đoạn đầu. b) lượng thông tin giữ lại khi chọn các k khác nhau.](figures/svd-spectrum.png)

Từ Hình 2 có thể thấy chỉ với $k = 20$ thì lượng thông tin giữ lại đã gần 99%. Nhưng nhìn lại Hình 1 thì ảnh lúc đó vẫn còn mờ. Lý do là riêng $\sigma_1$ đã chiếm 87%, mà nó chủ yếu chỉ mang độ sáng chung của ảnh. Vậy nên với ảnh, ngưỡng 0,9 ở trên là quá thấp (chỉ cần $k = 2$), phải đặt cao hơn nhiều.

Ta sẽ làm một vài phép tính nhỏ để xem việc nén ảnh bằng SVD sẽ giảm được bao nhiêu. Với truncated SVD, ta sẽ lưu các ma trận dưới đây, giả định rằng ma trận $\Sigma$ chỉ lưu $k$ phần tử trên đường chéo chính

$$
U_k \in \mathbb{R}^{m \times k}, \quad \Sigma_k \in \mathbb{R}^{k \times k}, \quad V_k \in \mathbb{R}^{n \times k}
$$

$m \cdot k + k + n \cdot k = k(m + n + 1)$ là số lượng số phải lưu của ảnh nén. Mỗi số thực (float32) chiếm 4 byte, còn mỗi pixel của ảnh gốc (uint8) chỉ chiếm 1 byte, nên tỉ lệ nén như sau

$$
\frac{4k(m + n + 1)}{mn}
$$

Khi $k \ll m, n$, tỉ lệ nén giảm đáng kể. Với ví dụ ảnh trên, $m = n = 512$:

| $k$ | Lượng thông tin giữ lại | Lượng số phải lưu so với ảnh gốc | Tỉ lệ nén theo byte |
|---|---|---|---|
| 5 | 97,0% | 2,0% | 7,8% |
| 20 | 99,0% | 7,8% | 31,3% |
| 50 | 99,6% | 19,6% | 78,2% |
| 64 | 99,7% | 25,0% | 100,1% |

Từ $k = 64$ trở lên thì bản "nén" còn nặng hơn ảnh gốc. Ảnh càng lớn mà $k$ vẫn nhỏ thì càng lợi.

## Gặp lại ở đâu trong deep learning

- **LoRA:** khi fine-tune mô hình lớn, thay vì học cả ma trận thay đổi $\Delta W \in \mathbb{R}^{m \times n}$, người ta học $\Delta W = BA$ với $B \in \mathbb{R}^{m \times k}$, $A \in \mathbb{R}^{k \times n}$ và $k$ rất nhỏ. Đây là ý tưởng low-rank, nhưng $A$ và $B$ được học bằng gradient chứ không lấy từ SVD.
- **Nén mô hình:** thay một lớp $W$ bằng hai lớp nhỏ lấy từ $W_k$.

## Thử bằng NumPy

Các đoạn dưới đây nối tiếp nhau, dùng lại ma trận $3 \times 4$ ở phần Compact SVD.

### Thư viện và kiểu dữ liệu

Bài này chỉ dùng **NumPy**, mọi biến đều là `ndarray` số thực.

| Biến | Shape | Là gì |
|---|---|---|
| `A` | `(3, 4)` | ma trận gốc |
| `U` | `(3, 3)` | ma trận trực giao $U$, mỗi **cột** là một $\mathbf{u}_i$ |
| `s` | `(3,)` | các singular values, **chỉ là một vector**, không phải ma trận $\Sigma$ |
| `Vt` | `(4, 4)` | $V^\top$, mỗi **dòng** là một $\mathbf{v}_i$ |

### Tính SVD

```python
import numpy as np

A = np.array([[4., 4., 0., 0.], [5., 5., 3., 3.], [2., 2., 6., 6.]])
U, s, Vt = np.linalg.svd(A)
print("shape:", U.shape, s.shape, Vt.shape)
print("singular values:", s.round(4) + 0.)
```

Kết quả:

```text
shape: (3, 3) (3,) (4, 4)
singular values: [12.  6.  0.]
```

- `np.linalg.svd(A)`: trả về ba mảng cùng lúc, hứng bằng ba biến. Biến thứ ba là $V^\top$ chứ không phải $V$, nên đặt tên `Vt` để khỏi nhầm.
- `.round(4) + 0.`: làm tròn cho dễ đọc, `+ 0.` để đổi `-0.` (nếu có) thành `0.`.

### Compact SVD

```python
r = np.linalg.matrix_rank(A)
Ur, Sr, Vtr = U[:, :r], np.diag(s[:r]), Vt[:r]
print("rank:", r, "| shape:", Ur.shape, Sr.shape, Vtr.shape)
print("dựng lại đúng A:", np.allclose(Ur @ Sr @ Vtr, A))
```

Kết quả:

```text
rank: 2 | shape: (3, 2) (2, 2) (2, 4)
dựng lại đúng A: True
```

- `U[:, :r]`: mọi dòng, `r` cột đầu tiên.
- `Vt[:r]`: `r` **dòng** đầu tiên, vì các $\mathbf{v}_i$ nằm theo dòng.
- `np.diag(s[:r])`: đặt `r` singular values đầu lên đường chéo, thành ma trận $\Sigma_r$.
- `np.allclose(...)`: kiểm tra hai ma trận gần bằng nhau, bỏ qua sai số làm tròn.

### Truncated SVD

```python
k = 1
Ak = U[:, :k] @ np.diag(s[:k]) @ Vt[:k]
print("A_1 =", Ak.round(2).tolist())
```

Kết quả:

```text
A_1 = [[2.0, 2.0, 2.0, 2.0], [4.0, 4.0, 4.0, 4.0], [4.0, 4.0, 4.0, 4.0]]
```

Cú pháp y hệt compact SVD, chỉ thay `r` bằng một số `k` nhỏ hơn. Kết quả đúng bằng ma trận rank 1 đầu tiên trong ví dụ.

### Sai số và lượng thông tin giữ lại

```python
print("sai số Frobenius:", np.linalg.norm(A - Ak).round(4))
print("sai số norm 2   :", np.linalg.norm(A - Ak, 2).round(4))
print("thông tin giữ lại:", ((s[:k]**2).sum() / (s**2).sum()).round(4))
```

Kết quả:

```text
sai số Frobenius: 6.0
sai số norm 2   : 6.0
thông tin giữ lại: 0.8
```

- `np.linalg.norm(M)`: chuẩn Frobenius của ma trận. Thêm số `2` phía sau thì thành norm 2.
- `s**2`: bình phương từng phần tử, `.sum()` cộng lại. Dòng cuối là đúng công thức tỉ lệ ở phần Truncated SVD.

Hai sai số bằng nhau vì ở đây chỉ bỏ đúng một giá trị $\sigma_2 = 6$.

## Chú ý

- `np.linalg.svd` trả về $V^\top$. Vector $\mathbf{v}_i$ là **dòng** `Vt[i]`.
- Với ma trận chữ nhật nên truyền `full_matrices=False` để không tạo ra $U$ hoặc $V$ to không cần thiết.
- Singular values không phải trị riêng của $A$. Chúng chỉ trùng nhau khi $A$ đối xứng và mọi trị riêng không âm.
- SVD không duy nhất: đổi dấu cùng lúc $\mathbf{u}_i$ và $\mathbf{v}_i$ thì tích không đổi, nên kết quả của NumPy có thể ngược dấu với kết quả tính tay.

## Bài tiếp theo

Hết cụm Đại số tuyến tính. Cụm sau là Xác suất thống kê, bắt đầu từ phân phối, kỳ vọng và định lý Bayes.

## Tham khảo

- Vũ Hữu Tiệp, *Machine Learning cơ bản*, [bài 26: Singular Value Decomposition](https://machinelearningcoban.com/2017/06/07/svd/).
- C. Eckart, G. Young, *The approximation of one matrix by another of lower rank*, Psychometrika, 1936.
- H. Anton, C. Rorres, *Elementary Linear Algebra*, mục 9.4 và 9.5.
- E. J. Hu và cộng sự, *LoRA: Low-Rank Adaptation of Large Language Models*, 2021.
- Ảnh trong Hình 1 là ảnh thử đã dùng ở bài Fourier.
- Code vẽ hình: `figures/svd_figures.py`.
