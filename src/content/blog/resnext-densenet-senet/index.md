---
title: 'Sau ResNet: ResNeXt, DenseNet và SE-Net'
date: '2026-12-29'
summary: 'Ba hướng cải tiến từ residual block: ResNeXt chia nhánh bằng grouped convolution, DenseNet nối đầu ra của mọi lớp thay vì cộng, SE-Net tính trọng số cho từng kênh theo từng ảnh.'
lessons:
- resnext
tags:
- CNN
- ResNeXt
- DenseNet
- SE-Net
- pytorch
lang: vi
---

> **Bài này trả lời:** khi đã có residual block, còn cách nào làm mạng tốt hơn ngoài việc thêm lớp và thêm kênh?
>
> **Nên đọc trước:** Các biến thể của convolution, ResNet: residual block và bottleneck block.

## Phép nhân cộng

Các bảng trong bài so sánh mạng theo số **phép nhân cộng** (multiply-add, viết tắt MAC). Một phép nhân cộng là nhân một trọng số với một giá trị đầu vào, rồi cộng dồn vào tổng. Ví dụ tính $2 \cdot 1 + 3 \cdot 4 + 5 \cdot 2 = 24$ cần 3 phép nhân cộng, vì có 3 trọng số.

Một lớp conv lặp lại việc này ở mọi vị trí của feature map ra, nên:

$$
\text{số phép nhân cộng} = \text{số trọng số} \times H_{\text{ra}} \times W_{\text{ra}}.
$$

Ví dụ conv $3 \times 3$, 64 kênh vào, 64 kênh ra, feature map ra cỡ $56 \times 56$:

- Số trọng số: $3 \cdot 3 \cdot 64 \cdot 64 = 36\,864$.
- Số phép nhân cộng: $36\,864 \cdot 56 \cdot 56 \approx 116$ triệu.

Cộng mọi lớp lại, ResNet-50 cần khoảng 4,1 tỉ phép nhân cộng cho một ảnh $224 \times 224$.

Đây là một cách đo khối lượng tính toán, nhưng khác với ký hiệu $O$ lớn. $O$ lớn cho biết chi phí tăng theo quy luật nào: gấp đôi cả chiều cao và chiều rộng thì chi phí của conv tăng gấp bốn. Số phép nhân cộng là con số đếm được của một mạng cụ thể với một cỡ ảnh cụ thể, nên so sánh được hai mạng với nhau.

## ResNeXt

### Bối cảnh ra đời

Muốn ResNet chính xác hơn, ta có thể làm nó sâu hơn (thêm lớp) hoặc rộng hơn (thêm kênh). Cả hai đều tăng số phép nhân cộng, mà lợi ích giảm dần.

Inception đạt độ chính xác tốt với ít phép tính hơn nhờ chia một khối thành nhiều nhánh. Nhưng mỗi nhánh có kích thước nhân lọc và số kênh riêng, nên phải chọn rất nhiều con số khi thiết kế.

ResNeXt giữ cách chia nhánh của Inception, nhưng cho mọi nhánh giống hệt nhau để khối vẫn đơn giản như của ResNet.

### Grouped convolution

Trong lớp conv thường, mỗi kênh ra được tính từ **mọi** kênh vào. **Grouped convolution** chia các kênh vào thành $g$ nhóm bằng nhau, và mỗi kênh ra chỉ được tính từ các kênh vào **cùng nhóm** với nó.

![Hình 1: conv thường và grouped convolution với 12 kênh vào, 12 kênh ra. Mỗi ô là một kênh, mỗi đường nối là một lưới trọng số 3x3.](figures/grouped-conv.png)

Đếm trọng số cho ví dụ trong hình 1, với nhân lọc $3 \times 3$:

- **Conv thường:** mỗi kênh ra nhìn 12 kênh vào nên cần $3 \cdot 3 \cdot 12 = 108$ trọng số. 12 kênh ra cần $108 \cdot 12 = 1296$.
- **Chia 3 nhóm:** mỗi nhóm có 4 kênh vào và 4 kênh ra, cần $3 \cdot 3 \cdot 4 \cdot 4 = 144$ trọng số. Ba nhóm cần $144 \cdot 3 = 432$.

Chia $g$ nhóm thì số trọng số và số phép nhân cộng đều giảm $g$ lần.

Sau khi tính xong, 4 kênh ra của từng nhóm được xếp cạnh nhau thành 12 kênh. Lúc này các nhóm vẫn chưa trao đổi gì: kênh ra số 1 không biết gì về kênh vào số 5 tới 12. Vì vậy sau grouped convolution thường có một lớp conv $1 \times 1$ không chia nhóm, trong đó mỗi kênh ra lấy tổng có trọng số của cả 12 kênh và trộn các nhóm lại.

AlexNet đã dùng `groups=2` để chia mạng lên hai GPU. Grouped convolution và conv $1 \times 1$ cũng có trong bài Các biến thể của convolution.

### Ý tưởng chính

Dùng grouped convolution để thay lớp conv $3 \times 3$ trong bottleneck block của ResNet. Vì chia nhóm rẻ hơn, khối có thể dùng nhiều kênh hơn mà tổng số phép nhân cộng không đổi.

Số nhóm được gọi là **cardinality**, ký hiệu $C$. Có thể xem mỗi nhóm là một nhánh, các nhánh có cấu trúc giống nhau:

