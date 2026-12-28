---
title: 'Normalization: BatchNorm, LayerNorm, InstanceNorm, GroupNorm và RMSNorm'
date: '2026-12-28'
summary: Tác dụng của normalization qua thí nghiệm trên ảnh chữ số viết tay, công thức chuẩn hóa và năm loại norm thường gặp.
lessons:
- batchnorm
- other-norms
tags:
- normalization
- batchnorm
- layernorm
- pytorch
lang: vi
---

> **Bài này trả lời:** normalization có tác dụng gì khi train mạng sâu, và các loại norm khác nhau thế nào?
>
> **Nên đọc trước:** Khởi tạo trọng số, kỳ vọng và phương sai trong Xác suất căn bản.

## Tác dụng của normalization

Trong mạng nhiều lớp, output của lớp trước là input của lớp sau. Nếu mỗi lớp làm tín hiệu nhỏ đi thì sau nhiều lớp tín hiệu còn rất nhỏ, gradient truyền về các lớp đầu cũng rất nhỏ và các lớp này gần như không được cập nhật. Lớp normalization đưa tín hiệu về cùng một thang đo sau mỗi lớp để tránh tình trạng này.

Để thấy tác dụng của nó, ta train một mạng 10 lớp ẩn (mỗi lớp 64 neuron, hàm ReLU) trên bộ ảnh chữ số viết tay gồm 1400 ảnh train và 397 ảnh kiểm tra. Mạng thứ nhất không dùng norm, mạng thứ hai thêm BatchNorm sau mỗi lớp Linear. Khi vừa khởi tạo, đo được:

| | Độ lệch chuẩn output lớp 1 | Độ lệch chuẩn output lớp 10 | Độ lớn gradient lớp 1 |
|---|---|---|---|
| Không có norm | $0{,}16$ | $0{,}05$ | $7{,}8 \cdot 10^{-5}$ |
| Có BatchNorm | $0{,}58$ | $0{,}60$ | $2{,}9$ |

Sau 20 epoch với SGD, độ chính xác trên tập kiểm tra (trung bình 3 lần chạy) như sau. Bảng có thêm trường hợp không dùng norm nhưng khởi tạo trọng số theo He:

| Learning rate | Không có norm | Không có norm, khởi tạo He | Có BatchNorm |
|---|---|---|---|
| $0{,}03$ | 8% | 95% | 97% |
| $0{,}1$ | 8% | 67% | 96% |
| $0{,}3$ | 9% | 47% | 98% |

![Hình 1: độ lệch chuẩn của output qua 10 lớp khi vừa khởi tạo (trái) và độ chính xác trên tập kiểm tra khi train với learning rate 0,1, mỗi cấu hình chạy 3 lần (phải).](figures/norm-effect.png)

Mạng không có norm chỉ đạt 8 đến 9%, ngang với đoán ngẫu nhiên giữa 10 chữ số. Khởi tạo He giữ được độ lớn tín hiệu lúc đầu nên mạng học được với learning rate $0{,}03$, nhưng khi tăng learning rate thì trọng số thay đổi nhanh và quá trình train mất ổn định. Mạng có BatchNorm được chuẩn hóa lại ở mỗi bước nên cho kết quả tốt với cả ba learning rate.

Như vậy normalization giúp train được mạng sâu, cho phép dùng learning rate lớn hơn và giảm sự phụ thuộc vào cách khởi tạo. Mạng nông thì ít cần hơn: cũng trên dữ liệu này, mạng 3 lớp ẩn không có norm đạt khoảng 95% với learning rate $0{,}3$.

## Công thức chuẩn hóa

Cho $x_1, \dots, x_n$ là một nhóm giá trị đi vào lớp norm (output của lớp Linear hoặc Conv phía trước). Tính trung bình và phương sai của nhóm:

$$
\mu = \frac{1}{n}\sum_{i=1}^{n} x_i, \qquad \sigma^2 = \frac{1}{n}\sum_{i=1}^{n}(x_i - \mu)^2.
$$

Giá trị sau khi chuẩn hóa, ký hiệu $\hat{x}_i$, là

$$
\hat{x}_i = \frac{x_i - \mu}{\sqrt{\sigma^2 + \epsilon}},
$$

trong đó $\epsilon$ là một số rất nhỏ (thường $10^{-5}$) để tránh chia cho $0$. Các $\hat{x}_i$ có trung bình bằng $0$ và phương sai xấp xỉ $1$.

