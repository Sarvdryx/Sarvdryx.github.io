---
title: 'Từ SGD đến AdamW: mỗi optimizer sửa một khuyết điểm'
date: '2026-12-27'
summary: 'SGD, Momentum, Nesterov, AdaGrad, RMSProp, Adam, AdamW: mỗi optimizer sửa khuyết điểm nào của cái trước, kèm công thức.'
lessons:
- momentum
tags:
- tối ưu
- SGD
- momentum
- adam
lang: vi
---

> **Bài này trả lời:** đã có gradient, nên bước đi thế nào để tới nơi nhanh và ít lạc?
>
> **Nên đọc trước:** [Đạo hàm riêng và vector gradient](/blog/gradient/), [Loss function](/blog/loss-functions/).

Có loss, có gradient, việc còn lại là cập nhật trọng số. Bản thân gradient chỉ cho biết hướng, còn bước dài bao nhiêu và có nên nhớ các bước trước không là việc của optimizer. Các optimizer ra đời nối tiếp nhau, cái sau vá khuyết điểm của cái trước, nên đọc theo đúng thứ tự đó là dễ nhớ nhất.

## Điểm xuất phát: mini-batch SGD

Gọi $\mathbf{w}_t$ là trọng số ở bước $t$, $\mathbf{g}_t = \nabla L(\mathbf{w}_t)$ là gradient tính trên một mini-batch, $\eta$ là learning rate:

$$
\mathbf{w}_{t+1} = \mathbf{w}_t - \eta\,\mathbf{g}_t.
$$

Có dấu trừ vì gradient chỉ hướng loss **tăng** nhanh nhất, mà ta muốn đi xuống.

**Vì sao dùng mini-batch?** Gradient đúng là trung bình trên toàn bộ dữ liệu, nhưng tính như vậy thì mỗi bước đi phải duyệt hết tập train. Lấy ngẫu nhiên $B$ mẫu (thường 32 tới 256) thì được một ước lượng hơi nhiễu nhưng rẻ hơn rất nhiều. Một lần cập nhật gọi là một **iteration**, đi hết tập train một lượt gọi là một **epoch**. Đúng tên gọi thì SGD là $B = 1$, nhưng ngày nay người ta gọi chung mini-batch là SGD.

Hai khuyết điểm lớn:

1. **Zigzag.** Nếu mặt loss dốc đứng theo một hướng và thoải theo hướng khác (như một rãnh dài), gradient chủ yếu chỉ ngang qua rãnh. Bước đi nảy qua nảy lại giữa hai vách mà tiến rất chậm dọc theo đáy.
2. **Một learning rate cho mọi trọng số**, dù có trọng số nhận gradient lớn liên tục, có trọng số hiếm khi có gradient.

Momentum sửa khuyết điểm 1. AdaGrad, RMSProp sửa khuyết điểm 2. Adam gộp cả hai.

![Hình 1: bốn optimizer cùng xuất phát từ một điểm trên một rãnh dài. SGD zigzag, momentum lấy đà vượt đi nhanh hơn, RMSProp và Adam tự cân bằng hai hướng.](figures/optimizers-paths.png)

## Momentum

Tích lũy gradient cũ thành một "vận tốc" $\mathbf{v}$:

$$
\mathbf{v}_{t+1} = \mu\,\mathbf{v}_t + \mathbf{g}_t, \qquad \mathbf{w}_{t+1} = \mathbf{w}_t - \eta\,\mathbf{v}_{t+1}, \qquad \mu \approx 0{,}9.
$$

- Theo hướng ngang rãnh, gradient đổi dấu liên tục nên **triệt tiêu** nhau.
- Theo hướng dọc rãnh, gradient cùng dấu nên **cộng dồn**. Nếu gradient không đổi, vận tốc tiến tới $\frac{\mathbf{g}}{1 - \mu}$, tức là nhanh gấp 10 lần với $\mu = 0{,}9$.

## Nesterov

Momentum thường tính gradient ở chỗ đang đứng rồi mới cộng vận tốc. Nesterov nhận xét: đằng nào vận tốc cũng sẽ đẩy ta tới gần $\mathbf{w}_t - \eta\mu\mathbf{v}_t$, vậy hãy **nhìn trước** và tính gradient ở đó:

$$
\mathbf{v}_{t+1} = \mu\,\mathbf{v}_t + \nabla L(\mathbf{w}_t - \eta\mu\,\mathbf{v}_t), \qquad \mathbf{w}_{t+1} = \mathbf{w}_t - \eta\,\mathbf{v}_{t+1}.
$$

Nếu sắp đi quá đà, gradient ở điểm phía trước đã quay đầu và phanh lại sớm hơn. (PyTorch dùng một dạng biến đổi tương đương để vẫn tính gradient tại điểm hiện tại.)

