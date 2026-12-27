---
title: 'Xác suất căn bản: phân phối, kỳ vọng, phương sai và định lý Bayes'
date: '2026-12-27'
summary: 'Ôn lại nền tảng xác suất cho deep learning: biến ngẫu nhiên, kỳ vọng, phương sai, hiệp phương sai, các phân phối thường gặp và định lý Bayes.'
lessons:
- distributions
- expectation-bayes
tags:
- xác suất
- phân phối
- bayes
- deep learning
lang: vi
---

> **Bài này trả lời:** khi mô hình nói "80% là mèo" thì con số đó nằm trong khung lý thuyết nào, và ta mô tả sự không chắc chắn bằng những đại lượng gì?
>
> **Nên đọc trước:** Đạo hàm riêng và vector gradient (chỉ cần nhớ tích phân cơ bản).

## Xác suất là gì

**Không gian mẫu** $\Omega$ là tập mọi kết quả có thể xảy ra của một phép thử. **Biến cố** $A$ là một tập con của $\Omega$. Xác suất $P$ gán cho mỗi biến cố một số, thỏa ba tiên đề:

1. $P(A) \ge 0$.
2. $P(\Omega) = 1$.
3. Nếu $A_1, A_2, \dots$ đôi một xung khắc thì $P(A_1 \cup A_2 \cup \dots) = P(A_1) + P(A_2) + \dots$

Có hai cách hiểu con số này. **Tần suất:** làm phép thử rất nhiều lần thì $A$ xảy ra với tỉ lệ $P(A)$. **Mức độ tin:** $P(A)$ đo ta tin $A$ đến đâu với thông tin đang có. Câu "ảnh này 80% là mèo" hợp với cách thứ hai hơn.

## Biến ngẫu nhiên rời rạc và liên tục

**Biến ngẫu nhiên** $X$ là một hàm gán cho mỗi kết quả trong $\Omega$ một số thực.

| | Rời rạc | Liên tục |
|---|---|---|
| Giá trị | đếm được: $0, 1, 2, \dots$ | cả một khoảng số thực |
| Mô tả bằng | hàm xác suất $p(x) = P(X = x)$ | hàm mật độ $f(x)$ |
| Tính xác suất | cộng: $P(X \in S) = \sum_{x \in S} p(x)$ | diện tích: $P(a \le X \le b) = \int_a^b f(x)\,dx$ |
| Điều kiện | $p(x) \ge 0$, $\sum_x p(x) = 1$ | $f(x) \ge 0$, $\int_{-\infty}^{\infty} f(x)\,dx = 1$ |

**Điểm hay nhầm nhất:** $f(x)$ không phải xác suất. Nó có thể lớn hơn $1$, và với biến liên tục thì $P(X = x) = 0$ tại mọi điểm. Chỉ diện tích dưới đường cong mới là xác suất.

![Hình 1: ba phân phối thường gặp. Với hai phân phối rời rạc, chiều cao cột là xác suất. Với Gaussian, xác suất là diện tích phần tô màu.](figures/distributions.png)

## Kỳ vọng và phương sai

**Kỳ vọng** là giá trị trung bình khi lặp lại phép thử rất nhiều lần:

$$
E[X] = \sum_x x\, p(x) \quad \text{(rời rạc)}, \qquad E[X] = \int_{-\infty}^{\infty} x f(x)\,dx \quad \text{(liên tục)}.
$$

**Phương sai** đo $X$ dao động quanh kỳ vọng nhiều hay ít, **độ lệch chuẩn** $\sigma$ là căn của nó để về lại cùng đơn vị với $X$:

$$
\mathrm{Var}(X) = E\big[(X - E[X])^2\big] = E[X^2] - (E[X])^2, \qquad \sigma = \sqrt{\mathrm{Var}(X)}.
$$

Các quy tắc dùng liên tục về sau:

- $E[aX + b] = aE[X] + b$, và $E[X + Y] = E[X] + E[Y]$ (luôn đúng).
- $\mathrm{Var}(aX + b) = a^2\,\mathrm{Var}(X)$.
- $\mathrm{Var}(X + Y) = \mathrm{Var}(X) + \mathrm{Var}(Y)$ khi $X, Y$ **độc lập**.

