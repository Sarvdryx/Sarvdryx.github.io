---
title: Lọc không gian và làm trơn ảnh
date: '2026-12-28'
summary: Mô hình nhiễu, tích chập và tương quan, xử lý biên, các bộ lọc trung bình, Gaussian, trung vị và nhóm lọc giữ cạnh, so sánh bằng PSNR.
lessons:
- filtering
tags:
- xử lý ảnh
- lọc không gian
- nhiễu
- opencv
lang: vi
---

> **Bài này trả lời:** làm sao giảm nhiễu trên ảnh bằng các pixel lân cận, và mỗi loại bộ lọc hợp với loại nhiễu nào?
>
> **Nên đọc trước:** Biến đổi mức xám và cân bằng histogram, Biến đổi hình học và nội suy.

## Mô hình nhiễu

Gọi $s(x, y)$ là ảnh sạch và $f(x, y)$ là ảnh thu được. Bài này xét hai loại nhiễu.

**Nhiễu Gaussian** cộng vào mỗi pixel một số ngẫu nhiên:

$$
f(x, y) = s(x, y) + n(x, y), \qquad n(x, y) \sim \mathcal{N}(0, \sigma_n^2),
$$

trong đó $n(x, y)$ độc lập giữa các pixel, có trung bình $0$ và độ lệch chuẩn $\sigma_n$. Loại này mô tả gần đúng nhiễu điện tử của cảm biến khi chụp thiếu sáng. Mọi pixel đều bị lệch, đa số lệch ít.

**Nhiễu muối tiêu** (salt and pepper) thay một tỉ lệ $p$ pixel bằng $0$ (tiêu) hoặc $255$ (muối), các pixel còn lại giữ nguyên. Nguyên nhân thường là pixel hỏng hoặc lỗi truyền dữ liệu. Ít pixel bị ảnh hưởng nhưng giá trị gốc của pixel đã hỏng bị mất hẳn.

Để đo một ảnh $g$ gần ảnh sạch $s$ tới đâu, ta dùng sai số bình phương trung bình (MSE) và **PSNR** (peak signal-to-noise ratio), đơn vị dB, càng lớn càng tốt:

$$
\mathrm{MSE} = \frac{1}{MN}\sum_{x=0}^{M-1}\sum_{y=0}^{N-1}\big(g(x, y) - s(x, y)\big)^2, \qquad \mathrm{PSNR} = 10\log_{10}\frac{255^2}{\mathrm{MSE}},
$$

với $M, N$ là chiều rộng và chiều cao của ảnh. Ảnh `camera` cỡ $512 \times 512$ thêm nhiễu Gaussian $\sigma_n = 20$ có PSNR $22{,}4$ dB, thêm nhiễu muối tiêu $p = 0{,}05$ có PSNR $17{,}8$ dB.

## Tích chập và tương quan

Cách đơn giản nhất để dùng lân cận là lấy tổng có trọng số. Bảng trọng số $h(i, j)$ cỡ $k \times k$ gọi là **kernel** (mặt nạ lọc), với $i$ là độ lệch theo cột và $j$ là độ lệch theo hàng, $i, j = -r, \dots, r$. Có hai cách ghép kernel với ảnh. **Tương quan** (correlation) đặt kernel lên cửa sổ rồi nhân các ô trùng nhau:

$$
g(x, y) = \sum_{i=-r}^{r}\sum_{j=-r}^{r} h(i, j)\, f(x + i,\ y + j).
$$

**Tích chập** (convolution), viết là $g = f * h$, đổi dấu độ lệch:

$$
g(x, y) = \sum_{i=-r}^{r}\sum_{j=-r}^{r} h(i, j)\, f(x - i,\ y - j).
$$

Đặt $i' = -i$, $j' = -j$ trong công thức thứ hai thì được tương quan với kernel $h(-i', -j')$, tức là kernel xoay $180^\circ$. Vậy tích chập bằng tương quan với kernel đã lật cả hai chiều.

**Ví dụ.** Cửa sổ ảnh và kernel:

$$
f = \begin{pmatrix} 10 & 20 & 30 \\ 40 & 50 & 60 \\ 70 & 80 & 90 \end{pmatrix}, \qquad h = \begin{pmatrix} 1 & 2 & 0 \\ 0 & 0 & 0 \\ 0 & 0 & -1 \end{pmatrix}.
$$

Tương quan tại pixel giữa nhân đúng vị trí:

$$
g = 1 \cdot 10 + 2 \cdot 20 - 1 \cdot 90 = -40.
$$

