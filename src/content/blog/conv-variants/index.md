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
lang: vi
---

> **Bài này trả lời:** mỗi biến thể của lớp tích chập khác lớp thường ở đâu, dùng để làm gì, và tốn bao nhiêu trọng số?
>
> **Nên đọc trước:** [Convolution, parameter sharing, pooling và receptive field](/blog/convolutional-networks/).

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

Bạn sẽ gặp cách làm này ở Inception (bài [VGG và Inception](/blog/vgg-inception/)) và ở các phiên bản sâu của [ResNet](/blog/resnet/).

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

Bạn sẽ gặp mạng này ở bài [LeNet-5 và AlexNet](/blog/lenet-alexnet/). Về sau, ResNeXt dùng 32 nhóm với mục đích khác là tăng độ chính xác mà không tăng chi phí, xem bài [ResNeXt, DenseNet và SE-Net](/blog/resnext-densenet-senet/).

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

Tổng hai bước chỉ bằng khoảng 12% conv thường. Gần như toàn bộ chi phí còn lại nằm ở bước pointwise. Bạn sẽ gặp lại khối này ở bài [MobileNet và EfficientNet](/blog/mobilenet-efficientnet/).

## Dilated convolution

### Định nghĩa

Dilated convolution (còn gọi là atrous convolution) đặt các trọng số của nhân lọc cách nhau $d$ pixel thay vì nằm sát nhau. Số $d$ gọi là **dilation rate** (độ giãn). Nhân lọc nhìn vùng rộng hơn, còn số trọng số không đổi.

![Hình 4: nhân lọc 3x3 với độ giãn 1, 2 và 3. Ô đậm là pixel được nhân với trọng số, ô nhạt nằm trong vùng phủ nhưng bị bỏ qua.](figures/conv-dilation.png)

