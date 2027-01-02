---
title: Gradient descent và mini-batch SGD
date: '2026-12-28'
summary: Công thức cập nhật trọng số từ khai triển Taylor, điều kiện hội tụ của learning rate, và vì sao chỉ cần một phần nhỏ dữ liệu cho mỗi bước.
lessons:
- sgd
tags:
- tối ưu
- gradient descent
- SGD
lang: vi
---

> **Bài này trả lời:** có loss rồi thì cập nhật trọng số thế nào để loss giảm, và vì sao không cần dùng hết dữ liệu cho mỗi lần cập nhật?
>
> **Nên đọc trước:** [Đạo hàm riêng và vector gradient](/blog/gradient/), [Loss function](/blog/loss-functions/).

## Bài toán

Cho tập train có $N$ mẫu. Gọi $\ell_i(\mathbf{w})$ là loss của mẫu thứ $i$ khi mô hình có trọng số $\mathbf{w}$. Loss trên cả tập train là trung bình:

$$
L(\mathbf{w}) = \frac{1}{N}\sum_{i=1}^{N} \ell_i(\mathbf{w}).
$$

Huấn luyện mô hình là đi tìm $\mathbf{w}$ làm cho $L(\mathbf{w})$ nhỏ nhất. Với neural network, giải thẳng phương trình $\nabla L(\mathbf{w}) = \mathbf{0}$ là không khả thi, nên ta xuất phát từ một $\mathbf{w}_0$ rồi cập nhật dần.

## Gradient descent

Khai triển Taylor bậc nhất của $L$ quanh $\mathbf{w}$:

$$
L(\mathbf{w} + \Delta) \approx L(\mathbf{w}) + \nabla L(\mathbf{w}) \cdot \Delta.
$$

Muốn loss giảm thì $\nabla L(\mathbf{w}) \cdot \Delta$ phải âm. Theo bất đẳng thức Cauchy-Schwarz, với cùng độ dài $\|\Delta\|$ thì tích này nhỏ nhất khi $\Delta$ ngược hướng với gradient. Chọn $\Delta = -\eta\,\nabla L(\mathbf{w})$ với $\eta > 0$, ta được

$$
L(\mathbf{w} + \Delta) \approx L(\mathbf{w}) - \eta\,\|\nabla L(\mathbf{w})\|^2 \le L(\mathbf{w}).
$$

Đó là công thức cập nhật của **gradient descent**:

$$
\boxed{\mathbf{w}_{t+1} = \mathbf{w}_t - \eta\,\nabla L(\mathbf{w}_t)}
$$

Số $\eta$ gọi là **learning rate**. Khai triển Taylor chỉ đúng khi $\Delta$ nhỏ, nên $\eta$ không được quá lớn.

**Ví dụ.** Mô hình $\hat{y} = wx$, hai mẫu $(x, y)$ là $(1, 2)$ và $(2, 4)$, loss là MSE:

$$
L(w) = \frac12\big[(w - 2)^2 + (2w - 4)^2\big], \qquad L'(w) = (w - 2) + 2(2w - 4) = 5(w - 2).
$$

Xuất phát từ $w_0 = 0$ với $\eta = 0{,}1$:

| $t$ | $w_t$ | $L(w_t)$ | $L'(w_t)$ | $w_{t+1} = w_t - 0{,}1 \cdot L'(w_t)$ |
|---|---|---|---|---|
| 0 | $0$ | $10$ | $-10$ | $1$ |
| 1 | $1$ | $2{,}5$ | $-5$ | $1{,}5$ |
| 2 | $1{,}5$ | $0{,}625$ | $-2{,}5$ | $1{,}75$ |

$w_t$ tiến dần về nghiệm $w^* = 2$. Càng gần nghiệm thì gradient càng nhỏ, nên bước đi tự ngắn lại dù $\eta$ không đổi.

## Learning rate

Vẫn ví dụ trên, trừ hai vế của công thức cập nhật cho $2$:

$$
w_{t+1} - 2 = w_t - 2 - 5\eta\,(w_t - 2) = (1 - 5\eta)(w_t - 2).
$$

Sau mỗi bước, khoảng cách tới nghiệm được nhân với $1 - 5\eta$. Vậy thuật toán hội tụ khi và chỉ khi

$$
|1 - 5\eta| < 1 \iff 0 < \eta < 0{,}4.
$$

| $\eta$ | $1 - 5\eta$ | Kết quả |
|---|---|---|
| $0{,}02$ | $0{,}9$ | hội tụ chậm |
| $0{,}1$ | $0{,}5$ | hội tụ nhanh |
| $0{,}36$ | $-0{,}8$ | dao động quanh nghiệm rồi hội tụ |
| $0{,}42$ | $-1{,}1$ | phân kỳ |

![Hình 1: gradient descent trên cùng một hàm loss với bốn learning rate, xuất phát từ w = 0, 8 bước.](figures/gd-learning-rate.png)

