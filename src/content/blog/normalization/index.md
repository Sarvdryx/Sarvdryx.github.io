---
title: 'Normalization: BatchNorm, LayerNorm, InstanceNorm, GroupNorm và RMSNorm'
date: '2026-12-28'
summary: Tác dụng của normalization qua thí nghiệm trên ảnh chữ số viết tay, công thức chuẩn hóa và năm loại norm thường gặp.
lessons:
- batchnorm
tags:
- normalization
- batchnorm
- layernorm
lang: vi
---

> **Bài này trả lời:** normalization có tác dụng gì khi train mạng sâu, và các loại norm khác nhau thế nào?
>
> **Nên đọc trước:** [Khởi tạo trọng số](/blog/weight-initialization/), kỳ vọng và phương sai trong [Xác suất căn bản](/blog/probability-basics/).

## Tác dụng của normalization

Trong mạng nhiều lớp, output của lớp trước là input của lớp sau. Nếu mỗi lớp làm tín hiệu nhỏ đi thì sau nhiều lớp tín hiệu còn rất nhỏ, gradient truyền về các lớp đầu cũng rất nhỏ và các lớp này gần như không được cập nhật. Lớp normalization đưa tín hiệu về cùng một thang đo sau mỗi lớp để tránh tình trạng này.

Để thấy tác dụng của nó, ta train một mạng 10 lớp ẩn (mỗi lớp 64 neuron, hàm ReLU) trên bộ ảnh chữ số viết tay gồm 1400 ảnh train và 397 ảnh kiểm tra. Mạng thứ nhất không dùng norm, mạng thứ hai thêm BatchNorm sau mỗi lớp Linear. Khi vừa khởi tạo, đo được:

| | Độ lệch chuẩn output lớp 1 | Độ lệch chuẩn output lớp 10 | Độ lớn gradient lớp 1 |
|---|---|---|---|
| Không có norm | $0{,}16$ | $0{,}05$ | $7{,}8 \cdot 10^{-5}$ |
| Có BatchNorm | $0{,}58$ | $0{,}60$ | $2{,}9$ |

Sau 20 epoch với SGD, độ chính xác trên tập kiểm tra (trung bình 3 lần chạy) như sau. Bảng có thêm trường hợp không dùng norm nhưng khởi tạo trọng số theo [He](/blog/weight-initialization/):

| Learning rate | Không có norm | Không có norm, khởi tạo He | Có BatchNorm |
|---|---|---|---|
| $0{,}03$ | 8% | 95% | 97% |
| $0{,}1$ | 8% | 67% | 96% |
| $0{,}3$ | 9% | 47% | 98% |

![Hình 1: độ lệch chuẩn của output qua 10 lớp khi vừa khởi tạo (trái) và độ chính xác trên tập kiểm tra khi train với learning rate 0,1, mỗi cấu hình chạy 3 lần (phải).](figures/norm-effect.png)

Mạng không có norm chỉ đạt 8 đến 9%, ngang với đoán ngẫu nhiên giữa 10 chữ số. Khởi tạo He giữ được độ lớn tín hiệu lúc đầu nên mạng học được với learning rate $0{,}03$, nhưng khi tăng learning rate thì trọng số thay đổi nhanh và quá trình train mất ổn định. Mạng có BatchNorm được chuẩn hóa lại ở mỗi bước nên cho kết quả tốt với cả ba learning rate.

Như vậy normalization giúp train được mạng sâu, cho phép dùng learning rate lớn hơn và giảm sự phụ thuộc vào cách khởi tạo. Mạng nông thì ít cần hơn: cũng trên dữ liệu này, mạng 3 lớp ẩn không có norm đạt khoảng 95% với learning rate $0{,}3$.

## Công thức chuẩn hóa

Cho $x_1, \dots, x_n$ là một nhóm giá trị đi vào lớp norm (output của lớp Linear hoặc Conv phía trước). Tính trung bình và phương sai của nhóm:

$$
\mu = \frac{1}{n}\sum_{i=1}^{n} x_i, \qquad \sigma^2 = \frac{1}{n}\sum_{i=1}^{n}(x_i - \mu)^2.
$$

Giá trị sau khi chuẩn hóa, ký hiệu $\hat{x}_i$, là

$$
\hat{x}_i = \frac{x_i - \mu}{\sqrt{\sigma^2 + \epsilon}},
$$

trong đó $\epsilon$ là một số rất nhỏ (thường $10^{-5}$) để tránh chia cho $0$. Các $\hat{x}_i$ có trung bình bằng $0$ và phương sai xấp xỉ $1$.

