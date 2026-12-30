---
title: 'CNN nhẹ: MobileNet và EfficientNet'
date: '2026-12-29'
summary: Depthwise separable convolution của MobileNetV1, khối inverted residual của MobileNetV2, khối MBConv của EfficientNet, và cách EfficientNet phóng to mạng theo cả độ sâu, độ rộng và cỡ ảnh.
lessons:
- mobilenet
tags:
- CNN
- MobileNet
- EfficientNet
- depthwise convolution
- inverted residual
- MBConv
- pytorch
lang: vi
---

> **Bài này trả lời:** làm sao để CNN đủ nhẹ để chạy trên điện thoại, và khi có thêm tài nguyên thì nên phóng to mạng theo hướng nào?
>
> **Nên đọc trước:** Các biến thể của convolution, ResNet, ResNeXt, DenseNet và SE-Net.

## MobileNetV1

MobileNetV1 do Andrew Howard và cộng sự ở Google công bố năm 2017.

### Bối cảnh ra đời

Các mạng trước nhắm tới độ chính xác và chạy trên GPU mạnh. Điện thoại, camera hay robot thì ít bộ nhớ, dùng pin và cần trả lời ngay.

Độ nặng của một mạng thường đo bằng hai con số:

- **Số tham số:** số trọng số phải lưu.
- **Số phép nhân cộng** (multiply-add, viết tắt MAdds): một phép nhân cộng là nhân một trọng số với một giá trị đầu vào rồi cộng vào tổng đang tính. Ví dụ nhân lọc $3 \times 3$ trên ảnh 3 kênh cần $3 \cdot 3 \cdot 3 = 27$ phép nhân cộng cho **một** số ở đầu ra.

ResNet-50 cần khoảng 4 tỉ phép nhân cộng cho một ảnh. MobileNet tìm cách giảm mạnh con số này mà độ chính xác chỉ giảm ít.

### Ý tưởng chính

**Tích chập thường** làm hai việc cùng lúc: nhìn các pixel xung quanh và trộn các kênh. Lấy ví dụ 3 kênh vào, 4 kênh ra, nhân lọc $3 \times 3$. Mỗi kênh ra cần một nhân lọc $3 \times 3 \times 3$ riêng:

![Hình 1: tích chập thường với 3 kênh vào và 4 kênh ra. Mỗi hàng ở giữa là một nhân lọc, gồm 3 lớp ứng với 3 kênh vào.](figures/standard-conv.png)

**Depthwise separable convolution** tách hai việc đó thành hai bước:

1. **Depthwise convolution:** mỗi kênh vào có một nhân lọc $3 \times 3$ riêng, chỉ nhìn trong kênh đó. Có 3 kênh vào thì ra 3 kênh.
2. **Pointwise convolution:** tích chập $1 \times 1$ trên 3 kênh vừa có. Mỗi nhân lọc lấy 3 số ở cùng một vị trí, nhân với 3 trọng số rồi cộng lại. Có 4 nhân lọc thì ra 4 kênh.

![Hình 2: depthwise separable convolution với cùng 3 kênh vào và 4 kênh ra. Bước 1 xử lý từng kênh riêng, bước 2 trộn các kênh.](figures/depthwise-separable.png)

Hai cách cho đầu ra cùng kích thước. Giả sử feature map cỡ $8 \times 8$, tức là mỗi nhân lọc được áp ở 64 vị trí:

| Cách làm | Trọng số | Phép nhân cộng |
|---|---|---|
| Tích chập thường | $4 \cdot 27 = 108$ | $108 \cdot 64 = 6912$ |
| Bước 1, depthwise | $3 \cdot 9 = 27$ | $27 \cdot 64 = 1728$ |
| Bước 2, pointwise | $4 \cdot 3 = 12$ | $12 \cdot 64 = 768$ |
| Tổng hai bước | 39 | 2496 |

Cách tách cần $2496 / 6912 \approx 36\%$ số phép tính.

**Công thức tổng quát.** Gọi $M$ là số kênh vào, $N$ là số kênh ra, $K$ là cạnh nhân lọc và $D$ là cạnh của feature map đầu ra. Số phép nhân cộng là:

$$
\text{thường: } K^2 M N D^2, \qquad \text{tách: } \underbrace{K^2 M D^2}_{\text{depthwise}} + \underbrace{M N D^2}_{\text{pointwise}}.
$$

Chia cách tách cho cách thường:

$$
\frac{K^2 M D^2 + M N D^2}{K^2 M N D^2} = \frac{1}{N} + \frac{1}{K^2}.
$$

Thử lại với ví dụ trên: $\frac{1}{4} + \frac{1}{9} \approx 0{,}36$, đúng bằng 36%. Trong mạng thật $N$ thường từ 64 trở lên, nên $1/N$ rất nhỏ và tỉ số gần $1/9$. Với nhân lọc $3 \times 3$, số phép tính giảm khoảng 8 đến 9 lần.

Depthwise convolution chính là grouped convolution của ResNeXt khi số nhóm bằng số kênh. Bài Các biến thể của convolution có thêm ví dụ tính tay cho từng bước.

### Kiến trúc mạng

**Khối depthwise separable** của V1 gồm hai bước ở trên, sau mỗi bước có BatchNorm (BN) và ReLU:

![Hình 3: khối depthwise separable của MobileNetV1. Khi cần giảm kích thước ảnh, stride 2 đặt ở lớp depthwise.](figures/mobilenetv1-block.png)

**Cả mạng** xếp thẳng 13 khối như vậy sau một lớp tích chập thường. V1 giống VGG ở chỗ không có shortcut:

![Hình 4: kiến trúc MobileNetV1. Mỗi lát tím là một khối depthwise separable. Cạnh của khối hộp ứng với kích thước không gian, bề dày ứng với số kênh, tỉ lệ chỉ để minh họa. Stride 2 nằm ở khối đầu của nhóm.](figures/mobilenetv1-architecture.png)

Khi kích thước giảm một nửa, số kênh tăng gấp đôi. Mạng không có max pooling, việc giảm kích thước do stride 2 đảm nhận. Trước lớp fully connected là average pooling toàn ảnh: mỗi kênh $7 \times 7$ còn một số, nên lớp fc chỉ cần khoảng 1 triệu tham số.

**Hai hệ số chỉnh kích thước.** Người dùng chọn chúng trước khi train:

- **Width multiplier** nhân số kênh của mọi lớp. Với hệ số 0,5, lớp 64 kênh còn 32 kênh.
- **Resolution multiplier** nhân cỡ ảnh đầu vào, ví dụ từ 224 xuống 160.

