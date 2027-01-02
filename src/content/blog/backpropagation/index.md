---
title: Gradient check, computational graph và backpropagation
date: '2026-12-28'
summary: 'Tính gradient của loss theo mọi trọng số chỉ trong một lượt đi ngược: từ computational graph của một neuron, tới dạng ma trận.'
lessons:
- backprop
tags:
- neural network
- backpropagation
- computational graph
- autograd
lang: vi
---

> **Bài này trả lời:** mạng có hàng triệu trọng số, làm sao tính được đạo hàm của loss theo tất cả chúng chỉ trong một lượt?
>
> **Nên đọc trước:** [Gradient, Jacobi và quy tắc móc xích](/blog/gradient/), [Loss function](/blog/loss-functions/), [Gradient descent và mini-batch SGD](/blog/gradient-descent/).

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

Dòng đầu là đạo hàm của cross-entropy theo logits (đã gồm softmax), với $\hat{Y}$ là xác suất dự đoán và $Y$ là nhãn one-hot. Dòng thứ năm là ReLU: nhân **từng phần tử** ($\odot$), neuron nào tắt thì gradient bằng $0$.

## Dễ nhầm

- `loss.backward()` **cộng dồn** vào `.grad`. Quên `optimizer.zero_grad()` thì gradient của batch này lẫn với batch trước.
- Backprop chỉ **tính** gradient. Việc **cập nhật** trọng số là của optimizer.
- Gradient check phải dùng `float64` và tắt dropout. Với `float32`, sai số làm tròn đủ lớn để báo sai oan.
- Gọi `.detach()`, `.item()` hoặc chuyển sang NumPy giữa chừng là cắt đứt đồ thị, các trọng số phía trước không nhận được gradient.

## Bài tiếp theo

Đã có gradient, bước còn lại là dùng nó sao cho hiệu quả. Cụm sau bắt đầu với [các optimizer](/blog/optimizers/).

## Tham khảo

- D. Rumelhart, G. Hinton, R. Williams, *Learning representations by back-propagating errors*, 1986.
- CS231n, Backpropagation, Intuitions: https://cs231n.github.io/optimization-2/
- CS231n, Gradient checks: https://cs231n.github.io/neural-networks-3/
