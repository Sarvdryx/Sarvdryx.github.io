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
- pytorch
lang: vi
---

> **Bài này trả lời:** có loss rồi thì cập nhật trọng số thế nào để loss giảm, và vì sao không cần dùng hết dữ liệu cho mỗi lần cập nhật?
>
> **Nên đọc trước:** Đạo hàm riêng và vector gradient, Loss function.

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

Số $5$ ở trên chính là $L''(w)$. Tổng quát, khi $L$ là hàm bậc hai có ma trận Hesse với mọi trị riêng dương, gradient descent hội tụ khi $0 < \eta < \frac{2}{\lambda_{\max}}$, với $\lambda_{\max}$ là trị riêng lớn nhất. Loss của neural network không phải hàm bậc hai nên không có công thức sẵn, thực tế người ta thử các giá trị cách nhau theo lũy thừa của 10 ($0{,}1$, $0{,}01$, $0{,}001$...).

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

## Code PyTorch

Đầu tiên tính lại ví dụ ở trên, sau đó viết mini-batch SGD bằng tay rồi so với `torch.optim.SGD`. Các đoạn nối tiếp nhau, chạy lần lượt từ trên xuống.

### Thư viện và kiểu dữ liệu

**PyTorch** (`torch`) là thư viện deep learning. Kiểu dữ liệu chính là `Tensor`: mảng số nhiều chiều. Hai thứ dùng thêm trong bài:

| Tên | Là gì |
|---|---|
| `torch.optim.SGD` | optimizer có sẵn, thực hiện bước cập nhật $\mathbf{w} \leftarrow \mathbf{w} - \eta\,\mathbf{g}$ |
| `TensorDataset`, `DataLoader` | gói dữ liệu lại, tự xáo trộn và chia thành mini-batch |

### Gradient descent cho ví dụ tính tay

```python
import torch

x = torch.tensor([1., 2.])
y = torch.tensor([2., 4.])

w, lr = 0.0, 0.1
for t in range(4):
    loss = ((w * x - y) ** 2).mean().item()
    grad = (2 * (w * x - y) * x).mean().item()
    print(f"t={t}  w={w:.3f}  loss={loss:.4f}  grad={grad:.2f}")
    w = w - lr * grad
```

Kết quả:

```text
t=0  w=0.000  loss=10.0000  grad=-10.00
t=1  w=1.000  loss=2.5000  grad=-5.00
t=2  w=1.500  loss=0.6250  grad=-2.50
t=3  w=1.750  loss=0.1562  grad=-1.25
```

- `w * x - y`: sai số của cả hai mẫu cùng lúc, vì `x` và `y` là vector.
- `.mean()`: trung bình trên các mẫu. `.item()`: lấy con số ra khỏi tensor.
- `(2 * (w * x - y) * x).mean()`: đạo hàm của MSE theo $w$, bằng đúng $5(w - 2)$.
- `f"{w:.3f}"`: chèn giá trị của `w` vào chuỗi, lấy 3 chữ số thập phân.

### Dữ liệu cho mini-batch

```python
torch.manual_seed(0)
N = 512
X = torch.randn(N, 2)
w_that = torch.tensor([2., -1.])
Y = X @ w_that + 0.5 * torch.randn(N)
print(X.shape, Y.shape)
```

Kết quả:

```text
torch.Size([512, 2]) torch.Size([512])
```

- `torch.manual_seed(0)`: cố định số ngẫu nhiên để lần nào chạy cũng như nhau.
- `torch.randn(N, 2)`: 512 mẫu, mỗi mẫu 2 đặc trưng, lấy từ Gaussian chuẩn.
- `X @ w_that`: nhân ma trận với vector, ra 512 giá trị. Cộng thêm nhiễu có độ lệch chuẩn $0{,}5$.

### Kỳ vọng và độ lệch chuẩn của gradient

```python
def grad_mse(w, Xb, Yb):
    return 2 * Xb.T @ (Xb @ w - Yb) / len(Yb)

w0 = torch.zeros(2)
print("toàn bộ dữ liệu:", grad_mse(w0, X, Y))

for B in [8, 32, 128]:
    gs = []
    for _ in range(5000):
        idx = torch.randint(0, N, (B,))
        gs.append(grad_mse(w0, X[idx], Y[idx]))
    gs = torch.stack(gs)
    print(f"B={B:<4} trung bình {gs.mean(0)}  độ lệch chuẩn {gs.std(0)}")
```

Kết quả:

```text
toàn bộ dữ liệu: tensor([-3.9881,  2.2049])
B=8    trung bình tensor([-3.9693,  2.2367])  độ lệch chuẩn tensor([2.3251, 1.9029])
B=32   trung bình tensor([-3.9683,  2.2211])  độ lệch chuẩn tensor([1.1548, 0.9466])
B=128  trung bình tensor([-3.9965,  2.2081])  độ lệch chuẩn tensor([0.5825, 0.4742])
```