Bài khởi tạo trọng số Xavier/He dựa hoàn toàn vào quy tắc thứ hai và thứ ba.

## Hiệp phương sai

Phương sai chỉ nói về một biến. Khi có hai biến, ví dụ chiều cao và cân nặng, ta còn muốn biết chúng **biến thiên cùng nhau** thế nào. **Hiệp phương sai** (covariance) của $X$ và $Y$ là

$$
\mathrm{Cov}(X, Y) = E\big[(X - E[X])(Y - E[Y])\big] = E[XY] - E[X]E[Y].
$$

Đọc công thức: $X - E[X]$ là độ lệch của $X$ so với trung bình, $Y - E[Y]$ cũng vậy. Hai độ lệch cùng dấu thì tích dương, trái dấu thì tích âm, rồi lấy trung bình của các tích đó.

| Dấu | Nghĩa |
|---|---|
| Dương | $X$ cao hơn trung bình thì $Y$ cũng thường cao hơn trung bình |
| Âm | $X$ cao hơn trung bình thì $Y$ thường thấp hơn trung bình |
| Bằng $0$ | không tương quan **tuyến tính** |

Thay $Y = X$ vào thì ra đúng phương sai: $\mathrm{Cov}(X, X) = \mathrm{Var}(X)$. Nhờ hiệp phương sai, quy tắc cộng phương sai ở trên viết được cho mọi trường hợp:

$$
\mathrm{Var}(X + Y) = \mathrm{Var}(X) + \mathrm{Var}(Y) + 2\,\mathrm{Cov}(X, Y).
$$

Nếu $X, Y$ độc lập thì $\mathrm{Cov}(X, Y) = 0$, ta về lại quy tắc thứ ba.

**Hệ số tương quan.** Hiệp phương sai phụ thuộc đơn vị đo: đổi chiều cao từ mét sang centimet thì nó tăng 100 lần. Chia cho hai độ lệch chuẩn thì được một số không có đơn vị:

$$
\rho_{X,Y} = \frac{\mathrm{Cov}(X, Y)}{\sigma_X\, \sigma_Y} \in [-1, 1].
$$

**Tính từ dữ liệu.** Có $N$ mẫu $(x_i, y_i)$ thì thay kỳ vọng bằng trung bình:

$$
\mathrm{Cov}(x, y) = \frac1N\sum_{i=1}^{N} (x_i - \bar{x})(y_i - \bar{y}).
$$

Nhiều sách và thư viện chia cho $N - 1$ thay vì $N$, để ước lượng không bị lệch khi dữ liệu chỉ là một mẫu lấy ra từ tổng thể. Khi $N$ lớn thì hai cách gần như nhau.

**Ma trận hiệp phương sai.** Với $n$ biến, gom mọi cặp lại thành một ma trận $C \in \mathbb{R}^{n \times n}$. Viết theo vector ngẫu nhiên $\mathbf{x}$ có trung bình $\boldsymbol{\mu}$:

$$
C = E\big[(\mathbf{x} - \boldsymbol{\mu})(\mathbf{x} - \boldsymbol{\mu})^\top\big], \qquad C_{jj} = \mathrm{Var}(x_j), \quad C_{jk} = \mathrm{Cov}(x_j, x_k).
$$

Với dữ liệu, gọi $X_c \in \mathbb{R}^{N \times n}$ là bảng dữ liệu đã trừ trung bình từng cột, mỗi dòng một mẫu. Phần tử $(j, k)$ của $X_c^\top X_c$ là cột $j$ nhân cột $k$ rồi cộng lại, đúng bằng tổng ở công thức trên, nên

$$
C = \frac1N X_c^\top X_c.
$$

Hai tính chất quan trọng:

- **Đối xứng**, vì $\mathrm{Cov}(x_j, x_k) = \mathrm{Cov}(x_k, x_j)$.
- **Nửa xác định dương**: với mọi vector $\mathbf{a}$, $\mathbf{a}^\top C\,\mathbf{a}$ là phương sai của $\mathbf{a}^\top\mathbf{x}$ nên không thể âm. Do đó mọi trị riêng của $C$ đều $\ge 0$.

