---
title: 'Loss function: MSE, BCE, BCE on logits và cross-entropy'
date: '2026-12-27'
summary: 'Bài toán nào dùng loss nào: MSE, BCE, BCE on logits và cross-entropy, kèm gradient, ví dụ tính tay và các lỗi hay gặp.'
lessons:
- loss-functions
tags:
- neural network
- loss function
- cross-entropy
lang: vi
---

> **Bài này trả lời:** bài toán nào thì dùng loss nào, và "on logits" khác gì bản thường?
>
> **Nên đọc trước:** [MLE](/blog/mle/) (nguồn gốc của các công thức), [Cross-entropy](/blog/entropy-cross-entropy-kl/).

Mạng đã cho ra dự đoán, giờ cần một con số để biết dự đoán đó sai đến đâu. Các công thức trong bài đều đã xuất hiện ở bài [MLE](/blog/mle/#từ-mle-ra-các-hàm-loss). Lần này ta nhìn chúng ở góc độ sử dụng: gradient ra sao, tính thế nào cho an toàn và khi nào dùng cái nào.

## Loss dùng để làm gì

Loss $L(\hat{y}, y)$ là **một số** cho biết dự đoán tệ đến đâu. Nó phải vừa phản ánh đúng mục tiêu, vừa có gradient tốt để mạng học được. Accuracy không dùng làm loss được: trọng số nhích một chút thì accuracy thường không đổi, nên gradient bằng $0$ gần như khắp nơi.

Loss của cả batch là trung bình trên các mẫu: $\mathcal{L} = \frac1N\sum_{i=1}^{N} L_i$.

## MSE: cho hồi quy

$$
\mathcal{L}_{\text{MSE}} = \frac1N\sum_{i=1}^{N}(\hat{y}_i - y_i)^2, \qquad \frac{\partial L_i}{\partial \hat{y}_i} = 2(\hat{y}_i - y_i).
$$

- Sai gấp đôi thì phạt gấp bốn, nên **nhạy với điểm ngoại lai**. Nếu dữ liệu có nhiều điểm lạ thì thử MAE hoặc Huber.
- Gradient nhỏ dần khi gần đúng, nên hội tụ êm.

## BCE: cho phân loại hai lớp

$y \in \{0, 1\}$, $\hat{y} = \sigma(z)$ là xác suất thuộc lớp $1$:

$$
L_{\text{BCE}} = -\big[y\log\hat{y} + (1-y)\log(1-\hat{y})\big].
$$

Chỉ một trong hai số hạng hoạt động: $y = 1$ thì còn $-\log\hat{y}$, $y = 0$ thì còn $-\log(1 - \hat{y})$.

**Gradient theo logit $z$.** Áp quy tắc móc xích:

$$
\frac{\partial L}{\partial z} = \underbrace{\frac{\hat{y} - y}{\hat{y}(1 - \hat{y})}}_{\partial L/\partial\hat{y}} \cdot \underbrace{\hat{y}(1 - \hat{y})}_{\sigma'(z)} = \boxed{\hat{y} - y}
$$

Thừa số $\sigma'(z)$ gây bão hòa bị triệt tiêu hoàn toàn. Đoán càng sai thì gradient càng lớn, đây là lý do chính để dùng BCE thay cho MSE khi phân loại.

![Hình 1: nhãn đúng là 1. Trái là loss theo logit z, phải là độ lớn của gradient theo z. Khi mô hình sai nặng (z rất âm), gradient của MSE kết hợp sigmoid gần như bằng 0, còn của BCE vẫn gần 1.](figures/loss-bce-vs-mse.png)

## BCE on logits: cùng công thức, tính an toàn hơn

Vấn đề nằm ở số học. Với `float32`, khi $z = 20$ thì $\sigma(z)$ bị làm tròn thành đúng $1$. Nếu nhãn là $0$, ta phải tính $\log(1 - 1) = \log 0 = -\infty$.

Cách sửa là gộp sigmoid vào log rồi rút gọn trên giấy trước khi tính:

$$
L = -y\log\sigma(z) - (1-y)\log(1 - \sigma(z)) = \boxed{\max(z, 0) - zy + \log\left(1 + e^{-|z|}\right)}
$$

Số mũ luôn không dương nên không bao giờ tràn, và không còn $\log 0$. Đây là thứ `nn.BCEWithLogitsLoss` làm.

**Quy tắc:** mạng cho ra logit (không có sigmoid ở cuối) rồi dùng `BCEWithLogitsLoss`. Chỉ gọi `torch.sigmoid` khi cần đọc xác suất lúc dự đoán.

## Cross-entropy: cho phân loại K lớp

Mạng cho ra $K$ logit $\mathbf{z}$, softmax đổi thành xác suất, $c$ là lớp đúng:

$$
L_{\text{CE}} = -\log\frac{e^{z_c}}{\sum_j e^{z_j}} = -z_c + \log\sum_{j=1}^{K}e^{z_j}.
$$

**Gradient theo logit** cũng gọn y như BCE:

$$
\frac{\partial L}{\partial z_k} = \hat{y}_k - y_k, \qquad y_k = \begin{cases}1 & k = c\\0 & k \ne c\end{cases}
$$

Logit của lớp đúng được đẩy lên, các lớp còn lại bị kéo xuống theo đúng tỉ lệ xác suất mà mô hình đang gán nhầm cho chúng. Tổng các gradient theo $k$ bằng $0$.

**Ví dụ tính tay.** $\mathbf{z} = (2, 1, 0)$, lớp đúng là lớp đầu tiên:

- $e^{\mathbf{z}} \approx (7{,}389;\ 2{,}718;\ 1)$, tổng $11{,}107$.
- Softmax: $(0{,}665;\ 0{,}245;\ 0{,}090)$.
- Loss: $-\ln 0{,}665 \approx 0{,}408$.
- Gradient: $(-0{,}335;\ 0{,}245;\ 0{,}090)$.

## Chọn loss nào

| Bài toán | Lớp cuối của mạng | Loss trong PyTorch | Nhãn |
|---|---|---|---|
| Hồi quy | $1$ (hoặc nhiều) số thực | `nn.MSELoss` | số thực, cùng shape với output |
| Hai lớp | $1$ logit | `nn.BCEWithLogitsLoss` | `float`, cùng shape với output |
| $K$ lớp, chọn đúng một | $K$ logit | `nn.CrossEntropyLoss` | `long`, shape $(N,)$, là chỉ số lớp |
| Nhiều nhãn cùng lúc | $K$ logit | `nn.BCEWithLogitsLoss` | `float`, shape $(N, K)$ |

Dòng cuối hay bị quên: một ảnh vừa có "mèo" vừa có "ghế" thì các xác suất không cần cộng lại bằng $1$, nên dùng $K$ sigmoid độc lập chứ không phải softmax.

**Kiểm tra nhanh lúc mới train.** Mô hình $K$ lớp chưa học gì thì loss phải gần $\ln K$, ví dụ 10 lớp là khoảng $2{,}30$. Nếu bước đầu tiên đã ra $7{,}8$ thì mô hình đang rất tự tin mà sai, thường do trọng số khởi tạo quá lớn, input chưa chuẩn hóa hoặc nhãn bị lệch.

## Dễ nhầm

- `nn.CrossEntropyLoss` nhận **logit**. `nn.NLLLoss` nhận **log-xác suất**. `nn.BCELoss` nhận **xác suất**. Truyền sai loại vẫn có thể chạy.
- Với segmentation, logits có shape $(N, K, H, W)$ và nhãn $(N, H, W)$: chiều lớp luôn đứng thứ hai.
- Loss thấp chưa chắc là mô hình tốt. Dữ liệu có 1% mẫu dương mà mô hình luôn đoán $0{,}01$ thì BCE chỉ khoảng $0{,}056$, dù nó không tìm ra mẫu dương nào. Lúc này nên thêm `pos_weight` và đánh giá bằng precision/recall.
- So loss giữa hai lần chạy chỉ có nghĩa khi cùng `reduction`, cùng số lớp và cùng cấu hình label smoothing.

## Bài tiếp theo

Có loss rồi thì cần biết dùng nó để cập nhật trọng số ra sao. Bài tiếp theo là [gradient descent và mini-batch SGD](/blog/gradient-descent/).

## Tham khảo

- Tài liệu PyTorch: `BCEWithLogitsLoss`, `CrossEntropyLoss`.
- CS231n, [Linear Classification](https://cs231n.github.io/linear-classify/).
