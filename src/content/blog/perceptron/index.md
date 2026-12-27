---
title: 'Perceptron: neuron đầu tiên và bài toán XOR'
date: '2026-12-27'
summary: Perceptron là gì, từng thành phần của nó làm gì, cách dùng nó mô phỏng phép AND và vì sao nó bó tay trước XOR.
lessons:
- perceptron
tags:
- neural network
- perceptron
- XOR
- pytorch
lang: vi
---

> **Bài này trả lời:** một neuron làm được gì, và vì sao một phép logic đơn giản như XOR lại đánh gục nó?
>
> **Nên đọc trước:** Tích vô hướng.

Perceptron là phần tử cơ bản nhất của một neural network. Nó nhận vào nhiều con số input và đưa ra quyết định bằng một con số binary output $\hat{y}$, thường được sử dụng trong bài toán phân loại nhị phân.

## Bài toán phân loại nhị phân

Để dễ hình dung thì chúng ta sẽ lấy ví dụ một bài toán phân loại nhị phân có 2 cụm dữ liệu đỏ, xanh nằm trên mặt phẳng Oxy. Nhiệm vụ của chúng ta là cần tìm một đường thẳng cắt ngang qua những điểm này sao cho phân định được ranh giới hoàn hảo giữa các điểm.

![Hình 1: hai cụm dữ liệu đỏ và xanh. Đường thẳng màu đen phân định hoàn hảo hai cụm, điểm mới rơi vào phía nào thì được đoán là màu của phía đó.](figures/perceptron-clusters.png)

Perceptron làm đúng việc này. Các bước chính của nó có thể được tóm tắt như sau:

1. Nhận vào một loạt các input và gán trọng số tương ứng.
2. Tính tổng và áp một cái ngưỡng (hàm kích hoạt mà chúng ta sẽ học sau).
3. Output là kết quả 0 hoặc 1.

![Hình 2: cấu tạo của một perceptron. Mỗi input nhân với một trọng số, cộng thêm bias b, rồi đi qua hàm bước để ra 0 hoặc 1.](figures/perceptron-diagram.png)

## Các thành phần của perceptron

**Input $x_1, x_2, \dots, x_n$.** Đây là những thuộc tính hoặc đặc trưng giúp perceptron đưa ra quyết định. Trong Hình 1, mỗi điểm có 2 input là hoành độ và tung độ của nó.

**Weights $w_1, w_2, \dots, w_n$.** Là những con số quyết định độ ảnh hưởng của từng input đầu vào, độ lớn $|w_i|$ càng lớn thì ảnh hưởng càng nhiều và ngược lại. Dấu của trọng số cũng có ý nghĩa: $w_i > 0$ thì $x_i$ tăng sẽ kéo output về phía 1, còn $w_i < 0$ thì kéo về phía 0.

**Bias $b$.** Là một hằng số được thêm vào để điều chỉnh ngưỡng quyết định, hiểu đơn giản thì nó cho phép đường ranh giới không bắt buộc phải đi qua gốc tọa độ.

**Tổng trọng số.** Nhân từng input với trọng số của nó, cộng hết lại rồi cộng thêm bias:

$$
z = \sum_{i=1}^{n} w_i x_i + b.
$$

Viết ở dạng ma trận thì gọn hơn. Xếp input và trọng số thành hai vector cột $\mathbf{x}, \mathbf{w} \in \mathbb{R}^n$, tổng ở trên chính là một tích vô hướng:

$$
z = \mathbf{w}^\top\mathbf{x} + b.
$$

**Hàm kích hoạt step (hàm bước).** So $z$ với 0 để ra quyết định cuối cùng:

$$
\hat{y} = \begin{cases} 1 & \text{nếu } z \ge 0 \\ 0 & \text{nếu } z < 0 \end{cases}
$$

Nhìn lại bias: $z \ge 0$ cũng có nghĩa là $\mathbf{w}^\top\mathbf{x} \ge -b$. Vậy $-b$ chính là cái ngưỡng mà tổng trọng số phải vượt qua thì perceptron mới "bật" lên 1.

