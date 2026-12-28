---
title: Gradient accumulation và gradient checkpointing
date: '2026-12-28'
summary: 'Hai cách giảm bộ nhớ GPU khi train: chia batch thành nhiều phần nhỏ, và tính lại activation thay vì lưu hết.'
lessons:
- grad-accumulation
tags:
- bộ nhớ GPU
- gradient accumulation
- checkpointing
- pytorch
lang: vi
---

> **Bài này trả lời:** khi GPU không đủ bộ nhớ cho batch size mong muốn thì có những cách nào để train?
>
> **Nên đọc trước:** Gradient descent và mini-batch SGD, Backpropagation, Normalization.

## Bộ nhớ GPU khi train

Ở bài Backpropagation ta đã thấy chiều về cần dùng lại các giá trị trung gian của chiều đi. Các giá trị này, gọi là **activation**, phải nằm trong bộ nhớ từ lúc forward cho tới khi backward xong. Với mô hình có $P$ tham số, GPU cần lưu:

| Thành phần | Số giá trị cần lưu | Phụ thuộc batch size |
|---|---|---|
| Trọng số | $P$ | không |
| Gradient | $P$ | không |
| Trạng thái của Adam ($\mathbf{m}$ và $\mathbf{s}$) | $2P$ | không |
| Activation | tổng output của các lớp | tỉ lệ thuận |

Xét một mạng có 16 lớp tích chập, mỗi lớp cho ra 64 kênh, kernel $3 \times 3$, ảnh đầu vào cỡ $512 \times 512$ và kích thước này giữ nguyên qua các lớp. Mỗi số `float32` chiếm 4 byte, nên activation của một lớp với một ảnh là

$$
512 \cdot 512 \cdot 64 \cdot 4 \text{ byte} = 64 \text{ MB}.
$$

Cả 16 lớp cần $16 \cdot 64 \text{ MB} = 1$ GB cho mỗi ảnh. Trong khi đó mỗi lớp chỉ có khoảng $3 \cdot 3 \cdot 64 \cdot 64 \approx 37\,000$ trọng số, cả mạng chưa tới 3 MB. Gần như toàn bộ bộ nhớ là activation.

Muốn train với batch 32 thì cần 32 GB, còn GPU trong ví dụ này chỉ có 16 GB. Phần còn lại của bài tìm cách train mạng này trên GPU đó.

## Gradient accumulation

Cách đơn giản nhất là giảm batch size xuống 8, khi đó activation chỉ còn 8 GB. Tuy nhiên, theo bài Gradient descent và mini-batch SGD, độ lệch chuẩn của gradient tỉ lệ với $1/\sqrt{B}$, nên batch 8 cho gradient nhiễu gấp đôi so với batch 32. Ta muốn giữ gradient của batch 32 mà mỗi lần chỉ đưa 8 ảnh vào GPU.

Gradient của batch $\mathcal{B}$ gồm $B$ mẫu là trung bình gradient của từng mẫu. Chia $\mathcal{B}$ thành $K$ phần bằng nhau $\mathcal{B}_1, \dots, \mathcal{B}_K$, mỗi phần có $B/K$ mẫu và gọi là một **micro-batch**:

$$
\mathbf{g} = \frac{1}{B}\sum_{i \in \mathcal{B}} \nabla \ell_i = \frac{1}{B}\sum_{k=1}^{K}\sum_{i \in \mathcal{B}_k} \nabla \ell_i = \frac{1}{K}\sum_{k=1}^{K}\underbrace{\left(\frac{K}{B}\sum_{i \in \mathcal{B}_k}\nabla \ell_i\right)}_{\mathbf{g}_k}.
$$

$\mathbf{g}_k$ là gradient tính trên riêng micro-batch thứ $k$. Như vậy gradient của batch lớn bằng trung bình gradient của các micro-batch, và các $\mathbf{g}_k$ có thể tính lần lượt. **Gradient accumulation** làm đúng như vậy:

1. Forward và backward micro-batch thứ $k$ với loss đã chia cho $K$. PyTorch cộng $\mathbf{g}_k / K$ vào `.grad`, sau đó activation của micro-batch này được giải phóng.
2. Lặp lại cho đủ $K$ micro-batch. Lúc này `.grad` bằng $\mathbf{g}$.
3. Cập nhật trọng số một lần, rồi xóa `.grad`.

Với mạng ở trên, chọn micro-batch 8 ảnh và $K = 4$ thì cần 8 GB activation và thu được đúng gradient của batch 32. Số phép tính không thay đổi, nên cách này tiết kiệm bộ nhớ chứ không làm quá trình train nhanh hơn.

### Trường hợp có BatchNorm

Đẳng thức trên đúng khi loss của mỗi mẫu chỉ phụ thuộc vào mẫu đó. BatchNorm không thỏa điều kiện này, vì $\mu$ và $\sigma$ được tính trên các ảnh đi cùng nhau trong một lần forward, tức là trên 8 ảnh của micro-batch chứ không phải 32 ảnh. Gradient thu được vì vậy khác với gradient của batch 32. Khi micro-batch nhỏ, nên thay BatchNorm bằng GroupNorm hoặc LayerNorm, hai loại này tính $\mu$ và $\sigma$ trên từng ảnh nên đẳng thức vẫn đúng.

## Gradient checkpointing

Gradient accumulation giảm bộ nhớ bằng cách giảm số ảnh trong mỗi lần forward, nên mức thấp nhất là một ảnh. Giả sử ảnh đầu vào bây giờ là $2048 \times 2048$. Số điểm ảnh tăng 16 lần, activation của một ảnh tăng từ 1 GB lên 16 GB. Micro-batch chỉ có một ảnh cũng không vừa GPU 16 GB, vì còn phải chứa trọng số và các thành phần khác. Lúc này cần giảm lượng activation của chính một ảnh.

Activation của lớp nào cũng có thể tính lại được nếu biết activation của một lớp phía trước nó. **Gradient checkpointing** dựa vào điều này: chia mạng thành $s$ đoạn, trong chiều đi chỉ lưu input của mỗi đoạn (gọi là checkpoint) và bỏ các activation bên trong. Khi backward tới đoạn nào thì chạy lại forward của đoạn đó từ checkpoint để có đủ activation, tính gradient, rồi bỏ chúng đi và chuyển sang đoạn trước.

![Hình 1: mạng 9 lớp chia thành 3 đoạn. Ô đậm là activation được lưu sau chiều đi, ô nét đứt là activation được tính lại khi backward. Trong PyTorch, đoạn cuối được lưu đầy đủ vì nó được backward ngay sau chiều đi.](figures/checkpointing.png)

### Chọn số đoạn

Với mạng $n$ lớp chia thành $s$ đoạn đều nhau, tại mỗi thời điểm cần lưu $s$ checkpoint và activation của một đoạn gồm $n/s$ lớp. Số activation cần lưu là

$$
M(s) \approx s + \frac{n}{s}.
$$

Cho đạo hàm bằng $0$:

$$
M'(s) = 1 - \frac{n}{s^2} = 0 \iff s = \sqrt{n}, \qquad M(\sqrt{n}) = 2\sqrt{n}.
$$

Số activation giảm từ $n$ xuống khoảng $2\sqrt{n}$. Với mạng 16 lớp ở trên, chọn $s = 4$ thì cần lưu khoảng $4 + 4 = 8$ activation thay vì 16. Một ảnh $2048 \times 2048$ cần khoảng 8 GB và vừa với GPU 16 GB.

### Chi phí tính toán

Mỗi lớp phải forward thêm một lần. Gọi $F$ là thời gian forward, backward thường mất khoảng $2F$. Một bước train bình thường mất $F + 2F = 3F$, còn khi dùng checkpointing mất khoảng $4F$, tức là chậm hơn khoảng một phần ba. Các activation tính lại giống với lần đầu nên gradient không thay đổi.

## Kết hợp hai kỹ thuật