Tích chập lật $h$ trước rồi mới nhân:

$$
h_{\text{lật}} = \begin{pmatrix} -1 & 0 & 0 \\ 0 & 0 & 0 \\ 0 & 2 & 1 \end{pmatrix}, \qquad g = -1 \cdot 10 + 2 \cdot 80 + 1 \cdot 90 = 240.
$$

Nếu kernel đối xứng qua tâm, $h(i, j) = h(-i, -j)$, thì hai phép cho cùng kết quả. Các kernel làm trơn trong bài này đều như vậy. Kernel đạo hàm ở bài sau thì không. Hàm `cv2.filter2D` tính tương quan; muốn tích chập thì lật kernel bằng `cv2.flip(h, -1)` trước khi gọi. Tích chập được dùng trong lý thuyết vì nó giao hoán và kết hợp: lọc lần lượt với $h_1$ rồi $h_2$ giống lọc một lần với $h_1 * h_2$. Đây cũng là phép xuất hiện trong định lý chập ở miền tần số.

## Xử lý biên

Ở pixel sát mép ảnh, một phần cửa sổ rơi ra ngoài. Nếu chỉ tính ở những vị trí cửa sổ nằm trọn trong ảnh thì ảnh ra cỡ $(M - k + 1) \times (N - k + 1)$, nhỏ dần sau mỗi lần lọc. Để giữ nguyên kích thước, ta đệm thêm $r$ pixel quanh ảnh, gọi là **padding**. Với một hàng `a b c d` và $r = 2$:

| Kiểu đệm | Kết quả (phần giữa là ảnh gốc) | `np.pad` | OpenCV |
|---|---|---|---|
| Hằng số 0 | `0 0 · a b c d · 0 0` | `constant` | `BORDER_CONSTANT` |
| Lặp pixel biên | `a a · a b c d · d d` | `edge` | `BORDER_REPLICATE` |
| Phản chiếu, không lặp biên | `c b · a b c d · c b` | `reflect` | `BORDER_REFLECT_101` |
| Phản chiếu, lặp biên | `b a · a b c d · d c` | `symmetric` | `BORDER_REFLECT` |
| Cuộn vòng | `c d · a b c d · a b` | `wrap` | `BORDER_WRAP` |

![Hình 1: một vùng ảnh được đệm thêm 60 pixel theo năm kiểu, khung đỏ là ảnh gốc. Đệm 0 tạo viền đen, lặp biên kéo thành vệt, hai kiểu phản chiếu nối liền tự nhiên, cuộn vòng ghép mép đối diện vào.](figures/smoothing-padding.png)

Tên gọi của hai thư viện dễ gây nhầm: `reflect` của NumPy là `BORDER_REFLECT_101` của OpenCV. Đây cũng là mặc định của `cv2.filter2D`, `cv2.blur` và `cv2.GaussianBlur`. Riêng `cv2.medianBlur` luôn lặp pixel biên. Đệm 0 làm viền ảnh ra bị tối đi, vì các số 0 được tính vào trung bình.

## Lọc trung bình

Kernel làm trơn đơn giản nhất cho mọi pixel trong cửa sổ cùng trọng số $1/k^2$ (**lọc trung bình**, box filter):

$$
g(x, y) = \frac{1}{k^2}\sum_{i=-r}^{r}\sum_{j=-r}^{r} f(x + i,\ y + j), \qquad h_{3 \times 3} = \frac19\begin{pmatrix} 1 & 1 & 1 \\ 1 & 1 & 1 \\ 1 & 1 & 1 \end{pmatrix}.
$$

Tổng các trọng số bằng $1$ nên vùng phẳng giữ nguyên độ sáng.

**Phương sai nhiễu.** Giả sử trong cửa sổ ảnh sạch có giá trị không đổi $s$, nhiễu $n_t$ ($t = 1, \dots, k^2$) độc lập, trung bình $0$, phương sai $\sigma_n^2$. Đầu ra là

$$
g = \frac{1}{k^2}\sum_{t=1}^{k^2}(s + n_t) = s + \frac{1}{k^2}\sum_{t=1}^{k^2} n_t.
$$

Phương sai của tổng các biến độc lập bằng tổng phương sai, và hằng số nhân ra ngoài phương sai thì bình phương lên, nên

$$
\mathrm{Var}(g) = \frac{1}{k^4}\sum_{t=1}^{k^2}\mathrm{Var}(n_t) = \frac{1}{k^4}\cdot k^2\sigma_n^2 = \frac{\sigma_n^2}{k^2}.
$$

