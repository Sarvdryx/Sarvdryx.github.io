---
title: Learning rate scheduling, warmup và gradient clipping
date: '2026-12-28'
summary: 'Các loại scheduler (factor, multi factor, cosine), warmup và gradient norm clipping: công thức và ý nghĩa.'
lessons:
- lr-schedule
tags:
- tối ưu
- learning rate
- warmup
- gradient clipping
lang: vi
---

> **Bài này trả lời:** learning rate nên thay đổi thế nào trong quá trình train, và làm gì khi gradient quá lớn?
>
> **Nên đọc trước:** [Gradient descent và mini-batch SGD](/blog/gradient-descent/), [Các optimizer](/blog/optimizers/).

Trong quá trình học, các bạn chắc hẳn đã nghe qua về thuật toán tối ưu như AdamW để mô hình hội tụ một cách mượt mà. Tuy nhiên, learning rate cũng là một ẩn số quan trọng không kém mà chúng ta sẽ bàn qua trong bài viết này.

## Learning rate scheduling

Có nhiều khía cạnh của learning rate mà chúng ta cần xem xét:

- **Biên độ:** quá lớn thì việc học sẽ trở nên phân kỳ, quá nhỏ thì sẽ kẹt ở cực trị địa phương hoặc quá trình học diễn ra cực kỳ lâu.
- **Tốc độ phân rã:** nếu learning rate cứ giữ nguyên mãi thì chúng ta có thể rơi vào tình trạng dao động quanh cực trị mà không thể hội tụ mượt mà.
- **Khởi đầu:** ban đầu các tham số hoàn toàn ngẫu nhiên nên các bước cập nhật lúc này có thể vô nghĩa, đi bước dài ngay thì dễ phân kỳ. Cách xử lý là cho learning rate tăng dần từ nhỏ lên, gọi là **warmup**.

Như vậy ta cần một thứ gọi là **scheduler** giúp điều chỉnh learning rate một cách linh động để tham số hội tụ tốt hơn. Từ đây learning rate là một hàm theo bước $t$, ký hiệu $\eta_t$.

## Các loại scheduler

### Factor scheduler

Đúng như cái tên thì cái này dựa vào phép nhân để làm chậm tốc độ học:

$$
\eta_{t+1} \leftarrow \eta_t \cdot \alpha, \qquad \alpha \in (0, 1).
$$

Nhân mãi như vậy thì $\eta_t$ tiến về $0$ và mô hình gần như ngừng học. Để tránh điều đó, người ta đặt thêm một ngưỡng sàn $\eta_{\min}$:

$$
\boxed{\eta_{t+1} \leftarrow \max(\eta_{\min},\ \eta_t \cdot \alpha)}
$$

### Multi factor scheduler

Thay vì cập nhật liên tục như trước, ở phương pháp này chúng ta sẽ giữ cho learning rate không đổi theo từng đoạn (piecewise constant) và chỉ thay đổi ở những bước được gán trước, ví dụ như $s = \{5, 10, 20\}$:

$$
\eta_t = \begin{cases} \eta_{t-1} \cdot \alpha & \text{nếu } t \in s \\ \eta_{t-1} & \text{nếu } t \notin s \end{cases}
$$

Ý tưởng đằng sau phương pháp này chính là tại một giá trị learning rate, mô hình sẽ học cho đến khi loss chững lại, rồi giảm tiếp learning rate để thu được một giá trị xấp xỉ tốt hơn.

### Cosine scheduler

Một scheduler khác hoạt động dựa trên quan sát rằng chúng ta không muốn learning rate giảm quá sâu ở giai đoạn đầu (làm giảm sự khám phá), còn ở cuối quá trình học thì muốn tinh chỉnh thật mịn với learning rate cực kỳ nhỏ. Một scheduler có hình dạng cosine sẽ xử lý điều này:

$$
\boxed{\eta_t = \eta_T + \frac{\eta_0 - \eta_T}{2}\left(1 + \cos\frac{\pi t}{T}\right)}, \qquad 0 \le t \le T,
$$

với $\eta_0$ là learning rate ban đầu, $\eta_T$ là learning rate mục tiêu tại thời điểm $T$. Khi $t > T$ thì chúng ta ghim learning rate tại giá trị $\eta_T$, đơn giản là vì cosine là một hàm tuần hoàn, nếu không ghim thì learning rate sẽ tăng lại.

**Công thức này từ đâu ra?** Chúng ta muốn learning rate đi từ $\eta_0$ xuống $\eta_T$, nên viết nó dưới dạng

$$
\eta_t = \eta_T + (\eta_0 - \eta_T) \cdot c(t),
$$

trong đó $c(t)$ phải giảm từ $1$ về $0$. Khi $t$ đi từ $0$ tới $T$ thì góc $\theta = \frac{\pi t}{T}$ đi từ $0$ tới $\pi$ và $\cos\theta$ giảm từ $1$ xuống $-1$. Ta cộng thêm $1$ rồi chia $2$ để đưa miền giá trị về $[0, 1]$:

$$
c(t) = \frac{1 + \cos(\pi t / T)}{2}.
$$

**Tốc độ giảm.** Lấy đạo hàm theo $t$:

$$
\frac{d\eta_t}{dt} = -\frac{\pi(\eta_0 - \eta_T)}{2T}\,\sin\frac{\pi t}{T}.
$$

