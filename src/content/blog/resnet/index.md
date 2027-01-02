---
title: 'ResNet: residual block và bottleneck block'
date: '2026-12-29'
summary: Hiện tượng degradation khi xếp thêm lớp, phép identity và phần dư, gradient đi qua shortcut, residual block so với bottleneck block, kiến trúc ResNet-18 tới ResNet-152.
lessons:
- resnet
tags:
- CNN
- ResNet
- residual
- bottleneck
lang: vi
---

> **Bài này trả lời:** vì sao xếp thêm lớp có thể làm mạng tệ đi, và làm sao train được mạng hơn 100 lớp?
>
> **Nên đọc trước:** [VGG và Inception, BatchNorm trong CNN](/blog/vgg-inception/), [Backpropagation](/blog/backpropagation/).

## Kiến thức nhắc lại

### Số trọng số và số phép nhân của lớp conv

Một nhân lọc $F \times F$ nhìn hết $D_{in}$ kênh của đầu vào, nên nó có $F \cdot F \cdot D_{in}$ trọng số. Lớp có $K$ nhân lọc thì cho ra $K$ kênh và có

$$
\text{số trọng số} = (F \cdot F \cdot D_{in}) \cdot K.
$$

Mỗi nhân lọc còn có một bias. Trong ResNet, sau mỗi lớp conv là BatchNorm đã có sẵn tham số cộng thêm, nên lớp conv bỏ bias và bài này cũng không tính bias.

Đầu ra có $H \times W$ vị trí. Ở mỗi vị trí, từng trọng số được nhân một lần, nên

$$
\text{số phép nhân} = \text{số trọng số} \times H \times W.
$$

**Ví dụ.** Đầu vào có 256 kênh, đầu ra cỡ $56 \times 56$:

- conv $3 \times 3$, ra 256 kênh: $3 \cdot 3 \cdot 256 \cdot 256 = 589\,824$ trọng số, nhân với $56 \cdot 56 = 3136$ vị trí thành khoảng 1,85 tỉ phép nhân.
- conv $1 \times 1$, ra 64 kênh: $1 \cdot 1 \cdot 256 \cdot 64 = 16\,384$ trọng số, khoảng 0,05 tỉ phép nhân.