Độ lệch chuẩn của nhiễu giảm $k$ lần. Với $\sigma_n = 20$ và $k = 5$, nhiễu còn $4$. Trên một ảnh phẳng mức 128 thêm nhiễu, đo được $19{,}99$ trước khi lọc và $4{,}00$ sau khi lọc $5 \times 5$.

Phép tính trên cần ảnh sạch không đổi trong cửa sổ. Ở chỗ có cạnh hoặc chi tiết, trung bình trộn cả hai phía của cạnh và ảnh bị nhòe. $k$ càng lớn thì nhiễu càng ít và ảnh càng nhòe. Trên ảnh `camera`, PSNR tăng từ $22{,}4$ lên $27{,}4$ dB với $k = 3$, nhưng $k = 7$ chỉ còn $24{,}9$ dB.

## Lọc Gaussian

Lọc trung bình coi pixel ở góc cửa sổ quan trọng bằng pixel ở tâm, rồi bỏ hẳn mọi pixel ngay bên ngoài cửa sổ. Hậu quả là một chấm sáng bị biến thành một hình vuông, và ảnh có nhiều chi tiết nhỏ sẽ hiện các vệt ngang dọc. Ta muốn trọng số giảm dần theo khoảng cách tới tâm.

### Kernel Gaussian

Trọng số lấy từ hàm Gaussian hai chiều:

$$
G(i, j) = \frac{1}{2\pi\sigma^2}\exp\!\left(-\frac{i^2 + j^2}{2\sigma^2}\right),
$$

với $\sigma$ là độ lệch chuẩn của kernel (khác với $\sigma_n$ của nhiễu). Kernel rời rạc $h(i, j)$ lấy giá trị $G$ tại các điểm nguyên trong cửa sổ rồi chia cho tổng của chúng, để tổng trọng số đúng bằng $1$. Do có bước chia này, hằng số $\frac{1}{2\pi\sigma^2}$ không ảnh hưởng kết quả.

![Hình 2: kernel trung bình và kernel Gaussian (trên), kết quả lọc một ảnh gồm các chấm sáng (dưới). Lọc trung bình biến mỗi chấm thành hình vuông, Gaussian cho đốm tròn mờ dần.](figures/smoothing-kernels.png)

$\sigma$ quyết định độ mờ, còn $k$ là chỗ cắt đuôi hàm. Ngoài bán kính $3\sigma$ trọng số gần như bằng 0 nên thường chọn $k \approx 6\sigma + 1$. Chọn $k$ quá nhỏ so với $\sigma$ thì kernel bị cắt ngang và gần giống lọc trung bình.

**Ví dụ.** Kernel một chiều với $\sigma = 1$, $k = 5$. Giá trị $e^{-t^2/2}$ tại $t = -2, \dots, 2$ là $0{,}135;\ 0{,}607;\ 1;\ 0{,}607;\ 0{,}135$, tổng $2{,}484$. Chia cho tổng:

$$
g = (0{,}054;\ 0{,}244;\ 0{,}403;\ 0{,}244;\ 0{,}054).
$$

Với một kernel bất kỳ, lập luận phương sai ở trên cho $\mathrm{Var} = \sigma_n^2 \sum h(i, j)^2$. Kernel Gaussian $5 \times 5$ này có $\sum h^2 \approx 0{,}083$, tức nhiễu còn $0{,}29\,\sigma_n$, nhiều hơn mức $0{,}2\,\sigma_n$ của lọc trung bình cùng cỡ. Đổi lại, pixel ở gần được tính nhiều hơn nên cạnh ít nhòe hơn.

### Tính tách được

Đặt $\tilde g(t) = e^{-t^2/2\sigma^2}$ và $S = \sum_{t=-r}^{r}\tilde g(t)$. Vì $e^{a+b} = e^a e^b$ nên trọng số chưa chuẩn hóa bằng $\tilde g(i)\,\tilde g(j)$, tổng của chúng bằng $S \cdot S$, do đó

$$
h(i, j) = \frac{\tilde g(i)}{S}\cdot\frac{\tilde g(j)}{S} = g(i)\,g(j),
$$

với $g(t) = \tilde g(t)/S$ là kernel một chiều. Thay vào công thức lọc:

$$
\sum_{i}\sum_{j} g(i)\,g(j)\, f(x + i, y + j) = \sum_{j} g(j)\Big[\sum_{i} g(i)\, f(x + i, y + j)\Big] = \sum_{j} g(j)\, T(x, y + j).
$$

