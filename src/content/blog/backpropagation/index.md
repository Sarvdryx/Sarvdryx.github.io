---
title: Gradient check, computational graph và backpropagation
date: '2026-12-28'
summary: 'Tính gradient của loss theo mọi trọng số chỉ trong một lượt đi ngược: từ computational graph của một neuron, tới dạng ma trận và code PyTorch.'
lessons:
- gradient-check
- backprop
tags:
- neural network
- backpropagation
- computational graph
- autograd
- pytorch
lang: vi
---

> **Bài này trả lời:** mạng có hàng triệu trọng số, làm sao tính được đạo hàm của loss theo tất cả chúng chỉ trong một lượt?
>
> **Nên đọc trước:** Gradient, Jacobi và quy tắc móc xích, Loss function, Gradient descent và mini-batch SGD.

## Gradient số

Lấy thẳng từ định nghĩa đạo hàm: nhích một trọng số đi một chút rồi xem loss đổi bao nhiêu.

$$
\frac{\partial L}{\partial w_i} \approx \frac{L(\mathbf{w} + h\mathbf{e}_i) - L(\mathbf{w} - h\mathbf{e}_i)}{2h}.
$$

Đây là **sai phân trung tâm**, sai số cỡ $O(h^2)$. Bản một phía $\frac{L(\mathbf{w} + h\mathbf{e}_i) - L(\mathbf{w})}{h}$ có sai số $O(h)$, kém hơn.

- **Ưu:** chỉ cần tính được $L$ là làm được, gần như không thể viết sai.
- **Nhược:** mỗi trọng số tốn 2 lần forward. Mạng một triệu tham số cần hai triệu lần forward cho **một** bước cập nhật. Kết quả lại chỉ là gần đúng.

## Gradient giải tích

Dùng công thức đạo hàm. Ví dụ $L = (wx - y)^2$ thì $\frac{\partial L}{\partial w} = 2(wx - y)x$. Chính xác và nhanh, nhưng dễ viết sai.

| | Gradient số | Gradient giải tích |
|---|---|---|
| Độ chính xác | gần đúng | chính xác (trong giới hạn số thực máy tính) |
| Chi phí | $2 \times$ số tham số lần forward | cỡ vài lần forward cho **mọi** tham số |
| Dễ viết sai | không | có |
| Dùng để | kiểm tra | train |

## Gradient check

Kết hợp hai cách: train bằng gradient giải tích, nhưng dùng gradient số để kiểm tra xem mình có viết sai không. So bằng **sai số tương đối**:

$$
\text{rel} = \frac{\|g_{\text{số}} - g_{\text{giải tích}}\|}{\|g_{\text{số}}\| + \|g_{\text{giải tích}}\|}.
$$

Với `float64` và $h = 10^{-5}$, theo kinh nghiệm: dưới $10^{-7}$ là ổn, trên $10^{-2}$ thì gần như chắc chắn sai, ở giữa thì cần xem lại (đặc biệt khi mạng có ReLU, vì điểm gãy tại $0$).

![Hình 1: sai số của gradient số theo h. h quá lớn thì xấp xỉ kém, h quá nhỏ thì sai số làm tròn của máy tính lấn át. Sai phân trung tâm tốt nhất quanh 1e-5 với float64.](figures/gradcheck-h.png)

## Computational graph

Mọi biểu thức đều tách được thành các phép tính nhỏ. **Computational graph** là đồ thị có hướng, không chu trình, trong đó mỗi node là một phép tính hoặc một giá trị, mỗi cạnh cho biết kết quả nào được dùng ở đâu.

Lấy một neuron với sigmoid và loss bình phương:

$$
z = wx + b, \qquad \hat{y} = \sigma(z), \qquad L = \tfrac12(\hat{y} - y)^2.
$$

Đặt $s = wx$ thì $z = s + b$, mỗi node chỉ còn đúng một phép tính.

![Hình 2: computational graph của một neuron. Số màu xanh là giá trị tính ở chiều đi, số màu đỏ là gradient của L tính ở chiều về.](figures/backprop-graph.png)

## Backpropagation

