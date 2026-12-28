---
title: Biến đổi mức xám và cân bằng histogram
date: '2026-12-28'
summary: 'Ảnh âm bản, kéo giãn tương phản, hàm log, mũ, gamma, histogram, cân bằng và đặc tả histogram, CLAHE: mỗi phép là gì, dùng khi nào, công thức và thuật toán.'
lessons:
- intensity-transforms
- histogram
tags:
- xử lý ảnh
- histogram
- gamma
- opencv
- numpy
lang: vi
---

> **Bài này trả lời:** làm sao để một ảnh quá tối, quá sáng hoặc nhạt nhòa trở nên rõ hơn, và chọn phép biến đổi dựa vào đâu?
>
> **Nên đọc trước:** Ảnh số: cấu tạo, định dạng file, hệ màu và các đặc trưng cơ bản.

## Biến đổi điểm

**Biến đổi điểm** (point transform) thay mỗi mức xám của ảnh bằng một mức khác theo một hàm $T$:

$$
g(x, y) = T\big(f(x, y)\big),
$$

trong đó $f$ là ảnh vào, $g$ là ảnh ra, đều có mức xám từ $0$ tới $L - 1$ với $L = 256$. Giá trị ra tại một pixel chỉ phụ thuộc giá trị vào tại chính pixel đó.

Do $f$ chỉ có 256 giá trị, ta tính sẵn $T(0), T(1), \dots, T(255)$ thành một **bảng tra** (lookup table, LUT), rồi đọc bảng cho từng pixel.

Độ dốc của $T$ cho biết tương phản thay đổi thế nào. Hai mức xám cách nhau $\Delta f$ sẽ cách nhau khoảng $T'(f)\,\Delta f$ sau biến đổi. Đoạn có độ dốc lớn hơn $1$ được giãn ra nên chi tiết rõ hơn, đoạn có độ dốc nhỏ hơn $1$ bị nén lại nên chi tiết mờ đi. Các hàm trong bài này khác nhau ở chỗ chúng dốc tại đoạn mức xám nào.

## Biến đổi tuyến tính

### Độ sáng và độ tương phản

$$
g = a f + b.
$$

$b$ cộng cùng một lượng vào mọi pixel nên chỉnh **độ sáng**. $a > 0$ nhân khoảng cách giữa các mức xám lên $a$ lần nên chỉnh **độ tương phản**. Kết quả vượt ra ngoài $[0, 255]$ thì được **cắt** (clip) về $0$ hoặc $255$.

![Hình 1: ảnh gốc, tăng độ sáng với b = 60, tăng tương phản với a = 1,5 và giảm tương phản với a = 0,4.](figures/ct-linear.png)

Các mức bị cắt nhận cùng một giá trị nên chi tiết ở đó mất đi, như bầu trời khi nhân $1{,}5$ ở hình 1.

### Ảnh âm bản

**Ảnh âm bản** (negative) đảo ngược sáng và tối, ứng với $a = -1$ và $b = 255$:

$$
g = 255 - f.
$$

**Ví dụ.**

$$
f = \begin{bmatrix} 0 & 50 & 100 \\ 128 & 200 & 255 \end{bmatrix} \quad\Rightarrow\quad g = \begin{bmatrix} 255 & 205 & 155 \\ 127 & 55 & 0 \end{bmatrix}.
$$

![Hình 2: trang sách chữ đen trên nền sáng, đồ thị của phép âm bản và kết quả là chữ sáng trên nền tối.](figures/ct-negative.png)

Phép này dùng khi thuật toán phía sau cần đối tượng sáng trên nền tối, chẳng hạn đổi chữ đen trên giấy trắng thành chữ trắng trên nền đen trước khi tách chữ.

### Kéo giãn tương phản

**Kéo giãn tương phản** (contrast stretching) đưa đoạn mức xám $[f_1, f_2]$ mà ảnh đang dùng thành đoạn $[g_1, g_2]$ rộng hơn, thường là $[0, 255]$. Nó dùng cho ảnh nhạt, có mức xám dồn trong một dải hẹp.

Yêu cầu là $f_1$ thành $g_1$ và $f_2$ thành $g_2$. Đây là bài toán tìm đường thẳng đi qua hai điểm $(f_1, g_1)$ và $(f_2, g_2)$:

$$
g = \frac{g_2 - g_1}{f_2 - f_1}\,(f - f_1) + g_1.
$$

