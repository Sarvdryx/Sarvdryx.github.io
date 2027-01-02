---
title: 'PCA: giảm chiều dữ liệu mà giữ được nhiều thông tin nhất'
date: '2026-12-24'
summary: 'Giảm chiều dữ liệu mà giữ được nhiều thông tin nhất: từ ý tưởng đổi hệ trục, bài toán tối ưu với nhân tử Lagrange cho tới ví dụ tính tay.'
lessons:
- eigen-pca
tags:
- đại số tuyến tính
- PCA
- giảm chiều
lang: vi
---

> **Bài này trả lời:** nếu chỉ được giữ lại vài con số cho mỗi mẫu dữ liệu thì nên giữ những con số nào?
>
> **Nên đọc trước:** [Ma trận trực giao](/blog/vectors-and-matrices/#ma-trận-trực-giao), [Tích vô hướng](/blog/norms-dot-cosine/#tích-vô-hướng), [Trị riêng và vector riêng](/blog/eigenvalues/). Phần hiệp phương sai nằm ở [bài mở đầu Xác suất thống kê](/blog/probability-basics/#hiệp-phương-sai).

Để khởi động sao cho các bạn dễ hình dung nhất, mình sẽ lấy ví dụ đơn giản sau. Giả sử chúng ta có một vật thể 3D và chúng ta muốn nhìn nó ở góc nhìn 2D sao cho lượng thông tin (hình dáng, cấu trúc,...) được bảo toàn tối đa. Đấy là ý tưởng cốt lõi của phép PCA.

## Vấn đề

Một bức ảnh $1024 \times 1024$ có hơn $10^6$ điểm ảnh. Nếu coi mỗi điểm ảnh là một chiều thì mỗi bức ảnh là một vector trong không gian $10^6$ chiều. Nhưng với một bức ảnh thông thường (không nhiễu), hai điểm ảnh nằm cạnh nhau thường có giá trị gần giống nhau, tức là trong không gian $10^6$ chiều ấy thì đa phần là bị lặp thông tin. Không chỉ ảnh, dữ liệu nào cũng hay gặp chuyện này, ví dụ chiều cao và cân nặng thường tăng cùng nhau.

Ta cần tìm một phép biến đổi làm giảm được số chiều dữ liệu nhưng vẫn đảm bảo những yêu cầu sau:

- giảm số chiều mà vẫn bảo toàn phần lớn đặc trưng chính (các chiều mới có phương sai lớn và không tương quan với nhau)
- cực tiểu hóa lượng thông tin bị mất

**PCA** (Principal Component Analysis) là phép biến đổi đó. Từ đây tới hết phần Lagrange, mình sẽ cùng các bạn tự dựng ra nó từng bước một.

## Đổi hệ trục

Ý tưởng gốc: đổi hẳn sang một hệ trục tọa độ mới, sao cho vài trục đầu đã mô tả gần đủ dữ liệu. Cho $\mathbf{x} \in \mathbb{R}^n$ là một mẫu dữ liệu **đã trừ trung bình**, tức là gốc tọa độ được dời về tâm của dữ liệu. Gọi các trục mới là $\mathbf{a}_1, \dots, \mathbf{a}_n$, điều kiện là chúng phải trực chuẩn (trực giao và có độ dài bằng 1):

$$
\mathbf{a}_i^\top \mathbf{a}_i = 1, \qquad \mathbf{a}_i^\top \mathbf{a}_j = 0 \quad (i \neq j).
$$

Tọa độ của $\mathbf{x}$ trên trục $\mathbf{a}_i$ chính là độ dài hình chiếu của $\mathbf{x}$ xuống trục đó. Ở bài [Tích vô hướng](/blog/norms-dot-cosine/#tích-vô-hướng) ta đã biết

$$
\mathbf{a}_i^\top \mathbf{x} = \|\mathbf{a}_i\|\, \|\mathbf{x}\| \cos\theta,
$$

mà $\|\mathbf{a}_i\| = 1$ nên chỉ còn lại $\|\mathbf{x}\|\cos\theta$, đúng bằng độ dài hình chiếu (có dấu). Đó là lý do ta ép các trục phải có độ dài 1. Vậy

$$
\boxed{y_i = \mathbf{a}_i^\top \mathbf{x}}
$$

Xếp các trục thành **cột** của ma trận $A = (\mathbf{a}_1\ \mathbf{a}_2\ \cdots\ \mathbf{a}_n)$ thì tính được cả $n$ tọa độ trong một phép nhân:

$$
\mathbf{y} = A^\top \mathbf{x}.
$$

**Ví dụ.** Trong mặt phẳng, lấy hai trục mới là $\mathbf{a}_1 = \frac{1}{\sqrt2}(1, 1)$ và $\mathbf{a}_2 = \frac{1}{\sqrt2}(1, -1)$. Điểm $\mathbf{x} = (2, 2)$ có tọa độ mới là $y_1 = \frac{2 + 2}{\sqrt2} = 2\sqrt2$ và $y_2 = \frac{2 - 2}{\sqrt2} = 0$. Ở hệ trục cũ phải nhớ hai số, ở hệ trục mới chỉ cần một, vì số còn lại bằng 0.

## Đi ngược lại từ y ra x

Vì các trục là trực chuẩn với nhau nên $A$ là [ma trận trực giao](/blog/vectors-and-matrices/#ma-trận-trực-giao): $A A^\top = I$. Nhân $A$ vào bên trái hai vế của $\mathbf{y} = A^\top\mathbf{x}$, ta được

$$
\mathbf{x} = A\mathbf{y} = y_1\mathbf{a}_1 + y_2\mathbf{a}_2 + \dots + y_n\mathbf{a}_n = \sum_{i=1}^{n} y_i \mathbf{a}_i.
$$

Khỏi phải tính ma trận nghịch đảo. Tới đây ta chỉ mới đổi hệ trục, giữ đủ $n$ tọa độ nên chưa mất gì cả.

## Giảm chiều dữ liệu

Thay vì giữ cả $n$ tọa độ thì ta lấy $k$ cái đầu thôi:

$$
\hat{\mathbf{x}} = \sum_{i=1}^{k} y_i \mathbf{a}_i \qquad (k < n).
$$

Lúc này phần dữ liệu mất mát sẽ là

$$
\|\mathbf{x} - \hat{\mathbf{x}}\|^2 = \Big\|\sum_{i=k+1}^{n} y_i\mathbf{a}_i\Big\|^2 = \sum_{i=k+1}^{n}\sum_{j=k+1}^{n} y_i y_j\, \mathbf{a}_i^\top\mathbf{a}_j = \boxed{\sum_{i=k+1}^{n} y_i^2}
$$

Sở dĩ biến đổi ra được như trên là vì khi $i = j$ thì $\mathbf{a}_i^\top\mathbf{a}_i = 1$ nên chỉ còn $y_i^2$, còn khi $i \neq j$ thì $\mathbf{a}_i^\top\mathbf{a}_j = 0$ do điều kiện trực chuẩn ban đầu. Nói gọn lại: **mất mát là tổng bình phương các tọa độ bị bỏ**.

## Tối ưu mất mát trên toàn bộ tập dữ liệu

Công thức trên mới tính cho một điểm. Hệ trục $A$ thì dùng chung cho mọi điểm, nên ta cần chọn nó sao cho mất mát **trung bình** trên cả tập dữ liệu là nhỏ nhất. Cách làm là cực tiểu kỳ vọng của độ mất mát:

$$
E\big[\|\mathbf{x} - \hat{\mathbf{x}}\|^2\big] = E\Big[\sum_{i=k+1}^{n} y_i^2\Big].
$$

Một số thì bằng chuyển vị của chính nó, nên $y_i = \mathbf{a}_i^\top\mathbf{x} = \mathbf{x}^\top\mathbf{a}_i$ và $y_i^2 = \mathbf{a}_i^\top\mathbf{x}\,\mathbf{x}^\top\mathbf{a}_i$. Vì $\mathbf{a}_i$ không phụ thuộc vào mẫu nên ta kéo nó ra ngoài kỳ vọng:

$$
E\big[\|\mathbf{x} - \hat{\mathbf{x}}\|^2\big] = \sum_{i=k+1}^{n} \mathbf{a}_i^\top \underbrace{E[\mathbf{x}\mathbf{x}^\top]}_{C}\, \mathbf{a}_i = \sum_{i=k+1}^{n} \mathbf{a}_i^\top C\,\mathbf{a}_i.
$$

$C$ chính là **ma trận hiệp phương sai** của dữ liệu (nhờ $\mathbf{x}$ đã trừ trung bình). Đường chéo của nó là phương sai của từng chiều, các ô còn lại cho biết hai chiều biến thiên cùng nhau thế nào. Chi tiết nằm ở [bài mở đầu Xác suất thống kê](/blog/probability-basics/#hiệp-phương-sai), còn ở đây chỉ cần nhớ hai điều:

- $C$ luôn đối xứng, nên theo [định lý phổ](/blog/eigenvalues/#ma-trận-đối-xứng) nó có đủ $n$ vector riêng trực chuẩn.
- Với $N$ mẫu, xếp mỗi mẫu đã trừ trung bình thành một dòng của $X_c \in \mathbb{R}^{N \times n}$ thì $C = \frac1N X_c^\top X_c$.

## Giải bằng nhân tử Lagrange

Bài toán đặt ra:

$$
\min_{\mathbf{a}_i}\ \sum_{i=k+1}^{n} \mathbf{a}_i^\top C\,\mathbf{a}_i \qquad \text{với } \mathbf{a}_i^\top\mathbf{a}_i = 1,\ \ \mathbf{a}_i^\top\mathbf{a}_j = 0\ (i \neq j).
$$

Đây là hàm nhiều biến có ràng buộc nên ta áp nhân tử Lagrange. Tạm thời mình chỉ đưa ràng buộc độ dài vào, còn ràng buộc vuông góc lát nữa sẽ tự thỏa:

$$
F = \sum_{i=k+1}^{n} \mathbf{a}_i^\top C\,\mathbf{a}_i + \sum_{i=k+1}^{n} \lambda_i\big(1 - \mathbf{a}_i^\top\mathbf{a}_i\big).
$$

Lấy đạo hàm theo từng $\mathbf{a}_i$ rồi cho bằng $\mathbf{0}$ (vì $C$ đối xứng nên đạo hàm của $\mathbf{a}^\top C\mathbf{a}$ là $2C\mathbf{a}$):

$$
\frac{\partial F}{\partial \mathbf{a}_i} = 2C\mathbf{a}_i - 2\lambda_i\mathbf{a}_i = \mathbf{0} \;\Rightarrow\; \boxed{C\mathbf{a}_i = \lambda_i\mathbf{a}_i}
$$

Đây đúng là định nghĩa của vector riêng. **Các trục cần tìm là các vector riêng của ma trận hiệp phương sai.** Ràng buộc vuông góc cũng xong luôn, vì các vector riêng của ma trận đối xứng chọn được vuông góc với nhau.

**Sai số bằng bao nhiêu?** Thay ngược vào: $\mathbf{a}_i^\top C\,\mathbf{a}_i = \lambda_i\,\mathbf{a}_i^\top\mathbf{a}_i = \lambda_i$. Do đó

$$
\boxed{E\big[\|\mathbf{x} - \hat{\mathbf{x}}\|^2\big] = \sum_{i=k+1}^{n} \lambda_i}
$$

Sai số là **tổng các trị riêng ứng với những trục bị bỏ**. Muốn nó nhỏ nhất thì phải bỏ những trị riêng nhỏ nhất, tức là xếp $\lambda_1 \ge \lambda_2 \ge \dots \ge \lambda_n$ rồi giữ $k$ trục đầu. Các trục được giữ gọi là **trục chính**, còn các tọa độ $y_i$ trên đó gọi là **thành phần chính** (principal component), đúng cái tên của PCA.

## Mất ít nhất cũng là trải rộng nhất

Nhìn lại $\mathbf{a}_i^\top C\,\mathbf{a}_i = \lambda_i$. Vế trái là $E[y_i^2]$, mà $y_i$ có trung bình bằng 0, nên đó cũng là phương sai của $y_i$. Vậy **trị riêng $\lambda_i$ chính là phương sai của dữ liệu dọc theo trục $\mathbf{a}_i$**. Giữ các trị riêng lớn nhất nghĩa là giữ những hướng mà dữ liệu trải rộng nhất.

Vì sao "trải rộng" lại là thông tin? Quay lại vật thể 3D ở đầu bài: nếu chọn góc nhìn mà mọi điểm chụm vào một chỗ thì không còn phân biệt được điểm nào với điểm nào. Góc nhìn tốt là góc mà các điểm tách nhau ra nhiều nhất.

![Hình 1: trái là dữ liệu và hai trục chính, độ dài mũi tên tỉ lệ với độ lệch chuẩn theo hướng đó. Phải là dữ liệu sau khi chiếu lên trục chính thứ nhất, đoạn xám là phần bị mất.](figures/pca-projection.png)

Giờ kiểm lại hai yêu cầu đặt ra ở phần [Vấn đề](#vấn-đề):

- **Phương sai lớn và không tương quan với nhau:** phương sai của $y_i$ là $\lambda_i$ và ta giữ các $\lambda_i$ lớn nhất. Với $i \neq j$ thì hiệp phương sai $E[y_i y_j] = \mathbf{a}_i^\top C\,\mathbf{a}_j = \lambda_j\,\mathbf{a}_i^\top\mathbf{a}_j = 0$, nên các chiều mới không còn lặp thông tin của nhau (theo nghĩa tuyến tính).
- **Mất ít thông tin nhất:** sai số là tổng các trị riêng nhỏ nhất, không có hệ trục trực chuẩn nào cho sai số nhỏ hơn.

## Các bước của PCA

1. Trừ trung bình từng cột: $X_c = X - \bar{\mathbf{x}}$, mỗi dòng của $X \in \mathbb{R}^{N \times n}$ là một mẫu.
2. Tính $C = \frac1N X_c^\top X_c$.
3. Tìm trị riêng, vector riêng của $C$, sắp theo trị riêng **giảm dần**.
4. Giữ $k$ vector riêng đầu làm các cột của $A_k \in \mathbb{R}^{n \times k}$.
5. Tọa độ mới: $Y = X_c A_k \in \mathbb{R}^{N \times k}$. Dựng lại gần đúng: $\hat{X} = Y A_k^\top + \bar{\mathbf{x}}$. Đây là $\mathbf{y} = A^\top\mathbf{x}$ và $\hat{\mathbf{x}} = \sum y_i\mathbf{a}_i$ ở trên, viết cho cả $N$ mẫu cùng lúc. Mỗi mẫu nằm theo dòng nên công thức bị chuyển vị.

**Chọn $k$ thế nào?** Nhìn tỉ lệ phương sai giữ lại, thường lấy $k$ nhỏ nhất để đạt khoảng 90 đến 95%:

$$
\frac{\lambda_1 + \dots + \lambda_k}{\lambda_1 + \dots + \lambda_n}.
$$

## Ví dụ tính tay

Bốn điểm $(5,5),\ (1,1),\ (4,2),\ (2,4)$. Trung bình là $(3, 3)$. Trừ đi thì còn $(2,2),\ (-2,-2),\ (1,-1),\ (-1,1)$.

$$
C = \frac14\begin{pmatrix} 4+4+1+1 & 4+4-1-1 \\ 4+4-1-1 & 4+4+1+1 \end{pmatrix} = \begin{pmatrix} 2{,}5 & 1{,}5 \\ 1{,}5 & 2{,}5 \end{pmatrix}.
$$

$\det(C - \lambda I) = (2{,}5 - \lambda)^2 - 1{,}5^2 = 0$ cho $\lambda_1 = 4$ với $\mathbf{a}_1 = \frac{1}{\sqrt2}(1,1)$, và $\lambda_2 = 1$ với $\mathbf{a}_2 = \frac{1}{\sqrt2}(1,-1)$.

Chỉ giữ $\mathbf{a}_1$ thì còn $4/5 = 80\%$ phương sai. Tọa độ mới của điểm $(5,5)$ là $(2,2)\cdot\mathbf{a}_1 = 2\sqrt2 \approx 2{,}83$. Hai điểm $(4,2)$ và $(2,4)$ đều chiếu về $0$: chúng chỉ khác nhau theo hướng $\mathbf{a}_2$ đã bị bỏ.

## Chú ý

- **Quên trừ trung bình:** trục đầu tiên khi đó chỉ về phía điểm trung bình chứ không phải hướng dữ liệu trải rộng.
- **Đơn vị khác nhau:** đặc trưng đo bằng mm có phương sai lớn gấp triệu lần khi đo bằng m, và sẽ chiếm hết trục đầu. Nếu các đặc trưng khác đơn vị thì chia thêm cho độ lệch chuẩn.
- **Rò rỉ dữ liệu:** trung bình và $A_k$ chỉ được tính trên tập train, rồi áp dụng cho val và test.
- **PCA không biết nhãn.** Hướng trải rộng nhất chưa chắc là hướng tách các lớp tốt nhất.

## Bài tiếp theo

Với ảnh $1024 \times 1024$ thì $C$ có $10^{12}$ phần tử, không thể tính trực tiếp. [SVD](/blog/svd/) cho ra cùng kết quả mà không cần lập $C$. Ứng dụng PCA vào xử lý ảnh nằm ở [phép biến đổi Karhunen–Loève](/blog/karhunen-loeve/).

## Tham khảo

- Slide Toán ứng dụng và thống kê, bài Phân tích ma trận, HCMUS.
- I. Goodfellow, Y. Bengio, A. Courville, *Deep Learning*, chương 2.
