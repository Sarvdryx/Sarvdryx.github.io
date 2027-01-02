---
title: Entropy, cross-entropy và KL divergence
date: '2026-12-27'
summary: Entropy đo độ bất ngờ của một phân phối, cross-entropy và KL divergence đo hai phân phối lệch nhau bao nhiêu, và vì sao chúng trở thành hàm loss.
lessons:
- entropy-kl
tags:
- xác suất
- entropy
- cross-entropy
- KL divergence
lang: vi
---

> **Bài này trả lời:** làm sao đo độ bất ngờ của một phân phối, và hai phân phối lệch nhau bao nhiêu?
>
> **Nên đọc trước:** [Xác suất căn bản](/blog/probability-basics/), [MLE](/blog/mle/).

Lưu ý: Trong bài này mình chỉ đề cập lượng thông tin vừa đủ để mọi người nắm về lý thuyết thông tin được áp dụng trong huấn luyện mô hình.

## Entropy

Là một độ đo để định lượng lượng thông tin hay độ bất ngờ / không chắc chắn của thông tin. Từ này có nhiều nghĩa như độ bất định, độ hỗn loạn,... của thông tin nhưng entropy vẫn thường được giữ nguyên, không dịch.

### Độ bất ngờ

Lấy một ví dụ như thời tiết hiện tại ở Sài Gòn (27/12/2026). Xác suất của ngày nắng là 100%, mưa là 0%. Theo trực giác, mỗi sáng thức dậy ta đều thấy trời sẽ nắng chói chang. Như vậy, độ bất ngờ của chúng ta với thời tiết gần như là 0 vì nó rất dễ đoán.

Đến với trường hợp 70% trời nắng, 30% trời mưa. Trời nắng có khả năng xuất hiện nhiều hơn nhưng đôi khi sẽ xảy ra mưa, lúc này độ bất ngờ về lượng thông tin của ta sẽ cao hơn trường hợp trước.

### Mã hóa bằng bit

Để dễ dàng biểu diễn và lưu trữ, ta sẽ chọn quy ước về bit để thuận tiện. Ví dụ như một đài khí tượng cần gửi thông tin về thời tiết đi, lúc đó ta chỉ cần quy ước 0 là mưa, 1 là nắng.

Tuy nhiên, không phải chúng ta muốn mã hóa kiểu gì cũng được mà phải có sự tính toán để tối ưu bộ nhớ. Việc tính kích cỡ mã hóa trung bình sẽ giúp ta biết bảng mã nào tốt hơn:

$$
\text{AverageBit} = p_1 n_1 + p_2 n_2 + \dots + p_k n_k = \sum_{i=1}^{k} p_i n_i
$$

với $n_i$ là số bit dùng để mã hóa tín hiệu có xác suất $p_i$.

**Ví dụ.** Đài khí tượng giờ phải báo 4 loại thời tiết. So hai bảng mã:

| Thời tiết | Xác suất $p_i$ | Bảng mã A | Bảng mã B |
|---|---|---|---|
| Nắng | $1/2$ | `00` | `0` |
| Nhiều mây | $1/4$ | `01` | `10` |
| Mưa | $1/8$ | `10` | `110` |
| Bão | $1/8$ | `11` | `111` |

- Bảng A: tín hiệu nào cũng tốn 2 bit, trung bình là 2 bit.
- Bảng B: $\frac12\cdot1 + \frac14\cdot2 + \frac18\cdot3 + \frac18\cdot3 = 1{,}75$ bit.

Bảng B tốt hơn, nhờ ý tưởng rất đơn giản: **cái gì hay xảy ra thì dùng mã ngắn, cái gì hiếm thì dùng mã dài**. (Bảng B vẫn giải mã được mà không cần dấu cách, vì không mã nào là phần đầu của mã khác.)

### Công thức entropy

Vậy số bit tốt nhất cho mỗi tín hiệu là bao nhiêu? Nhìn lại bảng B: xác suất $\frac12, \frac14, \frac18$ ứng với 1, 2, 3 bit, tức là

$$
n_i = \log_2\frac{1}{p_i} = -\log_2 p_i.
$$

Con số này cũng chính là **độ bất ngờ** của một sự kiện: chắc chắn xảy ra ($p_i = 1$) thì bằng 0, càng hiếm thì càng lớn. Thay vào công thức AverageBit, ta có công thức entropy quen thuộc:

$$
\boxed{H(P) = \sum_{i=1}^{k} p_i n_i = -\sum_{i=1}^{k} p_i \log_2 p_i}
$$

Đọc là: entropy là **độ bất ngờ trung bình**, và cũng là số bit trung bình ít nhất cần dùng. Không bảng mã nào giải mã được mà lại tốn ít hơn $H(P)$. Quy ước $0\log_2 0 = 0$.

Quay lại hai trường hợp thời tiết ở đầu bài:

- 100% nắng: $H = -1\cdot\log_2 1 = 0$ bit. Đã biết trước rồi thì không cần gửi gì cả.
- 70% nắng, 30% mưa: $H = -0{,}7\log_2 0{,}7 - 0{,}3\log_2 0{,}3 \approx 0{,}360 + 0{,}521 = 0{,}881$ bit.

Entropy lớn nhất khi mọi khả năng ngang nhau, lúc đó khó đoán nhất. Với $k$ khả năng thì $0 \le H(P) \le \log_2 k$.

![Hình 1: trái là entropy của thời tiết hai trạng thái theo xác suất trời nắng, cao nhất khi 50/50. Phải là loss cross-entropy theo xác suất mô hình gán cho lớp đúng: tự tin mà sai thì bị phạt rất nặng.](figures/entropy-curves.png)

Trong thực tế ta có thể chọn cơ số cho log tùy ý như $e$ hoặc 10. Đổi cơ số chỉ nhân kết quả với một hằng số, đơn vị cũng đổi tên theo: cơ số 2 là **bit**, cơ số $e$ là **nat**. Deep learning dùng cơ số $e$.

## Cross-entropy

Trong phần trước ta đã biết được rằng với một phân phối cho trước thì chúng ta sẽ luôn tính được entropy dễ dàng. Tuy nhiên trong thực tế có nhiều hiện tượng khó đoán hơn. Các phân phối mà ta thu được từ quá khứ chỉ là xấp xỉ gần đúng của tương lai.

Gọi $P$ là phân phối thật, $Q$ là phân phối mà ta tin (dự đoán). Ta thiết kế bảng mã theo $Q$, nên mỗi tín hiệu tốn $-\log_2 q_i$ bit. Nhưng tín hiệu lại xuất hiện theo $P$, nên số bit trung bình thật sự phải trả là

$$
\boxed{H(P, Q) = -\sum_{i=1}^{k} p_i \log_2 q_i}
$$

Đúng như cái tên của nó ("cross" là bắt chéo), cross-entropy được hiểu theo một cách phong phanh là độ đo tính bất ngờ giữa hai phân phối dữ liệu với nhau: ta tin $Q$ nhưng thực tế diễn ra theo $P$. Với cùng một $P$, con số càng thấp nghĩa là 2 phân phối càng giống với nhau. Thấp nhất là khi $Q = P$, và lúc đó nó bằng đúng entropy $H(P)$ chứ không phải bằng 0.

**Ví dụ.** Thời tiết thật là $P = (0{,}7;\ 0{,}3)$ cho nắng và mưa.

- Đài A đoán $Q = (0{,}5;\ 0{,}5)$: $H(P, Q) = -0{,}7\log_2 0{,}5 - 0{,}3\log_2 0{,}5 = 1$ bit.
- Đài B đoán $Q = (0{,}2;\ 0{,}8)$: $H(P, Q) = -0{,}7\log_2 0{,}2 - 0{,}3\log_2 0{,}8 \approx 1{,}722$ bit.

Đài B đoán lệch nhiều hơn nên cross-entropy cao hơn. Cả hai đều cao hơn $H(P) \approx 0{,}881$ bit.

## KL divergence

**Cái tên nghĩa là gì?** KL là viết tắt của **Kullback–Leibler**, tên hai nhà toán học Solomon Kullback và Richard Leibler, những người giới thiệu đại lượng này năm 1951. **Divergence** nghĩa là sự phân kỳ, tức là mức độ tách xa nhau. Vậy KL divergence là "độ tách xa nhau của hai phân phối, theo Kullback và Leibler". Người ta tránh dùng chữ distance (khoảng cách) vì nó không đối xứng, lát nữa ta sẽ thấy. Tên khác của nó là relative entropy (entropy tương đối).

Khi đã rành về 2 khái niệm phía trên, KL divergence sẽ rất dễ hình dung. Nó chính là lượng bit dư thừa khi ta mã hóa theo phân phối $Q$ thay vì $P$, dùng để đo tổn thất khi xấp xỉ một phân phối $P$ dựa vào phân phối $Q$:

$$
\begin{aligned} D_{\mathrm{KL}}(P \,\|\, Q) &= H(P, Q) - H(P) \\ &= -\sum_{i=1}^{k} p_i\log_2 q_i + \sum_{i=1}^{k} p_i\log_2 p_i \\ &= \sum_{i=1}^{k} p_i\log_2\frac{p_i}{q_i} \end{aligned}
$$

**Ví dụ.** Với hai đài khí tượng ở trên: đài A dư $1 - 0{,}881 = 0{,}119$ bit, đài B dư $1{,}722 - 0{,}881 = 0{,}841$ bit cho mỗi bản tin.

Tính chất:

- $D_{\mathrm{KL}}(P \,\|\, Q) \ge 0$, và bằng 0 khi và chỉ khi $P = Q$. Không thể tiết kiệm hơn bảng mã tối ưu.
- **Không đối xứng:** nói chung $D_{\mathrm{KL}}(P \,\|\, Q) \neq D_{\mathrm{KL}}(Q \,\|\, P)$. Với đài A, chiều ngược lại cho $0{,}126$ bit chứ không phải $0{,}119$.
- Bằng $+\infty$ nếu có tín hiệu mà $p_i > 0$ nhưng $q_i = 0$: ta tin chắc chuyện đó không bao giờ xảy ra, vậy mà nó xảy ra.

## Áp dụng vào huấn luyện mô hình

**Cross-entropy làm hàm loss.** Trong bài toán phân loại, $P$ là nhãn và $Q$ là xác suất mô hình dự đoán. Nhãn là one-hot (lớp đúng bằng 1, còn lại bằng 0) nên mọi số hạng đều mất, trừ lớp đúng:

$$
H(P, Q) = -\log q_{\text{lớp đúng}}.
$$

Đây đúng là loss đã suy ra từ [MLE](/blog/mle/#từ-mle-ra-các-hàm-loss). Hai con đường gặp nhau ở cùng một công thức.

**Vì sao dùng cross-entropy mà không dùng KL?** Viết lại công thức ở phần trước:

$$
H(P, Q) = H(P) + D_{\mathrm{KL}}(P \,\|\, Q).
$$

Khi huấn luyện, $P$ là dữ liệu nên $H(P)$ là hằng số, mô hình không thay đổi được. Vậy cực tiểu cross-entropy cũng là cực tiểu KL, mà cross-entropy thì tính gọn hơn. Với nhãn one-hot thì $H(P) = 0$, hai đại lượng bằng nhau luôn.

**Gặp lại ở những chỗ khác:**

- **KL divergence:** knowledge distillation (kéo output của mô hình nhỏ về gần mô hình lớn), VAE (kéo phân phối ẩn về Gaussian chuẩn).
- **Entropy:** đo độ không chắc chắn của dự đoán, chọn điểm chia trong decision tree.
- **Perplexity** của mô hình ngôn ngữ là $e^{\text{cross-entropy}}$ (tính theo nat), đọc nôm na là mô hình đang phân vân giữa bao nhiêu từ.

## Dễ nhầm

- Thứ tự quan trọng: trong $H(P, Q)$ thì $P$ là nhãn, $Q$ là dự đoán. Đảo lại sẽ có $\log 0$.
- Cross-entropy thấp nhất là bằng $H(P)$, không nhất thiết bằng 0. Chỉ khi nhãn là one-hot thì mức thấp nhất mới là 0.
- `torch.nn.functional.kl_div(input, target)` tính $D_{\mathrm{KL}}(\text{target} \,\|\, \text{input})$ và yêu cầu `input` là **log**-xác suất. Rất dễ truyền sai.

## Bài tiếp theo

Đã đủ toán để vào mạng neural. Bắt đầu từ đơn vị nhỏ nhất: [perceptron](/blog/perceptron/).

## Tham khảo

- Viblo, [Entropy, Cross Entropy và KL Divergence](https://viblo.asia/p/entropy-cross-entropy-va-kl-divergence-naQZRMRXKvx).
- C. E. Shannon, *A Mathematical Theory of Communication*, 1948.
- S. Kullback, R. A. Leibler, *On Information and Sufficiency*, 1951.
- I. Goodfellow, Y. Bengio, A. Courville, *Deep Learning*, mục 3.13.
