---
title: Đạo hàm riêng và vector gradient
date: '2026-12-21'
summary: Chào các bạn đã đến với blog đầu tay của mình!!! Đây một chuỗi các bài viết để giúp mình vừa học, vừa ôn tập và cũng là nơi chia sẻ kiến thức về Deep Learning đến với mọi người. Với bài viết hôm nay,…
lessons:
- gradient
tags:
- giải tích
- gradient
- deep learning
lang: vi
---

Chào các bạn đã đến với blog đầu tay của mình!!! Đây một chuỗi các bài viết để giúp mình vừa học, vừa ôn tập và cũng là nơi chia sẻ kiến thức về Deep Learning đến với mọi người. Với bài viết hôm nay, mình sẽ giới thiệu sơ về các kiến thức cần thiết trong giải tích giúp phục vụ mọi người trong việc đọc và hiểu những thuật toán và công thức hoạt động đằng sau những mô hình AI tiên tiến hiện nay.

Disclaimer: Nội dung bài viết chủ yếu hướng đến việc chuẩn bị những kiến thức mà dưới góc nhìn của mình là thật sự cần thiết, hoàn toàn không đi chuyên sâu hay chứng minh gì cả nên các bạn đừng thắc mắc tại sao nó nham nhở, thiếu những cái cốt lõi của giải tích XD

## Các công thức đạo hàm cơ bản

Trước khi vào nội dung chính thì mình sẽ nhắc lại một số kiến thức đạo hàm cơ bản của các hàm sơ cấp trong giải tích một biến, cái này thì mình nghĩ ai cũng rất là rành ròi :))))

Với $u, v$ là các hàm khả vi và $c$ là hằng số:

| Quy tắc | Công thức |
|---|---|
| Tổng, hiệu | $(u \pm v)' = u' \pm v'$ |
| Nhân hằng số | $(c\,u)' = c\,u'$ |
| Tích | $(uv)' = u'v + uv'$ |
| Thương | $\left(\dfrac{u}{v}\right)' = \dfrac{u'v - uv'}{v^2}$ |

| Hàm $f(x)$ | Đạo hàm $f'(x)$ |
|---|---|
| $c$ | $0$ |
| $x^n$ | $n\,x^{n-1}$ |
| $e^x$ | $e^x$ |
| $a^x$ | $a^x \ln a$ |
| $\ln x$ | $\dfrac{1}{x}$ |
| $\log_a x$ | $\dfrac{1}{x \ln a}$ |
| $\sin x$ | $\cos x$ |
| $\cos x$ | $-\sin x$ |
| $\tan x$ | $\dfrac{1}{\cos^2 x}$ |
| $\arcsin x$ | $\dfrac{1}{\sqrt{1-x^2}}$ |
| $\arctan x$ | $\dfrac{1}{1+x^2}$ |

## Đạo hàm riêng

Tiếp đến là định nghĩa đạo hàm riêng, công thức dưới này là biểu diễn tường minh của toán học thôi chứ các bạn có thể hiểu theo một cách nôm na như mình hoặc tự suy nghĩ ra cũng được. Theo mình hiểu thì mình muốn đạo hàm riêng biến nào thì mình cho biến đó là ẩn, xem mấy cái biến còn lại như hằng số rồi áp các công thức đạo hàm mà mình đã nhắc ở trên vào là thành đạo hàm riêng!

**Định nghĩa.** Giả sử $(a, b)$ là tâm của một đĩa nằm trong tập xác định của hàm hai biến $(x, y) \mapsto f(x, y)$. Đạo hàm riêng theo biến thứ nhất của $f$ tại $(a, b)$ là giới hạn (nếu tồn tại)

$$
\frac{\partial f}{\partial x}(a, b) = f_x(a, b) = D_x f(a, b) = \lim_{x \to a} \frac{f(x, b) - f(a, b)}{x - a}.
$$

Tương tự, đạo hàm riêng theo biến thứ hai:

