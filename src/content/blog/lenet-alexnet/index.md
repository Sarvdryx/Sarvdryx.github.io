---
title: LeNet-5 và AlexNet
date: '2026-12-29'
summary: 'Hai mạng mở đầu cho CNN: LeNet-5 đặt ra khuôn conv, pooling, fully connected trên chữ số viết tay, AlexNet đưa khuôn đó lên ImageNet nhờ ReLU, dropout và GPU.'
lessons:
- lenet
tags:
- CNN
- LeNet
- AlexNet
- ImageNet
- pytorch
lang: vi
---

> **Bài này trả lời:** CNN ra đời để giải quyết vấn đề gì, và vì sao phải mất 14 năm nó mới thắng trên ảnh thật?
>
> **Nên đọc trước:** Convolution, parameter sharing, pooling và receptive field, Hàm kích hoạt.

## Bài toán và loss chung của các mạng

Các mạng từ bài này tới EfficientNet đều được thiết kế cho **image classification**: nhận một ảnh, trả về một nhãn trong $K$ lớp. Lớp cuối cho ra $K$ điểm số (logit), softmax đổi chúng thành xác suất $p_1, \dots, p_K$, và loss là **categorical cross-entropy**:

$$
L = -\sum_{k=1}^{K} y_k \log p_k = -\log p_{\text{lớp đúng}}.
$$

$y_k$ bằng 1 ở lớp đúng và bằng 0 ở các lớp còn lại, nên tổng chỉ còn một số hạng. Ví dụ ảnh là số 5: mạng cho $p_5 = 0{,}9$ thì $L = -\log 0{,}9 \approx 0{,}11$, còn cho $p_5 = 0{,}1$ thì $L \approx 2{,}30$. Đoán đúng mà càng chắc thì loss càng nhỏ. Phần này đã nói kỹ ở bài Loss function.

Có một ngoại lệ là LeNet-5 bản gốc, ra đời trước khi cách làm này phổ biến. Nó dùng một loss dựa trên khoảng cách, nói ở phần kiến trúc bên dưới.

## LeNet-5

LeNet-5 do Yann LeCun và cộng sự công bố năm 1998, dùng để đọc chữ số viết tay trên séc ngân hàng.

### Bối cảnh ra đời

Trước LeNet, hệ thống nhận dạng chữ thường gồm hai phần tách rời: một bộ trích đặc trưng do người thiết kế và một bộ phân loại học từ dữ liệu. Chất lượng phụ thuộc vào phần đầu, và mỗi bài toán mới lại phải thiết kế lại.

Đưa thẳng ảnh vào mạng fully connected thì bỏ được bước thiết kế đặc trưng, nhưng có hai vấn đề:

- **Quá nhiều tham số.** Ảnh $32 \times 32$ nối với 100 neuron đã cần hơn 100 nghìn trọng số.
- **Không biết gì về ảnh.** Mỗi pixel là một đầu vào riêng. Chữ số dịch đi vài pixel thì mạng thấy một đầu vào hoàn toàn khác.

LeNet-5 học luôn cả phần trích đặc trưng, với cấu trúc phù hợp với ảnh nên cần ít tham số.

### Dataset và benchmark

- **Tập dữ liệu:** MNIST, gồm 60 000 ảnh train và 10 000 ảnh test, 10 chữ số. Ảnh $28 \times 28$ được đệm thành $32 \times 32$ để nét chữ ở sát mép vẫn nằm giữa vùng nhìn của các nhân lọc.
- **Độ đo:** test error, tức là tỉ lệ ảnh test bị phân loại sai.

| Cách train | Test error |
|---|---|
| MNIST gốc | 0,95% |
| Thêm ảnh bị biến dạng ngẫu nhiên (dịch, co giãn, nghiêng) | 0,8% |

Dòng thứ hai cho thấy data augmentation đã có ích từ năm 1998.

### Ý tưởng chính

LeNet-5 kết hợp ba ý, cả ba đều đã giải thích ở bài Convolution:

1. **Kết nối cục bộ:** mỗi neuron chỉ nhìn một vùng $5 \times 5$.
2. **Chia sẻ tham số:** cùng một nhân lọc trượt trên toàn ảnh, nên một nét chữ được nhận ra dù nằm ở đâu.
3. **Giảm kích thước:** sau mỗi lớp tích chập, feature map được thu nhỏ một nửa. Vị trí chính xác của nét chữ bớt quan trọng, còn vị trí tương đối giữa các nét vẫn được giữ.

