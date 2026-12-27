---
title: Vector, ma trận và phép nhân ma trận theo shape
date: '2026-12-24'
summary: Ôn lại vector, ma trận, phép nhân ma trận, chuyển vị, định thức, nghịch đảo, hạng và ma trận trực giao, cùng lý do vì sao một lớp của mạng neural chỉ là một phép nhân ma trận.
lessons:
- matrices
tags:
- đại số tuyến tính
- ma trận
- deep learning
lang: vi
---

> **Bài này trả lời:** dữ liệu và trọng số của mạng neural được viết dưới dạng gì, và vì sao cứ nhìn shape là biết phép nhân có chạy được hay không?
>
> **Nên đọc trước:** không cần gì, đây là bài đầu của cụm Đại số tuyến tính.

Ngoài giải tích, đại số tuyến tính cũng là một nội dung cực kỳ quan trọng vì nó xuất hiện dày đặc trong Machine Learning/Deep Learning. Các trọng số trong mạng neural thường được viết tinh gọn bằng vector và ma trận để các phép tính diễn ra mượt mà hơn. Trong bài viết này, chúng ta sẽ cùng nhau ôn lại các khái niệm cốt lõi của đại số tuyến tính.

## Đại số tuyến tính nằm ở đâu trong Deep Learning

Trước khi vào định nghĩa, mình điểm qua vài chỗ mà các bạn chắc chắn sẽ gặp lại:

| Ở đâu | Đại số tuyến tính làm gì | Học ở bài |
|---|---|---|
| Dữ liệu | một ảnh là một ma trận, một batch là nhiều vector xếp chồng thành ma trận | bài này |
| Một lớp của mạng | cả lớp gói gọn trong một phép nhân ma trận $XW$ | bài này |
| Tìm ảnh giống nhau, attention | tích vô hướng đo hai vector khớp nhau đến đâu | Tích vô hướng và cosine |
| Giảm chiều dữ liệu | vector riêng chỉ ra hướng dữ liệu trải rộng nhất | Trị riêng, PCA |
| Nén mô hình, fine-tune bằng LoRA | thay ma trận lớn bằng tích của hai ma trận nhỏ | SVD |

Cả năm bài của cụm này xoay quanh đúng bảng trên. Bài đầu tiên lo hai dòng đầu, cũng là hai dòng dùng nhiều nhất.

## Vector

**Định nghĩa.** Vector $\mathbf{x} \in \mathbb{R}^n$ là một bộ $n$ số thực có thứ tự. Mặc định ta viết nó thành cột:

$$
\mathbf{x} = \begin{pmatrix} x_1 \\ x_2 \\ \vdots \\ x_n \end{pmatrix}.
$$

Có hai cách nhìn, và cả hai đều dùng tới:

- **Hình học:** một mũi tên từ gốc tọa độ, có hướng và độ dài.
- **Dữ liệu:** một danh sách đặc trưng. Ảnh xám $28 \times 28$ duỗi thẳng ra là một vector trong $\mathbb{R}^{784}$.

## Ma trận

**Định nghĩa.** Ma trận $A$ cấp $m \times n$ là bảng số gồm $m$ dòng và $n$ cột, $a_{ij}$ là phần tử ở dòng $i$, cột $j$:

$$
A = \begin{pmatrix} a_{11} & \cdots & a_{1n} \\ \vdots & & \vdots \\ a_{m1} & \cdots & a_{mn} \end{pmatrix} \in \mathbb{R}^{m \times n}.
$$

Cặp $(m, n)$ gọi là **shape**, luôn đọc theo thứ tự dòng trước, cột sau. Vài loại ma trận sẽ gặp lại:

| Tên | Điều kiện |
|---|---|
| Ma trận vuông | $m = n$ |
| Ma trận đường chéo | mọi phần tử ngoài đường chéo chính bằng $0$ |
| Ma trận đơn vị $I_n$ | ma trận đường chéo có đường chéo toàn số $1$ |
| Ma trận đối xứng | $A^\top = A$ |
| Ma trận trực giao | $A^\top A = I_n$, nói kỹ ở [cuối bài](#ma-trận-trực-giao) |

## Các phép tính theo từng phần tử

Với $A, B$ **cùng shape** và $\alpha \in \mathbb{R}$:

$$
(A + B)_{ij} = a_{ij} + b_{ij}, \qquad (\alpha A)_{ij} = \alpha\, a_{ij}, \qquad (A \odot B)_{ij} = a_{ij}\, b_{ij}.
$$

Phép $\odot$ (tích Hadamard) là dấu `*` trong NumPy và PyTorch. Nó **không phải** phép nhân ma trận.

## Phép nhân ma trận

**Định nghĩa.** Cho $A \in \mathbb{R}^{m \times n}$ và $B \in \mathbb{R}^{n \times p}$. Tích $AB \in \mathbb{R}^{m \times p}$ có phần tử

$$
(AB)_{ij} = \sum_{k=1}^{n} a_{ik}\, b_{kj} \qquad (\text{dòng } i \text{ của } A \text{ nhân với cột } j \text{ của } B).
$$

**Quy tắc shape:** hai số ở giữa phải bằng nhau, và chúng biến mất ở kết quả.

$$
(m \times \underline{n}) \cdot (\underline{n} \times p) \to (m \times p)
$$

**Ví dụ tính tay:**

$$
\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}\begin{pmatrix} 5 & 6 \\ 7 & 8 \end{pmatrix} = \begin{pmatrix} 1\cdot5+2\cdot7 & 1\cdot6+2\cdot8 \\ 3\cdot5+4\cdot7 & 3\cdot6+4\cdot8 \end{pmatrix} = \begin{pmatrix} 19 & 22 \\ 43 & 50 \end{pmatrix}.
$$

Tính chất cần nhớ:

- Kết hợp: $(AB)C = A(BC)$. Phân phối: $A(B + C) = AB + AC$.
- **Không giao hoán:** nói chung $AB \neq BA$, nhiều khi $BA$ còn không tồn tại.

**Ma trận là một phép biến đổi.** Nhân $A\mathbf{x}$ là đưa $\mathbf{x} \in \mathbb{R}^n$ sang một vector mới trong $\mathbb{R}^m$.

## Ứng dụng: một lớp của mạng neural

Lấy một ví dụ gần gũi trước. Có 3 sinh viên, mỗi bạn có 3 cột điểm: giữa kỳ, cuối kỳ, đồ án. Ta muốn tính 2 loại điểm: điểm tổng kết với trọng số $(0{,}3;\ 0{,}5;\ 0{,}2)$, và điểm xét nhận vào nhóm nghiên cứu, coi trọng đồ án hơn, với trọng số $(0{,}2;\ 0{,}2;\ 0{,}6)$. Mỗi sinh viên là một dòng của $X$, mỗi cách tính điểm là một **cột** của $W$:

$$
\underset{X\ (3 \times 3)}{\begin{pmatrix} 8 & 7 & 9 \\ 6 & 9 & 7 \\ 9 & 5 & 8 \end{pmatrix}}\ \underset{W\ (3 \times 2)}{\begin{pmatrix} 0{,}3 & 0{,}2 \\ 0{,}5 & 0{,}2 \\ 0{,}2 & 0{,}6 \end{pmatrix}} = \underset{Z\ (3 \times 2)}{\begin{pmatrix} 7{,}7 & 8{,}4 \\ 7{,}7 & 7{,}2 \\ 6{,}8 & 7{,}6 \end{pmatrix}}.
$$

Hai bạn đầu bằng điểm tổng kết, nhưng cách tính thứ hai tách họ ra ngay. Mỗi cột của $W$ là một "góc nhìn" khác nhau trên cùng một dữ liệu.