Output của lớp norm, ký hiệu $y_i$, là

$$
y_i = \gamma\,\hat{x}_i + \beta,
$$

với $\gamma$ và $\beta$ là hai tham số được học bằng gradient, khởi tạo $\gamma = 1$ và $\beta = 0$. Nhờ hai tham số này, mạng có thể đổi thang đo khi trung bình $0$ và phương sai $1$ không phải là lựa chọn tốt nhất.

**Ví dụ.** Một neuron cho ra 8 giá trị ứng với 8 ảnh trong batch: $2, 4, 4, 4, 5, 5, 7, 9$. Ta có

$$
\mu = \frac{2 + 4 + 4 + 4 + 5 + 5 + 7 + 9}{8} = 5, \qquad \sigma^2 = \frac{9 + 1 + 1 + 1 + 0 + 0 + 4 + 16}{8} = 4, \qquad \sigma = 2.
$$

Bỏ qua $\epsilon$:

| $x_i$ | $2$ | $4$ | $4$ | $4$ | $5$ | $5$ | $7$ | $9$ |
|---|---|---|---|---|---|---|---|---|
| $x_i - \mu$ | $-3$ | $-1$ | $-1$ | $-1$ | $0$ | $0$ | $2$ | $4$ |
| $\hat{x}_i = (x_i - \mu)/\sigma$ | $-1{,}5$ | $-0{,}5$ | $-0{,}5$ | $-0{,}5$ | $0$ | $0$ | $1$ | $2$ |

Nếu nhân tất cả $x_i$ với $100$ thì $\mu$ và $\sigma$ cũng tăng $100$ lần, $\hat{x}_i$ không đổi. Nếu $\gamma = \sigma = 2$ và $\beta = \mu = 5$ thì $y_i = x_i$, tức là lớp norm trả lại đúng giá trị ban đầu.

## Các loại normalization

BatchNorm, LayerNorm, InstanceNorm và GroupNorm dùng chung công thức trên, khác nhau ở cách chọn nhóm $x_1, \dots, x_n$. Với feature map có shape $(N, C, H, W)$:

| Loại | Các chiều được gom | Số cặp $(\mu, \sigma)$ | Phụ thuộc batch |
|---|---|---|---|
| BatchNorm | $N, H, W$ | $C$ | có |
| LayerNorm | $C, H, W$ | $N$ | không |
| InstanceNorm | $H, W$ | $N \cdot C$ | không |
| GroupNorm | $H, W$ và $C/G$ kênh trong một nhóm | $N \cdot G$ | không |

![Hình 2: mỗi khối là một tensor (N, C, H×W). Phần tô màu là các giá trị dùng để tính một cặp trung bình và phương sai.](figures/norm-axes.png)

### BatchNorm

BatchNorm tính $\mu, \sigma$ cho từng kênh trên cả batch, nên output của một ảnh phụ thuộc vào các ảnh khác trong batch. Khi dự đoán ta cần tránh điều này, và có khi chỉ có một ảnh. Vì vậy trong lúc train, BatchNorm lưu lại trung bình trượt của $\mu$ qua các batch:

$$
\mu_{\text{run}} \leftarrow (1 - m)\,\mu_{\text{run}} + m\,\mu_{\text{batch}},
$$

với $\mu_{\text{batch}}$ là trung bình của batch hiện tại, $\mu_{\text{run}}$ là giá trị đang lưu (ban đầu bằng $0$) và $m$ là trọng số của batch hiện tại. PyTorch gọi $m$ là `momentum`, mặc định $m = 0{,}1$. Phương sai được lưu tương tự. Khi dự đoán, BatchNorm dùng $\mu_{\text{run}}$ và $\sigma^2_{\text{run}}$.

**Ví dụ.** Ba batch liên tiếp có trung bình $5$, $6$, $4$ và $m = 0{,}1$. Giá trị $\mu_{\text{run}}$ sau mỗi batch là

$$
0{,}9 \cdot 0 + 0{,}1 \cdot 5 = 0{,}5, \qquad 0{,}9 \cdot 0{,}5 + 0{,}1 \cdot 6 = 1{,}05, \qquad 0{,}9 \cdot 1{,}05 + 0{,}1 \cdot 4 = 1{,}345.
$$

