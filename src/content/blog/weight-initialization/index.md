---
title: 'Khởi tạo trọng số: vì sao cần Xavier và He'
date: '2026-12-27'
summary: Vì sao không được khởi tạo trọng số bằng 0, và công thức Xavier, He giữ cho tín hiệu không tắt cũng không nổ qua nhiều lớp.
lessons:
- weight-init
tags:
- neural network
- khởi tạo trọng số
- xavier
- he
lang: vi
---

> **Bài này trả lời:** trước khi train, trọng số nên lấy ngẫu nhiên lớn cỡ nào để tín hiệu không tắt cũng không nổ?
>
> **Nên đọc trước:** [Hàm kích hoạt](/blog/activations/), quy tắc phương sai trong [Xác suất căn bản](/blog/probability-basics/).

Trước khi huấn luyện, mạng cần một bộ trọng số ban đầu. Nghe thì có vẻ chọn đại số ngẫu nhiên nào cũng được, vì đằng nào chúng cũng sẽ được cập nhật. Thực ra chọn sai độ lớn thì mạng sâu có thể không học được gì ngay từ bước đầu tiên.

## Hai cách khởi tạo hỏng

**Tất cả bằng $0$ (hoặc cùng một số).** Mọi neuron trong một lớp nhận cùng input, cùng trọng số, nên cho cùng output, nhận cùng gradient và được cập nhật y hệt nhau. Lớp 100 neuron hoạt động như 1 neuron. Phải khởi tạo **ngẫu nhiên** để phá vỡ sự đối xứng này. (Bias thì để $0$ được, vì trọng số ngẫu nhiên đã đủ làm các neuron khác nhau.)

**Ngẫu nhiên nhưng sai độ lớn.** Quá nhỏ thì qua nhiều lớp tín hiệu co về $0$. Quá lớn thì tín hiệu nổ, hoặc làm tanh/sigmoid bão hòa. Gradient khi truyền ngược cũng gặp đúng vấn đề đó.

Vậy câu hỏi là: phương sai của trọng số nên bằng bao nhiêu?

## Phương sai qua một lớp

Xét một neuron có $n_{\text{in}}$ input: $z = \sum_{i=1}^{n_{\text{in}}} w_i x_i$. Giả sử các $w_i$ và $x_i$ độc lập với nhau, $w_i$ có trung bình $0$. Khi đó mỗi tích có trung bình $0$ và

$$
\mathrm{Var}(w_i x_i) = E[w_i^2]\,E[x_i^2] = \mathrm{Var}(w)\,E[x^2].
$$

Cộng $n_{\text{in}}$ số hạng không tương quan:

$$
\boxed{\mathrm{Var}(z) = n_{\text{in}}\, \mathrm{Var}(w)\, E[x^2]}
$$

Mỗi lớp nhân độ lớn của tín hiệu với $n_{\text{in}}\mathrm{Var}(w)$. Muốn tín hiệu giữ nguyên độ lớn thì thừa số này phải xấp xỉ $1$ (sau khi tính cả hàm kích hoạt). Chỉ cần lệch thành $0{,}5$ thì sau 20 lớp phương sai chỉ còn $0{,}5^{20} \approx 10^{-6}$.

## Xavier: cho tanh và sigmoid

Quanh $0$, $\tanh(z) \approx z$ nên hàm kích hoạt gần như không đổi độ lớn.

- **Chiều đi** (giữ phương sai của tín hiệu): $n_{\text{in}}\mathrm{Var}(w) = 1$.
- **Chiều về** (giữ phương sai của gradient): lập luận tương tự với $W^\top$ cho $n_{\text{out}}\mathrm{Var}(w) = 1$.

Hai điều kiện chỉ cùng đúng khi $n_{\text{in}} = n_{\text{out}}$. Glorot và Bengio (2010) chọn thỏa hiệp ở giữa:

$$
\boxed{\mathrm{Var}(w) = \frac{2}{n_{\text{in}} + n_{\text{out}}}}
$$

- Dạng chuẩn: $w \sim \mathcal{N}\left(0, \frac{2}{n_{\text{in}} + n_{\text{out}}}\right)$.
- Dạng đều: $w \sim U(-a, a)$ với $a = \sqrt{\frac{6}{n_{\text{in}} + n_{\text{out}}}}$, vì phương sai của $U(-a, a)$ là $a^2/3$.

## He: cho ReLU

ReLU xóa hết phần âm. Nếu $z$ đối xứng quanh $0$ thì đúng một nửa bị xóa, nên

$$
E[\mathrm{ReLU}(z)^2] = \frac12 E[z^2] = \frac12\mathrm{Var}(z).
$$

Mỗi lớp mất một nửa năng lượng, nên phải bù lại bằng hệ số $2$ (He và cộng sự, 2015):

$$
\boxed{\mathrm{Var}(w) = \frac{2}{n_{\text{in}}}}
$$

| | Dùng với | Phương sai |
|---|---|---|
| Xavier (Glorot) | tanh, sigmoid, lớp tuyến tính | $\dfrac{2}{n_{\text{in}} + n_{\text{out}}}$ |
| He (Kaiming) | ReLU và các biến thể | $\dfrac{2}{n_{\text{in}}}$ |

Với Leaky ReLU có độ dốc $\alpha$, công thức tổng quát là $\frac{2}{(1 + \alpha^2)\,n_{\text{in}}}$.

**Ví dụ.** Lớp `Linear(784, 128)` theo sau là ReLU: $n_{\text{in}} = 784$ nên độ lệch chuẩn là $\sqrt{2/784} \approx 0{,}051$. Lớp tích chập $3 \times 3$ nhận 64 kênh: $n_{\text{in}} = 64 \cdot 3 \cdot 3 = 576$ nên độ lệch chuẩn là $\sqrt{2/576} \approx 0{,}059$.

![Hình 1: độ lệch chuẩn của activation qua 20 lớp, trục đứng theo thang log. Trái là mạng tanh, phải là mạng ReLU. Đường nằm ngang là tốt: tín hiệu giữ được độ lớn.](figures/init-std.png)

## Dễ nhầm

- Mặc định của `nn.Linear` là Kaiming uniform với `a=sqrt(5)`, tương đương phương sai $\frac{1}{3n_{\text{in}}}$, **không phải** He như ở trên. Mạng nông thì không sao, mạng sâu không có normalization thì nên tự khởi tạo.
- PyTorch lưu `weight` theo $(n_{\text{out}}, n_{\text{in}})$. `fan_in` được lấy từ chiều thứ hai, tự tạo tensor sai thứ tự là khởi tạo sai độ lớn.
- Với lớp tích chập, $n_{\text{in}} = $ số kênh vào nhân với $k \times k$, không phải kích thước ảnh.
- BatchNorm, LayerNorm và residual connection làm mạng bớt nhạy với khởi tạo, nhưng không có nghĩa là khởi tạo sao cũng được.

## Bài tiếp theo

Mạng đã sẵn sàng cho ra dự đoán đầu tiên. [Loss function](/blog/loss-functions/) đo xem dự đoán đó sai đến đâu.

## Tham khảo

- X. Glorot, Y. Bengio, *Understanding the difficulty of training deep feedforward neural networks*, 2010.
- K. He và cộng sự, *Delving Deep into Rectifiers*, 2015.
