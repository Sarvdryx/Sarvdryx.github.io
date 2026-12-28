---
title: Phép biến đổi Karhunen-Loève trên ảnh
date: '2026-12-28'
summary: 'Áp dụng PCA lên các khối 8×8 của ảnh: ảnh cơ sở, dựng lại với ít hệ số, khử nhiễu và so sánh với DCT.'
lessons:
- klt
tags:
- xử lý ảnh
- karhunen-loeve
- PCA
- DCT
lang: vi
---

> **Bài này trả lời:** biểu diễn ảnh trong hệ cơ sở nào để chỉ cần ít hệ số nhất?
>
> **Nên đọc trước:** PCA, Phát hiện cạnh.

## Tương quan giữa các pixel lân cận

Các phép xử lý ở những bài trước đều làm việc trực tiếp trên giá trị pixel. Cách biểu diễn này dư thừa, vì pixel cạnh nhau thường có giá trị gần nhau. Trên ảnh `camera`, lấy mọi cặp pixel cách nhau $d$ cột rồi tính hệ số tương quan $\rho$:

| Khoảng cách $d$ | $1$ | $2$ | $4$ | $8$ | $32$ |
|---|---|---|---|---|---|
| $\rho$ | $0{,}978$ | $0{,}955$ | $0{,}919$ | $0{,}888$ | $0{,}743$ |

Với $d = 1$, hệ số gần bằng $1$: hai pixel kề nhau mang phần lớn thông tin giống nhau. Ta muốn đổi sang một hệ tọa độ trong đó các thành phần không còn tương quan với nhau và phần lớn thông tin dồn vào vài thành phần đầu.

## Công thức biến đổi

Đây là bài toán của PCA, trong xử lý ảnh gọi là **phép biến đổi Karhunen-Loève** (KLT). Cho vector ngẫu nhiên $\mathbf{x} \in \mathbb{R}^n$ có trung bình $\boldsymbol\mu$ và ma trận hiệp phương sai $C = E[(\mathbf{x} - \boldsymbol\mu)(\mathbf{x} - \boldsymbol\mu)^\top]$. Gọi $A$ là ma trận $n \times n$ có các cột $\mathbf{a}_1, \dots, \mathbf{a}_n$ là vector riêng trực chuẩn của $C$, xếp theo trị riêng $\lambda_1 \ge \lambda_2 \ge \dots \ge \lambda_n$. Phép biến đổi và phép ngược là

$$
\mathbf{y} = A^\top(\mathbf{x} - \boldsymbol\mu), \qquad \mathbf{x} = A\mathbf{y} + \boldsymbol\mu.
$$

Chỉ giữ $m$ hệ số đầu thì được $\hat{\mathbf{x}} = \boldsymbol\mu + \sum_{i=1}^{m} y_i\mathbf{a}_i$, với sai số

$$
E\big[\|\mathbf{x} - \hat{\mathbf{x}}\|^2\big] = \sum_{i=m+1}^{n}\lambda_i.
$$

Trong mọi hệ cơ sở trực chuẩn, hệ này cho sai số nhỏ nhất với cùng $m$. Phần chứng minh nằm ở bài PCA.

## Khối 8×8 và ảnh cơ sở

Nếu coi cả ảnh $512 \times 512$ là một vector thì $n = 262\,144$, ma trận $C$ quá lớn, mà ta lại chỉ có một mẫu. Cách thường làm là cắt ảnh thành các **khối** $8 \times 8$ không chồng nhau. Mỗi khối duỗi thành một vector $64$ chiều, ảnh cho $64 \times 64 = 4096$ mẫu. Ước lượng trên $N = 4096$ mẫu $\mathbf{x}_t$ này:

$$
\boldsymbol\mu = \frac1N\sum_{t=1}^{N}\mathbf{x}_t, \qquad C = \frac1N\sum_{t=1}^{N}(\mathbf{x}_t - \boldsymbol\mu)(\mathbf{x}_t - \boldsymbol\mu)^\top.
$$

