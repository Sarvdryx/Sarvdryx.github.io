---
title: 'Các hàm kích hoạt: sigmoid, tanh, ReLU, GELU và softmax'
date: '2026-12-27'
summary: 'So sánh sigmoid, tanh, ReLU, GELU và softmax: công thức, đạo hàm, vì sao gradient biến mất và nên chọn hàm nào.'
lessons:
- activations
- vanishing-gradients
tags:
- neural network
- activation
- vanishing gradient
- pytorch
lang: vi
---

> **Bài này trả lời:** có nhiều hàm phi tuyến như vậy, chúng khác nhau ở đâu và chọn hàm nào?
>
> **Nên đọc trước:** Neural network (vì sao cần phi tuyến), Đạo hàm và quy tắc móc xích.

Ở bài Neural network ta đã thấy bỏ hàm kích hoạt đi thì xếp bao nhiêu lớp cũng chỉ bằng một lớp. Vậy phải có một hàm phi tuyến ở giữa, nhưng chọn hàm nào? Bài này đi qua các hàm hay gặp nhất, và lý do các hàm ra đời sau thay thế hàm ra đời trước.

## Một hàm kích hoạt tốt cần gì

1. **Phi tuyến**, nếu không thì nhiều lớp cũng chỉ bằng một lớp.
2. **Có đạo hàm** ở hầu hết mọi nơi, để gradient descent dùng được.
3. **Đạo hàm không quá nhỏ** trên vùng hay dùng. Khi gradient truyền ngược, nó bị nhân với $\phi'(z)$ ở mỗi lớp.
4. **Tính nhanh**, vì được gọi hàng triệu lần.

Điều số 3 là chuyện chính của bài này.

![Hình 1: trên là các hàm kích hoạt, dưới là đạo hàm của chúng. Để ý đạo hàm của sigmoid không bao giờ vượt quá 0,25, còn của ReLU bằng đúng 1 với mọi z dương.](figures/activations.png)

## Sigmoid

$$
\sigma(z) = \frac{1}{1 + e^{-z}} \in (0, 1), \qquad \sigma'(z) = \sigma(z)(1 - \sigma(z)) \le 0{,}25.
$$

Đọc được như một xác suất. Nhưng ở lớp ẩn nó có ba vấn đề:

- **Bão hòa:** $|z|$ lớn thì $\sigma'(z) \approx 0$, gradient gần như mất.
- **Đạo hàm tối đa $0{,}25$:** qua 10 lớp, riêng phần này đã nhân gradient với nhiều nhất $0{,}25^{10} \approx 10^{-6}$.
- **Output luôn dương:** các input của lớp sau cùng dấu, nên gradient của mọi trọng số vào cùng một neuron cũng cùng dấu, đường đi tới cực tiểu bị zigzag.

Dùng khi: output của phân loại hai lớp, hoặc cần một "cổng" từ $0$ đến $1$ (LSTM).

## Tanh

$$
\tanh(z) = \frac{e^z - e^{-z}}{e^z + e^{-z}} = 2\sigma(2z) - 1 \in (-1, 1), \qquad \tanh'(z) = 1 - \tanh^2(z) \le 1.
$$

Output đối xứng quanh $0$ và đạo hàm lớn hơn sigmoid, nên tốt hơn cho lớp ẩn. Vẫn bão hòa khi $|z|$ lớn.

## ReLU

$$
\mathrm{ReLU}(z) = \max(0, z), \qquad \mathrm{ReLU}'(z) = \begin{cases} 1 & z > 0 \\ 0 & z < 0 \end{cases}
$$

(Tại $z = 0$ không có đạo hàm, PyTorch quy ước là $0$.)

- **Ưu:** không bão hòa ở phía dương, chỉ là một phép so sánh nên rất nhanh.
- **Nhược, "dying ReLU":** nếu một neuron cho $z < 0$ với **mọi** mẫu thì gradient của nó luôn bằng $0$ và nó không được cập nhật nữa. Thường do learning rate quá lớn đẩy bias xuống rất âm. Cách chữa: giảm learning rate, khởi tạo trọng số theo He, hoặc đổi sang một biến thể ở mục dưới.

## Các biến thể của ReLU