Càng vào sâu, kích thước không gian càng nhỏ và số kênh càng nhiều. Khuôn này được dùng lại trong hầu hết CNN về sau.

### Kiến trúc mạng

![Hình 1: kiến trúc LeNet-5. Ký hiệu 6@28x28 nghĩa là 6 feature map cỡ 28x28. Hình vẽ ảnh vào 28x28 và đệm thêm 2 pixel mỗi bên, tương đương với ảnh 32x32 không đệm trong bài. Nguồn: Dive into Deep Learning (d2l.ai), CC BY-SA 4.0.](figures/lenet-d2l.png)

**Cách đọc tên lớp.** Chữ cái cho biết loại lớp, con số là thứ tự của lớp trong mạng:

- **C** là *convolution*, lớp tích chập. C1 là lớp thứ nhất và là lớp tích chập.
- **S** là *subsampling*, lớp giảm kích thước. Ngày nay gọi là pooling. S2 là lớp thứ hai.
- **F** là *fully connected*. F6 là lớp thứ sáu.

**Ảnh thay đổi thế nào qua từng lớp.** Kích thước sau lớp tích chập tính bằng $\frac{W - F + 2P}{S} + 1$, công thức ở bài Convolution. Ở đây padding $P = 0$ và stride $S = 1$:

| Bước | Làm gì | Cách tính kích thước | Kết quả |
|---|---|---|---|
| Input | ảnh xám | | $32 \times 32 \times 1$ |
| C1 | trượt 6 nhân lọc $5 \times 5$, mỗi nhân lọc cho một feature map | $32 - 5 + 1 = 28$ | $28 \times 28 \times 6$ |
| S2 | gộp mỗi ô $2 \times 2$ thành một số | $28 / 2 = 14$ | $14 \times 14 \times 6$ |
| C3 | trượt 16 nhân lọc $5 \times 5$ | $14 - 5 + 1 = 10$ | $10 \times 10 \times 16$ |
| S4 | gộp mỗi ô $2 \times 2$ | $10 / 2 = 5$ | $5 \times 5 \times 16$ |
| C5 | 120 nhân lọc $5 \times 5$, vừa khít đầu vào | $5 - 5 + 1 = 1$ | 120 số |
| F6 | fully connected | | 84 số |
| Output | một điểm số cho mỗi chữ số | | 10 số |

Lớp C đổi số kênh, lớp S giảm một nửa chiều cao và chiều rộng nhưng giữ nguyên số kênh. C5 mang tên lớp tích chập, nhưng nhân lọc phủ hết đầu vào nên nó giống hệt một lớp fully connected. Vì vậy hình 1 ghi nó là F5.

![Hình 2: feature map thật của một chữ số 5 trong MNIST khi đi qua LeNet đã train. Mỗi ô vuông là một kênh, màu trắng là giá trị gần 1, màu đen là gần -1.](figures/lenet-feature-maps.png)

Nhìn hình 2 từ trái sang phải:

- **C1:** vẫn thấy rõ số 5. Mỗi nhân lọc làm nổi một kiểu cạnh khác nhau, ví dụ cạnh trên hoặc cạnh dưới của nét.
- **S2:** cùng nội dung với C1 nhưng mờ hơn, vì mỗi ô là trung bình của 4 ô.
- **C3:** không còn thấy trọn số 5, mỗi kênh phản ứng với vài đoạn nét ở những vị trí nhất định.
- **S4:** mỗi kênh còn 25 số. Mắt người không đọc được nữa, nhưng $5 \times 5 \times 16 = 400$ số này đủ để các lớp sau kết luận đây là số 5.

**Khác với CNN ngày nay ở bốn điểm:**

- **C3 nối thưa.** Mỗi nhân lọc chỉ nhận một số kênh của S2, nên có 1 516 tham số thay vì 2 416. Cách này giảm tính toán và buộc các nhân lọc học những đặc trưng khác nhau.
- **S2, S4 có tham số.** Mỗi ô lấy tổng 4 giá trị, nhân một hệ số, cộng một bias rồi qua hàm sigmoid. Ngày nay ta thường dùng max pooling, không có tham số.
- **Hàm kích hoạt là tanh**, chưa phải ReLU.
- **Lớp cuối là RBF.** Mỗi chữ số có một mẫu cố định gồm 84 số. Đầu ra là khoảng cách từ F6 tới từng mẫu, khoảng cách nhỏ nhất thì chọn chữ số đó. Loss kéo F6 lại gần mẫu của lớp đúng và đẩy xa các mẫu khác. Ngày nay ta dùng lớp Linear và cross-entropy.

