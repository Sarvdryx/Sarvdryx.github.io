---
title: Forward pass và shape của từng tensor
date: '2026-12-27'
summary: Theo chân một batch ảnh đi qua mạng neural, ghi lại shape và số tham số ở từng bước, kèm các lỗi shape hay gặp.
lessons:
- forward-pass
tags:
- neural network
- forward pass
- shape
- pytorch
lang: vi
---

> **Bài này trả lời:** một batch ảnh đi qua MLP thì biến đổi thế nào ở từng bước, và làm sao tự viết ra shape mà không cần chạy code?
>
> **Nên đọc trước:** Neural network, Phép nhân ma trận theo shape.

Ở bài trước ta đã biết một neural network gồm những lớp nào. Bài này cho dữ liệu đi qua các lớp đó, từ input tới output. Chiều đi này gọi là **forward pass**. Trọng tâm là shape, vì phần lớn lỗi khi mới viết mạng đều là sai shape.

## Quy ước

- $N$: batch size, tức là số mẫu đưa vào cùng lúc. $D$: số đặc trưng input. $H$: số neuron của hidden layer. $K$: số lớp cần phân loại.
- **Mỗi mẫu là một dòng**, nên chiều đầu tiên luôn là $N$ và không đổi từ đầu tới cuối mạng.
- $W^{(l)}$, $\mathbf{b}^{(l)}$: trọng số và bias của lớp $l$.

**Khác gì bài trước?** Bài trước viết $\mathbf{z} = W\mathbf{x} + \mathbf{b}$ cho **một** mẫu, với $\mathbf{x}$ là vector cột. Ở đây ta đưa cả $N$ mẫu vào cùng lúc, mỗi mẫu một dòng, nên công thức thành $Z = XW + \mathbf{b}$. Hai ma trận $W$ này là chuyển vị của nhau, còn phép tính thì như nhau.

## Một lớp fully connected

$$
\underset{(N \times H)}{Z} = \underset{(N \times D)}{X}\ \underset{(D \times H)}{W} + \underset{(H)}{\mathbf{b}}, \qquad \underset{(N \times H)}{A} = \phi(Z).
$$

- Phép nhân: $D$ ở giữa phải khớp và biến mất.
- Bias có shape $(H)$ được **broadcast**: cộng cùng một vector vào cả $N$ dòng.
- Hàm kích hoạt $\phi$ áp lên từng phần tử nên không đổi shape.
- Số tham số: $D \cdot H + H$. **Không phụ thuộc $N$.**

**Lưu ý với PyTorch:** `nn.Linear(D, H)` lưu `weight` với shape $(H, D)$, tức là chuyển vị so với công thức trên, và tính `x @ weight.T + bias`. Kết quả như nhau, chỉ khác cách cất giữ.

## Cả mạng, từng bước

MLP phân loại chữ số viết tay, $784 \to 128 \to 64 \to 10$, batch 32:

| Bước | Phép tính | Shape output | Số tham số |
|---|---|---|---|
| Input | ảnh xám | $(32, 1, 28, 28)$ | |
| Flatten | duỗi mỗi ảnh thành một dòng | $(32, 784)$ | 0 |
| Linear 1 | $Z^{(1)} = XW^{(1)} + \mathbf{b}^{(1)}$ | $(32, 128)$ | $784 \cdot 128 + 128 = 100\,480$ |
| ReLU | $A^{(1)} = \max(0, Z^{(1)})$ | $(32, 128)$ | 0 |
| Linear 2 | $Z^{(2)} = A^{(1)}W^{(2)} + \mathbf{b}^{(2)}$ | $(32, 64)$ | $128 \cdot 64 + 64 = 8\,256$ |
| ReLU | $A^{(2)} = \max(0, Z^{(2)})$ | $(32, 64)$ | 0 |
| Linear 3 | logits $= A^{(2)}W^{(3)} + \mathbf{b}^{(3)}$ | $(32, 10)$ | $64 \cdot 10 + 10 = 650$ |
| Loss | cross-entropy với nhãn $(32,)$ | $()$ | 0 |

Tổng cộng $109\,386$ tham số, hơn 90% nằm ở lớp đầu tiên vì nó nối thẳng với từng pixel. Đây là một lý do người ta chuyển sang CNN cho ảnh.