$T(x, y) = \sum_i g(i)\, f(x + i, y)$ là ảnh sau khi lọc theo hàng. Vậy lọc 2D bằng một lượt lọc ngang với $g$, rồi một lượt lọc dọc trên kết quả đó. Kernel viết được thành tích của hai kernel một chiều gọi là **tách được** (separable). Số phép nhân mỗi pixel giảm từ $k^2$ xuống $2k$: với $k = 7$ là từ $49$ xuống $14$. Lọc trung bình cũng tách được, với $g(t) = 1/k$.

## Lọc trung vị

Lọc trung bình và Gaussian là các bộ lọc **tuyến tính**: đầu ra là tổng có trọng số của đầu vào. Một pixel muối giá trị $255$ vẫn góp vào tổng, nên nó không mất đi mà bị chia đều cho các pixel xung quanh. **Lọc trung vị** (median filter) sắp xếp $k^2$ giá trị trong cửa sổ rồi lấy giá trị đứng giữa:

$$
g(x, y) = \mathrm{med}\{ f(x + i,\ y + j) : -r \le i, j \le r \}.
$$

**Ví dụ.** Cửa sổ có một pixel muối ở giữa:

$$
\begin{pmatrix} 100 & 102 & 98 \\ 101 & 255 & 99 \\ 103 & 97 & 100 \end{pmatrix}
$$

Sắp xếp được $97, 98, 99, 100, \mathbf{100}, 101, 102, 103, 255$. Trung vị là $100$, còn trung bình là $1055/9 \approx 117$.

**Tính chất.** Gọi $v_1, \dots, v_n$ là các giá trị trong cửa sổ, $n = k^2$. Trung vị là số $c$ làm nhỏ nhất tổng trị tuyệt đối

$$
\varphi(c) = \sum_{t=1}^{n}|v_t - c|.
$$

Lý do: tăng $c$ thêm một lượng rất nhỏ $\varepsilon$ (không vượt qua giá trị nào) thì mỗi $v_t$ nằm dưới $c$ làm tổng tăng $\varepsilon$, mỗi $v_t$ nằm trên làm tổng giảm $\varepsilon$. Tổng còn giảm chừng nào số giá trị phía trên nhiều hơn phía dưới, và đạt nhỏ nhất khi hai phía cân bằng, tức là tại trung vị. Với cửa sổ trên, $\varphi(100) = 167$, $\varphi(101) = 168$, $\varphi(117) = 274$. Trung bình thì làm nhỏ nhất tổng bình phương sai lệch, nên một giá trị lệch xa kéo nó đi rất mạnh.

Lọc trung vị giữ nguyên một cạnh thẳng sắc nét, và loại được giá trị bất thường khi chúng chiếm chưa tới nửa cửa sổ. Nó cũng xóa luôn những chi tiết thật chiếm chưa tới nửa cửa sổ: một đường rộng 1 pixel chỉ có 3 trong 9 ô của cửa sổ $3 \times 3$ nên biến mất, góc nhọn bị bo tròn. Phải sắp xếp ở mỗi pixel nên nó chậm hơn lọc tuyến tính, và vì không tuyến tính nên không biểu diễn được bằng kernel.

## Lọc giữ cạnh

Các bộ lọc trên xử lý mọi cửa sổ như nhau. Nhóm lọc sau xem nội dung cửa sổ trước khi quyết định lấy trung bình thế nào, để làm trơn vùng phẳng mà ít đụng tới cạnh.

**Trung bình có ràng buộc.** Dùng khi biết trước khoảng mức xám $[a, b]$ của pixel lỗi (vết mực, vết xước). Pixel có $f(x, y)$ nằm ngoài khoảng được giữ nguyên. Pixel nằm trong khoảng được thay bằng trung bình của những pixel lân cận trong cửa sổ có giá trị nằm ngoài khoảng:

$$
h(i, j) = 1 \text{ nếu } f(x+i, y+j) \notin [a, b], \qquad h(i, j) = 0 \text{ nếu ngược lại,}
$$

rồi chia $\sum h f$ cho $\sum h$. Nếu cửa sổ không còn pixel nào như vậy thì giữ nguyên giá trị cũ.

**Trọng số nghịch đảo gradient.** Lân cận càng khác pixel tâm thì càng có khả năng nằm bên kia một cạnh, nên được trọng số nhỏ. Với mỗi lân cận $(i, j) \ne (0, 0)$, đặt

$$
\delta(i, j) = \frac{1}{|f(x+i, y+j) - f(x, y)|},
$$

và $\delta(i, j) = 2$ khi hai giá trị bằng nhau. Trọng số là $h(0, 0) = 0{,}5$ cho tâm và