Tổng cộng mạng có khoảng 60 000 tham số học được, trong đó riêng C5 chiếm 48 120.

### Ưu điểm

- Học thẳng từ pixel, không cần thiết kế đặc trưng bằng tay.
- Rất nhỏ: khoảng 60 000 tham số, chạy được trên máy tính những năm 1990.
- Chịu được dịch chuyển và biến dạng nhẹ.
- Đã được dùng thật để đọc séc ngân hàng.

### Hạn chế

- Chỉ hợp với ảnh nhỏ, một kênh và nền sạch.
- `tanh` và `sigmoid` bão hòa ở hai đầu nên gradient dễ biến mất khi thêm lớp.
- Dữ liệu và phần cứng lúc đó chưa đủ để thử mạng lớn hơn. Trong hơn mười năm sau, nhiều nhóm vẫn chọn đặc trưng thiết kế bằng tay cộng với SVM.

### Code

Bản dưới đây viết theo cách hiện đại: C3 nối đủ kênh, pooling không tham số, lớp cuối là Linear.

**Thư viện.** `torch` là thư viện deep learning, `torch.nn` chứa các lớp mạng. Ảnh trong PyTorch có dạng `(N, C, H, W)`: số ảnh, số kênh, chiều cao, chiều rộng.

```python
import torch
from torch import nn

lenet = nn.Sequential(
    nn.Conv2d(1, 6, kernel_size=5), nn.Tanh(), nn.AvgPool2d(2),     # C1, S2
    nn.Conv2d(6, 16, kernel_size=5), nn.Tanh(), nn.AvgPool2d(2),    # C3, S4
    nn.Flatten(),
    nn.Linear(16 * 5 * 5, 120), nn.Tanh(),                          # C5
    nn.Linear(120, 84), nn.Tanh(),                                  # F6
    nn.Linear(84, 10),                                              # Output
)
```

- `nn.Sequential(...)`: chạy các lớp lần lượt từ trên xuống.
- `nn.Conv2d(1, 6, kernel_size=5)`: 1 kênh vào, 6 kênh ra, nhân lọc $5 \times 5$. Mặc định stride 1 và không padding.
- `nn.AvgPool2d(2)`: lấy trung bình từng ô $2 \times 2$, stride mặc định bằng 2.
- `nn.Flatten()`: duỗi mỗi ảnh thành một vector, giữ nguyên chiều `N`.

**Kiểm tra kích thước và số tham số.**

```python
x = torch.zeros(1, 1, 32, 32)
for layer in lenet:
    x = layer(x)
    if not isinstance(layer, nn.Tanh):
        print(f"{layer.__class__.__name__:10s}", tuple(x.shape))
print("tham số:", sum(p.numel() for p in lenet.parameters()))
```

Kết quả:

```text
Conv2d     (1, 6, 28, 28)
AvgPool2d  (1, 6, 14, 14)
Conv2d     (1, 16, 10, 10)
AvgPool2d  (1, 16, 5, 5)
Flatten    (1, 400)
Linear     (1, 120)
Linear     (1, 84)
Linear     (1, 10)
tham số: 61706
```

- `for layer in lenet`: duyệt từng lớp trong `Sequential`.
- `p.numel()`: số phần tử của một tensor tham số.

Kết quả lớn hơn con số 60 000 của bản gốc một chút vì C3 nối đủ kênh và lớp cuối có tham số.

**Train thử.** Để chạy nhanh trên CPU, ví dụ này dùng bộ `digits` có sẵn trong scikit-learn: 1 797 ảnh chữ số $8 \times 8$, được phóng lên $32 \times 32$. Đây không phải MNIST nên đừng so với bảng ở trên.