**Ví dụ tính tay.** Bốn điểm $(5,5),\ (1,1),\ (4,2),\ (2,4)$ có trung bình $(3, 3)$. Trừ đi thì còn $(2,2),\ (-2,-2),\ (1,-1),\ (-1,1)$.

- Phương sai của mỗi tọa độ: $\frac{4 + 4 + 1 + 1}{4} = 2{,}5$.
- Hiệp phương sai: $\frac{4 + 4 - 1 - 1}{4} = 1{,}5$.
- Hệ số tương quan: $\frac{1{,}5}{\sqrt{2{,}5}\,\sqrt{2{,}5}} = 0{,}6$.

$$
C = \begin{pmatrix} 2{,}5 & 1{,}5 \\ 1{,}5 & 2{,}5 \end{pmatrix}.
$$

Hiệp phương sai dương: hai tọa độ có xu hướng cùng tăng. Bài PCA dùng chính ma trận này để tìm hướng dữ liệu trải rộng nhất.

## Các phân phối thường gặp

**Bernoulli** $X \sim \mathrm{Ber}(p)$: một phép thử có hai kết quả.

$$
P(X = 1) = p, \quad P(X = 0) = 1 - p, \quad \text{viết gọn } P(X = x) = p^x(1-p)^{1-x}.
$$

$E[X] = p$, $\mathrm{Var}(X) = p(1-p)$. Gặp ở phân loại hai lớp và dropout.

**Categorical** $X \sim \mathrm{Cat}(p_1, \dots, p_K)$: một phép thử có $K$ kết quả, $P(X = k) = p_k$ và $\sum_k p_k = 1$. Nếu mã hóa one-hot $\mathbf{y}$ ($y_k = 1$ ở lớp đúng, còn lại bằng $0$) thì

$$
P(\mathbf{y}) = \prod_{k=1}^{K} p_k^{y_k}.
$$

Output của softmax chính là các tham số $p_1, \dots, p_K$ của phân phối này.

**Gaussian** (phân phối chuẩn) $X \sim \mathcal{N}(\mu, \sigma^2)$:

$$
f(x) = \frac{1}{\sqrt{2\pi\sigma^2}} \exp\left(-\frac{(x - \mu)^2}{2\sigma^2}\right), \qquad E[X] = \mu, \quad \mathrm{Var}(X) = \sigma^2.
$$

Khoảng 68% giá trị nằm trong $\mu \pm \sigma$, 95% trong $\mu \pm 2\sigma$, 99,7% trong $\mu \pm 3\sigma$. Nó xuất hiện khắp nơi nhờ **định lý giới hạn trung tâm**: tổng của nhiều biến độc lập, cùng phân phối, phương sai hữu hạn, sau khi chuẩn hóa sẽ tiến về Gaussian, dù từng biến không phải Gaussian.

## Xác suất có điều kiện và định lý Bayes

**Xác suất có điều kiện** của $A$ khi đã biết $B$ xảy ra ($P(B) > 0$):

$$
P(A \mid B) = \frac{P(A \cap B)}{P(B)}.
$$

$A$ và $B$ **độc lập** nếu $P(A \cap B) = P(A)P(B)$, tức là biết $B$ không làm thay đổi gì về $A$.

Viết $P(A \cap B)$ theo hai cách rồi cho bằng nhau, ta được **định lý Bayes**:

$$
\boxed{P(A \mid B) = \frac{P(B \mid A)\, P(A)}{P(B)}}, \qquad P(B) = P(B \mid A)P(A) + P(B \mid \bar{A})P(\bar{A}).
$$

| Thành phần | Tên | Nghĩa |
|---|---|---|
| $P(A)$ | prior | tin vào $A$ bao nhiêu **trước** khi thấy dữ liệu |
| $P(B \mid A)$ | likelihood | nếu $A$ đúng thì dữ liệu $B$ dễ xảy ra đến đâu |
| $P(A \mid B)$ | posterior | tin vào $A$ bao nhiêu **sau** khi thấy dữ liệu |