Qua nhiều batch, $\mu_{\text{run}}$ tiến gần tới trung bình trên tập train.

BatchNorm thường dùng trong CNN theo thứ tự Conv → BatchNorm → ReLU. Lớp Conv đặt `bias=False` vì đã có $\beta$. Khi batch nhỏ (dưới khoảng 8 ảnh), $\mu$ và $\sigma$ ước lượng không chính xác nên kết quả giảm.

### LayerNorm

LayerNorm tính $\mu, \sigma$ trên từng mẫu nên không phụ thuộc batch, train và dự đoán tính giống nhau. Trong Transformer, input có shape $(N, T, D)$ với $T$ là số token và $D$ là số chiều, `nn.LayerNorm(D)` chuẩn hóa từng token trên $D$ chiều.

### InstanceNorm

InstanceNorm tính $\mu, \sigma$ trên từng kênh của từng ảnh, nhờ đó loại bỏ khác biệt về độ sáng và độ tương phản giữa các ảnh. Loại này được dùng trong style transfer và segmentation ảnh y tế (ví dụ nnU-Net), khi cường độ ảnh thay đổi theo máy chụp.

### GroupNorm

GroupNorm chia $C$ kênh thành $G$ nhóm (thường $G = 32$) rồi tính $\mu, \sigma$ trong từng nhóm của từng ảnh. Với $G = 1$ thì cách gom giống LayerNorm, với $G = C$ thì giống InstanceNorm. Do không phụ thuộc batch, GroupNorm hay được dùng cho detection và segmentation, khi ảnh lớn và mỗi batch chỉ có vài ảnh.

### RMSNorm

RMSNorm gom giá trị giống LayerNorm nhưng không trừ trung bình và không có $\beta$:

$$
\mathrm{RMSNorm}(\mathbf{x}) = \boldsymbol\gamma \odot \frac{\mathbf{x}}{\sqrt{\frac{1}{D}\sum_{i=1}^{D}x_i^2 + \epsilon}}.
$$

Cách này ít phép tính hơn mà kết quả tương đương trong thực nghiệm, nên được dùng trong nhiều mô hình ngôn ngữ lớn như LLaMA.

**Ví dụ.** Cho $\mathbf{x} = (1, 7)$, bỏ qua $\epsilon, \gamma, \beta$.

- LayerNorm: $\mu = \frac{1 + 7}{2} = 4$, $\sigma = \sqrt{\frac{(1 - 4)^2 + (7 - 4)^2}{2}} = 3$, kết quả $\left(\frac{1 - 4}{3},\ \frac{7 - 4}{3}\right) = (-1,\ 1)$.
- RMSNorm: $\sqrt{\frac{1^2 + 7^2}{2}} = 5$, kết quả $\left(\frac15,\ \frac75\right) = (0{,}2;\ 1{,}4)$.

### Lựa chọn loại norm

| Trường hợp | Loại thường dùng |
|---|---|
| CNN, batch từ 16 trở lên | BatchNorm |
| CNN, batch nhỏ | GroupNorm |
| Ảnh có cường độ khác nhau nhiều, style transfer | InstanceNorm |
| Transformer | LayerNorm |
| Mô hình ngôn ngữ lớn | RMSNorm |

## Code PyTorch

Phần đầu là thí nghiệm ở trên, phần sau cài đặt từng loại norm rồi so với PyTorch. Các đoạn nối tiếp nhau, chạy lần lượt từ trên xuống.

### Thư viện và kiểu dữ liệu

**PyTorch** (`torch`) là thư viện deep learning, kiểu dữ liệu chính là `Tensor` (mảng số nhiều chiều). Các lớp normalization có sẵn trong `torch.nn`:

| Lớp | Tham số khi tạo |
|---|---|
| `nn.BatchNorm2d(C)` | số kênh |
| `nn.LayerNorm([C, H, W])` | shape của phần được gom |
| `nn.InstanceNorm2d(C)` | số kênh |
| `nn.GroupNorm(G, C)` | số nhóm, số kênh |
| `nn.RMSNorm(D)` | số chiều cuối |

`load_digits` của thư viện **scikit-learn** (`sklearn`) là bộ 1797 ảnh chữ số viết tay cỡ $8 \times 8$, có sẵn khi cài thư viện nên không cần tải thêm.

### Dữ liệu chữ số viết tay