**Ví dụ.** Ảnh có mức xám trong $[60, 180]$, cần kéo ra $[0, 255]$. Đường thẳng qua $(60, 0)$ và $(180, 255)$ là

$$
g = \frac{255 - 0}{180 - 60}\,(f - 60) + 0 = 2{,}125\,(f - 60).
$$

Mức $90$ thành $2{,}125 \cdot 30 = 63{,}75$, làm tròn thành $64$.

![Hình 3: ảnh nhạt có mức xám từ 60 tới 180, đường thẳng đi qua hai điểm (60, 0) và (180, 255), và ảnh sau khi kéo giãn. Đường đứt nét cho thấy mức 90 thành 64.](figures/ct-stretch.png)

Nếu lấy $f_1, f_2$ là mức nhỏ nhất và lớn nhất của ảnh thì chỉ cần một pixel đen và một pixel trắng là ảnh không đổi. Vì vậy người ta thường lấy $f_1$ là mức mà $1\%$ số pixel nằm dưới và $f_2$ là mức mà $99\%$ số pixel nằm dưới.

## Biến đổi phi tuyến

Đường thẳng giãn mọi mức xám như nhau. Hàm cong có độ dốc thay đổi, nên giãn được một đoạn và nén đoạn còn lại. Các hằng số dưới đây được chọn để $0$ vẫn thành $0$ và $255$ vẫn thành $255$.

![Hình 4: trái, hàm log và hàm mũ. Phải, hàm gamma với bốn giá trị γ. Đường xám mảnh là g = f.](figures/ct-nonlinear.png)

### Hàm log

$$
g = c \ln(1 + f), \qquad c = \frac{255}{\ln 256} \approx 45{,}99.
$$

**Tính chất.** Độ dốc $c/(1 + f)$ lớn ở mức xám thấp và giảm dần khi $f$ tăng. Hàm log giãn vùng tối và nén vùng sáng.

**Dùng khi:**

- Ảnh thiếu sáng, chi tiết cần xem nằm trong vùng tối.
- Dữ liệu có dải giá trị quá rộng, vài giá trị rất lớn còn phần lớn rất nhỏ. Bốn giá trị $1, 10, 100, 10\,000$ khi chia tuyến tính về $[0, 255]$ thành $0, 0, 3, 255$, ba giá trị đầu gần như không phân biệt được. Với hàm log (lấy $c = 255/\ln 10\,001$), chúng thành $19, 66, 128, 255$.

### Hàm mũ

$$
g = e^{f / c} - 1,
$$

với cùng $c$ ở trên. Đây là hàm ngược của hàm log.

**Tính chất.** Độ dốc $e^{f/c}/c$ rất nhỏ ở mức xám thấp và lớn ở mức xám cao. Hàm mũ nén vùng tối và giãn vùng sáng.

**Dùng khi** ảnh thừa sáng, chi tiết cần xem nằm trong vùng sáng.

![Hình 5: hàm log áp lên ảnh thiếu sáng và hàm mũ áp lên ảnh thừa sáng.](figures/ct-log-exp.png)

### Hàm gamma

$$
g = 255 \left(\frac{f}{255}\right)^{\gamma}, \qquad \gamma > 0.
$$

**Tính chất.** $\gamma$ điều chỉnh độ cong. $\gamma < 1$ giãn vùng tối như hàm log, $\gamma > 1$ giãn vùng sáng như hàm mũ, $\gamma = 1$ giữ nguyên ảnh.

**Dùng khi** cần chỉnh mức độ mạnh nhẹ, vì hàm log và hàm mũ có độ cong cố định.

So sánh kết quả tại ba mức xám:

| $f$ | log | mũ | $\gamma = 0{,}5$ | $\gamma = 2$ |
|---|---|---|---|---|
| 10 | 110 | 0 | 50 | 0 |
| 100 | 212 | 8 | 160 | 39 |
| 200 | 244 | 76 | 226 | 157 |

## Histogram

**Histogram** của ảnh xám đếm số pixel ở mỗi mức xám. Trục ngang là mức xám $v$ từ $0$ tới $L - 1$, trục dọc là số pixel có mức xám đúng bằng $v$:

$$
h(v) = \text{số pixel } (x, y) \text{ có } f(x, y) = v.
$$

**Ví dụ.** Ảnh $4 \times 5$ với $L = 8$ mức xám:

$$
f = \begin{bmatrix} 2 & 2 & 3 & 3 & 4 \\ 2 & 2 & 3 & 4 & 5 \\ 2 & 3 & 3 & 4 & 5 \\ 2 & 2 & 3 & 4 & 6 \end{bmatrix}.
$$

Có 7 pixel mức 2, 6 pixel mức 3, 4 pixel mức 4, 2 pixel mức 5 và 1 pixel mức 6. Vậy $h = (0, 0, 7, 6, 4, 2, 1, 0)$.

Nhìn histogram ta biết ảnh đang dùng các mức xám ra sao:

![Hình 6: cùng một cảnh ở bốn điều kiện. Ảnh tối có histogram dồn bên trái, ảnh sáng dồn bên phải, ảnh tương phản thấp nằm trong dải hẹp, ảnh tương phản cao trải rộng.](figures/ct-histogram.png)

Hai phần sau dùng thêm **phân bố tích lũy** (CDF), là tỉ lệ pixel có mức xám không vượt quá $v$:

$$
F(v) = \frac{h(0) + h(1) + \dots + h(v)}{n},
$$

với $n$ là tổng số pixel. Trong ví dụ trên, $F(3) = (7 + 6)/20 = 0{,}65$: có $65\%$ số pixel ở mức 3 trở xuống.

## Cân bằng histogram

**Cân bằng histogram** (histogram equalization) là phép biến đổi điểm làm cho các mức xám của ảnh ra được dùng đều nhau nhất có thể.

Tác dụng của nó là tăng tương phản tự động, không phải chọn tham số. Những mức xám có nhiều pixel được giãn ra xa nhau, những mức có ít pixel bị dồn lại.

![Hình 7: hàng trên là ảnh vào với histogram hẹp. Hàng dưới là ảnh sau cân bằng, histogram trải ra cả dải và phân bố tích lũy gần với đường chéo.](figures/ct-equalize.png)

### Công thức cân bằng

$$
T(v) = \mathrm{round}\big((L - 1)\, F(v)\big).
$$

Công thức này có được từ hai điều kiện:

- Nếu ảnh ra dùng đều mọi mức xám thì tỉ lệ pixel ở mức $g$ trở xuống xấp xỉ $g/(L - 1)$. Đó là đường chéo ở hình 7.
- $T$ không đảo thứ tự các mức xám, nên những pixel ở mức $v$ trở xuống trong ảnh vào chính là những pixel ở mức $T(v)$ trở xuống trong ảnh ra. Tỉ lệ của chúng vẫn là $F(v)$.

Cho hai tỉ lệ bằng nhau, $T(v)/(L - 1) = F(v)$, rồi làm tròn thì được công thức trên.

### Thuật toán cân bằng

1. Đếm histogram $h(v)$ của ảnh.
2. Cộng dồn $h$ rồi chia cho $n$ để được $F(v)$.
3. Lập bảng tra $T(v) = \mathrm{round}\big((L - 1) F(v)\big)$.
4. Thay mỗi pixel có mức $v$ bằng $T(v)$.

**Ví dụ.** Ảnh $4 \times 5$ ở phần Histogram, với $L = 8$ và $n = 20$:

| Mức $v$ | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|
| Bước 1: $h(v)$ | 7 | 6 | 4 | 2 | 1 |
| Bước 2: $F(v)$ | $0{,}35$ | $0{,}65$ | $0{,}85$ | $0{,}95$ | $1$ |
| $7 \cdot F(v)$ | $2{,}45$ | $4{,}55$ | $5{,}95$ | $6{,}65$ | $7$ |
| Bước 3: $T(v)$ | 2 | 5 | 6 | 7 | 7 |

Bước 4 thay từng pixel theo bảng:

$$
\begin{bmatrix} 2 & 2 & 3 & 3 & 4 \\ 2 & 2 & 3 & 4 & 5 \\ 2 & 3 & 3 & 4 & 5 \\ 2 & 2 & 3 & 4 & 6 \end{bmatrix} \quad\longrightarrow\quad \begin{bmatrix} 2 & 2 & 5 & 5 & 6 \\ 2 & 2 & 5 & 6 & 7 \\ 2 & 5 & 5 & 6 & 7 \\ 2 & 2 & 5 & 6 & 7 \end{bmatrix}.
$$

Mức 2 và mức 3 có nhiều pixel nên khoảng cách giữa chúng tăng từ 1 lên 3. Mức 5 và mức 6 có ít pixel nên bị gộp làm một. Histogram ra không phẳng hoàn toàn, vì các pixel cùng một mức luôn nhận cùng một mức mới.