**Đổi sang ảnh màu thì sao?** Với ảnh CIFAR-10 cỡ $(3, 32, 32)$ thì chỉ `Linear 1` phải đổi: $D = 3 \cdot 32 \cdot 32 = 3072$, số tham số của nó tăng lên $3072 \cdot 128 + 128 = 393\,344$. Các lớp sau chỉ nhìn thấy output 128 chiều nên giữ nguyên.

![Hình 1: đường đi của một batch qua mạng. Số trong khung là shape của tensor, chữ trên mũi tên là phép tính.](figures/forward-shapes.png)

## Ví dụ tính tay

Một mẫu $\mathbf{x} = (1, 2)$, mạng $2 \to 2 \to 1$ với ReLU (viết theo quy ước mỗi mẫu một dòng):

$$
W^{(1)} = \begin{pmatrix} 1 & -1 \\ 0{,}5 & 1 \end{pmatrix},\ \mathbf{b}^{(1)} = (0, -2), \qquad W^{(2)} = \begin{pmatrix} 2 \\ 3 \end{pmatrix},\ b^{(2)} = 1.
$$

1. $\mathbf{z}^{(1)} = (1\cdot1 + 2\cdot0{,}5,\ 1\cdot(-1) + 2\cdot1) + (0, -2) = (2, 1) + (0, -2) = (2, -1)$.
2. $\mathbf{a}^{(1)} = \mathrm{ReLU}(2, -1) = (2, 0)$.
3. $\hat{y} = 2\cdot2 + 0\cdot3 + 1 = 5$.

Neuron ẩn thứ hai bị tắt với mẫu này, nên trọng số $3$ của nó không ảnh hưởng gì tới kết quả.

## Code PyTorch

Đầu tiên tính lại ví dụ tính tay, sau đó theo dõi shape qua từng lớp của mạng lớn. Các đoạn nối tiếp nhau, chạy lần lượt từ trên xuống.

### Thư viện và kiểu dữ liệu

**PyTorch** (`torch`) là thư viện deep learning. Kiểu dữ liệu chính là `Tensor`: mảng số nhiều chiều, chạy được trên GPU và tự tính được đạo hàm. `torch.nn` chứa các lớp dựng sẵn của mạng neural.

```python
import torch
from torch import nn

x  = torch.tensor([[1., 2.]])
W1 = torch.tensor([[1., -1.], [0.5, 1.]])
b1 = torch.tensor([0., -2.])
W2 = torch.tensor([[2.], [3.]])
b2 = torch.tensor([1.])
```

| Biến | Shape | Là gì |
|---|---|---|
| `x` | `(1, 2)` | batch 1 mẫu, 2 đặc trưng. Để ý hai cặp ngoặc |
| `W1`, `b1` | `(2, 2)`, `(2,)` | trọng số, bias lớp 1 |
| `W2`, `b2` | `(2, 1)`, `(1,)` | trọng số, bias lớp 2 |

### Forward bằng tay

```python
z1 = x @ W1 + b1
a1 = z1.clamp(min=0)
y = a1 @ W2 + b2
print("z1 =", z1.tolist())
print("a1 =", a1.tolist())
print("y  =", y.item())
```

Kết quả:

```text
z1 = [[2.0, -1.0]]
a1 = [[2.0, 0.0]]
y  = 5.0
```

- `x @ W1`: nhân ma trận, `(1, 2)` nhân `(2, 2)` ra `(1, 2)`.
- `+ b1`: `b1` có shape `(2,)`, PyTorch tự cộng nó vào từng dòng (broadcasting).
- `.clamp(min=0)`: số nào nhỏ hơn 0 thì nâng lên 0, chính là ReLU.
- `.item()`: lấy con số ra khỏi tensor chỉ có một phần tử.

### Xây mạng bằng `nn.Sequential`

```python
model = nn.Sequential(
    nn.Flatten(),
    nn.Linear(784, 128), nn.ReLU(),
    nn.Linear(128, 64), nn.ReLU(),
    nn.Linear(64, 10),
)
```

- `nn.Sequential(...)`: xếp các lớp nối tiếp nhau.
- `nn.Flatten()`: giữ nguyên chiều đầu (batch), duỗi các chiều còn lại thành một.
- `nn.Linear(vào, ra)`: lớp fully connected. Số `ra` của lớp trước phải bằng số `vào` của lớp sau.
- Lớp cuối ra 10 logit, không có softmax.

### Theo dõi shape qua từng lớp

