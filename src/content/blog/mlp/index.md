---
title: 'Neural network: từ một perceptron đến mạng nhiều lớp (MLP)'
date: '2026-12-27'
summary: 'Kiến trúc của một neural network: input layer, hidden layer, output layer, vì sao cần hàm kích hoạt phi tuyến và cách nó giải được XOR.'
lessons:
- mlp
tags:
- neural network
- MLP
- XOR
- pytorch
lang: vi
---

> **Bài này trả lời:** một neural network gồm những phần nào, và vì sao thêm một lớp ở giữa là giải được bài toán mà perceptron bó tay?
>
> **Nên đọc trước:** Perceptron và XOR, Phép nhân ma trận theo shape.

Neural network là bản nâng cấp của perceptron khi nối các neurons với nhau qua nhiều layers. Khi mỗi neuron của lớp sau nối với **mọi** neuron của lớp trước thì lớp đó được gọi là fully-connected layer. Mạng gồm toàn các lớp như vậy còn có tên là **MLP** (multilayer perceptron).

Trong bài viết này mình sẽ chưa bàn đến việc cập nhật trọng số cho mô hình mà chỉ nêu khái quát về kiến trúc để các bạn nắm.

## Kiến trúc của một neural network

![Hình 1: một neural network có 3 input, một hidden layer 4 neuron và 2 output. Mỗi đường nối là một trọng số.](figures/mlp-architecture.png)

### Input layer

Đưa vào một vector đặc trưng:

$$
\mathbf{x} = (x_1, x_2, \dots, x_n).
$$

Lớp này không tính toán gì, nó chỉ là nơi dữ liệu đi vào. Ví dụ ảnh xám $28 \times 28$ duỗi thẳng ra thì $n = 784$.

### Hidden layer

Chứa nhiều perceptrons giúp học cách biểu diễn trung gian của dữ liệu. Mỗi neuron tính một tổng trọng số riêng, gom cả lớp lại thì được một phép nhân ma trận:

$$
\mathbf{z}^{(1)} = W^{(1)}\mathbf{x} + \mathbf{b}^{(1)}, \qquad \mathbf{a}^{(1)} = \sigma\big(\mathbf{z}^{(1)}\big).
$$

| Thành phần | Shape (với $m$ neuron) | Là gì |
|---|---|---|
| $W^{(1)}$ | $m \times n$ | ma trận trọng số, mỗi **dòng** là trọng số của một neuron |
| $\mathbf{b}^{(1)}$ | $m$ | vector bias, mỗi neuron một số |
| $\mathbf{z}^{(1)}$ | $m$ | tổng trọng số của từng neuron |
| $\sigma$ | | hàm kích hoạt phi tuyến (ReLU, Sigmoid, Tanh...), áp lên từng phần tử |
| $\mathbf{a}^{(1)}$ | $m$ | output của lớp, cũng là input của lớp sau |

Số $(1)$ ở trên đầu là số thứ tự của lớp, không phải lũy thừa. Hàm step của perceptron được thay bằng các hàm như ReLU hay Sigmoid, lý do nằm ở bài Các hàm kích hoạt.

Gọi là "hidden" (ẩn) vì dữ liệu chỉ cho ta biết input và đáp án, còn giá trị ở các lớp giữa thì không ai cho trước, mạng phải tự tìm ra. Một mạng có thể có nhiều hidden layer nối tiếp nhau, càng nhiều lớp thì càng biểu diễn được những quan hệ phức tạp.

### Output layer

Lớp này đưa ra dự đoán cuối cùng, có thể là phân loại nhị phân, đa lớp hoặc giá trị liên tục:

$$
\mathbf{z}^{(2)} = W^{(2)}\mathbf{a}^{(1)} + \mathbf{b}^{(2)}, \qquad \hat{\mathbf{y}} = g\big(\mathbf{z}^{(2)}\big).
$$

Hàm $g$ ở lớp cuối phụ thuộc vào bài toán:

| Bài toán | Hàm ở lớp cuối | Output |
|---|---|---|
| Phân loại nhị phân | Sigmoid | một xác suất trong $(0, 1)$ |
| Phân loại đa lớp | Softmax | mỗi lớp một xác suất, cộng lại bằng 1 |
| Hồi quy (giá trị liên tục) | không dùng (linear) | một số thực bất kỳ |