Backprop là quy tắc móc xích áp dụng trên đồ thị, đi từ $L$ ngược về đầu. Tại mỗi node:

$$
\boxed{\text{gradient truyền xuống} = \text{gradient nhận từ phía sau} \times \text{đạo hàm cục bộ}}
$$

Mỗi node chỉ cần biết phép tính của chính nó, không cần biết cả mạng trông ra sao.

Áp dụng cho neuron ở Hình 2, đi từ $L$ ngược về.

**Qua loss và sigmoid:**

$$
\frac{\partial L}{\partial \hat{y}} = \hat{y} - y
$$

$$
\frac{\partial L}{\partial z} = \frac{\partial L}{\partial \hat{y}} \cdot \frac{\partial \hat{y}}{\partial z} = (\hat{y} - y) \cdot \sigma(z)\big(1 - \sigma(z)\big)
$$

**Qua node cộng** $z = s + b$, đạo hàm cục bộ theo cả hai nhánh đều bằng $1$:

$$
\frac{\partial L}{\partial s} = \frac{\partial L}{\partial z} \cdot \frac{\partial z}{\partial s} = \frac{\partial L}{\partial z}, \qquad \frac{\partial L}{\partial b} = \frac{\partial L}{\partial z} \cdot \frac{\partial z}{\partial b} = \frac{\partial L}{\partial z}
$$

**Qua node nhân** $s = wx$:

$$
\frac{\partial L}{\partial x} = \frac{\partial L}{\partial s} \cdot \frac{\partial s}{\partial x} = w \cdot \frac{\partial L}{\partial z}, \qquad \frac{\partial L}{\partial w} = \frac{\partial L}{\partial s} \cdot \frac{\partial s}{\partial w} = x \cdot \frac{\partial L}{\partial z}
$$

**Thay số** với $x = 2,\ w = 0{,}5,\ b = -1,\ y = 1$:

- Chiều đi: $s = 1$, $z = 0$, $\hat{y} = \sigma(0) = 0{,}5$, $L = 0{,}125$.
- Chiều về: $\frac{\partial L}{\partial \hat{y}} = -0{,}5$ và $\frac{\partial L}{\partial z} = -0{,}5 \cdot 0{,}25 = -0{,}125$, từ đó

$$
\frac{\partial L}{\partial b} = -0{,}125, \qquad \frac{\partial L}{\partial w} = 2 \cdot (-0{,}125) = -0{,}25, \qquad \frac{\partial L}{\partial x} = 0{,}5 \cdot (-0{,}125) = -0{,}0625.
$$

**Các node thường gặp:**

- Node cộng: chia nguyên gradient cho mọi nhánh.
- Node nhân: đổi chéo, nhánh này nhận gradient nhân với **giá trị của nhánh kia**.
- Node max (và ReLU): chỉ nhánh thắng nhận gradient, nhánh còn lại nhận $0$.
- Một giá trị được dùng ở nhiều chỗ: **cộng** gradient từ các chỗ đó lại. Đây chính là quy tắc móc xích nhiều biến.

Tính từ $L$ về đầu thì gradient của lớp sau được dùng lại cho lớp trước, nên chỉ một lượt là có gradient của mọi trọng số. Đổi lại, phải lưu các giá trị trung gian của chiều đi ($x$, $\hat{y}$, ...) vì đạo hàm cục bộ cần tới chúng.

## Backpropagation dạng ma trận

### Biểu diễn một lớp bằng ma trận

Neuron ở trên chỉ có một input. Với $D$ input, neuron thứ $j$ tính

$$
z_j = \sum_{d=1}^{D} x_d W_{dj} + b_j,
$$

trong đó $W_{dj}$ là trọng số nối input $d$ với neuron $j$. Xếp trọng số của mỗi neuron thành một **cột** của $W$, mỗi mẫu trong batch thành một **dòng** của $X$, ta được cả lớp trong một phép nhân:

$$
\underset{(N \times H)}{Z} = \underset{(N \times D)}{X}\ \underset{(D \times H)}{W} + \underset{(H)}{\mathbf{b}}.
$$

Phần tử $Z_{nj}$ là output của neuron $j$ với mẫu $n$.

### Quy ước shape