Số kênh vào và số kênh ra đều nằm trong tích. Giảm cả hai đi 4 lần thì số trọng số giảm 16 lần. Phần [Bottleneck block](#bottleneck-block) dùng đúng điều này.

### Vanishing và exploding gradient

Trong lan truyền ngược, gradient bắt đầu từ loss rồi đi về lớp đầu. Theo quy tắc móc xích, qua mỗi lớp nó bị nhân với đạo hàm của lớp đó. Mạng 20 lớp thì gradient ở lớp đầu là tích của khoảng 20 thừa số.

- **Vanishing gradient** (gradient biến mất): các thừa số thường nhỏ hơn 1 nên tích gần bằng 0. Trọng số ở các lớp đầu gần như không được cập nhật.
- **Exploding gradient** (gradient bùng nổ): các thừa số thường lớn hơn 1 nên tích rất lớn. Mỗi bước cập nhật nhảy quá xa, loss dao động hoặc thành `nan`.

**Ví dụ.** Gradient ở lớp cuối bằng 1, đi ngược qua 20 lớp, learning rate là 0,1:

- Mỗi lớp nhân với 0,5: $0{,}5^{20} \approx 0{,}00000095$. Trọng số ở lớp đầu chỉ đổi khoảng một phần mười triệu mỗi bước.
- Mỗi lớp nhân với 1,5: $1{,}5^{20} \approx 3325$. Trọng số ở lớp đầu nhảy hơn 300 đơn vị trong một bước.

Các bài trước đã có những cách xử lý:

- Bài [Hàm kích hoạt](/blog/activations/) giải thích vì sao sigmoid dễ gây vanishing gradient hơn ReLU.
- Bài [Khởi tạo trọng số](/blog/weight-initialization/) chọn độ lớn trọng số ban đầu để tín hiệu không nhỏ dần hay lớn dần qua các lớp.
- Bài [Learning rate scheduling, warmup và gradient clipping](/blog/lr-schedule-warmup-clipping/) cắt gradient về một ngưỡng tối đa, dùng cho exploding.
- [BatchNorm](/blog/vgg-inception/) chuẩn hóa tín hiệu sau từng lớp.

## Bối cảnh ra đời

### Hiện tượng degradation

Với VGG, tăng từ 11 lên 16 lớp thì error giảm, tới 19 lớp thì gần như không giảm nữa. Nhóm tác giả ResNet thử xếp tiếp các lớp conv $3 \times 3$ theo kiểu VGG, có BatchNorm sau mỗi lớp. Mạng kiểu này gọi là **mạng thường** (plain network). Trên ImageNet, mạng thường 18 lớp có top-1 error 27,94%, còn mạng thường 34 lớp là 28,54%. Thêm 16 lớp thì kết quả tệ đi.

Đây không phải overfitting. Khi overfitting, training error thấp còn validation error cao. Ở đây training error của mạng 34 lớp cũng cao hơn mạng 18 lớp, tức là nó học chính dữ liệu train kém hơn. Hiện tượng mạng sâu hơn có training error cao hơn gọi là **degradation**.

### Phép identity

**Identity** là phép giữ nguyên: đầu ra bằng đúng đầu vào, $y = x$. Vào $[1, 2, 3]$ thì ra $[1, 2, 3]$. Phép này không giúp gì cho việc phân loại, nhưng nó cho ta một mốc để biết mạng 34 lớp ít nhất phải tốt tới đâu.

Lấy mạng 18 lớp đã train xong và chép nguyên trọng số của nó sang mạng 34 lớp. Cho 16 lớp còn lại làm phép identity. Mạng 34 lớp này cho dự đoán giống hệt mạng 18 lớp trên mọi ảnh, nên error cũng bằng nhau.

![Hình 1: mạng 34 lớp ghép từ mạng 18 lớp và 16 lớp identity. Chữ a là đầu ra của 18 lớp đã train, đi qua 16 lớp identity vẫn là a. Để dễ nhìn, 16 lớp này được vẽ ở cuối.](figures/resnet-identity.png)

Vậy với mạng 34 lớp, có ít nhất một bộ trọng số cho training error không cao hơn mạng 18 lớp. Khi train thật, SGD lại dừng ở một bộ trọng số kém hơn. Mạng 34 lớp đủ khả năng biểu diễn lời giải tốt, chỗ khó là **tìm ra** lời giải đó.

**Lớp conv khó học phép identity.** Xét một lớp conv $3 \times 3$ có 64 kênh vào và 64 kênh ra. Muốn kênh ra thứ nhất chép lại kênh vào thứ nhất, nhân lọc thứ nhất phải có số 1 ở chính giữa và số 0 ở 8 ô xung quanh:

$$
\begin{bmatrix} 0 & 0 & 0 \\ 0 & 1 & 0 \\ 0 & 0 & 0 \end{bmatrix}
$$

Ma trận này chỉ ứng với kênh vào thứ nhất. Phần của nhân lọc ứng với 63 kênh vào còn lại phải bằng 0 hết. Cả lớp có $3 \cdot 3 \cdot 64 \cdot 64 = 36\,864$ trọng số, trong đó đúng 64 số phải bằng 1, nằm đúng chỗ, và 36 800 số phải bằng 0. Trọng số lúc đầu là các số ngẫu nhiên, và SGD phải đưa chúng về đúng mẫu này ở cả 16 lớp. Vài lớp conv nối tiếp có thể tạo ra identity bằng các bộ trọng số khác, nhưng khi đó trọng số của chúng phải khớp với nhau, cũng không dễ hơn.

ResNet sửa cấu trúc của khối để phép identity trở thành việc dễ.

## Ý tưởng chính

### Phần dư

Gọi $x$ là đầu vào của vài lớp conv liên tiếp, $H(x)$ là đầu ra mà ta muốn có. **Phần dư** (residual) là chênh lệch giữa đầu ra mong muốn và đầu vào:

$$
F(x) = H(x) - x \quad \Rightarrow \quad H(x) = F(x) + x.
$$

**Ví dụ.** $x = [1;\ 2;\ 3]$ và đầu ra tốt nhất là $H(x) = [1{,}1;\ 2;\ 2{,}9]$. Phần dư là

$$
F(x) = [1{,}1 - 1;\ 2 - 2;\ 2{,}9 - 3] = [0{,}1;\ 0;\ -0{,}1].
$$

Mạng thường bắt các lớp conv tạo ra cả $[1{,}1;\ 2;\ 2{,}9]$. ResNet cho các lớp conv tạo ra $[0{,}1;\ 0;\ -0{,}1]$, rồi cộng $x$ vào. Đầu ra như nhau, nhưng các lớp conv chỉ phải học phần cần sửa.

Nếu khối này không cần sửa gì thì $H(x) = x$ và $F(x) = [0;\ 0;\ 0]$. Đưa $F$ về 0 dễ hơn nhiều so với dựng đúng mẫu số 1 và số 0 ở trên: chỉ cần hệ số nhân và hệ số cộng của lớp BatchNorm cuối nhánh $F$ về 0. Weight decay vốn kéo các tham số về 0, nên trong ResNet nó kéo khối về phép identity.

**Không có công tắc chọn nhánh.** Với mọi ảnh, các lớp conv luôn tính $F(x)$, $x$ luôn được chuyển thẳng, và hai kết quả luôn được cộng lại. Mạng không xét gradient có ích hay không để quyết định học phần dư hay đi tắt. $F(x)$ lớn hay gần 0 là kết quả của việc train:

- Khối cần sửa nhiều thì gradient đẩy trọng số tới chỗ $F(x)$ lớn.
- Khối không giúp giảm loss thì $F(x)$ có thể ở gần 0, và đầu ra gần bằng $x$.

### Shortcut

**Shortcut** (đường nối tắt, còn gọi là skip connection) là đường đưa $x$ từ đầu khối tới thẳng phép cộng ở cuối khối, không đi qua các lớp conv. Đường này chỉ chuyển $x$ đi nên không có trọng số.

![Hình 2: khối thường (trái) và khối có shortcut (phải), đọc từ dưới lên. Weight layer là lớp conv, activation function là ReLU. Hình viết f thay cho H và g thay cho F trong bài. Đường vòng bên phải là shortcut. Nguồn: Dive into Deep Learning (d2l.ai), CC BY-SA 4.0.](figures/residual-block-d2l.png)

Khung nét đứt là phần có trọng số cần học. Bên trái, phần này phải tạo ra cả đầu ra $H(x)$. Bên phải, nó chỉ tạo ra $F(x)$.

### Gradient qua shortcut

Phần trên nói về chiều đi (forward). Shortcut cũng có tác dụng ở chiều về, khi lan truyền ngược.

Xét một khối có đầu vào $x$ và đầu ra $y$. Lan truyền ngược đã đi từ loss $L$ về tới đầu ra của khối, nên ta có $\frac{\partial L}{\partial y}$. Ta cần $\frac{\partial L}{\partial x}$, vì $x$ là đầu ra của khối đứng trước, và khối đó cần con số này để cập nhật trọng số của nó.

Tạm coi $x$ và $y$ là các số, và bỏ qua ReLU sau phép cộng.

- **Khối thường**, $y = F(x)$:

$$
\frac{\partial L}{\partial x} = \frac{\partial L}{\partial y} \cdot \frac{\partial F}{\partial x}.
$$

- **Khối có shortcut**, $y = F(x) + x$. Đạo hàm của $x$ theo $x$ bằng 1, nên

$$
\frac{\partial L}{\partial x} = \frac{\partial L}{\partial y} \left(\frac{\partial F}{\partial x} + 1\right) = \underbrace{\frac{\partial L}{\partial y} \cdot \frac{\partial F}{\partial x}}_{\text{đi qua các lớp conv}} + \underbrace{\frac{\partial L}{\partial y}}_{\text{đi qua shortcut}}.
$$

Số 1 trong ngoặc là do shortcut. Nhờ nó, $\frac{\partial L}{\partial y}$ về tới $x$ mà không bị nhân với trọng số nào.

![Hình 3: gradient đi ngược qua một khối có shortcut. Gradient vào khối bằng 1 và đạo hàm của F bằng 0,01. Hai nhánh cộng lại thành 1,01.](figures/resnet-gradient.png)

**Ví dụ.** Mạng có 8 khối nối tiếp như ResNet-18, ở mỗi khối $\frac{\partial F}{\partial x} = 0{,}01$, và gradient ở khối cuối bằng 1. Gradient về tới khối đầu là:

- Không có shortcut: $0{,}01^8 = 10^{-16}$. Khối đầu không học được gì.
- Có shortcut: $1{,}01^8 \approx 1{,}08$. Khối đầu nhận gần đủ gradient.

Shortcut chống được vanishing, không tự chống được exploding. Nếu $\frac{\partial F}{\partial x} = 1$ ở cả 8 khối thì gradient tăng $2^8 = 256$ lần. ResNet vẫn cần BatchNorm và khởi tạo trọng số hợp lý.

### Mục đích của shortcut

Phép tính ở trên dễ dẫn tới kết luận rằng shortcut ra đời để chữa vanishing gradient. Theo paper, mục đích chính là chữa **degradation**:

- Mạng thường 34 lớp trong thí nghiệm đã có BatchNorm. Các tác giả kiểm tra thấy gradient của nó có độ lớn bình thường, mà training error vẫn cao hơn mạng 18 lớp. Họ cho rằng vanishing gradient khó có thể là nguyên nhân.
- Họ phỏng đoán mạng thường rất sâu hội tụ quá chậm, tức là bài toán tối ưu khó. Học $F(x)$ thay cho $H(x)$ làm bài toán này dễ hơn.

Gradient đi thẳng qua shortcut là một lợi ích đi kèm.

## Kiến trúc mạng

ResNet xếp nhiều khối có shortcut nối tiếp nhau. Có hai loại khối: residual block cho mạng 18 và 34 lớp, bottleneck block cho mạng từ 50 lớp.

### Residual block

Nhánh $F$ gồm hai lớp conv $3 \times 3$, giữa hai lớp có ReLU, sau mỗi lớp có BatchNorm. PyTorch gọi khối này là *basic block*.

![Hình 4: residual block của ResNet-18 và ResNet-34, đọc từ dưới lên. Bên trái là khối giữ nguyên kích thước, bên phải là khối đổi kích thước, có conv 1x1 trên shortcut. Nguồn: Dive into Deep Learning (d2l.ai), CC BY-SA 4.0.](figures/resnet-block-d2l.png)

Đi theo khối bên trái với đầu vào $56 \times 56 \times 64$:

1. conv $3 \times 3$ với 64 nhân lọc, padding 1, giữ nguyên $56 \times 56 \times 64$. Sau đó là BatchNorm và ReLU.
2. conv $3 \times 3$ thứ hai giống lớp đầu, sau đó là BatchNorm. Kết quả là $F(x)$, cỡ $56 \times 56 \times 64$.
3. Cộng $F(x)$ với $x$ theo từng phần tử. Hai tensor cùng kích thước nên cộng được ngay.
4. ReLU.

ReLU thứ hai nằm **sau** phép cộng. Nếu đặt trước phép cộng thì $F(x)$ không bao giờ âm, và khối chỉ có thể làm $x$ tăng lên. Phần dư $-0{,}1$ trong ví dụ ở trên sẽ không tạo ra được.

Khi $F(x) = 0$, khối đúng là phép identity: $x$ là đầu ra của một ReLU phía trước nên không âm, và ReLU cuối giữ nguyên nó.

### Shortcut khi kích thước thay đổi

Càng vào sâu, mạng càng giảm chiều cao, chiều rộng và tăng số kênh như VGG. Có những khối nhận $56 \times 56 \times 64$ và phải cho ra $28 \times 28 \times 128$. Khi đó $x$ và $F(x)$ khác kích thước nên không cộng được.

Khối bên phải của hình 4 xử lý việc này ở cả hai nhánh:

- Nhánh $F$: lớp conv $3 \times 3$ đầu tiên dùng stride 2 và 128 nhân lọc, cho ra $28 \times 28 \times 128$.
- Shortcut: thêm một lớp conv $1 \times 1$ với stride 2 và 128 nhân lọc, theo sau là BatchNorm. Lớp conv $1 \times 1$ trộn các kênh tại từng vị trí, nên đổi được số kênh từ 64 thành 128. Stride 2 giảm $56 \times 56$ thành $28 \times 28$. Hình 4 không vẽ lớp BatchNorm này.

Shortcut lúc này có $1 \cdot 1 \cdot 64 \cdot 128 = 8192$ trọng số, không còn là phép giữ nguyên. Vì vậy conv $1 \times 1$ chỉ đặt ở các khối đổi kích thước.

Paper thử ba cách trên mạng 34 lớp:

- **Kiểu A:** đệm thêm các kênh toàn số 0 cho đủ số kênh, không có trọng số. Top-1 error 25,03%.
- **Kiểu B:** conv $1 \times 1$ ở các khối đổi kích thước, như vừa mô tả. Top-1 error 24,52%.
- **Kiểu C:** conv $1 \times 1$ ở mọi khối. Top-1 error 24,19%.

Mạng thường 34 lớp là 28,54%, nên cả ba kiểu đều hơn hẳn, và chênh lệch giữa ba kiểu thì nhỏ. Điều có ích là phép cộng $x$, còn conv $1 \times 1$ chỉ để khớp kích thước. Kiểu B được dùng phổ biến nhất, `torchvision` cũng dùng kiểu này.

### Toàn bộ mạng ResNet-18

![Hình 5: sơ đồ các lớp của ResNet-18, đọc từ trái sang phải. Trong các khối, xanh nhạt là conv 3x3, trắng là BatchNorm, xanh đậm là ReLU. Khối ở giữa có conv 1x1 trên shortcut. Hình vẽ ReLU đầu tiên sau max pooling, còn thường gặp là đặt ReLU trước max pooling; hai thứ tự cho cùng kết quả. Nguồn: Dive into Deep Learning (d2l.ai), CC BY-SA 4.0.](figures/resnet18-d2l.png)

Mạng có ba phần:

1. **Phần đầu:** một lớp conv $7 \times 7$ stride 2 và một lớp max pooling $3 \times 3$ stride 2. Ảnh $224 \times 224$ còn $56 \times 56$, nên các lớp sau đỡ tốn phép tính.
2. **Phần thân:** 8 residual block, chia thành 4 nhóm, mỗi nhóm 2 khối. Mỗi nhóm gọi là một **stage**, các khối trong cùng stage cho ra cùng kích thước. Stage đầu là phần ghi `2×` trong hình 5, cả hai khối đều giữ nguyên kích thước. Ba stage sau là phần ghi `3×`, khối đầu của mỗi stage đổi kích thước.
3. **Phần cuối:** global average pooling lấy trung bình mỗi kênh $7 \times 7$ thành một số, được 512 số. Một lớp fully connected đổi 512 số này thành 1000 điểm số.

Hình 6 cho thấy kích thước tensor sau từng khối:

![Hình 6: kích thước qua từng phần của ResNet-18. Cạnh của khối ứng với kích thước không gian, bề dày ứng với số kênh. Mỗi hộp từ conv2 tới conv5 là đầu ra của một residual block, đường cong là shortcut của khối đó. Tỉ lệ chỉ để minh họa.](figures/resnet18-architecture.png)

Sang mỗi stage mới, chiều cao và chiều rộng giảm một nửa còn số kênh tăng gấp đôi, giống quy tắc của VGG. Ba đường cong nét đứt là ba chỗ kích thước thay đổi nên shortcut cần conv $1 \times 1$.

**Cách đếm 18 lớp:** 1 lớp conv $7 \times 7$, 8 khối nhân 2 lớp conv, 1 lớp fully connected: $1 + 8 \cdot 2 + 1 = 18$. Chỉ đếm lớp có trọng số trên đường chính, không đếm conv $1 \times 1$ của shortcut.

### Bottleneck block

Muốn mạng sâu hơn nữa thì phải thêm nhiều khối, và số phép tính của mỗi khối trở thành giới hạn. Bottleneck block giữ được nhiều kênh ở đầu vào và đầu ra mà không để lớp $3 \times 3$ phải làm việc trên tất cả các kênh đó.

![Hình 7: bottleneck block với đầu vào 256 kênh. Bề dày của khối ứng với số kênh. Sau mỗi lớp conv có BatchNorm, sau hai lớp đầu còn có ReLU, hình lược bớt.](figures/resnet-bottleneck.png)

Nhánh $F$ có ba lớp, mỗi lớp làm một việc:

1. **conv $1 \times 1$, 256 → 64 kênh.** Mỗi vị trí có 256 số, lớp này tổng hợp chúng thành 64 số. Nó chưa nhìn sang các vị trí bên cạnh.
2. **conv $3 \times 3$, 64 → 64 kênh.** Đây là lớp duy nhất nhìn vùng xung quanh để tìm đặc trưng. Nó chỉ làm việc trên 64 kênh nên rẻ.
3. **conv $1 \times 1$, 64 → 256 kênh.** Tăng lại 256 kênh để cộng được với $x$.

Tên *bottleneck* (cổ chai) là do đoạn giữa hẹp hơn hai đầu. Phần 256 kênh của $x$ không bị mất khi đi qua đoạn hẹp, vì shortcut đưa nguyên $x$ tới phép cộng.

Tính số trọng số bằng công thức ở đầu bài:

$$
\underbrace{1 \cdot 1 \cdot 256 \cdot 64}_{16\,384} + \underbrace{3 \cdot 3 \cdot 64 \cdot 64}_{36\,864} + \underbrace{1 \cdot 1 \cdot 64 \cdot 256}_{16\,384} = 69\,632.
$$

Nếu dùng residual block với hai lớp $3 \times 3$ trên 256 kênh thì cần $2 \cdot 589\,824 = 1\,179\,648$ trọng số, gấp khoảng 17 lần. Ở cỡ $56 \times 56$, đó là 3,70 tỉ phép nhân so với 0,22 tỉ.

### So sánh residual block và bottleneck block

Hai khối giống nhau ở ý chính: đều tính $F(x)$, cộng $x$, rồi qua ReLU. Chúng khác nhau ở cách tính $F(x)$.

- **Residual block** cho cả hai lớp $3 \times 3$ làm việc trên toàn bộ số kênh. Mỗi khối nhìn vùng xung quanh hai lần, nhưng số trọng số tăng theo bình phương số kênh. Khối này hợp khi số kênh nhỏ, như stage đầu của ResNet-18 chỉ có 64 kênh.
- **Bottleneck block** tách hai việc: conv $1 \times 1$ lo đổi số kênh, conv $3 \times 3$ lo nhìn vùng xung quanh. Mỗi khối chỉ nhìn xung quanh một lần, đổi lại tensor truyền giữa các khối có số kênh gấp 4 lần với chi phí gần như cũ.

Bảng dưới lấy khối ở stage đầu của ResNet-34 và ResNet-50:

| | Residual block | Bottleneck block |
|---|---|---|
| Các lớp conv | $3 \times 3$, $3 \times 3$ | $1 \times 1$, $3 \times 3$, $1 \times 1$ |
| Số kênh của $x$ và đầu ra | 64 | 256 |
| Số kênh mà lớp $3 \times 3$ xử lý | 64 | 64 |
| Trọng số | 73 728 | 69 632 |

Hai khối có số trọng số gần bằng nhau, nhưng bottleneck nhận và trả về 256 kênh thay vì 64. Nó cũng có ba lớp thay vì hai. Thay từng residual block của ResNet-34 bằng một bottleneck block thì được ResNet-50, và số phép tính chỉ tăng từ 3,6 lên 3,8 tỉ.

**Phạm vi sử dụng:** mạng nông (18, 34 lớp) dùng residual block vì chi phí còn chấp nhận được. Mạng từ 50 lớp dùng bottleneck để giữ số phép tính ở mức train được. Paper nói rõ lý do chọn bottleneck là chi phí, không phải vì residual block không train được khi mạng sâu.

### Các phiên bản ResNet

Các phiên bản có cùng phần đầu, phần cuối và 4 stage. Chúng chỉ khác nhau ở loại khối và số khối trong mỗi stage:

| Mạng | Loại khối | Số khối ở 4 stage | Số lớp | Kênh ở stage cuối |
|---|---|---|---|---|
| ResNet-18 | residual | 2, 2, 2, 2 | $1 + 8 \cdot 2 + 1$ | 512 |
| ResNet-34 | residual | 3, 4, 6, 3 | $1 + 16 \cdot 2 + 1$ | 512 |
| ResNet-50 | bottleneck | 3, 4, 6, 3 | $1 + 16 \cdot 3 + 1$ | 2048 |
| ResNet-101 | bottleneck | 3, 4, 23, 3 | $1 + 33 \cdot 3 + 1$ | 2048 |
| ResNet-152 | bottleneck | 3, 8, 36, 3 | $1 + 50 \cdot 3 + 1$ | 2048 |

Mạng sâu thêm chủ yếu ở stage thứ ba, nơi feature map chỉ còn $14 \times 14$. ResNet-34 và ResNet-50 có cùng 16 khối, chênh nhau 16 lớp vì mỗi bottleneck block có thêm một lớp conv.

## Dataset và benchmark

- **ImageNet (ILSVRC-2015):** 1,28 triệu ảnh train, 50 000 ảnh validation, 1000 lớp. Độ đo là top-1 và top-5 error, đã giải thích ở bài [Benchmark](/blog/benchmarks/#độ-đo-cho-classification).
- **CIFAR-10:** 50 000 ảnh train và 10 000 ảnh test cỡ $32 \times 32$, 10 lớp. Các tác giả dùng tập này để thử mạng rất sâu, vì ảnh nhỏ nên train nhanh.

Kết quả trên ImageNet validation, mỗi ảnh cắt 10 vùng rồi lấy trung bình dự đoán ([10-crop](/blog/benchmarks/#số-lần-cắt-mỗi-ảnh)). ResNet-50 trở lên dùng shortcut kiểu B:

| Mạng | Top-1 error | Top-5 error | Phép nhân cộng |
|---|---|---|---|
| VGG-16 | 28,07% | 9,33% | 15,3 tỉ |
| Mạng thường 34 lớp | 28,54% | 10,02% | 3,6 tỉ |
| ResNet-34 (kiểu A) | 25,03% | 7,76% | 3,6 tỉ |
| ResNet-50 | 22,85% | 6,71% | 3,8 tỉ |
| ResNet-101 | 21,75% | 6,05% | 7,6 tỉ |
| ResNet-152 | 21,43% | 5,71% | 11,3 tỉ |

Số phép nhân cộng lấy từ paper, lệch một chút so với hai bài trước. Bài [Benchmark](/blog/benchmarks/#macs-và-flops) ghi ResNet-50 là 4,1 tỉ vì bản của `torchvision` đặt stride 2 ở lớp $3 \times 3$ thay vì lớp $1 \times 1$. Bài [VGG](/blog/vgg-inception/) ghi VGG-16 là 15,5 tỉ vì tính cả các lớp fully connected.

Đọc bảng theo ba cặp:

- **Mạng thường 34 lớp và ResNet-34:** cùng số tham số, cùng số phép tính, chỉ khác ở phép cộng $x$. Top-1 error giảm 3,5 điểm phần trăm.
- **ResNet-34 và ResNet-50:** đổi sang bottleneck, số phép tính gần như không đổi, top-1 error giảm thêm khoảng 2 điểm.
- **ResNet-50 tới ResNet-152:** sâu hơn thì error vẫn giảm, không còn degradation. Mức giảm nhỏ dần trong khi số phép tính tăng gấp ba.

Ở độ sâu 18 lớp thì khác: mạng thường 27,94% và ResNet-18 27,88%, gần như bằng nhau. Mạng 18 lớp chưa đủ sâu để gặp degradation. Theo paper, ResNet-18 chỉ hội tụ nhanh hơn.

Gộp 6 mạng, ResNet đạt top-5 error 3,57% trên tập test và thắng ILSVRC-2015.

## Ưu điểm

- **Train được mạng rất sâu.** Từ 34 lên 152 lớp, kết quả vẫn tiếp tục cải thiện.
- **Shortcut gần như miễn phí.** Khối giữ nguyên kích thước không thêm tham số nào, chỉ thêm một phép cộng.
- **Nhẹ hơn VGG nhiều.** ResNet-50 có 25,6 triệu tham số, VGG-16 có 138 triệu, vì ResNet bỏ các lớp fully connected lớn.
- **Dùng lại được cho bài toán khác.** Bỏ lớp cuối của ResNet đã train trên ImageNet, phần còn lại dùng làm bộ trích đặc trưng, ví dụ cho bài toán tìm vị trí của vật trong ảnh. Phần dùng lại này gọi là **backbone**.
- **Shortcut được các mạng sau giữ lại.** [ResNeXt](/blog/resnext-densenet-senet/), [MobileNetV2](/blog/mobilenet-efficientnet/) và ConvNeXt đều có phép cộng $x$.

## Hạn chế

- **Sâu mãi cũng không lợi.** Trên CIFAR-10, mạng 110 lớp có test error 6,43%, còn mạng 1202 lớp là 7,93%, dù training error của cả hai đều rất thấp. Lần này là overfitting: mạng 1202 lớp quá lớn so với 50 000 ảnh.
- **Tốn bộ nhớ khi train**, vì phải giữ activation của nhiều lớp để lan truyền ngược. Bài [Gradient accumulation và gradient checkpointing](/blog/gradient-accumulation-checkpointing/) nói về cách giảm.
- **Phụ thuộc vào BatchNorm**, nên kém ổn định khi batch rất nhỏ. Lý do ở bài [Normalization](/blog/normalization/).
- **Mở rộng vùng nhìn chậm.** Mỗi lớp conv $3 \times 3$ chỉ thêm một pixel ở mỗi phía của receptive field (tính trên feature map của lớp đó), nên muốn nhìn toàn ảnh phải qua nhiều lớp.

## Thí nghiệm về degradation

Thử trên bộ chữ số `digits` cỡ $8 \times 8$ của scikit-learn: các mạng 20 và 56 lớp, có và không có shortcut, chỉ khác nhau ở phép cộng $x$.

![Hình 8: training loss của bốn mạng theo epoch. Không có shortcut, mạng 56 lớp học kém hơn hẳn mạng 20 lớp. Có shortcut, cả hai đều về gần 0.](figures/resnet-degradation.png)

Không có shortcut, mạng 56 lớp có training loss cao hơn mạng 20 lớp, đúng với hiện tượng degradation. Thêm phép cộng $x$ thì mạng 56 lớp học được bình thường.

Đo độ lớn gradient ở lớp conv đầu tiên ngay sau khi khởi tạo thì thấy:

- **Mạng thường 56 lớp không bị vanishing gradient.** Gradient ở lớp đầu rất xa 0, nên vanishing gradient không giải thích được việc mạng này học kém. Điểm này khớp với paper.
- **Gradient của nó lại quá lớn**, gấp khoảng 350 lần mạng 20 lớp. Điểm này khác paper: mạng thường 34 lớp của họ có gradient bình thường.
- **Có shortcut thì gradient ổn định hơn:** từ 20 lên 56 lớp chỉ tăng khoảng 4 lần.

Dữ liệu và mạng ở đây rất nhỏ, và gradient chỉ đo lúc khởi tạo. Thí nghiệm loại được vanishing gradient, nhưng chưa đủ để kết luận gradient lớn là nguyên nhân.

**Bài tiếp theo:** [ResNeXt, DenseNet và SE-Net](/blog/resnext-densenet-senet/), ba hướng cải tiến từ residual block.

## Tham khảo

- K. He, X. Zhang, S. Ren, J. Sun, *Deep Residual Learning for Image Recognition*, 2015.
- CS231n, bài giảng 6 (2026), phần *Case Study: ResNet*.
- Số tham số của mô hình có sẵn: tài liệu `torchvision.models`.
- Hình 2, 4, 5: A. Zhang và cộng sự, [*Dive into Deep Learning*](https://d2l.ai), giấy phép [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Đã đổi sang PNG và cắt bớt lề.