```python
from sklearn.datasets import load_digits

data = load_digits()
X = torch.tensor(data.images / 16, dtype=torch.float32)[:, None]    # thêm chiều kênh
X = nn.functional.interpolate(X, size=32, mode="bilinear")
y = torch.tensor(data.target)
X_train, y_train, X_test, y_test = X[:1400], y[:1400], X[1400:], y[1400:]
print(X_train.shape, X_test.shape)
```

Kết quả:

```text
torch.Size([1400, 1, 32, 32]) torch.Size([397, 1, 32, 32])
```

- `[:, None]`: thêm một chiều có kích thước 1, từ `(N, 8, 8)` thành `(N, 1, 8, 8)`.
- `interpolate(X, size=32, mode="bilinear")`: phóng ảnh bằng nội suy song tuyến tính.

```python
def train(model, epochs, lr=1e-3):
    opt = torch.optim.Adam(model.parameters(), lr=lr)
    for _ in range(epochs):
        for idx in torch.randperm(len(X_train)).split(64):
            loss = nn.functional.cross_entropy(model(X_train[idx]), y_train[idx])
            opt.zero_grad()
            loss.backward()
            opt.step()

def accuracy(model):
    model.eval()
    with torch.no_grad():
        return (model(X_test).argmax(1) == y_test).float().mean().item()

torch.manual_seed(0)
for layer in lenet:
    if hasattr(layer, "reset_parameters"):
        layer.reset_parameters()                                    # khởi tạo lại theo seed
train(lenet, epochs=15)
print(f"test accuracy: {accuracy(lenet):.1%}")
```

Kết quả:

```text
test accuracy: 91.7%
```

- `torch.randperm(n).split(64)`: xáo thứ tự $n$ mẫu rồi cắt thành từng batch 64.
- `argmax(1)`: chỉ số của điểm cao nhất theo chiều lớp, tức là chữ số dự đoán.
- `torch.no_grad()`: không lưu gì cho backward, vì lúc này chỉ dự đoán.

## AlexNet

AlexNet do Alex Krizhevsky, Ilya Sutskever và Geoffrey Hinton giới thiệu năm 2012. Mạng này thắng cuộc thi ImageNet năm đó với khoảng cách lớn và mở đầu giai đoạn deep learning trong thị giác máy tính.

### Bối cảnh ra đời

Tới năm 2012, các hệ thống tốt nhất trên ImageNet vẫn dùng đặc trưng thiết kế bằng tay như SIFT, sau đó phân loại. Độ chính xác tăng chậm qua từng năm.

CNN đã có từ thời LeNet, nhưng đưa lên ảnh thật thì gặp ba trở ngại:

- **Train quá chậm**, vì `tanh` bão hòa và ảnh lớn hơn nhiều.
- **Overfitting**, vì mạng cần hàng chục triệu tham số.
- **Không đủ phần cứng** để train mạng cỡ đó trong thời gian chấp nhận được.

### Dataset và benchmark

**ImageNet (ILSVRC)** là tập ảnh chuẩn cho gần như mọi mạng trong chuỗi bài này: khoảng 1,2 triệu ảnh train, 50 000 ảnh validation, 150 000 ảnh test, chia thành 1000 lớp.

Hai độ đo thường dùng, có ví dụ tính tay ở bài Benchmark:

- **Top-1 error:** tỉ lệ ảnh mà lớp có điểm cao nhất không đúng.
- **Top-5 error:** tỉ lệ ảnh mà đáp án đúng không nằm trong 5 lớp có điểm cao nhất. Độ đo này hợp lý vì một ảnh ImageNet có thể chứa nhiều vật nhưng chỉ có một nhãn.

| ILSVRC-2012, top-5 error | Validation | Test |
|---|---|---|
| Đội hạng nhì (SIFT và Fisher vector) | | 26,2% |
| 1 mạng AlexNet | 18,2% | |
| 5 mạng lấy trung bình | 16,4% | 16,4% |
| 7 mạng, có thêm dữ liệu pretrain | 15,4% | 15,3% |

Con số 15,3% hay được nhắc là của 7 mạng gộp lại, không phải của một mạng. Khi so sánh các mạng, cần xem kết quả là của một mạng hay nhiều mạng, và mỗi ảnh được cắt mấy lần để dự đoán.

### Ý tưởng chính

AlexNet giữ khuôn của LeNet và thêm bốn thứ giúp train được mạng lớn:

1. **ReLU thay cho tanh**, để train nhanh hơn. Đây là thay đổi quan trọng nhất, giải thích ngay bên dưới.
2. **Dropout** với xác suất 0,5 ở hai lớp fully connected đầu, để giảm overfitting.
3. **Data augmentation:** cắt ngẫu nhiên vùng $224 \times 224$ từ ảnh $256 \times 256$, lật ngang và thay đổi màu.
4. **Train trên GPU.** Mạng được chia đôi trên hai GPU GTX 580, mỗi GPU có 3 GB bộ nhớ, train từ năm tới sáu ngày.

### ReLU thay cho tanh

Khi lan truyền ngược, gradient đi qua mỗi lớp đều bị **nhân với đạo hàm của hàm kích hoạt**. Trọng số được cập nhật nhanh hay chậm phụ thuộc vào gradient đó, nên đạo hàm nhỏ thì học chậm.

![Hình 3: tanh và ReLU. Bên phải là đạo hàm, vùng tô màu là nơi tanh bão hòa.](figures/tanh-relu.png)

- **tanh** chỉ có đạo hàm lớn khi $z$ gần 0. Khi $|z| > 2$, đường cong gần như nằm ngang và đạo hàm gần bằng 0. Neuron lúc đó gọi là bị **bão hòa**: dù dự đoán sai nhiều, trọng số của nó hầu như không đổi.
- **ReLU** có đạo hàm đúng bằng 1 với mọi $z > 0$, lớn bao nhiêu cũng vậy. Gradient đi qua mà không bị thu nhỏ.

Ví dụ một neuron ở mỗi lớp có $z = 2$, và gradient đi ngược qua 5 lớp. Chỉ tính phần do hàm kích hoạt:

| Hàm | Đạo hàm tại $z = 2$ | Sau 5 lớp |
|---|---|---|
| sigmoid | 0,105 | $0{,}105^5 \approx 0{,}000013$ |
| tanh | 0,071 | $0{,}071^5 \approx 0{,}0000018$ |
| ReLU | 1 | $1^5 = 1$ |

Với tanh, lớp đầu tiên nhận gradient nhỏ hơn khoảng 570 000 lần nên gần như đứng yên. Hiện tượng này gọi là **vanishing gradient**, bài Hàm kích hoạt có thí nghiệm đo nó.

ReLU còn rẻ hơn khi tính: chỉ so sánh $z$ với 0, trong khi tanh cần hàm mũ.

Trong thử nghiệm của paper trên CIFAR-10, mạng 4 lớp dùng ReLU đạt 25% training error **nhanh hơn 6 lần** so với dùng tanh. Với một mạng phải train gần một tuần, đây là khác biệt giữa làm được và không làm được.

ReLU cũng có điểm yếu: $z < 0$ thì đạo hàm bằng 0, nên neuron nào luôn nhận $z$ âm sẽ ngừng học.

### Kiến trúc mạng

Mạng có 8 lớp học được, gồm 5 lớp tích chập và 3 lớp fully connected.

![Hình 4: kiến trúc AlexNet. Cạnh của khối ứng với kích thước không gian, bề dày ứng với số kênh, chữ trên mũi tên là phép tính tạo ra khối kế tiếp. Tỉ lệ chỉ để minh họa.](figures/alexnet-architecture.png)

| Lớp | Phép tính | Kích thước ra |
|---|---|---|
| Input | | $227 \times 227 \times 3$ |
| conv1 | $11 \times 11$, 96 nhân lọc, stride 4 | $55 \times 55 \times 96$ |
| pool | max $3 \times 3$, stride 2 | $27 \times 27 \times 96$ |
| conv2 | $5 \times 5$, 256 nhân lọc, padding 2 | $27 \times 27 \times 256$ |
| pool | max $3 \times 3$, stride 2 | $13 \times 13 \times 256$ |
| conv3 | $3 \times 3$, 384 nhân lọc, padding 1 | $13 \times 13 \times 384$ |
| conv4 | $3 \times 3$, 384 nhân lọc, padding 1 | $13 \times 13 \times 384$ |
| conv5 | $3 \times 3$, 256 nhân lọc, padding 1 | $13 \times 13 \times 256$ |
| pool | max $3 \times 3$, stride 2 | $6 \times 6 \times 256$ |
| fc6, fc7 | fully connected, dropout | 4096, 4096 |
| fc8 | fully connected | 1000 |

