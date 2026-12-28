---
title: Phép biến đổi Karhunen-Loève trên ảnh
date: '2026-12-28'
summary: 'KLT là PCA áp dụng lên ảnh: công thức, thuật toán trên các khối 8×8, ảnh cơ sở, nén bằng cách giữ ít hệ số, khử nhiễu và so sánh với DCT.'
lessons:
- klt
tags:
- xử lý ảnh
- karhunen-loeve
- PCA
- DCT
lang: vi
---

> **Bài này trả lời:** làm sao biểu diễn một ảnh bằng ít con số nhất mà vẫn gần với ảnh gốc?
>
> **Nên đọc trước:** PCA, Ảnh số.

## Phép biến đổi Karhunen-Loève

**Phép biến đổi Karhunen-Loève** (KLT) là PCA áp dụng lên ảnh. Nó đổi các giá trị pixel sang một hệ trục mới, trong đó phần lớn thông tin dồn vào vài trục đầu tiên.

KLT dùng để nén ảnh, bằng cách chỉ lưu hệ số của vài trục đầu, và để khử nhiễu, bằng cách bỏ các trục sau vốn chứa phần lớn nhiễu.

Việc này làm được vì các pixel cạnh nhau thường có giá trị gần bằng nhau. Trên ảnh `camera`, hệ số tương quan giữa hai pixel kề nhau theo chiều ngang là $0{,}978$. Biết một pixel là gần như đoán được pixel bên cạnh, nên lưu riêng cả hai là dư thừa.

![Hình 1: mỗi chấm là một cặp pixel kề nhau trên ảnh camera, giá trị pixel trái ở trục ngang và pixel phải ở trục dọc. Các chấm nằm dọc theo đường chéo, nên trục thứ nhất của KLT mang gần hết thông tin.](figures/klt-pairs.png)

## Công thức biến đổi

Cho các vector $\mathbf{x} \in \mathbb{R}^n$ có trung bình $\boldsymbol\mu$ và ma trận hiệp phương sai $C$. Gọi $\mathbf{a}_1, \dots, \mathbf{a}_n$ là các vector riêng của $C$, có độ dài $1$ và vuông góc với nhau, xếp theo trị riêng giảm dần $\lambda_1 \ge \lambda_2 \ge \dots \ge \lambda_n$. Hệ số của $\mathbf{x}$ trên trục thứ $i$ là

$$
y_i = \mathbf{a}_i^\top(\mathbf{x} - \boldsymbol\mu).
$$

Dựng lại $\mathbf{x}$ từ $m$ hệ số đầu:

$$
\hat{\mathbf{x}} = \boldsymbol\mu + \sum_{i=1}^{m} y_i\,\mathbf{a}_i.
$$

Với $m = n$ thì $\hat{\mathbf{x}} = \mathbf{x}$. Với $m < n$, trung bình của bình phương sai lệch bằng tổng các trị riêng của những trục bị bỏ:

$$
E\big[\|\mathbf{x} - \hat{\mathbf{x}}\|^2\big] = \lambda_{m+1} + \dots + \lambda_n.
$$

Không có hệ trục trực chuẩn nào cho sai lệch nhỏ hơn với cùng $m$. Hai kết quả này được chứng minh trong bài PCA.

**Ví dụ.** Mỗi vector gồm hai pixel kề nhau, với

$$
\boldsymbol\mu = \begin{bmatrix} 100 \\ 100 \end{bmatrix}, \qquad C = \begin{bmatrix} 100 & 90 \\ 90 & 100 \end{bmatrix}.
$$

Trị riêng là $\lambda_1 = 190$, $\lambda_2 = 10$, ứng với $\mathbf{a}_1 = \frac{1}{\sqrt2}(1, 1)^\top$ và $\mathbf{a}_2 = \frac{1}{\sqrt2}(1, -1)^\top$. Trục thứ nhất đo độ sáng chung của hai pixel và chiếm $190/200 = 95\%$ tổng phương sai. Trục thứ hai đo chênh lệch giữa chúng.

