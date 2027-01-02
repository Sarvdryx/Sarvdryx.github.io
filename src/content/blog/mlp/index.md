---
title: 'Neural network: từ một perceptron đến mạng nhiều lớp (MLP)'
date: '2026-12-27'
summary: 'Kiến trúc của một neural network: input layer, hidden layer, output layer, vì sao cần hàm kích hoạt phi tuyến và cách nó giải được XOR.'
lessons:
- mlp
tags:
- neural network
- MLP
- XOR
lang: vi
---

> **Bài này trả lời:** một neural network gồm những phần nào, và vì sao thêm một lớp ở giữa là giải được bài toán mà perceptron bó tay?
>
> **Nên đọc trước:** [Perceptron và XOR](/blog/perceptron/), [Phép nhân ma trận theo shape](/blog/vectors-and-matrices/).

Neural network là bản nâng cấp của perceptron khi nối các neurons với nhau qua nhiều layers. Khi mỗi neuron của lớp sau nối với **mọi** neuron của lớp trước thì lớp đó được gọi là fully-connected layer. Mạng gồm toàn các lớp như vậy còn có tên là **MLP** (multilayer perceptron).

Trong bài viết này mình sẽ chưa bàn đến việc cập nhật trọng số cho mô hình mà chỉ nêu khái quát về kiến trúc để các bạn nắm.

## Kiến trúc của một neural network

![Hình 1: một neural network có 3 input, một hidden layer 4 neuron và 2 output. Mỗi đường nối là một trọng số.](figures/mlp-architecture.png)

### Input layer

Đưa vào một vector đặc trưng:

$$
\mathbf{x} = (x_1, x_2, \dots, x_n).
$$

Lớp này không tính toán gì, nó chỉ là nơi dữ liệu đi vào. Ví dụ ảnh xám $28 \times 28$ duỗi thẳng ra thì $n = 784$.

### Hidden layer

Chứa nhiều perceptrons giúp học cách biểu diễn trung gian của dữ liệu. Mỗi neuron tính một tổng trọng số riêng, gom cả lớp lại thì được một phép nhân ma trận:

$$
\mathbf{z}^{(1)} = W^{(1)}\mathbf{x} + \mathbf{b}^{(1)}, \qquad \mathbf{a}^{(1)} = \sigma\big(\mathbf{z}^{(1)}\big).
$$

| Thành phần | Shape (với $m$ neuron) | Là gì |
|---|---|---|
| $W^{(1)}$ | $m \times n$ | ma trận trọng số, mỗi **dòng** là trọng số của một neuron |
| $\mathbf{b}^{(1)}$ | $m$ | vector bias, mỗi neuron một số |
| $\mathbf{z}^{(1)}$ | $m$ | tổng trọng số của từng neuron |
| $\sigma$ | | hàm kích hoạt phi tuyến (ReLU, Sigmoid, Tanh...), áp lên từng phần tử |
| $\mathbf{a}^{(1)}$ | $m$ | output của lớp, cũng là input của lớp sau |

Số $(1)$ ở trên đầu là số thứ tự của lớp, không phải lũy thừa. Hàm step của perceptron được thay bằng các hàm như ReLU hay Sigmoid, lý do nằm ở bài [Các hàm kích hoạt](/blog/activations/).

Gọi là "hidden" (ẩn) vì dữ liệu chỉ cho ta biết input và đáp án, còn giá trị ở các lớp giữa thì không ai cho trước, mạng phải tự tìm ra. Một mạng có thể có nhiều hidden layer nối tiếp nhau, càng nhiều lớp thì càng biểu diễn được những quan hệ phức tạp.

### Output layer

Lớp này đưa ra dự đoán cuối cùng, có thể là phân loại nhị phân, đa lớp hoặc giá trị liên tục:

$$
\mathbf{z}^{(2)} = W^{(2)}\mathbf{a}^{(1)} + \mathbf{b}^{(2)}, \qquad \hat{\mathbf{y}} = g\big(\mathbf{z}^{(2)}\big).
$$

Hàm $g$ ở lớp cuối phụ thuộc vào bài toán:

| Bài toán | Hàm ở lớp cuối | Output |
|---|---|---|
| Phân loại nhị phân | Sigmoid | một xác suất trong $(0, 1)$ |
| Phân loại đa lớp | Softmax | mỗi lớp một xác suất, cộng lại bằng 1 |
| Hồi quy (giá trị liên tục) | không dùng (linear) | một số thực bất kỳ |

**Cách đếm lớp.** Người ta thường chỉ đếm các lớp có trọng số. Mạng ở Hình 1 là mạng 2 lớp, có 1 hidden layer.

## Vì sao phải có hàm kích hoạt phi tuyến

Nhờ vào tính đa lớp và các hàm kích hoạt phi tuyến, neural network có thể mô hình hóa những biểu diễn khó trong khi perceptron chỉ có thể kẻ một đường thẳng. Phải có **cả hai** thứ thì mới được. Thử bỏ $\sigma$ đi xem sao:

$$
\mathbf{z}^{(2)} = W^{(2)}\big(W^{(1)}\mathbf{x} + \mathbf{b}^{(1)}\big) + \mathbf{b}^{(2)} = \underbrace{W^{(2)}W^{(1)}}_{W'}\,\mathbf{x} + \underbrace{W^{(2)}\mathbf{b}^{(1)} + \mathbf{b}^{(2)}}_{\mathbf{b}'}.
$$

