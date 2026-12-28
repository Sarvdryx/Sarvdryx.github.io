---
title: 'Loss function: MSE, BCE, BCE on logits và cross-entropy'
date: '2026-12-27'
summary: 'Bài toán nào dùng loss nào: MSE, BCE, BCE on logits và cross-entropy, kèm gradient, ví dụ tính tay và các lỗi hay gặp.'
lessons:
- loss-functions
tags:
- neural network
- loss function
- cross-entropy
- pytorch
lang: vi
---

> **Bài này trả lời:** bài toán nào thì dùng loss nào, và "on logits" khác gì bản thường?
>
> **Nên đọc trước:** MLE (nguồn gốc của các công thức), Cross-entropy.

Mạng đã cho ra dự đoán, giờ cần một con số để biết dự đoán đó sai đến đâu. Các công thức trong bài đều đã xuất hiện ở bài MLE. Lần này ta nhìn chúng ở góc độ sử dụng: gradient ra sao, tính thế nào cho an toàn và khi nào dùng cái nào.

## Loss dùng để làm gì

Loss $L(\hat{y}, y)$ là **một số** cho biết dự đoán tệ đến đâu. Nó phải vừa phản ánh đúng mục tiêu, vừa có gradient tốt để mạng học được. Accuracy không dùng làm loss được: trọng số nhích một chút thì accuracy thường không đổi, nên gradient bằng $0$ gần như khắp nơi.

Loss của cả batch là trung bình trên các mẫu: $\mathcal{L} = \frac1N\sum_{i=1}^{N} L_i$.

## MSE: cho hồi quy

$$
\mathcal{L}_{\text{MSE}} = \frac1N\sum_{i=1}^{N}(\hat{y}_i - y_i)^2, \qquad \frac{\partial L_i}{\partial \hat{y}_i} = 2(\hat{y}_i - y_i).
$$

- Sai gấp đôi thì phạt gấp bốn, nên **nhạy với điểm ngoại lai**. Nếu dữ liệu có nhiều điểm lạ thì thử MAE hoặc Huber.
- Gradient nhỏ dần khi gần đúng, nên hội tụ êm.

## BCE: cho phân loại hai lớp

$y \in \{0, 1\}$, $\hat{y} = \sigma(z)$ là xác suất thuộc lớp $1$:

$$
L_{\text{BCE}} = -\big[y\log\hat{y} + (1-y)\log(1-\hat{y})\big].
$$

Chỉ một trong hai số hạng hoạt động: $y = 1$ thì còn $-\log\hat{y}$, $y = 0$ thì còn $-\log(1 - \hat{y})$.

**Gradient theo logit $z$.** Áp quy tắc móc xích:

$$
\frac{\partial L}{\partial z} = \underbrace{\frac{\hat{y} - y}{\hat{y}(1 - \hat{y})}}_{\partial L/\partial\hat{y}} \cdot \underbrace{\hat{y}(1 - \hat{y})}_{\sigma'(z)} = \boxed{\hat{y} - y}
$$

Thừa số $\sigma'(z)$ gây bão hòa bị triệt tiêu hoàn toàn. Đoán càng sai thì gradient càng lớn, đây là lý do chính để dùng BCE thay cho MSE khi phân loại.

![Hình 1: nhãn đúng là 1. Trái là loss theo logit z, phải là độ lớn của gradient theo z. Khi mô hình sai nặng (z rất âm), gradient của MSE kết hợp sigmoid gần như bằng 0, còn của BCE vẫn gần 1.](figures/loss-bce-vs-mse.png)

## BCE on logits: cùng công thức, tính an toàn hơn

Vấn đề nằm ở số học. Với `float32`, khi $z = 20$ thì $\sigma(z)$ bị làm tròn thành đúng $1$. Nếu nhãn là $0$, ta phải tính $\log(1 - 1) = \log 0 = -\infty$.

Cách sửa là gộp sigmoid vào log rồi rút gọn trên giấy trước khi tính:

$$
L = -y\log\sigma(z) - (1-y)\log(1 - \sigma(z)) = \boxed{\max(z, 0) - zy + \log\left(1 + e^{-|z|}\right)}
$$

Số mũ luôn không dương nên không bao giờ tràn, và không còn $\log 0$. Đây là thứ `nn.BCEWithLogitsLoss` làm.

**Quy tắc:** mạng cho ra logit (không có sigmoid ở cuối) rồi dùng `BCEWithLogitsLoss`. Chỉ gọi `torch.sigmoid` khi cần đọc xác suất lúc dự đoán.

## Cross-entropy: cho phân loại K lớp

Mạng cho ra $K$ logit $\mathbf{z}$, softmax đổi thành xác suất, $c$ là lớp đúng:

$$
L_{\text{CE}} = -\log\frac{e^{z_c}}{\sum_j e^{z_j}} = -z_c + \log\sum_{j=1}^{K}e^{z_j}.
$$

**Gradient theo logit** cũng gọn y như BCE:

$$
\frac{\partial L}{\partial z_k} = \hat{y}_k - y_k, \qquad y_k = \begin{cases}1 & k = c\\0 & k \ne c\end{cases}
$$

Logit của lớp đúng được đẩy lên, các lớp còn lại bị kéo xuống theo đúng tỉ lệ xác suất mà mô hình đang gán nhầm cho chúng. Tổng các gradient theo $k$ bằng $0$.

**Ví dụ tính tay.** $\mathbf{z} = (2, 1, 0)$, lớp đúng là lớp đầu tiên:

- $e^{\mathbf{z}} \approx (7{,}389;\ 2{,}718;\ 1)$, tổng $11{,}107$.
- Softmax: $(0{,}665;\ 0{,}245;\ 0{,}090)$.
- Loss: $-\ln 0{,}665 \approx 0{,}408$.
- Gradient: $(-0{,}335;\ 0{,}245;\ 0{,}090)$.

## Chọn loss nào

| Bài toán | Lớp cuối của mạng | Loss trong PyTorch | Nhãn |
|---|---|---|---|
| Hồi quy | $1$ (hoặc nhiều) số thực | `nn.MSELoss` | số thực, cùng shape với output |
| Hai lớp | $1$ logit | `nn.BCEWithLogitsLoss` | `float`, cùng shape với output |
| $K$ lớp, chọn đúng một | $K$ logit | `nn.CrossEntropyLoss` | `long`, shape $(N,)$, là chỉ số lớp |
| Nhiều nhãn cùng lúc | $K$ logit | `nn.BCEWithLogitsLoss` | `float`, shape $(N, K)$ |

Dòng cuối hay bị quên: một ảnh vừa có "mèo" vừa có "ghế" thì các xác suất không cần cộng lại bằng $1$, nên dùng $K$ sigmoid độc lập chứ không phải softmax.

**Kiểm tra nhanh lúc mới train.** Mô hình $K$ lớp chưa học gì thì loss phải gần $\ln K$, ví dụ 10 lớp là khoảng $2{,}30$. Nếu bước đầu tiên đã ra $7{,}8$ thì mô hình đang rất tự tin mà sai, thường do trọng số khởi tạo quá lớn, input chưa chuẩn hóa hoặc nhãn bị lệch.

## Code PyTorch

Các đoạn dưới đây nối tiếp nhau, chạy lần lượt từ trên xuống.

### Thư viện và kiểu dữ liệu

**PyTorch** (`torch`) là thư viện deep learning. Kiểu dữ liệu chính là `Tensor`: mảng số nhiều chiều, tự tính được đạo hàm. Các hàm loss nằm trong `torch.nn.functional`, thường viết tắt là `F`.

Kiểu của **nhãn** là chỗ hay sai nhất:

| Loss | Shape của logit | Shape của nhãn | Kiểu của nhãn |
|---|---|---|---|
| `F.mse_loss` | bất kỳ | giống dự đoán | số thực |
| `F.binary_cross_entropy_with_logits` | bất kỳ | giống logit | số thực, 0. hoặc 1. |
| `F.cross_entropy` | `(N, K)` | `(N,)` | số nguyên `int64`, là **chỉ số lớp** |

### Cross-entropy: so với tính tay

```python
import torch
import torch.nn.functional as F

z = torch.tensor([[2., 1., 0.]], requires_grad=True)   # 1 mẫu, 3 lớp
target = torch.tensor([0])                             # lớp đúng là lớp 0

y_hat = F.softmax(z, dim=1)
loss = F.cross_entropy(z, target)
print("softmax:", y_hat.detach())
print("loss   :", loss.item())
print("-ln y_hat của lớp đúng:", -torch.log(y_hat[0, 0]).item())
```

Kết quả:

```text
softmax: tensor([[0.6652, 0.2447, 0.0900]])
loss   : 0.40760594606399536
-ln y_hat của lớp đúng: 0.40760597586631775
```

- `requires_grad=True`: ta sẽ cần đạo hàm theo `z`.
- `F.softmax(z, dim=1)`: softmax dọc theo chiều 1, tức là trên các lớp của **từng mẫu**.
- `F.cross_entropy(z, target)`: nhận thẳng **logit**, tự làm softmax bên trong.
- `.detach()`: lấy giá trị ra mà bỏ phần theo dõi đạo hàm, để in cho gọn. `.item()` lấy một con số.

Hai con số cuối chỉ lệch nhau ở chữ số thập phân thứ 8, đó là sai số làm tròn của `float32`.

### Gradient của cross-entropy

```python
loss.backward()
one_hot = F.one_hot(target, num_classes=3)
print("autograd     :", z.grad)
print("y_hat - y    :", (y_hat - one_hot).detach())
```

Kết quả:

```text
autograd     : tensor([[-0.3348,  0.2447,  0.0900]])
y_hat - y    : tensor([[-0.3348,  0.2447,  0.0900]])
```

- `loss.backward()`: tính đạo hàm của loss, cất vào `z.grad`.
- `F.one_hot(target, num_classes=3)`: đổi chỉ số lớp `0` thành vector `[1, 0, 0]`.

Hai dòng bằng nhau, đúng công thức gọn $\hat{\mathbf{y}} - \mathbf{y}$.

### BCE: vì sao phải dùng bản "with logits"

Thử với logit lớn, nhãn 0. Đáp án đúng gần bằng chính logit:

```python
z = torch.tensor([20., 200.])
y = torch.tensor([0., 0.])

y_hat = torch.sigmoid(z)
naive = -(y * torch.log(y_hat) + (1 - y) * torch.log(1 - y_hat))
print("sigmoid      :", y_hat)
print("BCE tự viết  :", naive)
print("with_logits  :", F.binary_cross_entropy_with_logits(z, y, reduction="none"))
```

Kết quả:

```text
sigmoid      : tensor([1., 1.])
BCE tự viết  : tensor([inf, inf])
with_logits  : tensor([ 20., 200.])
```

- `torch.log`: logarit tự nhiên, áp lên từng phần tử.
- `reduction="none"`: trả về loss của từng mẫu. Mặc định là `"mean"`, lấy trung bình cả batch.
- `inf`: vô cực. Sigmoid bị làm tròn thành đúng 1, nên `log(1 - 1)` là $\log 0$.

Bản `with_logits` dùng công thức gọn ở trên, viết lại chỉ một dòng:

```python
print(z.clamp(min=0) - z * y + torch.log1p(torch.exp(-z.abs())))
```

Kết quả:

```text
tensor([ 20., 200.])
```

- `.clamp(min=0)`: $\max(z, 0)$.
- `torch.log1p(a)`: tính $\ln(1 + a)$, chính xác hơn `torch.log(1 + a)` khi `a` rất nhỏ.
- `.abs()`: trị tuyệt đối.

### Lỗi hay gặp: áp softmax hai lần

```python
z = torch.tensor([[10., 0., 0.]])          # rất tự tin vào lớp 0, và đúng
print("đúng cách    :", F.cross_entropy(z, target).item())
print("softmax thừa :", F.cross_entropy(F.softmax(z, dim=1), target).item())
```

Kết quả:

```text
đúng cách    : 9.083335316972807e-05
softmax thừa : 0.5515024662017822
```

`9.08e-05` là $9{,}08 \cdot 10^{-5}$, gần như bằng 0. Cả hai dòng đều chạy, không báo lỗi. Nhưng ở dòng sau, mô hình đã rất chắc chắn và đúng mà vì softmax thừa nên loss vẫn kẹt ở mức cao và không thể về $0$.

## Dễ nhầm

- `nn.CrossEntropyLoss` nhận **logit**. `nn.NLLLoss` nhận **log-xác suất**. `nn.BCELoss` nhận **xác suất**. Truyền sai loại vẫn có thể chạy.
- Với segmentation, logits có shape $(N, K, H, W)$ và nhãn $(N, H, W)$: chiều lớp luôn đứng thứ hai.
- Loss thấp chưa chắc là mô hình tốt. Dữ liệu có 1% mẫu dương mà mô hình luôn đoán $0{,}01$ thì BCE chỉ khoảng $0{,}056$, dù nó không tìm ra mẫu dương nào. Lúc này nên thêm `pos_weight` và đánh giá bằng precision/recall.
- So loss giữa hai lần chạy chỉ có nghĩa khi cùng `reduction`, cùng số lớp và cùng cấu hình label smoothing.

## Bài tiếp theo

Có loss rồi thì cần biết dùng nó để cập nhật trọng số ra sao. Bắt đầu với mô hình một lớp: gradient của softmax, rồi gradient descent và mini-batch SGD. Sau đó mới tới cách tính gradient cho mạng nhiều lớp: backpropagation.

## Tham khảo

- Tài liệu PyTorch: `BCEWithLogitsLoss`, `CrossEntropyLoss`.
- CS231n, [Linear Classification](https://cs231n.github.io/linear-classify/).
- Code vẽ hình: `figures/loss_figures.py`.
