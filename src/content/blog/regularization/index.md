---
title: 'Regularization: weight decay, early stopping và dropout'
date: '2026-12-28'
summary: 'Ba kỹ thuật giúp mô hình không học thuộc tập train: công thức, lý do hoạt động và code PyTorch ghép cả ba vào một vòng train.'
lessons:
- weight-decay
- dropout
tags:
- regularization
- overfitting
- dropout
- weight decay
- pytorch
lang: vi
---

> **Bài này trả lời:** mô hình thuộc lòng tập train mà đoán sai dữ liệu mới thì làm gì?
>
> **Nên đọc trước:** Các optimizer (phần AdamW), MLE (phần MAP).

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

## Code PyTorch

Phần đầu thử riêng dropout, phần sau ghép cả ba kỹ thuật vào một vòng train. Các đoạn nối tiếp nhau, chạy lần lượt từ trên xuống.

### Thư viện và kiểu dữ liệu

**PyTorch** (`torch`) là thư viện deep learning, kiểu dữ liệu chính là `Tensor` (mảng số nhiều chiều, tự tính được đạo hàm). Mỗi kỹ thuật trong bài nằm ở một chỗ khác nhau:

| Kỹ thuật | Viết ở đâu |
|---|---|
| Dropout | một lớp trong mô hình: `nn.Dropout(p)` |
| Weight decay | tham số của optimizer: `AdamW(..., weight_decay=...)` |
| Early stopping | PyTorch không có sẵn, tự viết trong vòng train |

### Dropout tự viết

```python
import torch
from torch import nn

def my_dropout(h, p, training):
    if not training or p == 0:
        return h
    mask = (torch.rand_like(h) >= p).float()
    return h * mask / (1 - p)

torch.manual_seed(0)
out = my_dropout(torch.ones(100_000), p=0.5, training=True)
print("các giá trị có thể có:", out.unique(), "| trung bình:", round(out.mean().item(), 2))
```

Kết quả:

```text
các giá trị có thể có: tensor([0., 2.]) | trung bình: 1.0
```

- `torch.rand_like(h)`: số ngẫu nhiên trải đều trong $[0, 1)$, cùng shape với `h`.
- `(... >= p).float()`: mặt nạ gồm 1 (giữ) và 0 (tắt). Mỗi phần tử có xác suất bị tắt là `p`.
- `/ (1 - p)`: phóng to phần còn lại để trung bình không đổi.
- `torch.ones(100_000)`: input toàn số 1 để dễ nhìn. `.unique()`: các giá trị khác nhau có trong tensor.

### `nn.Dropout` và hai chế độ train/eval

```python
drop = nn.Dropout(0.5)

drop.train()
print("train:", drop(torch.ones(8)))
drop.eval()
print("eval :", drop(torch.ones(8)))
```

Kết quả:

```text
train: tensor([2., 0., 2., 0., 0., 2., 0., 2.])
eval : tensor([1., 1., 1., 1., 1., 1., 1., 1.])
```

- `.train()` và `.eval()`: chuyển chế độ. Hai hàm này **không** huấn luyện hay đánh giá gì cả, chỉ bật/tắt những lớp cư xử khác nhau ở hai chế độ, như dropout.
- Gọi trên cả mô hình (`net.eval()`) thì mọi lớp con đều đổi theo.

### Tạo dữ liệu dễ overfit

Tập train nhỏ, 15% nhãn bị đảo:

```python
def make_data(n, seed):
    g = torch.Generator().manual_seed(seed)
    X = torch.randn(n, 20, generator=g)
    y = (X[:, 0] * X[:, 1] + X[:, 2] > 0).float()
    flip = torch.rand(n, generator=g) < 0.15
    return X, torch.where(flip, 1 - y, y)

Xtr, ytr = make_data(400, seed=1)
Xva, yva = make_data(2000, seed=2)
print("train:", Xtr.shape, "| val:", Xva.shape)
```

Kết quả:

```text
train: torch.Size([400, 20]) | val: torch.Size([2000, 20])
```

- `torch.Generator()`: một bộ sinh số ngẫu nhiên riêng, có seed riêng, để dữ liệu không phụ thuộc vào phần còn lại của chương trình.
- `torch.where(flip, 1 - y, y)`: chỗ nào `flip` là `True` thì lấy `1 - y` (nhãn bị đảo), còn lại giữ `y`.

### Mô hình và một epoch train

```python
loss_fn = nn.BCEWithLogitsLoss()

def make_net(p):
    return nn.Sequential(
        nn.Linear(20, 256), nn.ReLU(), nn.Dropout(p),
        nn.Linear(256, 256), nn.ReLU(), nn.Dropout(p),
        nn.Linear(256, 1),
    )

def train_one_epoch(net, opt):
    net.train()                                   # bật dropout
    for idx in torch.randperm(len(Xtr)).split(64):
        opt.zero_grad()
        loss_fn(net(Xtr[idx]).squeeze(1), ytr[idx]).backward()
        opt.step()
```

- `nn.BCEWithLogitsLoss()`: loss cho phân loại hai lớp, nhận logit.
- `nn.Sequential`: xếp các lớp nối tiếp. Dropout đặt sau hàm kích hoạt, không đặt ở lớp cuối.
- `torch.randperm(n)`: các số từ 0 tới `n - 1` theo thứ tự ngẫu nhiên. `.split(64)` chia thành từng nhóm 64, mỗi nhóm là chỉ số của một mini-batch.
- `.squeeze(1)`: bỏ chiều có kích thước 1, đổi `(64, 1)` thành `(64,)` cho khớp shape của nhãn.