## Đặc tả histogram

**Đặc tả histogram** (histogram specification, còn gọi là histogram matching) là phép biến đổi điểm làm cho histogram của ảnh ra gần giống một histogram cho trước, thường lấy từ một **ảnh mẫu**.

Tác dụng của nó là đưa ảnh về cùng độ sáng và tương phản với ảnh mẫu. Ví dụ, các ảnh của cùng một cảnh chụp ở điều kiện sáng khác nhau được đưa về giống một ảnh chuẩn trước khi so sánh hoặc ghép lại. Cân bằng histogram là trường hợp riêng, khi histogram cho trước là phẳng.

![Hình 8: ảnh vào, ảnh mẫu và kết quả, bên dưới là histogram tương ứng. Kết quả giữ nội dung của ảnh vào nhưng có các mức xám phân bố gần giống ảnh mẫu.](figures/ct-match.png)

### Công thức đặc tả

Gọi $F$ là phân bố tích lũy của ảnh vào và $G$ là phân bố tích lũy của ảnh mẫu. Khi đó

$$
T(v) = \text{mức } g \text{ nhỏ nhất có } G(g) \ge F(v).
$$

Lý do giống phần cân bằng: tỉ lệ pixel ở mức $v$ trở xuống không đổi qua phép biến đổi, nên ta tìm mức $g$ mà tại đó ảnh mẫu có cùng tỉ lệ này. Vì $G$ chỉ nhận một số giá trị rời rạc, có thể không có mức nào bằng đúng $F(v)$, nên ta lấy mức đầu tiên đạt tới nó.

![Hình 9: cách tra một mức xám. Từ v = 113 đi lên đường F được 0,53, đi ngang sang đường G, rồi đi xuống được g = 155.](figures/ct-match-lookup.png)

### Thuật toán đặc tả

1. Tính $F(v)$ từ histogram của ảnh vào.
2. Tính $G(g)$ từ histogram của ảnh mẫu.
3. Với mỗi mức $v$, tìm mức $g$ nhỏ nhất có $G(g) \ge F(v)$ và ghi $T(v) = g$.
4. Thay mỗi pixel có mức $v$ bằng $T(v)$.

**Ví dụ.** Dùng lại ảnh $4 \times 5$. Histogram mẫu tập trung ở hai đầu, có tỉ lệ pixel $p(g)$ ở mỗi mức như sau:

| Mức $g$ | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| $p(g)$ | $0{,}2$ | $0{,}2$ | $0{,}1$ | $0$ | $0$ | $0{,}1$ | $0{,}2$ | $0{,}2$ |
| $G(g)$ | $0{,}2$ | $0{,}4$ | $0{,}5$ | $0{,}5$ | $0{,}5$ | $0{,}6$ | $0{,}8$ | $1$ |

Tra từng mức của ảnh vào:

| Mức $v$ | $F(v)$ | $G(g)$ đầu tiên đạt tới $F(v)$ | $T(v)$ |
|---|---|---|---|
| 2 | $0{,}35$ | $G(1) = 0{,}4$ | 1 |
| 3 | $0{,}65$ | $G(6) = 0{,}8$ | 6 |
| 4 | $0{,}85$ | $G(7) = 1$ | 7 |
| 5 | $0{,}95$ | $G(7) = 1$ | 7 |
| 6 | $1$ | $G(7) = 1$ | 7 |

## CLAHE

**CLAHE** (contrast limited adaptive histogram equalization) là cân bằng histogram thực hiện riêng trên từng ô nhỏ của ảnh, có giới hạn mức tăng tương phản.

Nó khắc phục hai hạn chế của cân bằng histogram, vốn dùng một bảng tra cho cả ảnh:

- Ảnh có chỗ sáng, chỗ tối cần được chỉnh khác nhau ở mỗi chỗ. CLAHE có bảng tra riêng cho từng ô.
- Ở vùng nền phẳng, rất nhiều pixel nằm trong vài mức sát nhau nên $T$ rất dốc, nhiễu một hai mức bị phóng lớn thành hạt. CLAHE giới hạn độ dốc này.

![Hình 10: ảnh gốc, cân bằng histogram trên cả ảnh và CLAHE. Hàng dưới phóng to vùng nền phẳng trong khung đỏ, nơi cân bằng cả ảnh tạo ra hạt rất rõ.](figures/ct-clahe.png)