- $N$: số mẫu trong batch. $D$: số đặc trưng input. $H$: số neuron của hidden layer. $K$: số lớp cần phân loại.
- $dV$ là viết tắt của $\frac{\partial L}{\partial V}$. Ví dụ $dW = \frac{\partial L}{\partial W}$.
- **$dV$ luôn cùng shape với $V$**, vì mỗi phần tử của $V$ có đúng một đạo hàm riêng.

### Gradient của W, b và X

Giả sử đã có $dZ$ từ lớp phía sau. Trọng số $W_{dj}$ được dùng cho cả $N$ mẫu nên nó ảnh hưởng tới $Z_{1j}, \dots, Z_{Nj}$. Đạo hàm cục bộ là $\frac{\partial Z_{nj}}{\partial W_{dj}} = X_{nd}$. Một giá trị dùng ở nhiều chỗ thì cộng gradient lại:

$$
dW_{dj} = \sum_{n=1}^{N} X_{nd}\, dZ_{nj} = (X^\top dZ)_{dj}.
$$

Làm tương tự với $b_j$ (cộng vào cột $j$ của mọi mẫu) và $X_{nd}$ (đi vào mọi neuron), ta được:

$$
\boxed{\underset{(D \times H)}{dW} = \underset{(D \times N)}{X^\top}\ \underset{(N \times H)}{dZ}, \qquad \underset{(H)}{d\mathbf{b}} = \sum_{n=1}^{N} dZ_{n,:}, \qquad \underset{(N \times D)}{dX} = \underset{(N \times H)}{dZ}\ \underset{(H \times D)}{W^\top}}
$$

Quên công thức thì ghép theo shape: $dW$ phải là $(D \times H)$, mà từ $X$ và $dZ$ chỉ có $X^\top dZ$ ra đúng shape đó.

### Mạng 2 lớp

Áp dụng cho mạng Linear → ReLU → Linear → softmax:

$$
Z_1 = XW_1 + \mathbf{b}_1, \qquad A_1 = \mathrm{ReLU}(Z_1), \qquad Z_2 = A_1W_2 + \mathbf{b}_2.
$$

Chiều về, tính lần lượt từ trên xuống:

| Công thức | Shape |
|---|---|
| $dZ_2 = (\hat{Y} - Y)/N$ | $(N, K)$ |
| $dW_2 = A_1^\top dZ_2$ | $(H, K)$ |
| $d\mathbf{b}_2$ = tổng các dòng của $dZ_2$ | $(K)$ |
| $dA_1 = dZ_2\,W_2^\top$ | $(N, H)$ |
| $dZ_1 = dA_1 \odot \mathbb{1}(Z_1 > 0)$ | $(N, H)$ |
| $dW_1 = X^\top dZ_1$ | $(D, H)$ |
| $d\mathbf{b}_1$ = tổng các dòng của $dZ_1$ | $(H)$ |

Dòng đầu là đạo hàm của cross-entropy theo logits (đã gồm softmax), với $\hat{Y}$ là xác suất dự đoán và $Y$ là nhãn one-hot. Dòng thứ năm là ReLU: nhân **từng phần tử** ($\odot$), neuron nào tắt thì gradient bằng $0$. Phần code dưới đây viết `G2`, `G1` cho $dZ_2$, $dZ_1$.

## Code PyTorch

Viết backprop bằng tay cho mạng 2 lớp, rồi so với autograd và với gradient số. Các đoạn nối tiếp nhau, chạy lần lượt từ trên xuống.

### Thư viện và kiểu dữ liệu

**PyTorch** (`torch`) là thư viện deep learning. Kiểu dữ liệu chính là `Tensor`: mảng số nhiều chiều. Mỗi tensor có thêm hai thứ liên quan tới đạo hàm:

| Thuộc tính | Nghĩa |
|---|---|
| `requires_grad` | `True` thì PyTorch ghi lại mọi phép tính dùng tới tensor này, tức là dựng computational graph |
| `.grad` | nơi cất đạo hàm của loss theo tensor này, sau khi gọi `.backward()` |

Bộ phận làm việc ghi lại rồi tính đạo hàm đó gọi là **autograd**.