Cặp pixel $\mathbf{x} = (120, 110)^\top$ có $\mathbf{x} - \boldsymbol\mu = (20, 10)^\top$, nên

$$
y_1 = \frac{20 + 10}{\sqrt2} \approx 21{,}2, \qquad y_2 = \frac{20 - 10}{\sqrt2} \approx 7{,}1.
$$

Nếu chỉ lưu $y_1$, cặp pixel dựng lại là $\hat{\mathbf{x}} = (100, 100)^\top + 21{,}2 \cdot \frac{1}{\sqrt2}(1, 1)^\top = (115, 115)^\top$. Ta dùng một số thay cho hai số và mỗi pixel lệch $5$ mức.

## KLT trên các khối của ảnh

Để áp dụng cho ảnh, ta cắt ảnh thành các **khối** $8 \times 8$ và coi mỗi khối là một vector $n = 64$ chiều. Ảnh $512 \times 512$ cho $64 \times 64 = 4096$ khối, đủ để tính trung bình và ma trận hiệp phương sai.

### Thuật toán KLT

1. Cắt ảnh thành các khối $8 \times 8$ không chồng nhau, duỗi mỗi khối thành một vector 64 số.
2. Tính vector trung bình $\boldsymbol\mu$ và ma trận hiệp phương sai $C$ cỡ $64 \times 64$ của các vector này.
3. Tính trị riêng và vector riêng của $C$, xếp theo trị riêng giảm dần.
4. Với mỗi khối, tính $m$ hệ số đầu $y_1, \dots, y_m$.
5. Khi cần xem ảnh, dựng lại từng khối từ $m$ hệ số rồi ghép các khối về vị trí cũ.

### Ảnh cơ sở

Mỗi vector riêng $\mathbf{a}_i$ có 64 số, xếp lại thành $8 \times 8$ thì được một **ảnh cơ sở**. Mỗi khối của ảnh bằng khối trung bình cộng với tổng của 64 ảnh cơ sở, ảnh thứ $i$ nhân với hệ số $y_i$.

![Hình 2: trái, 64 ảnh cơ sở tính từ ảnh camera, xếp theo trị riêng giảm dần từ trái sang phải, từ trên xuống. Phải, các trị riêng trên thang log.](figures/klt-basis.png)

Ảnh cơ sở đầu tiên gần như phẳng, ứng với độ sáng chung của khối. Các ảnh tiếp theo là chuyển sáng tối chậm theo chiều ngang và chiều dọc, càng về sau hoa văn càng mịn. Trị riêng giảm rất nhanh: $\lambda_1$ chiếm $93{,}1\%$ tổng, bốn trị riêng đầu chiếm $97{,}1\%$.

## Nén ảnh

Để nén, mỗi khối chỉ lưu $m$ hệ số thay cho 64 giá trị pixel. Sai lệch bình phương trung bình trên mỗi pixel (MSE) bằng sai lệch của một khối chia cho 64:

$$
\mathrm{MSE} = \frac{1}{64}\big(\lambda_{m+1} + \dots + \lambda_{64}\big).
$$

| $m$ | 1 | 4 | 8 | 16 |
|---|---|---|---|---|
| Số hệ số so với số pixel | 1/64 | 1/16 | 1/8 | 1/4 |
| MSE | $373{,}5$ | $154{,}6$ | $91{,}1$ | $52{,}1$ |
| PSNR (dB) | $22{,}4$ | $26{,}3$ | $28{,}6$ | $31{,}0$ |

MSE đo trên ảnh dựng lại trùng với giá trị tính từ công thức. PSNR được định nghĩa ở bài Lọc không gian, càng lớn thì ảnh càng gần ảnh gốc.

![Hình 3: vùng ảnh gốc và ảnh dựng lại khi mỗi khối giữ 1, 4, 8 và 16 hệ số.](figures/klt-reconstruct.png)