$$
y = x + \sum_{i=1}^{C} T_i(x).
$$

- $x$ là đầu vào của khối, đi qua shortcut như trong ResNet.
- $T_i(x)$ là đầu ra của nhánh thứ $i$, gồm conv $1 \times 1$, conv $3 \times 3$, conv $1 \times 1$.
- $\sum$ là cộng đầu ra của $C$ nhánh.

Thiết kế khối chỉ cần chọn hai số: số nhánh và số kênh của mỗi nhánh. Ký hiệu **32×4d** nghĩa là 32 nhánh, mỗi nhánh rộng 4 kênh. ResNet là trường hợp có một nhánh rộng 64 kênh, tức 1×64d.

### Kiến trúc mạng

**Một khối.**

![Hình 2: khối ResNeXt, đọc từ dưới lên. Bên trái vẽ từng nhánh, bên phải là cách viết gọn bằng grouped convolution. Hình lược bớt BatchNorm và ReLU. Nguồn: Dive into Deep Learning (d2l.ai), CC BY-SA 4.0.](figures/resnext-block-d2l.png)

Trong hình 2, $c$ là số kênh vào và ra của khối, $b$ là số kênh ở giữa, $g$ là số nhóm. Khối đầu tiên của ResNeXt-50 32×4d có $c = 256$, $b = 128$, $g = 32$, nên mỗi nhóm có $b / g = 4$ kênh. Theo hình bên phải, khối gồm ba lớp:

1. conv $1 \times 1$: 256 → 128 kênh.
2. conv $3 \times 3$ với `groups=32`: 128 → 128 kênh, mỗi nhóm 4 kênh được tính riêng. Các nhóm được nối lại thành 128 kênh, là ô Concat ở hình bên trái.
3. conv $1 \times 1$: 128 → 256 kênh, trộn thông tin giữa 32 nhóm.

Hai hình cho cùng kết quả, nên khi viết code không cần tạo 32 nhánh. Lớp $1 \times 1$ cuối lấy tổng có trọng số trên 128 kênh. Tổng đó tách được thành 32 tổng nhỏ, mỗi tổng ứng với 4 kênh của một nhánh. Đó chính là $\sum T_i(x)$ trong công thức trên.

So số trọng số của khối này với bottleneck block của ResNet, cùng 256 kênh vào:

| Lớp | ResNet, 1×64d | ResNeXt, 32×4d |
|---|---|---|
| conv $1 \times 1$ | $256 \cdot 64 = 16\,384$ | $256 \cdot 128 = 32\,768$ |
| conv $3 \times 3$ | $3^2 \cdot 64 \cdot 64 = 36\,864$ | $32 \cdot (3^2 \cdot 4 \cdot 4) = 4\,608$ |
| conv $1 \times 1$ | $64 \cdot 256 = 16\,384$ | $128 \cdot 256 = 32\,768$ |
| Tổng | 69 632 | 70 144 |

Hai khối tốn gần như nhau, nhưng lớp $3 \times 3$ của ResNeXt có 128 kênh thay vì 64.

**Toàn bộ mạng.** ResNeXt-50 có cùng bố cục với ResNet-50: cùng số stage, số khối, kích thước và số kênh ra. Chỉ phần bên trong mỗi khối là khác.

![Hình 3: kiến trúc ResNeXt-50 32x4d. Mỗi lát trong conv2 tới conv5 là một khối ở hình 2. GAP là global average pooling, lấy trung bình mỗi kênh thành một số. Tỉ lệ chỉ để minh họa.](figures/resnext50-architecture.png)

Số kênh ở giữa khối là 128, 256, 512, 1024 lần lượt cho conv2 tới conv5, luôn chia 32 nhóm.

### Dataset và benchmark

Các mạng được train trên ImageNet-1K. Độ đo là top-1 error trên tập validation, càng thấp càng tốt, mỗi ảnh cắt một vùng $224 \times 224$.

**So sánh khi số phép nhân cộng gần bằng nhau.** Đọc bảng từ trên xuống: số nhánh tăng, mỗi nhánh hẹp lại để tổng chi phí không đổi.

| Cấu hình khối | Mạng 50 lớp | Mạng 101 lớp |
|---|---|---|
| 1 nhánh, 64 kênh (ResNet) | 23,9% | 22,0% |
| 4 nhánh, mỗi nhánh 24 kênh | 22,6% | 21,4% |
| 32 nhánh, mỗi nhánh 4 kênh (ResNeXt) | 22,2% | 21,2% |

Nhiều nhánh hơn thì error thấp hơn dù không tốn thêm phép tính. Phần lớn lợi ích đã có ở 4 nhánh, sau đó giảm chậm dần.

**So sánh khi được tăng gấp đôi số phép nhân cộng.** Xuất phát từ ResNet-101 có error 22,0%, bảng dưới cho biết nên dùng phần tính toán thêm vào đâu:

| Cách dùng | Mạng | Top-1 error |
|---|---|---|
| Thêm lớp | ResNet-200 | 21,7% |
| Thêm kênh | ResNet-101, 1 nhánh 100 kênh | 21,3% |
| Thêm nhánh | ResNeXt-101, 64 nhánh 4 kênh | 20,4% |