### Bắt đầu với ví dụ tính tay

```python
import torch
import torch.nn.functional as F

x = torch.tensor(2., requires_grad=True)
w = torch.tensor(0.5, requires_grad=True)
b = torch.tensor(-1., requires_grad=True)

L = 0.5 * (torch.sigmoid(w * x + b) - 1.) ** 2
L.backward()
print("L =", L.item())
print("dL/dw =", w.grad.item(), "| dL/db =", b.grad.item(), "| dL/dx =", x.grad.item())
```

Kết quả:

```text
L = 0.125
dL/dw = -0.25 | dL/db = -0.125 | dL/dx = -0.0625
```

- `torch.tensor(2.)`: tensor chứa đúng một số.
- Dòng tính `L` là forward: PyTorch vừa tính vừa ghi lại đồ thị.
- `L.backward()`: đi ngược đồ thị, điền `.grad` cho `x`, `w`, `b`.
- `.item()`: lấy con số ra khỏi tensor.

### Dữ liệu và trọng số của mạng 2 lớp

```python
torch.manual_seed(0)
torch.set_default_dtype(torch.float64)
N, D, H, K = 8, 5, 6, 3                  # mẫu, đặc trưng, neuron ẩn, lớp

X = torch.randn(N, D)
y = torch.randint(0, K, (N,))
W1 = torch.randn(D, H, requires_grad=True)
b1 = torch.zeros(H, requires_grad=True)
W2 = torch.randn(H, K, requires_grad=True)
b2 = torch.zeros(K, requires_grad=True)
```

- `torch.manual_seed(0)`: cố định số ngẫu nhiên.
- `torch.set_default_dtype(torch.float64)`: dùng số thực 64 bit thay cho 32 bit mặc định, vì gradient check cần độ chính xác cao.
- `torch.randn(N, D)`: ma trận số ngẫu nhiên từ Gaussian chuẩn. `torch.zeros(H)`: vector toàn 0.
- `torch.randint(0, K, (N,))`: `N` số nguyên từ 0 tới `K - 1`, làm nhãn.

### Forward và autograd

```python
def forward(W1, b1, W2, b2):
    Z1 = X @ W1 + b1
    A1 = torch.relu(Z1)
    Z2 = A1 @ W2 + b2
    loss = F.cross_entropy(Z2, y)
    return loss, Z1, A1, Z2

loss, Z1, A1, Z2 = forward(W1, b1, W2, b2)
loss.backward()
print("shape của W1.grad:", tuple(W1.grad.shape), "| shape của W1:", tuple(W1.shape))
```

Kết quả:

```text
shape của W1.grad: (5, 6) | shape của W1: (5, 6)
```

- `X @ W1`: nhân ma trận. `torch.relu`: hàm ReLU.
- Hàm trả về cả các kết quả trung gian `Z1`, `A1`, `Z2`, vì backprop bằng tay sẽ cần dùng lại.
- Gradient luôn **cùng shape** với tensor mà nó lấy đạo hàm theo.

### Backprop bằng tay: lớp 2

Đi từ loss ngược về. Với softmax và cross-entropy, $\partial L/\partial Z_2 = (\hat{Y} - Y)/N$:

```python
with torch.no_grad():
    G2 = (F.softmax(Z2, dim=1) - F.one_hot(y, K)) / N
    dW2 = A1.T @ G2
    db2 = G2.sum(0)
```

- `with torch.no_grad():`: trong khối này PyTorch không ghi đồ thị, vì ta đang tự tính đạo hàm.
- `F.softmax(Z2, dim=1)`: xác suất dự đoán của từng mẫu.
- `F.one_hot(y, K)`: đổi chỉ số lớp thành ma trận one-hot shape `(N, K)`.
- `A1.T @ G2`: đúng công thức gradient của lớp Linear, `(H, N)` nhân `(N, K)` ra `(H, K)`.
- `.sum(0)`: cộng dọc theo chiều 0 (theo các mẫu), vì bias được dùng chung cho mọi mẫu.

### Backprop bằng tay: lớp 1

```python
with torch.no_grad():
    G1 = (G2 @ W2.T) * (Z1 > 0)
    dW1 = X.T @ G1
    db1 = G1.sum(0)
```