## Vì sao perceptron là một đường thẳng

Perceptron đổi quyết định đúng tại chỗ $z = 0$. Với 2 input, tập các điểm đó là

$$
w_1 x_1 + w_2 x_2 + b = 0,
$$

đúng là phương trình của một **đường thẳng** trong mặt phẳng. Với nhiều input hơn thì nó là một siêu phẳng, tức là "mặt phẳng" trong không gian nhiều chiều.

- $\mathbf{w}$ vuông góc với đường thẳng và chỉ về phía được đoán là 1.
- $b$ dịch đường thẳng ra xa hoặc lại gần gốc tọa độ. Nếu $b = 0$ thì $(0, 0)$ luôn thỏa phương trình, tức là đường thẳng bị ghim vào gốc.

Tóm lại, một perceptron chỉ làm đúng một việc: **chia không gian làm hai bằng một nhát cắt thẳng**.

## Mô phỏng toán tử AND

Toán tử AND chỉ cho ra 1 khi cả hai input đều là 1. Mình chọn $w_1 = 1$, $w_2 = 1$, $b = -1{,}5$ và tính thử cả bốn trường hợp:

| $x_1$ | $x_2$ | $z = x_1 + x_2 - 1{,}5$ | $\hat{y}$ | AND |
|---|---|---|---|---|
| 0 | 0 | $-1{,}5$ | 0 | 0 |
| 0 | 1 | $-0{,}5$ | 0 | 0 |
| 1 | 0 | $-0{,}5$ | 0 | 0 |
| 1 | 1 | $0{,}5$ | 1 | 1 |

Khớp hết. Đường ranh giới là $x_1 + x_2 = 1{,}5$, nó nằm giữa điểm $(1, 1)$ và ba điểm còn lại:

![Hình 3: perceptron mô phỏng AND. Đường thẳng x1 + x2 = 1,5 tách điểm (1, 1) ra khỏi ba điểm còn lại. Mũi tên là vector w, vuông góc với đường thẳng và chỉ về phía được đoán là 1.](figures/perceptron-and.png)

Bộ trọng số này không phải duy nhất, có vô số đường thẳng khác cũng cắt được. Muốn có toán tử OR thì giữ nguyên hai trọng số và đổi $b = -0{,}5$: đường thẳng dịch về phía gốc tọa độ, chỉ còn $(0, 0)$ nằm ở phía 0.

## Trọng số lấy ở đâu ra

Ở trên mình chọn trọng số bằng tay. Với dữ liệu thật thì không ai chọn nổi, nên ta để máy tự sửa. Duyệt từng mẫu $\mathbf{x}$ có đáp án $y$, so với dự đoán $\hat{y}$ rồi cập nhật:

$$
\mathbf{w} \leftarrow \mathbf{w} + \eta\,(y - \hat{y})\,\mathbf{x}, \qquad b \leftarrow b + \eta\,(y - \hat{y}).
$$

$\eta$ là learning rate, quyết định mỗi lần sửa nhiều hay ít.

- Đoán đúng: $y - \hat{y} = 0$, không sửa gì.
- Đáng lẽ là 1 mà đoán 0: cộng thêm $\mathbf{x}$ vào $\mathbf{w}$, lần sau $z$ của mẫu này tăng lên.
- Đáng lẽ là 0 mà đoán 1: trừ bớt $\mathbf{x}$, lần sau $z$ giảm xuống.

Nếu tồn tại một đường thẳng chia đúng hai lớp (gọi là dữ liệu **tách được tuyến tính**) thì cách này chắc chắn dừng sau hữu hạn lần sửa. Nếu không tồn tại thì nó cứ sửa mãi, không bao giờ dừng.

## Bất cập của perceptron: XOR

Bất cập của perceptron là không thể biểu diễn mối quan hệ phi tuyến. Ví dụ kinh điển nhất là toán tử XOR: output là 1 khi hai input **khác nhau**.

