---
title: 'Các hàm kích hoạt: sigmoid, tanh, ReLU, GELU và softmax'
date: '2026-12-27'
summary: 'So sánh sigmoid, tanh, ReLU, GELU và softmax: công thức, đạo hàm, vì sao gradient biến mất và nên chọn hàm nào.'
lessons:
- activations
tags:
- neural network
- activation
- vanishing gradient
lang: vi
---

> **Bài này trả lời:** có nhiều hàm phi tuyến như vậy, chúng khác nhau ở đâu và chọn hàm nào?
>
> **Nên đọc trước:** [Neural network](/blog/mlp/#vì-sao-phải-có-hàm-kích-hoạt-phi-tuyến) (vì sao cần phi tuyến), [Đạo hàm và quy tắc móc xích](/blog/gradient/).

Ở bài [Neural network](/blog/mlp/) ta đã thấy bỏ hàm kích hoạt đi thì xếp bao nhiêu lớp cũng chỉ bằng một lớp. Vậy phải có một hàm phi tuyến ở giữa, nhưng chọn hàm nào? Bài này đi qua các hàm hay gặp nhất, và lý do các hàm ra đời sau thay thế hàm ra đời trước.

## Một hàm kích hoạt tốt cần gì

1. **Phi tuyến**, nếu không thì nhiều lớp cũng chỉ bằng một lớp.
2. **Có đạo hàm** ở hầu hết mọi nơi, để gradient descent dùng được.
3. **Đạo hàm không quá nhỏ** trên vùng hay dùng. Khi gradient truyền ngược, nó bị nhân với $\phi'(z)$ ở mỗi lớp.
4. **Tính nhanh**, vì được gọi hàng triệu lần.

Điều số 3 là chuyện chính của bài này.

![Hình 1: trên là các hàm kích hoạt, dưới là đạo hàm của chúng. Để ý đạo hàm của sigmoid không bao giờ vượt quá 0,25, còn của ReLU bằng đúng 1 với mọi z dương.](figures/activations.png)

## Sigmoid

$$
\sigma(z) = \frac{1}{1 + e^{-z}} \in (0, 1), \qquad \sigma'(z) = \sigma(z)(1 - \sigma(z)) \le 0{,}25.
$$

Đọc được như một xác suất. Nhưng ở lớp ẩn nó có ba vấn đề:

- **Bão hòa:** $|z|$ lớn thì $\sigma'(z) \approx 0$, gradient gần như mất.
- **Đạo hàm tối đa $0{,}25$:** qua 10 lớp, riêng phần này đã nhân gradient với nhiều nhất $0{,}25^{10} \approx 10^{-6}$.
- **Output luôn dương:** các input của lớp sau cùng dấu, nên gradient của mọi trọng số vào cùng một neuron cũng cùng dấu, đường đi tới cực tiểu bị zigzag.

Dùng khi: output của phân loại hai lớp, hoặc cần một "cổng" từ $0$ đến $1$ (LSTM).

## Tanh

$$
\tanh(z) = \frac{e^z - e^{-z}}{e^z + e^{-z}} = 2\sigma(2z) - 1 \in (-1, 1), \qquad \tanh'(z) = 1 - \tanh^2(z) \le 1.
$$

Output đối xứng quanh $0$ và đạo hàm lớn hơn sigmoid, nên tốt hơn cho lớp ẩn. Vẫn bão hòa khi $|z|$ lớn.

## ReLU

$$
\mathrm{ReLU}(z) = \max(0, z), \qquad \mathrm{ReLU}'(z) = \begin{cases} 1 & z > 0 \\ 0 & z < 0 \end{cases}
$$

(Tại $z = 0$ không có đạo hàm, PyTorch quy ước là $0$.)

- **Ưu:** không bão hòa ở phía dương, chỉ là một phép so sánh nên rất nhanh.
- **Nhược, "dying ReLU":** nếu một neuron cho $z < 0$ với **mọi** mẫu thì gradient của nó luôn bằng $0$ và nó không được cập nhật nữa. Thường do learning rate quá lớn đẩy bias xuống rất âm. Cách chữa: giảm learning rate, [khởi tạo trọng số](/blog/weight-initialization/) theo He, hoặc đổi sang một biến thể ở mục dưới.

## Các biến thể của ReLU

| Hàm | Công thức | Ý tưởng |
|---|---|---|
| Leaky ReLU | $\max(\alpha z, z)$, $\alpha = 0{,}01$ | phía âm vẫn có chút gradient nên neuron không chết hẳn |
| PReLU | như trên, nhưng $\alpha$ được học | để dữ liệu tự chọn độ dốc |
| ELU | $z$ nếu $z > 0$, ngược lại $\alpha(e^z - 1)$ | phía âm trơn, output trung bình gần $0$ hơn |
| GELU | $z\,\Phi(z)$, $\Phi$ là hàm phân phối tích lũy của $\mathcal{N}(0,1)$ | trơn ở mọi nơi, dùng trong BERT, GPT-2, ViT |
| SiLU (Swish) | $z\,\sigma(z)$ | gần giống GELU, dùng trong EfficientNet |
| Maxout | $\max(\mathbf{w}_1^\top\mathbf{x} + b_1,\ \mathbf{w}_2^\top\mathbf{x} + b_2)$ | không bão hòa, không chết, nhưng tốn gấp đôi tham số |

GELU có thể hiểu là "cổng mềm": ReLU nhân $z$ với $0$ hoặc $1$, còn GELU nhân $z$ với một số từ $0$ đến $1$ tùy $z$ lớn đến đâu.

## Softmax: chỉ dành cho lớp cuối

$$
\mathrm{softmax}(\mathbf{z})_k = \frac{e^{z_k}}{\sum_{j=1}^{K} e^{z_j}}.
$$

Khác các hàm trên, nó không tính riêng từng phần tử mà nhìn cả vector, biến $K$ logit thành một phân phối xác suất: mọi giá trị dương và tổng bằng $1$.

- Cộng cùng một hằng số vào mọi $z_k$ không làm đổi kết quả. Nhờ vậy code thật trừ đi $\max_j z_j$ trước để $e^{z}$ không bị tràn số.
- Với $K = 2$, softmax trở thành sigmoid của hiệu $z_1 - z_2$.

## Vanishing gradient

Theo quy tắc móc xích, gradient về tới lớp đầu là tích của rất nhiều thừa số, mỗi lớp góp một $W^\top$ và một $\phi'(z)$. Các thừa số nhỏ hơn $1$ thì tích về $0$ (**vanishing**), lớn hơn $1$ thì bùng lên (**exploding**).

Với sigmoid, đạo hàm lớn nhất cũng chỉ $0{,}25$. Nhân 20 số như vậy với nhau thì còn lại gần như bằng 0, nên lớp đầu gần như không nhận được tín hiệu để học. Với ReLU, độ lớn gradient còn phụ thuộc cách khởi tạo trọng số, đó là chủ đề của bài sau.

## Chọn hàm nào

| Vị trí | Gợi ý |
|---|---|
| Lớp ẩn của CNN, MLP | ReLU trước tiên. Thử Leaky ReLU, GELU hoặc SiLU nếu còn thời gian |
| Lớp ẩn của Transformer | GELU hoặc biến thể của SiLU |
| Output hồi quy | không dùng gì |
| Output phân loại 2 lớp, nhiều nhãn | sigmoid (thường nằm sẵn trong loss) |
| Output phân loại $K$ lớp | softmax (thường nằm sẵn trong loss) |

## Dễ nhầm

- `nn.CrossEntropyLoss` đã có softmax bên trong. Thêm softmax vào cuối mạng là áp hai lần: vẫn chạy, nhưng gradient nhỏ và học chậm.
- `F.softmax(x, dim=...)` phải chỉ đúng chiều. Với logits $(N, K)$ là `dim=1`.
- Dying ReLU là chuyện của **mọi** mẫu. Một neuron tắt với vài mẫu là bình thường, còn có ích vì làm output thưa.

## Bài tiếp theo

ReLU và tanh cần cách [khởi tạo trọng số](/blog/weight-initialization/) khác nhau. Giờ đã biết đạo hàm của chúng thì lý do trở nên dễ hiểu.

## Tham khảo

- V. Nair, G. Hinton, *Rectified Linear Units Improve Restricted Boltzmann Machines*, 2010.
- D. Hendrycks, K. Gimpel, *Gaussian Error Linear Units (GELUs)*, 2016.
- CS231n, [Neural Networks Part 1](https://cs231n.github.io/neural-networks-1/).