```python
import torch
from torch import nn
from sklearn.datasets import load_digits

digits = load_digits()
X = torch.tensor(digits.data, dtype=torch.float32) / 16
Y = torch.tensor(digits.target)

torch.manual_seed(0)
perm = torch.randperm(len(X))
X, Y = X[perm], Y[perm]
Xtr, Ytr, Xte, Yte = X[:1400], Y[:1400], X[1400:], Y[1400:]
print("train:", tuple(Xtr.shape), "| kiểm tra:", tuple(Xte.shape))
```

Kết quả:

```text
train: (1400, 64) | kiểm tra: (397, 64)
```

- `digits.data`: mỗi ảnh đã duỗi thành 64 số từ 0 tới 16. Chia 16 để đưa về $[0, 1]$.
- `torch.randperm(len(X))`: thứ tự ngẫu nhiên, để xáo trộn ảnh trước khi chia train và kiểm tra.

### Mô hình

```python
def make_net(norm, he=False, depth=10, width=64):
    layers, vao = [], 64
    for _ in range(depth):
        layers.append(nn.Linear(vao, width))
        if norm:
            layers.append(nn.BatchNorm1d(width))
        layers.append(nn.ReLU())
        vao = width
    net = nn.Sequential(*layers, nn.Linear(width, 10))
    if he:
        for m in net:
            if isinstance(m, nn.Linear):
                nn.init.kaiming_normal_(m.weight, nonlinearity="relu")
                nn.init.zeros_(m.bias)
    return net
```

- `nn.BatchNorm1d(width)`: BatchNorm cho dữ liệu shape `(N, width)`, đặt giữa Linear và ReLU.
- `nn.Sequential(*layers, ...)`: dấu `*` trải list ra thành từng tham số.
- `kaiming_normal_`: khởi tạo He. `isinstance(m, nn.Linear)`: chỉ áp dụng cho các lớp Linear.

### Độ lớn tín hiệu và gradient khi khởi tạo

```python
for ten, norm in [("không norm", False), ("BatchNorm", True)]:
    torch.manual_seed(0)
    net = make_net(norm)
    h, stds = Xtr[:128], []
    for layer in net:
        h = layer(h)
        if isinstance(layer, nn.ReLU):
            stds.append(h.std().item())
    nn.functional.cross_entropy(h, Ytr[:128]).backward()
    print(f"{ten:<11} lớp 1: {stds[0]:.3f} | lớp 10: {stds[-1]:.3f} | gradient lớp 1: {net[0].weight.grad.norm():.1e}")
```

Kết quả:

```text
không norm  lớp 1: 0.161 | lớp 10: 0.049 | gradient lớp 1: 7.8e-05
BatchNorm   lớp 1: 0.576 | lớp 10: 0.598 | gradient lớp 1: 2.9e+00
```

- `for layer in net`: cho dữ liệu đi qua từng lớp một, ghi lại độ lệch chuẩn sau mỗi ReLU.
- `net[0].weight.grad.norm()`: độ dài gradient của lớp Linear đầu tiên. `1e-05` nghĩa là $10^{-5}$.

### Huấn luyện

```python
def train(lr, seed, epochs=20, **kw):
    torch.manual_seed(seed)
    net = make_net(**kw)
    opt = torch.optim.SGD(net.parameters(), lr=lr)
    for _ in range(epochs):
        net.train()
        for idx in torch.randperm(len(Xtr)).split(64):
            opt.zero_grad()
            nn.functional.cross_entropy(net(Xtr[idx]), Ytr[idx]).backward()
            opt.step()
    net.eval()
    with torch.no_grad():
        return (net(Xte).argmax(1) == Yte).float().mean().item()

for lr in [0.03, 0.1, 0.3]:
    print(f"lr = {lr}")
    for ten, kw in [("không norm", dict(norm=False)), ("He", dict(norm=False, he=True)), ("BatchNorm", dict(norm=True))]:
        acc = [train(lr, seed, **kw) for seed in range(3)]
        print(f"  {ten:<11} {sum(acc) / 3:.1%}  từng lần: {[round(a, 2) for a in acc]}")
```

Kết quả:

```text
lr = 0.03
  không norm  7.8%  từng lần: [0.08, 0.08, 0.08]
  He          95.3%  từng lần: [0.95, 0.96, 0.95]
  BatchNorm   97.1%  từng lần: [0.96, 0.98, 0.97]
lr = 0.1
  không norm  7.8%  từng lần: [0.08, 0.08, 0.08]
  He          67.4%  từng lần: [0.96, 0.09, 0.97]
  BatchNorm   96.2%  từng lần: [0.96, 0.97, 0.95]
lr = 0.3
  không norm  8.6%  từng lần: [0.08, 0.09, 0.1]
  He          47.4%  từng lần: [0.51, 0.43, 0.49]
  BatchNorm   98.0%  từng lần: [0.98, 0.98, 0.98]
```

- `**kw`: chuyển tiếp các tham số `norm`, `he` sang `make_net`.
- `net.train()`, `net.eval()`: BatchNorm dùng thống kê của batch khi train, dùng trung bình trượt khi kiểm tra.
- `net(Xte).argmax(1) == Yte`: so chữ số có điểm cao nhất với nhãn. `.float().mean()` là tỉ lệ đúng.
- `:.1%`: in dưới dạng phần trăm, một chữ số thập phân.

### Dữ liệu để thử các loại norm

```python
torch.manual_seed(0)
N, C, H, W = 4, 6, 5, 5
x = torch.randn(N, C, H, W) * 3 + 2
print("shape:", tuple(x.shape), "| trung bình:", round(x.mean().item(), 2), "| std:", round(x.std().item(), 2))
```

Kết quả:

```text
shape: (4, 6, 5, 5) | trung bình: 2.19 | std: 3.05
```

- `x` là tensor 4 chiều: 4 ảnh, 6 kênh, mỗi kênh $5 \times 5$. Chiều 0 là batch, chiều 1 là kênh, chiều 2 và 3 là cao và rộng.
- `torch.manual_seed(0)`: cố định số ngẫu nhiên.
- `torch.randn(...) * 3 + 2`: số Gaussian có trung bình 2, độ lệch chuẩn 3, tức là chưa chuẩn hóa.

### Hàm chuẩn hóa

```python
def normalize(x, dims, eps=1e-5):
    mean = x.mean(dims, keepdim=True)
    var = x.var(dims, keepdim=True, unbiased=False)
    return (x - mean) / (var + eps).sqrt()

def giong(a, b):
    return torch.allclose(a, b, atol=1e-5)
```

- `x.mean(dims)`: lấy trung bình trên các chiều trong `dims`. Các chiều không có trong `dims` được tính riêng.
- `keepdim=True`: giữ các chiều đã gom ở kích thước 1, để `x - mean` tự khớp shape (broadcasting).
- `unbiased=False`: phương sai chia cho $n$, không phải $n - 1$, giống cách các lớp normalization tính.
- `torch.allclose(a, b, atol=1e-5)`: `True` nếu mọi phần tử gần bằng nhau.

### BatchNorm, LayerNorm, InstanceNorm và GroupNorm

```python
print("BatchNorm   :", giong(normalize(x, (0, 2, 3)), nn.BatchNorm2d(C)(x)))
print("LayerNorm   :", giong(normalize(x, (1, 2, 3)), nn.LayerNorm([C, H, W])(x)))
print("InstanceNorm:", giong(normalize(x, (2, 3)), nn.InstanceNorm2d(C)(x)))
```

Kết quả:

```text
BatchNorm   : True
LayerNorm   : True
InstanceNorm: True
```

- `(0, 2, 3)`: gom batch, cao, rộng, nên mỗi kênh có một trung bình riêng.
- `(1, 2, 3)`: gom kênh, cao, rộng, nên mỗi ảnh có một trung bình riêng.
- `(2, 3)`: chỉ gom cao và rộng, nên mỗi kênh của mỗi ảnh có một trung bình riêng.
- `nn.BatchNorm2d(C)(x)`: ngoặc đầu tạo lớp, ngoặc sau gọi lớp đó trên `x`.

GroupNorm cần thêm một bước chia kênh thành nhóm:

```python
G = 3
x_nhom = x.view(N, G, C // G, H, W)
ket_qua = normalize(x_nhom, (2, 3, 4)).view(N, C, H, W)
print("shape sau khi chia nhóm:", tuple(x_nhom.shape))
print("GroupNorm   :", giong(ket_qua, nn.GroupNorm(G, C)(x)))
```

Kết quả:

```text
shape sau khi chia nhóm: (4, 3, 2, 5, 5)
GroupNorm   : True
```