**Ví dụ tính tay.** Một bệnh có 1% dân số mắc. Xét nghiệm cho dương tính ở 90% người bệnh và ở 5% người khỏe (dương tính giả). Một người có kết quả dương tính, khả năng mắc bệnh là bao nhiêu?

$$
P(\text{bệnh} \mid +) = \frac{0{,}9 \cdot 0{,}01}{0{,}9 \cdot 0{,}01 + 0{,}05 \cdot 0{,}99} = \frac{0{,}009}{0{,}0585} \approx 15{,}4\%.
$$

Con số thấp bất ngờ vì người khỏe đông hơn rất nhiều, nên số ca dương tính giả áp đảo. Đây cũng là lý do accuracy cao vẫn vô nghĩa khi dữ liệu mất cân bằng.

## Thử bằng NumPy

Ý tưởng chung: thay vì tính bằng công thức, ta cho máy "tung xúc xắc" một triệu lần rồi đếm. Đếm đủ nhiều thì kết quả sẽ sát lý thuyết. Các đoạn nối tiếp nhau, chạy lần lượt từ trên xuống.

### Thư viện và kiểu dữ liệu

Bài này chỉ dùng **NumPy**, thư viện tính toán trên mảng số. Kiểu dữ liệu chính là `ndarray` (mảng các phần tử cùng kiểu). Phần sinh số ngẫu nhiên nằm trong `np.random`.

```python
import numpy as np

rng = np.random.default_rng(0)
n = 1_000_000
```

- `np.random.default_rng(0)`: tạo bộ sinh số ngẫu nhiên. Số `0` là seed (hạt giống), giữ nguyên seed thì lần nào chạy cũng ra cùng kết quả.
- `1_000_000`: Python cho phép chèn dấu gạch dưới vào số để dễ đọc, giá trị vẫn là một triệu.

| Biến | Kiểu phần tử | Shape | Là gì |
|---|---|---|---|
| `x` | `bool` (`True`/`False`) | `(n,)` | kết quả $n$ lần thử Bernoulli |
| `z` | `float64` | `(n,)` | $n$ mẫu Gaussian |
| `D` | `float64` | `(4, 2)` | bốn điểm của ví dụ hiệp phương sai |
| `sick`, `positive` | `bool` | `(n,)` | mỗi người có bệnh không, xét nghiệm có dương tính không |

### Bernoulli

```python
x = rng.random(n) < 0.3
print("5 lần thử đầu:", x[:5])
print(f"E = {x.mean():.3f} (lý thuyết 0.3), Var = {x.var():.3f} (lý thuyết 0.21)")
```

Kết quả:

```text
5 lần thử đầu: [False  True  True  True False]
E = 0.300 (lý thuyết 0.3), Var = 0.210 (lý thuyết 0.21)
```

- `rng.random(n)`: `n` số thực ngẫu nhiên, trải đều trong $[0, 1)$.
- `... < 0.3`: so sánh từng phần tử, ra mảng `True`/`False`. Xác suất một số rơi vào $[0;\ 0{,}3)$ đúng bằng $0{,}3$, nên đây là cách tạo mẫu Bernoulli.
- `x.mean()`, `x.var()`: trung bình và phương sai. Khi tính toán, `True` được coi là 1 và `False` là 0, nên trung bình chính là **tỉ lệ `True`**.
- `f"{gia_tri:.3f}"`: chèn giá trị vào chuỗi, lấy 3 chữ số thập phân.

### Gaussian

```python
z = rng.normal(2, 3, n)
print(f"E = {z.mean():.2f}, Var = {z.var():.2f}")
print(f"tỉ lệ nằm trong 1 sigma: {(abs(z - 2) < 3).mean():.3f}")
```

Kết quả:

```text
E = 2.00, Var = 8.98
tỉ lệ nằm trong 1 sigma: 0.684
```

