---
title: 'Từ SGD đến AdamW: mỗi optimizer sửa một khuyết điểm'
date: '2026-12-27'
summary: 'SGD, Momentum, Nesterov, AdaGrad, RMSProp, Adam, AdamW: mỗi optimizer sửa khuyết điểm nào của cái trước, kèm công thức và code.'
lessons:
- momentum
- adam
tags:
- tối ưu
- SGD
- momentum
- adam
- pytorch
lang: vi
---

> **Bài này trả lời:** đã có gradient, nên bước đi thế nào để tới nơi nhanh và ít lạc?
>
> **Nên đọc trước:** Đạo hàm riêng và vector gradient, Loss function.

Có loss, có gradient, việc còn lại là cập nhật trọng số. Bản thân gradient chỉ cho biết hướng, còn bước dài bao nhiêu và có nên nhớ các bước trước không là việc của optimizer. Các optimizer ra đời nối tiếp nhau, cái sau vá khuyết điểm của cái trước, nên đọc theo đúng thứ tự đó là dễ nhớ nhất.

## Điểm xuất phát: mini-batch SGD

Gọi $\mathbf{w}_t$ là trọng số ở bước $t$, $\mathbf{g}_t = \nabla L(\mathbf{w}_t)$ là gradient tính trên một mini-batch, $\eta$ là learning rate:

$$
\mathbf{w}_{t+1} = \mathbf{w}_t - \eta\,\mathbf{g}_t.
$$

Có dấu trừ vì gradient chỉ hướng loss **tăng** nhanh nhất, mà ta muốn đi xuống.

**Vì sao dùng mini-batch?** Gradient đúng là trung bình trên toàn bộ dữ liệu, nhưng tính như vậy thì mỗi bước đi phải duyệt hết tập train. Lấy ngẫu nhiên $B$ mẫu (thường 32 tới 256) thì được một ước lượng hơi nhiễu nhưng rẻ hơn rất nhiều. Một lần cập nhật gọi là một **iteration**, đi hết tập train một lượt gọi là một **epoch**. Đúng tên gọi thì SGD là $B = 1$, nhưng ngày nay người ta gọi chung mini-batch là SGD.

Hai khuyết điểm lớn:

1. **Zigzag.** Nếu mặt loss dốc đứng theo một hướng và thoải theo hướng khác (như một rãnh dài), gradient chủ yếu chỉ ngang qua rãnh. Bước đi nảy qua nảy lại giữa hai vách mà tiến rất chậm dọc theo đáy.
2. **Một learning rate cho mọi trọng số**, dù có trọng số nhận gradient lớn liên tục, có trọng số hiếm khi có gradient.

Momentum sửa khuyết điểm 1. AdaGrad, RMSProp sửa khuyết điểm 2. Adam gộp cả hai.

![Hình 1: bốn optimizer cùng xuất phát từ một điểm trên một rãnh dài. SGD zigzag, momentum lấy đà vượt đi nhanh hơn, RMSProp và Adam tự cân bằng hai hướng.](figures/optimizers-paths.png)

## Momentum

Tích lũy gradient cũ thành một "vận tốc" $\mathbf{v}$:

$$
\mathbf{v}_{t+1} = \mu\,\mathbf{v}_t + \mathbf{g}_t, \qquad \mathbf{w}_{t+1} = \mathbf{w}_t - \eta\,\mathbf{v}_{t+1}, \qquad \mu \approx 0{,}9.
$$

- Theo hướng ngang rãnh, gradient đổi dấu liên tục nên **triệt tiêu** nhau.
- Theo hướng dọc rãnh, gradient cùng dấu nên **cộng dồn**. Nếu gradient không đổi, vận tốc tiến tới $\frac{\mathbf{g}}{1 - \mu}$, tức là nhanh gấp 10 lần với $\mu = 0{,}9$.

## Nesterov

Momentum thường tính gradient ở chỗ đang đứng rồi mới cộng vận tốc. Nesterov nhận xét: đằng nào vận tốc cũng sẽ đẩy ta tới gần $\mathbf{w}_t - \eta\mu\mathbf{v}_t$, vậy hãy **nhìn trước** và tính gradient ở đó:

$$
\mathbf{v}_{t+1} = \mu\,\mathbf{v}_t + \nabla L(\mathbf{w}_t - \eta\mu\,\mathbf{v}_t), \qquad \mathbf{w}_{t+1} = \mathbf{w}_t - \eta\,\mathbf{v}_{t+1}.
$$