Output của lớp norm, ký hiệu $y_i$, là

$$
y_i = \gamma\,\hat{x}_i + \beta,
$$

với $\gamma$ và $\beta$ là hai tham số được học bằng gradient, khởi tạo $\gamma = 1$ và $\beta = 0$. Nhờ hai tham số này, mạng có thể đổi thang đo khi trung bình $0$ và phương sai $1$ không phải là lựa chọn tốt nhất.

**Ví dụ.** Một neuron cho ra 8 giá trị ứng với 8 ảnh trong batch: $2, 4, 4, 4, 5, 5, 7, 9$. Ta có

$$
\mu = \frac{2 + 4 + 4 + 4 + 5 + 5 + 7 + 9}{8} = 5, \qquad \sigma^2 = \frac{9 + 1 + 1 + 1 + 0 + 0 + 4 + 16}{8} = 4, \qquad \sigma = 2.
$$

Bỏ qua $\epsilon$:

| $x_i$ | $2$ | $4$ | $4$ | $4$ | $5$ | $5$ | $7$ | $9$ |
|---|---|---|---|---|---|---|---|---|
| $x_i - \mu$ | $-3$ | $-1$ | $-1$ | $-1$ | $0$ | $0$ | $2$ | $4$ |
| $\hat{x}_i = (x_i - \mu)/\sigma$ | $-1{,}5$ | $-0{,}5$ | $-0{,}5$ | $-0{,}5$ | $0$ | $0$ | $1$ | $2$ |

Nếu nhân tất cả $x_i$ với $100$ thì $\mu$ và $\sigma$ cũng tăng $100$ lần, $\hat{x}_i$ không đổi. Nếu $\gamma = \sigma = 2$ và $\beta = \mu = 5$ thì $y_i = x_i$, tức là lớp norm trả lại đúng giá trị ban đầu.

## Các loại normalization

BatchNorm, LayerNorm, InstanceNorm và GroupNorm dùng chung công thức trên, khác nhau ở cách chọn nhóm $x_1, \dots, x_n$. Với feature map có shape $(N, C, H, W)$:

| Loại | Các chiều được gom | Số cặp $(\mu, \sigma)$ | Phụ thuộc batch |
|---|---|---|---|
| BatchNorm | $N, H, W$ | $C$ | có |
| LayerNorm | $C, H, W$ | $N$ | không |
| InstanceNorm | $H, W$ | $N \cdot C$ | không |
| GroupNorm | $H, W$ và $C/G$ kênh trong một nhóm | $N \cdot G$ | không |

![Hình 2: mỗi khối là một tensor (N, C, H×W). Phần tô màu là các giá trị dùng để tính một cặp trung bình và phương sai.](figures/norm-axes.png)

### BatchNorm

BatchNorm tính $\mu, \sigma$ cho từng kênh trên cả batch, nên output của một ảnh phụ thuộc vào các ảnh khác trong batch. Khi dự đoán ta cần tránh điều này, và có khi chỉ có một ảnh. Vì vậy trong lúc train, BatchNorm lưu lại trung bình trượt của $\mu$ qua các batch:

$$
\mu_{\text{run}} \leftarrow (1 - m)\,\mu_{\text{run}} + m\,\mu_{\text{batch}},
$$

với $\mu_{\text{batch}}$ là trung bình của batch hiện tại, $\mu_{\text{run}}$ là giá trị đang lưu (ban đầu bằng $0$) và $m$ là trọng số của batch hiện tại. PyTorch gọi $m$ là `momentum`, mặc định $m = 0{,}1$. Phương sai được lưu tương tự. Khi dự đoán, BatchNorm dùng $\mu_{\text{run}}$ và $\sigma^2_{\text{run}}$.

**Ví dụ.** Ba batch liên tiếp có trung bình $5$, $6$, $4$ và $m = 0{,}1$. Giá trị $\mu_{\text{run}}$ sau mỗi batch là

$$
0{,}9 \cdot 0 + 0{,}1 \cdot 5 = 0{,}5, \qquad 0{,}9 \cdot 0{,}5 + 0{,}1 \cdot 6 = 1{,}05, \qquad 0{,}9 \cdot 1{,}05 + 0{,}1 \cdot 4 = 1{,}345.
$$

Qua nhiều batch, $\mu_{\text{run}}$ tiến gần tới trung bình trên tập train.

