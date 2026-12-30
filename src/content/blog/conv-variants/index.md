---
title: 'Các biến thể của convolution: 1×1, grouped, depthwise, dilated, transposed'
date: '2026-12-30'
summary: 'Năm biến thể của lớp tích chập: định nghĩa, tác dụng, cách tính kích thước và số trọng số, kèm ví dụ tính tay và ví dụ áp dụng cho từng loại.'
lessons:
- conv-1x1
tags:
- CNN
- convolution
- conv 1x1
- grouped convolution
- depthwise convolution
- dilated convolution
- transposed convolution
- pytorch
lang: vi
---

> **Bài này trả lời:** mỗi biến thể của lớp tích chập khác lớp thường ở đâu, dùng để làm gì, và tốn bao nhiêu trọng số?
>
> **Nên đọc trước:** Convolution, parameter sharing, pooling và receptive field.

## Convolution thường

Một lớp tích chập thường làm hai việc trong cùng một phép tính:

- **Nhìn vùng lân cận:** mỗi giá trị ra được tính từ một vùng $F \times F$ của đầu vào.
- **Trộn kênh:** nhân lọc trải hết $D_{in}$ kênh, nên giá trị ra gộp thông tin của mọi kênh vào.

Mỗi biến thể trong bài thay đổi cách nhìn vùng lân cận, cách trộn kênh, hoặc kích thước đầu ra. Để so sánh chúng, ta dùng hai con số.

**Số trọng số.** Mỗi nhân lọc có $F \cdot F \cdot D_{in}$ trọng số, và có $K$ nhân lọc:

$$
\text{trọng số} = F \cdot F \cdot D_{in} \cdot K.
$$

Bài này bỏ qua $K$ bias vì chúng rất ít so với trọng số.

**Số phép nhân cộng.** Một phép nhân cộng (multiply-add, viết tắt MAdd hoặc MAC) là nhân một trọng số với một giá trị vào rồi cộng vào tổng. Mỗi trọng số được dùng một lần ở mỗi vị trí của feature map ra, nên với feature map ra cỡ $H \times W$:

$$
\text{phép nhân cộng} = \text{trọng số} \times H \times W.
$$

Ví dụ ảnh $32 \times 32 \times 3$ qua 10 nhân lọc $5 \times 5$, stride 1, padding 2. Đầu ra là $32 \times 32 \times 10$.

- Trọng số: $5 \cdot 5 \cdot 3 \cdot 10 = 750$.
- Phép nhân cộng: $750 \cdot 32 \cdot 32 = 768\,000$.

Số trọng số cho biết mạng tốn bao nhiêu bộ nhớ để lưu, số phép nhân cộng cho biết khối lượng tính toán. Lớp này ít trọng số nhưng vẫn cần nhiều phép tính, vì nhân lọc phải trượt qua 1024 vị trí.

**Hàm dùng chung cho các đoạn code bên dưới.** `torch.nn` chứa các lớp mạng. Ảnh trong PyTorch có dạng `(N, C, H, W)`: số ảnh, số kênh, chiều cao, chiều rộng.

```python
import torch
from torch import nn
import torch.nn.functional as F

def cost(layer, x):
    weights = sum(p.numel() for p in layer.parameters())
    out = layer(x)
    macs = weights * out.shape[2] * out.shape[3]
    return tuple(out.shape), weights, macs

x = torch.zeros(1, 3, 32, 32)
print(cost(nn.Conv2d(3, 10, kernel_size=5, padding=2, bias=False), x))
```

Kết quả:

```text
((1, 10, 32, 32), 750, 768000)
```

- `nn.Conv2d(3, 10, kernel_size=5, padding=2, bias=False)`: 3 kênh vào, 10 kênh ra, nhân lọc $5 \times 5$, không có bias.
- `p.numel()`: số phần tử của một tensor tham số.
- `out.shape[2]`, `out.shape[3]`: chiều cao và chiều rộng của đầu ra.
- `torch.nn.functional` (viết tắt `F`) chứa các phép tính dạng hàm, ta tự đưa trọng số vào. Các phần sau dùng nó để kiểm tra ví dụ tính tay.

## Convolution 1x1

### Định nghĩa

Conv $1 \times 1$ là lớp tích chập có $F = 1$. Mỗi nhân lọc có kích thước $1 \times 1 \times D_{in}$, tức là mỗi kênh vào có đúng một trọng số. Tại mỗi pixel, nhân lọc lấy tổng có trọng số của $D_{in}$ kênh ở pixel đó, không nhìn sang pixel bên cạnh.

![Hình 1: conv 1x1 với 3 kênh vào và 2 nhân lọc. Mỗi ô ra chỉ phụ thuộc vào các ô cùng vị trí trên 3 kênh vào. Mỗi nhân lọc tạo một kênh ra. Nguồn: Dive into Deep Learning (d2l.ai), CC BY-SA 4.0.](figures/conv-1x1-d2l.png)

**Công thức.** Với stride 1 và padding 0:

- Kích thước: $H \times W \times D_{in}$ thành $H \times W \times K$. Chiều cao và chiều rộng giữ nguyên.
- Trọng số: $1 \cdot 1 \cdot D_{in} \cdot K = D_{in} \cdot K$.

**Ví dụ tính tay.** Một pixel có 3 kênh với giá trị $(2, 1, 3)$, đi qua hai nhân lọc:

- Nhân lọc $(1, 0, 1)$: $2 \cdot 1 + 1 \cdot 0 + 3 \cdot 1 = 5$.
- Nhân lọc $(-1, 2, 0)$: $2 \cdot (-1) + 1 \cdot 2 + 3 \cdot 0 = 0$.

Pixel này từ 3 kênh còn 2 kênh: $(5, 0)$. Mọi pixel khác cũng được tính với đúng hai nhân lọc đó.

### Tác dụng

- **Trộn kênh:** tạo ra kênh mới bằng cách kết hợp các kênh cũ. Ví dụ một kênh báo "có cạnh ngang", một kênh báo "có cạnh dọc". Kênh mới cộng hai kênh này sẽ có giá trị lớn ở chỗ có cả hai, như góc vuông.
- **Đổi số kênh** mà không đổi chiều cao và chiều rộng. Đây là cách dùng nhiều nhất: giảm số kênh trước một lớp đắt tiền, hoặc tăng số kênh trở lại.
- **Thêm phi tuyến:** đặt ReLU sau conv $1 \times 1$ thì mạng có thêm một bước phi tuyến với chi phí thấp.

### Ví dụ áp dụng

**Giảm kênh trước một lớp $5 \times 5$.** Cần biến feature map $28 \times 28 \times 192$ thành $28 \times 28 \times 32$ bằng nhân lọc $5 \times 5$. So sánh hai cách:

| Cách làm | Trọng số | Phép nhân cộng |
|---|---|---|
| conv $5 \times 5$, 192 → 32 kênh | $5 \cdot 5 \cdot 192 \cdot 32 = 153\,600$ | 120,4 triệu |
| conv $1 \times 1$, 192 → 16, rồi conv $5 \times 5$, 16 → 32 | $192 \cdot 16 + 5 \cdot 5 \cdot 16 \cdot 32 = 15\,872$ | 12,4 triệu |

Kích thước ra như nhau, nhưng cách hai cần ít hơn khoảng 10 lần, vì lớp $5 \times 5$ chỉ còn phải xử lý 16 kênh. Lớp giữa hẹp hơn hai đầu nên cách này gọi là **bottleneck** (nút cổ chai). Đổi lại, 192 kênh bị nén còn 16 nên có thể mất bớt thông tin.

Bạn sẽ gặp cách làm này ở Inception (bài VGG và Inception) và ở các phiên bản sâu của ResNet.

**Kiểm chứng bằng PyTorch.**

```python
pixel = torch.tensor([2., 1., 3.]).reshape(1, 3, 1, 1)
filters = torch.tensor([[1., 0., 1.], [-1., 2., 0.]]).reshape(2, 3, 1, 1)
print("ví dụ tính tay:", F.conv2d(pixel, filters).flatten().tolist())

x = torch.zeros(1, 192, 28, 28)
direct = nn.Conv2d(192, 32, 5, padding=2, bias=False)
bottleneck = nn.Sequential(nn.Conv2d(192, 16, 1, bias=False), nn.ReLU(),
                           nn.Conv2d(16, 32, 5, padding=2, bias=False))
print("trực tiếp:  ", cost(direct, x))
print("có conv 1x1:", cost(bottleneck, x))
```

Kết quả:

```text
ví dụ tính tay: [5.0, 0.0]
trực tiếp:   ((1, 32, 28, 28), 153600, 120422400)
có conv 1x1: ((1, 32, 28, 28), 15872, 12443648)
```

- `F.conv2d(input, weight)`: tích chập với trọng số cho trước. `weight` có dạng `(số nhân lọc, số kênh mỗi nhân lọc, cao, rộng)`.
- `nn.Sequential(...)`: chạy các lớp lần lượt. Hàm `cost` dùng được cho cả khối này vì mọi lớp đều giữ cỡ $28 \times 28$.

## Grouped convolution

### Định nghĩa

Grouped convolution chia các kênh vào thành $G$ nhóm bằng nhau, và chia $K$ nhân lọc thành $G$ nhóm. Nhóm nhân lọc thứ $g$ chỉ nhìn nhóm kênh thứ $g$. Kết quả của các nhóm được xếp lại theo chiều kênh. Khi $G = 1$, ta có conv thường.

![Hình 2: conv thường và grouped convolution với 2 nhóm, cùng 4 kênh vào và 4 kênh ra. Bên phải, nhân lọc xanh chỉ nhìn kênh xanh, nhân lọc cam chỉ nhìn kênh cam.](figures/conv-grouped.png)

**Công thức.** Mỗi nhân lọc chỉ còn dày $D_{in}/G$ kênh, số nhân lọc vẫn là $K$:

$$
\text{trọng số} = F \cdot F \cdot \frac{D_{in}}{G} \cdot K.
$$

Cả trọng số và phép nhân cộng đều giảm $G$ lần. Kích thước đầu ra tính như conv thường. $D_{in}$ và $K$ đều phải chia hết cho $G$.

**Ví dụ tính tay.** Như hình 2: 4 kênh vào, 4 nhân lọc $3 \times 3$.

- Conv thường: mỗi nhân lọc $3 \cdot 3 \cdot 4 = 36$ trọng số, tổng $4 \cdot 36 = 144$.
- $G = 2$: mỗi nhân lọc $3 \cdot 3 \cdot 2 = 18$ trọng số, tổng $4 \cdot 18 = 72$. Kênh ra 1 và 2 chỉ phụ thuộc kênh vào 1 và 2, kênh ra 3 và 4 chỉ phụ thuộc kênh vào 3 và 4.

### Tác dụng

- **Giảm trọng số và phép tính $G$ lần** mà vẫn giữ số kênh vào và số kênh ra.
- **Dùng được nhiều kênh hơn với cùng chi phí**, vì phần tiết kiệm có thể dành để tăng số kênh.
- **Chia việc cho nhiều thiết bị:** các nhóm độc lập nên có thể tính ở những GPU khác nhau.

Cái giá là **các nhóm không trao đổi thông tin**. Kênh ra của nhóm 1 không biết gì về kênh vào của nhóm 2. Vì vậy sau grouped convolution thường có một conv $1 \times 1$ để trộn các nhóm lại.

### Ví dụ áp dụng

**Lớp tích chập thứ hai của AlexNet.** AlexNet là mạng năm 2012, được train trên hai GPU vì một GPU không đủ bộ nhớ. Lớp này nhận 96 kênh, có 256 nhân lọc $5 \times 5$ và chia làm 2 nhóm, mỗi GPU giữ một nhóm:

- Không chia nhóm: $5 \cdot 5 \cdot 96 \cdot 256 = 614\,400$ trọng số.
- Chia 2 nhóm: $5 \cdot 5 \cdot 48 \cdot 256 = 307\,200$ trọng số.

Bạn sẽ gặp mạng này ở bài LeNet-5 và AlexNet. Về sau, ResNeXt dùng 32 nhóm với mục đích khác là tăng độ chính xác mà không tăng chi phí, xem bài ResNeXt, DenseNet và SE-Net.

**Kiểm chứng bằng PyTorch.** Tham số `groups` là số nhóm. Đoạn dưới đổi riêng kênh vào thứ 4 rồi xem kênh ra nào thay đổi.

```python
print("AlexNet, 1 nhóm:", nn.Conv2d(96, 256, 5, bias=False).weight.numel())
print("AlexNet, 2 nhóm:", nn.Conv2d(96, 256, 5, groups=2, bias=False).weight.numel())

torch.manual_seed(0)
x = torch.randn(1, 4, 8, 8)
x2 = x.clone()
x2[:, 3] += 1                                   # chỉ đổi kênh vào thứ 4
for g in (1, 2):
    conv = nn.Conv2d(4, 4, 3, groups=g, bias=False)
    changed = (conv(x) - conv(x2)).abs().amax(dim=(0, 2, 3)) > 1e-4
    print(f"groups={g}: weight {tuple(conv.weight.shape)}, kênh ra thay đổi: {changed.tolist()}")
```

Kết quả:

```text
AlexNet, 1 nhóm: 614400
AlexNet, 2 nhóm: 307200
groups=1: weight (4, 4, 3, 3), kênh ra thay đổi: [True, True, True, True]
groups=2: weight (4, 2, 3, 3), kênh ra thay đổi: [False, False, True, True]
```

- `x2[:, 3] += 1`: cộng 1 vào mọi pixel của kênh có chỉ số 3, tức là kênh thứ 4.
- `amax(dim=(0, 2, 3))`: lấy giá trị lớn nhất theo mọi chiều trừ chiều kênh, còn lại một số cho mỗi kênh.
- Với `groups=2`, số thứ hai của `weight.shape` là 2 chứ không phải 4: mỗi nhân lọc chỉ dày 2 kênh.

## Depthwise và depthwise separable convolution

### Định nghĩa

**Depthwise convolution** là grouped convolution chia tới mức tối đa: số nhóm bằng số kênh vào, $G = D_{in}$, và $K = D_{in}$. Mỗi kênh có một nhân lọc $F \times F$ riêng và cho ra một kênh.

**Depthwise separable convolution** là hai lớp nối tiếp, chia hai việc của conv thường thành hai bước:

1. **Depthwise** $F \times F$: nhìn vùng lân cận trong từng kênh, không trộn kênh.
2. **Pointwise**, tên khác của conv $1 \times 1$: trộn các kênh tại từng pixel, không nhìn lân cận.