$$
\frac{\partial f}{\partial y}(a, b) = f_y(a, b) = D_y f(a, b) = \lim_{y \to b} \frac{f(a, y) - f(a, b)}{y - b}.
$$

Với hàm $n$ biến $f(x_1, \dots, x_n)$, đạo hàm riêng theo $x_i$ tại $\mathbf{a}$ là

$$
\frac{\partial f}{\partial x_i}(\mathbf{a}) = \lim_{h \to 0} \frac{f(\mathbf{a} + h\,\mathbf{e}_i) - f(\mathbf{a})}{h},
$$

trong đó $\mathbf{e}_i$ là vector đơn vị của trục thứ $i$.

## Định lý Clairaut (Schwarz)

**Định lý.** Nếu hàm $n$ biến $f : D \subset \mathbb{R}^n \to \mathbb{R}$ có tất cả các đạo hàm riêng cấp hai tồn tại trong một lân cận của điểm $\mathbf{a}$ và liên tục tại $\mathbf{a}$, thì với mọi $i, k = 1, \dots, n$

$$
\frac{\partial^2 f}{\partial x_i \, \partial x_k}(\mathbf{a}) = \frac{\partial^2 f}{\partial x_k \, \partial x_i}(\mathbf{a}).
$$

## Điểm dừng

**Định nghĩa.** Cho $f$ khả vi trên một tập mở $U \subset \mathbb{R}^n$. Điểm $\mathbf{a} \in U$ là một **điểm dừng** của $f$ nếu mọi đạo hàm riêng cấp một của $f$ đều bằng $0$ tại $\mathbf{a}$:

$$
\frac{\partial f}{\partial x_1}(\mathbf{a}) = \dots = \frac{\partial f}{\partial x_n}(\mathbf{a}) = 0, \quad \text{tức là} \quad \nabla f(\mathbf{a}) = \mathbf{0}.
$$

## Vector gradient

Với vector gradient thì chỉ đơn giản là đạo hàm riêng tất cả các biến mà hàm nhiều biến f chứa và gom nó lại thoi.

**Định nghĩa.** Vector gradient của hàm $n$ biến $f$ trơn đến cấp 1 (hoặc khả vi) là vector gồm $n$ thành phần tọa độ là các đạo hàm riêng của $f$:

$$
\nabla f = \left\langle \frac{\partial f}{\partial x_1}, \frac{\partial f}{\partial x_2}, \dots, \frac{\partial f}{\partial x_n} \right\rangle.
$$

Vector này còn gọi là **đạo hàm của hàm nhiều biến** $f$. Ký hiệu $\nabla$ đọc là *nabla*.

## Ma trận Jacobi

**Định nghĩa.** Ánh xạ $\mathbf{f} : U \subset \mathbb{R}^n \to \mathbb{R}^m$ là hàm vector $m$ chiều có $n$ biến, $\mathbf{f} = \langle f_1, \dots, f_m \rangle$, với các thành phần $f_1, \dots, f_m$ là hàm số $n$ biến. Nếu các hàm thành phần trơn đến cấp 1 (hoặc khả vi) trên tập mở $U$, đạo hàm của $\mathbf{f}$ là **ma trận Jacobi**

$$
J_{\mathbf{f}} = \frac{\partial (f_1, \dots, f_m)}{\partial (x_1, \dots, x_n)} = \left( \frac{\partial f_i}{\partial x_j} \right)_{\substack{1 \le i \le m \\ 1 \le j \le n}} = \begin{pmatrix} \dfrac{\partial f_1}{\partial x_1} & \cdots & \dfrac{\partial f_1}{\partial x_n} \\ \vdots & & \vdots \\ \dfrac{\partial f_m}{\partial x_1} & \cdots & \dfrac{\partial f_m}{\partial x_n} \end{pmatrix} = \begin{pmatrix} \nabla f_1 \\ \vdots \\ \nabla f_m \end{pmatrix}.
$$

