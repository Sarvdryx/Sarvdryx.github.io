---
title: VGG và Inception, BatchNorm trong CNN
date: '2026-12-29'
summary: 'Ba cách để có mạng sâu hơn: VGG xếp toàn lớp conv 3x3, Inception chạy nhiều kích thước nhân lọc song song, nén bằng conv 1x1 và kết thúc bằng global average pooling, BatchNorm giúp mạng sâu train được.'
lessons:
- vgg
tags:
- CNN
- VGG
- Inception
- GoogLeNet
- global average pooling
- batchnorm
- pytorch
lang: vi
---

> **Bài này trả lời:** làm sao để mạng sâu hơn AlexNet mà vẫn train được và không tốn quá nhiều phép tính?
>
> **Nên đọc trước:** Convolution, parameter sharing, pooling và receptive field, Các biến thể của convolution, LeNet-5 và AlexNet, Normalization.

## VGG

VGG là họ mạng của nhóm Visual Geometry Group, đại học Oxford, công bố năm 2014.

### Bối cảnh ra đời

AlexNet có 8 lớp với nhân lọc $11 \times 11$, $5 \times 5$ và $3 \times 3$, chọn bằng thử nghiệm. Muốn cải thiện thì không rõ nên sửa kích thước nhân lọc, số kênh hay số lớp.

Nhóm VGG cố định các lựa chọn khác, chỉ dùng nhân lọc $3 \times 3$, rồi tăng dần số lớp từ 11 lên 19 để đo riêng ảnh hưởng của độ sâu.

### Ý tưởng chính

**Thay một lớp conv có nhân lọc lớn bằng nhiều lớp conv $3 \times 3$ nối tiếp.** Lớp thứ hai không nhìn lại ảnh gốc mà đọc feature map do lớp thứ nhất tạo ra, lớp thứ ba đọc feature map của lớp thứ hai. Mỗi ô của lớp thứ ba tổng hợp 3 ô của lớp thứ hai, 5 ô của lớp thứ nhất và 7 ô của đầu vào. Vậy ba lớp $3 \times 3$ nhìn được vùng $7 \times 7$, bằng một lớp $7 \times 7$.

![Hình 1: ba lớp conv 3x3 nhìn cùng một vùng với một lớp conv 7x7. Hình vẽ theo một chiều.](figures/vgg-receptive-field.png)

Hai cách nhìn cùng một vùng, nên cái lợi của ba lớp nhỏ nằm ở chỗ khác:

- **Ít tham số hơn:** $27C^2$ so với $49C^2$, giảm khoảng 45%. Cách tính ở mục ngay dưới.
- **Ba lần ReLU thay vì một lần**, nên biểu diễn được hàm phức tạp hơn.

### Cách tính C²

$C$ là **số kênh**, tức là số feature map đi vào và đi ra của một lớp conv. Nó không phải ba kênh màu. Ba kênh R, G, B chỉ có ở ảnh đầu vào, còn từ lớp conv đầu tiên trở đi, mỗi kênh là kết quả của một nhân lọc: một kênh có thể phản ứng với cạnh dọc, kênh khác phản ứng với một kiểu hoa văn. Ở giữa VGG, $C$ là 64, 128, 256 hoặc 512.

Bài Convolution, mục 2.4, có công thức số tham số của một lớp conv: $(F \cdot F \cdot D_{in} + 1) \cdot K$, với $F$ là kích thước nhân lọc, $D_{in}$ là số kênh vào, $K$ là số nhân lọc, $+1$ là bias. Xét một lớp nằm giữa mạng, có $C$ kênh vào và $C$ kênh ra:

- **$C$ thứ nhất là $D_{in}$.** Nhân lọc phải trải hết các kênh vào, nên một nhân lọc $3 \times 3$ thật ra là một khối $3 \times 3 \times C$, có $9C$ trọng số.
- **$C$ thứ hai là $K$.** Mỗi nhân lọc chỉ cho ra một kênh. Muốn có $C$ kênh ra thì cần $C$ nhân lọc.

Bỏ qua bias, lớp này có $C \cdot 9C = 9C^2$ trọng số.

![Hình 2: một lớp conv 3x3 với C = 4. Mỗi nhân lọc có 4 lát, mỗi lát ứng với một kênh vào. Nhân lọc màu nào tạo ra kênh đầu ra màu đó.](figures/conv-channels.png)

**Ý nghĩa của con số.** $9C^2$ là số trọng số mà lớp đó phải học và lưu. Nó cũng cho biết khối lượng tính toán. Tại mỗi vị trí, mỗi trọng số được nhân với một giá trị đầu vào rồi cộng vào tổng. Một lần nhân kèm một lần cộng như vậy gọi là một **phép nhân cộng** (multiply-add), xem thêm bài Các biến thể của convolution. Nhân lọc trượt qua $H \cdot W$ vị trí nên lớp conv cần $H \cdot W \cdot 9C^2$ phép nhân cộng.

**Ví dụ với $C = 64$:**

| Cách làm | Cách tính | Số trọng số |
|---|---|---|
| 1 nhân lọc $3 \times 3$ | $3 \cdot 3 \cdot 64$ | 576 |
| 1 lớp conv $3 \times 3$ | $576 \cdot 64 = 9 \cdot 64^2$ | 36 864 |
| 3 lớp conv $3 \times 3$ | $3 \cdot 36\,864 = 27 \cdot 64^2$ | 110 592 |
| 1 lớp conv $7 \times 7$ | $(7 \cdot 7 \cdot 64) \cdot 64 = 49 \cdot 64^2$ | 200 704 |

Hai dòng cuối nhìn cùng một vùng $7 \times 7$, nhưng cách của VGG chỉ cần 110 592 trọng số thay vì 200 704. Đây cũng là bảng ở mục 6.2 của bài Convolution, thay $C$ bằng số cụ thể. Trên feature map $224 \times 224$, một lớp $3 \times 3$ với 64 kênh cần $224^2 \cdot 36\,864 \approx 1{,}85$ tỉ phép nhân cộng.

Nếu số kênh vào khác số kênh ra thì thay $C^2$ bằng tích của hai số. Lớp đầu tiên của VGG nhận ảnh RGB và cho ra 64 kênh, nên có $9 \cdot 3 \cdot 64 = 1728$ trọng số.

### Kiến trúc mạng

Mạng gồm 5 khối. Trong mỗi khối, các lớp conv $3 \times 3$ (stride 1, padding 1) giữ nguyên kích thước. Cuối khối, max pooling $2 \times 2$ giảm kích thước một nửa. Cấu hình D, thường gọi là VGG-16, có 13 lớp conv và 3 lớp fully connected:

![Hình 3: kiến trúc VGG-16. Cạnh của khối ứng với kích thước không gian, bề dày ứng với số kênh. Mỗi khối xanh là một lớp conv. Tỉ lệ chỉ để minh họa.](figures/vgg16-architecture.png)

| Khối | Các lớp | Kích thước sau pooling |
|---|---|---|
| 1 | 2 × conv 64 | $112 \times 112 \times 64$ |
| 2 | 2 × conv 128 | $56 \times 56 \times 128$ |
| 3 | 3 × conv 256 | $28 \times 28 \times 256$ |
| 4 | 3 × conv 512 | $14 \times 14 \times 512$ |
| 5 | 3 × conv 512 | $7 \times 7 \times 512$ |
| Cuối | fc 4096, fc 4096, fc 1000 | 1000 |

**Điểm nổi bật** là quy tắc đơn giản: chỉ dùng conv $3 \times 3$, và mỗi khi kích thước giảm một nửa thì số kênh tăng gấp đôi, tới 512 thì dừng. Từ công thức $H \cdot W \cdot 9C^2$, kích thước giảm một nửa làm $H \cdot W$ giảm 4 lần, còn $C$ gấp đôi làm $C^2$ tăng 4 lần. Hai thay đổi bù nhau, nên một lớp conv có $C$ kênh vào và $C$ kênh ra ở các khối 1 tới 4 đều cần khoảng 1,85 tỉ phép nhân cộng.

### Dataset và benchmark

- **Tập dữ liệu:** ImageNet (ILSVRC), 1000 lớp, giống AlexNet.
- **Độ đo:** top-1 và top-5 error, đã giải thích ở bài trước.

Paper thử nhiều cấu hình, đặt tên bằng chữ cái. Kết quả của một mạng trên tập validation, một tỉ lệ ảnh khi test:

| Cấu hình | Số lớp có trọng số | Top-1 error, cùng cách train | Top-1 error tốt nhất | Top-5 error tốt nhất |
|---|---|---|---|---|
| A | 11 | 29,6% | 29,6% | 10,4% |
| B | 13 | 28,7% | 28,7% | 9,9% |
| D (VGG-16) | 16 | 27,0% | 25,6% | 8,1% |
| E (VGG-19) | 19 | 27,3% | 25,5% | 8,0% |

Cột "cùng cách train" dùng ảnh có cạnh ngắn 256 pixel cho mọi cấu hình, nên cho thấy riêng ảnh hưởng của độ sâu: từ 11 lên 16 lớp error giảm 2,6 điểm phần trăm, từ 16 lên 19 lớp thì không giảm nữa. Hai cột "tốt nhất" thấp hơn ở D và E vì hai mạng này còn được train với nhiều kích thước ảnh.

Tại ILSVRC-2014, VGG đứng nhì phần phân loại với top-5 error 7,3% khi gộp 7 mạng, và đứng nhất phần định vị, tức là vừa đoán nhãn vừa vẽ khung quanh vật thể.

### Ưu điểm

- Cấu trúc đồng đều, dễ hiểu, dễ viết và dễ sửa.
- Chứng minh được độ sâu có ích, và đưa conv $3 \times 3$ thành lựa chọn mặc định.
- Đặc trưng dùng lại tốt cho bài toán khác, ví dụ làm perceptual loss.

**Perceptual loss** là loss so sánh hai ảnh qua feature map thay vì qua từng pixel. Nó dùng khi train một mạng tạo ra ảnh, ví dụ mạng phóng to ảnh mờ thành ảnh nét. Ảnh mạng tạo ra và ảnh đúng cùng được đưa qua một VGG đã train sẵn trên ImageNet, VGG này giữ cố định. Loss là trung bình bình phương hiệu giữa hai feature map ở một lớp giữa của VGG:

$$
L = \frac{1}{C H W} \sum \left(\phi(\hat{y}) - \phi(y)\right)^2,
$$

với $\hat{y}$ là ảnh tạo ra, $y$ là ảnh đúng, $\phi$ là phần đầu của VGG, $C \times H \times W$ là kích thước feature map.

Lý do không so từng pixel: lấy một ảnh có sọc đen trắng xen kẽ, mỗi sọc rộng 1 pixel, rồi dịch sang phải 1 pixel. Mắt người thấy hai ảnh như nhau, nhưng mọi pixel đều đổi từ 0 thành 1 hoặc ngược lại, nên loss theo pixel đạt mức lớn nhất. Feature map của VGG mô tả cạnh và hoa văn trong một vùng, nên ít bị ảnh hưởng bởi những sai lệch nhỏ như vậy.

### Hạn chế