| $x_1$ | $x_2$ | XOR |
|---|---|---|
| 0 | 0 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |

![Hình 4: bốn điểm của XOR và ba cách cắt thử. Hai điểm cùng màu nằm chéo nhau, nên cắt kiểu nào cũng có ít nhất một điểm nằm sai phía (khoanh tròn).](figures/perceptron-xor.png)

Không chỉ nhìn hình, ta chứng minh được bằng vài dòng. Giả sử có $w_1, w_2, b$ thỏa XOR:

$$\begin{aligned}
(0,0) \to 0 &: \quad b < 0 & (1) \\
(0,1) \to 1 &: \quad w_2 + b \ge 0 & (2) \\
(1,0) \to 1 &: \quad w_1 + b \ge 0 & (3) \\
(1,1) \to 0 &: \quad w_1 + w_2 + b < 0 & (4)
\end{aligned}$$

Cộng (2) và (3) được $w_1 + w_2 + 2b \ge 0$, suy ra $w_1 + w_2 + b \ge -b > 0$ theo (1). Điều này mâu thuẫn với (4). Vậy **không tồn tại** đường thẳng nào phân định XOR một cách hoàn hảo.

**Lối ra:** một perceptron là một đường thẳng, vậy ta dùng nhiều perceptron rồi ghép các đường lại. Đó chính là neural network ở bài sau.

## Code PyTorch

Các đoạn dưới đây nối tiếp nhau, chạy lần lượt từ trên xuống.

### Thư viện và kiểu dữ liệu

**PyTorch** (khi nạp thì gọi là `torch`) là thư viện deep learning dùng cho cả cụm bài này. Kiểu dữ liệu trung tâm là `Tensor`: mảng số nhiều chiều, giống `ndarray` của NumPy nhưng có thêm hai khả năng là chạy được trên GPU và tự tính đạo hàm. Bài này chưa cần tới hai khả năng đó, chỉ dùng tensor như mảng số.

```python
import torch

X = torch.tensor([[0., 0.], [0., 1.], [1., 0.], [1., 1.]])
print("shape:", X.shape, "| kiểu phần tử:", X.dtype)
```

Kết quả:

```text
shape: torch.Size([4, 2]) | kiểu phần tử: torch.float32
```

- `torch.tensor([...])`: đổi list của Python thành tensor. Mỗi ngoặc trong là một dòng, ở đây là một mẫu $(x_1, x_2)$.
- `.shape`: kích thước, 4 mẫu và 2 đặc trưng.
- `.dtype`: kiểu phần tử. PyTorch mặc định dùng `float32` cho số thực (NumPy là `float64`).

| Biến | Shape | Là gì |
|---|---|---|
| `X` | `(4, 2)` | bốn input của toán tử logic |
| `y` | `(4,)` | bốn đáp án, 0 hoặc 1 |
| `w` | `(2,)` | trọng số |
| `b` | `()` | bias, tensor chứa đúng một số |

### Perceptron mô phỏng AND

```python
def perceptron(X, w, b):
    z = X @ w + b
    return (z >= 0).float()

w = torch.tensor([1., 1.])
b = torch.tensor(-1.5)
print("z  =", (X @ w + b).tolist())
print("AND:", perceptron(X, w, b).tolist())
```

Kết quả:

```text
z  = [-1.5, -0.5, -0.5, 0.5]
AND: [0.0, 0.0, 0.0, 1.0]
```

- `X @ w`: ma trận `(4, 2)` nhân vector `(2,)` ra `(4,)`, tức là tổng trọng số của cả bốn mẫu cùng lúc.
- `z >= 0`: hàm step, ra `True`/`False`. `.float()` đổi thành 1.0/0.0.
- `.tolist()`: đổi về list của Python để in cho gọn.

### Cập nhật trọng số từ một mẫu

