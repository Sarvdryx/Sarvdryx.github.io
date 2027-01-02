---
title: Biến đổi hình học và nội suy
date: '2026-12-28'
summary: 'Tịnh tiến, co giãn, quay, trượt, biến đổi phối cảnh, ánh xạ ngược, nội suy và đổi kích thước ảnh: mỗi phép là gì, dùng khi nào, công thức và thuật toán.'
lessons:
- geometric-transforms
tags:
- xử lý ảnh
- affine
- nội suy
lang: vi
---

> **Bài này trả lời:** xoay, co giãn hay nắn một bức ảnh được tính thế nào, và giá trị pixel ở vị trí mới lấy từ đâu?
>
> **Nên đọc trước:** [Biến đổi mức xám và cân bằng histogram](/blog/color-transformations/), phép nhân ma trận.

## Biến đổi hình học

**Biến đổi hình học** (geometric transformation) đổi vị trí của các pixel và giữ nguyên giá trị của chúng. Nó ngược với phép biến đổi mức xám ở [bài trước](/blog/color-transformations/), vốn đổi giá trị và giữ nguyên vị trí.

Phép này dùng để xoay thẳng một ảnh chụp nghiêng, đổi kích thước ảnh cho vừa với input của mô hình, hoặc làm khớp hai ảnh chụp từ hai góc.

Việc tính ảnh ra gồm hai phần:

1. Xác định pixel ở vị trí $(x, y)$ của ảnh vào đi tới vị trí $(x', y')$ nào của ảnh ra. Hai mục tiếp theo trình bày hai dạng công thức hay dùng là affine và phối cảnh.
2. Tính giá trị của từng pixel ra. Đây là nội dung của mục Ánh xạ ngược và mục Nội suy.

Trong cả bài, gốc tọa độ ở góc trên bên trái, $x$ hướng sang phải và $y$ hướng xuống.

## Biến đổi affine

**Biến đổi affine** là phép biến đổi mà tọa độ mới là hàm bậc nhất của tọa độ cũ. Nó giữ đường thẳng thành đường thẳng và giữ các đường song song. Tịnh tiến, co giãn, quay và trượt đều thuộc loại này.

$$
\begin{bmatrix} x' \\ y' \end{bmatrix} = \begin{bmatrix} a_1 & a_2 & a_0 \\ b_1 & b_2 & b_0 \end{bmatrix} \begin{bmatrix} x \\ y \\ 1 \end{bmatrix},
$$

tức là $x' = a_1 x + a_2 y + a_0$ và $y' = b_1 x + b_2 y + b_0$. Ma trận $2 \times 3$ này gọi là **ma trận affine**. Số $1$ được thêm vào vector tọa độ để phần cộng $a_0, b_0$ cũng nằm trong phép nhân ma trận.

### Bốn phép cơ bản

| Phép | Tác dụng | Ma trận |
|---|---|---|
| Tịnh tiến | dời ảnh sang phải $t_x$, xuống dưới $t_y$ | $\begin{bmatrix} 1 & 0 & t_x \\ 0 & 1 & t_y \end{bmatrix}$ |
| Co giãn | nhân chiều ngang với $s_x$, chiều dọc với $s_y$ | $\begin{bmatrix} s_x & 0 & 0 \\ 0 & s_y & 0 \end{bmatrix}$ |
| Quay | quay góc $\theta$ quanh gốc tọa độ | $\begin{bmatrix} \cos\theta & -\sin\theta & 0 \\ \sin\theta & \cos\theta & 0 \end{bmatrix}$ |
| Trượt ngang | dời mỗi hàng sang phải một đoạn $\lambda y$ | $\begin{bmatrix} 1 & \lambda & 0 \\ 0 & 1 & 0 \end{bmatrix}$ |

![Hình 1: ảnh gốc và bốn phép affine. Phép quay ở đây quay quanh tâm ảnh. Phần không có dữ liệu được tô đen.](figures/gt-affine.png)

**Ví dụ.** Điểm $(1, 0)$ quay $90°$ có $x' = \cos 90° \cdot 1 = 0$ và $y' = \sin 90° \cdot 1 = 1$, thành $(0, 1)$. Vì trục $y$ hướng xuống nên điểm này đi từ bên phải gốc xuống bên dưới gốc: góc dương quay ảnh theo chiều kim đồng hồ.

### Quay quanh tâm ảnh