```python
out = torch.randn(32, 1, 28, 28)
print("Input  ", tuple(out.shape))
for layer in model:
    out = layer(out)
    print(type(layer).__name__, tuple(out.shape))
```

Kết quả:

```text
Input   (32, 1, 28, 28)
Flatten (32, 784)
Linear (32, 128)
ReLU (32, 128)
Linear (32, 64)
ReLU (32, 64)
Linear (32, 10)
```

- `torch.randn(32, 1, 28, 28)`: tensor số ngẫu nhiên từ Gaussian chuẩn, đóng vai batch 32 ảnh xám (1 kênh) cỡ $28 \times 28$.
- `for layer in model`: duyệt từng lớp trong `Sequential`. Gọi `layer(out)` là chạy forward riêng lớp đó.
- `type(layer).__name__`: tên loại của lớp, dạng chuỗi.
- `tuple(...)`: chỉ để in shape cho gọn, không có gì đặc biệt.

### Đếm tham số

```python
for ten, p in model.named_parameters():
    print(ten, tuple(p.shape), p.numel())
print("tổng:", sum(p.numel() for p in model.parameters()))
```

Kết quả:

```text
1.weight (128, 784) 100352
1.bias (128,) 128
3.weight (64, 128) 8192
3.bias (64,) 64
5.weight (10, 64) 640
5.bias (10,) 10
tổng: 109386
```

- `model.named_parameters()`: duyệt mọi trọng số kèm tên. Số ở đầu tên là vị trí của lớp trong `Sequential`: `1.weight` là trọng số của lớp Linear đầu tiên.
- `p.numel()`: số phần tử của tensor (number of elements).
- `sum(... for p in ...)`: cộng dồn qua từng `p`.

Để ý `1.weight` có shape `(128, 784)`, tức là $(H, D)$, **ngược** với $W$ shape $(D, H)$ trong công thức. PyTorch lưu bản chuyển vị và tính $XW^\top + \mathbf{b}$, kết quả không khác gì.

### Loss là một con số

```python
labels = torch.randint(0, 10, (32,))
loss = nn.functional.cross_entropy(out, labels)
print("labels:", tuple(labels.shape), labels.dtype, "| loss:", tuple(loss.shape))
```

Kết quả:

```text
labels: (32,) torch.int64 | loss: ()
```

- `torch.randint(0, 10, (32,))`: 32 số nguyên ngẫu nhiên từ 0 tới 9 (không lấy 10), làm nhãn giả. Kiểu là `int64`, đúng kiểu mà cross-entropy cần cho nhãn.
- `nn.functional`: các hàm tính thẳng, không cần tạo lớp trước.
- Shape `()` nghĩa là tensor 0 chiều, chứa đúng một số.

## Lỗi shape hay gặp

| Thông báo | Nguyên nhân thường gặp |
|---|---|
| `mat1 and mat2 shapes cannot be multiplied (896x28 and 784x128)` | quên `Flatten`: $896 = 32 \cdot 28$ |
| `... (32x3072 and 784x128)` | ảnh màu $3 \times 32 \times 32$ nhưng lớp đầu vẫn để $784$ |
| Không báo lỗi nhưng loss sai | $(N, 1)$ trừ $(N,)$ broadcast thành $(N, N)$ |

Trường hợp cuối nguy hiểm nhất vì code vẫn chạy bình thường. Ví dụ dự đoán có shape $(32, 1)$, nhãn có shape $(32,)$: mỗi dự đoán bị trừ với **mọi** nhãn, ra bảng $(32, 32)$ và loss là trung bình của 1024 cặp vô nghĩa. Sửa bằng `pred.squeeze(1)`. Hãy in shape của `pred` và `target` trước khi tính MSE.

## Dễ nhầm

- `x.view(-1, 784)` có thể âm thầm trộn các mẫu nếu số đặc trưng sai. `x.flatten(1)` an toàn hơn vì luôn giữ chiều $N$.
- Batch size không nằm trong kiến trúc mạng. Cùng một mô hình chạy được với $N = 1$ hay $N = 512$.

## Bài tiếp theo

Bước $\phi$ mới chỉ được nhắc qua. Bài sau so các hàm kích hoạt với nhau.

## Tham khảo

- Tài liệu PyTorch: `torch.nn.Linear`, `torch.nn.Flatten`.
- Code vẽ hình: `figures/forward_figures.py`.