Thêm nhánh giảm được 1,6 điểm phần trăm, còn thêm lớp chỉ giảm 0,3. Bài dự thi dựa trên ResNeXt đứng nhì phần phân loại ILSVRC-2016.

### Ưu điểm

- Chính xác hơn ResNet với cùng số tham số và phép tính.
- Chỉ thêm một siêu tham số là số nhóm. Trong code chỉ cần thêm `groups` vào một lớp và tăng số kênh ở giữa.

### Hạn chế

- Số phép nhân cộng bằng nhau không có nghĩa là chạy nhanh bằng nhau. Grouped convolution thường chậm hơn trên GPU, vì tận dụng phần cứng kém hơn.
- Các nhóm không trao đổi thông tin trong lớp $3 \times 3$, phải chờ tới lớp $1 \times 1$.

### Code

**Grouped convolution.** Kiểm tra lại ví dụ 12 kênh ở hình 1: đếm trọng số, rồi chỉ bật kênh vào số 1 để xem những kênh ra nào thay đổi.

```python
import torch
from torch import nn

x = torch.zeros(1, 12, 5, 5)
x[:, 0] = 1                                                         # chỉ kênh đầu tiên khác 0
for g in (1, 3):
    conv = nn.Conv2d(12, 12, kernel_size=3, padding=1, groups=g, bias=False)
    changed = [c + 1 for c in range(12) if conv(x)[0, c].abs().sum() > 0]
    print(f"groups={g}: {conv.weight.numel()} trọng số, kênh ra bị ảnh hưởng: {changed}")
```

Kết quả:

```text
groups=1: 1296 trọng số, kênh ra bị ảnh hưởng: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
groups=3: 432 trọng số, kênh ra bị ảnh hưởng: [1, 2, 3, 4]
```

- `groups=g`: số nhóm. `groups=1` là tích chập thường. Số kênh vào và số kênh ra đều phải chia hết cho `groups`.
- `bias=False`: bỏ bias, để kênh ra bằng đúng 0 khi mọi kênh vào của nó bằng 0.
- `conv(x)[0, c]`: feature map của kênh thứ `c` trong ảnh đầu tiên.

**Khối ResNeXt.**

```python
def conv_bn(c_in, c_out, k, stride=1, groups=1):
    return nn.Sequential(nn.Conv2d(c_in, c_out, k, stride, padding=k // 2, groups=groups, bias=False),
                         nn.BatchNorm2d(c_out))

class ResNeXtBlock(nn.Module):
    def __init__(self, c_in, c_out, stride=1, groups=32, extra=None):
        super().__init__()
        c = c_out // 2
        self.f = nn.Sequential(conv_bn(c_in, c, 1), nn.ReLU(),
                               conv_bn(c, c, 3, stride, groups), nn.ReLU(),
                               conv_bn(c, c_out, 1),
                               extra(c_out) if extra else nn.Identity())
        same = stride == 1 and c_in == c_out
        self.shortcut = nn.Identity() if same else conv_bn(c_in, c_out, 1, stride)

    def forward(self, x):
        return torch.relu(self.f(x) + self.shortcut(x))
```

- `c = c_out // 2`: số kênh ở giữa khối, tức $b$ trong hình 2. Với `c_out=256` thì `c=128`.
- `extra`: chỗ để gắn thêm một lớp vào cuối nhánh, dùng cho phần SE-Net bên dưới.
- `extra(c_out) if extra else nn.Identity()`: có truyền `extra` thì tạo lớp đó, không thì giữ nguyên.

**Toàn bộ mạng**, theo hình 3:

```python
from torchvision import models

def count(model):
    return sum(p.numel() for p in model.parameters())

def build(make_block, depths=(3, 4, 6, 3)):
    layers, c_in = [conv_bn(3, 64, 7, 2), nn.ReLU(), nn.MaxPool2d(3, 2, padding=1)], 64
    for i, n in enumerate(depths):
        for j in range(n):
            layers.append(make_block(c_in, 256 * 2 ** i, 2 if i > 0 and j == 0 else 1))
            c_in = 256 * 2 ** i
    return nn.Sequential(*layers, nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Linear(c_in, 1000))

resnext50 = build(ResNeXtBlock)
print("ResNeXt-50:", count(resnext50), "| torchvision:", count(models.resnext50_32x4d(weights=None)))
```

Kết quả:

```text
ResNeXt-50: 25028904 | torchvision: 25028904
```

- `make_block`: hàm hoặc class tạo ra một khối, nhận số kênh vào, số kênh ra và stride. Ở đây là `ResNeXtBlock`.
- `depths`: số khối của từng stage. `256 * 2 ** i` cho số kênh ra 256, 512, 1024, 2048.
- `nn.Sequential(*layers, ...)`: dấu `*` tách danh sách `layers` thành từng tham số riêng.

Số tham số trùng với bản của `torchvision`, và gần bằng 25,6 triệu của ResNet-50.

## DenseNet

### Bối cảnh ra đời

Trong ResNet, đầu ra của mỗi khối là $x + F(x)$: đặc trưng cũ $x$ và đặc trưng mới $F(x)$ được **cộng** theo từng phần tử. Sau hai khối, bỏ qua ReLU đứng sau phép cộng, ta có:

$$
x_2 = x_1 + F_2(x_1) = x_0 + F_1(x_0) + F_2(x_1).
$$