![Hình 3: depthwise separable convolution với 3 kênh vào và 4 kênh ra. Bước 1, mỗi kênh đi qua một nhân lọc riêng. Bước 2, bốn nhân lọc 1x1 trộn cả ba kênh.](figures/conv-depthwise-separable.png)

**Công thức.**

| | Trọng số |
|---|---|
| Conv thường | $F^2 \cdot D_{in} \cdot K$ |
| Depthwise | $F^2 \cdot D_{in}$ |
| Depthwise separable | $F^2 \cdot D_{in} + D_{in} \cdot K$ |

Chia dòng cuối cho dòng đầu:

$$
\frac{F^2 D_{in} + D_{in} K}{F^2 D_{in} K} = \frac{1}{K} + \frac{1}{F^2}.
$$

Với $F = 3$ và $K$ lớn, tỉ số gần bằng $1/9$. Khi stride bằng 1, cả hai bước có cùng $H \times W$ nên phép nhân cộng cũng giảm theo tỉ số này. Kích thước đầu ra tính như conv thường.

**Ví dụ tính tay.** Một vùng $2 \times 2$ có hai kênh, mỗi kênh một nhân lọc:

$$
\text{kênh 1: } \begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} \text{ với } \begin{bmatrix} 1 & 0 \\ 0 & 1 \end{bmatrix} \to 1 + 4 = 5, \qquad \text{kênh 2: } \begin{bmatrix} 0 & 1 \\ 2 & 1 \end{bmatrix} \text{ với } \begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix} \to 0 + 1 + 2 + 1 = 4.
$$

- Depthwise dừng ở đây và giữ hai kênh riêng: $(5, 4)$. Conv thường sẽ cộng luôn thành một số là 9.
- Pointwise với hai nhân lọc $(1, -1)$ và $(2, 1)$ trộn hai kênh: $5 - 4 = 1$ và $2 \cdot 5 + 4 = 14$. Đầu ra là $(1, 14)$.

### Tác dụng

- **Depthwise** cho mỗi kênh nhìn vùng lân cận với chi phí rất thấp.
- **Depthwise separable** thay được conv thường với cùng kích thước vào và ra. Với nhân lọc $3 \times 3$, nó rẻ hơn khoảng 8 đến 9 lần khi số kênh ra đủ lớn.

Hai lớp này không tương đương với một conv thường. Trong conv thường, mỗi cặp kênh vào và kênh ra có một nhân lọc $F \times F$ riêng. Ở đây mọi kênh ra dùng chung các bản đồ của bước depthwise, nên khả năng biểu diễn kém hơn.

### Ví dụ áp dụng

**CNN chạy trên điện thoại.** MobileNet là họ mạng thiết kế cho thiết bị yếu. Nó dùng depthwise separable convolution thay cho hầu hết lớp conv thường. Xét một lớp $3 \times 3$ nhận $28 \times 28 \times 64$ và cho ra $28 \times 28 \times 128$:

| | Trọng số | Phép nhân cộng |
|---|---|---|
| Conv thường | $9 \cdot 64 \cdot 128 = 73\,728$ | 57,8 triệu |
| Bước depthwise | $9 \cdot 64 = 576$ | 0,45 triệu |
| Bước pointwise | $64 \cdot 128 = 8\,192$ | 6,42 triệu |
| Tổng hai bước | $8\,768$ | 6,87 triệu |

Tổng hai bước chỉ bằng khoảng 12% conv thường. Gần như toàn bộ chi phí còn lại nằm ở bước pointwise. Bạn sẽ gặp lại khối này ở bài MobileNet và EfficientNet.

**Kiểm chứng bằng PyTorch.**

```python
patch = torch.tensor([[[1., 2.], [3., 4.]], [[0., 1.], [2., 1.]]])[None]              # (1, 2, 2, 2)
dw_filters = torch.tensor([[[[1., 0.], [0., 1.]]], [[[1., 1.], [1., 1.]]]])           # (2, 1, 2, 2)
pw_filters = torch.tensor([[1., -1.], [2., 1.]]).reshape(2, 2, 1, 1)
h = F.conv2d(patch, dw_filters, groups=2)
print("depthwise:", h.flatten().tolist(), "| pointwise:", F.conv2d(h, pw_filters).flatten().tolist())

x = torch.zeros(1, 64, 28, 28)
standard = nn.Conv2d(64, 128, 3, padding=1, bias=False)
separable = nn.Sequential(nn.Conv2d(64, 64, 3, padding=1, groups=64, bias=False),     # depthwise
                          nn.Conv2d(64, 128, 1, bias=False))                          # pointwise
a, b = cost(standard, x), cost(separable, x)
print("thường:   ", a)
print("separable:", b)
print(f"tỉ số: {b[1] / a[1]:.4f} | công thức: {1 / 128 + 1 / 9:.4f}")
```

Kết quả:

```text
depthwise: [5.0, 4.0] | pointwise: [1.0, 14.0]
thường:    ((1, 128, 28, 28), 73728, 57802752)
separable: ((1, 128, 28, 28), 8768, 6874112)
tỉ số: 0.1189 | công thức: 0.1189
```