Một lớp của mạng neural làm **đúng việc này**. Mỗi neuron là một cột của $W$, tức là một cách chấm điểm input. Có ba điểm khác:

- Trọng số không do con người đặt ra mà được **học** từ dữ liệu.
- Mỗi neuron cộng thêm một số $b_j$ gọi là bias.
- Kết quả đi qua một hàm phi tuyến $\phi$, sẽ nói kỹ ở cụm Mạng neural.

Với batch $N$ mẫu, mỗi mẫu $D$ đặc trưng, lớp có $H$ neuron:

$$
\underset{(N \times H)}{Z} = \underset{(N \times D)}{X}\ \underset{(D \times H)}{W} + \underset{(H)}{\mathbf{b}}, \qquad A = \phi(Z).
$$

**Vì sao không viết ba vòng lặp cho dễ hiểu?** Vì chậm. Mình thử với một batch 32 ảnh $28 \times 28$ đi qua lớp 100 neuron, tính bằng hai cách rồi bấm giờ. (Nếu chưa quen NumPy, các bạn đọc phần [Thử bằng NumPy](#thử-bằng-numpy) ở cuối bài trước rồi quay lại.)

Đầu tiên là tạo dữ liệu giả:

```python
import time
import numpy as np

rng = np.random.default_rng(0)
X = rng.random((32, 784))
W = rng.random((784, 100))
```

- `time`: thư viện có sẵn của Python, dùng để đo thời gian.
- `np.random.default_rng(0)`: tạo một bộ sinh số ngẫu nhiên. Số `0` là seed (hạt giống), giữ nguyên seed thì lần nào chạy cũng ra cùng một dãy số.
- `rng.random((32, 784))`: ma trận 32 dòng, 784 cột, mỗi phần tử là số thực ngẫu nhiên trong khoảng $[0, 1)$.

**Cách 1: ba vòng lặp**, chép thẳng từ công thức $\sum_k x_{ik} w_{kj}$:

```python
def matmul_loop(X, W):
    Z = np.zeros((X.shape[0], W.shape[1]))
    for i in range(X.shape[0]):              # từng ảnh
        for j in range(W.shape[1]):          # từng neuron
            for k in range(X.shape[1]):      # từng pixel
                Z[i, j] += X[i, k] * W[k, j]
    return Z
```

- `X.shape[0]` là số dòng, `X.shape[1]` là số cột.
- `np.zeros((a, b))`: ma trận $a \times b$ toàn số 0, để cộng dồn kết quả vào.
- `Z[i, j] += ...`: cộng thêm vào phần tử ở dòng `i`, cột `j`.

**Cách 2: một phép nhân ma trận** `X @ W`. Bấm giờ cả hai:

```python
t = time.perf_counter()
Z1 = matmul_loop(X, W)
loop = time.perf_counter() - t

t = time.perf_counter()
for _ in range(1000):                        # một lần quá nhanh để đo, nên lặp 1000 lần rồi chia
    Z2 = X @ W
mat = (time.perf_counter() - t) / 1000

print("kết quả giống nhau:", np.allclose(Z1, Z2))
print(f"vòng lặp: {loop * 1000:.0f} ms | X @ W: {mat * 1000:.2f} ms")
```

Kết quả:

```text
kết quả giống nhau: True
vòng lặp: 544 ms | X @ W: 0.12 ms
```

- `time.perf_counter()`: đọc đồng hồ, đơn vị giây. Lấy lúc sau trừ lúc trước là ra thời gian chạy.
- `np.allclose(a, b)`: trả về `True` nếu mọi phần tử của `a` và `b` gần bằng nhau. Không dùng `==` vì số thực trên máy luôn có sai số làm tròn.
- `f"{x:.2f}"`: chèn giá trị của `x` vào chuỗi, lấy 2 chữ số thập phân.

Con số thời gian tùy máy.

Nhanh hơn khoảng 4 700 lần dù cùng số phép tính. Một phần vì vòng lặp Python vốn chậm, phần còn lại vì thư viện tính nhiều số cùng lúc và đọc bộ nhớ khéo hơn. GPU đẩy ý tưởng này đi xa hơn nữa, với hàng nghìn nhân cùng nhân ma trận. Đó là cái "mượt mà" nói ở đầu bài: viết được dưới dạng ma trận thì chạy nhanh.

## Chuyển vị

**Định nghĩa.** $A^\top \in \mathbb{R}^{n \times m}$ có được bằng cách xếp các dòng của $A$ thành các cột: $(A^\top)_{ij} = a_{ji}$.

$$
(A^\top)^\top = A, \qquad (A + B)^\top = A^\top + B^\top, \qquad (AB)^\top = B^\top A^\top.
$$

Công thức cuối **đảo thứ tự**, kiểm tra bằng shape là nhớ ngay: $(AB)^\top$ có shape $p \times m$, mà chỉ $B^\top A^\top$, tức $(p \times n)(n \times m)$, mới cho ra shape đó.

## Định thức

**Định nghĩa.** Định thức chỉ có ở ma trận vuông. Với cấp 2:

$$
\det\begin{pmatrix} a & b \\ c & d \end{pmatrix} = ad - bc.
$$

Với cấp $n$, khai triển theo dòng 1, trong đó $A(1|j)$ là ma trận $A$ bỏ đi dòng 1 và cột $j$:

$$
\det A = \sum_{j=1}^{n} (-1)^{1+j}\, a_{1j} \det A(1|j).
$$

**Ý nghĩa hình học:** $|\det A|$ là hệ số phóng to diện tích (hay thể tích) khi áp phép biến đổi $A$. Dấu âm nghĩa là hình bị lật. Nếu $\det A = 0$ thì hình bị ép dẹp thành đường thẳng hoặc điểm, tức là đã mất thông tin.

![Hình 1: hình vuông đơn vị (xanh) sau khi qua ba ma trận. Diện tích phần cam đúng bằng trị tuyệt đối của định thức; khi định thức bằng 0, hình bị ép thành một đoạn thẳng.](figures/matrix-determinant.png)

Hai tính chất hay dùng: $\det(AB) = \det A \det B$ và $\det A^\top = \det A$.

## Ma trận nghịch đảo

**Định nghĩa.** Ma trận vuông $A$ **khả nghịch** nếu tồn tại $A^{-1}$ sao cho

$$
A A^{-1} = A^{-1} A = I_n.
$$

$A^{-1}$ là phép biến đổi "hoàn tác" của $A$. Nó tồn tại khi và chỉ khi $\det A \neq 0$, khớp với hình ở trên: đã ép dẹp thì không cách nào phục hồi lại được. Bài này chỉ cần định nghĩa, không đi vào cách tính.

Lưu ý khi code: muốn giải $A\mathbf{x} = \mathbf{b}$ thì dùng `np.linalg.solve(A, b)`, đừng tính `inv(A) @ b`, vì vừa chậm hơn vừa sai số lớn hơn.

## Hạng của ma trận

**Định nghĩa.** Dùng các phép biến đổi sơ cấp trên dòng để đưa $A$ về dạng bậc thang. Một ma trận có nhiều dạng bậc thang, nhưng số dòng khác $\mathbf{0}$ của chúng luôn bằng nhau. Số đó gọi là **hạng** (rank) của $A$, ký hiệu $r(A)$.

**Ví dụ.** Lấy dòng 2 cộng 2 lần dòng 1, dòng 3 trừ 3 lần dòng 1:

$$
A = \begin{pmatrix} 1 & 2 & 3 & -2 \\ -2 & -5 & 1 & -4 \\ 3 & 6 & 9 & -6 \end{pmatrix} \longrightarrow \begin{pmatrix} 1 & 2 & 3 & -2 \\ 0 & -1 & 7 & -8 \\ 0 & 0 & 0 & 0 \end{pmatrix}.
$$

Còn 2 dòng khác $\mathbf{0}$ nên $r(A) = 2$. Nhìn lại $A$ thì dòng 3 đúng bằng 3 lần dòng 1, tức là nó không mang thêm thông tin gì. **Hạng chính là số dòng thật sự khác nhau (độc lập tuyến tính) của ma trận**, và cũng bằng số cột độc lập tuyến tính.

Tính chất cần nhớ, với $A \in \mathbb{R}^{m \times n}$:

- $0 \le r(A) \le \min(m, n)$, và $r(A) = 0$ khi và chỉ khi $A = 0$.
- $r(A^\top) = r(A)$.
- Nếu $A$ vuông cấp $n$ thì $r(A) = n \iff \det A \neq 0 \iff A$ khả nghịch.

**Ma trận hạng 1.** Lấy một cột nhân với một dòng thì được ma trận hạng 1, vì mọi dòng đều là bội của cùng một dòng:

$$
\begin{pmatrix} 1 \\ 2 \\ 2 \end{pmatrix}\begin{pmatrix} 1 & 1 & 1 & 1 \end{pmatrix} = \begin{pmatrix} 1 & 1 & 1 & 1 \\ 2 & 2 & 2 & 2 \\ 2 & 2 & 2 & 2 \end{pmatrix}.
$$

Ma trận này có 12 số nhưng chỉ cần lưu $3 + 4 = 7$ số. Hạng thấp nghĩa là thông tin bị lặp nhiều, nên nén được. Bài SVD dựa đúng vào ý này.

## Ma trận trực giao

**Định nghĩa.** Ma trận vuông $Q$ cấp $n$ là **ma trận trực giao** nếu chuyển vị của nó cũng là nghịch đảo của nó:

$$
Q^\top Q = Q Q^\top = I_n, \qquad \text{tức là } Q^{-1} = Q^\top.
$$

**Nhìn theo từng cột.** Gọi $\mathbf{q}_1, \dots, \mathbf{q}_n$ là các cột của $Q$. Phần tử $(i, j)$ của $Q^\top Q$ là dòng $i$ của $Q^\top$ nhân với cột $j$ của $Q$, tức là $\mathbf{q}_i^\top \mathbf{q}_j$. Để kết quả là $I_n$ thì

$$
\mathbf{q}_i^\top \mathbf{q}_j = \begin{cases} 1 & \text{nếu } i = j \quad (\text{mỗi cột có độ dài 1}) \\ 0 & \text{nếu } i \neq j \quad (\text{hai cột bất kỳ vuông góc nhau}). \end{cases}
$$

Một họ vector như vậy gọi là **trực chuẩn**: vừa trực giao, vừa có độ dài 1. (Vì sao tích bằng $0$ nghĩa là vuông góc thì xem ở bài sau.)

**Ví dụ.** Phép quay một góc $\theta$:

$$
Q = \begin{pmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{pmatrix}, \qquad Q^\top Q = \begin{pmatrix} \cos^2\theta + \sin^2\theta & 0 \\ 0 & \sin^2\theta + \cos^2\theta \end{pmatrix} = I_2.
$$

Muốn quay ngược lại thì chỉ cần chuyển vị, không phải tính nghịch đảo.

**Vì sao ma trận trực giao đáng quý?**

- **Nghịch đảo miễn phí:** $Q^{-1} = Q^\top$.
- **Giữ nguyên độ dài:** $\|Q\mathbf{x}\|^2 = (Q\mathbf{x})^\top(Q\mathbf{x}) = \mathbf{x}^\top Q^\top Q\,\mathbf{x} = \mathbf{x}^\top\mathbf{x} = \|\mathbf{x}\|^2$. Nhân với $Q$ chỉ là xoay hoặc lật, không kéo giãn.
- **Định thức bằng $\pm 1$:** từ $\det(Q^\top Q) = (\det Q)^2 = 1$. Khớp với ý nghĩa hình học ở trên: diện tích không đổi.

Hai ma trận $U$ và $V$ trong SVD, cũng như ma trận vector riêng của một ma trận đối xứng, đều là ma trận trực giao.

## Thử bằng NumPy

Các đoạn dưới đây nối tiếp nhau, các bạn chạy lần lượt từ trên xuống. Những bài sau trong cụm này đều dùng lại các cú pháp ở đây.

### Thư viện và kiểu dữ liệu

**NumPy** là thư viện tính toán trên mảng số của Python. Kiểu dữ liệu trung tâm của nó là `ndarray` (mảng nhiều chiều): một khối số **cùng kiểu**, nằm liền nhau trong bộ nhớ. Vector và ma trận trong bài đều là `ndarray`.

```python
import numpy as np

x = np.array([1., 2., 3.])
A = np.array([[1., 2.], [3., 4.]])

print(type(A))
print("x:", x.ndim, "chiều, shape", x.shape, "| A:", A.ndim, "chiều, shape", A.shape)
print("kiểu của từng phần tử:", A.dtype, "|", np.array([1, 2]).dtype)
```

Kết quả:

```text
<class 'numpy.ndarray'>
x: 1 chiều, shape (3,) | A: 2 chiều, shape (2, 2)
kiểu của từng phần tử: float64 | int64
```

- `import numpy as np`: nạp thư viện và đặt tên tắt là `np`, ai cũng viết như vậy.
- `np.array([...])`: đổi list của Python thành `ndarray`. Một cặp ngoặc là vector, hai cặp ngoặc lồng nhau là ma trận, mỗi ngoặc trong là một **dòng**.
- `.ndim`: số chiều của mảng (1 là vector, 2 là ma trận).
- `.shape`: kích thước theo từng chiều, đọc dòng trước cột sau. `(3,)` là vector 3 phần tử.
- `.dtype`: kiểu của mỗi phần tử. Viết `1.` thì ra số thực `float64`, viết `1` thì ra số nguyên `int64`. Trong bài mình viết dấu chấm để được số thực.

### Hai phép nhân: `@` và `*`

```python
B = np.array([[5., 6.], [7., 8.]])

print("A @ B =", (A @ B).tolist())
print("B @ A =", (B @ A).tolist())
print("A * B =", (A * B).tolist())
```

Kết quả:

```text
A @ B = [[19.0, 22.0], [43.0, 50.0]]
B @ A = [[23.0, 34.0], [31.0, 46.0]]
A * B = [[5.0, 12.0], [21.0, 32.0]]
```

- `A @ B`: nhân ma trận, dòng nhân cột. Kết quả đúng như ví dụ tính tay, và `A @ B` khác `B @ A`.
- `A * B`: nhân từng cặp phần tử cùng vị trí (tích Hadamard).
- `.tolist()`: đổi về list của Python, ở đây chỉ để in cho gọn trên một dòng.

### Chuyển vị và định thức

```python
print("(AB)^T == B^T A^T:", np.allclose((A @ B).T, B.T @ A.T))
print("det A =", round(np.linalg.det(A), 6))
```

Kết quả:

```text
(AB)^T == B^T A^T: True
det A = -2.0
```

- `A.T`: chuyển vị của `A`.
- `np.linalg`: nhóm hàm đại số tuyến tính (linear algebra) của NumPy. `np.linalg.det(A)` là định thức.
- `round(..., 6)`: làm tròn 6 chữ số thập phân, vì máy tính ra số kiểu `-2.0000000000000004`.
- `np.allclose(a, b)`: kiểm tra hai mảng gần bằng nhau, bỏ qua sai số làm tròn.

### Kiểm tra shape của một lớp neural

```python
X = np.ones((32, 784))   # batch 32 ảnh 28x28 đã duỗi thẳng
W = np.ones((784, 100))  # lớp có 100 neuron
print("X @ W:", (X @ W).shape)

try:
    W @ X
except ValueError:
    print("W @ X: lỗi, vì hai số ở giữa là 100 và 32")
```

Kết quả:

```text
X @ W: (32, 100)
W @ X: lỗi, vì hai số ở giữa là 100 và 32
```

- `np.ones((a, b))`: ma trận $a \times b$ toàn số 1. Ở đây chỉ quan tâm shape nên giá trị là gì cũng được.
- `try: ... except ValueError: ...`: chạy thử đoạn trong `try`, nếu gặp lỗi `ValueError` thì nhảy xuống `except` thay vì dừng chương trình. Nhân sai shape thì NumPy báo đúng loại lỗi này.

### Hạng của ma trận

```python
R = np.array([[1, 2, 3, -2], [-2, -5, 1, -4], [3, 6, 9, -6]])
print("hạng:", np.linalg.matrix_rank(R))
```

Kết quả:

```text
hạng: 2
```

- `np.linalg.matrix_rank(R)`: tính hạng, ra đúng 2 như khi đưa về dạng bậc thang bằng tay.

### Ma trận trực giao

```python
goc = np.pi / 6                               # 30 độ, tính bằng radian
Q = np.array([[np.cos(goc), -np.sin(goc)],
              [np.sin(goc),  np.cos(goc)]])

print("Q^T Q == I:", np.allclose(Q.T @ Q, np.eye(2)))

v = np.array([3., 4.])
print("độ dài trước và sau khi quay:", np.linalg.norm(v), np.linalg.norm(Q @ v).round(6))
```

Kết quả:

```text
Q^T Q == I: True
độ dài trước và sau khi quay: 5.0 5.0
```

- `np.cos`, `np.sin`: nhận góc theo **radian**, không phải độ. `np.pi` là số $\pi$.
- `np.eye(2)`: ma trận đơn vị $I_2$.
- `np.linalg.norm(v)`: độ dài của vector `v`.
- `.round(6)`: giống `round` ở trên, nhưng là dạng dùng cho số và mảng NumPy.

## Chú ý

- `A * B` nhân từng phần tử, `A @ B` mới là nhân ma trận. Với hai ma trận vuông, viết nhầm vẫn chạy nên rất khó phát hiện.
- Mảng NumPy shape `(n,)` không phải dòng cũng không phải cột. Cần vector cột thì `reshape(n, 1)`.
- Sách toán hay viết $\mathbf{z} = W\mathbf{x}$ với $\mathbf{x}$ là cột, còn code viết `X @ W` với mỗi mẫu là một dòng. Hai $W$ này là chuyển vị của nhau.
- "Ma trận trực giao" đòi các cột phải **trực chuẩn**, chỉ vuông góc thôi chưa đủ. Ví dụ $\begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix}$ có hai cột vuông góc nhưng dài $\sqrt2$, phải chia cho $\sqrt2$ thì mới là ma trận trực giao.

## Bài tiếp theo

Phép nhân ma trận thật ra là rất nhiều tích vô hướng xếp cạnh nhau. Bài sau nói về tích vô hướng, độ dài của vector và cách đo hai vector giống nhau đến đâu.

## Tham khảo

- Slide Đại số tuyến tính, chương 1 (Ma trận và hệ phương trình tuyến tính, có phần hạng của ma trận) và chương 2 (Định thức), HCMUS.
- Slide Toán ứng dụng và thống kê, bài 2 (Vectors in Euclidean Spaces), HCMUS, cho khái niệm trực giao và trực chuẩn.
- H. Anton, C. Rorres, *Elementary Linear Algebra*, mục 7.1 (Orthogonal Matrices).
- Code vẽ hình: `figures/matrix_figures.py`.