Ma trận Jacobi có $m$ hàng và $n$ cột. Mỗi hàng chính là gradient của một hàm thành phần của $\mathbf{f}$. Khi $m = 1$, Jacobi chính là gradient (viết thành một hàng).

### Ý nghĩa của ma trận Jacobi

Hàm số $f : \mathbb{R}^2 \to \mathbb{R}$ khả vi tại $(a, b)$ nếu

$$
f(a + h,\ b + k) - f(a, b) = \frac{\partial f}{\partial x}(a, b)\,h + \frac{\partial f}{\partial y}(a, b)\,k + o\big(\sqrt{h^2 + k^2}\big).
$$

Đặt $\Delta f = f(a + h,\ b + k) - f(a, b)$. Khi $h, k$ nhỏ, bỏ phần dư $o(\cdot)$ ta được

$$
\Delta f \approx \frac{\partial f}{\partial x}(a, b)\,h + \frac{\partial f}{\partial y}(a, b)\,k.
$$

Vế phải là **vi phân toàn phần** của $f$ tại $(a, b)$. Với hàm vector $\mathbf{f} = (f_1, f_2)$, viết công thức này cho từng hàm thành phần rồi xếp lại thành ma trận:

$$
\begin{pmatrix} \Delta f_1 \\ \Delta f_2 \end{pmatrix} \approx \begin{pmatrix} \dfrac{\partial f_1}{\partial x} & \dfrac{\partial f_1}{\partial y} \\ \dfrac{\partial f_2}{\partial x} & \dfrac{\partial f_2}{\partial y} \end{pmatrix} \begin{pmatrix} h \\ k \end{pmatrix} = J_{\mathbf{f}}\,\Delta, \qquad \Delta = \begin{pmatrix} h \\ k \end{pmatrix}.
$$

Tổng quát cho $\mathbf{f} : \mathbb{R}^n \to \mathbb{R}^m$:

$$
\boxed{\mathbf{f}(\mathbf{a} + \Delta) \approx \mathbf{f}(\mathbf{a}) + J_{\mathbf{f}}(\mathbf{a})\,\Delta}
$$

Vậy ma trận Jacobi là xấp xỉ tuyến tính của $\mathbf{f}$ quanh điểm $\mathbf{a}$, giống vai trò của $f'(a)$ trong $f(a + h) \approx f(a) + f'(a)\,h$.

**Ví dụ.** Cho $\mathbf{f}(x, y) = (xy,\ x + y)$ tại điểm $(2, 3)$, với $h = 0{,}1$ và $k = -0{,}1$. Ta có

$$
J_{\mathbf{f}} = \begin{pmatrix} y & x \\ 1 & 1 \end{pmatrix} = \begin{pmatrix} 3 & 2 \\ 1 & 1 \end{pmatrix}, \qquad \begin{pmatrix} \Delta f_1 \\ \Delta f_2 \end{pmatrix} \approx \begin{pmatrix} 3 & 2 \\ 1 & 1 \end{pmatrix}\begin{pmatrix} 0{,}1 \\ -0{,}1 \end{pmatrix} = \begin{pmatrix} 3 \cdot 0{,}1 + 2 \cdot (-0{,}1) \\ 1 \cdot 0{,}1 + 1 \cdot (-0{,}1) \end{pmatrix} = \begin{pmatrix} 0{,}1 \\ 0 \end{pmatrix}.
$$

Vì $\mathbf{f}(2, 3) = (6;\ 5)$ nên $\mathbf{f}(2{,}1;\ 2{,}9) \approx (6{,}1;\ 5)$. Giá trị đúng là $(6{,}09;\ 5)$. Sai số $-0{,}01$ ở thành phần đầu chính là phần dư:

$$
(a + h)(b + k) - ab = \underbrace{bh + ak}_{\text{vi phân}} + \underbrace{hk}_{\text{phần dư}}, \qquad hk = -0{,}01.
$$