Hai lớp gộp lại thành đúng một lớp với trọng số $W'$ và bias $\mathbf{b}'$, tức là quay về một nhát cắt thẳng. Xếp 100 lớp như vậy cũng chỉ bằng 1 lớp. Hàm phi tuyến là thứ làm cho độ sâu có ý nghĩa.

## Giải XOR bằng một hidden layer

Bài trước ta đã chứng minh không đường thẳng nào chia được XOR. Giờ thêm một hidden layer 2 neuron với $\mathrm{ReLU}(z) = \max(0, z)$, trọng số chọn bằng tay:

$$
a_1 = \mathrm{ReLU}(x_1 + x_2), \qquad a_2 = \mathrm{ReLU}(x_1 + x_2 - 1), \qquad \hat{y} = a_1 - 2a_2.
$$

| $(x_1, x_2)$ | $a_1$ | $a_2$ | $\hat{y}$ | XOR |
|---|---|---|---|---|
| $(0, 0)$ | 0 | 0 | 0 | 0 |
| $(0, 1)$ | 1 | 0 | 1 | 1 |
| $(1, 0)$ | 1 | 0 | 1 | 1 |
| $(1, 1)$ | 2 | 1 | 0 | 0 |

Chuyện gì đã xảy ra? Hidden layer đưa bốn điểm từ không gian $(x_1, x_2)$ sang không gian $(a_1, a_2)$. Ở đó hai điểm nhãn 1 trùng nhau tại $(1, 0)$ và một đường thẳng là đủ. Đây chính là "biểu diễn trung gian" nói ở trên: **hidden layer bẻ cong không gian để lớp cuối chỉ còn phải cắt thẳng.**

![Hình 2: trái là XOR trong không gian ban đầu. Phải là cùng bốn điểm đó sau hidden layer, đã tách được bằng một đường thẳng.](figures/mlp-xor-space.png)

## Neural network biểu diễn được những gì

**Định lý xấp xỉ phổ quát** (universal approximation), nói gọn: chỉ cần một hidden layer với hàm kích hoạt phi tuyến phù hợp (như ReLU, Sigmoid) và đủ nhiều neuron, neural network có thể xấp xỉ mọi hàm liên tục trên một miền đóng và bị chặn, với sai số nhỏ tùy ý.

Trực giác với ReLU: mỗi neuron tạo ra một chỗ gấp khúc. Đủ nhiều chỗ gấp thì ghép được đường cong bất kỳ.

![Hình 3: mạng một hidden layer học hàm sin. Càng nhiều neuron thì càng nhiều chỗ gấp khúc và càng bám sát.](figures/mlp-approximation.png)

Định lý này **không** nói cần bao nhiêu neuron, có tìm ra được bộ trọng số đó không, hay mạng có đoán đúng trên dữ liệu mới không.

## Tự tay thử trên TensorFlow Playground

[TensorFlow Playground](https://playground.tensorflow.org/) là một trang web cho các bạn xem mô hình học trực quan ngay trên trình duyệt, không cần cài gì. Màu nền là dự đoán của mạng, độ đậm của đường nối là độ lớn trọng số, mỗi ô vuông là những gì một neuron "nhìn thấy".

Các bạn thử hai cấu hình này trên dữ liệu XOR, bấm nút chạy ở góc trên bên trái:

1. [Không có hidden layer](https://playground.tensorflow.org/#activation=relu&dataset=xor&learningRate=0.03&networkShape=&problem=classification): chỉ là một neuron. Chạy bao lâu thì ranh giới vẫn là một đường thẳng, không tách nổi bốn góc.
2. [Một hidden layer 4 neuron](https://playground.tensorflow.org/#activation=relu&dataset=xor&learningRate=0.03&networkShape=4&problem=classification): thường sau vài trăm epoch là ranh giới bẻ cong theo bốn góc. Nếu bị kẹt thì bấm nút tải lại để khởi tạo trọng số khác.

Thử tiếp: giữ 4 neuron nhưng đổi Activation sang Linear. Mạng lại bó tay, đúng như phần chứng minh ở trên.

## Dễ nhầm

- Đừng đặt ReLU sau output layer: nó chặn hết giá trị âm.
- 2 neuron là đủ để **biểu diễn** XOR, nhưng khi **huấn luyện** với đúng 2 neuron thì có lần kẹt, tùy trọng số khởi tạo. Vì vậy người ta thường dùng nhiều hơn.
- "Xấp xỉ được mọi hàm" không có nghĩa là "học được mọi hàm từ dữ liệu".
- Trong PyTorch, khi huấn luyện bài phân loại thì output layer thường để trống, không đặt Sigmoid hay Softmax, vì hàm loss đã tự làm việc đó. Chi tiết ở bài [Loss function](/blog/loss-functions/).

## Bài tiếp theo

Giờ ta theo chân một batch dữ liệu đi qua mạng và ghi lại shape ở từng bước: [forward pass](/blog/mlp-forward-pass/).

## Tham khảo

- GeeksforGeeks, [What is Perceptron](https://www.geeksforgeeks.org/deep-learning/what-is-perceptron-the-simplest-artificial-neural-network/).
- D. Smilkov, S. Carter, [TensorFlow Playground](https://playground.tensorflow.org/).
- I. Goodfellow, Y. Bengio, A. Courville, *Deep Learning*, mục 6.1 (cách giải XOR bằng 2 neuron ReLU).
- G. Cybenko, *Approximation by superpositions of a sigmoidal function*, 1989.
- M. Leshno và cộng sự, *Multilayer feedforward networks with a nonpolynomial activation function can approximate any function*, 1993.