- PyTorch không có lớp depthwise riêng. Ta dùng `nn.Conv2d` với `groups` bằng số kênh vào.
- `[None]`: thêm chiều `N` ở đầu.

## Dilated convolution

### Định nghĩa

Dilated convolution (còn gọi là atrous convolution) đặt các trọng số của nhân lọc cách nhau $d$ pixel thay vì nằm sát nhau. Số $d$ gọi là **dilation rate** (độ giãn). Nhân lọc nhìn vùng rộng hơn, còn số trọng số không đổi.

![Hình 4: nhân lọc 3x3 với độ giãn 1, 2 và 3. Ô đậm là pixel được nhân với trọng số, ô nhạt nằm trong vùng phủ nhưng bị bỏ qua.](figures/conv-dilation.png)

> **Hai cách đếm độ giãn.** Bài này theo PyTorch: conv thường là $d = 1$. Ghi chú của CS231n đếm số ô trống giữa hai trọng số nên conv thường là 0, xem bài trước. Đổi từ CS231n sang PyTorch thì cộng 1.

**Công thức.** Nhân lọc có $F$ trọng số mỗi chiều thì có $F - 1$ khoảng cách, mỗi khoảng dài $d$ pixel. Vùng phủ mỗi chiều là:

$$
F_{\text{phủ}} = d \cdot (F - 1) + 1.
$$

Với $F = 3$: $d = 1$ phủ 3, $d = 2$ phủ 5, $d = 3$ phủ 7. Kích thước đầu ra dùng công thức cũ, thay $F$ bằng vùng phủ:

$$
O = \frac{W - F_{\text{phủ}} + 2P}{S} + 1.
$$

Muốn giữ nguyên kích thước khi $S = 1$ thì chọn $P = d(F-1)/2$. Với $F = 3$, ta có $P = d$. Số trọng số vẫn là $F \cdot F \cdot D_{in} \cdot K$.

**Ví dụ tính tay.** Trường hợp một chiều: $x = (1, 0, 2, 3, 1, 4, 2)$, nhân lọc $w = (1, 2, 1)$, $d = 2$, không padding. Vùng phủ là 5, nên đầu ra có $7 - 5 + 1 = 3$ số:

- $x_0 + 2x_2 + x_4 = 1 + 4 + 1 = 6$
- $x_1 + 2x_3 + x_5 = 0 + 6 + 4 = 10$
- $x_2 + 2x_4 + x_6 = 2 + 2 + 2 = 6$

### Tác dụng

**Tăng receptive field mà không thêm trọng số và không giảm kích thước feature map.** Khi xếp nhiều lớp có stride 1, mỗi lớp cộng thêm $d(F-1)$ vào receptive field. So sánh ba lớp $3 \times 3$:

| Độ giãn của ba lớp | Receptive field |
|---|---|
| 1, 1, 1 | $1 + 2 + 2 + 2 = 7$ |
| 1, 2, 4 | $1 + 2 + 4 + 8 = 15$ |

Hai cách có cùng số trọng số, nhưng cách thứ hai nhìn được vùng rộng hơn gấp đôi mỗi chiều. Pooling cũng làm receptive field tăng nhanh, nhưng feature map bị thu nhỏ và mất vị trí chính xác.

**Hạn chế: hiện tượng gridding.** Nếu mọi lớp dùng cùng một $d > 1$, một ô đầu ra chỉ phụ thuộc vào các pixel nằm thưa đều như mắt lưới. Các pixel ở giữa bị bỏ qua dù vẫn nằm trong receptive field.

![Hình 5: các pixel đầu vào thật sự ảnh hưởng tới một ô đầu ra sau ba lớp 3x3 có giãn. Hai cách đều có receptive field 13x13, nhưng cách bên trái bỏ sót phần lớn pixel.](figures/conv-gridding.png)

Cách khắc phục là dùng độ giãn khác nhau giữa các lớp, ví dụ 1, 2, 3, và tránh các số có ước chung như 2, 4, 8.

### Ví dụ áp dụng

**Semantic segmentation** là bài toán gán một nhãn lớp cho từng pixel của ảnh, ví dụ pixel này là đường, pixel kia là xe. Bài toán này cần hai thứ cùng lúc:

- Receptive field rộng, để biết một mảng xám là mặt đường hay bức tường.
- Feature map đủ lớn, để vẽ đúng ranh giới của vật.

Mạng phân loại thường thu nhỏ ảnh 32 lần: ảnh $512 \times 512$ chỉ còn feature map $16 \times 16$. DeepLabv3 là một mạng segmentation năm 2017. Nó bỏ lần thu nhỏ cuối cùng để feature map còn $32 \times 32$, và dùng dilated convolution trong các lớp sau đó để receptive field không bị hẹp lại.