| Hàm | Công thức | Ý tưởng |
|---|---|---|
| Leaky ReLU | $\max(\alpha z, z)$, $\alpha = 0{,}01$ | phía âm vẫn có chút gradient nên neuron không chết hẳn |
| PReLU | như trên, nhưng $\alpha$ được học | để dữ liệu tự chọn độ dốc |
| ELU | $z$ nếu $z > 0$, ngược lại $\alpha(e^z - 1)$ | phía âm trơn, output trung bình gần $0$ hơn |
| GELU | $z\,\Phi(z)$, $\Phi$ là hàm phân phối tích lũy của $\mathcal{N}(0,1)$ | trơn ở mọi nơi, dùng trong BERT, GPT-2, ViT |
| SiLU (Swish) | $z\,\sigma(z)$ | gần giống GELU, dùng trong EfficientNet |
| Maxout | $\max(\mathbf{w}_1^\top\mathbf{x} + b_1,\ \mathbf{w}_2^\top\mathbf{x} + b_2)$ | không bão hòa, không chết, nhưng tốn gấp đôi tham số |

GELU có thể hiểu là "cổng mềm": ReLU nhân $z$ với $0$ hoặc $1$, còn GELU nhân $z$ với một số từ $0$ đến $1$ tùy $z$ lớn đến đâu.

## Softmax: chỉ dành cho lớp cuối

$$
\mathrm{softmax}(\mathbf{z})_k = \frac{e^{z_k}}{\sum_{j=1}^{K} e^{z_j}}.
$$

Khác các hàm trên, nó không tính riêng từng phần tử mà nhìn cả vector, biến $K$ logit thành một phân phối xác suất: mọi giá trị dương và tổng bằng $1$.

- Cộng cùng một hằng số vào mọi $z_k$ không làm đổi kết quả. Nhờ vậy code thật trừ đi $\max_j z_j$ trước để $e^{z}$ không bị tràn số.
- Với $K = 2$, softmax trở thành sigmoid của hiệu $z_1 - z_2$.

## Vanishing gradient: thấy tận mắt

Theo quy tắc móc xích, gradient về tới lớp đầu là tích của rất nhiều thừa số, mỗi lớp góp một $W^\top$ và một $\phi'(z)$. Các thừa số nhỏ hơn $1$ thì tích về $0$ (**vanishing**), lớn hơn $1$ thì bùng lên (**exploding**).

Ta dựng một mạng 20 lớp rồi đo gradient ở lớp đầu. Các đoạn nối tiếp nhau, chạy lần lượt từ trên xuống.

### Thư viện và kiểu dữ liệu

**PyTorch** (`torch`) là thư viện deep learning. Kiểu dữ liệu chính là `Tensor`: mảng số nhiều chiều, tự tính được đạo hàm. Các hàm kích hoạt có sẵn ở hai dạng:

| Dạng | Ví dụ | Khi nào dùng |
|---|---|---|
| Hàm, trong `torch.nn.functional` (viết tắt `F`) | `F.relu(z)` | tính thẳng trên một tensor |
| Lớp, trong `torch.nn` | `nn.ReLU()` | xếp vào `nn.Sequential` |

### Thử từng hàm kích hoạt

```python
import torch
import torch.nn.functional as F
from torch import nn

z = torch.tensor([-3., -1., 0., 1., 3.])
print("relu   ", F.relu(z))
print("gelu   ", F.gelu(z))
print("silu   ", F.silu(z))
print("sigmoid", torch.sigmoid(z))
print("tanh   ", torch.tanh(z))
```

Kết quả:

```text
relu    tensor([0., 0., 0., 1., 3.])
gelu    tensor([-0.0041, -0.1587,  0.0000,  0.8413,  2.9959])
silu    tensor([-0.1423, -0.2689,  0.0000,  0.7311,  2.8577])
sigmoid tensor([0.0474, 0.2689, 0.5000, 0.7311, 0.9526])
tanh    tensor([-0.9951, -0.7616,  0.0000,  0.7616,  0.9951])
```

- `torch.tensor([...])`: đổi list thành tensor.
- Mỗi hàm áp lên **từng phần tử**, nên output cùng shape với input.
- `sigmoid` và `tanh` là phép toán cơ bản nên gọi thẳng từ `torch`.

### Đạo hàm của sigmoid nhỏ cỡ nào

```python
z = torch.tensor([-3., 0., 3.], requires_grad=True)
torch.sigmoid(z).sum().backward()
print("đạo hàm sigmoid:", z.grad)
```

Kết quả:

```text
đạo hàm sigmoid: tensor([0.0452, 0.2500, 0.0452])
```

- `requires_grad=True`: báo cho PyTorch biết ta sẽ cần đạo hàm theo tensor này.
- `.backward()`: tính đạo hàm, chỉ gọi được trên **một con số**, nên phải `.sum()` trước. Lấy tổng thì đạo hàm theo từng $z_i$ vẫn đúng bằng $\sigma'(z_i)$.
- `z.grad`: nơi PyTorch cất kết quả.