BatchNorm thường dùng trong CNN theo thứ tự Conv → BatchNorm → ReLU. Lớp Conv đặt `bias=False` vì đã có $\beta$. Khi batch nhỏ (dưới khoảng 8 ảnh), $\mu$ và $\sigma$ ước lượng không chính xác nên kết quả giảm.

### LayerNorm

LayerNorm tính $\mu, \sigma$ trên từng mẫu nên không phụ thuộc batch, train và dự đoán tính giống nhau. Trong Transformer, input có shape $(N, T, D)$ với $T$ là số token và $D$ là số chiều, `nn.LayerNorm(D)` chuẩn hóa từng token trên $D$ chiều.

### InstanceNorm

InstanceNorm tính $\mu, \sigma$ trên từng kênh của từng ảnh, nhờ đó loại bỏ khác biệt về độ sáng và độ tương phản giữa các ảnh. Loại này được dùng trong style transfer và segmentation ảnh y tế (ví dụ nnU-Net), khi cường độ ảnh thay đổi theo máy chụp.

### GroupNorm

GroupNorm chia $C$ kênh thành $G$ nhóm (thường $G = 32$) rồi tính $\mu, \sigma$ trong từng nhóm của từng ảnh. Với $G = 1$ thì cách gom giống LayerNorm, với $G = C$ thì giống InstanceNorm. Do không phụ thuộc batch, GroupNorm hay được dùng cho detection và segmentation, khi ảnh lớn và mỗi batch chỉ có vài ảnh.

### RMSNorm

RMSNorm gom giá trị giống LayerNorm nhưng không trừ trung bình và không có $\beta$:

$$
\mathrm{RMSNorm}(\mathbf{x}) = \boldsymbol\gamma \odot \frac{\mathbf{x}}{\sqrt{\frac{1}{D}\sum_{i=1}^{D}x_i^2 + \epsilon}}.
$$

Cách này ít phép tính hơn mà kết quả tương đương trong thực nghiệm, nên được dùng trong nhiều mô hình ngôn ngữ lớn như LLaMA.

**Ví dụ.** Cho $\mathbf{x} = (1, 7)$, bỏ qua $\epsilon, \gamma, \beta$.

- LayerNorm: $\mu = \frac{1 + 7}{2} = 4$, $\sigma = \sqrt{\frac{(1 - 4)^2 + (7 - 4)^2}{2}} = 3$, kết quả $\left(\frac{1 - 4}{3},\ \frac{7 - 4}{3}\right) = (-1,\ 1)$.
- RMSNorm: $\sqrt{\frac{1^2 + 7^2}{2}} = 5$, kết quả $\left(\frac15,\ \frac75\right) = (0{,}2;\ 1{,}4)$.

### Lựa chọn loại norm

| Trường hợp | Loại thường dùng |
|---|---|
| CNN, batch từ 16 trở lên | BatchNorm |
| CNN, batch nhỏ | GroupNorm |
| Ảnh có cường độ khác nhau nhiều, style transfer | InstanceNorm |
| Transformer | LayerNorm |
| Mô hình ngôn ngữ lớn | RMSNorm |

## Dễ nhầm

- Khi đánh giá phải gọi `model.eval()`, nếu không BatchNorm vẫn dùng thống kê của batch và kết quả thay đổi theo batch.
- `running_mean` và `running_var` là buffer, không phải tham số. Khi fine-tune mà chỉ đóng băng tham số thì hai giá trị này vẫn được cập nhật, muốn giữ nguyên thì gọi thêm `.eval()` cho các lớp BatchNorm.
- `nn.LayerNorm(D)` với input $(N, T, D)$ chỉ gom chiều cuối, khác với trường hợp ảnh ở Hình 2.
- `nn.InstanceNorm2d` mặc định `affine=False`, tức là không có $\gamma$ và $\beta$.

## Bài tiếp theo

[Gradient accumulation và gradient checkpointing](/blog/gradient-accumulation-checkpointing/): cách train với batch lớn khi bộ nhớ GPU không đủ.

## Tham khảo

- S. Ioffe, C. Szegedy, *Batch Normalization*, 2015.
- J. L. Ba, J. R. Kiros, G. Hinton, *Layer Normalization*, 2016.
- D. Ulyanov và cộng sự, *Instance Normalization*, 2016.
- Y. Wu, K. He, *Group Normalization*, 2018.
- B. Zhang, R. Sennrich, *Root Mean Square Layer Normalization*, 2019.
- Dữ liệu: *Optical Recognition of Handwritten Digits*, qua `sklearn.datasets.load_digits`.