Ba nhóm đặc trưng nằm chung trong một tổng. Chúng bị trộn lẫn là do **phép cộng**, không phải do mạng có nhiều lớp nối tiếp nhau. Ví dụ tại một vị trí của một kênh, đặc trưng cũ bằng 3 và đặc trưng mới bằng 5. Lớp sau chỉ nhận được số 8, và không biết 8 là $3 + 5$ hay $1 + 7$.

**Nối** (concatenate) là cách kết hợp khác: xếp các kênh cạnh nhau thay vì cộng. Nối $[3, 5]$ thì lớp sau nhận hai kênh và thấy riêng từng số.

![Hình 4: cộng và nối hai giá trị ở cùng một vị trí. Cộng giữ nguyên số kênh, nối làm số kênh tăng lên.](figures/add-vs-concat.png)

Với feature map cũng vậy. Hai tensor cỡ $56 \times 56 \times 64$ và $56 \times 56 \times 32$ nối theo chiều kênh thành $56 \times 56 \times 96$. Chiều cao và chiều rộng phải bằng nhau, số kênh có thể khác nhau.

DenseNet thay phép cộng bằng phép nối. Lớp sau thấy riêng đầu ra của từng lớp trước, nên dùng lại được trực tiếp mà không phải học lại.

### Ý tưởng chính

**Trong một khối, mỗi lớp nhận đầu ra của mọi lớp trước nó.** Khối như vậy gọi là **dense block**:

$$
x_\ell = H_\ell([x_0, x_1, \dots, x_{\ell-1}]).
$$

- $x_0$ là đầu vào của khối, $x_\ell$ là đầu ra của lớp thứ $\ell$.
- $[x_0, x_1, \dots, x_{\ell-1}]$ là phép nối: xếp kênh của mọi feature map đã có cạnh nhau. Dấu "…" chỉ là viết tắt cho các feature map ở giữa, không phải tên một lớp.
- $H_\ell$ là lớp thứ $\ell$. Bên trong nó là một chuỗi BatchNorm, ReLU, conv, vẽ ở hình 6.

![Hình 5: một dense block 4 lớp. Mỗi màu là đầu ra của một lớp, chiều cao ứng với số kênh. Mỗi cột là tensor sau khi nối, dải nhạt là phần được chép nguyên sang cột sau.](figures/dense-block.png)

Đi theo hình 5 từ trái sang phải:

| Bước | Lớp nhận vào | Kênh vào | Tạo ra | Sau khi nối |
|---|---|---|---|---|
| $x_1 = H_1([x_0])$ | $x_0$ | 64 | 32 kênh | $64 + 32 = 96$ |
| $x_2 = H_2([x_0, x_1])$ | $x_0, x_1$ | 96 | 32 kênh | $96 + 32 = 128$ |
| $x_3 = H_3([x_0, x_1, x_2])$ | $x_0, x_1, x_2$ | 128 | 32 kênh | $128 + 32 = 160$ |
| $x_4 = H_4([x_0, x_1, x_2, x_3])$ | $x_0, x_1, x_2, x_3$ | 160 | 32 kênh | $160 + 32 = 192$ |

Khối $x_0$ màu xám có mặt nguyên vẹn ở cả năm cột, nên $H_4$ vẫn đọc trực tiếp được $x_0$.

**Growth rate** là số kênh mà mỗi lớp $H_\ell$ tạo thêm, ký hiệu $k$. Trong hình 5, $k = 32$. Con số này do người thiết kế chọn: một lớp conv có bao nhiêu nhân lọc thì cho ra bấy nhiêu kênh, và lớp conv $3 \times 3$ cuối của $H_\ell$ được đặt đúng $k$ nhân lọc.

![Hình 6: bên trong lớp H2 của hình 5. Conv 3x3 cuối cùng có 32 nhân lọc nên x2 có 32 kênh.](figures/dense-layer.png)

Mỗi lớp $H_\ell$ có hai lớp conv:

1. conv $1 \times 1$ với $4k = 128$ nhân lọc. Số kênh vào tăng dần, tới cuối khối có thể lên cả nghìn, nên lớp này đưa về 128 kênh cố định để conv $3 \times 3$ đỡ tốn. Ở lớp đầu khối, số kênh vào còn ít hơn 128 thì nó làm tăng số kênh.
2. conv $3 \times 3$ với $k = 32$ nhân lọc, padding 1 nên chiều cao và chiều rộng không đổi. Nhờ vậy $x_\ell$ nối được với các feature map trước.

Tổng quát, nếu khối nhận vào $k_0$ kênh thì lớp thứ $\ell$ nhận $k_0 + k(\ell - 1)$ kênh. Kiểm tra với lớp thứ 4 ở trên: $64 + 32 \cdot 3 = 160$.

### Kiến trúc mạng

DenseNet-121 gồm 4 dense block, có 6, 12, 24 và 16 lớp $H$.

![Hình 7: kiến trúc DenseNet-121 với k = 32. Trong mỗi dense block, phần xám là các kênh đi vào, phần tím là các kênh do khối tạo thêm. GAP là global average pooling. Tỉ lệ chỉ để minh họa.](figures/densenet121-architecture.png)

Giữa hai dense block là một **transition layer** (trans trong hình 7), làm hai việc:

- **conv $1 \times 1$** giảm số kênh một nửa. Phép nối chỉ làm số kênh tăng, nên cần một chỗ để giảm lại.
- **average pooling $2 \times 2$** giảm chiều cao và chiều rộng một nửa. Việc này phải nằm ngoài dense block, vì trong khối các feature map phải cùng kích thước mới nối được.

| Phần | Phép tính | Kích thước ra |
|---|---|---|
| conv1 | conv $7 \times 7$, stride 2 | $112 \times 112 \times 64$ |
| pool | max $3 \times 3$, stride 2 | $56 \times 56 \times 64$ |
| dense 1 | 6 lớp: $64 + 6 \cdot 32$ | $56 \times 56 \times 256$ |
| trans 1 | giảm một nửa | $28 \times 28 \times 128$ |
| dense 2 | 12 lớp: $128 + 12 \cdot 32$ | $28 \times 28 \times 512$ |
| trans 2 | giảm một nửa | $14 \times 14 \times 256$ |
| dense 3 | 24 lớp: $256 + 24 \cdot 32$ | $14 \times 14 \times 1024$ |
| trans 3 | giảm một nửa | $7 \times 7 \times 512$ |
| dense 4 | 16 lớp: $512 + 16 \cdot 32$ | $7 \times 7 \times 1024$ |
| Cuối | global average pooling, fully connected | 1000 |

Số 121 là số lớp có trọng số: 1 lớp conv1, $2 \cdot (6 + 12 + 24 + 16) = 116$ lớp conv trong các dense block, 3 lớp conv của transition và 1 lớp fully connected.

**Khác ResNet ở thứ tự:** BatchNorm và ReLU đứng trước conv, còn ResNet đặt chúng sau conv.

### Dataset và benchmark