Lớn nhất cũng chỉ $0{,}25$. Nhân 20 số như vậy với nhau thì còn lại gần như bằng 0.

### Dựng một mạng sâu

```python
def make_net(act, depth=20, width=64):
    torch.manual_seed(0)
    layers = []
    for _ in range(depth):
        layers += [nn.Linear(width, width), act()]
    net = nn.Sequential(*layers)
    for m in net:
        if isinstance(m, nn.Linear):
            nn.init.xavier_normal_(m.weight)
            nn.init.zeros_(m.bias)
    return net
```

- `act`: tham số nhận vào một **loại lớp**, ví dụ `nn.ReLU`. Viết `act()` mới tạo ra một lớp cụ thể.
- `torch.manual_seed(0)`: cố định số ngẫu nhiên, để các mạng được so sánh công bằng.
- `nn.Linear(width, width)`: lớp fully connected 64 vào, 64 ra.
- `nn.Sequential(*layers)`: dấu `*` tách list thành từng phần tử rời, như thể ta viết tay `nn.Sequential(lớp1, lớp2, ...)`.
- `isinstance(m, nn.Linear)`: kiểm tra `m` có phải lớp Linear không, vì các lớp kích hoạt không có trọng số.
- `nn.init.xavier_normal_`, `nn.init.zeros_`: khởi tạo trọng số theo kiểu Xavier và bias bằng 0. Dấu `_` ở cuối tên nghĩa là sửa thẳng vào tensor.

### So gradient lớp đầu với lớp cuối

```python
def ti_le_gradient(act):
    net = make_net(act)
    x = torch.randn(256, 64)
    loss = net(x).pow(2).mean()
    loss.backward()
    dau, cuoi = net[0].weight.grad, net[-2].weight.grad
    return (dau.norm() / cuoi.norm()).item()

for act in (nn.Sigmoid, nn.Tanh, nn.ReLU):
    print(act.__name__, f"{ti_le_gradient(act):.1e}")
```

Kết quả:

```text
Sigmoid 4.2e-14
Tanh 5.9e-01
ReLU 3.1e-01
```

- `torch.randn(256, 64)`: 256 mẫu ngẫu nhiên từ Gaussian chuẩn.
- `.pow(2).mean()`: bình phương rồi lấy trung bình, một loss giả để có cái mà lấy đạo hàm.
- `net[0]` là lớp Linear đầu, `net[-2]` là lớp Linear cuối (chỉ số âm đếm từ cuối lên, `net[-1]` là lớp kích hoạt).
- `.norm()`: độ dài của gradient. `.item()` lấy con số ra khỏi tensor.
- `f"{x:.1e}"`: viết dạng khoa học, `4.2e-14` là $4{,}2 \cdot 10^{-14}$.

Với sigmoid, lớp đầu gần như không nhận được tín hiệu nào để học. Con số của ReLU còn phụ thuộc vào cách khởi tạo trọng số, đó là chủ đề của bài sau.

## Chọn hàm nào

| Vị trí | Gợi ý |
|---|---|
| Lớp ẩn của CNN, MLP | ReLU trước tiên. Thử Leaky ReLU, GELU hoặc SiLU nếu còn thời gian |
| Lớp ẩn của Transformer | GELU hoặc biến thể của SiLU |
| Output hồi quy | không dùng gì |
| Output phân loại 2 lớp, nhiều nhãn | sigmoid (thường nằm sẵn trong loss) |
| Output phân loại $K$ lớp | softmax (thường nằm sẵn trong loss) |

## Dễ nhầm

- `nn.CrossEntropyLoss` đã có softmax bên trong. Thêm softmax vào cuối mạng là áp hai lần: vẫn chạy, nhưng gradient nhỏ và học chậm.
- `F.softmax(x, dim=...)` phải chỉ đúng chiều. Với logits $(N, K)$ là `dim=1`.
- Dying ReLU là chuyện của **mọi** mẫu. Một neuron tắt với vài mẫu là bình thường, còn có ích vì làm output thưa.

## Bài tiếp theo

ReLU và tanh cần cách khởi tạo trọng số khác nhau. Giờ đã biết đạo hàm của chúng thì lý do trở nên dễ hiểu.

## Tham khảo

- V. Nair, G. Hinton, *Rectified Linear Units Improve Restricted Boltzmann Machines*, 2010.
- D. Hendrycks, K. Gimpel, *Gaussian Error Linear Units (GELUs)*, 2016.
- CS231n, [Neural Networks Part 1](https://cs231n.github.io/neural-networks-1/).
- Code vẽ hình: `figures/activations_figures.py`.