Nếu sắp đi quá đà, gradient ở điểm phía trước đã quay đầu và phanh lại sớm hơn. (PyTorch dùng một dạng biến đổi tương đương để vẫn tính gradient tại điểm hiện tại.)

## AdaGrad

Mỗi trọng số có learning rate riêng, dựa vào tổng bình phương gradient nó từng nhận:

$$
\mathbf{s}_{t+1} = \mathbf{s}_t + \mathbf{g}_t^2, \qquad \mathbf{w}_{t+1} = \mathbf{w}_t - \frac{\eta}{\sqrt{\mathbf{s}_{t+1}} + \epsilon}\,\mathbf{g}_t.
$$

(Bình phương, căn và chia đều theo từng phần tử.) Trọng số hay nhận gradient lớn thì bước nhỏ lại, trọng số hiếm được cập nhật thì bước lớn hơn. Hợp với dữ liệu thưa.

**Khuyết điểm:** $\mathbf{s}$ chỉ tăng, không bao giờ giảm, nên learning rate co dần về $0$ và mạng ngừng học quá sớm.

## RMSProp

Thay tổng bằng **trung bình trượt**, để quên dần gradient cũ:

$$
\mathbf{s}_{t+1} = \beta\,\mathbf{s}_t + (1 - \beta)\,\mathbf{g}_t^2, \qquad \mathbf{w}_{t+1} = \mathbf{w}_t - \frac{\eta}{\sqrt{\mathbf{s}_{t+1}} + \epsilon}\,\mathbf{g}_t.
$$

## Adam

Adam = momentum (trung bình trượt của $\mathbf{g}$) + RMSProp (trung bình trượt của $\mathbf{g}^2$) + hiệu chỉnh:

$$\begin{aligned}
\mathbf{m}_t &= \beta_1\mathbf{m}_{t-1} + (1 - \beta_1)\,\mathbf{g}_t & \text{hướng đi} \\
\mathbf{s}_t &= \beta_2\mathbf{s}_{t-1} + (1 - \beta_2)\,\mathbf{g}_t^2 & \text{độ lớn} \\
\hat{\mathbf{m}}_t &= \frac{\mathbf{m}_t}{1 - \beta_1^t}, \quad \hat{\mathbf{s}}_t = \frac{\mathbf{s}_t}{1 - \beta_2^t} & \text{hiệu chỉnh} \\
\mathbf{w}_t &= \mathbf{w}_{t-1} - \eta\,\frac{\hat{\mathbf{m}}_t}{\sqrt{\hat{\mathbf{s}}_t} + \epsilon}
\end{aligned}$$

Mặc định: $\beta_1 = 0{,}9$, $\beta_2 = 0{,}999$, $\epsilon = 10^{-8}$, $\eta = 10^{-3}$.

**Vì sao phải hiệu chỉnh?** $\mathbf{m}$ và $\mathbf{s}$ bắt đầu từ $0$ nên vài bước đầu bị kéo về $0$. Ở bước 1, $\mathbf{m}_1 = 0{,}1\,\mathbf{g}_1$, chia cho $1 - 0{,}9 = 0{,}1$ thì được lại đúng $\mathbf{g}_1$. Khi $t$ lớn, $\beta^t \to 0$ và phần hiệu chỉnh tự biến mất.

**Hệ quả đáng nhớ:** ở bước đầu tiên, mỗi trọng số di chuyển đúng khoảng $\eta$ bất kể gradient lớn hay nhỏ, vì $\hat{m}/\sqrt{\hat{s}} = g/|g| = \pm1$.

## AdamW

Muốn trọng số nhỏ, cách cũ là cộng $\frac{\lambda}{2}\|\mathbf{w}\|^2$ vào loss, khi đó gradient có thêm $\lambda\mathbf{w}$. Với SGD thì điều này đúng bằng việc co trọng số một chút ở mỗi bước (weight decay).

Với Adam thì **không**: số hạng $\lambda\mathbf{w}$ cũng bị chia cho $\sqrt{\hat{\mathbf{s}}}$, nên trọng số nào có gradient lớn lại bị co ít hơn dự định. AdamW tách phần co ra khỏi gradient:

$$
\mathbf{w}_t = \mathbf{w}_{t-1} - \eta\,\frac{\hat{\mathbf{m}}_t}{\sqrt{\hat{\mathbf{s}}_t} + \epsilon} - \eta\lambda\,\mathbf{w}_{t-1}.
$$