### Công thức CLAHE

**Giới hạn tương phản.** Gọi $h$ là histogram của một ô có $n$ pixel. Độ dốc của $T$ tại mức $v$ là

$$
T(v) - T(v - 1) \approx (L - 1)\,\frac{h(v)}{n},
$$

tỉ lệ với chiều cao cột $h(v)$. Muốn giới hạn độ dốc thì giới hạn chiều cao cột. Chọn ngưỡng $c$, cắt phần vượt ngưỡng rồi chia đều cho $L$ mức:

$$
h'(v) = \min\big(h(v), c\big) + \frac{E}{L}, \qquad E = \sum_{v=0}^{L-1} \max\big(h(v) - c,\ 0\big),
$$

với $E$ là tổng số pixel bị cắt. Tổng của $h'$ vẫn bằng $n$.

**Trộn giữa các ô.** Nếu mỗi pixel chỉ dùng bảng tra của ô chứa nó thì ranh giới các ô sẽ lộ ra. CLAHE lấy trung bình có trọng số từ bốn ô có tâm gần pixel nhất. Gọi $T_1, T_2, T_3, T_4$ là bảng tra của ô trên trái, trên phải, dưới trái, dưới phải. Gọi $a, b \in [0, 1]$ là khoảng cách ngang và dọc từ tâm ô trên trái tới pixel, tính theo đơn vị cạnh ô. Pixel có mức $v$ nhận giá trị

$$
g = (1 - b)\big[(1 - a)\,T_1(v) + a\,T_2(v)\big] + b\big[(1 - a)\,T_3(v) + a\,T_4(v)\big].
$$

Ô có tâm càng gần pixel thì trọng số càng lớn.

### Thuật toán CLAHE

1. Chia ảnh thành lưới các ô, thường là $8 \times 8$ ô, và đếm histogram của từng ô.
2. Trong mỗi ô, cắt các cột cao hơn ngưỡng $c$ và chia đều phần cắt được cho mọi mức.
3. Tính bảng tra của mỗi ô từ histogram đã cắt, theo công thức cân bằng histogram.
4. Với mỗi pixel, tra mức xám của nó trong bảng của bốn ô gần nhất rồi trộn bốn kết quả.

![Hình 11: bốn bước của CLAHE. Ô đỏ nằm trên nền phẳng nên histogram của nó rất hẹp. Không cắt thì bảng tra gần như dựng đứng, sau khi cắt thì bảng tra thoải hơn nhiều.](figures/ct-clahe-steps.png)

**Ví dụ bước 2 và 3.** Một ô có $n = 64$ pixel, $L = 8$, ngưỡng $c = 16$:

| Mức $v$ | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| $h(v)$ | 2 | 40 | 10 | 4 | 2 | 2 | 2 | 2 |
| Cắt ở 16 | 2 | 16 | 10 | 4 | 2 | 2 | 2 | 2 |
| Cộng $24/8 = 3$ | 5 | 19 | 13 | 7 | 5 | 5 | 5 | 5 |
| $T(v)$ nếu không cắt | 0 | 5 | 6 | 6 | 6 | 7 | 7 | 7 |
| $T(v)$ có cắt | 1 | 3 | 4 | 5 | 5 | 6 | 6 | 7 |

Phần bị cắt là $E = 40 - 16 = 24$ pixel. Từ mức 0 sang mức 1, bảng tra không cắt nhảy 5 mức, bảng tra có cắt chỉ nhảy 2 mức.

**Ví dụ bước 4.** Một pixel có $a = 0{,}25$, $b = 0{,}5$, và bốn bảng tra cho $T_1 = 100$, $T_2 = 120$, $T_3 = 140$, $T_4 = 180$. Hàng trên cho $0{,}75 \cdot 100 + 0{,}25 \cdot 120 = 105$, hàng dưới cho $0{,}75 \cdot 140 + 0{,}25 \cdot 180 = 150$. Kết quả là $0{,}5 \cdot 105 + 0{,}5 \cdot 150 = 127{,}5$, làm tròn thành 128.

Trong OpenCV, tham số `clipLimit` là ngưỡng tính theo bội số của chiều cao cột trung bình $n/L$. Với ô $64 \times 64$ pixel, chiều cao trung bình là $4096/256 = 16$, nên `clipLimit=2` ứng với $c = 32$. `clipLimit` càng lớn thì tương phản càng mạnh và nhiễu càng rõ.