Ma trận quay ở bảng trên quay quanh góc trên trái nên phần lớn ảnh chạy ra khỏi khung. Để quay quanh tâm $(c_x, c_y)$, ta ghép ba phép: dời tâm về gốc, quay, rồi dời trở lại.

Ghép các phép affine là nhân ma trận của chúng, phép làm trước đứng bên phải. Để nhân được, mỗi ma trận được thêm hàng $(0, 0, 1)$:

$$
\mathbf{M} = \begin{bmatrix} 1 & 0 & c_x \\ 0 & 1 & c_y \\ 0 & 0 & 1 \end{bmatrix} \begin{bmatrix} \cos\theta & -\sin\theta & 0 \\ \sin\theta & \cos\theta & 0 \\ 0 & 0 & 1 \end{bmatrix} \begin{bmatrix} 1 & 0 & -c_x \\ 0 & 1 & -c_y \\ 0 & 0 & 1 \end{bmatrix}.
$$

**Ví dụ.** Với $\theta = 90°$ và tâm $(2, 2)$, nhân ra được hai hàng đầu là $(0, -1, 4)$ và $(1, 0, 0)$. Điểm $(3, 2)$ nằm bên phải tâm có $x' = -2 + 4 = 2$, $y' = 3$, thành $(2, 3)$ nằm bên dưới tâm. Tâm $(2, 2)$ thành $(2, 2)$, không đổi.

### Tìm ma trận affine từ ba cặp điểm

Khi làm khớp hai ảnh, ta không biết trước góc quay hay tỉ lệ co giãn mà chỉ chỉ ra được vài điểm tương ứng trên hai ảnh. Ma trận affine có 6 số chưa biết. Mỗi cặp điểm cho 2 phương trình, một cho $x'$ và một cho $y'$, nên cần 3 cặp điểm không thẳng hàng.

**Ví dụ.** Cho ba cặp $(0, 0) \to (10, 20)$, $(1, 0) \to (12, 20)$ và $(0, 1) \to (11, 23)$.

- Cặp thứ nhất cho $a_0 = 10$, $b_0 = 20$.
- Cặp thứ hai cho $a_1 + 10 = 12$ và $b_1 + 20 = 20$, nên $a_1 = 2$, $b_1 = 0$.
- Cặp thứ ba cho $a_2 + 10 = 11$ và $b_2 + 20 = 23$, nên $a_2 = 1$, $b_2 = 3$.

![Hình 2: ba điểm được chọn trên ảnh trái và vị trí mới của chúng trên ảnh phải xác định duy nhất một phép affine.](figures/gt-three-points.png)

## Biến đổi phối cảnh

**Biến đổi phối cảnh** (homography) là phép biến đổi giữ đường thẳng thành đường thẳng nhưng không cần giữ song song. Nó mô tả quan hệ giữa hai ảnh chụp cùng một mặt phẳng từ hai góc nhìn.

Phép này dùng để nắn thẳng tờ giấy, biển số hay bảng hiệu chụp xiên. Affine không làm được việc này, vì trong ảnh chụp xiên hai mép song song của tờ giấy bị chụm lại ở phía xa.

$$
x' = \frac{h_{11}x + h_{12}y + h_{13}}{h_{31}x + h_{32}y + h_{33}}, \qquad y' = \frac{h_{21}x + h_{22}y + h_{23}}{h_{31}x + h_{32}y + h_{33}}.
$$

Chín số $h_{ij}$ tạo thành ma trận $3 \times 3$. Mẫu số thay đổi theo vị trí nên phần ở xa bị thu nhỏ nhiều hơn phần ở gần. Khi $h_{31} = h_{32} = 0$ và $h_{33} = 1$ thì mẫu số bằng $1$ và ta trở lại affine.

Nhân cả ma trận với một số khác $0$ không đổi kết quả, nên chỉ còn 8 số chưa biết và cần 4 cặp điểm, thường là bốn góc của tờ giấy.

![Hình 3: trái, trang sách chụp xiên với bốn góc được đánh dấu. Phải, kết quả sau khi đưa bốn góc đó về bốn góc của một hình chữ nhật.](figures/gt-perspective.png)

## Ánh xạ ngược

Đã có công thức tọa độ, cách làm trực tiếp là lấy từng pixel vào, tính vị trí mới rồi ghi giá trị vào đó. Đây là **ánh xạ thuận** (forward mapping). Cách này để lại lỗ, vì có những pixel ra không được pixel vào nào ghi tới.