$$
h(i, j) = 0{,}5\,\frac{\delta(i, j)}{\sum_{(i', j') \ne (0, 0)}\delta(i', j')}
$$

cho các lân cận, nên tổng trọng số bằng $1$. Một lân cận lệch $100$ mức có $\delta$ nhỏ hơn $100$ lần so với lân cận lệch $1$ mức.

**Mặt nạ quay.** Đặt nhiều mặt nạ nhỏ quanh pixel, mỗi cái lệch về một phía, chẳng hạn chín hình vuông $3 \times 3$ nằm trong cửa sổ $5 \times 5$. Với mỗi mặt nạ $R$ gồm $n$ pixel, tính trung bình $\bar f_R$ và phương sai

$$
\sigma_R^2 = \frac1n\sum_{(u, v) \in R}\big(f(u, v) - \bar f_R\big)^2 = \frac1n\sum_{(u, v) \in R} f(u, v)^2 - \bar f_R^2.
$$

$g(x, y)$ nhận $\bar f_R$ của mặt nạ có phương sai nhỏ nhất. Mặt nạ vắt qua cạnh có phương sai lớn nên không được chọn.

**MMSE** (minimum mean square error). Gọi $\bar f(x, y)$ và $\sigma^2(x, y)$ là trung bình và phương sai trong cửa sổ quanh $(x, y)$, $\sigma_n^2$ là phương sai nhiễu, biết trước hoặc đo trên một vùng phẳng:

$$
g(x, y) = f(x, y) - \min\!\Big(1,\ \frac{\sigma_n^2}{\sigma^2(x, y)}\Big)\big[f(x, y) - \bar f(x, y)\big].
$$

Ở vùng phẳng, phương sai đo được chủ yếu do nhiễu, $\sigma^2 \approx \sigma_n^2$, tỉ số gần $1$ và $g \approx \bar f$. Ở cạnh, $\sigma^2 \gg \sigma_n^2$, tỉ số gần $0$ và $g \approx f$. Phép $\min$ chặn tỉ số ở $1$; nếu bỏ nó, những cửa sổ có $\sigma^2 < \sigma_n^2$ sẽ bị đẩy vượt qua trung bình.

![Hình 3: một vùng ảnh nhiễu Gaussian và kết quả của lọc trung bình 5×5 cùng ba bộ lọc giữ cạnh.](figures/smoothing-edge-preserving.png)

Trên ảnh `camera` nhiễu $\sigma_n = 20$, MMSE $5 \times 5$ đạt $28{,}8$ dB, mặt nạ quay $26{,}8$ dB, nghịch đảo gradient $24{,}8$ dB, so với $26{,}2$ dB của lọc trung bình $5 \times 5$. MMSE giữ cạnh tốt, đổi lại nhiễu nằm sát cạnh còn gần nguyên. Trọng số nghịch đảo gradient để lại nửa trọng số cho chính pixel nhiễu nên một lần lọc giảm nhiễu chưa nhiều.

## So sánh trên hai loại nhiễu

| Bộ lọc | Nhiễu Gaussian $\sigma_n = 20$ | Muối tiêu $5\%$ |
|---|---|---|
| Chưa lọc | $22{,}4$ | $17{,}8$ |
| Trung bình $3 \times 3$ | $27{,}4$ | $24{,}9$ |
| Trung bình $5 \times 5$ | $26{,}2$ | $25{,}1$ |
| Gaussian $\sigma = 1$ | $28{,}0$ | $25{,}7$ |
| Trung vị $3 \times 3$ | $27{,}0$ | $30{,}1$ |
| Trung vị $5 \times 5$ | $26{,}8$ | $27{,}9$ |

![Hình 4: cùng một vùng ảnh với hai loại nhiễu và kết quả của ba bộ lọc, PSNR tính trên toàn ảnh.](figures/smoothing-compare.png)

Với nhiễu Gaussian, ba loại bộ lọc cho kết quả gần nhau, Gaussian nhỉnh nhất. Với nhiễu muối tiêu, trung vị $3 \times 3$ hơn bộ lọc tuyến tính tốt nhất trong bảng $4{,}4$ dB. Tăng cửa sổ trung vị lên $5 \times 5$ lại giảm điểm vì mất thêm chi tiết thật. Các số này chỉ đúng cho ảnh và mức nhiễu đã nêu; đổi ảnh hay $\sigma_n$ thì $k$ tốt nhất cũng đổi.

## Code Python

### Thư viện và kiểu dữ liệu