## Code Python

### Thư viện và kiểu dữ liệu

Ảnh vào là `data.moon()` (phần lớn pixel nằm trong dải hẹp) và `data.camera()`, đều là ảnh xám `uint8`. Bảng tra là mảng `uint8` shape `(256,)`, áp lên ảnh bằng cách dùng ảnh làm chỉ số: `lut[img]` trả về mảng cùng shape với `img`.

```python
import numpy as np
import cv2
from skimage import data

moon = data.moon()
print(moon.shape, moon.dtype, moon.min(), moon.max(), np.percentile(moon, [1, 99]))
```

Kết quả:

```text
(512, 512) uint8 0 255 [ 58. 141.]
```

- `np.percentile(moon, [1, 99])`: hai mức mà 1% và 99% số pixel nằm dưới.

### Biến đổi tuyến tính

```python
def to_uint8(x):
    return np.clip(np.rint(x), 0, 255).astype(np.uint8)

f = np.arange(256, dtype=np.float64)

def stretch_lut(f1, f2, g1=0, g2=255):
    return to_uint8((g2 - g1) / (f2 - f1) * (f - f1) + g1)

f1, f2 = np.percentile(moon, [1, 99])
out = stretch_lut(f1, f2)[moon]
print(stretch_lut(60, 180)[[30, 90, 200]], out.min(), out.max())

a = np.full((1, 3), 200, np.uint8)
b = np.full((1, 3), 100, np.uint8)
print(a + b, cv2.add(a, b))
print(255 - np.array([[0, 50, 100], [128, 200, 255]], np.uint8))
```

Kết quả:

```text
[  0  64 255] 0 255
[[44 44 44]] [[255 255 255]]
[[255 205 155]
 [127  55   0]]
```

- `np.rint`: làm tròn tới số nguyên gần nhất. `np.clip(x, 0, 255)`: cắt về $[0, 255]$.
- `lut[[30, 90, 200]]`: đọc cùng lúc ba mức trong bảng.
- `np.full((1, 3), 200, np.uint8)`: mảng $1 \times 3$ toàn giá trị 200.
- `a + b` trên `uint8` bị quay vòng theo modulo 256, $200 + 100$ thành 44. `cv2.add` cắt ở 255. Hàm `to_uint8` tính bằng số thực rồi mới cắt nên không bị lỗi này.

### Biến đổi phi tuyến

```python
c = 255 / np.log(256)
luts = {
    "log": to_uint8(c * np.log1p(f)),
    "mũ": to_uint8(np.expm1(f / c)),
    "gamma 0.5": to_uint8(255 * (f / 255) ** 0.5),
    "gamma 2": to_uint8(255 * (f / 255) ** 2),
}
for name, lut in luts.items():
    print(f"{name:<10}", lut[[10, 100, 200]], "| hai đầu:", lut[0], lut[255])
wide = np.array([1, 10, 100, 10000])
print("tuyến tính:", to_uint8(255 * wide / 10000), "log:", to_uint8(255 * np.log1p(wide) / np.log1p(10000)))
print("khớp cv2.LUT:", np.array_equal(cv2.LUT(moon, luts["log"]), luts["log"][moon]))
```

Kết quả:

```text
log        [110 212 244] | hai đầu: 0 255
mũ         [ 0  8 76] | hai đầu: 0 255
gamma 0.5  [ 50 160 226] | hai đầu: 0 255
gamma 2    [  0  39 157] | hai đầu: 0 255
tuyến tính: [  0   0   3 255] log: [ 19  66 128 255]
khớp cv2.LUT: True
```

- `np.log1p(f)`: $\ln(1 + f)$. `np.expm1(x)`: $e^{x} - 1$.
- `cv2.LUT(img, lut)`: áp bảng tra, cho cùng kết quả với `lut[img]`.
- `np.array_equal`: `True` nếu hai mảng cùng shape và bằng nhau từng phần tử.

### Histogram và cân bằng histogram

Ảnh $4 \times 5$ trong ví dụ:

```python
small = np.array([[2, 2, 3, 3, 4],
                  [2, 2, 3, 4, 5],
                  [2, 3, 3, 4, 5],
                  [2, 2, 3, 4, 6]], np.uint8)
h = np.bincount(small.ravel(), minlength=8)
F = np.cumsum(h) / small.size
T = np.rint(7 * F).astype(np.uint8)
print(h)
print(F)
print(T[small])
```