Trong paper, hệ số độ rộng 0,5 giảm số phép tính từ 569 xuống 149 triệu, còn top-1 accuracy giảm từ 70,6% xuống 63,7%.

### Dataset và benchmark

Paper train trên ImageNet-1K. Phép so sánh đáng chú ý nhất là cùng một kiến trúc, chỉ đổi loại tích chập:

| Mạng | Top-1 accuracy | Tham số | Phép nhân cộng |
|---|---|---|---|
| Dùng tích chập thường | 71,7% | 29,3 triệu | 4866 triệu |
| Dùng depthwise separable | 70,6% | 4,2 triệu | 569 triệu |

Tách tích chập làm hai bước giúp giảm phép tính 8,6 lần, đổi lại mất 1,1 điểm phần trăm accuracy.

### Ưu điểm

- Rất ít tham số và phép tính so với độ chính xác đạt được.
- Chỉnh được kích thước theo thiết bị bằng hai hệ số.
- Cấu trúc đơn giản, chỉ lặp lại một loại khối.

### Hạn chế

- Không có shortcut, nên không có đường truyền gradient thẳng như ResNet.
- Lớp depthwise làm việc trên số kênh sẵn có. Kênh ít thì mỗi khối trích được ít đặc trưng.
- ReLU đặt sau mọi lớp, kể cả lớp có ít kênh, nên có thể làm mất thông tin. V2 sửa cả ba điểm này.

### Code

**So sánh hai kiểu tích chập.**

```python
import torch
from torch import nn

def count(module):
    return sum(p.numel() for p in module.parameters())

def compare(M, N):
    standard = nn.Conv2d(M, N, 3, padding=1, bias=False)
    separable = nn.Sequential(nn.Conv2d(M, M, 3, padding=1, groups=M, bias=False),    # depthwise
                              nn.Conv2d(M, N, 1, bias=False))                         # pointwise
    x = torch.randn(1, M, 8, 8)
    assert standard(x).shape == separable(x).shape
    print(f"{M} -> {N} kênh, thường: {count(standard)}, tách: {count(separable)}, "
          f"tỉ số: {count(separable) / count(standard):.4f}, công thức: {1 / N + 1 / 9:.4f}")

compare(3, 4)
compare(128, 256)
```

Kết quả:

```text
3 -> 4 kênh, thường: 108, tách: 39, tỉ số: 0.3611, công thức: 0.3611
128 -> 256 kênh, thường: 294912, tách: 33920, tỉ số: 0.1150, công thức: 0.1150
```

- `groups=M`: số nhóm bằng số kênh, mỗi nhóm đúng một kênh, tức là depthwise.
- `assert`: báo lỗi nếu điều kiện sai. Ở đây nó kiểm tra hai cách cho đầu ra cùng kích thước.

**Cả mạng MobileNetV1.**

```python
def conv_bn(c_in, c_out, k=3, stride=1, groups=1):
    return [nn.Conv2d(c_in, c_out, k, stride, padding=k // 2, groups=groups, bias=False), nn.BatchNorm2d(c_out)]

def mobilenet_v1(classes=1000):
    # số kênh ra và stride của 13 khối
    config = [(64, 1), (128, 2), (128, 1), (256, 2), (256, 1), (512, 2), *[(512, 1)] * 5, (1024, 2), (1024, 1)]
    layers, c_in = [*conv_bn(3, 32, 3, 2), nn.ReLU()], 32
    for c, s in config:
        layers += [*conv_bn(c_in, c_in, 3, s, groups=c_in), nn.ReLU(), *conv_bn(c_in, c, 1), nn.ReLU()]
        c_in = c
    return nn.Sequential(*layers, nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Linear(c_in, classes))

v1 = mobilenet_v1().eval()
print("MobileNetV1:", count(v1), "| đầu ra:", tuple(v1(torch.zeros(1, 3, 224, 224)).shape))
```

Kết quả:

```text
MobileNetV1: 4231976 | đầu ra: (1, 1000)
```

- `*[(512, 1)] * 5`: lặp cặp `(512, 1)` năm lần rồi trải ra trong danh sách.
- `*conv_bn(...)`: `conv_bn` trả về một list hai lớp, dấu `*` trải chúng ra.

Con số khớp với 4,2 triệu tham số trong paper.

## MobileNetV2

MobileNetV2 do Mark Sandler và cộng sự ở Google công bố năm 2018.

### Bối cảnh ra đời

V1 đã nhẹ, nhưng còn ba hạn chế nêu ở trên: không có shortcut, depthwise làm việc trên ít kênh, và ReLU làm mất thông tin. Thêm shortcut kiểu ResNet vào thì phải giữ lại các feature map nhiều kênh, tốn bộ nhớ trên điện thoại.

### Ý tưởng chính

V2 vẫn dùng depthwise separable convolution, nhưng đặt nó trong một khối mới tên là **inverted residual**: tăng số kênh, lọc bằng depthwise, giảm số kênh, rồi cộng với đầu vào. Khối này dùng hàm kích hoạt ReLU6, nên ta xem hàm này trước.

### ReLU6

ReLU6 là ReLU bị chặn trên ở 6:

$$
\text{ReLU6}(x) = \min(\max(0, x),\, 6).
$$

Phần $\max(0, x)$ là ReLU, còn $\min(\cdot, 6)$ cắt mọi giá trị lớn hơn 6.

| $x$ | $-2$ | $0$ | $3$ | $6$ | $10$ |
|---|---|---|---|---|---|
| ReLU | 0 | 0 | 3 | 6 | 10 |
| ReLU6 | 0 | 0 | 3 | 6 | 6 |

![Hình 5: ReLU và ReLU6. Hai đường trùng nhau khi x nhỏ hơn 6.](figures/relu6.png)

**Lý do dùng.** Trên điện thoại, mạng thường được **lượng tử hóa** (quantization): thay số thực 32 bit bằng số nguyên 8 bit để nhẹ và nhanh hơn. 8 bit chỉ có 256 mức, phải chia đều cho cả khoảng giá trị:

- Đầu ra nằm trong $[0, 6]$: hai mức liền nhau cách nhau $6 / 255 \approx 0{,}024$. Hai số 0,3 và 0,5 vẫn phân biệt được.
- Đầu ra của ReLU có thể rất lớn. Nếu có giá trị bằng 100, khoảng cách giữa hai mức là $100 / 255 \approx 0{,}39$. Số 0,3 và 0,5 đều bị làm tròn thành 0,39.

