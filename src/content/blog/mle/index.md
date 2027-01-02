---
title: 'Maximum Likelihood Estimation: vì sao loss lại có công thức như vậy'
date: '2026-12-27'
summary: MLE là gì, vì sao phải giả định độc lập và lấy log, ví dụ với đồng xu và Gaussian, và cách nó sinh ra MSE, BCE, cross-entropy.
lessons:
- mle
tags:
- xác suất
- MLE
- loss function
lang: vi
---

> **Bài này trả lời:** có dữ liệu trong tay, chọn tham số nào cho mô hình là hợp lý nhất? Và MSE, cross-entropy từ đâu mà ra?
>
> **Nên đọc trước:** [Xác suất căn bản](/blog/probability-basics/), [Đạo hàm riêng và vector gradient](/blog/gradient/).

## Định nghĩa

Maximum Likelihood Estimation (MLE, ước lượng hợp lý cực đại) là một phương pháp dự đoán tham số của một mô hình thống kê dựa trên dữ liệu quan trắc, việc này giúp tạo ra bộ tham số có thể tối đa hóa khả năng mà mô hình có thể sinh ra các quan sát có sẵn.

Ví dụ, tung một đồng xu 10 lần được 7 mặt ngửa. Mô hình là đồng xu, tham số là xác suất ra ngửa. Tham số bằng $0{,}7$ thì chuyện "7 trên 10" rất dễ xảy ra, còn bằng $0{,}1$ thì gần như không thể. MLE chọn con số làm cho những gì ta đã thấy dễ xảy ra nhất.

Mô hình hóa bằng công thức toán, lấy tham số là $\theta$ và các điểm dữ liệu là $x_1, x_2, \dots, x_N$:

$$
\hat\theta = \arg\max_\theta\ p(x_1, x_2, \dots, x_N \mid \theta)
$$

với $p$ là xác suất để các điểm dữ liệu xảy ra đồng thời khi biết tham số $\theta$, gọi là **likelihood**. Đó là lí do cho tên gọi MLE: Maximum (lớn nhất) Likelihood (độ hợp lý) Estimation (ước lượng). Với biến liên tục như Gaussian thì $p$ là hàm mật độ.

- $\arg\max_\theta$ nghĩa là "giá trị $\theta$ làm cho biểu thức phía sau lớn nhất". Ta cần vị trí đạt cực đại, không cần bản thân giá trị cực đại.
- Dấu mũ trên $\hat\theta$ để phân biệt giá trị ước lượng với tham số thật mà ta không biết.

Để ý vai trò bị đảo ngược so với bài trước: ở đây dữ liệu đã cố định, $\theta$ mới là thứ thay đổi. Vì vậy likelihood **không phải** phân phối xác suất của $\theta$, lấy tích phân theo $\theta$ không nhất thiết ra 1.

## Giả định độc lập

Tính xác suất đồng thời của $N$ điểm dữ liệu rất khó, vì về nguyên tắc điểm này có thể phụ thuộc điểm kia. Để bài toán trở nên đơn giản hơn, ta sẽ giả định rằng các điểm dữ liệu xảy ra độc lập với nhau và cùng đến từ một phân phối. Xác suất của các biến cố độc lập thì nhân được với nhau, ta có

$$
\hat\theta = \arg\max_\theta \prod_{n=1}^{N} p(x_n \mid \theta).
$$

Giả định này thường được gọi tắt là **i.i.d.** (independent and identically distributed, độc lập và cùng phân phối). Các lần tung đồng xu thỏa điều này. Các khung hình liên tiếp của một video thì không.

## Thêm log

Chúng ta có thể đơn giản nó hơn nữa bằng cách thêm log:

$$
\hat\theta = \arg\max_\theta \sum_{n=1}^{N} \log p(x_n \mid \theta).
$$

**Vì sao thêm log mà nghiệm không đổi?** Hàm $\log$ luôn tăng, nên chỗ nào tích lớn nhất thì log của tích cũng lớn nhất. Giá trị cực đại thì đổi, nhưng **vị trí** đạt cực đại vẫn vậy, mà ta chỉ cần vị trí.

**Được lợi gì?**

- Tích biến thành tổng, vì $\log(ab) = \log a + \log b$. Đạo hàm của tổng dễ hơn đạo hàm của tích rất nhiều.
- Tích của hàng nghìn số nhỏ hơn 1 sẽ bị máy tính làm tròn thành 0. Tổng các log thì không.

**Đổi dấu để thành loss.** Gradient descent đi tìm cực tiểu, nên người ta thêm dấu trừ:

$$
\hat\theta = \arg\min_\theta \underbrace{\left(-\sum_{n=1}^{N} \log p(x_n \mid \theta)\right)}_{\text{negative log-likelihood (NLL)}}
$$

**NLL chính là hàm loss.** Phần còn lại của bài cho thấy vì sao.

## Ví dụ 1: đồng xu

Tung $N$ lần, được $h$ mặt ngửa. Với $X_i \sim \mathrm{Ber}(p)$:

$$
\ell(p) = \log\left(p^h(1-p)^{N-h}\right) = h\log p + (N - h)\log(1 - p).
$$

$$
\ell'(p) = \frac{h}{p} - \frac{N-h}{1-p} = 0 \;\Rightarrow\; \hat{p} = \frac{h}{N}.
$$