**Ví dụ.** Phóng hàng pixel $10, 20, 40$ lên 2 lần theo $x' = 2x$. Ba pixel ở vị trí $0, 1, 2$ được ghi vào vị trí $0, 2, 4$. Vị trí $1$ và $3$ bị bỏ trống.

**Ánh xạ ngược** (backward mapping) làm theo chiều ngược lại: với mỗi pixel ra, tìm xem nó đến từ điểm nào của ảnh vào. Mỗi pixel ra được tính đúng một lần nên không có lỗ. Các thư viện đều dùng cách này.

Với affine $\mathbf{p}' = \mathbf{A}\mathbf{p} + \mathbf{t}$, trong đó $\mathbf{p} = (x, y)^\top$, $\mathbf{p}' = (x', y')^\top$, $\mathbf{A}$ gồm hai cột đầu và $\mathbf{t}$ là cột cuối của ma trận affine, điểm nguồn là

$$
\mathbf{p} = \mathbf{A}^{-1}(\mathbf{p}' - \mathbf{t}).
$$

![Hình 4: quay ảnh 30 độ bằng ánh xạ thuận (trái) và ánh xạ ngược (giữa). Bên phải phóng to vùng trong khung đỏ của ảnh trái để thấy các lỗ.](figures/gt-mapping.png)

### Thuật toán biến đổi ảnh

1. Tính phép biến đổi ngược.
2. Với mỗi pixel ra $(x', y')$, tính điểm nguồn $(x, y)$.
3. Nếu điểm nguồn nằm ngoài ảnh vào, gán giá trị quy ước, thường là $0$.
4. Nếu nằm trong, lấy giá trị của ảnh vào tại $(x, y)$ và ghi vào $(x', y')$.

Trong ví dụ phóng to ở trên, $x = x'/2$. Pixel ra ở vị trí $3$ có điểm nguồn $x = 1{,}5$, nằm giữa hai pixel $20$ và $40$. Bước 4 cần một cách lấy giá trị tại vị trí không nguyên như vậy, gọi là nội suy.

## Nội suy

**Nội suy** (interpolation) ước lượng giá trị của ảnh tại một điểm có tọa độ không nguyên từ các pixel xung quanh. Ba cách hay dùng khác nhau ở số pixel tham gia.

### Láng giềng gần nhất

**Nội suy láng giềng gần nhất** (nearest neighbor) lấy giá trị của pixel gần điểm nguồn nhất:

$$
g(x', y') = f\big(\mathrm{round}(x), \mathrm{round}(y)\big).
$$

Cách này nhanh nhất và không tạo ra giá trị mới. Nó dùng cho mask nhãn, nơi trung bình của nhãn 1 và nhãn 3 không có nghĩa. Trên ảnh chụp, nó tạo ra các bậc thang ở cạnh chéo.

### Song tuyến tính

**Nội suy song tuyến tính** (bilinear) lấy trung bình có trọng số của bốn pixel bao quanh điểm nguồn, pixel càng gần thì trọng số càng lớn. Đây là cách mặc định của phần lớn hàm xử lý ảnh vì kết quả mượt và tính nhanh.

Đặt $l = \lfloor x \rfloor$, $k = \lfloor y \rfloor$ là cột và hàng của pixel trên trái, $a = x - l$ và $b = y - k$ là khoảng cách từ pixel đó tới điểm nguồn. Khi đó

$$
f(x, y) \approx (1-a)(1-b)\, f(l, k) + a(1-b)\, f(l+1, k) + (1-a)b\, f(l, k+1) + ab\, f(l+1, k+1).
$$

Bốn trọng số có tổng bằng $1$. Mỗi trọng số bằng diện tích hình chữ nhật nằm đối diện với pixel tương ứng trong hình 5.

![Hình 5: điểm nguồn nằm giữa bốn pixel. Trọng số của mỗi pixel bằng diện tích ô cùng màu nằm đối diện với nó.](figures/gt-bilinear.png)

**Ví dụ.** Cho $f(10, 20) = 100$, $f(11, 20) = 200$, $f(10, 21) = 50$, $f(11, 21) = 90$ và điểm nguồn $(10{,}6;\ 20{,}25)$. Ta có $l = 10$, $k = 20$, $a = 0{,}6$, $b = 0{,}25$. Bốn trọng số là $0{,}3;\ 0{,}45;\ 0{,}1;\ 0{,}15$, nên

$$
f \approx 0{,}3 \cdot 100 + 0{,}45 \cdot 200 + 0{,}1 \cdot 50 + 0{,}15 \cdot 90 = 138{,}5.
$$

Láng giềng gần nhất sẽ cho $f(11, 20) = 200$.

### Bicubic

**Nội suy bicubic** dùng $4 \times 4 = 16$ pixel xung quanh, với trọng số là hàm bậc ba của khoảng cách. Nó dùng khi phóng to ảnh chụp và cần cạnh sắc hơn song tuyến tính, đổi lại thời gian tính lâu hơn. Một số trọng số âm nên kết quả có thể vượt khỏi $[0, 255]$ và phải cắt lại.

![Hình 6: vùng 32×32 pixel trong khung đỏ được phóng to 8 lần bằng ba cách nội suy.](figures/gt-interpolation.png)

## Đổi kích thước ảnh

**Đổi kích thước** (resize) là phép co giãn kèm nội suy. Với $M$ là chiều rộng ảnh vào và $M'$ là chiều rộng ảnh ra, điểm nguồn của cột $x'$ là

$$
x = (x' + 0{,}5)\,\frac{M}{M'} - 0{,}5.
$$

Hai số $0{,}5$ xuất hiện vì mỗi pixel được coi là một ô vuông có tâm ở giữa, và công thức canh cho mép của hai ảnh trùng nhau. Chiều dọc tính tương tự.

Khi **phóng to**, nội suy chỉ làm chuyển tiếp giữa các pixel mượt hơn, không thêm được chi tiết mới.

Khi **thu nhỏ** nhiều lần, song tuyến tính vẫn chỉ đọc bốn pixel quanh điểm nguồn nên phần lớn pixel vào bị bỏ qua. Chi tiết nhỏ hơn khoảng cách giữa hai lần đọc biến thành hoa văn không có thật, gọi là **aliasing**.

**Ví dụ.** Hàng pixel $0, 255, 0, 255, \dots$ thu nhỏ 2 lần bằng cách lấy một bỏ một sẽ thành toàn $0$. Giá trị hợp lý là trung bình, khoảng $128$.

Để tránh aliasing, mỗi pixel ra phải tính từ mọi pixel vào mà nó bao phủ. `cv2.INTER_AREA` lấy trung bình các pixel đó. Cách khác là [làm trơn ảnh](/blog/image-smoothing/) trước khi thu nhỏ.

![Hình 7: ảnh các vòng tròn đồng tâm được thu nhỏ 4 lần. Láng giềng gần nhất và song tuyến tính sinh ra nhiều tâm vòng tròn giả, INTER_AREA giảm hiện tượng này rõ rệt.](figures/gt-aliasing.png)

| Việc cần làm | Cách nội suy nên dùng |
|---|---|
| Mask nhãn, mọi phép biến đổi | láng giềng gần nhất |
| Xoay, nắn, phóng to ảnh chụp | song tuyến tính hoặc bicubic |
| Thu nhỏ ảnh chụp | `INTER_AREA` |

## Dễ nhầm

- `cv2.warpAffine` và `cv2.resize` nhận kích thước `(rộng, cao)`, ngược với `img.shape`.
- Truyền ma trận nghịch đảo vào `cv2.warpAffine` mà không đặt cờ `cv2.WARP_INVERSE_MAP` thì ảnh bị biến đổi theo chiều ngược.
- Resize hay xoay mask nhãn bằng nội suy tuyến tính sinh ra giá trị nằm giữa hai nhãn. Dùng `cv2.INTER_NEAREST`.
- Biến đổi ảnh mà quên biến đổi tọa độ box, điểm mốc đi kèm bằng cùng ma trận.

## Bài tiếp theo

Aliasing cho thấy có lúc cần làm mờ ảnh trước khi xử lý tiếp. [Lọc không gian và làm trơn ảnh](/blog/image-smoothing/) tính mỗi pixel ra từ cả một vùng lân cận của pixel vào.

## Tham khảo

- Lý Quốc Ngọc, bài giảng *Digital Image & Video Processing*, chương 3.
- R. Szeliski, *Computer Vision: Algorithms and Applications*, mục về image warping.
- Tài liệu OpenCV: *Geometric Transformations of Images*, `cv2.warpAffine`, `cv2.resize`.