Hình 1 minh họa công thức trên với phép đổi tọa độ cực $(r, \theta) \mapsto (r\cos\theta,\ r\sin\theta)$. Mảnh màu xanh bên phải là kết quả thật, hình bình hành nét đứt là kết quả mà Jacobi dự đoán.

![Hình 1: phép đổi tọa độ cực biến một ô vuông nhỏ thành một mảnh cong. Hai cột của Jacobi (nhân với độ dài cạnh) là hai mũi tên bên phải, chúng dựng nên hình bình hành nét đứt xấp xỉ mảnh cong đó. Ô càng nhỏ thì càng khớp.](figures/jacobian-map.png)

Khi số input bằng số output, $|\det J|$ là tỉ lệ phóng to diện tích (thể tích) quanh điểm đó. Với tọa độ cực thì $\det J = r$, vì vậy khi đổi biến tích phân ta có $dx\,dy = r\,dr\,d\theta$.

## Đạo hàm riêng của hàm hợp

### Quy tắc móc xích một biến

Nếu $y = f(u)$ và $u = g(x)$ cùng khả vi thì $y = f(g(x))$ khả vi và

$$
\frac{dy}{dx} = \frac{dy}{du} \cdot \frac{du}{dx}, \quad \text{tức là} \quad (f \circ g)'(x) = f'(g(x))\, g'(x).
$$

### Quy tắc móc xích nhiều biến

Đối với quy tắc móc xích này, nó đặc biệt quan trọng trong computational graph mà các bạn sẽ học về sau để tính vector gradient. Cụ thể là khi một node đóng góp cho nhiều node ở layer sau nó thì khi gradient truyền về, ta cần quy tắc móc xích này để tính toán

**Định lý.** Giả sử $f : U \to \mathbb{R}$ là hàm số trơn đến cấp 1 (hoặc khả vi) trên tập mở $U \subset \mathbb{R}^n$. Giả sử $x_1, \dots, x_n$ là giá trị của $n$ hàm một biến $t$, khả vi trên khoảng mở $(a, b)$, sao cho điểm $\mathbf{x} = (x_1, \dots, x_n) \in U$ với mọi $t \in (a, b)$. Khi đó hàm một biến $t \mapsto f(\mathbf{x}(t))$ khả vi và

$$
\frac{df}{dt} = \frac{\partial f}{\partial x_1}\frac{dx_1}{dt} + \frac{\partial f}{\partial x_2}\frac{dx_2}{dt} + \dots + \frac{\partial f}{\partial x_n}\frac{dx_n}{dt} = \nabla f(\mathbf{x}(t)) \cdot \mathbf{x}'(t).
$$

(Ký hiệu $f$ ở hai vế mang bản chất khác nhau: vế trái là hàm của $t$, vế phải là hàm của $\mathbf{x}$.)

### Quy tắc móc xích dạng ma trận

Khi $\mathbf{x}$ phụ thuộc $m$ biến $t_1, \dots, t_m$, ta có một công thức như trên cho mỗi $t_j$. Gom lại thành phép nhân ma trận, với gradient viết thành hàng:

$$
\underset{(1 \times m)}{\nabla (f \circ \mathbf{x})} = \underset{(1 \times n)}{\nabla f(\mathbf{x})} \cdot \underset{(n \times m)}{J_{\mathbf{x}}}.
$$

## Hai ý nghĩa của vector gradient

Cuối cùng, với ý nghĩa của vector gradient sẽ cho chúng ta biết hướng mà chúng ta đi trong một hàm nhiều biến f. Có thể hình dung nó như một cái la bàn giúp bạn tìm đến các đỉnh hoặc thung lũng - điểm cực trị trong một ngọn núi - hàm f. Đây là một công cụ đặc biệt hữu ích trong gradient descent mà chúng ta sẽ học về sau giúp cập nhật tham số mạng dần qua các vòng lặp tối ưu để hàm mất mát hội tụ về giá trị cực tiểu.

