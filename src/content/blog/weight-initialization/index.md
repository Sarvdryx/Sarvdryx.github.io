---
title: 'Khởi tạo trọng số: vì sao cần Xavier và He'
date: '2026-12-27'
summary: Vì sao không được khởi tạo trọng số bằng 0, và công thức Xavier, He giữ cho tín hiệu không tắt cũng không nổ qua nhiều lớp.
lessons:
- weight-init
- vanishing-gradients
tags:
- neural network
- khởi tạo trọng số
- xavier
- he
- pytorch
lang: vi
---

> **Bài này trả lời:** trước khi train, trọng số nên lấy ngẫu nhiên lớn cỡ nào để tín hiệu không tắt cũng không nổ?
>
> **Nên đọc trước:** Hàm kích hoạt, quy tắc phương sai trong Xác suất căn bản.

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

## Code PyTorch

Cho nhiễu đi qua 20 lớp với nhiều cách khởi tạo, rồi xem tín hiệu ở lớp cuối còn lớn bao nhiêu. Các đoạn nối tiếp nhau, chạy lần lượt từ trên xuống.

### Thư viện và kiểu dữ liệu

**PyTorch** (`torch`) là thư viện deep learning, kiểu dữ liệu chính là `Tensor` (mảng số nhiều chiều). Các cách khởi tạo có sẵn trong `torch.nn.init`:

| Hàm | Điền vào tensor |
|---|---|
| `nn.init.normal_(W, std=s)` | số ngẫu nhiên Gaussian, độ lệch chuẩn `s` |
| `nn.init.xavier_normal_(W)` | Gaussian theo công thức Xavier |
| `nn.init.kaiming_normal_(W, nonlinearity="relu")` | Gaussian theo công thức He (tên đầy đủ là Kaiming He) |
| `nn.init.zeros_(b)` | toàn số 0 |

Dấu `_` ở cuối tên hàm là quy ước của PyTorch: hàm **sửa thẳng** vào tensor đưa vào, không tạo tensor mới.

### Thử He trên một ma trận

```python
import math
import torch
from torch import nn

torch.manual_seed(0)
W = torch.empty(100, 784)
nn.init.kaiming_normal_(W, nonlinearity="relu")
print("std đo được :", round(W.std().item(), 4))
print("std lý thuyết:", round(math.sqrt(2 / 784), 4))
```

Kết quả:

```text
std đo được : 0.0505
std lý thuyết: 0.0505
```

- `torch.manual_seed(0)`: cố định số ngẫu nhiên.
- `torch.empty(100, 784)`: xin một vùng nhớ đúng shape nhưng chưa điền gì, vì `init` sẽ điền ngay sau đó. PyTorch để shape là (ra, vào), nên $n_{\text{in}} = 784$.
- `.std()`: độ lệch chuẩn của mọi phần tử. `.item()` lấy con số ra.
- `math.sqrt`: căn bậc hai, thuộc thư viện `math` có sẵn của Python.

### Cho tín hiệu đi qua 20 lớp

```python
def last_layer_std(init, act, depth=20, width=512):
    torch.manual_seed(0)
    x = torch.randn(256, width)
    for _ in range(depth):
        W = torch.empty(width, width)
        init(W)
        x = act(x @ W.T)
    return x.std().item()
```

- `init` và `act` là **hàm được truyền vào như tham số**: `init` để điền trọng số, `act` là hàm kích hoạt.
- `torch.randn(256, width)`: 256 mẫu nhiễu Gaussian chuẩn.
- `x = act(x @ W.T)`: một lớp không có bias. Output của lớp này lại là input của lớp sau.

### So bốn cách khởi tạo

```python
def nho(W):    nn.init.normal_(W, std=0.01)
def lon(W):    nn.init.normal_(W, std=1.0)
def xavier(W): nn.init.xavier_normal_(W)
def he(W):     nn.init.kaiming_normal_(W, nonlinearity="relu")

for init in (nho, lon, xavier, he):
    t = last_layer_std(init, torch.tanh)
    r = last_layer_std(init, torch.relu)
    print(f"{init.__name__:7s} tanh: {t:.1e}   ReLU: {r:.1e}")
```

Kết quả:

```text
nho     tanh: 1.2e-13   ReLU: 9.4e-17
lon     tanh: 9.8e-01   ReLU: 9.4e+23
xavier  tanh: 1.6e-01   ReLU: 7.6e-04
he      tanh: 5.6e-01   ReLU: 7.8e-01
```

- `init.__name__`: tên của hàm, dạng chuỗi.
- `{...:7s}`: in chuỗi chiếm 7 ô cho thẳng cột. `{t:.1e}`: viết dạng khoa học, `1.2e-13` là $1{,}2 \cdot 10^{-13}$.

Đọc bảng:

- `nho` (std = 0,01): tín hiệu tắt hẳn ở cả hai mạng.
- `lon` (std = 1): với ReLU thì nổ, với tanh thì mọi giá trị bị đẩy sát $\pm1$ (bão hòa), nhìn có vẻ ổn nhưng gradient gần $0$.
- `xavier` hợp với tanh. Với ReLU thì mỗi lớp mất một nửa phương sai nên tín hiệu co dần: sau 20 lớp, độ lệch chuẩn còn khoảng $\sqrt{2^{-20}} \approx 10^{-3}$, đúng bậc độ lớn đo được.
- `he` giữ được độ lớn với ReLU.

### Áp vào mô hình thật

```python
def init_weights(m):
    if isinstance(m, nn.Linear):
        nn.init.kaiming_normal_(m.weight, nonlinearity="relu")
        nn.init.zeros_(m.bias)

model = nn.Sequential(nn.Linear(784, 128), nn.ReLU(), nn.Linear(128, 10))
model.apply(init_weights)
print("bias của lớp đầu toàn 0:", (model[0].bias == 0).all().item())
```

Kết quả:

```text
bias của lớp đầu toàn 0: True
```

- `model.apply(ham)`: gọi `ham` cho từng lớp con trong mô hình.
- `isinstance(m, nn.Linear)`: chỉ xử lý lớp Linear, vì ReLU không có trọng số.
- `m.weight`, `m.bias`: trọng số và bias của lớp.
- `.all()`: `True` nếu mọi phần tử đều là `True`.

## Dễ nhầm

- Mặc định của `nn.Linear` là Kaiming uniform với `a=sqrt(5)`, tương đương phương sai $\frac{1}{3n_{\text{in}}}$, **không phải** He như ở trên. Mạng nông thì không sao, mạng sâu không có normalization thì nên tự khởi tạo.
- PyTorch lưu `weight` theo $(n_{\text{out}}, n_{\text{in}})$. `fan_in` được lấy từ chiều thứ hai, tự tạo tensor sai thứ tự là khởi tạo sai độ lớn.
- Với lớp tích chập, $n_{\text{in}} = $ số kênh vào nhân với $k \times k$, không phải kích thước ảnh.
- BatchNorm, LayerNorm và residual connection làm mạng bớt nhạy với khởi tạo, nhưng không có nghĩa là khởi tạo sao cũng được.

## Bài tiếp theo

Mạng đã sẵn sàng cho ra dự đoán đầu tiên. Loss function đo xem dự đoán đó sai đến đâu.

## Tham khảo

- X. Glorot, Y. Bengio, *Understanding the difficulty of training deep feedforward neural networks*, 2010.
- K. He và cộng sự, *Delving Deep into Rectifiers*, 2015.
- Code vẽ hình: `figures/init_figures.py`.