Mọi trọng số co theo cùng một tỉ lệ. Đây là lựa chọn mặc định khi train Transformer.

## Đọc từng công thức bằng trực giác

Hầu hết các công thức ở trên có cùng một mẫu: **bộ nhớ mới = (một phần lớn bộ nhớ cũ) + (một phần nhỏ thông tin mới)**. Chúng khác nhau ở chỗ *nhớ cái gì* (hướng $\mathbf{g}$ hay độ lớn $\mathbf{g}^2$) và *bộ nhớ được dùng ở đâu* (tử số hay mẫu số của bước đi).

- **Momentum** giữ lại phần lớn vận tốc của bước trước (90%) rồi cộng thêm gradient mới. Hướng nào được nhắc lại nhiều lần thì vận tốc theo hướng đó lớn dần, hướng đổi chiều liên tục thì tự triệt tiêu.
- **AdaGrad** có một "sổ ghi" cộng dồn bình phương gradient từ đầu đến giờ. Tham số hay có gradient lớn thì sổ đầy nhanh nên bước bị thu nhỏ. Sổ chỉ dày lên chứ không mỏng đi, nên train lâu thì gần như đứng yên.
- **RMSProp** cũng ghi sổ nhưng gradient cũ phai dần, nên sổ phản ánh độ lớn **gần đây**. Gradient gần đây nhỏ đi thì learning rate được nới ra.
- **Adam** có hai sổ: $\mathbf{m}$ ghi hướng, $\mathbf{s}$ ghi độ lớn. Tỉ số $\hat{m}/\sqrt{\hat{s}}$ đọc là "hướng trung bình chia cho độ lớn điển hình", tức là một **độ tin chắc**:

| Gradient gần đây của một tham số | $\hat{m}$ | $\sqrt{\hat{s}}$ | Tỉ số | Bước đi |
|---|---|---|---|---|
| luôn khoảng $+5$ | $\approx 5$ | $\approx 5$ | $\approx 1$ | đủ $\eta$ |
| luôn khoảng $+0{,}01$ | $\approx 0{,}01$ | $\approx 0{,}01$ | $\approx 1$ | vẫn đủ $\eta$ |
| đổi dấu liên tục $+5, -5, \dots$ | $\approx \pm0{,}26$ | $\approx 5$ | $\approx 0{,}05$ | khoảng 5% của $\eta$ |
| trung bình $+1$, độ lệch chuẩn $5$ | $\approx 1$ | $\approx 5$ | $\approx 0{,}2$ | khoảng 20% của $\eta$ |

Tóm lại, Adam **chắc chắn thì đi đủ một bước, phân vân thì đi bước nhỏ**.

## Bảng tổng kết

| Optimizer | Thêm gì so với cái trước | Còn vướng gì |
|---|---|---|
| SGD | | zigzag, một learning rate cho tất cả |
| Momentum | cộng dồn hướng đi | có thể đi quá đà |
| Nesterov | nhìn trước một bước | vẫn một learning rate |
| AdaGrad | learning rate riêng từng trọng số | learning rate co về $0$ |
| RMSProp | quên dần gradient cũ | chưa có momentum |
| Adam | gộp momentum và RMSProp | L2 không còn là weight decay |
| AdamW | tách weight decay ra | tốn bộ nhớ: lưu thêm 2 số cho mỗi trọng số (25 triệu tham số `float32` là thêm 200 MB) |

**Chọn cái nào?** Bắt đầu với AdamW vì ít phải chỉnh. SGD + momentum vẫn rất mạnh với CNN phân loại ảnh, nhưng đòi hỏi chọn learning rate và schedule kỹ hơn.

## Code PyTorch

Ta tự viết một bước Adam theo đúng công thức, so với PyTorch, rồi cho các optimizer chạy trên cùng một bài toán. Các đoạn nối tiếp nhau, chạy lần lượt từ trên xuống.

### Thư viện và kiểu dữ liệu

**PyTorch** (`torch`) là thư viện deep learning. Kiểu dữ liệu chính là `Tensor`: mảng số nhiều chiều, tự tính được đạo hàm. Các optimizer nằm trong `torch.optim`:

| Lớp | Tham số hay chỉnh |
|---|---|
| `torch.optim.SGD` | `lr`, `momentum`, `nesterov` |
| `torch.optim.Adagrad` | `lr` |
| `torch.optim.RMSprop` | `lr`, `alpha` |
| `torch.optim.Adam` | `lr`, `betas`, `eps` |
| `torch.optim.AdamW` | như Adam, thêm `weight_decay` |

