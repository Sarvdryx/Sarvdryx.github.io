---
title: Gradient accumulation và gradient checkpointing
date: '2026-12-28'
summary: 'Hai cách giảm bộ nhớ GPU khi train: chia batch thành nhiều phần nhỏ, và tính lại activation thay vì lưu hết.'
lessons:
- grad-accumulation
tags:
- bộ nhớ GPU
- gradient accumulation
- checkpointing
lang: vi
---

> **Bài này trả lời:** khi GPU không đủ bộ nhớ cho batch size mong muốn thì có những cách nào để train?
>
> **Nên đọc trước:** [Gradient descent và mini-batch SGD](/blog/gradient-descent/), [Backpropagation](/blog/backpropagation/), [Normalization](/blog/normalization/).

## Bộ nhớ GPU khi train

Ở bài [Backpropagation](/blog/backpropagation/) ta đã thấy chiều về cần dùng lại các giá trị trung gian của chiều đi. Các giá trị này, gọi là **activation**, phải nằm trong bộ nhớ từ lúc forward cho tới khi backward xong. Với mô hình có $P$ tham số, GPU cần lưu:

| Thành phần | Số giá trị cần lưu | Phụ thuộc batch size |
|---|---|---|
| Trọng số | $P$ | không |
| Gradient | $P$ | không |
| Trạng thái của Adam ($\mathbf{m}$ và $\mathbf{s}$) | $2P$ | không |
| Activation | tổng output của các lớp | tỉ lệ thuận |

Xét một mạng có 16 lớp tích chập, mỗi lớp cho ra 64 kênh, kernel $3 \times 3$, ảnh đầu vào cỡ $512 \times 512$ và kích thước này giữ nguyên qua các lớp. Mỗi số `float32` chiếm 4 byte, nên activation của một lớp với một ảnh là

$$
512 \cdot 512 \cdot 64 \cdot 4 \text{ byte} = 64 \text{ MB}.
$$

Cả 16 lớp cần $16 \cdot 64 \text{ MB} = 1$ GB cho mỗi ảnh. Trong khi đó mỗi lớp chỉ có khoảng $3 \cdot 3 \cdot 64 \cdot 64 \approx 37\,000$ trọng số, cả mạng chưa tới 3 MB. Gần như toàn bộ bộ nhớ là activation.

Muốn train với batch 32 thì cần 32 GB, còn GPU trong ví dụ này chỉ có 16 GB. Phần còn lại của bài tìm cách train mạng này trên GPU đó.

## Gradient accumulation

Cách đơn giản nhất là giảm batch size xuống 8, khi đó activation chỉ còn 8 GB. Tuy nhiên, theo bài [Gradient descent và mini-batch SGD](/blog/gradient-descent/), độ lệch chuẩn của gradient tỉ lệ với $1/\sqrt{B}$, nên batch 8 cho gradient nhiễu gấp đôi so với batch 32. Ta muốn giữ gradient của batch 32 mà mỗi lần chỉ đưa 8 ảnh vào GPU.

Gradient của batch $\mathcal{B}$ gồm $B$ mẫu là trung bình gradient của từng mẫu. Chia $\mathcal{B}$ thành $K$ phần bằng nhau $\mathcal{B}_1, \dots, \mathcal{B}_K$, mỗi phần có $B/K$ mẫu và gọi là một **micro-batch**:

$$
\mathbf{g} = \frac{1}{B}\sum_{i \in \mathcal{B}} \nabla \ell_i = \frac{1}{B}\sum_{k=1}^{K}\sum_{i \in \mathcal{B}_k} \nabla \ell_i = \frac{1}{K}\sum_{k=1}^{K}\underbrace{\left(\frac{K}{B}\sum_{i \in \mathcal{B}_k}\nabla \ell_i\right)}_{\mathbf{g}_k}.
$$

$\mathbf{g}_k$ là gradient tính trên riêng micro-batch thứ $k$. Như vậy gradient của batch lớn bằng trung bình gradient của các micro-batch, và các $\mathbf{g}_k$ có thể tính lần lượt. **Gradient accumulation** làm đúng như vậy:

1. Forward và backward micro-batch thứ $k$ với loss đã chia cho $K$. PyTorch cộng $\mathbf{g}_k / K$ vào `.grad`, sau đó activation của micro-batch này được giải phóng.
2. Lặp lại cho đủ $K$ micro-batch. Lúc này `.grad` bằng $\mathbf{g}$.
3. Cập nhật trọng số một lần, rồi xóa `.grad`.

Với mạng ở trên, chọn micro-batch 8 ảnh và $K = 4$ thì cần 8 GB activation và thu được đúng gradient của batch 32. Số phép tính không thay đổi, nên cách này tiết kiệm bộ nhớ chứ không làm quá trình train nhanh hơn.

### Trường hợp có BatchNorm

Đẳng thức trên đúng khi loss của mỗi mẫu chỉ phụ thuộc vào mẫu đó. BatchNorm không thỏa điều kiện này, vì $\mu$ và $\sigma$ được tính trên các ảnh đi cùng nhau trong một lần forward, tức là trên 8 ảnh của micro-batch chứ không phải 32 ảnh. Gradient thu được vì vậy khác với gradient của batch 32. Khi micro-batch nhỏ, nên thay BatchNorm bằng GroupNorm hoặc LayerNorm, hai loại này tính $\mu$ và $\sigma$ trên từng ảnh nên đẳng thức vẫn đúng.