**Cách đếm lớp.** Người ta thường chỉ đếm các lớp có trọng số. Mạng ở Hình 1 là mạng 2 lớp, có 1 hidden layer.

## Vì sao phải có hàm kích hoạt phi tuyến

Nhờ vào tính đa lớp và các hàm kích hoạt phi tuyến, neural network có thể mô hình hóa những biểu diễn khó trong khi perceptron chỉ có thể kẻ một đường thẳng. Phải có **cả hai** thứ thì mới được. Thử bỏ $\sigma$ đi xem sao:

$$
\mathbf{z}^{(2)} = W^{(2)}\big(W^{(1)}\mathbf{x} + \mathbf{b}^{(1)}\big) + \mathbf{b}^{(2)} = \underbrace{W^{(2)}W^{(1)}}_{W'}\,\mathbf{x} + \underbrace{W^{(2)}\mathbf{b}^{(1)} + \mathbf{b}^{(2)}}_{\mathbf{b}'}.
$$

Hai lớp gộp lại thành đúng một lớp với trọng số $W'$ và bias $\mathbf{b}'$, tức là quay về một nhát cắt thẳng. Xếp 100 lớp như vậy cũng chỉ bằng 1 lớp. Hàm phi tuyến là thứ làm cho độ sâu có ý nghĩa.

## Giải XOR bằng một hidden layer

Bài trước ta đã chứng minh không đường thẳng nào chia được XOR. Giờ thêm một hidden layer 2 neuron với $\mathrm{ReLU}(z) = \max(0, z)$, trọng số chọn bằng tay:

$$
a_1 = \mathrm{ReLU}(x_1 + x_2), \qquad a_2 = \mathrm{ReLU}(x_1 + x_2 - 1), \qquad \hat{y} = a_1 - 2a_2.
$$

| $(x_1, x_2)$ | $a_1$ | $a_2$ | $\hat{y}$ | XOR |
|---|---|---|---|---|
| $(0, 0)$ | 0 | 0 | 0 | 0 |
| $(0, 1)$ | 1 | 0 | 1 | 1 |
| $(1, 0)$ | 1 | 0 | 1 | 1 |
| $(1, 1)$ | 2 | 1 | 0 | 0 |

Chuyện gì đã xảy ra? Hidden layer đưa bốn điểm từ không gian $(x_1, x_2)$ sang không gian $(a_1, a_2)$. Ở đó hai điểm nhãn 1 trùng nhau tại $(1, 0)$ và một đường thẳng là đủ. Đây chính là "biểu diễn trung gian" nói ở trên: **hidden layer bẻ cong không gian để lớp cuối chỉ còn phải cắt thẳng.**

![Hình 2: trái là XOR trong không gian ban đầu. Phải là cùng bốn điểm đó sau hidden layer, đã tách được bằng một đường thẳng.](figures/mlp-xor-space.png)

## Neural network biểu diễn được những gì

**Định lý xấp xỉ phổ quát** (universal approximation), nói gọn: chỉ cần một hidden layer với hàm kích hoạt phi tuyến phù hợp (như ReLU, Sigmoid) và đủ nhiều neuron, neural network có thể xấp xỉ mọi hàm liên tục trên một miền đóng và bị chặn, với sai số nhỏ tùy ý.

Trực giác với ReLU: mỗi neuron tạo ra một chỗ gấp khúc. Đủ nhiều chỗ gấp thì ghép được đường cong bất kỳ.

![Hình 3: mạng một hidden layer học hàm sin. Càng nhiều neuron thì càng nhiều chỗ gấp khúc và càng bám sát.](figures/mlp-approximation.png)

Định lý này **không** nói cần bao nhiêu neuron, có tìm ra được bộ trọng số đó không, hay mạng có đoán đúng trên dữ liệu mới không.

## Tự tay thử trên TensorFlow Playground