### Bài toán thử: một rãnh dài

```python
import torch

def loss_fn(w):
    return 0.5 * (w[0] ** 2 + 50 * w[1] ** 2)

w = torch.tensor([-4., 1.], requires_grad=True)
g = torch.autograd.grad(loss_fn(w), w)[0]
print("loss:", loss_fn(w).item(), "| gradient:", g)
```

Kết quả:

```text
loss: 33.0 | gradient: tensor([-4., 50.])
```

- `requires_grad=True`: ta sẽ cần đạo hàm theo `w`.
- `torch.autograd.grad(loss, w)`: tính đạo hàm và **trả về thẳng**, không cất vào `w.grad`. Kết quả là tuple nên lấy phần tử `[0]`.

Hướng thứ hai dốc gấp 50 lần hướng thứ nhất, đây là kiểu địa hình làm khó SGD.

### Một bước Adam bằng tay

```python
lr, b1, b2, eps, t = 0.1, 0.9, 0.999, 1e-8, 1
m = torch.zeros_like(w)
s = torch.zeros_like(w)

m = b1 * m + (1 - b1) * g              # trung bình trượt của gradient
s = b2 * s + (1 - b2) * g ** 2         # trung bình trượt của gradient bình phương
m_hat = m / (1 - b1 ** t)              # sửa thiên lệch do khởi tạo bằng 0
s_hat = s / (1 - b2 ** t)
print("bước đi:", -lr * m_hat / (s_hat.sqrt() + eps))
```

Kết quả:

```text
bước đi: tensor([ 0.1000, -0.1000])
```

- `torch.zeros_like(w)`: tensor toàn 0, cùng shape với `w`. Adam giữ riêng `m` và `s` cho **từng trọng số**.
- `g ** 2`, `.sqrt()`: bình phương và căn bậc hai từng phần tử.
- `t`: số thứ tự của bước, bắt đầu từ 1.

Hai gradient là $-4$ và $50$, chênh nhau hơn 10 lần, nhưng bước đi dài như nhau và đúng bằng `lr`. Đó là tác dụng của việc chia cho $\sqrt{\hat{s}}$.

### Lặp lại nhiều bước

```python
def my_adam(w, steps, lr=0.1, b1=0.9, b2=0.999, eps=1e-8):
    m, s = torch.zeros_like(w), torch.zeros_like(w)
    for t in range(1, steps + 1):
        g = torch.autograd.grad(loss_fn(w), w)[0]
        with torch.no_grad():
            m = b1 * m + (1 - b1) * g
            s = b2 * s + (1 - b2) * g ** 2
            w -= lr * (m / (1 - b1 ** t)) / ((s / (1 - b2 ** t)).sqrt() + eps)
    return w.detach()
```

- `with torch.no_grad():`: khối này là bước cập nhật, không phải một phần của mô hình, nên không cho PyTorch ghi lại để lấy đạo hàm. Thiếu dòng này thì `w -= ...` báo lỗi.
- `.detach()`: trả về giá trị của `w`, bỏ phần theo dõi đạo hàm.

### Dùng optimizer có sẵn

```python
def run(opt_cls, steps, **kw):
    w = torch.tensor([-4., 1.], requires_grad=True)
    opt = opt_cls([w], **kw)
    for _ in range(steps):
        opt.zero_grad()
        loss_fn(w).backward()
        opt.step()
    return w.detach()

mine = my_adam(torch.tensor([-4., 1.], requires_grad=True), steps=50)
theirs = run(torch.optim.Adam, steps=50, lr=0.1)
print("khớp nhau:", torch.allclose(mine, theirs, atol=1e-5))
```

Kết quả:

```text
khớp nhau: True
```

- `opt_cls`: tham số nhận vào một loại optimizer, ví dụ `torch.optim.Adam`.
- `**kw`: gom mọi tham số có tên còn lại (như `lr=0.1`) rồi chuyển tiếp nguyên vẹn cho optimizer.
- `opt_cls([w], ...)`: optimizer nhận một **danh sách** các trọng số cần cập nhật.
- `opt.zero_grad()` xóa gradient cũ, `.backward()` tính gradient mới, `opt.step()` cập nhật `w`.
- `torch.allclose(a, b, atol=1e-5)`: gần bằng nhau, cho phép lệch tối đa cỡ $10^{-5}$.

### Cho các optimizer chạy cùng bài toán