Đạo hàm bằng $0$ ở hai đầu và lớn nhất về độ lớn tại $t = T/2$. Vậy learning rate giảm rất chậm lúc đầu, nhanh nhất ở giữa, rồi chậm lại khi gần tới $T$. Có thể thấy điều này trên đường tròn lượng giác: góc $\theta$ tăng đều, nhưng hình chiếu của nó xuống trục hoành chỉ dịch một chút ở hai đầu và dịch nhiều nhất ở giữa.

![Hình 1: trái là góc θ tăng đều trên đường tròn lượng giác, chiếu xuống trục hoành được cos θ. Các điểm chiếu dày ở hai đầu và thưa ở giữa. Phải là learning rate tương ứng, với η₀ = 0,3 và η_T = 0,01.](figures/cosine-circle.png)

## Warmup

Giai đoạn khởi tạo tham số ban đầu có thể dẫn đến việc quá trình học bị phân kỳ. Với learning rate quá nhỏ thì huấn luyện chậm, còn learning rate quá lớn thì bị phân kỳ. Để giải quyết vấn đề này ta sẽ sử dụng **warmup**: learning rate được tăng dần lên một mức trần nào đó, rồi giảm từ từ xuống cho đến khi kết thúc quá trình tối ưu.

Cách phổ biến nhất là tăng tuyến tính từ $\eta_{\text{start}}$ lên $\eta_0$ trong $T_w$ bước đầu:

$$
\eta_t = \eta_{\text{start}} + (\eta_0 - \eta_{\text{start}})\,\frac{t}{T_w}, \qquad 0 \le t \le T_w.
$$

Sau đó dùng một scheduler bất kỳ. Ghép với cosine thì phần giảm chỉ còn $T - T_w$ bước:

$$
\eta_t = \eta_T + \frac{\eta_0 - \eta_T}{2}\left(1 + \cos\frac{\pi (t - T_w)}{T - T_w}\right), \qquad T_w \le t \le T.
$$

Warmup thường được dùng khi train với batch lớn (Goyal và cộng sự, 2017) và khi train Transformer.

![Hình 2: bốn cách điều chỉnh learning rate trong 30 epoch, cùng η₀ = 0,3.](figures/lr-schedules.png)

## Gradient norm clipping

Đây là một thuật toán được đề xuất bởi Pascanu, Mikolov và Bengio trong bài báo [On the difficulty of training recurrent neural networks](https://arxiv.org/abs/1211.5063). Nó thu nhỏ gradient về một ngưỡng tối đa khi chuẩn L2 của gradient vượt quá ngưỡng này. Thuật toán giúp ngăn chặn hiện tượng bùng nổ gradient mà không thay đổi hướng của gradient.

1. Tính vector gradient toàn cục, gồm gradient của **mọi** tham số $\theta$ gộp lại, với $E$ là loss:

$$
\mathbf{g} \leftarrow \frac{\partial E}{\partial \theta}
$$

2. So chuẩn L2 của nó, $\|\mathbf{g}\|_2 = \sqrt{\sum_i g_i^2}$, với ngưỡng $c$ cho trước:

$$
\text{nếu } \|\mathbf{g}\|_2 \ge c: \qquad \mathbf{g} \leftarrow \frac{c}{\|\mathbf{g}\|_2}\,\mathbf{g}
$$

Hệ số $\frac{c}{\|\mathbf{g}\|_2}$ là một số dương nên hướng giữ nguyên, và độ dài mới đúng bằng $\frac{c}{\|\mathbf{g}\|_2}\cdot\|\mathbf{g}\|_2 = c$.

**Ví dụ.** $\mathbf{g} = (3, 4)$ có $\|\mathbf{g}\|_2 = 5$. Với $c = 1$ thì $\mathbf{g} \leftarrow \frac15(3, 4) = (0{,}6;\ 0{,}8)$.

## Dễ nhầm

- **Đơn vị của `T_max`** là số lần gọi `sched.step()`. Gọi sau mỗi batch thì $T$ là tổng số batch, gọi sau mỗi epoch thì là số epoch.
- **Cắt theo chuẩn khác cắt theo từng phần tử.** `clip_grad_value_` ép từng phần tử vào $[-c, c]$, với $(3, 4)$ và $c = 1$ sẽ ra $(1, 1)$, hướng bị thay đổi.
- Clipping chữa gradient bùng nổ (exploding), không giúp gì cho gradient biến mất (vanishing).
- Nếu bước nào gradient cũng bị cắt thì ngưỡng đang quá thấp, hoặc learning rate có vấn đề.
- Dùng mixed precision với `GradScaler` thì phải gọi `scaler.unscale_(opt)` trước khi cắt, nếu không là đang cắt gradient đã bị phóng to.

## Bài tiếp theo

Kiểm soát được bước đi rồi thì lo chuyện khác: loss trên tập train cứ giảm, còn tập val lại tăng. [Weight decay, early stopping và dropout](/blog/regularization/) chống lại điều đó.

## Tham khảo

- A. Zhang và cộng sự, *Dive into Deep Learning*, [Learning Rate Scheduling](https://classic.d2l.ai/chapter_optimization/lr-scheduler.html).
- P. Goyal và cộng sự, *Accurate, Large Minibatch SGD: Training ImageNet in 1 Hour*, 2017 (warmup).
- R. Pascanu, T. Mikolov, Y. Bengio, [*On the difficulty of training recurrent neural networks*](https://arxiv.org/abs/1211.5063), 2013 (clipping).
- Tài liệu PyTorch: `torch.optim.lr_scheduler`, `torch.nn.utils.clip_grad_norm_`.