ReLU6 giữ khoảng giá trị nhỏ và biết trước, nên ít sai số hơn khi dùng 8 bit.

### Inverted residual

Đây là khối tạo nên MobileNetV2. EfficientNet ở phần sau cũng dùng lại nó. Lấy một khối thật trong mạng, đầu vào 24 kênh:

| Bước | Phép tính | Số kênh | Trọng số |
|---|---|---|---|
| 1. Mở rộng | conv $1 \times 1$, BN, ReLU6 | 24 → 144 | $24 \cdot 144 = 3456$ |
| 2. Lọc không gian | depthwise $3 \times 3$, BN, ReLU6 | 144 → 144 | $3^2 \cdot 144 = 1296$ |
| 3. Thu hẹp | conv $1 \times 1$, BN, **không có ReLU6** | 144 → 24 | $144 \cdot 24 = 3456$ |
| 4. Shortcut | cộng với đầu vào | 24 | 0 |

Tổng cộng 8208 trọng số, chưa tính BatchNorm. Số lần tăng kênh ở bước 1 gọi là **expansion factor**, ký hiệu $t$. Ở đây $t = 144 / 24 = 6$.

**So với bottleneck của ResNet.** Khối này đi ngược bottleneck block:

![Hình 6: bottleneck của ResNet và inverted residual của MobileNetV2. Bề dày khối ứng với số kênh, mỗi hàng dùng một tỉ lệ riêng. Hình lược bớt BatchNorm và lớp ReLU sau phép cộng của ResNet.](figures/inverted-residual.png)

| | Bottleneck của ResNet | Inverted residual |
|---|---|---|
| conv $1 \times 1$ đầu | giảm kênh: 256 → 64 | tăng kênh: 24 → 144 |
| Lớp $3 \times 3$ | tích chập thường, 64 kênh | depthwise, 144 kênh |
| conv $1 \times 1$ cuối | tăng kênh: 64 → 256 | giảm kênh: 144 → 24 |
| Shortcut nối | hai đầu rộng, 256 kênh | hai đầu hẹp, 24 kênh |
| Sau phép cộng | ReLU | không có gì |

**Tên gọi.** "Residual" vì khối học phần dư rồi cộng với đầu vào, như ResNet. "Inverted" (đảo ngược) vì hình dạng bị lật lại: ResNet rộng, hẹp, rộng, còn khối này hẹp, rộng, hẹp.

**Phần giữa rộng.** ResNet thu hẹp phần giữa vì tích chập $3 \times 3$ thường rất đắt. Trên 144 kênh, nó cần $3^2 \cdot 144 \cdot 144 = 186\,624$ trọng số. Depthwise chỉ cần 1296, ít hơn 144 lần, nên khối này làm việc trên nhiều kênh được. Nhiều kênh hơn thì lớp depthwise có nhiều nhân lọc hơn: 144 thay vì 24.

**Shortcut nối hai đầu hẹp.** Trong lúc khối đang tính, đầu vào $x$ phải nằm trong bộ nhớ để chờ phép cộng. Với feature map $56 \times 56$:

- giữ bản 24 kênh cần $56 \cdot 56 \cdot 24 = 75\,264$ số,
- giữ bản 144 kênh cần $56 \cdot 56 \cdot 144 = 451\,584$ số, gấp 6 lần.

Hai đầu hẹp đã chứa đủ thông tin cần truyền đi. 144 kênh ở giữa chỉ là chỗ làm việc tạm, tính xong thì bỏ.

**Lớp cuối không có ReLU6.** Cách làm này gọi là **linear bottleneck**: đầu ra hẹp chỉ qua phép tính tuyến tính. ReLU và ReLU6 biến mọi số âm thành 0. Lấy ví dụ đầu ra chỉ có 2 kênh, tại hai vị trí A và B:

| | Trước ReLU | Sau ReLU |
|---|---|---|
| Vị trí A | $(-3,\ 2)$ | $(0,\ 2)$ |
| Vị trí B | $(-1,\ 2)$ | $(0,\ 2)$ |

Hai vị trí vốn khác nhau, sau ReLU thì giống hệt. Các lớp sau không có cách nào phân biệt lại.

Ở phần giữa có nhiều kênh nên ReLU6 ít gây hại hơn. 144 kênh được tính từ 24 kênh, nên một thông tin thường nằm ở nhiều kênh. Ví dụ giá trị $-3$ có thể xuất hiện ở một kênh là $-3$ và ở kênh khác là $3$. Kênh thứ nhất bị xóa thành 0 nhưng kênh thứ hai vẫn giữ. Vì vậy hàm kích hoạt đặt ở phần rộng, còn phần hẹp thì bỏ. Paper ghi nhận thêm hàm phi tuyến vào phần hẹp làm accuracy giảm vài phần trăm.

### Kiến trúc mạng

Khối trong mạng có hai dạng. Phép cộng cần hai tensor cùng kích thước, nên shortcut chỉ có khi stride bằng 1 và số kênh không đổi:

![Hình 7: hai dạng khối của MobileNetV2. Dạng dưới dùng khi chuyển sang nhóm kế tiếp, lấy ví dụ từ 24 lên 32 kênh.](figures/mobilenetv2-block.png)

Cả mạng có 17 khối, chia thành 7 nhóm:

![Hình 8: kiến trúc MobileNetV2. Mỗi lát tím là một khối inverted residual, t là expansion factor, số kênh ghi dưới hình là số kênh ở đầu ra hẹp. Stride 2 chỉ nằm ở khối đầu của nhóm.](figures/mobilenetv2-architecture.png)

- **Số kênh truyền giữa các khối rất nhỏ:** chỉ từ 16 tới 320, trong khi V1 lên tới 1024.
- **Khối đầu tiên có $t = 1$:** không mở rộng, nên bỏ luôn lớp $1 \times 1$ mở đầu.
- **conv $1 \times 1$ cuối** tăng lên 1280 kênh để lớp fully connected có đủ đặc trưng.

### Dataset và benchmark

**Phân loại ảnh trên ImageNet-1K.** Số liệu của các mô hình có sẵn trong `torchvision`:

| Mạng | Top-1 accuracy | Tham số | Phép nhân cộng |
|---|---|---|---|
| ResNet-18 | 69,76% | 11,7 triệu | 1,81 tỉ |
| VGG-16 | 71,59% | 138,4 triệu | 15,47 tỉ |
| **MobileNetV2** | 71,88% | 3,5 triệu | 0,30 tỉ |
| ResNet-50 | 76,13% | 25,6 triệu | 4,09 tỉ |