### Ý nghĩa thứ nhất: hướng dốc nhất

Đứng tại điểm $P(\mathbf{x}, f(\mathbf{x}))$ trên đồ thị, nếu quay mặt về hướng của $\nabla f(\mathbf{x})$ thì mặt cong đồ thị lên dốc "gắt" nhất. Nếu quay mặt về hướng $-\nabla f(\mathbf{x})$ thì mặt cong tuột dốc nhiều nhất.

![Hình 2: mặt cong z = f(x, y). Mũi tên đỏ là hướng dốc lên nhanh nhất (∇f), mũi tên xanh là hướng tuột dốc nhanh nhất (−∇f). Mũi tên đỏ nằm dưới đáy là hình chiếu của ∇f xuống mặt phẳng Oxy.](figures/gradient-surface.png)

### Ý nghĩa thứ hai: vuông góc với tập mức

Gradient của một hàm nhiều biến khả vi, nếu khác vector không, thì luôn vuông góc với tập mức của hàm ấy, đồng thời chỉ hướng tăng giá trị của mức.

![Hình 3: đường đồng mức của f trên mặt phẳng Oxy. Tại điểm được tô đỏ, ∇f vuông góc với tiếp tuyến (nét đứt) của đường đồng mức và chỉ về phía giá trị f lớn hơn.](figures/gradient-contour.png)

## Ma trận Hesse

**Định nghĩa.** Cho hàm số $n$ biến $f$ trơn đến cấp 2. Ma trận Hesse của $f$ là ma trận $n \times n$ gồm các đạo hàm riêng cấp hai:

$$
H_f = \left( \frac{\partial^2 f}{\partial x_i\,\partial x_j} \right)_{1 \le i, j \le n}, \qquad \text{với hai biến:} \quad H_f = \begin{pmatrix} f_{xx} & f_{xy} \\ f_{yx} & f_{yy} \end{pmatrix}.
$$