Các điểm đáng chú ý:

- **Kích thước đầu vào.** Paper ghi $224 \times 224$, nhưng với nhân lọc 11, stride 4 và không padding thì $(224 - 11)/4 + 1$ không ra số nguyên. Dùng 227 thì ra đúng 55, nên nhiều tài liệu ghi 227.
- **conv1 giảm kích thước rất mạnh** bằng nhân lọc lớn và stride 4, để các lớp sau đỡ tốn tính toán.
- **conv2, conv4, conv5 chia làm hai nhóm.** Mỗi nhóm nằm trên một GPU và chỉ nhìn các kênh trên GPU đó. Cách chia này gọi là **grouped convolution**. Ở đây nó chỉ để mạng vừa bộ nhớ, bài ResNeXt sẽ giải thích kỹ vì mạng đó dùng nó làm ý tưởng chính.
- **Overlapping pooling:** cửa sổ 3, stride 2 nên các vùng chồng lên nhau. Paper ghi nhận top-1 error giảm 0,4 điểm phần trăm.
- **Local response normalization (LRN)** chuẩn hóa giữa các kênh cạnh nhau. Các mạng sau bỏ lớp này.

![Hình 5: số tham số của từng lớp trong AlexNet. Ba lớp fully connected chiếm khoảng 96%.](figures/alexnet-params.png)

Tổng cộng khoảng 61 triệu tham số, trong đó ba lớp fully connected chiếm 96%. Riêng fc6 nối $6 \times 6 \times 256 = 9216$ giá trị với 4096 neuron, cần gần 38 triệu tham số.

### Ưu điểm

- Chứng minh rằng CNN học từ dữ liệu lớn vượt xa đặc trưng thiết kế bằng tay.
- ReLU, dropout, augmentation và train trên GPU trở thành cách làm chuẩn.
- Đặc trưng học được dùng lại tốt cho bài toán khác, mở đầu cho việc dùng mạng pretrained.

### Hạn chế

- **Quá nhiều tham số** ở phần fully connected, dễ overfitting và tốn bộ nhớ.
- **Thiết kế không có quy luật:** nhân lọc 11, 5 rồi 3 được chọn bằng thử nghiệm, khó biết nên sửa ở đâu để mạng tốt hơn.
- **Chưa sâu.** Paper cho thấy bỏ một lớp tích chập ở giữa làm top-1 kém đi khoảng 2 điểm phần trăm, tức là độ sâu có ích. Bài sau, VGG, đi theo hướng này.

### Code

```python
alexnet = nn.Sequential(
    nn.Conv2d(3, 96, 11, stride=4), nn.ReLU(), nn.LocalResponseNorm(5), nn.MaxPool2d(3, 2),
    nn.Conv2d(96, 256, 5, padding=2, groups=2), nn.ReLU(), nn.LocalResponseNorm(5), nn.MaxPool2d(3, 2),
    nn.Conv2d(256, 384, 3, padding=1), nn.ReLU(),
    nn.Conv2d(384, 384, 3, padding=1, groups=2), nn.ReLU(),
    nn.Conv2d(384, 256, 3, padding=1, groups=2), nn.ReLU(), nn.MaxPool2d(3, 2),
    nn.Flatten(),
    nn.Dropout(0.5), nn.Linear(256 * 6 * 6, 4096), nn.ReLU(),
    nn.Dropout(0.5), nn.Linear(4096, 4096), nn.ReLU(),
    nn.Linear(4096, 1000),
)
```

- `nn.Conv2d(3, 96, 11, stride=4)`: tham số thứ ba là kích thước nhân lọc.
- `groups=2`: chia kênh vào và kênh ra làm hai nhóm, mỗi nhóm tích chập riêng.
- `nn.MaxPool2d(3, 2)`: cửa sổ 3, stride 2.
- `nn.LocalResponseNorm(5)`: chuẩn hóa trên 5 kênh cạnh nhau.

```python
def count(module):
    return sum(p.numel() for p in module.parameters())

fc = sum(count(m) for m in alexnet if isinstance(m, nn.Linear))
print("output:", tuple(alexnet(torch.zeros(1, 3, 227, 227)).shape))
print(f"tổng: {count(alexnet) / 1e6:.2f} triệu, fully connected: {fc / count(alexnet):.1%}")
```

