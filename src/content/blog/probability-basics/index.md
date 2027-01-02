---
title: 'Xác suất căn bản: phân phối, kỳ vọng, phương sai và định lý Bayes'
date: '2026-12-27'
summary: 'Ôn lại nền tảng xác suất cho deep learning: biến ngẫu nhiên, kỳ vọng, phương sai, hiệp phương sai, các phân phối thường gặp và định lý Bayes.'
lessons:
- distributions
tags:
- xác suất
- phân phối
- bayes
- deep learning
lang: vi
---

> **Bài này trả lời:** khi mô hình nói "80% là mèo" thì con số đó nằm trong khung lý thuyết nào, và ta mô tả sự không chắc chắn bằng những đại lượng gì?
>
> **Nên đọc trước:** [Đạo hàm riêng và vector gradient](/blog/gradient/) (chỉ cần nhớ tích phân cơ bản).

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

Hiệp phương sai dương: hai tọa độ có xu hướng cùng tăng. Bài [PCA](/blog/pca/) dùng chính ma trận này để tìm hướng dữ liệu trải rộng nhất.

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

## Dễ nhầm

- $P(A \mid B) \neq P(B \mid A)$. "90% người bệnh có kết quả dương tính" khác hẳn "90% người dương tính mắc bệnh".
- Không tương quan không có nghĩa là độc lập. $X \sim \mathcal{N}(0, 1)$ và $Y = X^2$ có hiệp phương sai bằng $0$ nhưng $Y$ phụ thuộc hoàn toàn vào $X$.
- Ký hiệu $\mathcal{N}(\mu, \sigma^2)$ ghi **phương sai**, còn `np.random.normal` và `torch.normal` nhận **độ lệch chuẩn**.

## Bài tiếp theo

Ở đây ta cho sẵn tham số ($p$, $\mu$, $\sigma$) rồi tính xác suất của dữ liệu. Thực tế thì ngược lại: có dữ liệu, phải đoán tham số. Đó là việc của [MLE](/blog/mle/).

## Tham khảo

- Slide Xác suất thống kê, bài 1 (Xác suất) và chương 2 (Biến ngẫu nhiên, có phần hiệp phương sai và hệ số tương quan), HCMUS.