- `grad_mse`: gradient của MSE dạng ma trận, $\frac{2}{B}X^\top(X\mathbf{w} - \mathbf{y})$. `len(Yb)` là số mẫu trong batch.
- `torch.randint(0, N, (B,))`: chọn ngẫu nhiên `B` chỉ số, có thể trùng. `X[idx]` lấy ra các dòng tương ứng.
- `torch.stack(gs)`: xếp 5000 vector gradient thành ma trận `(5000, 2)`. `.mean(0)`, `.std(0)` tính theo chiều 0, tức là qua 5000 lần thử.

Trung bình luôn sát gradient trên toàn bộ dữ liệu, còn độ lệch chuẩn giảm khoảng một nửa mỗi khi $B$ tăng 4 lần, đúng như công thức $\sigma/\sqrt{B}$.

### Mini-batch SGD viết bằng tay

```python
def train(B, epochs, lr):
    w = torch.zeros(2)
    for epoch in range(epochs):
        perm = torch.randperm(N)
        for i in range(0, N, B):
            idx = perm[i:i + B]
            w = w - lr * grad_mse(w, X[idx], Y[idx])
    return w, ((X @ w - Y) ** 2).mean().item()

for B in [N, 32]:
    w, loss = train(B, epochs=5, lr=0.05)
    print(f"B={B:<4} số lần cập nhật {5 * -(-N // B):<3} w={w}  loss={loss:.4f}")
```

Kết quả:

```text
B=512  số lần cập nhật 5   w=tensor([ 0.8162, -0.4396])  loss=1.9661
B=32   số lần cập nhật 80  w=tensor([ 1.9728, -0.9808])  loss=0.2646
```

- `torch.randperm(N)`: một hoán vị ngẫu nhiên của `0..N-1`, tức là xáo trộn dữ liệu đầu mỗi epoch.
- `range(0, N, B)`: nhảy từng bước `B`. `perm[i:i + B]` là chỉ số của các mẫu trong một batch.
- `-(-N // B)`: chia lấy phần nguyên làm tròn **lên**, là $\lceil N/B \rceil$.

Cả hai đều duyệt dữ liệu 5 lượt, nhưng mini-batch cập nhật 80 lần còn full-batch chỉ 5 lần. Trọng số thật là $(2, -1)$, và loss thấp nhất có thể đạt vào khoảng $0{,}25$, bằng phương sai của nhiễu.

### Dùng `DataLoader` và `torch.optim.SGD`

```python
from torch import nn
from torch.utils.data import TensorDataset, DataLoader

model = nn.Linear(2, 1, bias=False)
loader = DataLoader(TensorDataset(X, Y), batch_size=32, shuffle=True)
optimizer = torch.optim.SGD(model.parameters(), lr=0.05)

for epoch in range(5):
    for xb, yb in loader:
        loss = nn.functional.mse_loss(model(xb).squeeze(1), yb)
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()

print("số iteration mỗi epoch:", len(loader))
print("w =", model.weight.data)
```

Kết quả:

```text
số iteration mỗi epoch: 16
w = tensor([[ 1.9884, -0.9867]])
```

- `nn.Linear(2, 1, bias=False)`: mô hình $\hat{y} = \mathbf{x} \cdot \mathbf{w}$, không có bias.
- `DataLoader(..., batch_size=32, shuffle=True)`: mỗi vòng lặp trả về một batch `xb`, `yb`, tự xáo trộn đầu mỗi epoch.
- `model(xb).squeeze(1)`: đổi shape `(32, 1)` thành `(32,)` cho khớp với `yb`.
- `optimizer.zero_grad()`: xóa gradient của batch trước. `loss.backward()`: tính gradient. `optimizer.step()`: cập nhật trọng số.

## Dễ nhầm

- Dấu trừ trong công thức cập nhật: gradient chỉ hướng loss **tăng** nhanh nhất. Viết nhầm thành dấu cộng thì loss sẽ tăng.
- `torch.optim.SGD` không tự chọn mẫu ngẫu nhiên. Nó chỉ cập nhật theo gradient nhận được, còn phần ngẫu nhiên nằm ở `DataLoader`.
- Quên `shuffle=True` khi dữ liệu xếp theo lớp thì mỗi batch chỉ chứa một lớp, gradient bị lệch.
- Loss của từng batch lên xuống là bình thường. Muốn biết mô hình có học không thì nhìn loss trung bình theo epoch.

## Bài tiếp theo

Trong ví dụ trên, đạo hàm được tính tay vì mô hình chỉ có một lớp. Với mạng nhiều lớp thì cần một cách tính có hệ thống: backpropagation.

## Tham khảo

- CS231n, [Optimization: Stochastic Gradient Descent](https://cs231n.github.io/optimization-1/).
- Tài liệu PyTorch: `torch.optim.SGD`, `torch.utils.data.DataLoader`.
- Code vẽ hình: `figures/gd_figures.py`.