$C$ cỡ $64 \times 64$. Mỗi vector riêng $\mathbf{a}_i$ có $64$ phần tử, xếp lại thành $8 \times 8$ thì được một **ảnh cơ sở**, và mỗi khối bằng khối trung bình cộng tổ hợp của $64$ ảnh cơ sở với hệ số $y_i$.

![Hình 1: 64 ảnh cơ sở của KLT trên ảnh camera, xếp theo trị riêng giảm dần từ trái sang, từ trên xuống, và phổ trị riêng theo thang log.](figures/klt-basis.png)

Ảnh cơ sở đầu tiên gần như phẳng, ứng với độ sáng chung của khối. Vài ảnh tiếp theo là các chuyển tiếp sáng tối từ từ theo chiều ngang, chiều dọc. Càng về sau hoa văn càng mịn. Trị riêng giảm rất nhanh: riêng $\lambda_1$ chiếm $93{,}1\%$ tổng, bốn trị riêng đầu chiếm $97{,}1\%$.

## Dựng lại với m hệ số

Mỗi khối giữ $m$ trong $64$ hệ số. MSE tính trên pixel bằng sai số của một khối chia cho $64$:

$$
\mathrm{MSE} = \frac{1}{64}\sum_{i=m+1}^{64}\lambda_i.
$$

| $m$ | $1$ | $4$ | $8$ | $16$ |
|---|---|---|---|---|
| MSE đo trên ảnh | $373{,}5$ | $154{,}6$ | $91{,}1$ | $52{,}1$ |
| $\frac{1}{64}\sum\lambda_i$ bị bỏ | $373{,}5$ | $154{,}6$ | $91{,}1$ | $52{,}1$ |
| PSNR (dB) | $22{,}4$ | $26{,}3$ | $28{,}6$ | $31{,}0$ |

Hai dòng MSE trùng nhau vì $\boldsymbol\mu$ và $C$ được tính trên đúng những khối đem dựng lại.

![Hình 2: vùng ảnh gốc và kết quả dựng lại khi mỗi khối giữ 1, 4, 8, 16 hệ số.](figures/klt-reconstruct.png)

Với $m = 1$ mỗi khối gần như một màu. Với $m = 16$, tức một phần tư số hệ số, ảnh khá gần bản gốc. Con số này chưa phải tỉ lệ nén: muốn giải nén còn phải lưu $\boldsymbol\mu$, $m$ vector cơ sở, và lượng tử hóa các hệ số.

## Khử nhiễu

Nhiễu trắng phương sai $\sigma_n^2$, độc lập với ảnh, cộng vào ma trận hiệp phương sai một lượng $\sigma_n^2 I$. Vector riêng không đổi, mỗi trị riêng tăng thêm $\sigma_n^2$. Năng lượng nhiễu chia đều cho $64$ trục, còn tín hiệu dồn vào vài trục đầu, nên bỏ các trục sau sẽ mất nhiều nhiễu và ít tín hiệu.

Thêm nhiễu Gaussian $\sigma_n = 20$ vào ảnh (PSNR $22{,}4$ dB), tính cơ sở ngay trên ảnh nhiễu rồi dựng lại, so với ảnh sạch:

| $m$ | $1$ | $4$ | $8$ | $16$ | $32$ |
|---|---|---|---|---|---|
| PSNR (dB) | $22{,}3$ | $25{,}6$ | $26{,}7$ | $26{,}3$ | $24{,}6$ |

PSNR cao nhất ở $m = 8$. Giữ ít hơn thì mất chi tiết, giữ nhiều hơn thì nhận lại nhiễu. Kết quả $26{,}7$ dB thấp hơn bộ lọc Gaussian $\sigma = 1$ ở bài lọc ($28{,}0$ dB). Một lý do là mọi khối, phẳng hay nhiều chi tiết, đều giữ cùng số trục, và các khối không chồng nhau nên lộ đường ghép. Các phương pháp khử nhiễu dựa trên PCA tốt hơn thường dùng khối chồng lên nhau và học cơ sở riêng cho từng nhóm khối giống nhau.