Với $m = 1$, mỗi khối gần như chỉ có một màu. Với $m = 16$, ảnh đã khá gần bản gốc. Để giải nén còn phải lưu thêm $\boldsymbol\mu$ và $m$ ảnh cơ sở, nên tỉ lệ nén thật thấp hơn tỉ lệ số hệ số trong bảng.

## Khử nhiễu

Nhiễu ngẫu nhiên có phương sai $\sigma_n^2$ làm mọi trị riêng tăng thêm cùng một lượng $\sigma_n^2$, tức là nó chia đều cho 64 trục. Thông tin của ảnh lại dồn vào vài trục đầu. Bỏ các trục sau sẽ mất nhiều nhiễu và chỉ mất ít thông tin.

Cách làm giống hệt nén ảnh, chỉ khác là các khối lấy từ ảnh nhiễu. Kết quả trên ảnh `camera` có nhiễu $\sigma_n = 20$:

| $m$ | chưa lọc | 1 | 4 | 8 | 16 | 32 |
|---|---|---|---|---|---|---|
| PSNR (dB) | $22{,}4$ | $22{,}3$ | $25{,}6$ | $26{,}7$ | $26{,}3$ | $24{,}6$ |

![Hình 4: ảnh nhiễu và kết quả khử nhiễu khi giữ 1, 8 và 32 hệ số.](figures/klt-denoise.png)

Giữ quá ít hệ số thì mất chi tiết, giữ quá nhiều thì nhiễu quay lại. Ở đây $m = 8$ cho kết quả tốt nhất, $26{,}7$ dB, vẫn thấp hơn $28{,}0$ dB của lọc Gaussian. Nguyên nhân là mọi khối đều giữ cùng số hệ số dù khối đó phẳng hay nhiều chi tiết, và đường ghép giữa các khối bị lộ.

## So sánh với DCT

Hệ trục của KLT được tính từ chính ảnh đang xét, nên mỗi ảnh có một bộ ảnh cơ sở riêng, phải tính và lưu kèm. **DCT** (discrete cosine transform), dùng trong JPEG, thay chúng bằng một bộ ảnh cơ sở cố định gồm các dao động cos:

$$
F(u, v) = c(u)\,c(v)\sum_{x=0}^{7}\sum_{y=0}^{7} f(x, y)\cos\frac{(2x + 1)u\pi}{16}\cos\frac{(2y + 1)v\pi}{16},
$$

trong đó $F(u, v)$ là hệ số của dao động có tần số $u$ theo chiều ngang và $v$ theo chiều dọc, $u, v = 0, \dots, 7$. Các hằng số $c(0) = \sqrt{1/8}$ và $c(u) = \sqrt{2/8}$ với $u > 0$ làm cho ảnh cơ sở có độ dài $1$.

![Hình 5: 16 ảnh cơ sở đầu tiên của KLT tính từ ảnh camera và 16 ảnh cơ sở đầu tiên của DCT.](figures/klt-dct.png)

Phần năng lượng (tổng bình phương hệ số) nằm trong $m$ hệ số đầu tiên:

| $m$ | 1 | 4 | 8 | 16 |
|---|---|---|---|---|
| KLT | $93{,}1\%$ | $97{,}1\%$ | $98{,}3\%$ | $99{,}0\%$ |
| DCT | $93{,}1\%$ | $96{,}8\%$ | $98{,}3\%$ | $99{,}0\%$ |

KLT tốt nhất về lý thuyết, nhưng trên ảnh chụp DCT gần như bằng nó. DCT không cần tính trị riêng, không cần lưu ảnh cơ sở và có thuật toán nhanh, nên các chuẩn nén ảnh dùng DCT.

| | KLT | DCT |
|---|---|---|
| Ảnh cơ sở | tính từ dữ liệu | cố định |
| Phải lưu kèm khi nén | $\boldsymbol\mu$ và các ảnh cơ sở | không |
| Sai lệch với cùng số hệ số | nhỏ nhất | lớn hơn một chút |
| Dùng cho | phân tích dữ liệu, tập ảnh có nội dung giống nhau | nén ảnh thông thường |