Paper gốc đánh giá trên CIFAR-10, CIFAR-100 (ảnh $32 \times 32$, 10 và 100 lớp), SVHN (ảnh chữ số trên biển số nhà) và ImageNet. Bảng dưới lấy từ các mô hình có sẵn trong `torchvision`, đo trên ImageNet validation. Phép nhân cộng là [cách đếm ở đầu bài](#phép-nhân-cộng), tính cho một ảnh $224 \times 224$.

| Mạng | Top-1 accuracy | Tham số | Phép nhân cộng |
|---|---|---|---|
| DenseNet-121 | 74,43% | 8,0 triệu | 2,8 tỉ |
| ResNet-50 | 76,13% | 25,6 triệu | 4,1 tỉ |
| DenseNet-201 | 76,90% | 20,0 triệu | 4,3 tỉ |
| ResNet-101 | 77,37% | 44,5 triệu | 7,8 tỉ |

Nên so hai dòng cuối: DenseNet-201 chỉ kém ResNet-101 0,5 điểm phần trăm, với chưa tới một nửa số tham số và hơn một nửa số phép nhân cộng một chút. DenseNet-201 dùng cùng cách ghép như hình 7, với nhiều lớp hơn trong các dense block sau.

### Ưu điểm

- Dùng ít tham số cho cùng độ chính xác. Đặc trưng được dùng lại nên mỗi lớp chỉ cần tạo thêm 32 kênh.
- Dễ train. Đầu ra của mỗi lớp được chép thẳng tới cuối khối, nên khi lan truyền ngược gradient cũng về lớp đó bằng một đường ngắn.

### Hạn chế

- **Tốn bộ nhớ khi train.** Mọi feature map trong khối phải được giữ lại để nối, dù số tham số nhỏ. Cách cài đặt đơn giản còn tạo một bản sao mới ở mỗi lần nối.
- **Ít tham số nhưng không chắc nhanh.** DenseNet-201 có ít tham số hơn ResNet-50 mà số phép nhân cộng vẫn cao hơn một chút, và phép nối tốn thời gian chép bộ nhớ.
- Khó cắt bớt hoặc thay một lớp, vì mọi lớp sau phụ thuộc vào nó.

### Code

**Phép nối**, với đúng hai số ở hình 4:

```python
a, b = torch.tensor([[3.0]]), torch.tensor([[5.0]])                 # 1 ảnh, 1 kênh
print("cộng:", a + b, "| nối:", torch.cat([a, b], dim=1))
```

Kết quả:

```text
cộng: tensor([[8.]]) | nối: tensor([[3., 5.]])
```

- `torch.cat([a, b], dim=1)`: nối các tensor trong danh sách theo chiều số 1. Với tensor `(N, C, H, W)`, đó là chiều kênh.

**Một lớp $H_\ell$ kèm phép nối**, theo hình 6:

```python
class DenseLayer(nn.Module):
    def __init__(self, c_in, k):
        super().__init__()
        self.f = nn.Sequential(nn.BatchNorm2d(c_in), nn.ReLU(), nn.Conv2d(c_in, 4 * k, 1, bias=False),
                               nn.BatchNorm2d(4 * k), nn.ReLU(), nn.Conv2d(4 * k, k, 3, padding=1, bias=False))

    def forward(self, x):
        return torch.cat([x, self.f(x)], dim=1)
```

- `self.f` là $H_\ell$. Biến `x` là cả cột $[x_0, \dots, x_{\ell-1}]$ trong hình 5.
- `torch.cat([x, self.f(x)], dim=1)`: trả về cột kế tiếp, gồm mọi kênh cũ và $k$ kênh mới. Lớp sau nhận tensor này nên thấy đầu ra của mọi lớp trước, không cần viết từng kết nối.

**Toàn bộ DenseNet-121**, theo hình 7:

```python
def densenet(depths=(6, 12, 24, 16), k=32):
    c = 2 * k
    layers = [conv_bn(3, c, 7, 2), nn.ReLU(), nn.MaxPool2d(3, 2, padding=1)]
    for i, n in enumerate(depths):
        for _ in range(n):
            layers.append(DenseLayer(c, k))
            c += k
        if i < len(depths) - 1:                                     # transition layer
            layers += [nn.BatchNorm2d(c), nn.ReLU(), nn.Conv2d(c, c // 2, 1, bias=False), nn.AvgPool2d(2)]
            c //= 2
    return nn.Sequential(*layers, nn.BatchNorm2d(c), nn.ReLU(), nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Linear(c, 1000))

block = nn.Sequential(*[DenseLayer(64 + 32 * i, 32) for i in range(6)])
print("số kênh sau khối 6 lớp:", block(torch.randn(2, 64, 56, 56)).shape[1])
print("DenseNet-121:", count(densenet()), "| torchvision:", count(models.densenet121(weights=None)))
```

Kết quả:

```text
số kênh sau khối 6 lớp: 256
DenseNet-121: 7978856 | torchvision: 7978856
```

- `c`: số kênh hiện tại. Mỗi `DenseLayer` làm nó tăng `k`, mỗi transition chia đôi nó. `c //= 2` nghĩa là `c = c // 2`.
- `[DenseLayer(64 + 32 * i, 32) for i in range(6)]`: tạo 6 lớp có số kênh vào 64, 96, 128, 160, 192, 224.

Khối 6 lớp cho ra $64 + 6 \cdot 32 = 256$ kênh, đúng với dense 1 trong bảng.

## SE-Net

SE là viết tắt của **Squeeze-and-Excitation**.

### Bối cảnh ra đời

Mỗi kênh của feature map ứng với một đặc trưng mà mạng đang tìm. Mỗi nhân lọc của lớp conv nhận tất cả các kênh đó, nhân từng kênh với trọng số rồi cộng lại để tạo ra **một** kênh đầu ra.

Đặc trưng nào quan trọng thì tùy vào vật có trong ảnh. Giả sử feature map có bốn kênh, phản ứng với lông, tai, bánh xe và cạnh thẳng:

- Ảnh con chó: kênh lông và kênh tai có ích, kênh bánh xe gần như không giúp gì.
- Ảnh chiếc xe: ngược lại, kênh bánh xe và kênh cạnh thẳng mới có ích.

Nhưng trọng số của lớp conv được cố định sau khi train. Nếu trọng số của kênh lông là 0,4 thì nó là 0,4 cho cả ảnh con chó lẫn ảnh chiếc xe. Lớp conv không có cách nào nâng kênh lông lên riêng cho ảnh con chó.

SE-Net thêm phần còn thiếu: nhìn ảnh hiện tại, tính cho mỗi kênh một trọng số từ 0 đến 1, rồi nhân kênh với trọng số đó. Kênh có ích được giữ lại, kênh không liên quan bị giảm đi.

Tên các kênh ở trên chỉ để dễ hình dung. Trong mạng thật, nhiều kênh không ứng với một thứ gọi tên được.

### Ý tưởng chính

Khối SE nhận một feature map $U$ có $C$ kênh, cỡ $H \times W$, và trả về feature map cùng kích thước. Nó gồm ba bước.

![Hình 8: khối SE với C = 4 kênh. Mỗi màu là một kênh. Ở đầu ra, kênh có trọng số nhỏ bị nhạt đi.](figures/se-block.png)

**1. Squeeze** tóm tắt mỗi kênh thành một số bằng cách lấy trung bình trên toàn ảnh:

$$
z_c = \frac{1}{H W}\sum_{i=1}^{H}\sum_{j=1}^{W} u_c(i, j).
$$

$u_c(i, j)$ là giá trị của kênh $c$ ở hàng $i$, cột $j$. Kênh nào phản ứng mạnh trên ảnh thì $z_c$ lớn. Ví dụ kênh lông cỡ $2 \times 2$:

$$
u_1 = \begin{bmatrix} 4 & 2 \\ 1 & 1 \end{bmatrix} \quad \Rightarrow \quad z_1 = \frac{4 + 2 + 1 + 1}{4} = 2.
$$

Làm tương tự với ba kênh còn lại, giả sử được $z = (2;\ 1;\ 0;\ 0{,}5)$ cho lông, tai, bánh xe, cạnh thẳng.

**2. Excitation** đổi $z$ thành trọng số $s$ qua hai lớp fully connected:

$$
s = \sigma\big(W_2\, \text{ReLU}(W_1 z)\big), \qquad W_1 \in \mathbb{R}^{\frac{C}{r} \times C},\; W_2 \in \mathbb{R}^{C \times \frac{C}{r}}.
$$

- $W_1$ giảm từ $C$ số xuống $C/r$ số, $W_2$ tăng lại thành $C$ số. $r$ là tỉ lệ nén, thường bằng 16, để hai lớp này ít tham số.
- $\sigma$ là sigmoid, đưa mỗi số về khoảng từ 0 đến 1. Không dùng softmax, vì softmax buộc tổng các trọng số bằng 1, trong khi nhiều kênh có thể cùng quan trọng.

Ví dụ với $C = 4$, $r = 2$ và hai ma trận tự chọn (trong mạng thật chúng được học):

$$
W_1 = \begin{bmatrix} 1 & 1 & 0 & 0 \\ 0 & 0 & 1 & 1 \end{bmatrix}, \qquad W_2 = \begin{bmatrix} 1 & -1 \\ 0{,}5 & -1 \\ -1 & 1 \\ -1 & 0{,}5 \end{bmatrix}.
$$

- $W_1 z = (2 + 1;\ 0 + 0{,}5) = (3;\ 0{,}5)$, ReLU giữ nguyên vì cả hai đều dương.
- $W_2$ nhân với $(3;\ 0{,}5)$ được $(2{,}5;\ 1;\ -2{,}5;\ -2{,}75)$.
- Qua sigmoid: $s \approx (0{,}92;\ 0{,}73;\ 0{,}08;\ 0{,}06)$.

**3. Scale** nhân cả kênh với trọng số của nó: $\tilde{x}_c = s_c \cdot u_c$. Kênh lông nhân với 0,92 nên gần như giữ nguyên, kênh bánh xe nhân với 0,08 nên gần như bị tắt:

$$
\tilde{x}_1 = 0{,}92 \cdot \begin{bmatrix} 4 & 2 \\ 1 & 1 \end{bmatrix} = \begin{bmatrix} 3{,}68 & 1{,}84 \\ 0{,}92 & 0{,}92 \end{bmatrix}.
$$

Với ảnh chiếc xe, giả sử squeeze cho $z = (0{,}5;\ 0;\ 1;\ 2)$. Vẫn $W_1$, $W_2$ đó, kết quả là $s \approx (0{,}08;\ 0{,}06;\ 0{,}92;\ 0{,}73)$: hai kênh của xe được giữ, hai kênh của chó bị giảm. $W_1$ và $W_2$ cố định sau khi train, nhưng $s$ thay đổi vì $z$ được tính từ từng ảnh.

### Kiến trúc mạng

SE là một khối gắn thêm vào mạng có sẵn, không phải một mạng riêng. Gắn vào ResNet-50 thì được SE-ResNet-50.

**Vị trí trong một khối.** SE nằm ở cuối nhánh phần dư, ngay trước phép cộng với shortcut:

![Hình 9: khối của SE-ResNet-50. Sau mỗi lớp conv có BatchNorm, giữa các lớp conv có ReLU, trong hình lược bớt cho gọn.](figures/se-resnet-block.png)

SE chỉ chỉnh phần dư $F(x)$. Shortcut vẫn mang nguyên $x$, nên ưu điểm của ResNet được giữ lại.

**Vị trí trong toàn mạng.** Mỗi khối trong cả bốn stage đều có một SE, tổng cộng $3 + 4 + 6 + 3 = 16$. Kích thước và số kênh giống hệt ResNet-50, vì SE không đổi kích thước feature map.

![Hình 10: kiến trúc SE-ResNet-50. Mỗi cặp lát xanh và tím trong conv2 tới conv5 là một khối ở hình 9. GAP là global average pooling. Tỉ lệ chỉ để minh họa.](figures/se-resnet50-architecture.png)

Các tác giả quan sát thấy ở những stage đầu, trọng số $s$ gần giống nhau dù ảnh thuộc lớp nào (chó hay xe), vì đặc trưng như cạnh và màu thì ảnh nào cũng cần. Ở các stage sau, trọng số khác nhau rõ giữa các lớp. Riêng vài khối cuối cùng thì không: trọng số gần bằng 1 hoặc lại giống nhau giữa các lớp, nên SE ở đó ít tác dụng hơn.

### Dataset và benchmark

ImageNet-1K, error trên tập validation, mỗi ảnh cắt một vùng $224 \times 224$. Mỗi cặp dòng là cùng một mạng, trước và sau khi gắn SE:

| Mạng | Top-1 error | Top-5 error | Phép nhân cộng |
|---|---|---|---|
| ResNet-50 | 24,80% | 7,48% | 3,86 tỉ |
| SE-ResNet-50 | 23,29% | 6,62% | 3,87 tỉ |
| ResNet-101 | 23,17% | 6,52% | 7,58 tỉ |
| SE-ResNet-101 | 22,38% | 6,07% | 7,60 tỉ |

SE-ResNet-50 có top-1 error gần bằng ResNet-101 mà chỉ cần khoảng một nửa số phép nhân cộng. Số của ResNet-50 ở đây khác hai bảng trước (error 23,9% và 4,1 tỉ phép nhân cộng), vì mỗi nơi tự train lại và bản này đặt stride 2 ở lớp $1 \times 1$ đầu khối thay vì lớp $3 \times 3$. Chỉ nên so các dòng trong cùng một bảng.

Trên CPU, thời gian dự đoán một ảnh của ResNet-50 tăng từ 164 lên 167 ms khi gắn SE.

Bài dự thi dựa trên SE-Net thắng ILSVRC-2017 với top-5 error 2,251% trên tập test, so với 2,991% của đội thắng năm 2016. Đây là kết quả gộp nhiều mạng, không so trực tiếp với bảng trên.

### Ưu điểm

- Gắn được vào hầu hết mạng có sẵn, gần như không tăng số phép nhân cộng.
- Trọng số của kênh thay đổi theo từng ảnh. Cách để mạng tự tính xem nên chú trọng phần nào của dữ liệu gọi chung là **attention**, ở đây là attention trên các kênh.

### Hạn chế

- Số tham số của ResNet-50 tăng khoảng 10%, tức khoảng 2,5 triệu. Phần lớn nằm ở stage cuối, vì hai lớp fully connected cần $2C^2 / r$ trọng số và $C$ ở đó lên tới 2048.
- Squeeze lấy trung bình toàn ảnh nên mất thông tin vị trí. Con chó ở góc trái hay góc phải đều cho cùng $z$, và mọi vị trí trong một kênh bị nhân với cùng một số. Khối SE biết kênh nào quan trọng nhưng không biết quan trọng ở đâu.

### Code

**Ví dụ số ở trên**, tính cho ảnh con chó và ảnh chiếc xe:

```python
W1 = torch.tensor([[1.0, 1, 0, 0], [0, 0, 1, 1]])
W2 = torch.tensor([[1.0, -1], [0.5, -1], [-1, 1], [-1, 0.5]])
for name, z in (("chó", [2, 1, 0, 0.5]), ("xe ", [0.5, 0, 1, 2])):
    s = torch.sigmoid(W2 @ torch.relu(W1 @ torch.tensor(z)))
    print(name, [round(v, 2) for v in s.tolist()])
```

Kết quả:

```text
chó [0.92, 0.73, 0.08, 0.06]
xe  [0.08, 0.06, 0.92, 0.73]
```

`@` là phép nhân ma trận, ở đây là ma trận với vector.

**Khối SE.**

```python
class SE(nn.Module):
    def __init__(self, c, r=16):
        super().__init__()
        self.f = nn.Sequential(nn.AdaptiveAvgPool2d(1), nn.Flatten(),
                               nn.Linear(c, c // r), nn.ReLU(), nn.Linear(c // r, c), nn.Sigmoid())

    def forward(self, x):
        return x * self.f(x)[:, :, None, None]
```

- `nn.AdaptiveAvgPool2d(1)`: bước squeeze, lấy trung bình mỗi kênh thành một số.
- Hai lớp `nn.Linear` là $W_1$ và $W_2$, có thêm bias.
- `[:, :, None, None]`: đổi `(N, C)` thành `(N, C, 1, 1)` để broadcast với `(N, C, H, W)`.

**Gắn SE vào mạng.** SE đặt được vào cả khối ResNeXt đã viết ở trên, qua tham số `extra`:

```python
u = torch.randn(2, 256, 14, 14)
se = SE(256)
print("trọng số:", tuple(se.f(u).shape), "| đầu ra:", tuple(se(u).shape))

se_resnext50 = build(lambda c_in, c_out, s: ResNeXtBlock(c_in, c_out, s, extra=SE))
extra = count(se_resnext50) - count(resnext50)
print(f"SE thêm {extra / 1e6:.2f} triệu tham số ({extra / count(resnext50):.1%})")
```

Kết quả:

```text
trọng số: (2, 256) | đầu ra: (2, 256, 14, 14)
SE thêm 2.53 triệu tham số (10.1%)
```

`lambda c_in, c_out, s: ...` là hàm viết trên một dòng, ở đây dùng để tạo khối ResNeXt có gắn thêm `SE`. ResNet-50 có cùng số kênh ra ở mỗi khối, nên số tham số SE thêm vào cũng là 2,53 triệu.

## So sánh ba mạng

| | ResNeXt | DenseNet | SE-Net |
|---|---|---|---|
| Sửa ở đâu | lớp $3 \times 3$ trong khối | thay phép cộng bằng phép nối | thêm khối SE ở cuối nhánh phần dư |
| Lợi chính | chính xác hơn với cùng số phép nhân cộng | ít tham số | chính xác hơn, gần như không thêm phép nhân cộng |
| Giá phải trả | grouped convolution chạy chậm hơn trên GPU | tốn bộ nhớ khi train | thêm khoảng 10% tham số |

Các ý này có thể kết hợp với nhau, như mạng ResNeXt có gắn SE trong phần code.

**Bài tiếp theo:** MobileNet và EfficientNet, hai mạng có rất ít tham số và phép nhân cộng để chạy được trên điện thoại.

## Tham khảo

- S. Xie và cộng sự, [*Aggregated Residual Transformations for Deep Neural Networks*](https://arxiv.org/abs/1611.05431), 2016.
- G. Huang và cộng sự, [*Densely Connected Convolutional Networks*](https://arxiv.org/abs/1608.06993), 2016.
- J. Hu và cộng sự, [*Squeeze-and-Excitation Networks*](https://arxiv.org/abs/1709.01507), 2017.
- Accuracy, số tham số và số phép nhân cộng của mô hình có sẵn: tài liệu `torchvision.models`.
- Hình 2: A. Zhang và cộng sự, [*Dive into Deep Learning*](https://d2l.ai), giấy phép [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Đã cắt bớt lề.
- Code vẽ các hình còn lại: `figures/resnext_figures.py`.