```python
def loss_cuoi(opt_cls, **kw):
    return round(loss_fn(run(opt_cls, 60, **kw)).item(), 4)

print("SGD     ", loss_cuoi(torch.optim.SGD, lr=0.02))
print("Momentum", loss_cuoi(torch.optim.SGD, lr=0.02, momentum=0.9))
print("Nesterov", loss_cuoi(torch.optim.SGD, lr=0.02, momentum=0.9, nesterov=True))
print("AdaGrad ", loss_cuoi(torch.optim.Adagrad, lr=0.3))
print("RMSProp ", loss_cuoi(torch.optim.RMSprop, lr=0.1))
print("Adam    ", loss_cuoi(torch.optim.Adam, lr=0.3))
```

Kết quả:

```text
SGD      0.7083
Momentum 0.0233
Nesterov 0.0002
AdaGrad  0.3773
RMSProp  0.0
Adam     0.0047
```

Tất cả bắt đầu từ loss $33$ và chạy 60 bước. Momentum và Nesterov không có lớp riêng, chúng là tham số của `SGD`.

Đừng dùng bảng số này để xếp hạng optimizer: đây là một bài toán 2 chiều không có nhiễu, và mỗi dòng dùng một learning rate khác nhau. Mục đích là thấy chúng cư xử khác nhau. Thử tăng learning rate của dòng Nesterov lên $0{,}03$: nó phân kỳ, trong khi momentum thường vẫn chịu được.

### Dùng AdamW trong thực tế

Thường không áp weight decay cho bias và các lớp normalization, nên ta chia trọng số thành hai nhóm:

```python
from torch import nn

model = nn.Sequential(nn.Linear(784, 128), nn.LayerNorm(128), nn.ReLU(), nn.Linear(128, 10))
decay    = [p for p in model.parameters() if p.ndim >= 2]
no_decay = [p for p in model.parameters() if p.ndim < 2]
print("có weight decay:", len(decay), "tensor | không có:", len(no_decay), "tensor")
```

Kết quả:

```text
có weight decay: 2 tensor | không có: 4 tensor
```

- `torch.nn`: các lớp dựng sẵn. `nn.Linear` là lớp fully connected, `nn.LayerNorm` là lớp normalization.
- `[p for p in ... if ...]`: tạo list, chỉ lấy những `p` thỏa điều kiện.
- `p.ndim`: số chiều. Ma trận trọng số có 2 chiều, còn bias và tham số của normalization chỉ có 1 chiều, nên lọc theo số chiều là đủ.

```python
optimizer = torch.optim.AdamW([
    {"params": decay, "weight_decay": 0.01},
    {"params": no_decay, "weight_decay": 0.0},
], lr=1e-3)
```

- Thay vì một danh sách trọng số, optimizer cũng nhận **danh sách các nhóm**. Mỗi nhóm là một `dict` có `"params"` và các tham số riêng của nhóm đó.
- `lr=1e-3` đặt ở ngoài nên dùng chung cho cả hai nhóm.

## Dễ nhầm

- `weight_decay` trong `torch.optim.Adam` là kiểu L2 cộng vào gradient. Muốn đúng weight decay phải dùng `torch.optim.AdamW`.
- Có tài liệu viết momentum là $\mathbf{v} = \mu\mathbf{v} - \eta\mathbf{g}$, có tài liệu nhân thêm $(1 - \mu)$. Cùng ý tưởng nhưng learning rate phù hợp sẽ khác, đừng chép số từ công thức này sang công thức kia.
- Learning rate của SGD ($0{,}1$) và của Adam ($0{,}001$) không cùng thang đo.
- Khi lưu checkpoint để train tiếp, phải lưu cả `optimizer.state_dict()`, nếu không $\mathbf{m}$ và $\mathbf{s}$ bị mất.

## Bài tiếp theo

Dù chọn optimizer nào thì learning rate vẫn là con số quan trọng nhất, và nó không nên cố định: schedule, warmup và gradient clipping.

## Tham khảo

- J. Duchi, E. Hazan, Y. Singer, *Adaptive Subgradient Methods*, 2011 (AdaGrad).
- D. Kingma, J. Ba, *Adam: A Method for Stochastic Optimization*, 2014.
- I. Loshchilov, F. Hutter, *Decoupled Weight Decay Regularization*, 2017 (AdamW).
- CS231n, [Neural Networks Part 3](https://cs231n.github.io/neural-networks-3/).
- Code vẽ hình: `figures/optimizers_figures.py`.