Ở cuối mạng, DeepLabv3 chạy song song ba lớp $3 \times 3$ với $d = 6, 12, 18$, cùng một nhánh conv $1 \times 1$ và một nhánh lấy trung bình cả ảnh. Vùng phủ của ba lớp $3 \times 3$ là 13, 25 và 37, nên mạng nhận ra được cả vật nhỏ lẫn vật lớn.

**Kiểm chứng bằng PyTorch.**

```python
x = torch.tensor([1., 0., 2., 3., 1., 4., 2.]).reshape(1, 1, 7)
w = torch.tensor([1., 2., 1.]).reshape(1, 1, 3)
print("ví dụ tính tay:", F.conv1d(x, w, dilation=2).flatten().tolist())

x = torch.zeros(1, 256, 32, 32)
for d in (1, 6, 12, 18):
    conv = nn.Conv2d(256, 256, 3, padding=d, dilation=d, bias=False)
    print(f"d={d:2d}: vùng phủ {d * 2 + 1:2d}, ra {tuple(conv(x).shape)}, trọng số {conv.weight.numel()}")
```

Kết quả:

```text
ví dụ tính tay: [6.0, 10.0, 6.0]
d= 1: vùng phủ  3, ra (1, 256, 32, 32), trọng số 589824
d= 6: vùng phủ 13, ra (1, 256, 32, 32), trọng số 589824
d=12: vùng phủ 25, ra (1, 256, 32, 32), trọng số 589824
d=18: vùng phủ 37, ra (1, 256, 32, 32), trọng số 589824
```

- `F.conv1d`: tích chập một chiều, đầu vào có dạng `(N, C, độ dài)`.
- `padding=d, dilation=d`: với nhân lọc $3 \times 3$, padding bằng độ giãn thì giữ nguyên kích thước.

## Transposed convolution

### Định nghĩa

Conv thường gộp một vùng đầu vào thành một số. Transposed convolution làm theo chiều ngược lại: **mỗi số đầu vào nhân với cả nhân lọc, tạo ra một vùng $F \times F$ ở đầu ra**. Hai số vào cạnh nhau cho hai vùng cách nhau $S$ pixel. Chỗ nào các vùng chồng lên nhau thì cộng lại.

![Hình 6: transposed convolution với đầu vào 2x2, nhân lọc 2x2, stride 1. Mỗi số vào tạo một vùng 2x2, bốn vùng cộng lại thành đầu ra 3x3. Nguồn: Dive into Deep Learning (d2l.ai), CC BY-SA 4.0.](figures/trans-conv-d2l.png)

**Ví dụ tính tay.** Đầu vào và nhân lọc trong hình 6 đều là $\begin{bmatrix} 0 & 1 \\ 2 & 3 \end{bmatrix}$. Gọi nhân lọc là $A$. Bốn số vào cho bốn vùng $0A$, $1A$, $2A$, $3A$.

- **Stride 1:** các vùng cách nhau 1 pixel nên chồng lên nhau. Ô giữa nhận từ cả bốn vùng: $0 \cdot 3 + 1 \cdot 2 + 2 \cdot 1 + 3 \cdot 0 = 4$.
- **Stride 2:** các vùng cách nhau 2 pixel, đúng bằng cỡ nhân lọc, nên chỉ xếp cạnh nhau.

$$
\text{stride 1: } \begin{bmatrix} 0 & 0 & 1 \\ 0 & 4 & 6 \\ 4 & 12 & 9 \end{bmatrix}, \qquad \text{stride 2: } \begin{bmatrix} 0 & 0 & 0 & 1 \\ 0 & 0 & 2 & 3 \\ 0 & 2 & 0 & 3 \\ 4 & 6 & 6 & 9 \end{bmatrix}.
$$

**Công thức kích thước.** Xét một chiều, $W$ là kích thước đầu vào. $W$ số vào cho $W$ vùng. Vùng cuối bắt đầu ở vị trí $(W-1)S$ và dài $F$. Padding $P$ ở đây **cắt bớt** $P$ pixel ở mỗi bên của đầu ra:

$$
O = (W - 1) \cdot S - 2P + F.
$$

Ví dụ hình 6: $(2-1) \cdot 1 + 2 = 3$. Với stride 2: $(2 - 1) \cdot 2 + 2 = 4$.

**Số trọng số** vẫn là $F \cdot F \cdot D_{in} \cdot K$. Phép nhân cộng thì tính theo kích thước **đầu vào**, vì mỗi trọng số được dùng một lần cho mỗi vị trí vào: trọng số $\times H_{in} \times W_{in}$.

**Tên gọi "transposed".** Conv có thể viết thành phép nhân ma trận $y = Cx$. Ví dụ nhân lọc một chiều $(a, b)$ trượt trên 3 số cho ra 2 số:

$$
C = \begin{bmatrix} a & b & 0 \\ 0 & a & b \end{bmatrix}, \qquad C^T = \begin{bmatrix} a & 0 \\ b & a \\ 0 & b \end{bmatrix}.
$$

$C$ biến 3 số thành 2 số. Ma trận chuyển vị $C^T$ biến 2 số thành 3 số, và đó chính là transposed convolution: cột đầu là vùng do số thứ nhất tạo ra, cột sau là vùng do số thứ hai tạo ra.