Kết quả:

```text
[0 0 7 6 4 2 1 0]
[0.   0.   0.35 0.65 0.85 0.95 1.   1.  ]
[[2 2 5 5 6]
 [2 2 5 6 7]
 [2 5 5 6 7]
 [2 2 5 6 7]]
```

- `small.ravel()`: duỗi ảnh thành một dãy. `np.bincount(..., minlength=8)`: đếm số lần xuất hiện của từng giá trị, đủ 8 phần tử.
- `np.cumsum`: tổng dồn.
- `T[small]`: tra bảng cho mọi pixel.

Trên ảnh thật, so với OpenCV:

```python
def equalize(img):
    h = np.bincount(img.ravel(), minlength=256)
    F = np.cumsum(h) / img.size
    return to_uint8(255 * F)[img]

mine = equalize(moon)
ref = cv2.equalizeHist(moon)
print("sai khác lớn nhất:", np.abs(mine.astype(int) - ref).max())
```

Kết quả:

```text
sai khác lớn nhất: 1
```

OpenCV dùng công thức hơi khác. Nó bỏ số pixel ở mức tối nhất có trong ảnh, $h_{\min}$, ra khỏi tử và mẫu để mức này luôn thành $0$:

$$
T(v) = \mathrm{round}\Big((L - 1)\,\frac{n F(v) - h_{\min}}{n - h_{\min}}\Big).
$$

### Đặc tả histogram

```python
G = np.cumsum([0.2, 0.2, 0.1, 0, 0, 0.1, 0.2, 0.2])
print(np.searchsorted(G, [0.35, 0.65, 0.85, 0.95]))

def match(img, sample):
    F = np.cumsum(np.bincount(img.ravel(), minlength=256)) / img.size
    G = np.cumsum(np.bincount(sample.ravel(), minlength=256)) / sample.size
    return np.searchsorted(G, F).astype(np.uint8)[img]

camera = data.camera()
matched = match(moon, camera)
for name, img in [("ảnh vào", moon), ("ảnh mẫu", camera), ("kết quả", matched)]:
    print(f"{name:<8} trung bình {img.mean():5.1f}  độ lệch chuẩn {img.std():4.1f}")
```

Kết quả:

```text
[1 6 7 7]
ảnh vào  trung bình 112.2  độ lệch chuẩn 13.3
ảnh mẫu  trung bình 129.1  độ lệch chuẩn 73.6
kết quả  trung bình 135.1  độ lệch chuẩn 72.8
```

- `np.searchsorted(G, F)`: với mỗi giá trị trong `F`, trả về chỉ số $g$ nhỏ nhất có $G(g) \ge F$. Đây là bước 3 của thuật toán.

### CLAHE

Bước 2 và 3, tính bảng tra của một ô:

```python
def tile_lut(h, c):
    E = np.maximum(h - c, 0).sum()
    h2 = np.minimum(h, c) + E / len(h)
    return h2, np.rint((len(h) - 1) * np.cumsum(h2) / h2.sum())

h = np.array([2, 40, 10, 4, 2, 2, 2, 2])
print("không cắt:", tile_lut(h, 64)[1])
print("có cắt:   ", *tile_lut(h, 16))
```

Kết quả:

```text
không cắt: [0. 5. 6. 6. 6. 7. 7. 7.]
có cắt:    [ 5. 19. 13.  7.  5.  5.  5.  5.] [1. 3. 4. 5. 5. 6. 6. 7.]
```

- Ngưỡng $64$ bằng số pixel của ô nên không cột nào bị cắt.
- `*tile_lut(h, 16)`: truyền hai kết quả (histogram sau khi cắt và bảng tra) thành hai tham số riêng cho `print`.

Bước 1, chia ô và lập bảng tra cho mọi ô:

```python
def all_luts(img, grid=8, clip=2.0):
    size = img.shape[0] // grid
    c = clip * size * size / 256
    luts = np.zeros((grid, grid, 256))
    for r in range(grid):
        for k in range(grid):
            tile = img[r * size:(r + 1) * size, k * size:(k + 1) * size]
            luts[r, k] = tile_lut(np.bincount(tile.ravel(), minlength=256), c)[1]
    return luts, size

luts, size = all_luts(moon)
print(luts.shape, size)
```

Kết quả:

```text
(8, 8, 256) 64
```