- **Rất nặng:** VGG-16 có 138 triệu tham số và cần khoảng 15,5 tỉ phép nhân cộng cho một ảnh. Riêng lớp fc đầu tiên đã hơn 100 triệu tham số.
- **Khó train.** Các tác giả phải train mạng 11 lớp trước rồi mới train được mạng sâu hơn. Phần [BatchNorm](#batchnorm-trong-cnn) nói kỹ chuyện này.
- **Không sâu thêm được:** từ 16 lên 19 lớp gần như không cải thiện. Bài ResNet giải quyết vấn đề này.

### Code

Trước hết kiểm tra lại số $C^2$ bằng cách xem tensor trọng số của một lớp conv.

```python
import torch
from torch import nn

conv = nn.Conv2d(64, 64, 3, bias=False)
print("trọng số:", tuple(conv.weight.shape), "=", conv.weight.numel(), "số")
```

Kết quả:

```text
trọng số: (64, 64, 3, 3) = 36864 số
```

Bốn chiều của `conv.weight` lần lượt là số nhân lọc, số kênh vào, chiều cao và chiều rộng nhân lọc. Hai số 64 chính là hai chữ $C$.

Tiếp theo, viết một hàm tạo khối rồi ghép 5 khối theo bảng ở trên.

```python
def vgg_block(c_in, c_out, n):
    layers = []
    for i in range(n):
        layers += [nn.Conv2d(c_in if i == 0 else c_out, c_out, 3, padding=1), nn.ReLU()]
    return layers + [nn.MaxPool2d(2)]

vgg16 = nn.Sequential(
    *vgg_block(3, 64, 2), *vgg_block(64, 128, 2), *vgg_block(128, 256, 3),
    *vgg_block(256, 512, 3), *vgg_block(512, 512, 3),
    nn.Flatten(),
    nn.Linear(512 * 7 * 7, 4096), nn.ReLU(), nn.Dropout(0.5),
    nn.Linear(4096, 4096), nn.ReLU(), nn.Dropout(0.5),
    nn.Linear(4096, 1000),
)
```

- `c_in if i == 0 else c_out`: chỉ lớp đầu của khối nhận `c_in` kênh, các lớp sau nhận `c_out`.
- `layers += [...]`: nối thêm phần tử vào list.
- `*vgg_block(...)`: tách list thành các tham số rời cho `nn.Sequential`.

```python
def count(module):
    return sum(p.numel() for p in module.parameters())

fc = [m for m in vgg16 if isinstance(m, nn.Linear)]
print(f"VGG-16: {count(vgg16) / 1e6:.1f} triệu tham số")
print(f"lớp fc đầu tiên: {count(fc[0]) / 1e6:.1f} triệu")
print(f"tất cả các lớp conv: {(count(vgg16) - sum(map(count, fc))) / 1e6:.1f} triệu")
```

Kết quả:

```text
VGG-16: 138.4 triệu tham số
lớp fc đầu tiên: 102.8 triệu
tất cả các lớp conv: 14.7 triệu
```

`map(count, fc)` gọi `count` cho từng phần tử của `fc`.

## Inception (GoogLeNet)

GoogLeNet là mạng của Google, thắng phần phân loại ILSVRC-2014, cùng năm với VGG. Khối cơ bản của nó gọi là **Inception module**.

### Bối cảnh ra đời

**Vật thể có kích thước khác nhau.** Cùng là con chó nhưng có ảnh nó chiếm cả khung hình, có ảnh chỉ là một góc nhỏ. Nhân lọc nhỏ hợp với chi tiết nhỏ, nhân lọc lớn hợp với vùng rộng. Mỗi lớp của AlexNet hay VGG chỉ có một cỡ nhân lọc, và người thiết kế phải chọn trước.

**Chi phí tăng nhanh khi thêm kênh.** Tăng số kênh của cả mạng lên gấp đôi thì số phép tính của mỗi lớp conv tăng gấp bốn, vì kênh ra của lớp này là kênh vào của lớp sau nên cả hai đầu cùng tăng. Lấy một lớp conv $3 \times 3$ trên feature map $28 \times 28$:

| | 64 kênh | 128 kênh | Tăng |
|---|---|---|---|
| Trọng số của một nhân lọc | $3 \cdot 3 \cdot 64 = 576$ | $3 \cdot 3 \cdot 128 = 1152$ | 2 lần |
| Số nhân lọc | 64 | 128 | 2 lần |
| Trọng số của cả lớp | $576 \cdot 64 = 36\,864$ | $1152 \cdot 128 = 147\,456$ | $2 \cdot 2 = 4$ lần |
| Phép nhân cộng ($\times\, 28^2$) | 28,9 triệu | 115,6 triệu | 4 lần |

Mỗi nhân lọc dày gấp đôi, và số nhân lọc cũng gấp đôi. Đây chính là $C^2$ ở phần VGG: thay $C$ bằng $2C$ thì được $4C^2$.

Các tác giả đặt giới hạn khoảng 1,5 tỉ phép nhân cộng cho một ảnh, để mạng dùng được trong thực tế. VGG-16 cần gấp hơn 10 lần số đó.

### Ý tưởng chính

**1. Chạy song song nhiều cỡ nhân lọc.** Cùng một đầu vào đi qua bốn nhánh: conv $1 \times 1$, conv $3 \times 3$, conv $5 \times 5$ và max pooling. Kết quả được nối theo chiều kênh.

Mạng không chọn một nhánh rồi bỏ các nhánh khác. Với mọi ảnh, **cả bốn nhánh đều chạy** và đều góp kênh vào đầu ra. Phần "tự quyết định" nằm ở trọng số của lớp sau. Mỗi nhân lọc của lớp sau có trọng số riêng cho từng kênh, nên khi train nó học được nên dựa nhiều vào kênh của nhánh nào. Nếu các kênh của nhánh $5 \times 5$ không giúp giảm loss, trọng số nhân với chúng có thể về gần 0.

Train xong thì trọng số cố định, nhưng giá trị trong các kênh vẫn đổi theo ảnh. Ảnh có vật thể nhỏ làm các kênh nhìn vùng hẹp phản ứng mạnh, ảnh có vật thể lớn làm các kênh nhìn vùng rộng phản ứng mạnh.

**2. Dùng conv $1 \times 1$ để giảm số kênh trước nhân lọc lớn.** Bản đơn giản với bốn nhánh như trên tốn rất nhiều phép tính, vì nhân lọc $5 \times 5$ phải trải hết số kênh vào. Bản dùng trong GoogLeNet nén số kênh trước. Lớp nén này gọi là **bottleneck** (cổ chai): số kênh thu hẹp lại rồi mới mở ra.

### Conv 1×1

Conv $1 \times 1$ không nhìn các pixel xung quanh. Tại mỗi vị trí, nó lấy tổng có trọng số của các kênh để tạo ra kênh mới. Ví dụ tại một vị trí, ba kênh vào có giá trị $(2, 4, 1)$ và nhân lọc có trọng số $(0{,}5;\ 1;\ -1)$. Kênh ra tại vị trí đó là $2 \cdot 0{,}5 + 4 \cdot 1 + 1 \cdot (-1) = 4$. Có bao nhiêu nhân lọc thì có bấy nhiêu kênh ra, nên dùng ít nhân lọc hơn số kênh vào là nén được.

![Hình 4: conv 1x1 với 3 kênh vào và 2 nhân lọc, cho ra 2 kênh. Chiều cao và chiều rộng giữ nguyên. Nguồn: Dive into Deep Learning (d2l.ai), CC BY-SA 4.0.](figures/conv-1x1-d2l.png)

**Ví dụ về chi phí.** Khối Inception đầu tiên của GoogLeNet có tên (3a). Nhánh $5 \times 5$ của nó nhận $28 \times 28 \times 192$ và cho ra 32 kênh:

| Cách làm | Số phép nhân cộng |
|---|---|
| conv $5 \times 5$ trực tiếp | $28^2 \cdot 5^2 \cdot 192 \cdot 32 \approx 120$ triệu |
| conv $1 \times 1$ xuống 16 kênh, rồi conv $5 \times 5$ | $28^2 \cdot 192 \cdot 16 + 28^2 \cdot 5^2 \cdot 16 \cdot 32 \approx 12$ triệu |

Số phép tính giảm khoảng 10 lần mà kích thước đầu ra không đổi. Tính cho cả bốn nhánh thì bản đơn giản cần khoảng 304 triệu, bản có conv $1 \times 1$ cần khoảng 128 triệu.

### Kiến trúc mạng

**Inception module.** Hình 5 là cấu trúc của một khối, hình 6 là số kênh cụ thể của khối (3a).

![Hình 5: Inception module, đọc từ dưới lên. Ô trắng là conv 1x1 dùng để đổi số kênh. Nguồn: Dive into Deep Learning (d2l.ai), CC BY-SA 4.0.](figures/inception-d2l.png)

![Hình 6: số kênh đi qua từng nhánh của khối (3a). Bề dày khối tỉ lệ với số kênh, chiều cao và chiều rộng luôn là 28x28.](figures/inception-3a-channels.png)

- Mọi nhánh dùng padding phù hợp và stride 1 để giữ kích thước $28 \times 28$, nhờ đó mới nối được với nhau. Nối theo chiều kênh là xếp các feature map cạnh nhau, không cộng: $64 + 128 + 32 + 32 = 256$ kênh.
- Ở nhánh pooling, conv $1 \times 1$ đặt **sau**. Pooling không đổi số kênh, nên nếu để nguyên 192 kênh thì đầu ra của khối có $64 + 128 + 32 + 192 = 416$ kênh. Xếp nhiều khối như vậy thì số kênh tăng mãi.

**Cả mạng** có 22 lớp có trọng số: 3 lớp conv ở đầu, 9 khối Inception, mỗi khối tính là 2 lớp, và 1 lớp Linear ở cuối.

![Hình 7: toàn bộ GoogLeNet, đọc từ dưới lên trên. Số bên trái mỗi khối là số khối Inception xếp nối tiếp nhau. Global average pooling nằm ngay trước lớp fully connected cuối. Hình lược bỏ hai nhánh phân loại phụ. Nguồn: Dive into Deep Learning (d2l.ai), CC BY-SA 4.0.](figures/inception-full-d2l.png)

Các số $2\times$, $5\times$, $2\times$ trong hình 7 cho biết khối Inception đó được xếp nối tiếp bao nhiêu lần: 2 khối (3a, 3b), 5 khối (4a tới 4e) rồi 2 khối (5a, 5b), tổng cộng $2 + 5 + 2 = 9$ khối. Hình chỉ vẽ một khối đại diện cho gọn. Các khối trong một nhóm có cùng cấu trúc bốn nhánh, nhưng mỗi khối có trọng số riêng và số kênh riêng. Giữa hai nhóm có một lớp max pooling để giảm chiều cao và chiều rộng một nửa.

| Phần | Kích thước ra |
|---|---|
| Ảnh vào | $224 \times 224 \times 3$ |
| conv $7 \times 7$ stride 2, pooling, conv $1 \times 1$, conv $3 \times 3$, pooling | $28 \times 28 \times 192$ |
| 2 khối Inception (3a, 3b), pooling | $14 \times 14 \times 480$ |
| 5 khối Inception (4a tới 4e), pooling | $7 \times 7 \times 832$ |
| 2 khối Inception (5a, 5b) | $7 \times 7 \times 1024$ |
| global average pooling | $1 \times 1 \times 1024$ |
| dropout, Linear | 1000 |

**Hai nhánh phân loại phụ.** Khi train, paper gắn thêm hai bộ phân loại nhỏ vào đầu ra của khối (4a) và (4d). Mỗi bộ cũng đoán nhãn của ảnh và có loss riêng, $L_1$ và $L_2$. Loss tổng là

$$
L = L_{\text{chính}} + 0{,}3\, L_1 + 0{,}3\, L_2.
$$

Gradient từ $L_1$ và $L_2$ tới các lớp đầu theo đường ngắn hơn, nên các lớp này nhận được tín hiệu để học. Khi dự đoán thì bỏ hai nhánh.

### Global average pooling

**Global average pooling** lấy trung bình toàn bộ một kênh thành một số. Average pooling thường trượt cửa sổ $2 \times 2$, còn ở đây cửa sổ to bằng cả feature map.

**Vị trí.** Nó nằm giữa khối Inception cuối cùng và lớp Linear cho ra 1000 điểm số. Đầu vào là $7 \times 7 \times 1024$, đầu ra là 1024 số, mỗi kênh một số. Đây là chỗ VGG dùng phép duỗi và hai lớp fc 4096.

![Hình 8: phần cuối của GoogLeNet và VGG-16. Bên phải là một kênh 7x7 với giá trị giả định, lấy trung bình 49 ô được một số.](figures/global-average-pooling.png)

**Ví dụ.** Kênh $7 \times 7$ ở hình 8 có tổng 49 ô bằng 98, nên trung bình là $98 / 49 = 2$. Nếu kênh này phản ứng với tai mèo thì số 2 cho biết dấu hiệu tai mèo mạnh tới đâu tính trên cả ảnh, không còn cho biết tai nằm ở ô nào. Lớp Linear sau đó dùng 1024 số như vậy để chấm điểm từng lớp.

**Vai trò:**

- **Chuyển từ feature map sang vector** để đưa vào lớp Linear mà không cần duỗi.
- **Giảm tham số.** Bản thân phép trung bình không có tham số nào. So phần cuối của hai mạng, tính cả bias:

| | Đầu vào | Các lớp Linear | Tham số |
|---|---|---|---|
| VGG-16 | duỗi $7 \times 7 \times 512$ thành 25 088 số | $25\,088 \to 4096 \to 4096 \to 1000$ | 123,6 triệu |
| GoogLeNet | trung bình $7 \times 7 \times 1024$ thành 1024 số | $1024 \to 1000$ | 1,0 triệu |

- **Giảm overfitting**, vì ít tham số hơn nhiều. Paper ghi nhận top-1 accuracy tăng khoảng 0,6 điểm phần trăm khi bỏ các lớp fully connected để dùng average pooling, và vẫn cần dropout.
- **Nhận được ảnh có kích thước khác.** Feature map $7 \times 7$ hay $10 \times 10$ thì sau khi lấy trung bình vẫn là 1024 số. Với VGG, đổi kích thước ảnh làm số phần tử sau khi duỗi thay đổi, không còn khớp với lớp fc.

Đổi lại, thông tin về vị trí bị mất. Với phân loại ảnh thì chấp nhận được, vì nhãn không phụ thuộc vào chỗ đứng của vật thể.

### Dataset và benchmark

- **Tập dữ liệu:** ImageNet (ILSVRC-2014).
- **Độ đo:** top-5 error trên tập test.

| Mạng | Một mạng | Gộp 7 mạng |
|---|---|---|
| GoogLeNet (hạng nhất) | 7,9% | 6,67% |
| VGG (hạng nhì) | 7,0% (kết quả sau cuộc thi) | 7,3% |

Cột "Một mạng" lấy từ bảng so sánh trong paper VGG. Khi so một mạng với một mạng, VGG lại tốt hơn. GoogLeNet hơn ở chỗ nhẹ hơn nhiều và gộp nhiều mạng thì có lợi hơn.

### Ưu điểm

- **Nhẹ:** khoảng 6,6 triệu tham số, ít hơn VGG-16 khoảng 20 lần, và cần ít phép tính hơn khoảng 10 lần.
- Nhìn được nhiều kích thước cùng lúc.
- Hai ý tưởng conv $1 \times 1$ để nén kênh và global average pooling được dùng trong hầu hết mạng về sau.

### Hạn chế

- **Nhiều con số phải chọn:** mỗi khối có 6 số kênh, khó biết chỉnh thế nào khi đổi sang bài toán khác.
- **Khó mở rộng.** Tăng độ sâu hoặc số kênh thì phải cân lại từng nhánh.
- **Các cỡ nhân lọc vẫn do người chọn.** Paper nói rõ việc dùng 1, 3 và 5 chủ yếu vì tiện căn kích thước, không phải vì bắt buộc.

### Code

```python
class Inception(nn.Module):
    def __init__(self, c_in, c1, c3_reduce, c3, c5_reduce, c5, c_pool):
        super().__init__()
        self.b1 = nn.Sequential(nn.Conv2d(c_in, c1, 1), nn.ReLU())
        self.b2 = nn.Sequential(nn.Conv2d(c_in, c3_reduce, 1), nn.ReLU(),
                                nn.Conv2d(c3_reduce, c3, 3, padding=1), nn.ReLU())
        self.b3 = nn.Sequential(nn.Conv2d(c_in, c5_reduce, 1), nn.ReLU(),
                                nn.Conv2d(c5_reduce, c5, 5, padding=2), nn.ReLU())
        self.b4 = nn.Sequential(nn.MaxPool2d(3, stride=1, padding=1),
                                nn.Conv2d(c_in, c_pool, 1), nn.ReLU())

    def forward(self, x):
        return torch.cat([self.b1(x), self.b2(x), self.b3(x), self.b4(x)], dim=1)
```

- `class Inception(nn.Module)`: tự định nghĩa một khối. Các lớp khai báo trong `__init__`, thứ tự tính toán viết trong `forward`.
- `super().__init__()`: gọi hàm khởi tạo của `nn.Module`, bắt buộc phải có.
- `padding=1` cho nhân lọc 3 và `padding=2` cho nhân lọc 5: giữ nguyên kích thước.
- `torch.cat([...], dim=1)`: nối các tensor theo chiều 1, là chiều kênh trong `(N, C, H, W)`. Cả bốn nhánh đều được gọi, không có câu lệnh `if` nào.

```python
block = Inception(192, 64, 96, 128, 16, 32, 32)
x = torch.randn(1, 192, 28, 28)
simple = nn.ModuleList([nn.Conv2d(192, 64, 1), nn.Conv2d(192, 128, 3), nn.Conv2d(192, 32, 5)])
print("output:", tuple(block(x).shape))
print("bản đơn giản:", count(simple), "tham số")
print("có conv 1x1: ", count(block), "tham số")
```

Kết quả:

```text
output: (1, 256, 28, 28)
bản đơn giản: 387296 tham số
có conv 1x1:  163696 tham số
```

`nn.ModuleList` là một list chứa các lớp, ở đây chỉ dùng để đếm tham số. Paper ghi khối này có 159K tham số, khớp với kết quả nếu bỏ bias và tính $1\text{K} = 1024$.

**Global average pooling** trong PyTorch là `nn.AdaptiveAvgPool2d(1)`:

```python
gap = nn.AdaptiveAvgPool2d(1)
for size in (7, 10):
    fmap = torch.randn(1, 1024, size, size)
    print(tuple(fmap.shape), "->", tuple(gap(fmap).shape))
print("giống lấy mean:", torch.allclose(gap(fmap).flatten(1), fmap.mean(dim=(2, 3)), atol=1e-6))
print("tham số phần cuối, VGG-16:", sum(map(count, fc)), "| GoogLeNet:", count(nn.Linear(1024, 1000)))
```

Kết quả:

```text
(1, 1024, 7, 7) -> (1, 1024, 1, 1)
(1, 1024, 10, 10) -> (1, 1024, 1, 1)
giống lấy mean: True
tham số phần cuối, VGG-16: 123642856 | GoogLeNet: 1025000
```

- `AdaptiveAvgPool2d(1)`: số 1 là kích thước đầu ra mong muốn, PyTorch tự tính cửa sổ.
- `fmap.mean(dim=(2, 3))`: trung bình theo chiều cao và chiều rộng, giữ lại chiều ảnh và chiều kênh.

## BatchNorm trong CNN

BatchNorm (Ioffe và Szegedy, 2015) là một lớp thêm vào mạng, không phải một mạng riêng. Bài Normalization đã nói về công thức, phần này nói về cách dùng trong CNN.

### Bối cảnh ra đời

Trong mạng nhiều lớp, đầu ra của lớp trước là đầu vào của lớp sau. Nếu mỗi lớp làm giá trị nhỏ đi một nửa thì sau 16 lớp chỉ còn $0{,}5^{16} \approx 0{,}000015$ lần. Nếu mỗi lớp làm giá trị lớn gấp đôi thì sau 16 lớp gấp 65 536 lần. Gradient đi ngược qua các lớp cũng bị thu nhỏ hoặc phóng to tương tự. Mạng càng sâu, sai lệch nhỏ ở mỗi lớp càng tích lũy.

Trước khi có BatchNorm, người ta xoay xở bằng các cách sau:

| Cách làm | Nội dung | Điểm yếu |
|---|---|---|
| Train mạng nông trước (VGG) | Train mạng 11 lớp. Lấy trọng số của 4 lớp conv đầu và 3 lớp fc làm điểm bắt đầu cho mạng sâu hơn | Phải train nhiều lượt |
| Khởi tạo Xavier, sau đó là He | Chọn phương sai của trọng số để giá trị giữ nguyên độ lớn qua mỗi lớp, xem bài Khởi tạo trọng số | Chỉ bảo đảm ở lúc bắt đầu |
| Nhánh phân loại phụ (GoogLeNet) | Đưa thêm gradient vào giữa mạng | Thêm lớp, thêm hệ số phải chọn |
| Learning rate nhỏ | Trọng số đổi ít mỗi bước nên giá trị khó tăng vọt | Train lâu |

Sau khi nộp bài, nhóm VGG nhận thấy dùng khởi tạo Xavier thì không cần train mạng nông trước nữa.

**Lý do vẫn cần BatchNorm.** Khởi tạo tốt chỉ đặt đúng độ lớn ở bước đầu tiên. Sau mỗi lần cập nhật, trọng số của mọi lớp đều đổi, nên độ lớn của giá trị đi vào các lớp sau lại lệch đi. BatchNorm đặt phép chuẩn hóa vào trong mạng và làm lại ở **mỗi bước train**, nên giá trị luôn được đưa về cùng một thang đo.

### Ý tưởng chính

Với mỗi kênh, BatchNorm làm hai bước:

1. Đưa các giá trị về trung bình 0 và phương sai 1: $\hat{x} = \dfrac{x - \mu}{\sqrt{\sigma^2 + \epsilon}}$, với $\epsilon$ rất nhỏ để tránh chia cho 0.
2. Nhân $\gamma$ và cộng $\beta$, là hai số học được, để mạng tự đổi thang đo nếu cần.

Trong CNN, $\mu$ và $\sigma^2$ của một kênh được tính trên **mọi ảnh trong batch và mọi vị trí không gian**. Nghĩa là lấy kênh đó của tất cả các ảnh, gom hết các ô lại thành một danh sách số, rồi tính một trung bình và một phương sai chung.

### Ví dụ tính tay

Batch có 2 ảnh, xét 1 kênh, feature map $2 \times 2$. Vậy kênh này có $2 \cdot 2 \cdot 2 = 8$ số.

![Hình 9: BatchNorm gom cả 8 số của hai ảnh để tính một trung bình và một phương sai, rồi áp lên từng ô.](figures/batchnorm-example.png)

**Bước 1, trung bình** của 8 số:

$$
\mu = \frac{1 + 2 + 4 + 3 + 5 + 8 + 4 + 5}{8} = \frac{32}{8} = 4.
$$

**Bước 2, phương sai** là trung bình của bình phương khoảng cách tới $\mu$:

$$
\sigma^2 = \frac{9 + 4 + 0 + 1 + 1 + 16 + 0 + 1}{8} = \frac{32}{8} = 4, \qquad \sigma = 2.
$$

**Bước 3, chuẩn hóa** từng ô, bỏ qua $\epsilon$:

| | A | A | A | A | B | B | B | B |
|---|---|---|---|---|---|---|---|---|
| $x$ | 1 | 2 | 4 | 3 | 5 | 8 | 4 | 5 |
| $x - 4$ | −3 | −2 | 0 | −1 | 1 | 4 | 0 | 1 |
| $\hat{x} = (x - 4) / 2$ | −1,5 | −1 | 0 | −0,5 | 0,5 | 2 | 0 | 0,5 |

**Kiểm tra lại.** Tổng hàng cuối là $-3 + 3 = 0$, nên trung bình bằng 0. Tổng bình phương là $2{,}25 + 1 + 0 + 0{,}25 + 0{,}25 + 4 + 0 + 0{,}25 = 8$, chia 8 được phương sai bằng 1.

Kết quả này đúng với mọi bộ số không bằng nhau hết. Trừ $\mu$ dời cả nhóm để trung bình rơi vào 0. Chia cho $\sigma$ làm mọi khoảng cách co lại $\sigma$ lần, nên phương sai giảm $\sigma^2$ lần và còn 1.

Hai điểm cần để ý:

- **Trung bình 0 là của cả nhóm 8 số, không phải của từng ảnh.** Riêng ảnh A có trung bình $-0{,}75$, ảnh B có $0{,}75$. Ảnh B vẫn có giá trị cao hơn ảnh A như ban đầu.
- **Kết quả của ảnh A phụ thuộc vào ảnh B**, vì $\mu$ và $\sigma$ tính chung. Nếu thay ảnh B bằng ảnh khác thì các số của ảnh A cũng đổi.

Với số liệu thật, batch 32 ảnh và feature map $28 \times 28$ thì mỗi kênh có $32 \cdot 28 \cdot 28 = 25\,088$ số để gom. Lớp có 256 kênh thì tính 256 cặp $(\mu, \sigma^2)$, mỗi kênh một cặp. Các vị trí được gom chung vì chúng do cùng một nhân lọc tạo ra, nên phải được chuẩn hóa như nhau.

### Vị trí trong mạng

Thứ tự thường dùng là **Conv → BatchNorm → ReLU**. Lớp conv đặt `bias=False`, vì BatchNorm trừ trung bình nên bias bị triệt tiêu, và $\beta$ đã làm thay việc đó.

### Cách tính khi train và khi dự đoán

- **Khi train**, $\mu$ và $\sigma^2$ lấy từ batch hiện tại. Đồng thời lớp này lưu lại trung bình trượt của chúng qua các batch, gọi là **running statistics**: mỗi batch, giá trị lưu được cập nhật thành 90% giá trị cũ cộng 10% giá trị của batch mới.
- **Khi dự đoán**, kết quả của một ảnh không nên phụ thuộc vào ảnh khác. Vì vậy BatchNorm dùng running statistics đã lưu, là các số cố định.

Trong PyTorch, `model.train()` và `model.eval()` chuyển giữa hai cách này.

### Dataset và benchmark

Paper gốc thử trên ImageNet, thêm BatchNorm vào một biến thể của mạng Inception. Bảng dưới là số bước train để đạt 72,2% top-1 accuracy, mức cao nhất của mạng gốc:

| Mạng | Learning rate | Số bước để đạt 72,2% | Accuracy cao nhất |
|---|---|---|---|
| Inception, không BatchNorm | 0,0015 | 31,0 triệu | 72,2% |
| Thêm BatchNorm | 0,0015 | 13,3 triệu | 72,7% |
| Thêm BatchNorm, tăng learning rate 5 lần, chỉnh vài chi tiết train | 0,0075 | 2,1 triệu | 73,0% |

Chỉ thêm BatchNorm thì số bước giảm hơn một nửa. Ở dòng cuối, mạng học nhanh hơn mạng gốc khoảng 14 lần. Bản này tăng learning rate và kèm vài thay đổi khác như bỏ dropout, nên không phải toàn bộ khác biệt đến từ learning rate. Gộp 6 mạng có BatchNorm, top-5 error trên tập test là 4,82%, so với 6,67% của GoogLeNet năm trước.

Với VGG-16, trọng số có sẵn trong `torchvision` cho thấy khác biệt khi chỉ thêm BatchNorm:

| Mô hình | Top-1 accuracy | Tham số |
|---|---|---|
| `vgg16` | 71,59% | 138,36 triệu |
| `vgg16_bn` | 73,36% | 138,37 triệu |

Accuracy tăng gần 1,8 điểm phần trăm mà số tham số gần như không đổi, vì mỗi kênh chỉ thêm hai số $\gamma$ và $\beta$. Error của `vgg16` ở đây là 28,4%, cao hơn mức 25,6% trong bảng của paper VGG vì cách train và cách test khác nhau. Vì vậy chỉ nên so hai dòng này với nhau.

### Ưu điểm

- Dùng được learning rate lớn hơn và ít phụ thuộc vào khởi tạo.
- Có tác dụng regularization nhẹ, vì trung bình và phương sai thay đổi theo từng batch.

### Hạn chế

- Batch nhỏ thì trung bình và phương sai không ổn định.
- Lúc train và lúc dự đoán tính khác nhau. Quên gọi `model.eval()` thì chương trình vẫn chạy, không báo lỗi, nhưng dự đoán sai lệch. Mục cuối của phần này đo hậu quả đó.

### Code

**Kiểm tra ví dụ tính tay.**

```python
x = torch.tensor([[[[1., 2.], [4., 3.]]],       # ảnh A
                  [[[5., 8.], [4., 5.]]]])      # ảnh B
out = nn.BatchNorm2d(1)(x).detach()
print("shape:", tuple(x.shape))
print("ảnh A:", [round(v, 2) for v in out[0].flatten().tolist()])
print("ảnh B:", [round(v, 2) for v in out[1].flatten().tolist()])
print(f"trung bình: {out.mean().abs():.2f}, phương sai: {out.var(unbiased=False):.2f}")
```

Kết quả:

```text
shape: (2, 1, 2, 2)
ảnh A: [-1.5, -1.0, 0.0, -0.5]
ảnh B: [0.5, 2.0, 0.0, 0.5]
trung bình: 0.00, phương sai: 1.00
```

- `nn.BatchNorm2d(1)`: tham số là số kênh. Lớp vừa tạo ra ở chế độ train, với $\gamma = 1$ và $\beta = 0$.
- `unbiased=False`: phương sai chia cho 8, không phải $8 - 1$.

**Train có và không có BatchNorm.** Dữ liệu là bộ chữ số `digits` của scikit-learn phóng lên $16 \times 16$, mạng kiểu VGG có 7 lớp conv.

```python
from sklearn.datasets import load_digits

data = load_digits()
X = torch.tensor(data.images / 16, dtype=torch.float32)[:, None]
X = nn.functional.interpolate(X, size=16, mode="bilinear")
y = torch.tensor(data.target)
X_train, y_train, X_test, y_test = X[:1400], y[:1400], X[1400:], y[1400:]

def small_vgg(use_bn, he):
    layers, c = [], 1
    for c_out, n in ((16, 2), (32, 2), (64, 3)):
        for _ in range(n):
            conv = nn.Conv2d(c, c_out, 3, padding=1, bias=not use_bn)
            if he:
                nn.init.kaiming_normal_(conv.weight, nonlinearity="relu")
            layers.append(conv)
            if use_bn:
                layers.append(nn.BatchNorm2d(c_out))
            layers.append(nn.ReLU())
            c = c_out
        layers.append(nn.MaxPool2d(2))
    return nn.Sequential(*layers, nn.Flatten(), nn.Linear(64 * 2 * 2, 10))
```

- `bias=not use_bn`: có BatchNorm thì bỏ bias.
- `kaiming_normal_`: khởi tạo He. Khi `he=False`, mạng dùng khởi tạo mặc định của PyTorch.

```python
def train(use_bn, lr, he=False, epochs=6):
    torch.manual_seed(0)
    model = small_vgg(use_bn, he)
    opt = torch.optim.SGD(model.parameters(), lr=lr, momentum=0.9)
    for _ in range(epochs):
        model.train()
        for idx in torch.randperm(1400).split(64):
            loss = nn.functional.cross_entropy(model(X_train[idx]), y_train[idx])
            opt.zero_grad()
            loss.backward()
            opt.step()
    return model

def accuracy(model):
    model.eval()
    with torch.no_grad():
        return (model(X_test).argmax(1) == y_test).float().mean().item()

for lr in (0.001, 0.01, 0.1):
    print(f"lr {lr}: không BN {accuracy(train(False, lr)):.1%}"
          f" | không BN, He {accuracy(train(False, lr, he=True)):.1%}"
          f" | có BN {accuracy(train(True, lr)):.1%}")
```

Kết quả:

```text
lr 0.001: không BN 9.8% | không BN, He 62.2% | có BN 92.9%
lr 0.01: không BN 9.8% | không BN, He 92.9% | có BN 96.7%
lr 0.1: không BN 9.8% | không BN, He 10.3% | có BN 91.4%
```

Có 10 lớp nên đoán bừa đúng khoảng 10%.

- **Khởi tạo mặc định, không BatchNorm:** mạng đứng yên ở mức đoán bừa với cả ba learning rate trong 6 epoch.
- **Khởi tạo He, không BatchNorm:** học được với learning rate 0,01, học chậm với 0,001 và hỏng với 0,1. Khởi tạo tốt giúp được, nhưng phải chọn đúng learning rate.
- **Có BatchNorm:** đạt trên 90% với cả ba learning rate, dù dùng khởi tạo mặc định.

Bộ dữ liệu rất nhỏ và mỗi cấu hình chỉ chạy một lần, nên đây là minh họa, không phải benchmark.

### Hậu quả của việc quên `model.eval()`

Quên `model.eval()` nghĩa là lớp BatchNorm vẫn ở chế độ train khi dự đoán. Có ba hậu quả:

1. Dự đoán của một ảnh thay đổi theo những ảnh đi cùng batch.
2. Batch chỉ có 1 ảnh thì $\mu$ và $\sigma^2$ tính từ chính ảnh đó, khác với lúc train.
3. Running statistics tiếp tục bị cập nhật bằng dữ liệu test, nên mô hình bị thay đổi dù không train.

Ngoài ra dropout, nếu mạng có, vẫn tắt ngẫu nhiên các neuron.

**Cùng một ảnh, khác bạn cùng batch.** Dùng mạng có BatchNorm ở trên, lấy một ảnh test là số 1 rồi ghép nó với các nhóm ảnh khác nhau.

```python
import copy

model = train(True, 0.01)
saved = copy.deepcopy(model.state_dict())

def predict(images, training):
    model.load_state_dict(saved)
    model.train(training)
    with torch.no_grad():
        return model(images).softmax(1)

none, mixed, ones = X_train[:0], X_train[:31], X_train[y_train == 1][:31]
img = X_test[268:269]
print("nhãn đúng:", y_test[268].item())
for name, others, training in [("eval, một mình", none, False), ("eval, cùng 31 ảnh số 1", ones, False),
                               ("train, một mình", none, True), ("train, cùng 31 ảnh đủ loại", mixed, True),
                               ("train, cùng 31 ảnh số 1", ones, True)]:
    p = predict(torch.cat([img, others]), training)[0]
    print(f"{name:27s} đoán {p.argmax().item()}, xác suất {p.max():.2f}")
```

Kết quả:

```text
nhãn đúng: 1
eval, một mình              đoán 1, xác suất 0.97
eval, cùng 31 ảnh số 1      đoán 1, xác suất 0.97
train, một mình             đoán 8, xác suất 0.94
train, cùng 31 ảnh đủ loại  đoán 1, xác suất 0.89
train, cùng 31 ảnh số 1     đoán 8, xác suất 0.99
```

- `copy.deepcopy(model.state_dict())`: sao lưu toàn bộ trọng số và running statistics. `load_state_dict(saved)` trả mô hình về đúng trạng thái vừa train xong trước mỗi lần thử.
- `model.train(training)`: `True` là chế độ train, `False` tương đương `model.eval()`.
- `X_train[:0]`: tensor không có ảnh nào.

Trọng số và ảnh giống hệt nhau trong cả năm dòng. Ở chế độ eval, kết quả không đổi. Ở chế độ train, ảnh số 1 bị đoán thành số 8 khi đứng một mình hoặc khi đi cùng 31 ảnh số 1. Một cách giải thích cho dòng cuối: khi cả batch là số 1, đặc trưng chung của số 1 nằm gần trung bình của batch nên bị trừ đi gần hết.

Ảnh này được chọn vì cho thấy rõ hiện tượng, không phải ảnh nào cũng bị đổi. Để biết mức độ chung, đo accuracy trên cả 397 ảnh test với các cách chia batch:

```python
def test_accuracy(training, batch_size, order):
    pred = torch.cat([predict(X_test[idx], training).argmax(1) for idx in order.split(batch_size)])
    return (pred == y_test[order]).float().mean().item()

torch.manual_seed(0)
shuffled, by_class = torch.randperm(397), y_test.argsort(stable=True)
print(f"eval                          {test_accuracy(False, 64, shuffled):.1%}")
print(f"train, batch 64, xáo trộn     {test_accuracy(True, 64, shuffled):.1%}")
print(f"train, batch 1                {test_accuracy(True, 1, shuffled):.1%}")
print(f"train, batch 32, xếp theo lớp {test_accuracy(True, 32, by_class):.1%}")
```

Kết quả:

```text
eval                          96.7%
train, batch 64, xáo trộn     96.5%
train, batch 1                92.9%
train, batch 32, xếp theo lớp 85.6%
```

`y_test.argsort(stable=True)` cho thứ tự xếp ảnh từ số 0 tới số 9, nên mỗi batch chỉ có một hoặc hai loại chữ số.

- **Batch lớn và xáo trộn:** gần như không khác eval, vì $\mu$ và $\sigma^2$ của 64 ảnh đủ loại gần với running statistics. Đây là lý do lỗi này khó phát hiện: accuracy trên tập test trông vẫn bình thường.
- **Từng ảnh một:** accuracy giảm gần 4 điểm phần trăm. Đây là tình huống thường gặp khi dùng mô hình thật, mỗi lần chỉ có một ảnh gửi tới.
- **Batch toàn ảnh giống loại:** accuracy giảm hơn 11 điểm phần trăm. Tình huống này xảy ra khi đọc ảnh test theo từng thư mục lớp mà không xáo trộn.

**Running statistics bị cập nhật.** Cho mô hình ở chế độ train chạy qua 397 ảnh, không gọi `backward`, rồi đo lại với `eval()` đúng cách.

```python
for name, images in [("ảnh test", X_test), ("ảnh test tối đi", 0.3 * X_test)]:
    model.load_state_dict(saved)
    model.train()                               # quên eval()
    with torch.no_grad():
        for batch in images.split(64):
            model(batch)
    print(f"{name:16s} running_mean kênh 0: {saved['1.running_mean'][0]:.4f} -> {model[1].running_mean[0]:.4f}"
          f" | accuracy: {accuracy(model):.1%}")
```

Kết quả:

```text
ảnh test         running_mean kênh 0: -0.0501 -> -0.0509 | accuracy: 97.0%
ảnh test tối đi  running_mean kênh 0: -0.0501 -> -0.0320 | accuracy: 89.9%
```

- `0.3 * X_test`: nhân mọi pixel với 0,3 để ảnh tối đi.
- `model[1]`: lớp thứ hai trong `Sequential`, là BatchNorm đầu tiên.
- `accuracy(model)` có gọi `model.eval()` bên trong và luôn đo trên ảnh test gốc.

Dù không có bước cập nhật trọng số nào, `running_mean` vẫn đổi. Ảnh test có phân phối giống ảnh train nên `running_mean` chỉ đổi rất ít, và accuracy cũng chỉ lệch 0,3 điểm phần trăm, ở đây là tăng, tức một ảnh. Với ảnh tối đi, 7 batch đã đủ làm accuracy trên ảnh gốc giảm từ 96,7% xuống 89,9%, dù lần đo này có gọi `eval()`. Muốn sửa thì phải nạp lại mô hình đã lưu.

`torch.no_grad()` chỉ tắt việc lưu dữ liệu cho backward. Nó không đổi cách BatchNorm tính, nên không thay được `model.eval()`. Cách làm an toàn là luôn viết cả hai khi dự đoán, và gọi lại `model.train()` trước khi train tiếp.

## So sánh VGG và GoogLeNet

| | VGG-16 | GoogLeNet |
|---|---|---|
| Ý tưởng | sâu và đồng đều, toàn conv $3 \times 3$ | nhiều nhánh song song, nén bằng conv $1 \times 1$ |
| Số lớp có trọng số | 16 | 22 |
| Tham số (`torchvision`) | 138,4 triệu | 6,6 triệu |
| Phép nhân cộng cho một ảnh | 15,5 tỉ | 1,5 tỉ |
| Phần cuối | 3 lớp fully connected | global average pooling và 1 lớp Linear |
| Cách train khi chưa có BatchNorm | train mạng nông trước | hai nhánh phân loại phụ |
| Dễ sửa và mở rộng | dễ | khó |

VGG dễ dùng nhưng nặng, GoogLeNet nhẹ nhưng phức tạp. ResNet ở bài sau lấy sự đồng đều của VGG, conv $1 \times 1$ và global average pooling của Inception, và dùng BatchNorm sau mỗi lớp conv.

**Bài tiếp theo:** ResNet, cách train mạng hơn 100 lớp.

## Tham khảo

- K. Simonyan, A. Zisserman, [*Very Deep Convolutional Networks for Large-Scale Image Recognition*](https://arxiv.org/abs/1409.1556), 2014.
- C. Szegedy và cộng sự, [*Going Deeper with Convolutions*](https://arxiv.org/abs/1409.4842), 2014.
- S. Ioffe, C. Szegedy, [*Batch Normalization: Accelerating Deep Network Training by Reducing Internal Covariate Shift*](https://arxiv.org/abs/1502.03167), 2015.
- J. Johnson, A. Alahi, L. Fei-Fei, [*Perceptual Losses for Real-Time Style Transfer and Super-Resolution*](https://arxiv.org/abs/1603.08155), 2016.
- Số tham số và accuracy của mô hình có sẵn: tài liệu `torchvision.models`.
- Hình 4, 5 và 7: A. Zhang và cộng sự, [*Dive into Deep Learning*](https://d2l.ai), giấy phép [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Đã cắt bớt lề.
- Code vẽ các hình còn lại: `figures/vgg_figures.py`.
