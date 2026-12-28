---
title: Learning rate scheduling, warmup và gradient clipping
date: '2026-12-28'
summary: 'Các loại scheduler (factor, multi factor, cosine), warmup và gradient norm clipping: công thức, ý nghĩa và code PyTorch.'
lessons:
- lr-schedule
tags:
- tối ưu
- learning rate
- warmup
- gradient clipping
- pytorch
lang: vi
---

> **Bài này trả lời:** learning rate nên thay đổi thế nào trong quá trình train, và làm gì khi gradient quá lớn?
>
> **Nên đọc trước:** Gradient descent và mini-batch SGD, Các optimizer.

Trong quá trình học, các bạn chắc hẳn đã nghe qua về thuật toán tối ưu như AdamW để mô hình hội tụ một cách mượt mà. Tuy nhiên, learning rate cũng là một ẩn số quan trọng không kém mà chúng ta sẽ bàn qua trong bài viết này.

## Learning rate scheduling

Có nhiều khía cạnh của learning rate mà chúng ta cần xem xét:

- **Biên độ:** quá lớn thì việc học sẽ trở nên phân kỳ, quá nhỏ thì sẽ kẹt ở cực trị địa phương hoặc quá trình học diễn ra cực kỳ lâu.
- **Tốc độ phân rã:** nếu learning rate cứ giữ nguyên mãi thì chúng ta có thể rơi vào tình trạng dao động quanh cực trị mà không thể hội tụ mượt mà.
- **Khởi đầu:** ban đầu các tham số hoàn toàn ngẫu nhiên nên các bước cập nhật lúc này có thể vô nghĩa, đi bước dài ngay thì dễ phân kỳ. Cách xử lý là cho learning rate tăng dần từ nhỏ lên, gọi là **warmup**.

Như vậy ta cần một thứ gọi là **scheduler** giúp điều chỉnh learning rate một cách linh động để tham số hội tụ tốt hơn. Từ đây learning rate là một hàm theo bước $t$, ký hiệu $\eta_t$.

## Các loại scheduler

### Factor scheduler

Đúng như cái tên thì cái này dựa vào phép nhân để làm chậm tốc độ học:

$$
\eta_{t+1} \leftarrow \eta_t \cdot \alpha, \qquad \alpha \in (0, 1).
$$

Nhân mãi như vậy thì $\eta_t$ tiến về $0$ và mô hình gần như ngừng học. Để tránh điều đó, người ta đặt thêm một ngưỡng sàn $\eta_{\min}$:

$$
\boxed{\eta_{t+1} \leftarrow \max(\eta_{\min},\ \eta_t \cdot \alpha)}
$$

### Multi factor scheduler

Thay vì cập nhật liên tục như trước, ở phương pháp này chúng ta sẽ giữ cho learning rate không đổi theo từng đoạn (piecewise constant) và chỉ thay đổi ở những bước được gán trước, ví dụ như $s = \{5, 10, 20\}$:

$$
\eta_t = \begin{cases} \eta_{t-1} \cdot \alpha & \text{nếu } t \in s \\ \eta_{t-1} & \text{nếu } t \notin s \end{cases}
$$

Ý tưởng đằng sau phương pháp này chính là tại một giá trị learning rate, mô hình sẽ học cho đến khi loss chững lại, rồi giảm tiếp learning rate để thu được một giá trị xấp xỉ tốt hơn.

### Cosine scheduler

Một scheduler khác hoạt động dựa trên quan sát rằng chúng ta không muốn learning rate giảm quá sâu ở giai đoạn đầu (làm giảm sự khám phá), còn ở cuối quá trình học thì muốn tinh chỉnh thật mịn với learning rate cực kỳ nhỏ. Một scheduler có hình dạng cosine sẽ xử lý điều này:

$$
\boxed{\eta_t = \eta_T + \frac{\eta_0 - \eta_T}{2}\left(1 + \cos\frac{\pi t}{T}\right)}, \qquad 0 \le t \le T,
$$

với $\eta_0$ là learning rate ban đầu, $\eta_T$ là learning rate mục tiêu tại thời điểm $T$. Khi $t > T$ thì chúng ta ghim learning rate tại giá trị $\eta_T$, đơn giản là vì cosine là một hàm tuần hoàn, nếu không ghim thì learning rate sẽ tăng lại.

**Công thức này từ đâu ra?** Chúng ta muốn learning rate đi từ $\eta_0$ xuống $\eta_T$, nên viết nó dưới dạng

$$
\eta_t = \eta_T + (\eta_0 - \eta_T) \cdot c(t),
$$