```python
w, b, lr = torch.zeros(2), torch.tensor(0.), 1.0
xi, yi = X[1], torch.tensor(0.)          # mẫu (0, 1), đáp án của AND là 0

pred = perceptron(xi, w, b)
w += lr * (yi - pred) * xi
b += lr * (yi - pred)
print("dự đoán:", pred.item(), "| w mới:", w, "| b mới:", b)
```

Kết quả:

```text
dự đoán: 1.0 | w mới: tensor([ 0., -1.]) | b mới: tensor(-1.)
```

- `torch.zeros(2)`: vector 2 số 0.
- `X[1]`: dòng thứ hai của `X` (đếm từ 0).
- `w += ...`: cộng thêm vào `w` hiện tại. Ở đây đoán 1 trong khi đáp án là 0, nên `yi - pred = -1` và `w` bị trừ đi `xi`.
- `.item()`: lấy con số ra khỏi tensor chỉ có một phần tử.

### Lặp lại cho tới khi không còn sai

Gói đúng các dòng trên vào hai vòng lặp:

```python
def train_perceptron(X, y, lr=1.0, max_epochs=1000):
    w, b = torch.zeros(X.shape[1]), torch.tensor(0.)
    for epoch in range(1, max_epochs + 1):
        errors = 0
        for xi, yi in zip(X, y):
            pred = perceptron(xi, w, b)
            w += lr * (yi - pred) * xi
            b += lr * (yi - pred)
            errors += int(pred != yi)
        if errors == 0:                  # một vòng không sai mẫu nào là xong
            return w, b, epoch
    return w, b, None                    # hết số vòng mà vẫn còn sai
```

- `lr=1.0`: giá trị mặc định, khi gọi hàm không ghi thì lấy số này.
- **epoch**: một lượt đi qua hết toàn bộ dữ liệu.
- `zip(X, y)`: ghép từng dòng của `X` với đáp án tương ứng trong `y`.
- `int(pred != yi)`: 1 nếu đoán sai, 0 nếu đúng.

### Thử trên AND, OR và XOR

```python
gates = {"AND": [0., 0., 0., 1.], "OR": [0., 1., 1., 1.], "XOR": [0., 1., 1., 0.]}

for name, y in gates.items():
    w, b, epoch = train_perceptron(X, torch.tensor(y))
    print(name, "dự đoán", perceptron(X, w, b).tolist(), "| số epoch:", epoch)
```

Kết quả:

```text
AND dự đoán [0.0, 0.0, 0.0, 1.0] | số epoch: 6
OR dự đoán [0.0, 1.0, 1.0, 1.0] | số epoch: 4
XOR dự đoán [1.0, 1.0, 0.0, 0.0] | số epoch: None
```

- `{tên: giá trị}`: kiểu `dict` của Python. `.items()` duyệt lần lượt từng cặp tên và giá trị.

AND và OR xong sau vài epoch. XOR in ra `None`, tức là chạy hết 1000 epoch mà **vẫn không hội tụ**, đúng như phần chứng minh.

## Dễ nhầm

- XOR không giải được **không phải** do train chưa đủ lâu hay learning rate sai. Lời giải không tồn tại.
- Đổi hàm step thành sigmoid cũng không cứu được: ranh giới vẫn là $z = 0$, vẫn là đường thẳng. Phải thêm lớp.
- Có sách viết hàm step với $z > 0$ thay vì $z \ge 0$. Hai cách chỉ khác nhau ở những điểm nằm đúng trên đường ranh giới.

## Bài tiếp theo

Neural network: nối nhiều perceptron thành nhiều lớp và giải quyết XOR.

## Tham khảo

- GeeksforGeeks, [What is Perceptron](https://www.geeksforgeeks.org/deep-learning/what-is-perceptron-the-simplest-artificial-neural-network/).
- F. Rosenblatt, *The Perceptron: A Probabilistic Model for Information Storage and Organization in the Brain*, 1958.
- M. Minsky, S. Papert, *Perceptrons*, 1969.
- Slide Cơ sở trí tuệ nhân tạo, bài 12 (Artificial Neural Networks), HCMUS.
- Code vẽ hình: `figures/perceptron_figures.py`.