**NumPy** (mảng), **OpenCV** (`cv2`, các bộ lọc có sẵn) và `skimage.data` (ảnh mẫu). Ảnh `s` là mảng `uint8` shape `(512, 512)`, chỉ số `s[y, x]`. Các phép lọc được tính trên `float64` để tổng không tràn và không bị làm tròn giữa chừng.

### Tạo nhiễu và đo PSNR

```python
import numpy as np
import cv2
from skimage import data
from numpy.lib.stride_tricks import sliding_window_view

s = data.camera()
rng = np.random.default_rng(0)

noisy_g = np.clip(np.rint(s + rng.normal(0, 20, s.shape)), 0, 255).astype(np.uint8)
u = rng.random(s.shape)
noisy_sp = s.copy()
noisy_sp[u < 0.025] = 0
noisy_sp[u > 0.975] = 255

def psnr(g, ref=s):
    g = np.clip(np.rint(g), 0, 255)
    return 10 * np.log10(255**2 / np.mean((g - ref.astype(float))**2))

print("shape:", s.shape, s.dtype)
print(f"Gaussian: {psnr(noisy_g):.1f} dB | muối tiêu: {psnr(noisy_sp):.1f} dB")
```

Kết quả:

```text
shape: (512, 512) uint8
Gaussian: 22.4 dB | muối tiêu: 17.8 dB
```

- `rng.normal(0, 20, s.shape)`: mảng số Gaussian trung bình 0, độ lệch chuẩn 20.
- `np.clip(..., 0, 255)`: chặn giá trị vào đoạn $[0, 255]$ trước khi đổi sang `uint8`, nếu không số âm sẽ bị cuộn thành số lớn.
- `noisy_sp[u < 0.025] = 0`: gán qua mảng boolean, chỉ những vị trí `True` bị đổi.

### Tương quan và tích chập

```python
def correlate(f, h, mode="reflect"):
    ry, rx = h.shape[0] // 2, h.shape[1] // 2
    p = np.pad(f.astype(float), ((ry, ry), (rx, rx)), mode=mode)
    H, W = f.shape
    out = np.zeros((H, W))
    for j in range(h.shape[0]):
        for i in range(h.shape[1]):
            out += h[j, i] * p[j:j+H, i:i+W]
    return out

patch = np.array([[10, 20, 30], [40, 50, 60], [70, 80, 90]], float)
h = np.array([[1, 2, 0], [0, 0, 0], [0, 0, -1]], float)
print("tương quan:", correlate(patch, h)[1, 1])
print("tích chập :", correlate(patch, cv2.flip(h, -1))[1, 1])
ref = cv2.filter2D(s.astype(float), -1, h)
print("khớp filter2D:", np.allclose(correlate(s, h), ref))
```

Kết quả:

```text
tương quan: -40.0
tích chập : 240.0
khớp filter2D: True
```

- Vòng lặp chạy trên $k^2$ ô của kernel, không chạy trên pixel. `p[j:j+H, i:i+W]` là cả ảnh dịch đi `(i, j)`.
- `h[j, i]`: chỉ số NumPy là hàng trước, cột sau.
- `cv2.flip(h, -1)`: lật cả hai chiều.
- `cv2.filter2D(f, -1, h)`: `-1` nghĩa là ảnh ra cùng kiểu dữ liệu với ảnh vào.

### Xử lý biên

```python
row = np.array([[1, 2, 3, 4]], np.uint8)
modes = [("constant", cv2.BORDER_CONSTANT), ("edge", cv2.BORDER_REPLICATE),
         ("reflect", cv2.BORDER_REFLECT_101), ("symmetric", cv2.BORDER_REFLECT),
         ("wrap", cv2.BORDER_WRAP)]
for name, flag in modes:
    a = np.pad(row, ((0, 0), (2, 2)), mode=name)
    b = cv2.copyMakeBorder(row, 0, 0, 2, 2, flag)
    print(f"{name:<10}{a[0]}  khớp OpenCV: {np.array_equal(a, b)}")
```

Kết quả:

```text
constant  [0 0 1 2 3 4 0 0]  khớp OpenCV: True
edge      [1 1 1 2 3 4 4 4]  khớp OpenCV: True
reflect   [3 2 1 2 3 4 3 2]  khớp OpenCV: True
symmetric [2 1 1 2 3 4 4 3]  khớp OpenCV: True
wrap      [3 4 1 2 3 4 1 2]  khớp OpenCV: True
```

- `((0, 0), (2, 2))`: đệm 0 hàng ở trên dưới, 2 cột ở trái phải.
- `cv2.copyMakeBorder(img, trên, dưới, trái, phải, kiểu)`: đệm ảnh theo kiểu của OpenCV.

