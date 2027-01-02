---
title: Forward pass và shape của từng tensor
date: '2026-12-27'
summary: Theo chân một batch ảnh đi qua mạng neural, ghi lại shape và số tham số ở từng bước, kèm các lỗi shape hay gặp.
lessons:
- forward-pass
tags:
- neural network
- forward pass
- shape
lang: vi
---

> **Bài này trả lời:** một batch ảnh đi qua MLP thì biến đổi thế nào ở từng bước, và làm sao tự viết ra shape mà không cần chạy code?
>
> **Nên đọc trước:** [Neural network](/blog/mlp/), [Phép nhân ma trận theo shape](/blog/vectors-and-matrices/).

Ở [bài trước](/blog/mlp/) ta đã biết một neural network gồm những lớp nào. Bài này cho dữ liệu đi qua các lớp đó, từ input tới output. Chiều đi này gọi là **forward pass**. Trọng tâm là shape, vì phần lớn lỗi khi mới viết mạng đều là sai shape.

## Quy ước

- $N$: batch size, tức là số mẫu đưa vào cùng lúc. $D$: số đặc trưng input. $H$: số neuron của hidden layer. $K$: số lớp cần phân loại.
- **Mỗi mẫu là một dòng**, nên chiều đầu tiên luôn là $N$ và không đổi từ đầu tới cuối mạng.
- $W^{(l)}$, $\mathbf{b}^{(l)}$: trọng số và bias của lớp $l$.

**Khác gì bài trước?** Bài trước viết $\mathbf{z} = W\mathbf{x} + \mathbf{b}$ cho **một** mẫu, với $\mathbf{x}$ là vector cột. Ở đây ta đưa cả $N$ mẫu vào cùng lúc, mỗi mẫu một dòng, nên công thức thành $Z = XW + \mathbf{b}$. Hai ma trận $W$ này là chuyển vị của nhau, còn phép tính thì như nhau.

## Thuật ngữ

**Tensor** là mảng số nhiều chiều, cách gọi chung cho mọi khối số trong mạng. **Shape** là độ dài của từng chiều, số chiều gọi là **rank** (hay `ndim`).

| Số chiều | Tên quen gọi | Ví dụ | Shape |
|---|---|---|---|
| 0 | số vô hướng (scalar) | giá trị loss | $()$ |
| 1 | vector | bias của một lớp | $(128)$ |
| 2 | ma trận | một batch đã duỗi | $(32, 784)$ |
| 3 | tensor 3 chiều | một ảnh màu | $(3, 32, 32)$ |
| 4 | tensor 4 chiều | một batch ảnh màu | $(32, 3, 32, 32)$ |

Trong toán và vật lý, tensor có định nghĩa chặt hơn (gắn với phép biến đổi tọa độ). Trong deep learning chỉ cần hiểu là mảng nhiều chiều.

- **Logit:** điểm số thô ở lớp cuối, trước khi qua softmax hoặc sigmoid. Nó âm dương tùy ý và các điểm của một mẫu không cần cộng lại bằng 1.
- **Training** là lúc mạng cập nhật trọng số. **Inference** là lúc dùng mạng đã train để dự đoán: chỉ chạy forward pass, không tính gradient.

## Một lớp fully connected

$$
\underset{(N \times H)}{Z} = \underset{(N \times D)}{X}\ \underset{(D \times H)}{W} + \underset{(H)}{\mathbf{b}}, \qquad \underset{(N \times H)}{A} = \phi(Z).
$$

- Phép nhân: $D$ ở giữa phải khớp và biến mất.
- Bias có shape $(H)$ được **broadcast**: cộng cùng một vector vào cả $N$ dòng.
- Hàm kích hoạt $\phi$ áp lên từng phần tử nên không đổi shape.
- Số tham số: $D \cdot H + H$. **Không phụ thuộc $N$.**

**Lưu ý với PyTorch:** `nn.Linear(D, H)` lưu `weight` với shape $(H, D)$, tức là chuyển vị so với công thức trên, và tính `x @ weight.T + bias`. Kết quả như nhau, chỉ khác cách cất giữ.

## Cả mạng, từng bước

MLP phân loại chữ số viết tay, $784 \to 128 \to 64 \to 10$, batch 32:

| Bước | Phép tính | Shape output | Số tham số |
|---|---|---|---|
| Input | ảnh xám | $(32, 1, 28, 28)$ | |
| Flatten | duỗi mỗi ảnh thành một dòng | $(32, 784)$ | 0 |
| Linear 1 | $Z^{(1)} = XW^{(1)} + \mathbf{b}^{(1)}$ | $(32, 128)$ | $784 \cdot 128 + 128 = 100\,480$ |
| ReLU | $A^{(1)} = \max(0, Z^{(1)})$ | $(32, 128)$ | 0 |
| Linear 2 | $Z^{(2)} = A^{(1)}W^{(2)} + \mathbf{b}^{(2)}$ | $(32, 64)$ | $128 \cdot 64 + 64 = 8\,256$ |
| ReLU | $A^{(2)} = \max(0, Z^{(2)})$ | $(32, 64)$ | 0 |
| Linear 3 | logits $= A^{(2)}W^{(3)} + \mathbf{b}^{(3)}$ | $(32, 10)$ | $64 \cdot 10 + 10 = 650$ |
| Loss | cross-entropy với nhãn $(32,)$ | $()$ | 0 |

Tổng cộng $109\,386$ tham số, hơn 90% nằm ở lớp đầu tiên vì nó nối thẳng với từng pixel. Đây là một lý do người ta chuyển sang CNN cho ảnh.

**Đổi sang ảnh màu thì sao?** Với ảnh CIFAR-10 cỡ $(3, 32, 32)$ thì chỉ `Linear 1` phải đổi: $D = 3 \cdot 32 \cdot 32 = 3072$, số tham số của nó tăng lên $3072 \cdot 128 + 128 = 393\,344$. Các lớp sau chỉ nhìn thấy output 128 chiều nên giữ nguyên.

![Hình 1: đường đi của một batch qua mạng. Số trong khung là shape của tensor, chữ trên mũi tên là phép tính.](figures/forward-shapes.png)

## Ví dụ tính tay

Một mẫu $\mathbf{x} = (1, 2)$, mạng $2 \to 2 \to 1$ với ReLU (viết theo quy ước mỗi mẫu một dòng):

$$
W^{(1)} = \begin{pmatrix} 1 & -1 \\ 0{,}5 & 1 \end{pmatrix},\ \mathbf{b}^{(1)} = (0, -2), \qquad W^{(2)} = \begin{pmatrix} 2 \\ 3 \end{pmatrix},\ b^{(2)} = 1.
$$

1. $\mathbf{z}^{(1)} = (1\cdot1 + 2\cdot0{,}5,\ 1\cdot(-1) + 2\cdot1) + (0, -2) = (2, 1) + (0, -2) = (2, -1)$.
2. $\mathbf{a}^{(1)} = \mathrm{ReLU}(2, -1) = (2, 0)$.
3. $\hat{y} = 2\cdot2 + 0\cdot3 + 1 = 5$.

Neuron ẩn thứ hai bị tắt với mẫu này, nên trọng số $3$ của nó không ảnh hưởng gì tới kết quả.

## Lỗi shape hay gặp

| Thông báo | Nguyên nhân thường gặp |
|---|---|
| `mat1 and mat2 shapes cannot be multiplied (896x28 and 784x128)` | quên `Flatten`: $896 = 32 \cdot 28$ |
| `... (32x3072 and 784x128)` | ảnh màu $3 \times 32 \times 32$ nhưng lớp đầu vẫn để $784$ |
| Không báo lỗi nhưng loss sai | $(N, 1)$ trừ $(N,)$ broadcast thành $(N, N)$ |

Trường hợp cuối nguy hiểm nhất vì code vẫn chạy bình thường. Ví dụ dự đoán có shape $(32, 1)$, nhãn có shape $(32,)$: mỗi dự đoán bị trừ với **mọi** nhãn, ra bảng $(32, 32)$ và loss là trung bình của 1024 cặp vô nghĩa. Sửa bằng `pred.squeeze(1)`. Hãy in shape của `pred` và `target` trước khi tính MSE.

## Dễ nhầm

- `x.view(-1, 784)` có thể âm thầm trộn các mẫu nếu số đặc trưng sai. `x.flatten(1)` an toàn hơn vì luôn giữ chiều $N$.
- Batch size không nằm trong kiến trúc mạng. Cùng một mô hình chạy được với $N = 1$ hay $N = 512$.

## Bài tiếp theo

Bước $\phi$ mới chỉ được nhắc qua. [Bài sau](/blog/activations/) so các hàm kích hoạt với nhau.

## Tham khảo

- Tài liệu PyTorch: `torch.nn.Linear`, `torch.nn.Flatten`.