## AdaGrad

Mỗi trọng số có learning rate riêng, dựa vào tổng bình phương gradient nó từng nhận:

$$
\mathbf{s}_{t+1} = \mathbf{s}_t + \mathbf{g}_t^2, \qquad \mathbf{w}_{t+1} = \mathbf{w}_t - \frac{\eta}{\sqrt{\mathbf{s}_{t+1}} + \epsilon}\,\mathbf{g}_t.
$$

(Bình phương, căn và chia đều theo từng phần tử.) Trọng số hay nhận gradient lớn thì bước nhỏ lại, trọng số hiếm được cập nhật thì bước lớn hơn. Hợp với dữ liệu thưa.

**Khuyết điểm:** $\mathbf{s}$ chỉ tăng, không bao giờ giảm, nên learning rate co dần về $0$ và mạng ngừng học quá sớm.

## RMSProp

Thay tổng bằng **trung bình trượt**, để quên dần gradient cũ:

$$
\mathbf{s}_{t+1} = \beta\,\mathbf{s}_t + (1 - \beta)\,\mathbf{g}_t^2, \qquad \mathbf{w}_{t+1} = \mathbf{w}_t - \frac{\eta}{\sqrt{\mathbf{s}_{t+1}} + \epsilon}\,\mathbf{g}_t.
$$

## Adam

Adam = momentum (trung bình trượt của $\mathbf{g}$) + RMSProp (trung bình trượt của $\mathbf{g}^2$) + hiệu chỉnh:

$$
\begin{aligned}
\mathbf{m}_t &= \beta_1\mathbf{m}_{t-1} + (1 - \beta_1)\,\mathbf{g}_t & \text{hướng đi} \\
\mathbf{s}_t &= \beta_2\mathbf{s}_{t-1} + (1 - \beta_2)\,\mathbf{g}_t^2 & \text{độ lớn} \\
\hat{\mathbf{m}}_t &= \frac{\mathbf{m}_t}{1 - \beta_1^t}, \quad \hat{\mathbf{s}}_t = \frac{\mathbf{s}_t}{1 - \beta_2^t} & \text{hiệu chỉnh} \\
\mathbf{w}_t &= \mathbf{w}_{t-1} - \eta\,\frac{\hat{\mathbf{m}}_t}{\sqrt{\hat{\mathbf{s}}_t} + \epsilon}
\end{aligned}
$$

Mặc định: $\beta_1 = 0{,}9$, $\beta_2 = 0{,}999$, $\epsilon = 10^{-8}$, $\eta = 10^{-3}$.

**Vì sao phải hiệu chỉnh?** $\mathbf{m}$ và $\mathbf{s}$ bắt đầu từ $0$ nên vài bước đầu bị kéo về $0$. Ở bước 1, $\mathbf{m}_1 = 0{,}1\,\mathbf{g}_1$, chia cho $1 - 0{,}9 = 0{,}1$ thì được lại đúng $\mathbf{g}_1$. Khi $t$ lớn, $\beta^t \to 0$ và phần hiệu chỉnh tự biến mất.

**Hệ quả đáng nhớ:** ở bước đầu tiên, mỗi trọng số di chuyển đúng khoảng $\eta$ bất kể gradient lớn hay nhỏ, vì $\hat{m}/\sqrt{\hat{s}} = g/|g| = \pm1$.

## AdamW

Muốn trọng số nhỏ, cách cũ là cộng $\frac{\lambda}{2}\|\mathbf{w}\|^2$ vào loss, khi đó gradient có thêm $\lambda\mathbf{w}$. Với SGD thì điều này đúng bằng việc co trọng số một chút ở mỗi bước (weight decay).

Với Adam thì **không**: số hạng $\lambda\mathbf{w}$ cũng bị chia cho $\sqrt{\hat{\mathbf{s}}}$, nên trọng số nào có gradient lớn lại bị co ít hơn dự định. AdamW tách phần co ra khỏi gradient:

$$
\mathbf{w}_t = \mathbf{w}_{t-1} - \eta\,\frac{\hat{\mathbf{m}}_t}{\sqrt{\hat{\mathbf{s}}_t} + \epsilon} - \eta\lambda\,\mathbf{w}_{t-1}.
$$

Mọi trọng số co theo cùng một tỉ lệ. Đây là lựa chọn mặc định khi train Transformer.

## Đọc từng công thức bằng trực giác

Hầu hết các công thức ở trên có cùng một mẫu: **bộ nhớ mới = (một phần lớn bộ nhớ cũ) + (một phần nhỏ thông tin mới)**. Chúng khác nhau ở chỗ *nhớ cái gì* (hướng $\mathbf{g}$ hay độ lớn $\mathbf{g}^2$) và *bộ nhớ được dùng ở đâu* (tử số hay mẫu số của bước đi).