- Hàm này giả sử ảnh vuông và cạnh ảnh chia hết cho số ô.
- `luts[r, k]`: bảng tra 256 giá trị của ô ở hàng `r`, cột `k`.

Bước 4, trộn bốn ô gần nhất:

```python
def neighbors(length, size, grid):
    pos = np.arange(length) / size - 0.5
    first = np.floor(pos).astype(int)
    return np.clip(first, 0, grid - 1), np.clip(first + 1, 0, grid - 1), pos - first

def my_clahe(img, grid=8, clip=2.0):
    luts, size = all_luts(img, grid, clip)
    top, bottom, b = neighbors(img.shape[0], size, grid)
    left, right, a = neighbors(img.shape[1], size, grid)
    top, bottom, b = top[:, None], bottom[:, None], b[:, None]
    upper = (1 - a) * luts[top, left, img] + a * luts[top, right, img]
    lower = (1 - a) * luts[bottom, left, img] + a * luts[bottom, right, img]
    return to_uint8((1 - b) * upper + b * lower)

mine = my_clahe(moon)
ref = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8)).apply(moon)
print("sai khác lớn nhất:", np.abs(mine.astype(int) - ref).max())
```

Kết quả:

```text
sai khác lớn nhất: 4
```

- `pos`: vị trí của pixel tính theo cạnh ô, trừ $0{,}5$ để số nguyên rơi vào tâm ô. `pos - first` là $a$ hoặc $b$ trong công thức.
- `np.clip(first, 0, grid - 1)`: pixel ở sát mép ảnh không đủ bốn ô nên dùng lại ô ngoài cùng.
- `top[:, None]`: đổi shape `(512,)` thành `(512, 1)` để NumPy ghép mỗi hàng với mọi cột.
- `luts[top, left, img]`: với mỗi pixel, lấy giá trị tại mức xám của nó trong bảng của ô trên trái.
- OpenCV chia phần dư theo số nguyên nên kết quả có thể lệch vài mức.

Đo nhiễu trên một mảng nền phẳng $40 \times 40$:

```python
patch = (slice(460, 500), slice(360, 400))
for name, img in [("gốc", moon), ("cân bằng cả ảnh", cv2.equalizeHist(moon)), ("CLAHE", ref)]:
    print(f"{name:<16} độ lệch chuẩn nền: {img[patch].std():.1f}")
```

Kết quả:

```text
gốc              độ lệch chuẩn nền: 1.5
cân bằng cả ảnh  độ lệch chuẩn nền: 25.5
CLAHE            độ lệch chuẩn nền: 3.9
```

- `patch`: cặp slice (hàng, cột) chọn mảng nền.
- Cân bằng cả ảnh làm nhiễu nền tăng khoảng 17,5 lần, CLAHE khoảng 2,7 lần.

## Dễ nhầm

- Tính `img + 50` trên `uint8` làm vùng sáng quay về tối. Đổi sang số thực, tính, cắt, rồi mới đổi về `uint8`.
- `cv2.convertScaleAbs(img, alpha=a, beta=b)` lấy trị tuyệt đối trước khi cắt, nên $a f + b = -30$ thành 30 thay vì 0.
- Áp gamma thẳng lên giá trị 0 tới 255 mà không chia 255 thì gần như mọi pixel bị bão hòa khi $\gamma > 1$.
- Các phép trong bài dành cho ảnh xám. Với ảnh màu, cân bằng riêng từng kênh R, G, B sẽ làm lệch màu. Cách thường dùng là đổi sang HSV, cân bằng kênh $V$, rồi đổi về RGB.
- Cân bằng histogram không thêm thông tin vào ảnh. Số mức xám khác nhau ở ảnh ra không thể nhiều hơn ảnh vào.

## Bài tiếp theo

Các phép trong bài này đổi giá trị pixel và giữ nguyên vị trí. Biến đổi hình học và nội suy làm việc còn lại: di chuyển pixel tới vị trí mới.

## Tham khảo

- Lý Quốc Ngọc, bài giảng *Digital Image & Video Processing*, chương 3.
- R. C. Gonzalez, R. E. Woods, *Digital Image Processing*, chương 3.
- K. Zuiderveld, *Contrast Limited Adaptive Histogram Equalization*, Graphics Gems IV, 1994.
- Tài liệu OpenCV: *Histogram Equalization*, `cv2.createCLAHE`.
- Code vẽ hình: `figures/ct_figures.py`.
