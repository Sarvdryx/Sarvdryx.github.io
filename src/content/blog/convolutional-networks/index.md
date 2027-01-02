---
title: Convolution, parameter sharing, pooling và receptive field
date: '2026-12-29'
summary: 'Một lớp tích chập hoạt động ra sao: kết nối cục bộ, chia sẻ tham số, cách tính kích thước đầu ra, receptive field, pooling và cách ghép chúng thành một ConvNet.'
lessons:
- conv-layer
tags:
- CNN
- convolution
- pooling
- receptive field
lang: vi
---

*Learned: 12/2026 · Sources: CS231n notes [Convolutional Neural Networks](https://cs231n.github.io/convolutional-networks/)*

← Notes index

<details><summary><b>Vocabulary</b> (n = noun / danh từ, v = verb / động từ, adj = tính từ)</summary>

| Word | Type | Nghĩa tiếng Việt |
|---|---|---|
| activation / feature map | n | bản đồ đặc trưng (output của một nhân lọc) |
| bias | n | độ lệch, số cộng thêm sau phép dot product |
| depth | n | chiều sâu (số kênh của một khối) |
| depth column | n | cột các neuron cùng nhìn vào một vùng của ảnh |
| depth slice | n | một tầng độ sâu (ma trận 2D ứng với một nhân lọc) |
| dilated convolution | n | tích chập giãn |
| downsampling | n | giảm kích thước không gian |
| filter / kernel | n | nhân lọc, bộ lọc |
| fully connected | adj | kết nối đầy đủ |
| hyperparameter | n | siêu tham số (mình tự chọn, mạng không học) |
| local connectivity | n | kết nối cục bộ |
| locally-connected layer | n | lớp kết nối cục bộ, không dùng chung trọng số |
| overlap | n / v | chồng chéo lên nhau |
| parameter sharing | n | chia sẻ tham số |
| pooling | n | gộp (lấy max, trung bình... trên một vùng) |
| receptive field | n | vùng tiếp nhận |
| spatial | adj | thuộc về không gian (width và height) |
| stride | n | bước trượt |
| zero-padding | n | đệm số 0 quanh ảnh |

</details>

> Bài ghi của mình, Claude chuẩn hóa lại: sửa vài chỗ sai và thêm ví dụ, giải thích ngắn vào các mục 1–6. Phần Vocabulary, Pitfalls và Questions là **Added by Claude**.

**Nội dung**

- [1. Các layer cơ bản trong ConvNet](#1-các-layer-cơ-bản-trong-convnet)
- [2. CONV layer](#2-conv-layer)
- [3. Pooling layer](#3-pooling-layer)
- [4. Normalization layer](#4-normalization-layer)
- [5. Fully connected layer](#5-fully-connected-layer)
- [6. Kiến trúc ConvNet](#6-kiến-trúc-convnet)
- [Pitfalls](#pitfalls)
- [Questions](#questions)

---

## 1. Các layer cơ bản trong ConvNet

- **CONV**: là lớp tích chập, ta trượt 1 nhân lọc có kích thước vuông $k \times k$ với chiều sâu $c$ qua tấm ảnh, nó sẽ tuân theo công thức dưới đây. Nếu đệm số 0 vừa đủ và stride là 1 thì một phép chập sẽ cho ra kích thước ảnh nguyên vẹn nhưng số kênh chỉ còn 1, ví dụ 32x32x3 chập xong sẽ ra 32x32x1. Cần trượt nhiều bộ lọc qua ảnh để trích xuất được các đặc trưng khác nhau của ảnh.

$$
\text{Output}(x, y) = \sum_{c \in \{R, G, B\}} (W_c * I_c)(x, y) + b
$$

Trong đó $I_c$ là kênh $c$ của ảnh, $W_c$ là lớp của nhân lọc ứng với kênh đó, $b$ là bias. Chập từng kênh rồi cộng hết lại, vì vậy 3 kênh mới gộp thành 1.

- **RELU**: áp một hàm kích hoạt theo từng phần tử lên đầu ra của lớp trước, vd như $\max(0, x)$.
- **POOL**: downsampling tấm ảnh xuống mức thấp hơn theo miền không gian.
- **FC** (fully connected layer): nhận vào input là các đặc trưng đã học và cho ra output, với bài toán phân loại ảnh thì đầu ra gồm $n$ logits ($n$ là số lớp cần phân loại).

> **Important note:** chỗ relu và pool sẽ được ghi cố định 1 hàm (vd như relu và max) nên không có gì để học, còn lớp tích chập và fc sẽ được huấn luyện bằng gradient descent để cập nhật trọng số.

**Hai từ dùng suốt bài:**

- **Kênh** (channel): một lớp 2D trong khối dữ liệu. Ảnh màu có 3 kênh R, G, B. Số kênh cũng gọi là depth.
- **Feature map** (bản đồ đặc trưng): kênh đầu ra do một nhân lọc tạo ra. Giá trị lớn ở đâu nghĩa là đặc trưng mà nhân lọc tìm xuất hiện ở đó.

Cả ảnh vào, feature map và trọng số đều là [tensor](/blog/mlp-forward-pass/#thuật-ngữ), tức mảng số nhiều chiều. Kích thước một khối trong bài viết theo thứ tự **cao × rộng × kênh**, ví dụ $32 \times 32 \times 3$.

---

## 2. CONV layer

### 2.1. Định nghĩa

CONV layer gồm một tập các nhân lọc có thể học được. Mỗi nhân lọc nhỏ theo miền không gian (width và height) nhưng trải dài theo cả chiều sâu của ảnh. Việc trượt nhân lọc qua hết cả chiều cao lẫn chiều ngang của ảnh và thực hiện phép dot product trên toàn bộ chiều sâu + bias (phép tích chập) sẽ cho chúng ta 1 bản đồ đặc trưng có chiều sâu chỉ còn 1.

Một cách trực quan thì mạng sẽ học trọng số cho bộ kernel này sao cho mỗi khi gặp một loại đặc trưng nhất định (ví dụ như cạnh ngang, cạnh dọc hoặc cao cấp hơn là hình dạng tổ ong), nó sẽ kích hoạt và trích xuất ra được cái đặc trưng đó của ảnh. Xếp chồng các bản đồ đặc trưng lại để ra chiều sâu và chúng ta sẽ có output cho lớp tiếp theo xử lý.

**Hiểu nôm na theo não:** mỗi ô trong output có thể xem như một neuron, nó chỉ nhìn ở một vùng nhỏ hiện tại để tìm ra đặc trưng. Các neuron cùng một nhân lọc thì cùng tìm một loại đặc trưng, chỉ khác chỗ nhìn. Sau đó các lớp sau kết hợp với các vùng lân cận để suy luận ra bức tranh tổng thể.

### Tương quan chéo và tích chập

Hai phép này đều trượt nhân lọc $K$ trên ảnh $I$ rồi lấy tổng các tích. Khác nhau ở một điểm: tích chập **xoay nhân lọc $180^\circ$** (lật cả theo chiều ngang lẫn chiều dọc) trước khi nhân.

**Tương quan chéo** (cross-correlation) dùng nhân lọc y nguyên. Với $(r, c)$ là góc trên bên trái của cửa sổ:

$$
g(r, c) = \sum_{i=0}^{F-1} \sum_{j=0}^{F-1} I(r + i, c + j)\, K(i, j).
$$

**Tích chập** (convolution) đọc nhân lọc theo chiều ngược lại:

$$
g(r, c) = \sum_{i=0}^{F-1} \sum_{j=0}^{F-1} I(r + i, c + j)\, K(F - 1 - i, F - 1 - j).
$$

**Ví dụ.** Cùng một ảnh và một nhân lọc:

$$
I = \begin{bmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \\ 7 & 8 & 9 \end{bmatrix}, \qquad K = \begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}, \qquad K_{\text{xoay}} = \begin{bmatrix} 4 & 3 \\ 2 & 1 \end{bmatrix}.
$$

Ở cửa sổ trên bên trái, tương quan chéo cho $1 \cdot 1 + 2 \cdot 2 + 4 \cdot 3 + 5 \cdot 4 = 37$, còn tích chập cho $1 \cdot 4 + 2 \cdot 3 + 4 \cdot 2 + 5 \cdot 1 = 23$. Làm với cả bốn cửa sổ:

$$
\text{tương quan chéo: } \begin{bmatrix} 37 & 47 \\ 67 & 77 \end{bmatrix}, \qquad \text{tích chập: } \begin{bmatrix} 23 & 33 \\ 53 & 63 \end{bmatrix}.
$$

**Lớp "conv" trong CNN thật ra tính tương quan chéo.** PyTorch, TensorFlow đều không xoay nhân lọc. Điều này không ảnh hưởng gì vì trọng số là do mạng học: nếu dùng tích chập thật, mạng chỉ việc học ra nhân lọc đã xoay sẵn và cho cùng kết quả. Vì vậy theo thói quen người ta vẫn gọi là tích chập, và các bài sau cũng vậy.

Khi nhân lọc đặc chế bằng tay (như Sobel trong xử lý ảnh) thì phải phân biệt, vì xoay nhân lọc có thể đổi dấu kết quả. Xem thêm [tương quan và tích chập khi lọc ảnh](/blog/image-smoothing/#tương-quan-và-tích-chập).

### 2.2. Kết nối cục bộ

**Vùng tiếp nhận (receptive field)** là **kích thước vùng không gian 2D** trên khối đầu vào mà một neuron "nhìn" thấy để tính toán ra giá trị của nó. Xét trong một lớp thì nó bằng đúng kích thước không gian của filter.

Lưu ý neuron ở đây là một ô trong bản đồ đặc trưng, ví dụ với 5 nhân lọc thì khi nhìn vào 1 vùng của ảnh sẽ thu được 5 cục neuron tương ứng xếp theo chiều sâu (xem ảnh bên dưới).

![Trái: 5 neuron xếp theo chiều sâu cùng nhìn vào một vùng của ảnh 32x32x3. Phải: mô hình một neuron](figures/depth-column-and-neuron.png)

*Trái: 5 neuron cùng nhìn vào một vùng ảnh. Phải: bên trong mỗi neuron vẫn là dot product + bias rồi qua hàm kích hoạt như neural network bình thường. (Nguồn: CS231n)*

Về mối quan hệ giữa neuron với khối đầu vào:

- **Theo không gian thì cục bộ**, vì 1 nhân lọc chỉ nhìn vào đúng vùng kích thước của nó.
- **Theo chiều sâu thì kết nối đầy đủ (fully connected)**, vì nhân lọc luôn trải hết chiều sâu của đầu vào. Ví dụ ảnh 32x32x3 với nhân lọc 5x5 thì mỗi neuron có 5x5x3 = 75 trọng số, lấy đủ cả 3 kênh.

### 2.3. Kích thước đầu ra: depth, stride và zero-padding

Với số neuron của đầu ra thì nó phụ thuộc vào 3 thứ depth, stride và zero-padding:

- **Depth**: là một siêu tham số, nó gắn với quyết định chúng ta sẽ chọn bao nhiêu nhân lọc. Một tập các neuron theo chiều sâu đang nhìn vào cùng 1 vùng của ảnh gọi là depth column (ảnh trên).
- **Stride**: là khoảng cách trượt nhân lọc, tính theo pixel, ví dụ stride là 2 thì trượt nhân lọc đi 2 pixel. Nếu stride lớn hơn 1 thì nó cũng sẽ làm bản đồ đặc trưng đầu ra bị giảm đi kích thước theo không gian.
- **Zero-padding**: là bọc $n$ lớp số 0 quanh ảnh đầu vào (giống như chọn số vòng số 0 quấn quanh 1 bức ảnh), nó cũng là một siêu tham số. Một tính năng hay của padding là cho phép chúng ta kiểm soát kích thước không gian của tensor đầu ra, thường dùng nhất là để bảo toàn kích thước không gian của ảnh đầu vào.

Công thức tính kích thước không gian của khối đầu ra:

$$
O = \frac{W - F + 2P}{S} + 1
$$

với $W$ là kích thước khối đầu vào, $F$ là kích thước vùng tiếp nhận (thường là số lẻ), $P$ là số padding thêm vào mỗi bên, $S$ là stride.

**Tính số zero-padding để giữ nguyên kích thước:** muốn $O = W$ với $O$ là kích thước output và $S = 1$, ta có thể thay vào công thức rồi cô lập $P$ để tìm ra con số:

$$
W = W - F + 2P + 1 \;\Rightarrow\; P = \frac{F - 1}{2}
$$

Ví dụ $F = 3$ thì $P = 1$, $F = 5$ thì $P = 2$. Đây cũng là lý do $F$ hay chọn số lẻ, vì số chẵn thì $P$ bị lẻ ra 0.5.

**Ràng buộc trên stride:** cái tử $W - F + 2P$ phải luôn là bội của $S$, nếu không nhân lọc sẽ không trượt vừa khít tấm ảnh. Ví dụ $W = 10, F = 3, P = 0, S = 2$ thì ra $7/2 + 1 = 4.5$, không hợp lệ. ConvNet library sẽ quăng lỗi nếu gặp phải cái này hoặc tự fix. Việc chọn các tham số này sao cho mọi lớp đều khớp nhau là rất khó khăn nên ta cần đến zero-padding lẫn các guidelines thiết kế (mục [6.3](#63-các-quy-tắc-chọn-kích-thước-lớp)).

### 2.4. Chia sẻ tham số

Làm một phép toán nhỏ với lớp đầu tiên của AlexNet, ảnh đầu vào là 227x227x3, nhân lọc 11x11, stride 4, không padding, 96 nhân lọc:

- Khi qua conv layer đầu tiên thì nó tạo nên 55x55x96 = 290,400 neuron.
- Mỗi neuron như vậy được cấu tạo từ cách lấy tích chập một vùng receptive field kích thước 11x11x3 = 363 cộng thêm một bias, tức là 364 tham số.
- Như vậy số tham số là 364 x 290,400 = **105,705,600**, quá nhiều cho chỉ một lớp.

**Ý tưởng làm giảm tham số:** với một tầng độ sâu kích thước 55x55 thì sẽ giữ một bộ tham số duy nhất là 11x11x3 thay vì mỗi neuron sẽ có một bộ tham số. Sở dĩ làm điều này là vì giả định rằng một đặc trưng có ích ở vị trí này thì cũng có ích ở vị trí khác, nên một tầng độ sâu chỉ cần một nhân lọc là đủ.

Tính toán thử với cách làm chia sẻ tham số thì sẽ như sau: 96 x (11x11x3 + 1) = **34,944**, giảm khoảng 3000 lần. Đổi lại, 55x55 neuron ở mỗi tầng độ sâu sẽ dùng chung một bộ tham số.

Công thức tổng quát cho số tham số của một lớp tích chập chuẩn:

$$
\text{Tổng tham số} = (F \times F \times D_{in} + 1) \times K
$$

với $D_{in}$ là chiều sâu đầu vào, $+1$ là bias, $K$ là số nhân lọc. Để ý là trong công thức không có $W$ và $H$, nghĩa là ảnh to hay nhỏ thì số tham số vẫn vậy.

**Lý giải cho tên gọi lớp tích chập:** khi dùng cách chia sẻ tham số thì thay vì tính toán mỗi bộ trọng số riêng để cho ra từng neuron như lúc trước, nó sẽ giống như việc lấy tích chập một nhân lọc duy nhất lên toàn bộ ảnh. Vì vậy lớp này mới gọi là lớp tích chập.

**Giới hạn của việc dùng chung bộ trọng số:** đối với việc huấn luyện những tấm ảnh chân dung đã canh giữa, việc dùng chung bộ trọng số sẽ không phát huy tốt vì mỗi vùng tóc hay cằm đều có những đặc trưng riêng và luôn nằm ở một chỗ cố định. Vì vậy ta sẽ vẫn giữ nguyên các receptive field nhưng cho mỗi vị trí học trọng số riêng, gọi là **Locally-Connected Layer**.

### 2.5. Tóm tắt CONV layer

| | |
|---|---|
| Đầu vào | $H_1 \times W_1 \times D_1$ |
| 4 siêu tham số | số nhân lọc $K$, kích thước $F$, stride $S$, padding $P$ |
| Đầu ra | $W_2 = (W_1 - F + 2P)/S + 1$, $H_2 = (H_1 - F + 2P)/S + 1$, $D_2 = K$ |
| Số tham số | $F \cdot F \cdot D_1$ trọng số mỗi nhân lọc, tổng $(F \cdot F \cdot D_1) \cdot K$ trọng số và $K$ bias |
| Thiết lập hay gặp | $F = 3, S = 1, P = 1$ |

Tầng độ sâu thứ $d$ của đầu ra chính là kết quả chập nhân lọc thứ $d$ lên đầu vào rồi cộng bias thứ $d$.

### 2.6. Chuyển đổi sang phép nhân ma trận (im2col)

Giả sử: input là 227x227x3, nhân lọc kích thước 11x11x3 = 363 khi kéo dãn ra, stride là 4, depth là 96.

- Áp dụng công thức tính thì output sẽ có size là 55x55x96, tức là nhân lọc dừng ở 55x55 = 3025 vị trí.
- `X_col` là ma trận chứa các receptive field, kích thước **[363, 3025]**: mỗi cột là một vùng ảnh đã kéo dãn. Hiểu nôm na là mình rút trích từng cụm cục bộ có cùng kích thước nhân lọc của ảnh rồi đem lưu lại. Vì stride nhỏ hơn kích thước nhân lọc nên các cột sẽ bị overlap.
- `W_row` sẽ lưu trọng số của 96 nhân lọc, kích thước là **[96, 363]**.
- Nhân lại `W_row @ X_col` (rồi cộng bias) sẽ tương đương việc lấy tích chập như ta đã biết từ trước, kích thước là **[96, 3025]**.
- Kết quả cuối cùng có thể được reshape lại để ra kích thước 55x55x96.

**Ưu điểm:** tận dụng được phép nhân ma trận đã tối ưu rất tốt trong các thư viện. **Nhược điểm:** tốn bộ nhớ vì lưu chồng chéo. Kĩ thuật này gọi là **im2col** và có thể được dùng tiếp ở lớp pooling.

### 2.7. Lan truyền ngược

Tương tự quá trình tích chập của lan truyền tiến nhưng sử dụng các bộ lọc đã bị lật ngược theo không gian (xem [tương quan chéo và tích chập](#tương-quan-chéo-và-tích-chập)). Vì dùng chung tham số nên gradient của các neuron trong cùng một tầng độ sâu sẽ được cộng lại, rồi cập nhật đúng một bộ trọng số.

### 2.8. Tích chập giãn (dilated convolution)

Tích chập giãn đặt các phần tử của nhân lọc cách xa nhau ra thay vì nằm sát nhau. Độ giãn $d$ là bước nhảy giữa hai ô đầu vào liên tiếp mà nhân lọc đọc, nên tích chập bình thường là $d = 1$:

```text
d = 1:  w[0]*x[0] + w[1]*x[1] + w[2]*x[2]
d = 2:  w[0]*x[0] + w[1]*x[2] + w[2]*x[4]
```

Số trọng số không đổi nhưng vùng nhìn rộng hơn, từ 3 ô thành 5 ô. Ghi chú CS231n đếm số ô trống ở giữa nên gọi conv thường là độ giãn 0. Bài này và PyTorch đếm từ 1. Chi tiết và hình minh họa ở bài [Các biến thể của convolution](/blog/conv-variants/#dilated-convolution).

---

## 3. Pooling layer

Là một lớp được thêm vào giữa các lớp conv để giảm kích thước không gian, từ đó giảm tham số (của các lớp fc phía sau) và chi phí tính toán, đồng thời kiểm soát overfitting. Lớp này hoạt động riêng cho từng tầng độ sâu và làm giảm kích thước dựa vào phép lấy MAX. Con số thông dụng nhất cho lớp này là nhân lọc 2x2 với stride 2, khi đó width và height giảm một nửa, bỏ đi 75% giá trị, còn chiều sâu giữ nguyên.

| | |
|---|---|
| Đầu vào | $H_1 \times W_1 \times D_1$ |
| 2 siêu tham số | kích thước $F$, stride $S$ |
| Đầu ra | $W_2 = (W_1 - F)/S + 1$, $H_2 = (H_1 - F)/S + 1$, $D_2 = D_1$ |
| Số tham số | 0, vì nó chỉ tính một hàm cố định |
| Padding | thường không dùng |
| Thiết lập hay gặp | $F = 2, S = 2$ (phổ biến nhất), hoặc $F = 3, S = 2$ (overlapping pooling) |

Pooling mà lấy vùng to hơn nữa thì mất quá nhiều thông tin.

**Pooling tổng quát:** ngoài max thì có thể dùng các hàm khác như average hay L2-norm, tuy nhiên thì trong thực tế max pooling ở giữa mạng thường tốt hơn average.

**Lan truyền ngược:** khi gradient chảy về thì nó chỉ đi qua cái max input, các ô còn lại nhận 0. Vì vậy khi lan truyền tiến cần lưu chỉ mục của ô max để dễ tìm.

---

## 4. Normalization layer

Là lớp chuẩn hóa giá trị kích hoạt (feature map) giữa các tầng để giữ phân phối đầu vào ổn định, giúp mạng hội tụ nhanh hơn và giảm hiện tượng bùng nổ/triệt tiêu gradient.

---

## 5. Fully connected layer

Là lớp có kết nối đầy đủ với input đầu vào của nó như chúng ta đã thấy ở neural network bình thường.

---

## 6. Kiến trúc ConvNet

### 6.1. Cấu trúc chung

Cấu trúc đơn giản nhất là lớp conv kết hợp với activation dùng hàm relu tính theo từng phần tử rồi áp dụng lớp pooling kế tiếp, đôi khi có thêm lớp fc. Chồng nhiều lớp như vậy sẽ ra được kiến trúc và lớp fc cuối sẽ giữ kết quả (điểm số của từng lớp).

```text
INPUT -> [[CONV -> RELU]*N -> POOL?]*M -> [FC -> RELU]*K -> FC
```

Trong đó `*` là lặp lại, `POOL?` là có thể có hoặc không, $N$ là số lớp conv trước mỗi lần pool, $M$ là số cụm như vậy, $K$ là số lớp fc ẩn.

### 6.2. Chồng 3 lớp conv nhỏ thay vì 1 lớp conv to

Như ta đã biết thì chồng nhiều lớp conv lên nhau thì lớp sau sẽ thấy được bức tranh tổng quát hơn của lớp trước. Xét trường hợp 1D với hai lớp conv kích thước 3, stride 1:

```text
Input:    x0   x1   x2   x3   x4
            \   |   /
CONV 1:        h1   h2   h3         h1 nhìn x0, x1, x2
                 \   |   /          h2 nhìn x1, x2, x3
CONV 2:              y              h3 nhìn x2, x3, x4
```

Nhìn ngược từ dưới lên thì `y` lấy thông tin từ `h1, h2, h3`, mà mỗi ô `h` lại lấy từ 3 ô của input. Gom hết lại thì `y` bị ảnh hưởng bởi toàn bộ các ô từ `x0` đến `x4`, tổng cộng là 5 ô. Cứ thêm một lớp kích thước 3 thì nhìn thêm được 2 ô nữa, nên 3 lớp sẽ nhìn được 7 ô.

Như vậy thì có thể dùng 1 lớp conv có kích thước 7 để nó nhìn hết thay vì dùng 3 lớp kích thước 3. Tuy nhiên cái này vướng phải 2 nhược điểm:

1. **Kém biểu diễn hơn:** 1 lớp này nó chỉ có thể thực hiện phép tính tuyến tính trên đầu vào, còn 3 lớp conv có lớp activation xen kẽ nên biểu diễn tốt hơn các đặc trưng phi tuyến.
2. **Tốn tham số hơn:** giả sử tất cả các khối đều có $C$ kênh (đầu vào có $C$ kênh và đầu ra cũng có $C$ kênh, nên phải dùng đúng $C$ bộ lọc), chưa tính bias:

| Cách làm | Số tham số |
|---|---|
| 1 lớp CONV 7x7 | $C \times (7 \times 7 \times C) = 49C^2$ |
| 3 lớp CONV 3x3 | $3 \times (C \times (3 \times 3 \times C)) = 27C^2$ |

Vì vậy nên ưu tiên chồng nhiều lớp conv nhỏ.

### 6.3. Các quy tắc chọn kích thước lớp

- **Lớp đầu vào** nên có kích thước là $2^n \cdot m$ với $n$ và $m$ là số nguyên dương, $n$ càng lớn càng tốt, vì như vậy chia đôi được nhiều lần qua các lớp pool. Ví dụ 32, 64, 96, 224.
- **Lớp conv** sử dụng các bộ lọc nhỏ, 3x3 hoặc 5x5, stride là 1 và đệm số 0 làm sao cho output có kích thước y chang đầu vào.
- **Lớp pooling** có thiết lập mặc định là 2x2 và stride là 2 với max-pooling.

**Tại sao lại dùng stride bằng 1 trong lớp CONV?** Vì tách bạch được công việc của pool với conv: pool lo giảm kích thước không gian, conv chỉ lo biến đổi chiều sâu. Nếu stride to hơn thì output của conv sẽ bị giảm kích thước.

**Tại sao lại dùng padding?** Ngoài việc giữ cố định kích thước các lớp thì padding còn giúp cải thiện hiệu năng. Nếu không có padding thì sau mỗi lần chập kích thước sẽ bị nhỏ đi một chút, và thông tin ảnh sẽ bị cuốn trôi đi dần dần ở biên.

**Thỏa hiệp dựa trên giới hạn bộ nhớ:** trong thực tế dung lượng bộ nhớ có thể phình lên rất nhanh nếu tuân thủ theo các nguyên tắc trên cho mọi lớp, nhất là mấy lớp đầu khi ảnh còn to, điều này gây nên vấn đề nghẽn cổ chai ở GPU. Vì vậy, người ta chấp nhận thỏa hiệp ở riêng lớp conv đầu tiên: dùng bộ lọc to và stride lớn để giảm kích thước ảnh ngay từ đầu, ví dụ 7x7 stride 2 (ZFNet) hay 11x11 stride 4 (AlexNet). Các lớp sau vẫn theo nguyên tắc trên.

---

## Pitfalls

> **Added by Claude** (17/12/2026). Mấy chỗ dễ nhầm, phần lớn rút ra từ bản ghi đầu tiên.

- **Chập xong ảnh không tự giữ nguyên kích thước.** Chỉ giữ được khi $S = 1$ và $P = (F-1)/2$.
- **Kết nối đầy đủ theo chiều sâu là với đầu vào**, vì nhân lọc trải hết $D_{in}$ kênh. Nó không liên quan gì tới số nhân lọc $K$ ở đầu ra: các nhân lọc tính độc lập, không biết kết quả của nhau.
- **3025 là số vị trí của nhân lọc** (55x55), không phải kích thước ảnh đầu vào (227x227x3 = 154,587).
- **Thỏa hiệp bộ nhớ nằm ở lớp đầu tiên**, không phải là chỉ áp dụng các nguyên tắc thiết kế cho mấy lớp đầu.
- **Receptive field bằng kích thước filter chỉ đúng khi xét một lớp.** Tính về tận ảnh gốc thì càng vào sâu nó càng to (mục 6.2).
- **Độ giãn trong PyTorch lệch 1 so với CS231n:** tích chập bình thường là `dilation=1` trong PyTorch, còn trong CS231n là 0.
- **"Conv" trong CNN là tương quan chéo:** nhân lọc không bị xoay $180^\circ$.

## Questions

> **Added by Claude** (17/12/2026). Trả lời trước rồi mới mở đáp án.

1. Một lớp conv nhận ảnh 64x64x3, dùng 16 nhân lọc 5x5, stride 2, padding 2. Tính kích thước đầu ra và số tham số. Có gì không ổn với cấu hình này?
   <details><summary>Answer</summary>

   Cái tử là $64 - 5 + 4 = 63$, không chia hết cho 2, nên nhân lọc không trượt vừa khít ảnh. PyTorch không quăng lỗi mà làm tròn xuống: $\lfloor 63/2 \rfloor + 1 = 32$, ra 32x32x16, đổi lại một hàng và một cột đệm ở cuối bị bỏ qua. Số tham số là $(5 \cdot 5 \cdot 3 + 1) \cdot 16 = 1{,}216$, không phụ thuộc vào stride hay padding.

   </details>
2. Vẫn lớp conv đầu tiên của AlexNet (96 nhân lọc 11x11, stride 4, không padding) nhưng ảnh đầu vào tăng từ 227 lên 451. Số neuron và số tham số thay đổi thế nào? Nếu sau đó có lớp fc thì sao?
   <details><summary>Answer</summary>

   Đầu ra là $(451 - 11)/4 + 1 = 111$, tức 111x111x96 = 1,182,816 neuron, gấp khoảng 4 lần. Số tham số vẫn là 34,944 vì nhân lọc được dùng chung cho mọi vị trí. Lớp fc thì khác: mỗi ô đầu vào có một trọng số riêng, nên đổi kích thước ảnh thì ma trận trọng số không còn khớp và mạng không chạy được.

   </details>
3. Chồng 3 lớp conv 3x3 (stride 1), rồi max pool 2x2 stride 2, rồi thêm 1 lớp conv 3x3. Một neuron ở lớp cuối nhìn được vùng bao nhiêu trên ảnh gốc?
   <details><summary>Answer</summary>

   Sau 3 lớp conv là 7x7. Lớp pool gộp 2 ô cạnh nhau nên thành 8x8. Từ đây hai ô cạnh nhau sau pool cách nhau 2 pixel trên ảnh gốc, nên lớp conv 3x3 cuối mở rộng thêm $2 \times 2 = 4$, thành **12x12**. Nếu không có pool thì chỉ là 9x9, vậy nên pool cũng giúp các lớp sau nhìn rộng nhanh hơn.

   </details>
4. Với ví dụ im2col ở mục 2.6, `X_col` chứa nhiều số hơn ảnh gốc bao nhiêu lần? Tại sao vẫn đáng dùng?
   <details><summary>Answer</summary>

   `X_col` có 363 x 3025 = 1,098,075 số, ảnh gốc có 154,587 số, gấp khoảng 7.1 lần, vì stride 4 nhỏ hơn 11 nên mỗi pixel bị chép vào nhiều cột. Vẫn đáng vì cả phép chập gom lại thành đúng một phép nhân ma trận, thứ mà các thư viện đã tối ưu rất tốt, nhanh hơn nhiều so với vòng lặp. Đây là đánh đổi bộ nhớ lấy tốc độ.

   </details>
5. Ảnh 32x32 đi qua 10 lớp conv 3x3 stride 1 không padding. Đầu ra còn bao nhiêu? Vì sao pixel ở góc bị thiệt hơn pixel ở giữa?
   <details><summary>Answer</summary>

   Mỗi lớp mất 2 ở mỗi chiều, nên còn $32 - 20 = 12$, tức 12x12. Ở lớp đầu, pixel góc chỉ nằm trong đúng 1 vị trí của nhân lọc, còn pixel ở giữa nằm trong 9 vị trí, nên thông tin ở góc đóng góp ít hơn hẳn. Dùng $P = 1$ thì kích thước giữ nguyên 32x32 và thông tin ở biên đỡ bị mất.

   </details>
6. Max pool 2x2 nhận vùng `[[1, 3], [2, 0]]`, gradient từ phía sau truyền về là 5. Gradient của từng ô đầu vào là gì? Nếu là average pool thì sao?
   <details><summary>Answer</summary>

   Max pool: `[[0, 5], [0, 0]]`, chỉ ô có giá trị 3 nhận gradient, vì thay đổi nhỏ ở các ô khác không làm đổi đầu ra. Average pool: mỗi ô góp 1/4 vào đầu ra nên `[[1.25, 1.25], [1.25, 1.25]]`, và không cần lưu chỉ mục.

   </details>
7. Bạn có tập ảnh khuôn mặt đã canh giữa và một tập ảnh đường phố. Tập nào hợp với Locally-Connected Layer hơn, và cái giá phải trả là gì?
   <details><summary>Answer</summary>

   Ảnh khuôn mặt, vì mắt, tóc, cằm luôn nằm ở chỗ cố định nên mỗi vị trí học đặc trưng riêng là có lý. Ở ảnh đường phố, một chiếc xe có thể nằm bất cứ đâu, nên giả định "có ích ở đây thì cũng có ích ở kia" vẫn đúng và nên dùng chung trọng số. Cái giá là số tham số: với cấu hình AlexNet ở mục 2.4 thì từ 34,944 tăng lên 105,705,600, tốn bộ nhớ và dễ overfitting hơn.

   </details>