Kết quả:

```text
output: (1, 1000)
tổng: 60.97 triệu, fully connected: 96.2%
```

**ReLU so với tanh.** Thử lại ý tưởng số 1 trên LeNet: giữ nguyên mọi thứ, chỉ đổi hàm kích hoạt, rồi đo test accuracy sau vài epoch.

```python
def make_lenet(act):
    return nn.Sequential(
        nn.Conv2d(1, 6, 5), act(), nn.MaxPool2d(2), nn.Conv2d(6, 16, 5), act(), nn.MaxPool2d(2),
        nn.Flatten(), nn.Linear(400, 120), act(), nn.Linear(120, 84), act(), nn.Linear(84, 10))

for act in (nn.Sigmoid, nn.Tanh, nn.ReLU):
    torch.manual_seed(0)
    model = make_lenet(act)
    scores = []
    for _ in range(3):
        train(model, epochs=2)
        scores.append(f"{accuracy(model):.1%}")
        model.train()
    print(f"{act.__name__:8s} sau 2, 4, 6 epoch:", scores)
```

Kết quả:

```text
Sigmoid  sau 2, 4, 6 epoch: ['9.8%', '9.8%', '24.9%']
Tanh     sau 2, 4, 6 epoch: ['78.3%', '85.6%', '88.7%']
ReLU     sau 2, 4, 6 epoch: ['72.3%', '80.4%', '82.4%']
```

`act` là một lớp (class), nên `act()` tạo ra một hàm kích hoạt mới ở mỗi vị trí.

Sigmoid học chậm hẳn, vì đạo hàm của nó không bao giờ vượt quá 0,25 nên gradient bị thu nhỏ ở mọi lớp. ReLU ở đây **không** hơn tanh. Mạng chỉ có 5 lớp, ảnh rất đơn giản và trọng số khởi tạo nhỏ, nên $z$ nằm gần 0, đúng vùng mà tanh vẫn có đạo hàm lớn. Lợi thế của ReLU xuất hiện khi nhiều neuron rơi vào vùng bão hòa. Con số 6 lần ở trên là kết quả của paper trên CIFAR-10, không phải của ví dụ nhỏ này.

**Dùng bản có sẵn.** Trong thực tế, ta gọi mô hình pretrained từ `torchvision`:

```python
from torchvision import models

model = models.alexnet(weights=None)        # weights="DEFAULT" để tải trọng số ImageNet
print(f"{count(model) / 1e6:.2f} triệu tham số")
```

Kết quả:

```text
61.10 triệu tham số
```

Bản trong `torchvision` theo một phiên bản sau của tác giả: số kênh khác, không chia nhóm và không có LRN, nên số tham số lệch một chút.

## So sánh hai mạng

| | LeNet-5 | AlexNet |
|---|---|---|
| Năm | 1998 | 2012 |
| Dữ liệu | MNIST, 60 000 ảnh xám | ImageNet, 1,2 triệu ảnh màu |
| Đầu vào | $32 \times 32 \times 1$ | $227 \times 227 \times 3$ |
| Số lớp | 7, tính cả S2, S4 và output | 8, chỉ tính lớp có trọng số |
| Tham số | khoảng 60 nghìn | khoảng 61 triệu |
| Hàm kích hoạt | tanh | ReLU |
| Pooling | trung bình có tham số | max, chồng nhau |
| Chống overfitting | augmentation | augmentation, dropout, weight decay |

Hai mạng có cùng khuôn: các lớp tích chập và pooling ở đầu, fully connected ở cuối. Khác biệt lớn nhất là dữ liệu và khả năng tính toán, cộng với vài thay đổi để mạng lớn train được.

**Bài tiếp theo:** VGG và Inception, hai cách làm mạng sâu hơn AlexNet mà không để số phép tính tăng quá nhanh.

## Tham khảo

- Y. LeCun và cộng sự, *Gradient-Based Learning Applied to Document Recognition*, 1998.
- A. Krizhevsky, I. Sutskever, G. Hinton, *ImageNet Classification with Deep Convolutional Neural Networks*, 2012.
- Hình 1: A. Zhang và cộng sự, [*Dive into Deep Learning*](https://d2l.ai), giấy phép [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Đã cắt bớt lề.
- Code vẽ các hình còn lại: `figures/lenet_figures.py`.