### Tác dụng

**Tăng chiều cao và chiều rộng của feature map bằng trọng số học được.** Phóng to bằng nội suy cũng tăng kích thước, nhưng theo công thức cố định. Transposed convolution để mạng tự học cách điền các pixel mới.

Hai cấu hình hay dùng để gấp đôi kích thước, với đầu vào cỡ 28:

- $F = 2, S = 2, P = 0$: $27 \cdot 2 + 2 = 56$.
- $F = 4, S = 2, P = 1$: $27 \cdot 2 - 2 + 4 = 56$.

**Hạn chế: checkerboard.** Khi $F$ không chia hết cho $S$, các pixel ra nhận số vùng chồng khác nhau. Đầu ra dễ có vệt đậm nhạt xen kẽ như bàn cờ.

![Hình 7: số vùng chồng lên mỗi pixel đầu ra, với đầu vào 5x5 và padding 1. Nhân lọc 3x3 cho số lần chồng không đều. Nhân lọc 4x4 cho số lần chồng đều, trừ ở mép.](figures/trans-conv-overlap.png)

Có hai cách giảm hiện tượng này:

- Chọn $F$ chia hết cho $S$, như hai cấu hình ở trên. Vệt bàn cờ vẫn có thể xuất hiện do trọng số học được, nhưng thường nhẹ hơn.
- Phóng to bằng nội suy trước, rồi dùng một conv thường.

### Ví dụ áp dụng

**U-Net** là mạng segmentation năm 2015, ban đầu dùng cho ảnh y sinh. Nửa đầu của mạng thu nhỏ feature map để hiểu ảnh có gì. Nhưng segmentation cần một nhãn cho từng pixel, nên nửa sau phải phóng to trở lại.

U-Net phóng to bốn lần. Mỗi lần dùng một transposed convolution $2 \times 2$, stride 2, gấp đôi kích thước và giảm một nửa số kênh. Lần đầu tiên:

- Kích thước: $28 \times 28 \times 1024$ thành $56 \times 56 \times 512$.
- Trọng số: $2 \cdot 2 \cdot 1024 \cdot 512 = 2\,097\,152$.

Lớp cuối của U-Net là một conv $1 \times 1$, đổi 64 kênh thành số lớp cần phân loại cho từng pixel. U-Net sẽ được nói kỹ ở phần segmentation.

**Kiểm chứng bằng PyTorch.**

```python
a = torch.tensor([[0., 1.], [2., 3.]]).reshape(1, 1, 2, 2)
print("stride 1:", F.conv_transpose2d(a, a, stride=1)[0, 0].tolist())
print("stride 2:", F.conv_transpose2d(a, a, stride=2)[0, 0].tolist())

x = torch.zeros(1, 1024, 28, 28)
up = nn.ConvTranspose2d(1024, 512, kernel_size=2, stride=2, bias=False)
print("U-Net:", tuple(up(x).shape), up.weight.numel())
```

Kết quả:

```text
stride 1: [[0.0, 0.0, 1.0], [0.0, 4.0, 6.0], [4.0, 12.0, 9.0]]
stride 2: [[0.0, 0.0, 0.0, 1.0], [0.0, 0.0, 2.0, 3.0], [0.0, 2.0, 0.0, 3.0], [4.0, 6.0, 6.0, 9.0]]
U-Net: (1, 512, 56, 56) 2097152
```

- `F.conv_transpose2d(input, weight)`: ở đây `a` vừa là đầu vào vừa là nhân lọc, giống hình 6.
- `nn.ConvTranspose2d(1024, 512, ...)`: 1024 kênh vào, 512 kênh ra, cùng thứ tự với `nn.Conv2d`.

**Transposed convolution không phải phép nghịch đảo của conv.** Nó trả lại đúng kích thước cũ, không trả lại giá trị cũ. Đoạn dưới cho ma trận $3 \times 3$ qua conv, rồi qua transposed convolution với cùng nhân lọc:

```python
x = torch.arange(9.).reshape(1, 1, 3, 3)
y = F.conv2d(x, a)
back = F.conv_transpose2d(y, a)
print("ban đầu:", x[0, 0].tolist())
print("sau conv:", y[0, 0].tolist())
print("quay lại:", back[0, 0].tolist())
```

Kết quả:

```text
ban đầu: [[0.0, 1.0, 2.0], [3.0, 4.0, 5.0], [6.0, 7.0, 8.0]]
sau conv: [[19.0, 25.0], [37.0, 43.0]]
quay lại: [[0.0, 19.0, 25.0], [38.0, 144.0, 118.0], [74.0, 197.0, 129.0]]
```

Conv nén 9 số thành 4 số nên thông tin đã mất, không phép nào lấy lại đủ được. Vì vậy tên "deconvolution" trong một số tài liệu dễ gây hiểu sai.

## Bảng tổng hợp