### Đo loss trên tập val

```python
def evaluate(net):
    net.eval()                                    # tắt dropout
    with torch.no_grad():
        return loss_fn(net(Xva).squeeze(1), yva).item()
```

- `net.eval()` và `torch.no_grad()` là **hai việc khác nhau**: cái đầu đổi cách cư xử của dropout, cái sau bảo PyTorch đừng ghi lại phép tính để lấy đạo hàm. Khi đánh giá thì cần cả hai.

### Early stopping trên một dãy số giả

Trước khi ghép vào vòng train, xem ý tưởng trên 7 giá trị val loss bịa ra:

```python
val_losses = [0.9, 0.7, 0.6, 0.65, 0.7, 0.8, 0.9]
best, best_epoch, patience = float("inf"), 0, 3

for epoch, val in enumerate(val_losses, start=1):
    if val < best:                                # tốt hơn thì ghi lại
        best, best_epoch = val, epoch
    elif epoch - best_epoch >= patience:          # chờ đủ lâu mà không khá hơn thì dừng
        break
print("dừng ở epoch", epoch, "| tốt nhất là epoch", best_epoch, "với val loss", best)
```

Kết quả:

```text
dừng ở epoch 6 | tốt nhất là epoch 3 với val loss 0.6
```

- `float("inf")`: vô cực, để epoch đầu tiên chắc chắn được tính là "tốt hơn".
- `patience`: số epoch chịu chờ khi val loss không giảm.
- `enumerate(..., start=1)`: duyệt kèm số thứ tự, đếm từ 1.
- `break`: thoát khỏi vòng lặp.

### Ghép vào vòng train

Vẫn là khung đó, chỉ thêm phần lưu lại trọng số tốt nhất:

```python
import copy

def fit(p, weight_decay, patience, max_epochs=300):
    torch.manual_seed(0)
    net = make_net(p)
    opt = torch.optim.AdamW(net.parameters(), lr=1e-3, weight_decay=weight_decay)
    best, best_epoch, best_state = float("inf"), 0, None

    for epoch in range(1, max_epochs + 1):
        train_one_epoch(net, opt)
        val = evaluate(net)
        if val < best:
            best, best_epoch = val, epoch
            best_state = copy.deepcopy(net.state_dict())   # lưu trọng số
        elif patience and epoch - best_epoch >= patience:
            break

    net.load_state_dict(best_state)               # quay về epoch tốt nhất
    print(f"  dừng ở epoch {epoch}, val loss cuối = {val:.3f}")
    print(f"  tốt nhất là epoch {best_epoch}, val loss = {best:.3f}")
```

- `patience`: nếu truyền `None` thì `elif patience and ...` luôn sai, tức là không dừng sớm.
- `net.state_dict()`: `dict` chứa mọi trọng số của mô hình.
- `copy.deepcopy(...)`: sao chép ra một bản riêng (`copy` là thư viện có sẵn của Python). Thiếu nó thì `best_state` vẫn trỏ tới trọng số đang được train và sẽ bị đổi theo.
- `net.load_state_dict(...)`: nạp trọng số đã lưu trở lại mô hình.

### So ba cấu hình

```python
print("không có gì:")
fit(p=0.0, weight_decay=0.0, patience=None)
print("weight decay + dropout:")
fit(p=0.5, weight_decay=0.1, patience=None)
print("cả ba:")
fit(p=0.5, weight_decay=0.1, patience=20)
```

Kết quả:

```text
không có gì:
  dừng ở epoch 300, val loss cuối = 2.343
  tốt nhất là epoch 5, val loss = 0.608
weight decay + dropout:
  dừng ở epoch 300, val loss cuối = 1.365
  tốt nhất là epoch 9, val loss = 0.605
cả ba:
  dừng ở epoch 29, val loss cuối = 0.627
  tốt nhất là epoch 9, val loss = 0.605
```

So "val loss cuối" với "tốt nhất": nếu không lưu lại mô hình ở epoch tốt nhất, ta sẽ mang đi dùng một mô hình tệ hơn nhiều.

Cũng để ý con số "tốt nhất" gần như bằng nhau ở cả ba cấu hình. Trên tập dữ liệu này, weight decay và dropout chủ yếu làm overfitting đến **chậm hơn và nhẹ hơn**, còn thứ tạo khác biệt lớn nhất là early stopping. Đừng mặc định cứ thêm dropout là mô hình tốt lên, hãy đo.

## Dễ nhầm

- **Quên `model.eval()`** khi đánh giá: dropout vẫn tắt ngẫu nhiên, kết quả thấp hơn thực tế và mỗi lần chạy một khác.
- **Quên `model.train()`** sau khi đánh giá: từ epoch thứ hai dropout không còn hoạt động.
- `torch.no_grad()` chỉ tắt việc lưu đồ thị, **không** tắt dropout. Cần cả hai.
- Loss train có thể **cao hơn** loss val khi dùng dropout. Bình thường, vì loss train được đo lúc mạng đang bị tắt bớt neuron.
- Đã dùng tập val để chọn epoch thì số đo trên val hơi lạc quan. Con số báo cáo phải lấy từ tập test.

## Bài tiếp theo

Các loại normalization: giữ cho tín hiệu giữa các lớp luôn ở thang đo dễ học, dù trọng số liên tục thay đổi.

## Tham khảo

- N. Srivastava và cộng sự, *Dropout: A Simple Way to Prevent Neural Networks from Overfitting*, 2014.
- L. Prechelt, *Early Stopping, But When?*, 1998.
- Code vẽ hình: `figures/regularization_figures.py`.