trong đó $c(t)$ phải giảm từ $1$ về $0$. Khi $t$ đi từ $0$ tới $T$ thì góc $\theta = \frac{\pi t}{T}$ đi từ $0$ tới $\pi$ và $\cos\theta$ giảm từ $1$ xuống $-1$. Ta cộng thêm $1$ rồi chia $2$ để đưa miền giá trị về $[0, 1]$:

$$
c(t) = \frac{1 + \cos(\pi t / T)}{2}.
$$

**Tốc độ giảm.** Lấy đạo hàm theo $t$:

$$
\frac{d\eta_t}{dt} = -\frac{\pi(\eta_0 - \eta_T)}{2T}\,\sin\frac{\pi t}{T}.
$$

Đạo hàm bằng $0$ ở hai đầu và lớn nhất về độ lớn tại $t = T/2$. Vậy learning rate giảm rất chậm lúc đầu, nhanh nhất ở giữa, rồi chậm lại khi gần tới $T$. Có thể thấy điều này trên đường tròn lượng giác: góc $\theta$ tăng đều, nhưng hình chiếu của nó xuống trục hoành chỉ dịch một chút ở hai đầu và dịch nhiều nhất ở giữa.

![Hình 1: trái là góc θ tăng đều trên đường tròn lượng giác, chiếu xuống trục hoành được cos θ. Các điểm chiếu dày ở hai đầu và thưa ở giữa. Phải là learning rate tương ứng, với η₀ = 0,3 và η_T = 0,01.](figures/cosine-circle.png)

## Warmup

Giai đoạn khởi tạo tham số ban đầu có thể dẫn đến việc quá trình học bị phân kỳ. Với learning rate quá nhỏ thì huấn luyện chậm, còn learning rate quá lớn thì bị phân kỳ. Để giải quyết vấn đề này ta sẽ sử dụng **warmup**: learning rate được tăng dần lên một mức trần nào đó, rồi giảm từ từ xuống cho đến khi kết thúc quá trình tối ưu.

Cách phổ biến nhất là tăng tuyến tính từ $\eta_{\text{start}}$ lên $\eta_0$ trong $T_w$ bước đầu:

$$
\eta_t = \eta_{\text{start}} + (\eta_0 - \eta_{\text{start}})\,\frac{t}{T_w}, \qquad 0 \le t \le T_w.
$$

Sau đó dùng một scheduler bất kỳ. Ghép với cosine thì phần giảm chỉ còn $T - T_w$ bước:

$$
\eta_t = \eta_T + \frac{\eta_0 - \eta_T}{2}\left(1 + \cos\frac{\pi (t - T_w)}{T - T_w}\right), \qquad T_w \le t \le T.
$$

Warmup thường được dùng khi train với batch lớn (Goyal và cộng sự, 2017) và khi train Transformer.

![Hình 2: bốn cách điều chỉnh learning rate trong 30 epoch, cùng η₀ = 0,3.](figures/lr-schedules.png)

## Gradient norm clipping