MobileNetV2 chính xác ngang VGG-16 mà cần ít phép tính hơn khoảng 50 lần. So với V1 theo số liệu của paper, V2 tăng top-1 từ 70,6% lên 72,0% và giảm phép tính từ 575 xuống 300 triệu (paper V2 ghi V1 là 575 triệu, paper V1 ghi 569 triệu).

**Phát hiện vật thể trên COCO.** COCO (Common Objects in Context) là tập ảnh chuẩn cho bài toán phát hiện vật thể. Mỗi ảnh có thể chứa nhiều vật, và mỗi vật thuộc một trong 80 lớp, có một khung chữ nhật cho biết vị trí. Định dạng file nhãn của COCO nói ở bài Dataset ảnh.

Ở đây MobileNet chỉ làm phần trích đặc trưng, phía sau gắn thêm phần dự đoán khung. Độ đo là **mAP**, càng cao càng tốt, tính cả việc đoán đúng lớp lẫn đặt khung đúng chỗ. Với cùng phần dự đoán khung, V1 đạt mAP 22,2 với 1,3 tỉ phép nhân cộng, V2 đạt 22,1 với 0,8 tỉ. Hai mạng ngang nhau về độ chính xác, V2 nhẹ hơn.

### Ưu điểm

- Chính xác hơn V1 mà chỉ cần khoảng một nửa số phép tính.
- Có shortcut nên dễ train, và shortcut tốn ít bộ nhớ.
- Inverted residual trở thành khối chuẩn cho mạng nhẹ.

### Hạn chế

- **Ít phép tính không đồng nghĩa nhanh tương ứng.** Depthwise convolution đọc nhiều bộ nhớ so với số phép tính, nên trên GPU tốc độ không tăng nhiều như con số lý thuyết. Phần code của EfficientNet có đo thời gian trên CPU.
- Độ chính xác vẫn thấp hơn các mạng lớn.
- Lượng tử hóa vẫn khó: các kênh trong lớp depthwise có thể có khoảng giá trị rất khác nhau, nên dùng chung một thang chia mức thì sai số lớn.

### Code

**ReLU6 và khối inverted residual.**

```python
print(nn.ReLU6()(torch.tensor([-2., 0., 3., 6., 10.])))

class InvertedResidual(nn.Module):
    def __init__(self, c_in, c_out, stride, expand):
        super().__init__()
        c = c_in * expand
        layers = []
        if expand != 1:
            layers += [*conv_bn(c_in, c, 1), nn.ReLU6()]                 # 1. mở rộng
        layers += [*conv_bn(c, c, 3, stride, groups=c), nn.ReLU6()]      # 2. depthwise
        layers += conv_bn(c, c_out, 1)                                   # 3. thu hẹp, không có ReLU6
        self.f = nn.Sequential(*layers)
        self.use_shortcut = stride == 1 and c_in == c_out

    def forward(self, x):
        return x + self.f(x) if self.use_shortcut else self.f(x)

block = InvertedResidual(24, 24, stride=1, expand=6)
print("trọng số từng lớp conv:", [count(m) for m in block.f if isinstance(m, nn.Conv2d)])
```

Kết quả:

```text
tensor([0., 0., 3., 6., 6.])
trọng số từng lớp conv: [3456, 1296, 3456]
```