Số $5$ ở trên chính là $L''(w)$. Tổng quát, khi $L$ là hàm bậc hai có [ma trận Hesse](/blog/gradient/#ma-trận-hesse) với mọi trị riêng dương, gradient descent hội tụ khi $0 < \eta < \frac{2}{\lambda_{\max}}$, với $\lambda_{\max}$ là trị riêng lớn nhất. Loss của neural network không phải hàm bậc hai nên không có công thức sẵn, thực tế người ta thử các giá trị cách nhau theo lũy thừa của 10 ($0{,}1$, $0{,}01$, $0{,}001$...).

## Mini-batch SGD

Gradient của loss là trung bình gradient của từng mẫu:

$$
\nabla L(\mathbf{w}) = \frac{1}{N}\sum_{i=1}^{N} \nabla \ell_i(\mathbf{w}).
$$

Mỗi lần cập nhật phải duyệt cả $N$ mẫu, rất tốn khi $N$ lớn. **Mini-batch SGD** chỉ lấy ngẫu nhiên một tập $\mathcal{B}$ gồm $B$ mẫu để ước lượng gradient:

$$
\mathbf{g} = \frac{1}{B}\sum_{i \in \mathcal{B}} \nabla \ell_i(\mathbf{w}), \qquad \boxed{\mathbf{w}_{t+1} = \mathbf{w}_t - \eta\,\mathbf{g}_t}
$$

**Kỳ vọng.** Mỗi mẫu được chọn với xác suất như nhau, nên

$$
E[\mathbf{g}] = \frac{1}{B} \cdot B \cdot \frac{1}{N}\sum_{i=1}^{N} \nabla \ell_i(\mathbf{w}) = \nabla L(\mathbf{w}).
$$

$\mathbf{g}$ là ước lượng không chệch: tính trung bình thì nó đúng bằng gradient trên toàn bộ dữ liệu.

**Phương sai.** Gọi $\sigma^2$ là phương sai của gradient từng mẫu (xét một thành phần). Nếu các mẫu được chọn độc lập thì

$$
\mathrm{Var}(g) = \frac{\sigma^2}{B}, \qquad \text{độ lệch chuẩn} = \frac{\sigma}{\sqrt{B}}.
$$

Tăng $B$ lên 4 lần thì chi phí mỗi bước tăng 4 lần, nhưng nhiễu chỉ giảm một nửa. Vì vậy đi nhiều bước rẻ và hơi nhiễu thường có lợi hơn đi ít bước chính xác.

| | Số mẫu mỗi bước | Số lần cập nhật khi duyệt hết dữ liệu một lượt | Gradient |
|---|---|---|---|
| Gradient descent (full-batch) | $N$ | $1$ | chính xác |
| Mini-batch SGD | $B$ (thường 32 tới 256) | $\lceil N/B \rceil$ | nhiễu ít |
| SGD | $1$ | $N$ | nhiễu nhiều |

Theo định nghĩa gốc, SGD (stochastic gradient descent) là trường hợp $B = 1$. Hiện nay chữ SGD thường được dùng để chỉ mini-batch SGD.

![Hình 2: hồi quy tuyến tính hai tham số với 512 mẫu. Trái: đường đi của trọng số trong 5 epoch. Phải: loss theo số epoch. Mini-batch cập nhật 16 lần mỗi epoch nên loss giảm nhanh hơn nhiều với cùng lượng dữ liệu đã duyệt.](figures/gd-vs-sgd.png)

Do có nhiễu, với $\eta$ cố định thì mini-batch SGD không dừng hẳn ở nghiệm mà dao động quanh đó. Muốn dao động nhỏ lại thì phải giảm dần $\eta$ khi train.

## Epoch và iteration

- **Iteration**: một lần cập nhật trọng số, dùng một mini-batch.
- **Epoch**: duyệt hết tập train một lượt, gồm $\lceil N/B \rceil$ iteration.

Ví dụ $N = 50\,000$, $B = 128$ thì mỗi epoch có $\lceil 390{,}625 \rceil = 391$ iteration, batch cuối chỉ có 80 mẫu. Train 10 epoch là $3\,910$ lần cập nhật.

Trên thực tế, đầu mỗi epoch người ta xáo trộn dữ liệu rồi cắt thành các batch liên tiếp, nhờ vậy mỗi mẫu được dùng đúng một lần trong một epoch.

## Dễ nhầm

- Dấu trừ trong công thức cập nhật: gradient chỉ hướng loss **tăng** nhanh nhất. Viết nhầm thành dấu cộng thì loss sẽ tăng.
- `torch.optim.SGD` không tự chọn mẫu ngẫu nhiên. Nó chỉ cập nhật theo gradient nhận được, còn phần ngẫu nhiên nằm ở `DataLoader`.
- Quên `shuffle=True` khi dữ liệu xếp theo lớp thì mỗi batch chỉ chứa một lớp, gradient bị lệch.
- Loss của từng batch lên xuống là bình thường. Muốn biết mô hình có học không thì nhìn loss trung bình theo epoch.

## Bài tiếp theo

Trong các ví dụ của bài, đạo hàm được tính tay vì mô hình chỉ có một lớp. Với mạng nhiều lớp thì cần một cách tính có hệ thống: [backpropagation](/blog/backpropagation/).

## Tham khảo

- CS231n, [Optimization: Stochastic Gradient Descent](https://cs231n.github.io/optimization-1/).
- Tài liệu PyTorch: `torch.optim.SGD`, `torch.utils.data.DataLoader`.