Dòng nào cũng so với conv thường có cùng $F$, $D_{in}$ và $K$.

| Loại | Nhìn lân cận | Trộn kênh | Trọng số | Dùng khi cần |
|---|---|---|---|---|
| Conv thường | có | có | $F^2 D_{in} K$ | trích đặc trưng nói chung |
| Conv $1 \times 1$ | không | có | $D_{in} K$ | trộn kênh, tăng hoặc giảm số kênh |
| Grouped, $G$ nhóm | có | chỉ trong nhóm | $F^2 D_{in} K / G$ | giảm chi phí, hoặc thêm kênh với cùng chi phí |
| Depthwise | có | không | $F^2 D_{in}$ | nhìn lân cận với chi phí rất thấp |
| Depthwise separable | có, ở bước 1 | có, ở bước 2 | $F^2 D_{in} + D_{in} K$ | thay conv thường trong mạng nhẹ |
| Dilated | có, vùng rộng hơn | có | $F^2 D_{in} K$ | receptive field rộng mà giữ kích thước |
| Transposed | có | có | $F^2 D_{in} K$ | tăng chiều cao và chiều rộng |

Bốn dòng từ $1 \times 1$ tới depthwise separable thay đổi **cách nối các kênh**, mục đích chính là giảm chi phí. Hai dòng cuối giữ nguyên số trọng số và thay đổi **phần không gian**: vùng nhìn hoặc kích thước đầu ra.

Các lựa chọn này dùng chung được. Ví dụ một lớp có thể vừa depthwise vừa dilated.

## Dễ nhầm

- **Nhân lọc của conv $1 \times 1$ không phải một con số.** Nó có $D_{in}$ trọng số, trải hết các kênh vào.
- **Depthwise khác depthwise separable.** Depthwise chỉ là bước đầu và không trộn kênh. Phải thêm pointwise mới thay được conv thường.
- **Số nhóm càng lớn thì trọng số càng ít.** `groups=1` là conv thường, `groups` bằng số kênh vào là depthwise.
- **Dilated không làm nhân lọc có thêm trọng số.** Nhân lọc $3 \times 3$ với $d = 2$ phủ $5 \times 5$ nhưng vẫn chỉ dùng 9 pixel.
- **Quên tăng padding khi tăng độ giãn.** Nhân lọc $3 \times 3$ với $d = 2$ mà vẫn để `padding=1` thì feature map nhỏ đi 2 pixel mỗi chiều. Cần `padding=2`.
- **Padding của transposed convolution làm đầu ra nhỏ đi**, ngược với conv thường.
- **Stride 2 của transposed convolution không phải lúc nào cũng gấp đôi đúng kích thước.** Với $F = 3, S = 2, P = 1$, đầu vào 28 cho $27 \cdot 2 - 2 + 3 = 55$. Muốn ra 56 thì thêm `output_padding=1`, tham số nới đầu ra thêm 1 pixel ở một phía.
- **Ít phép nhân cộng không có nghĩa là nhanh hơn đúng bấy nhiêu lần.** Tốc độ thật còn phụ thuộc vào thời gian đọc ghi bộ nhớ và phần cứng.

**Bài tiếp theo:** Dataset ảnh và Benchmark, nói về dữ liệu và độ đo dùng để so sánh các mạng. Sau đó là LeNet-5 và AlexNet, hai mạng CNN đầu tiên của chuỗi bài.

## Tham khảo

- CS231n, slide Lecture 5 (*Image Classification with CNNs*) cho cách đếm trọng số và phép nhân cộng, slide Lecture 9 cho segmentation và transposed convolution.
- V. Dumoulin, F. Visin, [*A guide to convolution arithmetic for deep learning*](https://arxiv.org/abs/1603.07285), 2016.
- Tài liệu PyTorch: [`Conv2d`](https://docs.pytorch.org/docs/stable/generated/torch.nn.Conv2d.html), [`ConvTranspose2d`](https://docs.pytorch.org/docs/stable/generated/torch.nn.ConvTranspose2d.html).
- L.-C. Chen và cộng sự, [*Rethinking Atrous Convolution for Semantic Image Segmentation*](https://arxiv.org/abs/1706.05587) (DeepLabv3), 2017.
- P. Wang và cộng sự, [*Understanding Convolution for Semantic Segmentation*](https://arxiv.org/abs/1702.08502), 2017. Nguồn của phần gridding.
- O. Ronneberger, P. Fischer, T. Brox, [*U-Net: Convolutional Networks for Biomedical Image Segmentation*](https://arxiv.org/abs/1505.04597), 2015.
- A. Odena, V. Dumoulin, C. Olah, [*Deconvolution and Checkerboard Artifacts*](https://distill.pub/2016/deconv-checkerboard/), Distill, 2016.
- Hình 1 và hình 6: A. Zhang và cộng sự, [*Dive into Deep Learning*](https://d2l.ai), giấy phép [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Đã đổi sang PNG và chỉnh lề.
- Code vẽ các hình còn lại: `figures/conv_variants_figures.py`.