## Code Python

### Thư viện và kiểu dữ liệu

**NumPy**, **OpenCV** (`cv2.dct`) và `skimage.data`. Ảnh `s` là `uint8` shape `(512, 512)`. Ma trận `X` shape `(4096, 64)`, mỗi dòng là một khối.

### Ví dụ hai pixel

```python
import numpy as np

C = np.array([[100, 90], [90, 100]], float)
lam, A = np.linalg.eigh(C)
a1 = A[:, -1]
y1 = a1 @ (np.array([120, 110]) - 100)
print("trị riêng:", lam[::-1])
print("dựng lại từ một hệ số:", (100 + y1 * a1).round(6))
```

Kết quả:

```text
trị riêng: [190.  10.]
dựng lại từ một hệ số: [115. 115.]
```

- `np.linalg.eigh`: trị riêng và vector riêng của ma trận đối xứng, trị riêng xếp tăng dần nên trục thứ nhất là cột cuối của `A`.
- `a1 @ v`: tích vô hướng của hai vector.

### Tương quan và cắt khối

```python
import cv2
from skimage import data

s = data.camera().astype(float)
for d in [1, 2, 4, 8, 32]:
    print(f"d = {d:>2}: rho = {np.corrcoef(s[:, :-d].ravel(), s[:, d:].ravel())[0, 1]:.3f}")

def to_blocks(img):
    return img.reshape(64, 8, 64, 8).swapaxes(1, 2).reshape(-1, 64)

def from_blocks(X):
    return X.reshape(64, 64, 8, 8).swapaxes(1, 2).reshape(512, 512)

X = to_blocks(s)
print("X:", X.shape, "| ghép lại đúng:", np.array_equal(from_blocks(X), s))
```

Kết quả:

```text
d =  1: rho = 0.978
d =  2: rho = 0.955
d =  4: rho = 0.919
d =  8: rho = 0.888
d = 32: rho = 0.743
X: (4096, 64) | ghép lại đúng: True
```

- `s[:, :-d]` và `s[:, d:]`: hai ảnh lệch nhau `d` cột. `np.corrcoef` trả về ma trận $2 \times 2$, phần tử `[0, 1]` là $\rho$.
- `reshape(64, 8, 64, 8)`: tách chỉ số hàng thành (khối, hàng trong khối), cột cũng vậy. `swapaxes(1, 2)` đưa hai chỉ số khối lên trước.

### KLT và dựng lại

```python
def klt(X):
    mu = X.mean(axis=0)
    C = (X - mu).T @ (X - mu) / len(X)
    lam, A = np.linalg.eigh(C)
    return mu, lam[::-1], A[:, ::-1]

def reconstruct(X, mu, A, m):
    Y = (X - mu) @ A[:, :m]
    return mu + Y @ A[:, :m].T

def psnr(g):
    return 10 * np.log10(255**2 / np.mean((np.clip(g, 0, 255) - s)**2))

mu, lam, A = klt(X)
for m in [1, 4, 8, 16]:
    Xh = reconstruct(X, mu, A, m)
    mse = np.mean((Xh - X)**2)
    print(f"m = {m:>2}: MSE = {mse:6.1f} | tổng lambda bỏ / 64 = {lam[m:].sum() / 64:6.1f} | PSNR = {psnr(from_blocks(Xh)):.1f} dB")
```

Kết quả:

```text
m =  1: MSE =  373.5 | tổng lambda bỏ / 64 =  373.5 | PSNR = 22.4 dB
m =  4: MSE =  154.6 | tổng lambda bỏ / 64 =  154.6 | PSNR = 26.3 dB
m =  8: MSE =   91.1 | tổng lambda bỏ / 64 =   91.1 | PSNR = 28.6 dB
m = 16: MSE =   52.1 | tổng lambda bỏ / 64 =   52.1 | PSNR = 31.0 dB
```