## So sánh với DCT

Cơ sở của KLT phụ thuộc vào dữ liệu: ảnh khác thì $A$ khác, và phải tính trị riêng. **DCT**, đã gặp trong JPEG, dùng một cơ sở cố định. Với khối $8 \times 8$, hệ số ở tần số $(u, v)$ là

$$
F(u, v) = c(u)\,c(v)\sum_{x=0}^{7}\sum_{y=0}^{7} f(x, y)\cos\frac{(2x + 1)u\pi}{16}\cos\frac{(2y + 1)v\pi}{16},
$$

với $u, v = 0, \dots, 7$, $c(0) = \sqrt{1/8}$ và $c(u) = \sqrt{2/8}$ khi $u > 0$. Nếu tín hiệu theo mô hình Markov bậc nhất với hệ số tương quan giữa hai điểm kề nhau gần $1$ thì cơ sở DCT rất gần cơ sở KLT. Chuẩn nén JPEG dùng DCT trên khối $8 \times 8$, đọc hệ số theo đường zigzag từ tần số thấp đến cao.

Phần năng lượng (tổng bình phương hệ số, sau khi trừ $\boldsymbol\mu$) nằm trong $m$ hệ số đầu, KLT xếp theo trị riêng và DCT xếp theo zigzag:

| $m$ | $1$ | $4$ | $8$ | $16$ |
|---|---|---|---|---|
| KLT | $93{,}1\%$ | $97{,}1\%$ | $98{,}3\%$ | $99{,}0\%$ |
| DCT | $93{,}1\%$ | $96{,}8\%$ | $98{,}3\%$ | $99{,}0\%$ |

KLT luôn không kém, đúng như tính tối ưu, nhưng khoảng cách nhỏ. DCT lại không phải lưu cơ sở và có thuật toán nhanh.

## Giới hạn

- Cơ sở phải tính lại cho mỗi tập dữ liệu và gửi kèm khi nén.
- KLT chỉ khử tương quan tuyến tính. Các hệ số không tương quan vẫn có thể phụ thuộc nhau.
- Phương sai lớn không đồng nghĩa với quan trọng. Một chi tiết nhỏ chỉ có ở vài khối đóng góp ít vào $C$ và dễ bị bỏ.
- Cắt khối độc lập gây vệt ô vuông khi $m$ nhỏ.

## Code Python

### Thư viện và kiểu dữ liệu

**NumPy**, **OpenCV** (`cv2.dct`) và `skimage.data`. Ảnh `s` là `uint8` shape `(512, 512)`. Ma trận `X` shape `(4096, 64)`, mỗi dòng là một khối.

### Tương quan và cắt khối

```python
import numpy as np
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

- `np.linalg.eigh`: trị riêng của ma trận đối xứng theo thứ tự tăng dần, `[::-1]` đảo lại.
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
- $\sum\lambda_i$ bị bỏ là sai số của cả vector $64$ chiều, muốn ra MSE trên pixel phải chia $64$.
- Dấu của vector riêng là tùy ý, nên ảnh cơ sở có thể bị đảo sáng tối giữa các lần chạy hay giữa các thư viện. Kết quả dựng lại không đổi.

## Bài tiếp theo

Phép biến đổi Fourier: cũng dùng cơ sở cố định như DCT, nhưng gồm các sóng sin và cos trải trên cả ảnh thay vì trên từng khối $8 \times 8$.

## Tham khảo

- Lý Quốc Ngọc, bài giảng *Digital Image & Video Processing*.
- R. Gonzalez, R. Woods, *Digital Image Processing*, phần biến đổi ảnh và nén ảnh.
- N. Ahmed, T. Natarajan, K. R. Rao, *Discrete Cosine Transform*, 1974.
- Code vẽ hình: `figures/klt_figures.py`.
