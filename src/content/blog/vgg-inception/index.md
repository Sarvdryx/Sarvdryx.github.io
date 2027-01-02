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
lang: vi
---

> **Bài này trả lời:** làm sao để mạng sâu hơn AlexNet mà vẫn train được và không tốn quá nhiều phép tính?
>
> **Nên đọc trước:** [Convolution, parameter sharing, pooling và receptive field](/blog/convolutional-networks/), [Các biến thể của convolution](/blog/conv-variants/), [LeNet-5 và AlexNet](/blog/lenet-alexnet/), [Normalization](/blog/normalization/).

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

$C$ là **số kênh** đi vào và đi ra của lớp conv, không phải ba kênh màu. Ở giữa VGG, $C$ là 64, 128, 256 hoặc 512. Bỏ qua bias, một lớp $3 \times 3$ như vậy có $3 \cdot 3 \cdot C \cdot C = 9C^2$ trọng số và cần $H \cdot W \cdot 9C^2$ phép nhân cộng ([cách đếm](/blog/conv-variants/#convolution-thường)).

![Hình 2: một lớp conv 3x3 với C = 4. Mỗi nhân lọc có 4 lát, mỗi lát ứng với một kênh vào. Nhân lọc màu nào tạo ra kênh đầu ra màu đó.](figures/conv-channels.png)

**Ví dụ với $C = 64$:**

| Cách làm | Cách tính | Số trọng số |
|---|---|---|
| 3 lớp conv $3 \times 3$ | $27 \cdot 64^2$ | 110 592 |
| 1 lớp conv $7 \times 7$ | $49 \cdot 64^2$ | 200 704 |

Hai cách nhìn cùng một vùng $7 \times 7$, nhưng cách của VGG tốn ít trọng số hơn, và số phép nhân cộng cũng ít hơn theo đúng tỉ lệ đó.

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
- **Độ đo:** top-1 và top-5 error, đã giải thích ở [bài trước](/blog/lenet-alexnet/).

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
- **Không sâu thêm được:** từ 16 lên 19 lớp gần như không cải thiện. Bài [ResNet](/blog/resnet/) giải quyết vấn đề này.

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

[Conv $1 \times 1$](/blog/conv-variants/#convolution-1x1) không nhìn các pixel xung quanh, tại mỗi vị trí nó lấy tổng có trọng số của các kênh. Dùng ít nhân lọc hơn số kênh vào là nén được.

![Hình 4: conv 1x1 với 3 kênh vào và 2 nhân lọc, cho ra 2 kênh. Chiều cao và chiều rộng giữ nguyên. Nguồn: Dive into Deep Learning (d2l.ai), CC BY-SA 4.0.](figures/conv-1x1-d2l.png)

**Ví dụ về chi phí.** Nhánh $5 \times 5$ của khối Inception (3a) nhận $28 \times 28 \times 192$ và cho ra 32 kênh. Nén xuống 16 kênh bằng conv $1 \times 1$ trước thì số phép nhân cộng giảm từ khoảng 120 triệu còn 12 triệu ([cách tính](/blog/conv-variants/#convolution-1x1)). Cả bốn nhánh: từ khoảng 304 triệu còn 128 triệu.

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

## BatchNorm trong CNN

BatchNorm (Ioffe và Szegedy, 2015) là một lớp thêm vào mạng, không phải một mạng riêng. Bài [Normalization](/blog/normalization/) đã nói về công thức, phần này nói về cách dùng trong CNN.

### Bối cảnh ra đời

Trong mạng nhiều lớp, sai lệch độ lớn giá trị và gradient ở mỗi lớp nhân dồn qua các lớp, nên mạng càng sâu càng khó train.

Trước khi có BatchNorm, người ta xoay xở bằng các cách sau:

| Cách làm | Nội dung | Điểm yếu |
|---|---|---|
| Train mạng nông trước (VGG) | Train mạng 11 lớp. Lấy trọng số của 4 lớp conv đầu và 3 lớp fc làm điểm bắt đầu cho mạng sâu hơn | Phải train nhiều lượt |
| Khởi tạo Xavier, sau đó là He | Chọn phương sai của trọng số để giá trị giữ nguyên độ lớn qua mỗi lớp, xem bài [Khởi tạo trọng số](/blog/weight-initialization/) | Chỉ bảo đảm ở lúc bắt đầu |
| Nhánh phân loại phụ (GoogLeNet) | Đưa thêm gradient vào giữa mạng | Thêm lớp, thêm hệ số phải chọn |
| Learning rate nhỏ | Trọng số đổi ít mỗi bước nên giá trị khó tăng vọt | Train lâu |

Sau khi nộp bài, nhóm VGG nhận thấy dùng khởi tạo Xavier thì không cần train mạng nông trước nữa.

**Lý do vẫn cần BatchNorm.** Khởi tạo tốt chỉ đặt đúng độ lớn ở bước đầu tiên. Sau mỗi lần cập nhật, trọng số của mọi lớp đều đổi, nên độ lớn của giá trị đi vào các lớp sau lại lệch đi. BatchNorm đặt phép chuẩn hóa vào trong mạng và làm lại ở **mỗi bước train**, nên giá trị luôn được đưa về cùng một thang đo.

### Ý tưởng chính

BatchNorm chuẩn hóa mỗi kênh về trung bình 0, phương sai 1, rồi nhân $\gamma$ và cộng $\beta$ là hai số học được ([công thức](/blog/normalization/#công-thức-chuẩn-hóa)).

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

**Bước 3, chuẩn hóa** từng ô: $\hat{x} = (x - 4) / 2$, bỏ qua $\epsilon$. Ví dụ ô $x = 8$ thành 2, ô $x = 1$ thành $-1{,}5$.

Hai điểm cần để ý:

- **Trung bình 0 là của cả nhóm 8 số, không phải của từng ảnh.** Riêng ảnh A có trung bình $-0{,}75$, ảnh B có $0{,}75$. Ảnh B vẫn có giá trị cao hơn ảnh A như ban đầu.
- **Kết quả của ảnh A phụ thuộc vào ảnh B**, vì $\mu$ và $\sigma$ tính chung. Nếu thay ảnh B bằng ảnh khác thì các số của ảnh A cũng đổi.

Với số liệu thật, batch 32 ảnh và feature map $28 \times 28$ thì mỗi kênh có $32 \cdot 28 \cdot 28 = 25\,088$ số để gom. Lớp có 256 kênh thì tính 256 cặp $(\mu, \sigma^2)$, mỗi kênh một cặp. Các vị trí được gom chung vì chúng do cùng một nhân lọc tạo ra, nên phải được chuẩn hóa như nhau.

### Vị trí trong mạng

Thứ tự thường dùng là **Conv → BatchNorm → ReLU**. Lớp conv đặt `bias=False`, vì BatchNorm trừ trung bình nên bias bị triệt tiêu, và $\beta$ đã làm thay việc đó.

### Cách tính khi train và khi dự đoán

Khi train, $\mu$ và $\sigma^2$ lấy từ batch hiện tại. Khi dự đoán, BatchNorm dùng trung bình và phương sai trượt đã lưu lúc train, gọi là **running statistics**, để kết quả của một ảnh không phụ thuộc ảnh khác ([chi tiết](/blog/normalization/#batchnorm)).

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

### Hậu quả của việc quên `model.eval()`

Quên `model.eval()` nghĩa là lớp BatchNorm vẫn ở chế độ train khi dự đoán. Có ba hậu quả:

1. Dự đoán của một ảnh thay đổi theo những ảnh đi cùng batch.
2. Batch chỉ có 1 ảnh thì $\mu$ và $\sigma^2$ tính từ chính ảnh đó, khác với lúc train.
3. Running statistics tiếp tục bị cập nhật bằng dữ liệu test, nên mô hình bị thay đổi dù không train.

Ngoài ra dropout, nếu mạng có, vẫn tắt ngẫu nhiên các neuron.

Thử trên một mạng nhỏ có BatchNorm cho thấy: batch lớn và xáo trộn thì chế độ train gần như không khác chế độ eval, nên lỗi này khó phát hiện. Dự đoán từng ảnh một thì accuracy giảm gần 4 điểm phần trăm, còn batch toàn ảnh cùng loại thì giảm hơn 11 điểm. Cách làm an toàn là luôn chuyển sang chế độ eval khi dự đoán, và chuyển lại chế độ train trước khi train tiếp. Tắt việc tính gradient không thay được bước này.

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

**Bài tiếp theo:** [ResNet](/blog/resnet/), cách train mạng hơn 100 lớp.

## Tham khảo

- K. Simonyan, A. Zisserman, [*Very Deep Convolutional Networks for Large-Scale Image Recognition*](https://arxiv.org/abs/1409.1556), 2014.
- C. Szegedy và cộng sự, [*Going Deeper with Convolutions*](https://arxiv.org/abs/1409.4842), 2014.
- S. Ioffe, C. Szegedy, [*Batch Normalization: Accelerating Deep Network Training by Reducing Internal Covariate Shift*](https://arxiv.org/abs/1502.03167), 2015.
- J. Johnson, A. Alahi, L. Fei-Fei, [*Perceptual Losses for Real-Time Style Transfer and Super-Resolution*](https://arxiv.org/abs/1603.08155), 2016.
- Số tham số và accuracy của mô hình có sẵn: tài liệu `torchvision.models`.
- Hình 4, 5 và 7: A. Zhang và cộng sự, [*Dive into Deep Learning*](https://d2l.ai), giấy phép [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Đã cắt bớt lề.