| | Gradient accumulation | Gradient checkpointing |
|---|---|---|
| Cách giảm bộ nhớ | ít ảnh hơn trong mỗi lần forward | lưu ít activation hơn cho mỗi ảnh |
| Thời gian xử lý mỗi ảnh | gần như không đổi | tăng khoảng 1/3 |
| Gradient so với batch lớn | bằng nhau nếu không có BatchNorm | không đổi |
| Giới hạn | micro-batch ít nhất một ảnh | số activation khoảng $2\sqrt{n}$ |

Hai kỹ thuật tác động lên hai yếu tố khác nhau nên dùng chung được. Với ảnh $2048 \times 2048$, checkpointing giúp một ảnh vừa bộ nhớ, sau đó gradient accumulation với $K = 32$ cho gradient tương đương batch 32.

Khi thiếu bộ nhớ, thường thử mixed precision trước. Kỹ thuật này lưu phần lớn activation bằng số 16 bit nên giảm được gần một nửa bộ nhớ activation và thường chạy nhanh hơn. Nếu vẫn thiếu thì dùng gradient accumulation, và dùng checkpointing khi một ảnh cũng không vừa.

## Code PyTorch

Phần đầu kiểm tra gradient accumulation, phần sau đo bộ nhớ khi dùng gradient checkpointing. Các đoạn nối tiếp nhau, chạy lần lượt từ trên xuống.

### Thư viện và kiểu dữ liệu

**PyTorch** (`torch`) là thư viện deep learning, kiểu dữ liệu chính là `Tensor` (mảng số nhiều chiều, tự tính được đạo hàm). Đạo hàm sau khi `.backward()` được lưu trong `.grad` của từng trọng số.

```python
import torch
from torch import nn

torch.manual_seed(0)
X = torch.randn(32, 20)
y = torch.randint(0, 3, (32,))
loss_fn = nn.CrossEntropyLoss()
print("chia batch 32 thành:", [len(xb) for xb in X.split(4)])
```

Kết quả:

```text
chia batch 32 thành: [4, 4, 4, 4, 4, 4, 4, 4]
```

- `torch.manual_seed(0)`: cố định số ngẫu nhiên.
- `torch.randn(32, 20)`: 32 mẫu, 20 đặc trưng. `torch.randint(0, 3, (32,))`: 32 nhãn, mỗi nhãn là 0, 1 hoặc 2.
- `nn.CrossEntropyLoss()`: loss phân loại, mặc định lấy trung bình trên batch.
- `X.split(4)`: cắt tensor thành các phần 4 dòng. Mỗi phần là một micro-batch, ở đây $K = 8$.

### Cộng dồn gradient trong PyTorch

```python
w = torch.tensor(1., requires_grad=True)
(2 * w).backward()
print("sau lần 1:", w.grad.item())
(3 * w).backward()
print("sau lần 2:", w.grad.item())
```

Kết quả:

```text
sau lần 1: 2.0
sau lần 2: 5.0
```

- `requires_grad=True`: báo cho PyTorch biết cần đạo hàm theo `w`.
- Đạo hàm của $2w$ là 2, của $3w$ là 3. Lần thứ hai ra $5 = 2 + 3$ vì `.backward()` cộng thêm vào `.grad`, không ghi đè.

Vì vậy trong vòng train thông thường phải gọi `zero_grad()` trước mỗi batch. Với gradient accumulation, ta chỉ gọi sau khi đã đủ $K$ micro-batch.

### So sánh gradient của micro-batch và batch lớn

```python
import copy

def grads(model, micro):
    model = copy.deepcopy(model)
    K = len(X) // micro
    for xb, yb in zip(X.split(micro), y.split(micro)):
        loss = loss_fn(model(xb), yb) / K
        loss.backward()                              # không gọi zero_grad ở giữa
    return torch.cat([p.grad.flatten() for p in model.parameters()])
```

