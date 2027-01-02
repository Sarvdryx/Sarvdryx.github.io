---
title: 'Regularization: weight decay, early stopping và dropout'
date: '2026-12-28'
summary: 'Ba kỹ thuật giúp mô hình không học thuộc tập train: công thức, lý do hoạt động và cách dùng.'
lessons:
- weight-decay
tags:
- regularization
- overfitting
- dropout
- weight decay
lang: vi
---

> **Bài này trả lời:** mô hình thuộc lòng tập train mà đoán sai dữ liệu mới thì làm gì?
>
> **Nên đọc trước:** [Các optimizer](/blog/optimizers/) (phần AdamW), [MLE](/blog/mle/) (phần MAP).

**Regularization** là mọi kỹ thuật làm mô hình khó học thuộc tập train hơn, chấp nhận loss train cao hơn một chút để đổi lấy loss trên dữ liệu mới thấp hơn.

## Weight decay

Thêm vào loss một khoản phạt trọng số lớn:

$$
\mathcal{L}_{\text{mới}} = \mathcal{L} + \frac{\lambda}{2}\|\mathbf{w}\|_2^2, \qquad \nabla\mathcal{L}_{\text{mới}} = \nabla\mathcal{L} + \lambda\mathbf{w}.
$$

Thay vào SGD:

$$
\mathbf{w} \leftarrow \mathbf{w} - \eta(\nabla\mathcal{L} + \lambda\mathbf{w}) = \underbrace{(1 - \eta\lambda)}_{\text{co lại}}\mathbf{w} - \eta\nabla\mathcal{L}.
$$

Mỗi bước trọng số co đi một chút trước khi cập nhật, nên có tên weight decay. Trọng số nào không giúp giảm loss sẽ teo dần về $0$.

**Ví dụ.** Với $\eta = 0{,}1$, $\lambda = 0{,}01$, một trọng số có $\nabla\mathcal{L}$ luôn bằng $0$ sẽ được nhân với $1 - 0{,}1 \cdot 0{,}01 = 0{,}999$ ở mỗi bước. Sau 1000 bước nó còn $0{,}999^{1000} \approx 0{,}37$ giá trị ban đầu.

**Vì sao trọng số nhỏ lại đỡ overfit?** Trọng số lớn làm output thay đổi mạnh khi input đổi rất ít, đủ để uốn qua từng điểm nhiễu. Trọng số nhỏ cho hàm mượt hơn. Theo góc nhìn ở bài MLE, đây là MAP với prior Gaussian trên trọng số.

Với Adam, nhớ dùng **AdamW** để phần co không bị chia cho $\sqrt{\hat{\mathbf{s}}}$. Giá trị hay thử: từ $10^{-4}$ đến $10^{-1}$.

## Early stopping

Theo dõi loss (hoặc chỉ số chính) trên tập val sau mỗi epoch:

1. Nếu tốt hơn kỷ lục thì lưu lại mô hình.
2. Nếu $p$ epoch liên tiếp không tốt hơn thì dừng ($p$ gọi là *patience*).
3. Dùng mô hình **đã lưu ở kỷ lục**, không phải mô hình của epoch cuối.

Gần như miễn phí và luôn nên có. Cái giá là phải tách ra một tập val đủ lớn để số đo đáng tin.

![Hình 1: cùng một MLP trên cùng một tập dữ liệu nhỏ có nhiễu. Trái không có regularization, loss val chạm đáy rồi tăng vọt. Phải có thêm weight decay và dropout. Đường đứt là điểm early stopping nên dừng.](figures/regularization-curves.png)

Trên tập dữ liệu nhỏ dùng để thử, val loss tốt nhất của ba cấu hình (không dùng gì, weight decay và dropout, cả ba) gần như bằng nhau: 0,608, 0,605 và 0,605. Weight decay và dropout chủ yếu làm overfitting đến chậm và nhẹ hơn, còn khác biệt lớn nhất đến từ early stopping.

## Dropout

Khi **train**, mỗi neuron bị tắt (gán bằng $0$) độc lập với xác suất $p$ ở mỗi lần forward:

$$
m_i \sim \mathrm{Ber}(1 - p), \qquad \tilde{h}_i = \frac{m_i\, h_i}{1 - p}.
$$

Khi **dự đoán**, không tắt neuron nào cả, dùng nguyên $\mathbf{h}$.

**Vì sao chia cho $1 - p$?** Để kỳ vọng không đổi giữa hai chế độ:

$$
E[\tilde{h}_i] = \frac{E[m_i]\,h_i}{1-p} = \frac{(1-p)\,h_i}{1-p} = h_i.
$$

Cách này gọi là *inverted dropout*: phần bù làm sẵn lúc train nên lúc dự đoán không phải làm gì thêm.

**Vì sao hiệu quả?**

- Không neuron nào được phép dựa hẳn vào một neuron khác, vì neuron kia có thể biến mất. Mạng buộc phải học các đặc trưng dự phòng cho nhau.
- Mỗi lần forward là một mạng con khác nhau. Dự đoán với mạng đầy đủ gần giống lấy trung bình của rất nhiều mạng.

**Đặt ở đâu?** Sau hàm kích hoạt của các lớp fully connected, $p$ từ $0{,}1$ đến $0{,}5$. Với lớp tích chập, tắt từng pixel ít tác dụng vì các pixel lân cận mang cùng thông tin; nếu cần thì dùng `nn.Dropout2d` để tắt cả kênh. Không đặt ở lớp output.

## Dễ nhầm

- **Quên `model.eval()`** khi đánh giá: dropout vẫn tắt ngẫu nhiên, kết quả thấp hơn thực tế và mỗi lần chạy một khác.
- **Quên `model.train()`** sau khi đánh giá: từ epoch thứ hai dropout không còn hoạt động.
- `torch.no_grad()` chỉ tắt việc lưu đồ thị, **không** tắt dropout. Cần cả hai.
- Loss train có thể **cao hơn** loss val khi dùng dropout. Bình thường, vì loss train được đo lúc mạng đang bị tắt bớt neuron.
- Đã dùng tập val để chọn epoch thì số đo trên val hơi lạc quan. Con số báo cáo phải lấy từ tập test.

## Bài tiếp theo

[Các loại normalization](/blog/normalization/): giữ cho tín hiệu giữa các lớp luôn ở thang đo dễ học, dù trọng số liên tục thay đổi.

## Tham khảo

- N. Srivastava và cộng sự, *Dropout: A Simple Way to Prevent Neural Networks from Overfitting*, 2014.
- L. Prechelt, *Early Stopping, But When?*, 1998.