## Gradient checkpointing

Gradient accumulation giảm bộ nhớ bằng cách giảm số ảnh trong mỗi lần forward, nên mức thấp nhất là một ảnh. Giả sử ảnh đầu vào bây giờ là $2048 \times 2048$. Số điểm ảnh tăng 16 lần, activation của một ảnh tăng từ 1 GB lên 16 GB. Micro-batch chỉ có một ảnh cũng không vừa GPU 16 GB, vì còn phải chứa trọng số và các thành phần khác. Lúc này cần giảm lượng activation của chính một ảnh.

Activation của lớp nào cũng có thể tính lại được nếu biết activation của một lớp phía trước nó. **Gradient checkpointing** dựa vào điều này: chia mạng thành $s$ đoạn, trong chiều đi chỉ lưu input của mỗi đoạn (gọi là checkpoint) và bỏ các activation bên trong. Khi backward tới đoạn nào thì chạy lại forward của đoạn đó từ checkpoint để có đủ activation, tính gradient, rồi bỏ chúng đi và chuyển sang đoạn trước.

![Hình 1: mạng 9 lớp chia thành 3 đoạn. Ô đậm là activation được lưu sau chiều đi, ô nét đứt là activation được tính lại khi backward. Trong PyTorch, đoạn cuối được lưu đầy đủ vì nó được backward ngay sau chiều đi.](figures/checkpointing.png)

### Chọn số đoạn

Với mạng $n$ lớp chia thành $s$ đoạn đều nhau, tại mỗi thời điểm cần lưu $s$ checkpoint và activation của một đoạn gồm $n/s$ lớp. Số activation cần lưu là

$$
M(s) \approx s + \frac{n}{s}.
$$

Cho đạo hàm bằng $0$:

$$
M'(s) = 1 - \frac{n}{s^2} = 0 \iff s = \sqrt{n}, \qquad M(\sqrt{n}) = 2\sqrt{n}.
$$

Số activation giảm từ $n$ xuống khoảng $2\sqrt{n}$. Với mạng 16 lớp ở trên, chọn $s = 4$ thì cần lưu khoảng $4 + 4 = 8$ activation thay vì 16. Một ảnh $2048 \times 2048$ cần khoảng 8 GB và vừa với GPU 16 GB.

### Chi phí tính toán

Mỗi lớp phải forward thêm một lần. Gọi $F$ là thời gian forward, backward thường mất khoảng $2F$. Một bước train bình thường mất $F + 2F = 3F$, còn khi dùng checkpointing mất khoảng $4F$, tức là chậm hơn khoảng một phần ba. Các activation tính lại giống với lần đầu nên gradient không thay đổi.

## Kết hợp hai kỹ thuật

| | Gradient accumulation | Gradient checkpointing |
|---|---|---|
| Cách giảm bộ nhớ | ít ảnh hơn trong mỗi lần forward | lưu ít activation hơn cho mỗi ảnh |
| Thời gian xử lý mỗi ảnh | gần như không đổi | tăng khoảng 1/3 |
| Gradient so với batch lớn | bằng nhau nếu không có BatchNorm | không đổi |
| Giới hạn | micro-batch ít nhất một ảnh | số activation khoảng $2\sqrt{n}$ |

Hai kỹ thuật tác động lên hai yếu tố khác nhau nên dùng chung được. Với ảnh $2048 \times 2048$, checkpointing giúp một ảnh vừa bộ nhớ, sau đó gradient accumulation với $K = 32$ cho gradient tương đương batch 32.

Khi thiếu bộ nhớ, thường thử mixed precision trước. Kỹ thuật này lưu phần lớn activation bằng số 16 bit nên giảm được gần một nửa bộ nhớ activation và thường chạy nhanh hơn. Nếu vẫn thiếu thì dùng gradient accumulation, và dùng checkpointing khi một ảnh cũng không vừa.

## Dễ nhầm

- Quên chia loss cho $K$ thì gradient lớn gấp $K$ lần. Với SGD, điều này tương đương với learning rate gấp $K$ lần.
- Gradient clipping và `scheduler.step()` cũng chỉ gọi sau mỗi $K$ micro-batch. Tổng số bước của scheduler là số micro-batch chia cho $K$.
- Khi số micro-batch trong một epoch không chia hết cho $K$, phần dư cuối epoch cần được cập nhật riêng hoặc bỏ đi, nếu không gradient của nó sẽ lẫn sang epoch sau.
- Checkpoint trong bài này là activation được giữ lại trong bộ nhớ, khác với checkpoint là file lưu trọng số của mô hình.
- Khi forward lại, dropout phải tắt đúng các neuron như lần đầu. `torch.utils.checkpoint` mặc định lưu và khôi phục trạng thái ngẫu nhiên nên đảm bảo được điều này.

## Bài tiếp theo

Các bài vừa rồi dùng mạng fully connected cho gọn. Với ảnh, người ta dùng [mạng tích chập (CNN)](/blog/convolutional-networks/), là loại mạng trong ví dụ về bộ nhớ ở đầu bài.

## Tham khảo

- T. Chen và cộng sự, *Training Deep Nets with Sublinear Memory Cost*, 2016.
- Tài liệu PyTorch: `torch.utils.checkpoint`.