- `.view(...)`: đổi shape mà không đổi dữ liệu, tổng số phần tử phải giữ nguyên. Ở đây 6 kênh thành 3 nhóm, mỗi nhóm 2 kênh.
- `C // G`: chia lấy phần nguyên.

### RMSNorm trong PyTorch

```python
t = torch.tensor([[1., 7.]])
rms = t / (t.pow(2).mean(-1, keepdim=True) + 1e-8).sqrt()

print("LayerNorm:", nn.LayerNorm(2)(t).detach())
print("RMSNorm  :", rms)
print("khớp nn.RMSNorm:", giong(rms, nn.RMSNorm(2)(t)))
```

Kết quả:

```text
LayerNorm: tensor([[-1.0000,  1.0000]])
RMSNorm  : tensor([[0.2000, 1.4000]])
khớp nn.RMSNorm: True
```

- `t.pow(2)`: bình phương từng phần tử.
- `-1`: chiều cuối cùng, không cần biết tensor có mấy chiều.
- `.detach()`: bỏ phần theo dõi đạo hàm, để in cho gọn.

Kết quả khớp với ví dụ tính tay ở trên.

### BatchNorm khi train và khi dự đoán

```python
bn = nn.BatchNorm2d(C)

bn.train()
a = bn(x)[0]                       # ảnh 0, đi cùng 3 ảnh khác
b = bn(x[:2])[0]                   # vẫn ảnh 0, đi cùng 1 ảnh khác
print("train: cùng một ảnh cho cùng kết quả?", giong(a, b))

bn.eval()
print("eval : cùng một ảnh cho cùng kết quả?", giong(bn(x)[0], bn(x[:2])[0]))
```

Kết quả:

```text
train: cùng một ảnh cho cùng kết quả? False
eval : cùng một ảnh cho cùng kết quả? True
```

- `.train()`: dùng trung bình và phương sai của **batch đang có**, đồng thời cập nhật trung bình trượt.
- `.eval()`: dùng trung bình trượt đã lưu, nên kết quả của một ảnh không còn phụ thuộc vào các ảnh đi cùng.
- `x[:2]`: hai ảnh đầu tiên trong batch.

### Tham số và buffer của BatchNorm

```python
print("tham số được học:", [ten for ten, _ in bn.named_parameters()])
print("buffer          :", [ten for ten, _ in bn.named_buffers()])
```

Kết quả:

```text
tham số được học: ['weight', 'bias']
buffer          : ['running_mean', 'running_var', 'num_batches_tracked']
```

- `named_parameters()`: các trọng số được học bằng gradient. `weight` là $\gamma$, `bias` là $\beta$.
- `named_buffers()`: các giá trị được lưu cùng mô hình nhưng **không** học bằng gradient, ở đây là trung bình trượt, phương sai trượt và số batch đã đi qua.

## Dễ nhầm

- Khi đánh giá phải gọi `model.eval()`, nếu không BatchNorm vẫn dùng thống kê của batch và kết quả thay đổi theo batch.
- `running_mean` và `running_var` là buffer, không phải tham số. Khi fine-tune mà chỉ đóng băng tham số thì hai giá trị này vẫn được cập nhật, muốn giữ nguyên thì gọi thêm `.eval()` cho các lớp BatchNorm.
- `nn.LayerNorm(D)` với input $(N, T, D)$ chỉ gom chiều cuối, khác với trường hợp ảnh ở Hình 2.
- `nn.InstanceNorm2d` mặc định `affine=False`, tức là không có $\gamma$ và $\beta$.

## Bài tiếp theo

Gradient accumulation và gradient checkpointing: cách train với batch lớn khi bộ nhớ GPU không đủ.

## Tham khảo

- S. Ioffe, C. Szegedy, *Batch Normalization*, 2015.
- J. L. Ba, J. R. Kiros, G. Hinton, *Layer Normalization*, 2016.
- D. Ulyanov và cộng sự, *Instance Normalization*, 2016.
- Y. Wu, K. He, *Group Normalization*, 2018.
- B. Zhang, R. Sennrich, *Root Mean Square Layer Normalization*, 2019.
- Dữ liệu: *Optical Recognition of Handwritten Digits*, qua `sklearn.datasets.load_digits`.
- Code vẽ hình: `figures/norm_figures.py`.