> **Hai cách đếm độ giãn.** Bài này theo PyTorch: conv thường là $d = 1$. Ghi chú của CS231n đếm số ô trống giữa hai trọng số nên conv thường là 0, xem [bài trước](/blog/convolutional-networks/#28-tích-chập-giãn-dilated-convolution). Đổi từ CS231n sang PyTorch thì cộng 1.

**Công thức.** Nhân lọc có $F$ trọng số mỗi chiều thì có $F - 1$ khoảng cách, mỗi khoảng dài $d$ pixel. Vùng phủ mỗi chiều là:

$$
F_{\text{phủ}} = d \cdot (F - 1) + 1.
$$

Với $F = 3$: $d = 1$ phủ 3, $d = 2$ phủ 5, $d = 3$ phủ 7. Kích thước đầu ra dùng công thức cũ, thay $F$ bằng vùng phủ:

$$
O = \frac{W - F_{\text{phủ}} + 2P}{S} + 1.
$$

Muốn giữ nguyên kích thước khi $S = 1$ thì chọn $P = d(F-1)/2$. Với $F = 3$, ta có $P = d$. Số trọng số vẫn là $F \cdot F \cdot D_{in} \cdot K$.

**Nhân lọc "rỗng" thì nó đang nhìn gì?** Một ô đầu ra của lớp này đọc **đúng 9 pixel** (với $3 \times 3$), các ô xen giữa nó không hề đọc. "Nhìn rộng hơn" nghĩa là 9 điểm đó trải ra xa hơn, giống lấy mẫu thưa trên một vùng lớn. Các pixel bị nhảy qua không mất hẳn, vì hai lý do:

- Ô đầu ra bên cạnh dùng cùng nhân lọc nhưng dịch 1 pixel, nên nó đọc đúng những pixel mà ô này bỏ.
- Đầu vào của lớp giãn thường là feature map của các lớp conv trước, trong đó mỗi giá trị đã tóm tắt một vùng lân cận. Nếu vùng mà mỗi giá trị tóm tắt rộng cỡ $d$ trở lên, đọc thưa 9 giá trị này vẫn phủ được phần ở giữa. Nếu hẹp hơn thì vẫn hở, xem [hiện tượng gridding](#tác-dụng-3) bên dưới.

**Ví dụ tính tay.** Trường hợp một chiều: $x = (1, 0, 2, 3, 1, 4, 2)$, nhân lọc $w = (1, 2, 1)$, $d = 2$, không padding. Vùng phủ là 5, nên đầu ra có $7 - 5 + 1 = 3$ số:

- $x_0 + 2x_2 + x_4 = 1 + 4 + 1 = 6$
- $x_1 + 2x_3 + x_5 = 0 + 6 + 4 = 10$
- $x_2 + 2x_4 + x_6 = 2 + 2 + 2 = 6$

![Ba ô đầu ra của ví dụ trên. Mỗi dòng tô ba ô đầu vào được đọc, cách nhau 2, cùng trọng số 1, 2, 1. Ô trắng bị bỏ qua.](figures/conv-dilation-1d.png)

### Tác dụng

**Tăng receptive field mà không thêm trọng số và không giảm kích thước feature map.**

**Receptive field của cả mạng là gì?** Vùng mà một nhân lọc nhìn thấy trực tiếp chỉ là receptive field **của một lớp**. Khi xếp nhiều lớp, ta hỏi xa hơn: một ô ở lớp cuối chịu ảnh hưởng của bao nhiêu pixel trên **ảnh gốc**? Nhân lọc của lớp 2 không đọc ảnh mà đọc đầu ra của lớp 1, mỗi giá trị đó lại đã nhìn một vùng của ảnh. Gộp các vùng này lại thì được vùng rộng hơn.

Với stride 1, ô ngoài cùng bên trái và bên phải mà một lớp đọc cách nhau $d(F-1)$. Vì vậy **mỗi lớp thêm vào làm receptive field rộng thêm đúng $d(F-1)$ pixel**. Bắt đầu từ 1 pixel, ba lớp có $F = 3$ và $d = 1, 2, 4$ cho: $1 \to 1 + 2 = 3 \to 3 + 4 = 7 \to 7 + 8 = 15$.

![Receptive field lớn dần qua ba lớp một chiều có d = 1, 2, 4. Từ một ô ở trên cùng lần ngược xuống đầu vào, vùng ảnh hưởng là 15 ô.](figures/conv-receptive-field.png)

So sánh ba lớp $3 \times 3$:

| Độ giãn của ba lớp | Receptive field |
|---|---|
| 1, 1, 1 | $1 + 2 + 2 + 2 = 7$ |
| 1, 2, 4 | $1 + 2 + 4 + 8 = 15$ |

Hai cách có cùng số trọng số, nhưng cách thứ hai nhìn được vùng rộng hơn gấp đôi mỗi chiều. Pooling cũng làm receptive field tăng nhanh, nhưng feature map bị thu nhỏ và mất vị trí chính xác.

**Hạn chế: hiện tượng gridding.** Nếu mọi lớp dùng cùng một $d > 1$, một ô đầu ra chỉ phụ thuộc vào các pixel nằm thưa đều như mắt lưới. Các pixel ở giữa bị bỏ qua dù vẫn nằm trong receptive field.

![Hình 5: các pixel đầu vào thật sự ảnh hưởng tới một ô đầu ra sau ba lớp 3x3 có giãn. Hai cách đều có receptive field 13x13, nhưng cách bên trái bỏ sót phần lớn pixel.](figures/conv-gridding.png)

Cách khắc phục là dùng độ giãn khác nhau giữa các lớp, ví dụ 1, 2, 3, và tránh các số có ước chung như 2, 4, 8.

### Ví dụ áp dụng

**Semantic segmentation** là bài toán gán một nhãn lớp cho từng pixel: pixel này là đường, pixel kia là người. Nó cần hai thứ cùng lúc mà thường chống nhau:

- **Nhìn rộng**, để biết một mảng xám là mặt đường hay bức tường.
- **Giữ chi tiết**, để vẽ đúng đường viền của vật.

Mạng phân loại thường thu nhỏ ảnh 32 lần để nhìn rộng. Ảnh $512 \times 512$ chỉ còn feature map $16 \times 16$, mỗi ô đại diện cho một khối $32 \times 32$ pixel, nên một cột đèn rộng 10 pixel gần như biến mất.

**DeepLabv3** (2017) giải quyết bằng dilated convolution:

![Sơ đồ rút gọn của DeepLabv3. Backbone chỉ thu nhỏ 16 lần, năm nhánh song song nhìn ở các cỡ khác nhau, rồi gộp lại và phóng to về cỡ ảnh.](figures/conv-deeplab.png)

1. **Backbone** (phần mạng trích đặc trưng, ở đây là ResNet) bỏ lần thu nhỏ cuối, nên ảnh chỉ nhỏ đi 16 lần và feature map là $32 \times 32$. Các conv sau chỗ đó được giãn ra để receptive field không bị hẹp lại.
2. **Năm nhánh song song** cùng đọc feature map này: một conv $1 \times 1$, ba conv $3 \times 3$ với $d = 6, 12, 18$, và một nhánh lấy trung bình cả ảnh. Ba conv giãn có vùng phủ 13, 25 và 37 ô, tức là cùng một vị trí được xét ở ba cỡ vật khác nhau.
3. **Gộp** năm kết quả theo chiều kênh, dùng conv $1 \times 1$ trộn lại và cho ra điểm số của từng lớp tại mỗi ô.
4. **Phóng to** bằng nội suy về $512 \times 512$.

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

**Tên gọi "transposed".** Lấy đúng nhân lọc $A$ ở trên, nhưng làm **conv thường** (stride 1) trên đầu vào $3 \times 3$. Duỗi đầu vào thành 9 số $x_0, \dots, x_8$ (đọc từng hàng) và đầu ra $2 \times 2$ thành 4 số. Cả phép conv trở thành một phép nhân ma trận $y = Cx$:

$$
C = \begin{bmatrix} 0 & 1 & 0 & 2 & 3 & 0 & 0 & 0 & 0 \\ 0 & 0 & 1 & 0 & 2 & 3 & 0 & 0 & 0 \\ 0 & 0 & 0 & 0 & 1 & 0 & 2 & 3 & 0 \\ 0 & 0 & 0 & 0 & 0 & 1 & 0 & 2 & 3 \end{bmatrix}.
$$

Mỗi hàng của $C$ là một vị trí đặt nhân lọc: bốn số $0, 1, 2, 3$ của $A$ nằm đúng ở bốn pixel mà nó đang phủ. Vậy $C$ có cỡ $4 \times 9$, biến 9 số thành 4 số.

Chuyển vị $C^T$ có cỡ $9 \times 4$, nên biến 4 số thành 9 số. Cho nó nhân với đầu vào của hình 6, duỗi thành $(0, 1, 2, 3)$. Kết quả là tổng bốn hàng của $C$, mỗi hàng nhân với một số vào:

$$
C^T \begin{bmatrix} 0 \\ 1 \\ 2 \\ 3 \end{bmatrix} = (0,\ 0,\ 1,\ 0,\ 4,\ 6,\ 4,\ 12,\ 9).
$$

Xếp 9 số này lại thành $3 \times 3$ thì được đúng kết quả "stride 1" ở trên. Tức là "mỗi số vào rải nhân lọc ra rồi cộng chỗ chồng" chính là phép nhân với $C^T$, ma trận chuyển vị của conv. Tên gọi từ đó mà ra.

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

**Transposed convolution không phải phép nghịch đảo của conv.** Nó trả lại đúng kích thước cũ, không trả lại giá trị cũ.

Ví dụ conv $2 \times 2$ trên đầu vào $3 \times 3$ nén 9 số thành 4 số nên thông tin đã mất, không phép nào lấy lại đủ được. Vì vậy tên "deconvolution" trong một số tài liệu dễ gây hiểu sai.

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

**Bài tiếp theo:** [Dataset ảnh](/blog/image-datasets/) và [Benchmark](/blog/benchmarks/), nói về dữ liệu và độ đo dùng để so sánh các mạng. Sau đó là [LeNet-5 và AlexNet](/blog/lenet-alexnet/), hai mạng CNN đầu tiên của chuỗi bài.

## Tham khảo

- CS231n, slide Lecture 5 (*Image Classification with CNNs*) cho cách đếm trọng số và phép nhân cộng, slide Lecture 9 cho segmentation và transposed convolution.
- V. Dumoulin, F. Visin, [*A guide to convolution arithmetic for deep learning*](https://arxiv.org/abs/1603.07285), 2016.
- Tài liệu PyTorch: [`Conv2d`](https://docs.pytorch.org/docs/stable/generated/torch.nn.Conv2d.html), [`ConvTranspose2d`](https://docs.pytorch.org/docs/stable/generated/torch.nn.ConvTranspose2d.html).
- L.-C. Chen và cộng sự, [*Rethinking Atrous Convolution for Semantic Image Segmentation*](https://arxiv.org/abs/1706.05587) (DeepLabv3), 2017.
- P. Wang và cộng sự, [*Understanding Convolution for Semantic Segmentation*](https://arxiv.org/abs/1702.08502), 2017. Nguồn của phần gridding.
- O. Ronneberger, P. Fischer, T. Brox, [*U-Net: Convolutional Networks for Biomedical Image Segmentation*](https://arxiv.org/abs/1505.04597), 2015.
- A. Odena, V. Dumoulin, C. Olah, [*Deconvolution and Checkerboard Artifacts*](https://distill.pub/2016/deconv-checkerboard/), Distill, 2016.
- Hình 1 và hình 6: A. Zhang và cộng sự, [*Dive into Deep Learning*](https://d2l.ai), giấy phép [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Đã đổi sang PNG và chỉnh lề.