- `copy.deepcopy(model)`: sao chép mô hình ra bản riêng, để mỗi lần thử bắt đầu với gradient sạch.
- `/ K`: mỗi micro-batch đã lấy trung bình trên phần của nó, nên cộng `K` phần lại phải chia cho `K`.
- `zip(a, b)`: ghép từng phần của `a` với phần tương ứng của `b`.
- `torch.cat([...])`: nối các tensor. Ở đây duỗi mọi gradient (`.flatten()`) rồi nối thành một vector dài để dễ so.

```python
for norm in (nn.LayerNorm, nn.BatchNorm1d):
    net = nn.Sequential(nn.Linear(20, 64), norm(64), nn.ReLU(), nn.Linear(64, 3))
    full = grads(net, micro=32)                      # một lần, cả batch
    acc = grads(net, micro=4)                        # 8 lần, mỗi lần 4 mẫu
    lech = (full - acc).norm() / full.norm()
    print(norm.__name__, f"lệch tương đối: {lech.item():.0e}")
```

Kết quả:

```text
LayerNorm lệch tương đối: 1e-07
BatchNorm1d lệch tương đối: 6e-01
```

- `norm(64)`: `norm` đang là một loại lớp, thêm ngoặc thì tạo ra lớp cụ thể cho 64 đặc trưng.
- `.norm()`: độ dài của vector (trùng tên nhưng không liên quan tới biến `norm`).
- `{...:.0e}`: viết dạng khoa học, `1e-07` là $10^{-7}$.

Với LayerNorm, chênh lệch chỉ ở mức sai số làm tròn. Với BatchNorm, gradient lệch khoảng 60% vì $\mu$ và $\sigma$ được tính trên 4 mẫu thay vì 32.

### Vòng train với gradient accumulation

```python
model = nn.Sequential(nn.Linear(20, 64), nn.LayerNorm(64), nn.ReLU(), nn.Linear(64, 3))
opt = torch.optim.AdamW(model.parameters(), lr=1e-3)
batches = list(zip(X.split(4), y.split(4)))
K, updates = 8, 0

opt.zero_grad()
for i, (xb, yb) in enumerate(batches, start=1):
    loss = loss_fn(model(xb), yb) / K
    loss.backward()
    if i % K == 0:                                   # đủ K phần mới cập nhật
        nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        opt.step()
        opt.zero_grad()
        updates += 1
print("số micro-batch:", len(batches), "| số lần cập nhật:", updates)
```

Kết quả:

```text
số micro-batch: 8 | số lần cập nhật: 1
```

- `enumerate(batches, start=1)`: duyệt kèm số thứ tự `i`, đếm từ 1.
- `i % K == 0`: `%` là phép chia lấy dư, điều kiện này đúng ở `i = 8, 16, 24...`
- `clip_grad_norm_`, `opt.step()`, `opt.zero_grad()` đều nằm trong `if`, tức là chỉ chạy một lần cho mỗi `K` micro-batch.

### Dùng `checkpoint_sequential`

```python
from torch.utils.checkpoint import checkpoint_sequential

torch.manual_seed(0)
blocks = nn.Sequential(*[nn.Sequential(nn.Linear(256, 256), nn.Tanh()) for _ in range(16)])
x = torch.randn(512, 256, requires_grad=True)

out_thuong = blocks(x)
out_ckpt = checkpoint_sequential(blocks, 4, x, use_reentrant=False)
print("output giống nhau:", torch.allclose(out_thuong, out_ckpt))
```

Kết quả:

```text
output giống nhau: True
```

- `nn.Sequential(*[...])`: dấu `*` tách list 16 khối thành 16 tham số rời.
- `checkpoint_sequential(blocks, 4, x)`: chạy `blocks(x)` nhưng chia thành 4 đoạn, chỉ lưu checkpoint ở đầu mỗi đoạn, riêng đoạn cuối được lưu đầy đủ.
- `use_reentrant=False`: chọn cách cài đặt mới mà PyTorch khuyên dùng.

### Đo bộ nhớ activation

PyTorch cho phép gắn một hàm (gọi là hook) được chạy mỗi khi autograd lưu một tensor để dùng cho backward. Ta dùng nó để cộng kích thước các tensor này. Đoạn code chỉ phục vụ việc đo, khi train không cần đến.