### Lọc trung bình

```python
def box(f, k):
    return correlate(f, np.full((k, k), 1 / k**2))

print("khớp cv2.blur:", np.allclose(box(noisy_g, 5), cv2.blur(noisy_g.astype(float), (5, 5))))

flat = 128 + rng.normal(0, 20, (512, 512))
print(f"std nhiễu trước: {flat.std():.2f} | sau 5x5: {box(flat, 5).std():.2f}")
for k in [3, 5, 7]:
    print(f"k = {k}: {psnr(box(noisy_g, k)):.1f} dB")
```

Kết quả:

```text
khớp cv2.blur: True
std nhiễu trước: 19.99 | sau 5x5: 4.00
k = 3: 27.4 dB
k = 5: 26.2 dB
k = 7: 24.9 dB
```

- `np.full((k, k), 1 / k**2)`: ma trận $k \times k$ mọi ô bằng nhau.

### Lọc Gaussian

```python
def gauss1d(k, sigma):
    t = np.arange(k) - k // 2
    g = np.exp(-t**2 / (2 * sigma**2))
    return g / g.sum()

g = gauss1d(5, 1.0)
h2d = np.outer(g, g)
two_pass = correlate(correlate(noisy_g, g[None, :]), g[:, None])
print("g =", g.round(3), "| tổng h^2 =", round(float((h2d**2).sum()), 3))
print("khớp cv2.getGaussianKernel:", np.allclose(g, cv2.getGaussianKernel(5, 1.0).ravel()))
print("hai lượt 1D = kernel 2D   :", np.allclose(two_pass, correlate(noisy_g, h2d)))
ref = cv2.GaussianBlur(noisy_g.astype(float), (5, 5), 1.0)
print("khớp cv2.GaussianBlur     :", np.allclose(two_pass, ref))
```

Kết quả:

```text
g = [0.054 0.244 0.403 0.244 0.054] | tổng h^2 = 0.083
khớp cv2.getGaussianKernel: True
hai lượt 1D = kernel 2D   : True
khớp cv2.GaussianBlur     : True
```

- `np.outer(g, g)`: ma trận có ô `[j, i]` bằng `g[j] * g[i]`.
- `g[None, :]` có shape `(1, 5)` (kernel ngang), `g[:, None]` có shape `(5, 1)` (kernel dọc).
- Ở đây ảnh đưa vào OpenCV là `float64`. Với ảnh `uint8`, OpenCV tính bằng số nguyên dấu phẩy cố định nên có thể lệch khoảng 1 mức xám do làm tròn.

### Lọc trung vị

```python
def median(f, k):
    p = np.pad(f, k // 2, mode="edge")
    return np.median(sliding_window_view(p, (k, k)), axis=(-2, -1)).astype(np.uint8)

for k in [3, 5]:
    print(f"k = {k}, khớp cv2.medianBlur:", np.array_equal(median(noisy_sp, k), cv2.medianBlur(noisy_sp, k)))

w = np.array([100, 102, 98, 101, 255, 99, 103, 97, 100])
print("trung vị:", np.median(w), "| trung bình:", round(float(w.mean()), 1))
print("phi(100), phi(101), phi(117):", [int(np.abs(w - c).sum()) for c in (100, 101, 117)])
```

Kết quả:

```text
k = 3, khớp cv2.medianBlur: True
k = 5, khớp cv2.medianBlur: True
trung vị: 100.0 | trung bình: 117.2
phi(100), phi(101), phi(117): [167, 168, 274]
```

- `sliding_window_view(p, (k, k))`: view shape `(H, W, k, k)`, phần tử `[y, x]` là cửa sổ quanh pixel đó. Không sao chép dữ liệu.
- `axis=(-2, -1)`: lấy trung vị trên hai chiều cuối, tức là trong từng cửa sổ.
- `mode="edge"`: cùng cách xử lý biên với `cv2.medianBlur`.

### Lọc giữ cạnh

