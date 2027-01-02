---
title: Lọc không gian và làm trơn ảnh
date: '2026-12-28'
summary: 'Lọc ảnh bằng kernel, tương quan và tích chập, xử lý biên, các bộ lọc trung bình, Gaussian, trung vị và lọc giữ cạnh: mỗi bộ lọc là gì, dùng cho loại nhiễu nào, công thức và thuật toán.'
lessons:
- filtering
tags:
- xử lý ảnh
- lọc không gian
- nhiễu
lang: vi
---

> **Bài này trả lời:** làm sao giảm nhiễu trên ảnh bằng các pixel lân cận, và mỗi loại bộ lọc hợp với loại nhiễu nào?
>
> **Nên đọc trước:** [Biến đổi mức xám và cân bằng histogram](/blog/color-transformations/), [Biến đổi hình học và nội suy](/blog/geometric-transformations/).

## Lọc không gian

**Lọc không gian** (spatial filtering) tính mỗi pixel ra từ một cửa sổ các pixel quanh vị trí đó trong ảnh vào. Cửa sổ thường là hình vuông $k \times k$ với $k$ lẻ, để có pixel ở chính giữa. Ta đặt $r = (k - 1)/2$ là bán kính của cửa sổ.

Bài này dùng lọc không gian để **làm trơn ảnh**: giảm nhiễu bằng cách kết hợp mỗi pixel với các pixel bên cạnh. Bài sau dùng cùng công cụ này để tìm cạnh.

### Hai loại nhiễu

**Nhiễu Gaussian** cộng vào mỗi pixel một số ngẫu nhiên:

$$
f(x, y) = s(x, y) + n(x, y), \qquad n(x, y) \sim \mathcal{N}(0, \sigma_n^2),
$$

trong đó $s$ là ảnh sạch, $f$ là ảnh thu được, $n$ là nhiễu có trung bình $0$ và độ lệch chuẩn $\sigma_n$. Mọi pixel đều bị lệch, đa số lệch ít. Loại này thường gặp khi chụp thiếu sáng.

**Nhiễu muối tiêu** (salt and pepper) thay một số ít pixel bằng $0$ hoặc $255$, các pixel còn lại giữ nguyên. Nó sinh ra do pixel hỏng hoặc lỗi truyền dữ liệu.

![Hình 1: ảnh sạch, ảnh có nhiễu Gaussian với độ lệch chuẩn 20 và ảnh có 5% pixel bị nhiễu muối tiêu.](figures/smoothing-noise.png)

## Tương quan và tích chập

**Kernel** (mặt nạ lọc) là bảng trọng số $h$ cỡ $k \times k$. Lọc bằng kernel là lấy tổng có trọng số của các pixel trong cửa sổ. Có hai cách ghép kernel với cửa sổ.

**Tương quan** (correlation) nhân các ô ở cùng vị trí:

$$
g(x, y) = \sum_{i=-r}^{r}\sum_{j=-r}^{r} h(i, j)\, f(x + i,\ y + j),
$$

với $i$ là độ lệch theo cột và $j$ là độ lệch theo hàng tính từ tâm.

**Tích chập** (convolution), viết là $f * h$, xoay kernel $180°$ rồi mới nhân:

$$
g(x, y) = \sum_{i=-r}^{r}\sum_{j=-r}^{r} h(i, j)\, f(x - i,\ y - j).
$$

### Thuật toán lọc bằng kernel

1. Đặt tâm kernel lên một pixel của ảnh vào.
2. Nhân từng ô của kernel với pixel nằm dưới nó.
3. Cộng các tích lại và ghi vào pixel ra ở cùng vị trí.
4. Dời kernel sang pixel tiếp theo và lặp lại.

![Hình 2: một bước của phép tương quan. Kernel đặt lên vùng 3×3 trong khung đỏ, tổng các tích được ghi vào pixel ra ở vị trí tâm.](figures/smoothing-window.png)

**Ví dụ.** Trong hình 2, kernel có mọi trọng số bằng $1/9$. Tổng chín pixel trong khung là $540$ nên pixel ra bằng $60$.