```python
trong_so = {p.data_ptr() for p in blocks.parameters()}

def bo_nho_giu_lai(forward):
    seen = {}
    def pack(t):                                     # chạy mỗi khi autograd lưu tensor t
        if t.data_ptr() not in trong_so:
            seen[t.data_ptr()] = t.numel() * t.element_size()
        return t
    with torch.autograd.graph.saved_tensors_hooks(pack, lambda t: t):
        out = forward()
    return out, sum(seen.values()) / 2**20
```

- `t.data_ptr()`: địa chỉ vùng nhớ của tensor. Dùng làm khóa để một vùng nhớ không bị đếm hai lần, và để bỏ qua trọng số.
- `t.numel() * t.element_size()`: số phần tử nhân số byte mỗi phần tử, ra số byte.
- `saved_tensors_hooks(pack, unpack)`: `pack` chạy lúc lưu, `unpack` chạy lúc lấy ra. `lambda t: t` là hàm trả về chính tham số của nó.
- `2**20`: số byte trong 1 MB.

```python
def chay_thuong():
    return blocks(x)

def chay_checkpoint():
    return checkpoint_sequential(blocks, 4, x, use_reentrant=False)

for ten, forward in [("thường", chay_thuong), ("checkpoint 4 đoạn", chay_checkpoint)]:
    out, mb = bo_nho_giu_lai(forward)
    print(ten, "giữ lại", mb, "MB")
```

Kết quả:

```text
thường giữ lại 8.5 MB
checkpoint 4 đoạn giữ lại 4.0 MB
```

Mỗi activation chiếm $512 \cdot 256 \cdot 4$ byte $= 0{,}5$ MB. Cách thông thường lưu input và 16 output, tổng cộng 17 tensor, bằng $8{,}5$ MB. Khi chia 4 đoạn, PyTorch lưu checkpoint của 3 đoạn đầu và 5 tensor của đoạn cuối, tổng cộng 8 tensor, bằng 4 MB. Con số này khớp với $s + n/s = 4 + 16/4 = 8$.

### So sánh gradient khi có checkpointing

```python
def grad_lop_dau(forward):
    blocks.zero_grad()
    forward().sum().backward()
    return blocks[0][0].weight.grad.clone()

print("gradient giống nhau:", torch.allclose(grad_lop_dau(chay_thuong), grad_lop_dau(chay_checkpoint)))
```

Kết quả:

```text
gradient giống nhau: True
```

- `blocks[0][0]`: lớp Linear trong khối đầu tiên.
- `.clone()`: chép gradient ra bản riêng, vì lần chạy sau sẽ ghi đè lên `.grad`.

## Dễ nhầm

- Quên chia loss cho $K$ thì gradient lớn gấp $K$ lần. Với SGD, điều này tương đương với learning rate gấp $K$ lần.
- Gradient clipping và `scheduler.step()` cũng chỉ gọi sau mỗi $K$ micro-batch. Tổng số bước của scheduler là số micro-batch chia cho $K$.
- Khi số micro-batch trong một epoch không chia hết cho $K$, phần dư cuối epoch cần được cập nhật riêng hoặc bỏ đi, nếu không gradient của nó sẽ lẫn sang epoch sau.
- Checkpoint trong bài này là activation được giữ lại trong bộ nhớ, khác với checkpoint là file lưu trọng số của mô hình.
- Khi forward lại, dropout phải tắt đúng các neuron như lần đầu. `torch.utils.checkpoint` mặc định lưu và khôi phục trạng thái ngẫu nhiên nên đảm bảo được điều này.

## Bài tiếp theo

Các bài vừa rồi dùng mạng fully connected cho gọn. Với ảnh, người ta dùng mạng tích chập (CNN), là loại mạng trong ví dụ về bộ nhớ ở đầu bài.

## Tham khảo

- T. Chen và cộng sự, *Training Deep Nets with Sublinear Memory Cost*, 2016.
- Tài liệu PyTorch: `torch.utils.checkpoint`.
- Code vẽ hình: `figures/checkpointing_figures.py`.