Theo [định lý Clairaut](#định-lý-clairaut-schwarz) thì $f_{xy} = f_{yx}$, nên $H_f$ là ma trận đối xứng. Ma trận này còn được gọi là **Hessian** (một số giáo trình chỉ dùng tên Hessian cho định thức của nó).

### Ý nghĩa của ma trận Hesse

Gradient cho biết độ dốc, còn ma trận Hesse cho biết **độ cong** của đồ thị. Khai triển Taylor đến bậc hai quanh điểm $\mathbf{a}$:

$$
f(\mathbf{a} + \Delta) \approx f(\mathbf{a}) + \nabla f(\mathbf{a}) \cdot \Delta + \tfrac12\,\Delta^\top H_f(\mathbf{a})\,\Delta.
$$

Các [vector riêng](/blog/eigenvalues/) của $H_f$ là các hướng cong chính, trị riêng tương ứng là độ cong theo hướng đó: dương thì đồ thị cong lên, âm thì cong xuống.

Trong gradient descent, hướng có trị riêng lớn là hướng mặt loss cong gắt, learning rate quá lớn sẽ làm loss dao động hoặc phân kỳ theo hướng này. Mạng có $n$ tham số thì $H_f$ có $n^2$ phần tử, nên thực tế người ta không tính nó trực tiếp.

### Phân loại điểm dừng

Tại điểm dừng thì $\nabla f = \mathbf{0}$, nên dáng điệu của $f$ quanh đó do $H_f$ quyết định. Với hàm hai biến, đặt $D = \det H_f = f_{xx}f_{yy} - f_{xy}^2$:

| Điều kiện | Trị riêng của $H_f$ | Kết luận |
|---|---|---|
| $D > 0$ và $f_{xx} > 0$ | đều dương | cực tiểu địa phương |
| $D > 0$ và $f_{xx} < 0$ | đều âm | cực đại địa phương |
| $D < 0$ | trái dấu | điểm yên ngựa |
| $D = 0$ | có số $0$ | chưa kết luận được |

![Hình 4: ba loại điểm dừng, ứng với ba dòng đầu của bảng.](figures/hessian-types.png)

**Ví dụ.** Xét $f(x, y) = x^4 + y^4 - 4xy + 1$. Giải $f_x = 4x^3 - 4y = 0$ và $f_y = 4y^3 - 4x = 0$ được ba điểm dừng $(0, 0)$, $(1, 1)$, $(-1, -1)$. Ta có

$$
H_f = \begin{pmatrix} 12x^2 & -4 \\ -4 & 12y^2 \end{pmatrix}, \qquad D = 144x^2y^2 - 16.
$$

- Tại $(0, 0)$: $D = -16 < 0$, là điểm yên ngựa.
- Tại $(1, 1)$ và $(-1, -1)$: $D = 128 > 0$ và $f_{xx} = 12 > 0$, là cực tiểu.

## Nhân tử Lagrange

Bài toán: tìm cực trị của $f(x, y)$ với ràng buộc $g(x, y) = k$.

**Định lý.** Giả sử $f, g$ trơn đến cấp 1. Nếu $(x_0, y_0)$ là điểm cực trị của $f$ với ràng buộc $g(x, y) = k$ và $\nabla g(x_0, y_0) \ne \mathbf{0}$ thì tồn tại số $\lambda$ sao cho

$$
\boxed{\nabla f(x_0, y_0) = \lambda\,\nabla g(x_0, y_0)}
$$

Số $\lambda$ gọi là **nhân tử Lagrange**.

Tại cực trị, đi dọc theo đường ràng buộc không làm $f$ tăng hay giảm (xét ở bậc nhất), nên $\nabla f$ vuông góc với đường này. Mà $\nabla g$ cũng [vuông góc với đường mức](#ý-nghĩa-thứ-hai-vuông-góc-với-tập-mức) $g = k$, nên hai vector cùng phương.

![Hình 5: mặt cong z = x² + 2y². Đường đen trên mặt cong là những điểm được phép đi, chỗ cao nhất tô đỏ, chỗ thấp nhất tô xanh. Dưới đáy là hình chiếu cùng các đường đồng mức của f: tại các điểm cực trị, ∇f và ∇g cùng phương.](figures/lagrange-3d.png)

### Hàm Lagrange

Điều kiện trên và ràng buộc được gộp vào một hàm:

$$
\mathcal{L}(x, y, \lambda) = f(x, y) - \lambda\,\big(g(x, y) - k\big).
$$

Cho đạo hàm riêng theo $x, y$ bằng $0$ thì được $\nabla f = \lambda \nabla g$, theo $\lambda$ thì được $g(x, y) = k$. Vậy chỉ cần tìm điểm dừng của $\mathcal{L}$. Với nhiều ràng buộc $g_1 = k_1, \dots, g_p = k_p$ thì mỗi ràng buộc có một nhân tử riêng.

**Ví dụ.** Tìm giá trị lớn nhất, nhỏ nhất của $f = x^2 + 2y^2$ trên đường tròn $x^2 + y^2 = 1$.

$$
\begin{cases} 2x = \lambda \cdot 2x \\ 4y = \lambda \cdot 2y \\ x^2 + y^2 = 1 \end{cases} \iff \begin{cases} x(1 - \lambda) = 0 \\ y(2 - \lambda) = 0 \\ x^2 + y^2 = 1 \end{cases}
$$

- $\lambda = 1$: được $(\pm 1, 0)$ với $f = 1$.
- $x = 0$: được $(0, \pm 1)$ với $\lambda = 2$ và $f = 2$.

Vậy giá trị nhỏ nhất là $1$, lớn nhất là $2$.

Bài [PCA](/blog/pca/#giải-bằng-nhân-tử-lagrange) dùng đúng phương pháp này để tìm các trục chính.