- **Momentum** giữ lại phần lớn vận tốc của bước trước (90%) rồi cộng thêm gradient mới. Hướng nào được nhắc lại nhiều lần thì vận tốc theo hướng đó lớn dần, hướng đổi chiều liên tục thì tự triệt tiêu.
- **AdaGrad** có một "sổ ghi" cộng dồn bình phương gradient từ đầu đến giờ. Tham số hay có gradient lớn thì sổ đầy nhanh nên bước bị thu nhỏ. Sổ chỉ dày lên chứ không mỏng đi, nên train lâu thì gần như đứng yên.
- **RMSProp** cũng ghi sổ nhưng gradient cũ phai dần, nên sổ phản ánh độ lớn **gần đây**. Gradient gần đây nhỏ đi thì learning rate được nới ra.
- **Adam** có hai sổ: $\mathbf{m}$ ghi hướng, $\mathbf{s}$ ghi độ lớn. Tỉ số $\hat{m}/\sqrt{\hat{s}}$ đọc là "hướng trung bình chia cho độ lớn điển hình", tức là một **độ tin chắc**:

| Gradient gần đây của một tham số | $\hat{m}$ | $\sqrt{\hat{s}}$ | Tỉ số | Bước đi |
|---|---|---|---|---|
| luôn khoảng $+5$ | $\approx 5$ | $\approx 5$ | $\approx 1$ | đủ $\eta$ |
| luôn khoảng $+0{,}01$ | $\approx 0{,}01$ | $\approx 0{,}01$ | $\approx 1$ | vẫn đủ $\eta$ |
| đổi dấu liên tục $+5, -5, \dots$ | $\approx \pm0{,}26$ | $\approx 5$ | $\approx 0{,}05$ | khoảng 5% của $\eta$ |
| trung bình $+1$, độ lệch chuẩn $5$ | $\approx 1$ | $\approx 5$ | $\approx 0{,}2$ | khoảng 20% của $\eta$ |

Tóm lại, Adam **chắc chắn thì đi đủ một bước, phân vân thì đi bước nhỏ**.

## Bảng tổng kết

| Optimizer | Thêm gì so với cái trước | Còn vướng gì |
|---|---|---|
| SGD | | zigzag, một learning rate cho tất cả |
| Momentum | cộng dồn hướng đi | có thể đi quá đà |
| Nesterov | nhìn trước một bước | vẫn một learning rate |
| AdaGrad | learning rate riêng từng trọng số | learning rate co về $0$ |
| RMSProp | quên dần gradient cũ | chưa có momentum |
| Adam | gộp momentum và RMSProp | L2 không còn là weight decay |
| AdamW | tách weight decay ra | tốn bộ nhớ: lưu thêm 2 số cho mỗi trọng số (25 triệu tham số `float32` là thêm 200 MB) |

**Chọn cái nào?** Bắt đầu với AdamW vì ít phải chỉnh. SGD + momentum vẫn rất mạnh với CNN phân loại ảnh, nhưng đòi hỏi chọn learning rate và schedule kỹ hơn.

## Dễ nhầm

- `weight_decay` trong `torch.optim.Adam` là kiểu L2 cộng vào gradient. Muốn đúng weight decay phải dùng `torch.optim.AdamW`.
- Có tài liệu viết momentum là $\mathbf{v} = \mu\mathbf{v} - \eta\mathbf{g}$, có tài liệu nhân thêm $(1 - \mu)$. Cùng ý tưởng nhưng learning rate phù hợp sẽ khác, đừng chép số từ công thức này sang công thức kia.
- Learning rate của SGD ($0{,}1$) và của Adam ($0{,}001$) không cùng thang đo.
- Khi lưu checkpoint để train tiếp, phải lưu cả `optimizer.state_dict()`, nếu không $\mathbf{m}$ và $\mathbf{s}$ bị mất.

## Bài tiếp theo

Dù chọn optimizer nào thì learning rate vẫn là con số quan trọng nhất, và nó không nên cố định: [schedule, warmup và gradient clipping](/blog/lr-schedule-warmup-clipping/).

## Tham khảo

- J. Duchi, E. Hazan, Y. Singer, *Adaptive Subgradient Methods*, 2011 (AdaGrad).
- D. Kingma, J. Ba, *Adam: A Method for Stochastic Optimization*, 2014.
- I. Loshchilov, F. Hutter, *Decoupled Weight Decay Regularization*, 2017 (AdamW).
- CS231n, [Neural Networks Part 3](https://cs231n.github.io/neural-networks-3/).