```python
def mmse(f, k, var_n):
    f = f.astype(float)
    mean = box(f, k)
    var = box(f**2, k) - mean**2
    ratio = var_n / np.maximum(var, var_n)
    return f - ratio * (f - mean)

def rotating_mask(f):
    p = np.pad(f.astype(float), 2, mode="reflect")
    w = sliding_window_view(p, (3, 3))
    H, W = f.shape
    means = np.stack([w[j:j+H, i:i+W].mean((-2, -1)) for j in range(3) for i in range(3)])
    varis = np.stack([w[j:j+H, i:i+W].var((-2, -1)) for j in range(3) for i in range(3)])
    return np.take_along_axis(means, varis.argmin(0)[None], 0)[0]

def inverse_gradient(f):
    f = f.astype(float)
    w = sliding_window_view(np.pad(f, 1, mode="reflect"), (3, 3)).reshape(*f.shape, 9)
    nb = np.delete(w, 4, axis=-1)
    diff = np.abs(nb - f[..., None])
    delta = np.where(diff == 0, 2.0, 1 / np.maximum(diff, 1))
    return 0.5 * f + 0.5 * (delta * nb).sum(-1) / delta.sum(-1)

for name, out in [("MMSE 5x5", mmse(noisy_g, 5, 400)), ("mặt nạ quay", rotating_mask(noisy_g)),
                  ("nghịch đảo gradient", inverse_gradient(noisy_g))]:
    print(f"{name:<20}{psnr(out):.1f} dB")
```

Kết quả:

```text
MMSE 5x5            28.8 dB
mặt nạ quay         26.8 dB
nghịch đảo gradient 24.8 dB
```

- `box(f**2, k) - mean**2`: phương sai cục bộ theo công thức $\overline{f^2} - \bar f^2$.
- `var_n / np.maximum(var, var_n)`: bằng $\min(1, \sigma_n^2/\sigma^2)$ và không bao giờ chia cho 0.
- `np.stack`: xếp 9 ảnh thành mảng `(9, H, W)`. `argmin(0)` chọn mặt nạ có phương sai nhỏ nhất ở mỗi pixel, `np.take_along_axis` lấy trung bình tương ứng.
- `np.delete(w, 4, axis=-1)`: bỏ phần tử thứ 4, là pixel tâm, còn 8 lân cận.

### Bảng so sánh

```python
filters = [
    ("chưa lọc", lambda f: f),
    ("trung bình 3x3", lambda f: box(f, 3)),
    ("trung bình 5x5", lambda f: box(f, 5)),
    ("Gaussian sigma=1", lambda f: cv2.GaussianBlur(f.astype(float), (7, 7), 1.0)),
    ("trung vị 3x3", lambda f: median(f, 3)),
    ("trung vị 5x5", lambda f: median(f, 5)),
]
for name, fn in filters:
    print(f"{name:<18}{psnr(fn(noisy_g)):>6.1f}{psnr(fn(noisy_sp)):>8.1f}")
```

Kết quả:

```text
chưa lọc            22.4    17.8
trung bình 3x3      27.4    24.9
trung bình 5x5      26.2    25.1
Gaussian sigma=1    28.0    25.7
trung vị 3x3        27.0    30.1
trung vị 5x5        26.8    27.9
```

- `lambda f: box(f, 3)`: hàm không tên, để xếp các bộ lọc vào một danh sách và gọi giống nhau.
- `:>6.1f`: in số với một chữ số thập phân, căn phải trong 6 ký tự.

## Dễ nhầm

- `cv2.filter2D` tính tương quan. Với kernel không đối xứng, muốn tích chập phải tự lật kernel.
- `reflect` của `np.pad` tương ứng `BORDER_REFLECT_101`, không phải `BORDER_REFLECT`. Chọn sai thì kết quả chỉ khác ở viền nên khó phát hiện.
- Lọc trực tiếp trên `uint8` bằng phép cộng của NumPy sẽ bị tràn: `np.uint8(200) + np.uint8(100)` ra $44$. Đổi sang `float64` trước.
- `cv2.GaussianBlur(img, (k, k), 0)` không có nghĩa là không làm mờ: khi `sigma` bằng 0, OpenCV tự suy $\sigma$ từ $k$.
- `cv2.medianBlur` với $k > 5$ chỉ nhận ảnh `uint8`.

## Bài tiếp theo

Phát hiện cạnh: gradient, Laplace và Canny: làm trơn làm giảm sự thay đổi giữa các pixel, bài sau đo chính sự thay đổi đó.

## Tham khảo

- Lý Quốc Ngọc, bài giảng *Digital Image & Video Processing*, chương 3 (Image Pre-processing) và phần làm trơn ảnh trên miền không gian.
- M. Sonka, V. Hlavac, R. Boyle, *Image Processing, Analysis, and Machine Vision*, chương 5.
- R. Gonzalez, R. Woods, *Digital Image Processing*, chương 3 và 5.
- Tài liệu OpenCV, *Smoothing Images* và *Image Filtering*.
- Code vẽ hình: `figures/smoothing_figures.py`.