Đây là một thuật toán được đề xuất bởi Pascanu, Mikolov và Bengio trong bài báo [On the difficulty of training recurrent neural networks](https://arxiv.org/abs/1211.5063). Nó thu nhỏ gradient về một ngưỡng tối đa khi chuẩn L2 của gradient vượt quá ngưỡng này. Thuật toán giúp ngăn chặn hiện tượng bùng nổ gradient mà không thay đổi hướng của gradient.

1. Tính vector gradient toàn cục, gồm gradient của **mọi** tham số $\theta$ gộp lại, với $E$ là loss:

$$
\mathbf{g} \leftarrow \frac{\partial E}{\partial \theta}
$$

2. So chuẩn L2 của nó, $\|\mathbf{g}\|_2 = \sqrt{\sum_i g_i^2}$, với ngưỡng $c$ cho trước:

$$
\text{nếu } \|\mathbf{g}\|_2 \ge c: \qquad \mathbf{g} \leftarrow \frac{c}{\|\mathbf{g}\|_2}\,\mathbf{g}
$$

Hệ số $\frac{c}{\|\mathbf{g}\|_2}$ là một số dương nên hướng giữ nguyên, và độ dài mới đúng bằng $\frac{c}{\|\mathbf{g}\|_2}\cdot\|\mathbf{g}\|_2 = c$.

**Ví dụ.** $\mathbf{g} = (3, 4)$ có $\|\mathbf{g}\|_2 = 5$. Với $c = 1$ thì $\mathbf{g} \leftarrow \frac15(3, 4) = (0{,}6;\ 0{,}8)$.

## Code PyTorch

Ta tự viết từng scheduler theo công thức, so với bản có sẵn của PyTorch, rồi ghép tất cả vào một vòng train. Các đoạn nối tiếp nhau, chạy lần lượt từ trên xuống.

### Thư viện và kiểu dữ liệu

**PyTorch** (`torch`) là thư viện deep learning, kiểu dữ liệu chính là `Tensor` (mảng số nhiều chiều, tự tính được đạo hàm). Các scheduler có sẵn nằm trong `torch.optim.lr_scheduler`:

| Tên | Tương ứng với |
|---|---|
| `ExponentialLR` | factor scheduler, nhưng không có ngưỡng sàn |
| `MultiStepLR` | multi factor scheduler |
| `CosineAnnealingLR` | cosine scheduler |
| `LinearLR` | tăng tuyến tính, dùng cho warmup |
| `SequentialLR` | nối nhiều scheduler lại với nhau |

Scheduler là một đối tượng đi kèm optimizer. Mỗi lần gọi `scheduler.step()`, nó sửa learning rate của optimizer sang giá trị của bước kế tiếp.

### Factor và multi factor scheduler

```python
import math
import torch
from torch import nn

def factor(t, lr0=0.3, alpha=0.9, lr_min=0.05):
    return max(lr_min, lr0 * alpha ** t)

def multi_factor(t, lr0=0.3, alpha=0.5, s=(5, 10, 20)):
    so_moc = sum(t >= moc for moc in s)
    return lr0 * alpha ** so_moc

for t in [0, 4, 5, 10, 20, 29]:
    print(f"t={t:<3} factor={factor(t):.4f}  multi_factor={multi_factor(t):.4f}")
```

Kết quả:

```text
t=0   factor=0.3000  multi_factor=0.3000
t=4   factor=0.1968  multi_factor=0.3000
t=5   factor=0.1771  multi_factor=0.1500
t=10  factor=0.1046  multi_factor=0.0750
t=20  factor=0.0500  multi_factor=0.0375
t=29  factor=0.0500  multi_factor=0.0375
```

- `lr0 * alpha ** t`: nhân $\alpha$ liên tiếp $t$ lần. `max(lr_min, ...)`: ngưỡng sàn.
- `sum(t >= moc for moc in s)`: đếm số mốc đã đi qua, vì `True` được tính là 1. Mỗi mốc nhân thêm một lần $\alpha$.

### Cosine scheduler và warmup

```python
def cosine(t, T=30, lr0=0.3, lr_T=0.01, warmup=0, lr_start=0.03):
    if t < warmup:
        return lr_start + (lr0 - lr_start) * t / warmup
    if t > T:
        return lr_T
    goc = math.pi * (t - warmup) / (T - warmup)
    return lr_T + (lr0 - lr_T) / 2 * (1 + math.cos(goc))

for t in [0, 3, 5, 15, 27, 30, 35]:
    print(f"t={t:<3} cosine={cosine(t):.4f}  warmup+cosine={cosine(t, warmup=5):.4f}")
```

Kết quả:

```text
t=0   cosine=0.3000  warmup+cosine=0.0300
t=3   cosine=0.2929  warmup+cosine=0.1920
t=5   cosine=0.2806  warmup+cosine=0.3000
t=15  cosine=0.1550  warmup+cosine=0.1998
t=27  cosine=0.0171  warmup+cosine=0.0202
t=30  cosine=0.0100  warmup+cosine=0.0100
t=35  cosine=0.0100  warmup+cosine=0.0100
```

- `if t < warmup`: giai đoạn tăng tuyến tính. Với `warmup=0` thì không bao giờ vào nhánh này.
- `if t > T`: ghim learning rate tại $\eta_T$ để nó không tăng lại.
- `math.cos(goc)`: cosine của một góc tính bằng radian.

Cột `cosine` cho thấy learning rate giảm ít ở hai đầu: 3 bước đầu và 3 bước cuối mỗi bên chỉ thay đổi khoảng $0{,}007$.

### So với scheduler có sẵn

```python
from torch.optim.lr_scheduler import MultiStepLR, CosineAnnealingLR, LinearLR, SequentialLR

def chay_thu(tao_scheduler, so_buoc=30, lr0=0.3):
    opt = torch.optim.SGD([nn.Parameter(torch.zeros(1))], lr=lr0)
    sched = tao_scheduler(opt)
    lrs = []
    for _ in range(so_buoc):
        lrs.append(opt.param_groups[0]["lr"])
        opt.step()
        sched.step()
    return torch.tensor(lrs)

def warmup_cosine(opt):
    tang = LinearLR(opt, start_factor=0.1, total_iters=5)
    giam = CosineAnnealingLR(opt, T_max=25, eta_min=0.01)
    return SequentialLR(opt, schedulers=[tang, giam], milestones=[5])

co_san = {
    "multi factor": (lambda opt: MultiStepLR(opt, milestones=[5, 10, 20], gamma=0.5), multi_factor),
    "cosine": (lambda opt: CosineAnnealingLR(opt, T_max=30, eta_min=0.01), cosine),
    "warmup + cosine": (warmup_cosine, lambda t: cosine(t, warmup=5)),
}
for ten, (tao, tu_viet) in co_san.items():
    cua_ta = torch.tensor([tu_viet(t) for t in range(30)])
    print(f"{ten:<16} khớp PyTorch:", torch.allclose(chay_thu(tao), cua_ta, atol=1e-6))
```

Kết quả:

```text
multi factor     khớp PyTorch: True
cosine           khớp PyTorch: True
warmup + cosine  khớp PyTorch: True
```

- `opt.param_groups[0]["lr"]`: learning rate mà optimizer đang dùng.
- `lambda opt: ...`: hàm viết gọn trên một dòng, nhận optimizer và trả về scheduler.
- `gamma` là $\alpha$, `eta_min` là $\eta_T$, `T_max` là số bước của phần giảm.
- `start_factor=0.1, total_iters=5`: bắt đầu từ $0{,}1 \cdot \eta_0 = 0{,}03$, tăng lên đủ $\eta_0$ sau 5 bước.
- `milestones=[5]`: tới bước 5 thì chuyển từ `tang` sang `giam`.

### Tác dụng của việc giảm learning rate

Chạy SGD trên $L(w) = \frac12 w^2$, nhưng gradient bị cộng thêm nhiễu để giống với mini-batch. Mỗi cách chạy 2000 lần rồi lấy trung bình loss ở bước cuối:

```python
def loss_cuoi(lich, so_buoc=30):
    torch.manual_seed(0)
    w = torch.full((2000,), 5.0)
    for t in range(so_buoc):
        g = w + torch.randn(2000)
        w = w - lich(t) * g
    return (0.5 * w ** 2).mean().item()

print("cố định 0,3     :", round(loss_cuoi(lambda t: 0.3), 4))
print("cố định 0,01    :", round(loss_cuoi(lambda t: 0.01), 4))
print("factor          :", round(loss_cuoi(factor), 4))
print("multi factor    :", round(loss_cuoi(multi_factor), 4))
print("cosine          :", round(loss_cuoi(cosine), 4))
```

Kết quả:

```text
cố định 0,3     : 0.0874
cố định 0,01    : 6.8454
factor          : 0.0296
multi factor    : 0.0241
cosine          : 0.0236
```

- `torch.full((2000,), 5.0)`: 2000 giá trị $w$ cùng xuất phát từ $5$, mỗi giá trị là một lần chạy riêng.
- `g = w + torch.randn(2000)`: đạo hàm đúng của $\frac12 w^2$ là $w$, cộng thêm nhiễu Gaussian.

Giữ $0{,}3$ thì về gần nghiệm rất nhanh nhưng cứ dao động quanh đó. Giữ $0{,}01$ thì sau 30 bước vẫn còn ở xa. Các scheduler đi nhanh lúc đầu và bước nhỏ dần về sau nên loss cuối thấp hơn cả hai.

### Gradient norm clipping

```python
def clip_grad(params, c):
    grads = [p.grad for p in params]
    norm = torch.sqrt(sum((g ** 2).sum() for g in grads))
    if norm >= c:
        for g in grads:
            g *= c / norm
    return norm

a = nn.Parameter(torch.zeros(1))
b = nn.Parameter(torch.zeros(1))

a.grad, b.grad = torch.tensor([3.]), torch.tensor([4.])
print("chuẩn trước khi cắt:", clip_grad([a, b], c=1.0).item(), "| sau:", a.grad, b.grad)

a.grad, b.grad = torch.tensor([3.]), torch.tensor([4.])
nn.utils.clip_grad_norm_([a, b], max_norm=1.0)
print("clip_grad_norm_    :", a.grad, b.grad)
```

Kết quả:

```text
chuẩn trước khi cắt: 5.0 | sau: tensor([0.6000]) tensor([0.8000])
clip_grad_norm_    : tensor([0.6000]) tensor([0.8000])
```

- `nn.Parameter(...)`: tensor được đánh dấu là trọng số cần học. Bình thường `.backward()` sẽ điền `.grad`, ở đây ta gán tay để thử.
- `sum((g ** 2).sum() for g in grads)`: cộng bình phương qua **tất cả** tham số rồi mới lấy căn. Ở đây `a` và `b` là hai tham số riêng nhưng dùng chung một chuẩn bằng $5$.
- `g *= c / norm`: sửa thẳng vào tensor gradient.
- `nn.utils.clip_grad_norm_`: hàm có sẵn. Dấu `_` ở cuối nghĩa là sửa trực tiếp, và nó cũng trả về chuẩn **trước khi cắt**.

### Ghép vào vòng train

```python
torch.manual_seed(0)
X = torch.randn(512, 20)
y = (X[:, :3].sum(1) > 0).long()
model = nn.Sequential(nn.Linear(20, 64), nn.ReLU(), nn.Linear(64, 2))

total, warmup = 200, 20
opt = torch.optim.AdamW(model.parameters(), lr=3e-3)
sched = SequentialLR(opt, milestones=[warmup], schedulers=[
    LinearLR(opt, start_factor=0.05, total_iters=warmup),
    CosineAnnealingLR(opt, T_max=total - warmup),
])
```

- `X[:, :3].sum(1) > 0`: nhãn là 1 nếu tổng 3 đặc trưng đầu dương. `.long()` đổi `True`/`False` thành số nguyên.
- Warmup 20 bước trên tổng số 200, phần cosine là 180 bước còn lại.

```python
for step in range(total):
    idx = torch.randint(0, len(X), (64,))
    loss = nn.functional.cross_entropy(model(X[idx]), y[idx])
    opt.zero_grad()
    loss.backward()
    norm = nn.utils.clip_grad_norm_(model.parameters(), max_norm=0.5)
    lr = opt.param_groups[0]["lr"]
    opt.step()
    sched.step()
    if step in (0, 10, 20, 110, 199):
        print(f"bước {step:3d}: lr = {lr:.5f}, |g| = {norm:.2f}, loss = {loss.item():.3f}")
```

Kết quả:

```text
bước   0: lr = 0.00015, |g| = 0.77, loss = 0.809
bước  10: lr = 0.00158, |g| = 0.48, loss = 0.735
bước  20: lr = 0.00300, |g| = 0.44, loss = 0.595
bước 110: lr = 0.00150, |g| = 0.21, loss = 0.139
bước 199: lr = 0.00000, |g| = 0.26, loss = 0.121
```

- `torch.randint(0, len(X), (64,))`: chọn ngẫu nhiên 64 mẫu làm một mini-batch.
- Thứ tự bắt buộc: `backward` (có gradient), `clip_grad_norm_` (cắt), `opt.step()` (cập nhật trọng số), `sched.step()` (đổi learning rate cho bước sau).

## Dễ nhầm

- **Đơn vị của `T_max`** là số lần gọi `sched.step()`. Gọi sau mỗi batch thì $T$ là tổng số batch, gọi sau mỗi epoch thì là số epoch.
- **Cắt theo chuẩn khác cắt theo từng phần tử.** `clip_grad_value_` ép từng phần tử vào $[-c, c]$, với $(3, 4)$ và $c = 1$ sẽ ra $(1, 1)$, hướng bị thay đổi.
- Clipping chữa gradient bùng nổ (exploding), không giúp gì cho gradient biến mất (vanishing).
- Nếu bước nào gradient cũng bị cắt thì ngưỡng đang quá thấp, hoặc learning rate có vấn đề.
- Dùng mixed precision với `GradScaler` thì phải gọi `scaler.unscale_(opt)` trước khi cắt, nếu không là đang cắt gradient đã bị phóng to.

## Bài tiếp theo

Kiểm soát được bước đi rồi thì lo chuyện khác: loss trên tập train cứ giảm, còn tập val lại tăng. Weight decay, early stopping và dropout chống lại điều đó.

## Tham khảo

- A. Zhang và cộng sự, *Dive into Deep Learning*, [Learning Rate Scheduling](https://classic.d2l.ai/chapter_optimization/lr-scheduler.html).
- P. Goyal và cộng sự, *Accurate, Large Minibatch SGD: Training ImageNet in 1 Hour*, 2017 (warmup).
- R. Pascanu, T. Mikolov, Y. Bengio, [*On the difficulty of training recurrent neural networks*](https://arxiv.org/abs/1211.5063), 2013 (clipping).
- Tài liệu PyTorch: `torch.optim.lr_scheduler`, `torch.nn.utils.clip_grad_norm_`.
- Code vẽ hình: `figures/lr_figures.py`.