- `G2 @ W2.T`: đưa gradient đi ngược qua lớp Linear 2.
- `* (Z1 > 0)`: qua ReLU. Phép so sánh cho `True`/`False`, khi nhân thì thành 1/0. Chỗ nào ReLU đã tắt thì gradient bằng 0.

### So với autograd

```python
for ten, tu_tinh, p in [("W1", dW1, W1), ("b1", db1, b1), ("W2", dW2, W2), ("b2", db2, b2)]:
    print(ten, "khớp autograd:", torch.allclose(tu_tinh, p.grad))
```

Kết quả:

```text
W1 khớp autograd: True
b1 khớp autograd: True
W2 khớp autograd: True
b2 khớp autograd: True
```

- `torch.allclose(a, b)`: `True` nếu mọi phần tử gần bằng nhau, bỏ qua sai số làm tròn.
- `for ten, tu_tinh, p in [...]`: mỗi vòng lấy một bộ ba và tách ra ba biến.

### So với gradient số

Đẩy từng phần tử của $W_1$ lên và xuống một lượng $h$, xem loss đổi bao nhiêu:

```python
def numerical_grad(W, h=1e-5):
    g = torch.zeros_like(W)
    for i in range(W.shape[0]):
        for j in range(W.shape[1]):
            E = torch.zeros_like(W)
            E[i, j] = h
            cong = forward(W + E, b1, W2, b2)[0]
            tru = forward(W - E, b1, W2, b2)[0]
            g[i, j] = (cong - tru) / (2 * h)
    return g
```

- `1e-5`: cách viết $10^{-5}$.
- `torch.zeros_like(W)`: tensor toàn 0, cùng shape và kiểu với `W`.
- `E`: ma trận chỉ có phần tử $(i, j)$ bằng $h$, để mỗi lần chỉ đẩy đúng một trọng số.
- `forward(...)[0]`: chỉ lấy giá trị đầu tiên hàm trả về, là loss.

```python
with torch.no_grad():
    num = numerical_grad(W1)
    rel = (num - dW1).norm() / (num.norm() + dW1.norm())
print("sai số tương đối nhỏ hơn 1e-7:", (rel < 1e-7).item())
```

Kết quả:

```text
sai số tương đối nhỏ hơn 1e-7: True
```

- `.norm()`: chuẩn của cả ma trận. `rel` là công thức sai số tương đối ở phần Gradient check.

### Hàm kiểm tra có sẵn

```python
def loss_theo_W1(W):
    return forward(W, b1, W2, b2)[0]

print("gradcheck:", torch.autograd.gradcheck(loss_theo_W1, (W1,)))
torch.set_default_dtype(torch.float32)   # trả lại mặc định
```

Kết quả:

```text
gradcheck: True
```

- `torch.autograd.gradcheck(ham, (input,))`: PyTorch tự làm đúng việc ở trên, so autograd với gradient số của `ham`. `(W1,)` là tuple một phần tử, phải có dấu phẩy.

## Dễ nhầm

- `loss.backward()` **cộng dồn** vào `.grad`. Quên `optimizer.zero_grad()` thì gradient của batch này lẫn với batch trước.
- Backprop chỉ **tính** gradient. Việc **cập nhật** trọng số là của optimizer.
- Gradient check phải dùng `float64` và tắt dropout. Với `float32`, sai số làm tròn đủ lớn để báo sai oan.
- Gọi `.detach()`, `.item()` hoặc chuyển sang NumPy giữa chừng là cắt đứt đồ thị, các trọng số phía trước không nhận được gradient.

## Bài tiếp theo

Đã có gradient, bước còn lại là dùng nó sao cho hiệu quả. Cụm sau bắt đầu với các optimizer.

## Tham khảo

- D. Rumelhart, G. Hinton, R. Williams, *Learning representations by back-propagating errors*, 1986.
- CS231n, Backpropagation, Intuitions: https://cs231n.github.io/optimization-2/
- CS231n, Gradient checks: https://cs231n.github.io/neural-networks-3/
- Code vẽ hình: `figures/backprop_figures.py`.