- `[::-1]`: đảo thứ tự để trị riêng giảm dần, `A[:, ::-1]` đảo thứ tự các cột tương ứng.
- `(X - mu) @ A[:, :m]`: shape `(4096, m)`, mỗi dòng là $m$ hệ số của một khối.
- PSNR tính sau khi chặn giá trị vào $[0, 255]$, còn MSE thì chưa chặn để so đúng với công thức.

### Khử nhiễu

```python
rng = np.random.default_rng(0)
noisy = np.clip(np.rint(s + rng.normal(0, 20, s.shape)), 0, 255)
Xn = to_blocks(noisy)
mun, lamn, An = klt(Xn)
print(f"ảnh nhiễu: {psnr(noisy):.1f} dB")
for m in [1, 4, 8, 16, 32]:
    print(f"m = {m:>2}: {psnr(from_blocks(reconstruct(Xn, mun, An, m))):.1f} dB")
```

Kết quả:

```text
ảnh nhiễu: 22.4 dB
m =  1: 22.3 dB
m =  4: 25.6 dB
m =  8: 26.7 dB
m = 16: 26.3 dB
m = 32: 24.6 dB
```

- `klt(Xn)`: cơ sở được học từ ảnh nhiễu, không dùng ảnh sạch.

### So với DCT

```python
def zigzag_order(n=8):
    cells = [(v, u) for v in range(n) for u in range(n)]
    key = lambda c: (c[0] + c[1], c[0] if (c[0] + c[1]) % 2 else c[1])
    return [v * n + u for v, u in sorted(cells, key=key)]

D = np.stack([cv2.dct(b.reshape(8, 8)).ravel() for b in X - mu])[:, zigzag_order()]
Y = (X - mu) @ A
e_klt = np.cumsum((Y**2).mean(0)) / (Y**2).mean(0).sum()
e_dct = np.cumsum((D**2).mean(0)) / (D**2).mean(0).sum()
for m in [1, 4, 8, 16]:
    print(f"m = {m:>2}: KLT {e_klt[m-1]:.1%} | DCT {e_dct[m-1]:.1%}")
```

Kết quả:

```text
m =  1: KLT 93.1% | DCT 93.1%
m =  4: KLT 97.1% | DCT 96.8%
m =  8: KLT 98.3% | DCT 98.3%
m = 16: KLT 99.0% | DCT 99.0%
```

- `cv2.dct`: DCT hai chiều của một mảng `float`, cùng hệ số chuẩn hóa với công thức ở trên.
- `zigzag_order`: xếp các ô theo tổng $u + v$, đổi chiều đi ở mỗi đường chéo.
- `np.cumsum`: tổng cộng dồn, phần tử thứ $m - 1$ là năng lượng của $m$ hệ số đầu.

## Dễ nhầm

- Phải trừ $\boldsymbol\mu$ trước khi tính $C$. Nếu không, trục đầu tiên chủ yếu mô tả vector trung bình.
- `np.linalg.eigh` trả trị riêng tăng dần. Quên đảo thứ tự là giữ đúng những trục yếu nhất.
- Tổng các $\lambda_i$ bị bỏ là sai số của cả vector $64$ chiều, muốn ra MSE trên mỗi pixel phải chia cho $64$.
- Dấu của vector riêng là tùy ý, nên ảnh cơ sở có thể bị đảo sáng tối giữa các lần chạy hay giữa các thư viện. Kết quả dựng lại không đổi.

## Bài tiếp theo

Phép biến đổi Fourier: cũng dùng cơ sở cố định như DCT, nhưng gồm các sóng sin và cos trải trên cả ảnh thay vì trên từng khối $8 \times 8$.

## Tham khảo

- Lý Quốc Ngọc, bài giảng *Digital Image & Video Processing*.
- R. Gonzalez, R. Woods, *Digital Image Processing*, phần biến đổi ảnh và nén ảnh.
- N. Ahmed, T. Natarajan, K. R. Rao, *Discrete Cosine Transform*, 1974.
- Code vẽ hình: `figures/klt_figures.py`.