Với $N = 10$, $h = 7$ thì $\hat{p} = 0{,}7$, đúng với trực giác.

![Hình 1: likelihood theo p khi tung được 70% mặt ngửa, đã chia cho giá trị lớn nhất. Cùng tỉ lệ nhưng càng nhiều dữ liệu thì đỉnh càng nhọn, tức là càng chắc chắn hơn về p.](figures/mle-coin.png)

## Ví dụ 2: Gaussian

Với $X_i \sim \mathcal{N}(\mu, \sigma^2)$:

$$
\ell(\mu, \sigma^2) = -\frac{N}{2}\log(2\pi\sigma^2) - \frac{1}{2\sigma^2}\sum_{i=1}^{N}(x_i - \mu)^2.
$$

Cho đạo hàm riêng theo $\mu$ và $\sigma^2$ bằng $0$:

$$
\hat\mu = \frac1N\sum_{i=1}^{N} x_i, \qquad \hat\sigma^2 = \frac1N\sum_{i=1}^{N}(x_i - \hat\mu)^2.
$$

$\hat\sigma^2$ này hơi nhỏ hơn thực tế về trung bình: $E[\hat\sigma^2] = \frac{N-1}{N}\sigma^2$. Vì vậy thống kê hay chia cho $N - 1$. Với $N$ lớn thì khác biệt không đáng kể.

## Từ MLE ra các hàm loss

Mạng neural nhận $\mathbf{x}$ và cho ra tham số của một phân phối trên $y$. Ta chọn trọng số $\mathbf{w}$ để cực tiểu NLL. **Chọn phân phối nào thì ra loss đó.**

**Hồi quy, giả sử nhiễu Gaussian.** $y = f_{\mathbf{w}}(\mathbf{x}) + \varepsilon$, $\varepsilon \sim \mathcal{N}(0, \sigma^2)$ với $\sigma$ cố định:

$$
-\log p(y \mid \mathbf{x}) = \frac{(y - f_{\mathbf{w}}(\mathbf{x}))^2}{2\sigma^2} + \text{hằng số}.
$$

Bỏ các hằng số đi, cực tiểu NLL chính là cực tiểu **MSE**.

**Phân loại hai lớp, giả sử Bernoulli.** Mạng cho ra $\hat{y} = P(y = 1 \mid \mathbf{x})$, và $p(y \mid \mathbf{x}) = \hat{y}^y(1 - \hat{y})^{1-y}$:

$$
-\log p(y \mid \mathbf{x}) = -\big[y\log\hat{y} + (1-y)\log(1-\hat{y})\big].
$$

Đó là **binary cross-entropy (BCE)**.

**Phân loại $K$ lớp, giả sử Categorical.** Softmax cho ra $\hat{y}_1, \dots, \hat{y}_K$, và $p(\mathbf{y} \mid \mathbf{x}) = \prod_k \hat{y}_k^{y_k}$:

$$
-\log p(\mathbf{y} \mid \mathbf{x}) = -\sum_{k=1}^{K} y_k \log \hat{y}_k = -\log \hat{y}_{\text{lớp đúng}}.
$$

Đó là **cross-entropy**.

| Bài toán | Giả định về $y$ | Loss |
|---|---|---|
| Hồi quy | Gaussian, $\sigma$ cố định | MSE |
| Phân loại 2 lớp | Bernoulli | BCE |
| Phân loại $K$ lớp | Categorical | Cross-entropy |

## MAP: khi có thêm prior

MLE chỉ tin dữ liệu. Tung 3 lần đều ngửa thì MLE kết luận $\hat{p} = 1$, tức là không bao giờ sấp. Nếu có niềm tin ban đầu $p(\theta)$, theo Bayes ta cực đại posterior:

$$
\hat\theta_{\text{MAP}} = \arg\max_\theta \big[\log p(\mathcal{D} \mid \theta) + \log p(\theta)\big].
$$

Với prior $\mathbf{w} \sim \mathcal{N}(\mathbf{0}, \tau^2 I)$ thì $-\log p(\mathbf{w}) = \frac{1}{2\tau^2}\|\mathbf{w}\|_2^2 + \text{hằng số}$. Đây chính là **L2 regularization**: tin trước rằng trọng số nên nhỏ.

## Dễ nhầm

- "Likelihood của tham số" và "xác suất của dữ liệu" là cùng một công thức nhưng biến khác nhau. Đừng nói "xác suất để $\theta$ bằng ...".
- MLE có thể overfit khi ít dữ liệu, như ví dụ tung 3 lần.
- Dùng MSE cho phân loại vẫn chạy, nhưng ngầm giả định nhãn $0/1$ có nhiễu Gaussian, và gradient qua sigmoid sẽ rất nhỏ khi mô hình đoán sai nặng.

## Bài tiếp theo

Cái tên "cross-entropy" đến từ lý thuyết thông tin. [Bài sau](/blog/entropy-cross-entropy-kl/) đi đến cùng công thức này từ một hướng khác.

## Tham khảo

- Viblo, [Sơ lược về Maximum Likelihood Estimation](https://viblo.asia/p/so-luoc-ve-maximum-likelihood-estimation-1Je5EvrYKnL).
- Slide Xác suất thống kê, chương 2 (Biến ngẫu nhiên), HCMUS.
- I. Goodfellow, Y. Bengio, A. Courville, *Deep Learning*, mục 5.5 và 5.6.