[TensorFlow Playground](https://playground.tensorflow.org/) là một trang web cho các bạn xem mô hình học trực quan ngay trên trình duyệt, không cần cài gì. Màu nền là dự đoán của mạng, độ đậm của đường nối là độ lớn trọng số, mỗi ô vuông là những gì một neuron "nhìn thấy".

Các bạn thử hai cấu hình này trên dữ liệu XOR, bấm nút chạy ở góc trên bên trái:

1. [Không có hidden layer](https://playground.tensorflow.org/#activation=relu&dataset=xor&learningRate=0.03&networkShape=&problem=classification): chỉ là một neuron. Chạy bao lâu thì ranh giới vẫn là một đường thẳng, không tách nổi bốn góc.
2. [Một hidden layer 4 neuron](https://playground.tensorflow.org/#activation=relu&dataset=xor&learningRate=0.03&networkShape=4&problem=classification): thường sau vài trăm epoch là ranh giới bẻ cong theo bốn góc. Nếu bị kẹt thì bấm nút tải lại để khởi tạo trọng số khác.

Thử tiếp: giữ 4 neuron nhưng đổi Activation sang Linear. Mạng lại bó tay, đúng như phần chứng minh ở trên.

## Code PyTorch

Bài này chỉ dựng kiến trúc và cho dữ liệu đi qua, chưa huấn luyện. Các đoạn nối tiếp nhau, chạy lần lượt từ trên xuống.

### Thư viện và kiểu dữ liệu

| Tên | Là gì |
|---|---|
| `torch` | thư viện PyTorch, cung cấp `Tensor`: mảng số nhiều chiều, tự tính được đạo hàm |
| `torch.nn` | nhóm các lớp dựng sẵn của neural network (Linear, ReLU, Sigmoid...) |

```python
import torch
from torch import nn

X = torch.tensor([[0., 0.], [0., 1.], [1., 0.], [1., 1.]])
print("X:", X.shape)
```

Kết quả:

```text
X: torch.Size([4, 2])
```

- `X`: 4 mẫu, mỗi mẫu 2 đặc trưng. Mỗi **dòng** là một mẫu.

### Dựng mạng ở Hình 1

```python
torch.manual_seed(0)
net = nn.Sequential(
    nn.Linear(3, 4),      # hidden layer: 3 input, 4 neuron
    nn.ReLU(),
    nn.Linear(4, 2),      # output layer: 2 output
)
print(net)
```

Kết quả:

```text
Sequential(
  (0): Linear(in_features=3, out_features=4, bias=True)
  (1): ReLU()
  (2): Linear(in_features=4, out_features=2, bias=True)
)
```

- `torch.manual_seed(0)`: cố định số ngẫu nhiên, để trọng số khởi tạo giống nhau ở mỗi lần chạy.
- `nn.Linear(vào, ra)`: một fully-connected layer. Trọng số và bias được tạo sẵn bên trong; `bias=True` khi in ra nghĩa là lớp có dùng bias.
- `nn.ReLU()`: áp $\max(0, z)$ lên từng phần tử, không có trọng số.
- `nn.Sequential(a, b, c)`: xếp các lớp nối tiếp, output của lớp trước là input của lớp sau.

### Xem trọng số và đếm tham số

```python
for ten, p in net.named_parameters():
    print(ten, tuple(p.shape))
print("tổng số tham số:", sum(p.numel() for p in net.parameters()))
```

Kết quả:

```text
0.weight (4, 3)
0.bias (4,)
2.weight (2, 4)
2.bias (2,)
tổng số tham số: 26
```

- `net.named_parameters()`: duyệt mọi trọng số kèm tên. Số ở đầu là vị trí của lớp trong `Sequential`, nên không có `1` vì ReLU không có trọng số.
- `0.weight` có shape `(4, 3)`, đúng là $W^{(1)}$ cỡ $m \times n$ trong công thức.
- `p.numel()`: số phần tử của tensor. Tính tay: $(3 \cdot 4 + 4) + (4 \cdot 2 + 2) = 26$.

### Giải XOR với trọng số chọn bằng tay

```python
xor = nn.Sequential(nn.Linear(2, 2), nn.ReLU(), nn.Linear(2, 1))

with torch.no_grad():
    xor[0].weight.copy_(torch.tensor([[1., 1.], [1., 1.]]))
    xor[0].bias.copy_(torch.tensor([0., -1.]))
    xor[2].weight.copy_(torch.tensor([[1., -2.]]))
    xor[2].bias.copy_(torch.tensor([0.]))
```

- `xor[0]`, `xor[2]`: lấy lớp thứ nhất và thứ ba trong `Sequential` (đếm từ 0).
- `.copy_(...)`: chép giá trị mới đè lên trọng số cũ. Dấu `_` ở cuối là quy ước của PyTorch: hàm sửa thẳng vào tensor.
- `with torch.no_grad():`: báo cho PyTorch biết đây là gán tay, không phải một phép tính cần đạo hàm. Thiếu dòng này thì `copy_` báo lỗi.

### Cho dữ liệu đi qua từng lớp

```python
with torch.no_grad():
    z1 = xor[0](X)
    a1 = xor[1](z1)
    y_hat = xor[2](a1)
print("a1    =", a1.tolist())
print("y_hat =", y_hat.flatten().tolist())
```

Kết quả:

```text
a1    = [[0.0, 0.0], [1.0, 0.0], [1.0, 0.0], [2.0, 1.0]]
y_hat = [0.0, 1.0, 1.0, 0.0]
```

- `xor0`: gọi một lớp như gọi hàm. Cả 4 mẫu đi qua cùng lúc. Gọi thẳng `xor(X)` thì chạy hết ba lớp và ra cùng kết quả.
- `.flatten()`: duỗi tensor `(4, 1)` thành `(4,)` để in cho gọn.

Hai cột của `a1` đúng là $a_1$, $a_2$ trong bảng, và `y_hat` đúng là XOR.

### Bỏ ReLU thì hai lớp chỉ bằng một lớp

```python
lop1, lop2 = nn.Linear(2, 8), nn.Linear(8, 1)

W = lop2.weight @ lop1.weight
b = lop2.weight @ lop1.bias + lop2.bias
print("W':", tuple(W.shape), "| b':", tuple(b.shape))
print("giống nhau:", torch.allclose(lop2(lop1(X)), X @ W.T + b, atol=1e-6))
```

Kết quả:

```text
W': (1, 2) | b': (1,)
giống nhau: True
```

- `lop2.weight @ lop1.weight`: nhân ma trận $W^{(2)}W^{(1)}$, `(1, 8)` nhân `(8, 2)` ra `(1, 2)`.
- `X @ W.T + b`: trong code mỗi mẫu nằm theo dòng nên phải chuyển vị `W`.
- `torch.allclose(..., atol=1e-6)`: `True` nếu mọi phần tử gần bằng nhau, cho phép lệch cỡ $10^{-6}$ do làm tròn.

## Dễ nhầm

- Đừng đặt ReLU sau output layer: nó chặn hết giá trị âm.
- 2 neuron là đủ để **biểu diễn** XOR, nhưng khi **huấn luyện** với đúng 2 neuron thì có lần kẹt, tùy trọng số khởi tạo. Vì vậy người ta thường dùng nhiều hơn.
- "Xấp xỉ được mọi hàm" không có nghĩa là "học được mọi hàm từ dữ liệu".
- Trong PyTorch, khi huấn luyện bài phân loại thì output layer thường để trống, không đặt Sigmoid hay Softmax, vì hàm loss đã tự làm việc đó. Chi tiết ở bài Loss function.

## Bài tiếp theo

Giờ ta theo chân một batch dữ liệu đi qua mạng và ghi lại shape ở từng bước: forward pass.

## Tham khảo

- GeeksforGeeks, [What is Perceptron](https://www.geeksforgeeks.org/deep-learning/what-is-perceptron-the-simplest-artificial-neural-network/).
- D. Smilkov, S. Carter, [TensorFlow Playground](https://playground.tensorflow.org/).
- I. Goodfellow, Y. Bengio, A. Courville, *Deep Learning*, mục 6.1 (cách giải XOR bằng 2 neuron ReLU).
- G. Cybenko, *Approximation by superpositions of a sigmoidal function*, 1989.
- M. Leshno và cộng sự, *Multilayer feedforward networks with a nonpolynomial activation function can approximate any function*, 1993.
- Code vẽ hình: `figures/mlp_figures.py`.