**Ví dụ khi kernel không đối xứng.**

$$
f = \begin{bmatrix} 10 & 20 & 30 \\ 40 & 50 & 60 \\ 70 & 80 & 90 \end{bmatrix}, \qquad h = \begin{bmatrix} 1 & 2 & 0 \\ 0 & 0 & 0 \\ 0 & 0 & -1 \end{bmatrix}, \qquad h_{\text{xoay}} = \begin{bmatrix} -1 & 0 & 0 \\ 0 & 0 & 0 \\ 0 & 2 & 1 \end{bmatrix}.
$$

Tương quan cho $1 \cdot 10 + 2 \cdot 20 - 1 \cdot 90 = -40$. Tích chập dùng $h_{\text{xoay}}$, cho $-1 \cdot 10 + 2 \cdot 80 + 1 \cdot 90 = 240$.

Khi kernel đối xứng qua tâm, xoay $180°$ không làm nó thay đổi nên hai phép cho cùng kết quả. Mọi kernel làm trơn trong bài này đều như vậy. Hàm `cv2.filter2D` và các lớp tích chập trong deep learning thật ra tính tương quan. Tích chập được dùng khi cần các tính chất toán học của nó, chẳng hạn [định lý chập](/blog/fourier/#3-định-lý-chập) trong biến đổi Fourier.

### Xử lý biên

Ở pixel sát mép ảnh, một phần cửa sổ rơi ra ngoài. **Đệm biên** (padding) thêm $r$ pixel quanh ảnh để cửa sổ luôn có đủ giá trị và ảnh ra giữ nguyên kích thước. Các kiểu đệm khác nhau ở giá trị được thêm vào. Với hàng `a b c d` và $r = 2$:

| Kiểu đệm | Kết quả | `np.pad` | OpenCV |
|---|---|---|---|
| Hằng số 0 | `0 0 · a b c d · 0 0` | `constant` | `BORDER_CONSTANT` |
| Lặp pixel biên | `a a · a b c d · d d` | `edge` | `BORDER_REPLICATE` |
| Phản chiếu, không lặp biên | `c b · a b c d · c b` | `reflect` | `BORDER_REFLECT_101` |
| Phản chiếu, lặp biên | `b a · a b c d · d c` | `symmetric` | `BORDER_REFLECT` |
| Cuộn vòng | `c d · a b c d · a b` | `wrap` | `BORDER_WRAP` |

![Hình 3: một vùng ảnh được đệm thêm 60 pixel theo năm kiểu, khung đỏ là phần gốc.](figures/smoothing-padding.png)

Đệm 0 làm viền ảnh ra bị tối vì các số 0 được tính vào tổng. Phản chiếu không lặp biên là lựa chọn mặc định của phần lớn hàm lọc trong OpenCV.

## Lọc trung bình

**Lọc trung bình** (mean filter, box filter) thay mỗi pixel bằng trung bình cộng của cửa sổ quanh nó. Đây là cách làm trơn đơn giản nhất, dùng khi cần giảm nhiễu Gaussian nhanh và chấp nhận ảnh bị nhòe.

$$
g(x, y) = \frac{1}{k^2}\sum_{i=-r}^{r}\sum_{j=-r}^{r} f(x + i,\ y + j), \qquad h_{3 \times 3} = \frac19\begin{bmatrix} 1 & 1 & 1 \\ 1 & 1 & 1 \\ 1 & 1 & 1 \end{bmatrix}.
$$

Phép này giảm được nhiễu vì các số ngẫu nhiên dương và âm bù trừ nhau khi cộng lại. Xét một vùng phẳng có giá trị sạch $s$ và nhiễu độc lập phương sai $\sigma_n^2$. Tổng của $k^2$ giá trị nhiễu có phương sai $k^2\sigma_n^2$. Chia tổng cho $k^2$ thì phương sai chia cho $k^4$:

$$
\mathrm{Var}(g) = \frac{k^2\sigma_n^2}{k^4} = \frac{\sigma_n^2}{k^2}.
$$

Độ lệch chuẩn của nhiễu giảm $k$ lần. Với $\sigma_n = 20$ và $k = 5$, nhiễu còn $4$.

Ở chỗ có cạnh, cửa sổ chứa pixel của cả hai phía nên trung bình trộn chúng lại và cạnh bị nhòe. Cửa sổ càng lớn thì càng ít nhiễu và càng nhòe.

## Lọc Gaussian

**Lọc Gaussian** là lọc trung bình có trọng số, pixel càng gần tâm thì trọng số càng lớn. Nó dùng cho nhiễu Gaussian và là bước chuẩn bị quen thuộc trước khi tìm cạnh hoặc thu nhỏ ảnh.

So với lọc trung bình, nó giữ hình dạng của chi tiết tốt hơn. Lọc trung bình biến một chấm sáng thành hình vuông, lọc Gaussian biến nó thành một đốm tròn mờ dần.

![Hình 4: hàng trên là kernel trung bình và kernel Gaussian cỡ 15×15, hàng dưới là kết quả lọc một ảnh gồm bốn chấm sáng.](figures/smoothing-kernels.png)

$$
h(i, j) = \frac{1}{S}\exp\!\left(-\frac{i^2 + j^2}{2\sigma^2}\right),
$$

với $S$ là tổng của mọi giá trị $\exp(\cdot)$ trong cửa sổ, để tổng trọng số bằng $1$ và vùng phẳng giữ nguyên độ sáng. $\sigma$ quyết định độ mờ: $\sigma$ càng lớn thì trọng số càng trải rộng. Ngoài khoảng cách $3\sigma$ trọng số gần bằng $0$ nên thường chọn $k \approx 6\sigma + 1$.

**Ví dụ.** Kernel một chiều với $\sigma = 1$, $k = 5$:

| $i$ | $-2$ | $-1$ | $0$ | $1$ | $2$ | Tổng |
|---|---|---|---|---|---|---|
| $\exp(-i^2/2)$ | $0{,}135$ | $0{,}607$ | $1$ | $0{,}607$ | $0{,}135$ | $2{,}484$ |
| chia cho tổng | $0{,}054$ | $0{,}244$ | $0{,}403$ | $0{,}244$ | $0{,}054$ | $1$ |

### Lọc Gaussian bằng hai lượt

Kernel Gaussian hai chiều bằng tích của hai kernel một chiều, vì $e^{a + b} = e^a e^b$:

$$
h(i, j) = h_1(i)\,h_1(j), \qquad h_1(i) = \frac{1}{S_1}\exp\!\left(-\frac{i^2}{2\sigma^2}\right),
$$

với $S_1$ là tổng của các giá trị $\exp(\cdot)$ một chiều. Kernel có tính chất này gọi là **tách được** (separable). Nhờ đó tổng hai chiều tính được theo hai bước:

$$
g(x, y) = \sum_{j} h_1(j)\Big[\sum_{i} h_1(i)\, f(x + i, y + j)\Big].
$$

1. Lọc mỗi hàng của ảnh bằng $h_1$, ứng với tổng trong ngoặc vuông.
2. Lọc mỗi cột của kết quả bằng $h_1$.

Số phép nhân cho mỗi pixel giảm từ $k^2$ xuống $2k$. Với $k = 7$ là từ $49$ xuống $14$.

## Lọc trung vị

**Lọc trung vị** (median filter) thay mỗi pixel bằng giá trị đứng giữa sau khi sắp xếp các pixel trong cửa sổ. Nó dùng cho nhiễu muối tiêu.

$$
g(x, y) = \mathrm{median}\{ f(x + i,\ y + j) : -r \le i, j \le r \}.
$$

1. Lấy $k^2$ giá trị trong cửa sổ.
2. Sắp xếp tăng dần.
3. Ghi giá trị ở vị trí chính giữa vào pixel ra.

**Ví dụ.** Pixel ở tâm bị nhiễu thành $255$:

$$
\begin{bmatrix} 100 & 102 & 98 \\ 101 & 255 & 99 \\ 103 & 97 & 100 \end{bmatrix} \quad\longrightarrow\quad 97,\ 98,\ 99,\ 100,\ \mathbf{100},\ 101,\ 102,\ 103,\ 255.
$$

Trung vị là $100$. Lọc trung bình cho $1055/9 \approx 117$, vì giá trị $255$ vẫn được cộng vào tổng. Trong lọc trung vị, giá trị quá lớn hoặc quá nhỏ nằm ở hai đầu của dãy nên không được chọn, miễn là số pixel hỏng ít hơn một nửa cửa sổ.

Cũng vì vậy, lọc trung vị xóa cả những chi tiết thật chiếm ít hơn nửa cửa sổ, như đường rộng 1 pixel, và bo tròn các góc nhọn. Nó không phải là tổng có trọng số nên không viết được thành kernel.

## Lọc giữ cạnh

Ba bộ lọc trên xử lý mọi cửa sổ như nhau, nên cạnh bị nhòe cùng với nhiễu. **Lọc giữ cạnh** (edge-preserving filter) xem nội dung của cửa sổ trước: làm trơn mạnh ở vùng phẳng, làm trơn ít ở nơi có cạnh. Bốn cách dưới đây khác nhau ở cách nhận ra cạnh.

### Trung bình có điều kiện

Cách này chỉ thay những pixel nằm trong khoảng mức xám $[a, b]$ của phần bị lỗi, dùng khi biết trước khoảng đó, chẳng hạn vết mực đen. Pixel lỗi nhận trung bình của các pixel lân cận không bị lỗi:

$$
g(x, y) = \text{trung bình của } f \text{ tại các pixel trong cửa sổ có giá trị ngoài } [a, b].
$$

Pixel không bị lỗi được giữ nguyên.

### Trọng số nghịch đảo gradient

Cách này cho pixel lân cận trọng số càng nhỏ khi nó càng khác pixel ở tâm, vì khi đó nó có khả năng nằm bên kia một cạnh:

$$
\delta(i, j) = \frac{1}{|f(x+i, y+j) - f(x, y)|}, \qquad \delta(i, j) = 2 \text{ nếu hai giá trị bằng nhau.}
$$

Pixel ở tâm có trọng số $0{,}5$. Phần $0{,}5$ còn lại được chia cho các lân cận theo tỉ lệ $\delta(i, j)$.

**Ví dụ.** Tâm bằng $100$, một lân cận bằng $102$ và một lân cận bằng $200$ có $\delta$ là $1/2$ và $1/100$. Lân cận nằm cùng phía với tâm có trọng số gấp 50 lần lân cận bên kia cạnh.

### Mặt nạ quay

Cách này đặt nhiều cửa sổ nhỏ $3 \times 3$ quanh pixel, mỗi cửa sổ lệch về một phía, rồi chỉ dùng cửa sổ đồng đều nhất:

1. Với mỗi cửa sổ, tính trung bình và phương sai của các giá trị trong đó.
2. Chọn cửa sổ có phương sai nhỏ nhất.
3. Ghi trung bình của cửa sổ đó vào pixel ra.

Cửa sổ nằm vắt qua cạnh có phương sai lớn nên không được chọn.

### MMSE

**MMSE** (minimum mean square error) kéo mỗi pixel về phía trung bình của cửa sổ, kéo mạnh hay nhẹ tùy phương sai của cửa sổ so với phương sai nhiễu:

$$
g = f - \min\!\Big(1,\ \frac{\sigma_n^2}{\sigma^2}\Big)\,(f - \bar f),
$$

với $\bar f$ và $\sigma^2$ là trung bình và phương sai của cửa sổ, $\sigma_n^2$ là phương sai của nhiễu, đo trên một vùng phẳng của ảnh.

- Ở vùng phẳng, mọi dao động đều do nhiễu nên $\sigma^2 \approx \sigma_n^2$, tỉ số gần $1$ và $g \approx \bar f$.
- Ở cạnh, $\sigma^2$ lớn hơn $\sigma_n^2$ nhiều, tỉ số gần $0$ và $g \approx f$.

**Ví dụ.** Nhiễu có $\sigma_n^2 = 400$. Pixel $f = 130$ trong cửa sổ có $\bar f = 100$. Nếu $\sigma^2 = 400$ thì $g = 130 - 1 \cdot 30 = 100$. Nếu $\sigma^2 = 4000$ thì $g = 130 - 0{,}1 \cdot 30 = 127$.

![Hình 5: một vùng ảnh nhiễu Gaussian, kết quả của lọc trung bình và của ba bộ lọc giữ cạnh. Số dB càng lớn thì ảnh càng gần ảnh sạch.](figures/smoothing-edge-preserving.png)

## So sánh các bộ lọc

Để so sánh, ta thêm nhiễu vào một ảnh sạch $s$, lọc, rồi đo ảnh kết quả $g$ gần $s$ tới đâu. Số đo thường dùng là **PSNR** (peak signal-to-noise ratio), tính bằng dB, càng lớn càng tốt:

$$
\mathrm{MSE} = \frac{1}{MN}\sum_{x, y}\big(g(x, y) - s(x, y)\big)^2, \qquad \mathrm{PSNR} = 10\log_{10}\frac{255^2}{\mathrm{MSE}},
$$

với $M \times N$ là kích thước ảnh và MSE là trung bình của bình phương sai lệch.

| Bộ lọc | Nhiễu Gaussian $\sigma_n = 20$ | Muối tiêu $5\%$ |
|---|---|---|
| Chưa lọc | $22{,}4$ | $17{,}8$ |
| Trung bình $3 \times 3$ | $27{,}4$ | $24{,}9$ |
| Trung bình $5 \times 5$ | $26{,}2$ | $25{,}1$ |
| Gaussian $\sigma = 1$ | $28{,}0$ | $25{,}7$ |
| Trung vị $3 \times 3$ | $27{,}0$ | $30{,}1$ |
| Trung vị $5 \times 5$ | $26{,}8$ | $27{,}9$ |
| MMSE $5 \times 5$ | $28{,}8$ | |

![Hình 6: cùng một vùng ảnh với hai loại nhiễu và kết quả của ba bộ lọc.](figures/smoothing-compare.png)

Từ kết quả này có thể chọn bộ lọc như sau:

| Trường hợp | Bộ lọc |
|---|---|
| Nhiễu Gaussian | Gaussian |
| Nhiễu Gaussian, cần giữ cạnh | MMSE hoặc mặt nạ quay |
| Nhiễu muối tiêu | trung vị |
| Lỗi có mức xám biết trước | trung bình có điều kiện |

Các số trong bảng đo trên ảnh `camera`. Với ảnh hoặc mức nhiễu khác, kích thước cửa sổ tốt nhất có thể thay đổi.

## Dễ nhầm

- `cv2.filter2D` tính tương quan. Với kernel không đối xứng, muốn tích chập phải tự lật kernel.
- `reflect` của `np.pad` tương ứng `BORDER_REFLECT_101`, không phải `BORDER_REFLECT`. Chọn sai thì kết quả chỉ khác ở viền nên khó phát hiện.
- Lọc trực tiếp trên `uint8` bằng phép cộng của NumPy sẽ bị tràn: `np.uint8(200) + np.uint8(100)` ra $44$. Đổi sang `float64` trước.
- `cv2.GaussianBlur(img, (k, k), 0)` không có nghĩa là không làm mờ: khi `sigma` bằng 0, OpenCV tự suy $\sigma$ từ $k$.
- `cv2.medianBlur` với $k > 5$ chỉ nhận ảnh `uint8`.

## Bài tiếp theo

[Phát hiện cạnh: gradient, Laplace và Canny](/blog/edge-detection/): làm trơn làm giảm sự thay đổi giữa các pixel, bài sau đo chính sự thay đổi đó.

## Tham khảo

- Lý Quốc Ngọc, bài giảng *Digital Image & Video Processing*, chương 3 (Image Pre-processing) và phần làm trơn ảnh trên miền không gian.
- M. Sonka, V. Hlavac, R. Boyle, *Image Processing, Analysis, and Machine Vision*, chương 5.
- R. Gonzalez, R. Woods, *Digital Image Processing*, chương 3 và 5.
- Tài liệu OpenCV, *Smoothing Images* và *Image Filtering*.