- `expand`: chính là $t$. Khối đầu tiên của mạng dùng 1 nên bỏ lớp $1 \times 1$ mở đầu.
- `self.use_shortcut`: chỉ cộng với đầu vào khi hai tensor cùng kích thước.
- Ba con số khớp với bảng ở phần [Inverted residual](#inverted-residual).

**Cả mạng MobileNetV2.**

```python
from torchvision import models

def mobilenet_v2(classes=1000):
    # expand, số kênh ra, số khối, stride của khối đầu
    config = [(1, 16, 1, 1), (6, 24, 2, 2), (6, 32, 3, 2), (6, 64, 4, 2), (6, 96, 3, 1), (6, 160, 3, 2), (6, 320, 1, 1)]
    layers, c_in = [*conv_bn(3, 32, 3, 2), nn.ReLU6()], 32
    for expand, c, n, s in config:
        for i in range(n):
            layers.append(InvertedResidual(c_in, c, s if i == 0 else 1, expand))
            c_in = c
    layers += [*conv_bn(320, 1280, 1), nn.ReLU6(), nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Dropout(0.2), nn.Linear(1280, classes)]
    return nn.Sequential(*layers)

mine = mobilenet_v2()
print("MobileNetV2:", count(mine), "| torchvision:", count(models.mobilenet_v2(weights=None)))
print(tuple(mine.eval()(torch.zeros(1, 3, 224, 224)).shape))
```

Kết quả:

```text
MobileNetV2: 3504872 | torchvision: 3504872
(1, 1000)
```

Mỗi dòng của `config` là một nhóm khối trong hình 8.

## EfficientNet

EfficientNet do Mingxing Tan và Quoc V. Le ở Google công bố năm 2019, gồm 8 mạng từ B0 tới B7.

### Bối cảnh ra đời

Khi có thêm tài nguyên, ta muốn mạng lớn hơn để chính xác hơn. Có ba chiều để phóng to một CNN:

- **Độ sâu:** thêm lớp, như từ ResNet-18 lên ResNet-152.
- **Độ rộng:** thêm kênh ở mỗi lớp.
- **Cỡ ảnh:** đưa ảnh lớn hơn vào, nên mọi feature map đều lớn hơn.

![Hình 9: các cách phóng to một mạng. Mỗi lát là một khối, bề dày ứng với số kênh, cạnh ứng với kích thước feature map.](figures/scaling-dimensions.png)

Trước đó người ta thường chỉ tăng một chiều và chọn mức tăng bằng thử nghiệm. Càng tăng một chiều thì accuracy càng tăng chậm. Ba chiều lại phụ thuộc nhau: ảnh lớn hơn thì cần thêm lớp để vùng nhìn đủ rộng, và thêm kênh để bắt được nhiều chi tiết hơn.

### Ý tưởng chính

EfficientNet làm theo hai bước:

1. **Tìm một mạng nhỏ nhưng tốt**, đặt tên là B0. Mạng này ghép từ khối MBConv.
2. **Phóng to B0** theo cả ba chiều cùng lúc bằng một quy tắc chung, gọi là **compound scaling**. Kết quả là B1 tới B7.

Phần dưới đi theo đúng thứ tự đó: hàm SiLU, khối MBConv, mạng B0, rồi cách phóng to.

### SiLU

SiLU (Sigmoid Linear Unit, còn gọi là Swish) là hàm kích hoạt EfficientNet dùng thay cho ReLU6:

$$
\text{SiLU}(x) = x \cdot \sigma(x), \qquad \sigma(x) = \frac{1}{1 + e^{-x}}.
$$

$\sigma(x)$ là sigmoid, luôn nằm giữa 0 và 1. Có thể đọc công thức là "giữ lại bao nhiêu phần của $x$". Khi $x$ rất lớn thì $\sigma(x) \approx 1$, đầu ra gần bằng $x$. Khi $x$ rất âm thì $\sigma(x) \approx 0$, đầu ra gần bằng 0.

| $x$ | $-4$ | $-1$ | $0$ | $1$ | $4$ |
|---|---|---|---|---|---|
| $\sigma(x)$ | 0,02 | 0,27 | 0,50 | 0,73 | 0,98 |
| ReLU | 0 | 0 | 0 | 1 | 4 |
| SiLU | $-0{,}07$ | $-0{,}27$ | 0 | 0,73 | 3,93 |

![Hình 10: ReLU và SiLU. Hai hàm gần trùng nhau ở hai đầu, khác nhau ở vùng quanh 0.](figures/silu.png)

**Lý do dùng.** SiLU trơn, không gãy góc tại 0. Phía âm nó vẫn có đạo hàm khác 0, nên neuron nhận $x$ âm vẫn còn được cập nhật, khác với ReLU. Trong paper giới thiệu Swish, đổi ReLU sang Swish làm top-1 trên ImageNet tăng 0,6 và 0,9 điểm phần trăm ở hai mạng được thử. Đổi lại, SiLU phải tính hàm mũ nên tốn hơn, và đầu ra không bị chặn trên như ReLU6.

### MBConv

**MBConv là viết tắt của mobile inverted bottleneck convolution. Nó chính là khối [inverted residual](#inverted-residual) của MobileNetV2**, vẫn gồm ba lớp mở rộng, depthwise, thu hẹp và shortcut. EfficientNet sửa ba chỗ:

1. **Thêm khối SE** vào giữa lớp depthwise và lớp thu hẹp. SE tính cho mỗi kênh một trọng số từ 0 đến 1 rồi nhân vào kênh đó, để tăng kênh có ích và giảm kênh không liên quan.
2. **SiLU thay cho ReLU6.** Lớp thu hẹp vẫn không có hàm kích hoạt.
3. **Lớp depthwise dùng nhân lọc $3 \times 3$ hoặc $5 \times 5$**, tùy stage.

![Hình 11: khối MBConv6 với nhân lọc 5x5, 40 kênh vào và 40 kênh ra. Hàng dưới là chi tiết khối SE.](figures/mbconv-block.png)

**Con số sau tên** là expansion factor $t$:

- **MBConv6:** mở rộng 6 lần. Với 40 kênh vào, phần giữa có $40 \cdot 6 = 240$ kênh.
- **MBConv1:** $t = 1$, không mở rộng, nên bỏ lớp conv $1 \times 1$ đầu tiên. Với 32 kênh vào, lớp depthwise làm việc luôn trên 32 kênh.

Ký hiệu "MBConv6, $5 \times 5$" vì vậy có nghĩa là mở rộng 6 lần, nhân lọc depthwise cỡ $5 \times 5$. Số 6 này không liên quan tới số 6 trong ReLU6.

Trong khối SE, 240 kênh được nén còn 10 rồi tăng lại 240. Số 10 bằng một phần tư số kênh **vào khối** (40), không phải một phần tư của 240.

### Kiến trúc EfficientNet-B0

**B0 được tìm tự động** bằng **neural architecture search** (NAS). Đây là cách để một thuật toán thử nhiều kiến trúc (loại khối, cỡ nhân lọc, số khối, số kênh), chấm điểm từng cái rồi đề xuất cái tốt hơn. Điểm ở đây tính theo cả accuracy và số phép tính, với mức nhắm tới khoảng 400 triệu phép nhân cộng.

Kết quả là mạng 9 **stage**. Mỗi stage gồm các khối cùng loại, cùng số kênh ra:

![Hình 12: kiến trúc EfficientNet-B0. Số in đậm là thứ tự stage, mỗi lát tím là một khối MBConv. MB6 5x5 là MBConv6 với nhân lọc 5x5. Pooling và fc thuộc stage 9. Kích thước ghi dưới hình là kích thước ra.](figures/efficientnet-b0.png)

| Stage | Khối | Cỡ ảnh vào | Cỡ ảnh ra | Kênh ra | Số khối |
|---|---|---|---|---|---|
| 1 | conv $3 \times 3$ | 224 | 112 | 32 | 1 |
| 2 | MBConv1, $3 \times 3$ | 112 | 112 | 16 | 1 |
| 3 | MBConv6, $3 \times 3$ | 112 | 56 | 24 | 2 |
| 4 | MBConv6, $5 \times 5$ | 56 | 28 | 40 | 2 |
| 5 | MBConv6, $3 \times 3$ | 28 | 14 | 80 | 3 |
| 6 | MBConv6, $5 \times 5$ | 14 | 14 | 112 | 3 |
| 7 | MBConv6, $5 \times 5$ | 14 | 7 | 192 | 4 |
| 8 | MBConv6, $3 \times 3$ | 7 | 7 | 320 | 1 |
| 9 | conv $1 \times 1$, pooling, fc | 7 | 1 | 1280 | 1 |

Khung này rất giống MobileNetV2 ở hình 8. Khác biệt là loại khối, vài stage dùng nhân lọc $5 \times 5$, và số khối, số kênh do NAS chọn.

### Compound scaling

**Bài toán.** Ta đã có B0, cần khoảng 0,39 tỉ phép nhân cộng. Giờ muốn một mạng tốn gấp đôi phép tính và chính xác hơn. Cần thêm bao nhiêu khối, bao nhiêu kênh, và ảnh lớn thêm bao nhiêu? Ba số $\alpha$, $\beta$, $\gamma$ là câu trả lời.

**Ý nghĩa của ba số.** Mỗi số cho biết một chiều được nhân lên bao nhiêu khi tăng mạng **một nấc**:

| Số | Nhân vào | Giá trị tìm được | Mỗi nấc |
|---|---|---|---|
| $\alpha$ | độ sâu, tức số khối của mỗi stage | 1,2 | thêm 20% số khối |
| $\beta$ | độ rộng, tức số kênh của mỗi lớp | 1,1 | thêm 10% số kênh |
| $\gamma$ | cỡ ảnh đầu vào | 1,15 | ảnh có cạnh dài thêm 15% |

Số nấc ký hiệu là $\phi$. Tăng $\phi$ nấc nghĩa là nhân $\phi$ lần:

$$
\text{độ sâu: } d = \alpha^\phi, \qquad \text{độ rộng: } w = \beta^\phi, \qquad \text{cỡ ảnh: } r = \gamma^\phi.
$$

$\phi = 0$ thì $d = w = r = 1$, chính là B0. $\phi$ do người dùng chọn theo tài nguyên đang có.

**Áp vào một stage thật.** Lấy stage 5 của B0, có 3 khối, 80 kênh ra, feature map vào $28 \times 28$:

| | Số khối | Số kênh | Cỡ ảnh đầu vào mạng | Cỡ feature map vào stage 5 |
|---|---|---|---|---|
| B0, $\phi = 0$ | 3 | 80 | 224 | 28 |
| $\phi = 1$ | $3 \cdot 1{,}2 = 3{,}6 \to 4$ | $80 \cdot 1{,}1 = 88$ | $224 \cdot 1{,}15 \approx 258$ | 33 |
| $\phi = 2$ | $3 \cdot 1{,}2^2 = 4{,}3 \to 5$ | $80 \cdot 1{,}1^2 = 96{,}8 \to 96$ | $224 \cdot 1{,}15^2 \approx 296$ | 37 |
| B3 trong `torchvision` | 5 | 96 | 300 | 38 |

Số khối được làm tròn lên, số kênh làm tròn về bội của 8. Làm như vậy cho mọi stage thì được một mạng mới, lớn hơn B0. Dòng $\phi = 2$ gần như trùng với B3 thật. Cỡ feature map giảm một nửa ba lần trước stage 5, mỗi lần làm tròn lên, ví dụ 258 → 129 → 65 → 33.

Vậy đóng góp của $\alpha$, $\beta$, $\gamma$ là **quyết định hình dạng của các mạng lớn trước khi train**. Chúng không phải trọng số, không được học bằng gradient, và không xuất hiện khi mạng chạy. Khi đã có số khối, số kênh và cỡ ảnh, B3 là một CNN bình thường, được khởi tạo và train từ đầu.

**Ràng buộc về số phép tính.** Ba số không được chọn tùy ý, vì mỗi chiều làm tăng phép tính một kiểu. Lấy một lớp conv $3 \times 3$ thường, 80 kênh vào, 80 kênh ra, feature map $14 \times 14$. Lớp này cần $3^2 \cdot 80 \cdot 80 \cdot 14^2 \approx 11{,}3$ triệu phép nhân cộng:

| Thay đổi | Phép nhân cộng | Tăng |
|---|---|---|
| Gấp đôi độ sâu: hai lớp như vậy | $2 \cdot 11{,}3 \approx 22{,}6$ triệu | 2 lần |
| Gấp đôi độ rộng: 160 vào, 160 ra | $3^2 \cdot 160 \cdot 160 \cdot 14^2 \approx 45{,}2$ triệu | 4 lần |
| Gấp đôi cỡ ảnh: feature map $28 \times 28$ | $3^2 \cdot 80 \cdot 80 \cdot 28^2 \approx 45{,}2$ triệu | 4 lần |

Độ rộng tính hai lần vì cả kênh vào và kênh ra đều tăng. Cỡ ảnh tính hai lần vì cả chiều cao và chiều rộng đều tăng. Do đó khi nhân ba chiều với $\alpha$, $\beta$, $\gamma$, số phép tính được nhân với $\alpha \cdot \beta^2 \cdot \gamma^2$. Paper đặt điều kiện:

$$
\alpha \cdot \beta^2 \cdot \gamma^2 \approx 2, \qquad \alpha, \beta, \gamma \geq 1.
$$

Nghĩa là mỗi nấc tốn khoảng gấp đôi phép tính, và $\phi$ nấc tốn khoảng $2^\phi$ lần. Thử với bộ số tìm được: $1{,}2 \cdot 1{,}1^2 \cdot 1{,}15^2 = 1{,}2 \cdot 1{,}21 \cdot 1{,}3225 \approx 1{,}92$.

**Cách tìm ba số.** Nhiều bộ ba cùng thỏa ràng buộc. Ví dụ $(2;\ 1;\ 1)$ dồn hết vào độ sâu, còn $(1{,}2;\ 1{,}1;\ 1{,}15)$ chia cho cả ba. Chúng tốn phép tính gần như nhau nhưng accuracy khác nhau, nên phải thử:

1. Cố định $\phi = 1$, tức là chỉ xét các mạng tốn khoảng gấp đôi B0.
2. Lập một lưới các bộ $(\alpha, \beta, \gamma)$ thỏa ràng buộc. Với mỗi bộ, phóng to B0, train và đo accuracy. Cách thử lần lượt các điểm trên lưới gọi là **grid search**.
3. Giữ bộ có accuracy cao nhất: $\alpha = 1{,}2$, $\beta = 1{,}1$, $\gamma = 1{,}15$.
4. Từ đây **không tìm lại nữa**. Giữ nguyên ba số, chỉ tăng $\phi$ để ra các mạng lớn hơn, tới B7.

Việc tìm kiếm chỉ làm một lần trên mạng nhỏ. Tìm trực tiếp ở cỡ B7 thì mỗi lần thử phải train một mạng 37 tỉ phép nhân cộng, quá tốn.

**Các mạng B1 tới B7.** Hệ số thật đã được làm tròn. Số sau chữ B là tên gọi, không phải giá trị $\phi$:

| Mạng | Độ sâu nhân | Độ rộng nhân | Cỡ ảnh |
|---|---|---|---|
| B0 | 1,0 | 1,0 | 224 |
| B1 | 1,1 | 1,0 | 240 |
| B3 | 1,4 | 1,2 | 300 |
| B4 | 1,8 | 1,4 | 380 |
| B7 | 3,1 | 2,0 | 600 |

Cả ba cột cùng tăng dần. Đó là compound scaling.

**So với tăng một chiều.** Paper phóng to B0 bằng bốn cách có số phép tính gần bằng nhau:

![Hình 13: phóng to B0 theo từng chiều và theo cả ba chiều. Cột cuối nhân độ sâu 1,4, độ rộng 1,2 và cỡ ảnh 1,3. Trục tung bắt đầu từ 75%.](figures/compound-scaling.png)

Tăng một chiều chỉ đạt khoảng 79%, tăng cả ba đạt 81,1%. Cột cuối có hệ số ứng với $\phi = 2$. B0 trong thí nghiệm này là 77,3%, lệch nhẹ so với 77,1% ở bảng dưới vì paper ghi hai số khác nhau ở hai bảng.

### Dataset và benchmark

ImageNet-1K, một mạng, một lần cắt ảnh, theo số liệu của paper:

| Mạng | Top-1 accuracy | Tham số | Phép nhân cộng |
|---|---|---|---|
| EfficientNet-B0 | 77,1% | 5,3 triệu | 0,39 tỉ |
| ResNet-50 | 76,0% | 26 triệu | 4,1 tỉ |
| EfficientNet-B1 | 79,1% | 7,8 triệu | 0,70 tỉ |
| ResNet-152 | 77,8% | 60 triệu | 11 tỉ |
| EfficientNet-B4 | 82,9% | 19 triệu | 4,2 tỉ |
| EfficientNet-B7 | 84,3% | 66 triệu | 37 tỉ |

B4 dùng số phép tính gần bằng ResNet-50 mà top-1 cao hơn gần 7 điểm phần trăm.

Hai mạng không được train giống nhau, nên không phải toàn bộ khoảng cách đến từ kiến trúc. EfficientNet dùng thêm hai kỹ thuật chống overfitting:

- **AutoAugment:** bộ phép biến đổi ảnh khi augmentation được chọn bằng thuật toán tìm kiếm thay vì chọn bằng tay.
- **Stochastic depth:** khi train, ngẫu nhiên bỏ qua một số khối, chỉ giữ shortcut của chúng.

Số của ResNet-50 là theo cách train cũ. Khi train lại bằng công thức mới, ResNet-50 trong `torchvision` đạt 80,86%.

### Ưu điểm

- Độ chính xác cao so với số tham số và số phép tính.
- Có sẵn 8 cỡ, chọn theo tài nguyên.
- Compound scaling áp dụng được cho mạng khác. Trong paper, với khoảng 16 tỉ phép nhân cộng, ResNet-50 tăng cả ba chiều đạt 78,8%, còn chỉ tăng độ sâu đạt 78,1%.

### Hạn chế

- **Train chậm và tốn bộ nhớ** ở các bản lớn, vì cỡ ảnh lớn và depthwise convolution chạy không hiệu quả trên GPU.
- **Khó đạt lại kết quả** nếu không theo đúng công thức train.
- B0 tìm bằng NAS nên cần rất nhiều tài nguyên tính toán, và khó giải thích lý do từng stage có hình dạng như vậy.
- $\alpha$, $\beta$, $\gamma$ được tìm trên B0 ở $\phi = 1$. Không có gì bảo đảm chúng vẫn là bộ tốt nhất ở cỡ B7.
- Tối ưu theo số phép tính, không phải theo thời gian chạy thật.

### Code

**Lưới các bộ ba thỏa ràng buộc.** Ví dụ này lập lưới với bước 0,05. Bước này chọn để minh họa, không lấy từ paper.

```python
steps = [round(1 + 0.05 * i, 2) for i in range(21)]                 # 1.0, 1.05, ..., 2.0
grid = [(a, b, g) for a in steps for b in steps for g in steps if abs(a * b**2 * g**2 - 2) <= 0.1]
print("số bộ ba:", len(grid), "| có (1.2, 1.1, 1.15):", (1.2, 1.1, 1.15) in grid)
```

Kết quả:

```text
số bộ ba: 108 | có (1.2, 1.1, 1.15): True
```

- `[... for a in steps for b in steps for g in steps if ...]`: ba vòng lặp lồng nhau, chỉ giữ bộ ba thỏa điều kiện sau `if`.

Mỗi bộ ba ứng với một mạng phải train. Đây là lý do chỉ tìm trên mạng nhỏ.

**Phóng to stage 5 theo số nấc.**

```python
import math

alpha, beta, gamma = 1.2, 1.1, 1.15
for phi in (0, 1, 2, 3):
    d, w, r = alpha**phi, beta**phi, gamma**phi
    print(f"phi = {phi}: {math.ceil(3 * d)} khối, {round(80 * w / 8) * 8} kênh, ảnh {224 * r:.0f}, phép tính x{d * w**2 * r**2:.2f}")

for name in ("efficientnet_b0", "efficientnet_b3"):
    stage5 = getattr(models, name)(weights=None).features[4]
    print(f"{name}: {len(stage5)} khối, {stage5[0].out_channels} kênh")
```

Kết quả:

```text
phi = 0: 3 khối, 80 kênh, ảnh 224, phép tính x1.00
phi = 1: 4 khối, 88 kênh, ảnh 258, phép tính x1.92
phi = 2: 5 khối, 96 kênh, ảnh 296, phép tính x3.69
phi = 3: 6 khối, 104 kênh, ảnh 341, phép tính x7.08
efficientnet_b0: 3 khối, 80 kênh
efficientnet_b3: 5 khối, 96 kênh
```

- `math.ceil`: làm tròn lên.
- `round(80 * w / 8) * 8`: làm tròn về bội gần nhất của 8.
- `getattr(models, name)`: lấy hàm có tên `name` trong `models`.
- `features[4]`: phần tử 0 là stage 1, nên phần tử 4 là stage 5.

Stage 5 của B3 có đúng 5 khối và 96 kênh như dòng `phi = 2`. Số phép tính của cả mạng thì lệch hơn: B3 tốn 1,83 tỉ, gấp khoảng 4,7 lần B0 thay vì 3,69, chủ yếu vì số khối được làm tròn lên ở mọi stage.

**Khối MBConv.**

```python
print(nn.SiLU()(torch.tensor([-4., -1., 0., 1., 4.])))

class MBConv(nn.Module):
    def __init__(self, c_in, c_out, k, stride, expand):
        super().__init__()
        c, squeeze = c_in * expand, max(1, c_in // 4)
        self.expand = nn.Sequential(*conv_bn(c_in, c, 1), nn.SiLU()) if expand != 1 else nn.Identity()
        self.depthwise = nn.Sequential(*conv_bn(c, c, k, stride, groups=c), nn.SiLU())
        self.se = nn.Sequential(nn.AdaptiveAvgPool2d(1), nn.Conv2d(c, squeeze, 1), nn.SiLU(),
                                nn.Conv2d(squeeze, c, 1), nn.Sigmoid())
        self.project = nn.Sequential(*conv_bn(c, c_out, 1))
        self.use_shortcut = stride == 1 and c_in == c_out

    def forward(self, x):
        h = self.depthwise(self.expand(x))
        h = self.project(h * self.se(h))
        return x + h if self.use_shortcut else h
```

Kết quả:

```text
tensor([-0.0719, -0.2689,  0.0000,  0.7311,  3.9281])
```

- `nn.Conv2d(c, squeeze, 1)` trên feature map $1 \times 1$ tương đương với `nn.Linear`, viết vậy để khỏi đổi hình dạng tensor.
- `h * self.se(h)`: nhân mỗi kênh của `h` với trọng số của nó.
- `nn.Identity()`: trả lại đúng đầu vào, dùng cho MBConv1.

**Cả mạng B0.**

```python
def efficientnet_b0(classes=1000):
    # expand, kernel, số kênh ra, số khối, stride của khối đầu
    config = [(1, 3, 16, 1, 1), (6, 3, 24, 2, 2), (6, 5, 40, 2, 2), (6, 3, 80, 3, 2),
              (6, 5, 112, 3, 1), (6, 5, 192, 4, 2), (6, 3, 320, 1, 1)]
    layers, c_in = [*conv_bn(3, 32, 3, 2), nn.SiLU()], 32
    for expand, k, c, n, s in config:
        for i in range(n):
            layers.append(MBConv(c_in, c, k, s if i == 0 else 1, expand))
            c_in = c
    layers += [*conv_bn(320, 1280, 1), nn.SiLU(), nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Dropout(0.2), nn.Linear(1280, classes)]
    return nn.Sequential(*layers)

print("EfficientNet-B0:", count(efficientnet_b0()), "| torchvision:", count(models.efficientnet_b0(weights=None)))
```

Kết quả:

```text
EfficientNet-B0: 5288548 | torchvision: 5288548
```

**Số phép tính và thời gian chạy.** Đo thời gian dự đoán trên CPU:

```python
import time

def milliseconds(model, repeat=10):
    model.eval()
    x = torch.randn(1, 3, 224, 224)
    with torch.no_grad():
        model(x)                                                    # lần đầu thường chậm, không tính
        start = time.perf_counter()
        for _ in range(repeat):
            model(x)
    return (time.perf_counter() - start) / repeat * 1000

for name, gmacs in (("resnet18", 1.81), ("resnet50", 4.09), ("mobilenet_v2", 0.30), ("efficientnet_b0", 0.39)):
    ms = milliseconds(getattr(models, name)(weights=None))
    print(f"{name:16s} {gmacs:.2f} tỉ phép nhân cộng, {ms:4.0f} ms, {ms / gmacs:4.0f} ms cho mỗi tỉ phép")
```

Kết quả trên máy của mình (máy khác sẽ khác):

```text
resnet18         1.81 tỉ phép nhân cộng,   59 ms,   32 ms cho mỗi tỉ phép
resnet50         4.09 tỉ phép nhân cộng,  159 ms,   39 ms cho mỗi tỉ phép
mobilenet_v2     0.30 tỉ phép nhân cộng,   41 ms,  135 ms cho mỗi tỉ phép
efficientnet_b0  0.39 tỉ phép nhân cộng,   55 ms,  142 ms cho mỗi tỉ phép
```

- `time.perf_counter()`: đồng hồ có độ chính xác cao, dùng để đo khoảng thời gian.

MobileNetV2 cần ít phép tính hơn ResNet-18 khoảng 6 lần, nhưng ở lần đo này chỉ nhanh hơn khoảng 1,4 lần. Tính trên mỗi tỉ phép, hai mạng dùng depthwise conv chậm hơn ResNet khoảng 3,5 đến 4,5 lần. Vì vậy khi chọn mạng để triển khai, nên đo trực tiếp trên thiết bị sẽ dùng.

## So sánh ba mạng

| | MobileNetV1 | MobileNetV2 | EfficientNet |
|---|---|---|---|
| Năm | 2017 | 2018 | 2019 |
| Khối chính | depthwise separable | inverted residual | MBConv: inverted residual có SE |
| Hàm kích hoạt | ReLU | ReLU6 | SiLU |
| Shortcut | không | có, nối hai đầu hẹp | có, nối hai đầu hẹp |
| Cách thiết kế | bằng tay | bằng tay | NAS tìm B0, rồi phóng to bằng công thức |
| Cách chỉnh cỡ | hệ số độ rộng, hệ số cỡ ảnh | như V1 | cả độ sâu, độ rộng và cỡ ảnh cùng lúc |
| Nên dùng khi | cần cấu trúc đơn giản nhất | điện thoại, thiết bị nhúng | cần độ chính xác cao với số tham số nhỏ |

Ba mạng nối tiếp nhau: V1 tách tích chập làm hai bước, V2 đặt hai bước đó vào một khối có shortcut, EfficientNet lấy khối của V2 rồi thêm SE và quy tắc phóng to.

Nhánh kiến trúc CNN cổ điển, bắt đầu từ LeNet-5, kết thúc ở bài này.

**Bài tiếp theo** thuộc nhánh kiến trúc hiện đại, gồm Vision Transformer, một mạng xử lý ảnh không dựa trên tích chập, và ConvNeXt, một CNN được thiết kế lại theo các ý tưởng của nó.

## Tham khảo

- A. Howard và cộng sự, [*MobileNets: Efficient Convolutional Neural Networks for Mobile Vision Applications*](https://arxiv.org/abs/1704.04861), 2017.
- M. Sandler và cộng sự, [*MobileNetV2: Inverted Residuals and Linear Bottlenecks*](https://arxiv.org/abs/1801.04381), 2018.
- M. Tan, Q. V. Le, [*EfficientNet: Rethinking Model Scaling for Convolutional Neural Networks*](https://arxiv.org/abs/1905.11946), 2019.
- P. Ramachandran, B. Zoph, Q. V. Le, [*Searching for Activation Functions*](https://arxiv.org/abs/1710.05941), 2017 (hàm Swish, tức SiLU).
- Accuracy, số tham số và hệ số B0 tới B7 của mô hình có sẵn: tài liệu và mã nguồn `torchvision.models`.
- Code vẽ hình: `figures/mobilenet_figures.py`.