- `rng.normal(2, 3, n)`: `n` mẫu từ Gaussian có trung bình 2, độ lệch chuẩn 3. Tham số thứ hai là $\sigma$, **không phải** $\sigma^2$, nên phương sai đo được gần 9.
- `abs(z - 2) < 3`: mẫu nào cách trung bình chưa tới 1 sigma thì là `True`. Lấy `.mean()` là ra tỉ lệ, gần con số 68% quen thuộc.

### Hiệp phương sai của bốn điểm

Tính lại ví dụ tính tay, từng bước rồi bằng hàm có sẵn:

```python
D = np.array([[5., 5.], [1., 1.], [4., 2.], [2., 4.]])
Dc = D - D.mean(axis=0)
C = Dc.T @ Dc / len(D)
print("tự tính:", C.tolist())
print("np.cov :", np.cov(D, rowvar=False, bias=True).tolist())
print("hệ số tương quan:", np.corrcoef(D, rowvar=False)[0, 1].round(2))
```

Kết quả:

```text
tự tính: [[2.5, 1.5], [1.5, 2.5]]
np.cov : [[2.5, 1.5], [1.5, 2.5]]
hệ số tương quan: 0.6
```

- `D.mean(axis=0)`: trung bình dọc theo các dòng, mỗi cột ra một số. `D - ...` tự trừ vào từng dòng.
- `Dc.T @ Dc / len(D)`: đúng công thức $\frac1N X_c^\top X_c$. `len(D)` là số dòng.
- `rowvar=False`: báo cho NumPy biết mỗi **cột** là một biến. Mặc định NumPy hiểu ngược lại, mỗi dòng là một biến.
- `bias=True`: chia cho $N$. Không ghi thì `np.cov` chia cho $N - 1$ và ra số khác.
- `np.corrcoef(...)[0, 1]`: hàm trả về cả ma trận hệ số tương quan, ta lấy ô dòng 0, cột 1.

### Định lý Bayes bằng mô phỏng

Dựng một triệu người theo đúng ví dụ ở trên: 1% có bệnh, người bệnh xét nghiệm dương tính 90%, người khỏe dương tính nhầm 5%.

```python
sick = rng.random(n) < 0.01
positive = np.where(sick, rng.random(n) < 0.90, rng.random(n) < 0.05)
print("số người dương tính:", positive.sum())
print(f"P(bệnh | dương tính) = {sick[positive].mean():.3f}")
```

Kết quả:

```text
số người dương tính: 58687
P(bệnh | dương tính) = 0.153
```

- `np.where(dieu_kien, a, b)`: chỗ nào điều kiện là `True` thì lấy từ `a`, `False` thì lấy từ `b`. Ở đây người bệnh dùng xác suất 0,90, người khỏe dùng 0,05.
- `positive.sum()`: đếm số `True`.
- `sick[positive]`: dùng mảng `bool` làm chỉ số thì chỉ giữ lại các vị trí `True`. Đọc là "tình trạng bệnh của **những người dương tính**", đúng nghĩa của xác suất có điều kiện.

## Dễ nhầm

- $P(A \mid B) \neq P(B \mid A)$. "90% người bệnh có kết quả dương tính" khác hẳn "90% người dương tính mắc bệnh".
- Không tương quan không có nghĩa là độc lập. $X \sim \mathcal{N}(0, 1)$ và $Y = X^2$ có hiệp phương sai bằng $0$ nhưng $Y$ phụ thuộc hoàn toàn vào $X$.
- Ký hiệu $\mathcal{N}(\mu, \sigma^2)$ ghi **phương sai**, còn `np.random.normal` và `torch.normal` nhận **độ lệch chuẩn**.

## Bài tiếp theo

Ở đây ta cho sẵn tham số ($p$, $\mu$, $\sigma$) rồi tính xác suất của dữ liệu. Thực tế thì ngược lại: có dữ liệu, phải đoán tham số. Đó là việc của MLE.

## Tham khảo

- Slide Xác suất thống kê, bài 1 (Xác suất) và chương 2 (Biến ngẫu nhiên, có phần hiệp phương sai và hệ số tương quan), HCMUS.
- Code vẽ hình: `figures/distributions_figures.py`.
