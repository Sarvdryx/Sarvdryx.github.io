---
title: 'Phép biến đổi Fourier: từ bộ lọc tần số âm thanh cho đến công cụ xử lý ảnh'
date: '2026-12-22'
summary: 'Bài hôm nay mình sẽ cùng mọi người tìm hiểu phép biến đổi Fourier theo hướng dễ hình dung nhất: công thức chỉ nói sơ, còn lại là xem nó làm được gì trên ảnh. Làm sao mà từ xử lý tín hiệu tần số âm…'
lessons:
- fourier
tags:
- xử lý ảnh
- fourier
- tần số
lang: vi
---

Bài hôm nay mình sẽ cùng mọi người tìm hiểu phép biến đổi Fourier theo hướng dễ hình dung nhất: công thức chỉ nói sơ, còn lại là xem nó làm được gì trên ảnh. Làm sao mà từ xử lý tín hiệu tần số âm thanh mà mang qua ảnh được? Tác dụng của phép biến đổi này là gì? Các bạn hãy cùng mình khám phá qua bài đọc sau nhé!

## 1. Sơ lược về miền tần số trong xử lý tín hiệu âm thanh và ảnh

Trong tín hiệu âm thanh, đôi khi chúng ta gặp phải những tạp âm và cần loại bỏ nó. Một hướng tiếp cận cho vấn đề này đó chính là chuyển âm thanh sang **miền tần số** bằng phép biến đổi Fourier. Một đoạn âm thanh phức tạp thật ra là tổng của nhiều sóng đơn giản, mỗi sóng có tần số riêng. Khi đã tách được các sóng đó ra, muốn bỏ tạp âm thì ta chỉ cần bỏ những tần số của nó rồi cộng phần còn lại.

![Hình 1: tín hiệu bên trái là tổng của ba sóng ở giữa. Biểu đồ bên phải ghi lại mỗi sóng có tần số bao nhiêu và mạnh cỡ nào, đó chính là miền tần số.](figures/fourier-1d-tach-song.png)

Tương tự như vậy, ta có thể áp dụng ý tưởng này lên ảnh. Âm thanh thay đổi theo thời gian, còn ảnh thay đổi theo vị trí: đi ngang qua bức ảnh, độ sáng lúc tăng lúc giảm, cũng giống như một con sóng. Vì ảnh có hai chiều nên "sóng" của ảnh là các **vân** sáng tối:

![Hình 2: sáu vân cơ bản ứng với sáu cặp (u, v).](figures/fourier-van-2d.png)

Mỗi vân được xác định bởi một cặp số $(u,v)$:

- $u$ là số lần vân lặp lại theo chiều ngang của ảnh, $v$ là số lần lặp lại theo chiều dọc.
- $(0,0)$ không lặp lại lần nào nên chỉ là một mảng phẳng, ứng với độ sáng nền.
- $(1,0)$ và $(4,0)$ chỉ đổi theo chiều ngang nên ra vân đứng. $u$ càng lớn thì vân càng dày.
- $(0,3)$ chỉ đổi theo chiều dọc nên ra vân ngang.
- $(2,2)$ và $(3,5)$ đổi theo cả hai chiều nên ra vân nghiêng.

Mọi bức ảnh xám đều có thể ghép lại từ các vân như vậy, mỗi vân có độ đậm nhạt và vị trí lệch khác nhau. Biến đổi Fourier trả lời câu hỏi: **trong ảnh này, mỗi vân góp bao nhiêu?** Câu trả lời được ghi thành một tấm bản đồ gọi là **phổ**, mỗi điểm $(u,v)$ trên phổ ứng với một vân.

![Hình 3: cùng một bức ảnh ở hai miền. Bên phải, điểm càng sáng thì vân tương ứng góp càng nhiều.](figures/fourier-cv-pho.png)

Cách đọc phổ:

- **Gần tâm là tần số thấp**: vân thưa, độ sáng đổi từ từ, ứng với nền trời, mảng áo khoác.
- **Xa tâm là tần số cao**: vân dày, độ sáng đổi đột ngột, ứng với cạnh, chi tiết nhỏ như cỏ, và nhiễu.
- Các vệt sáng xiên đến từ các cạnh thẳng dài trong ảnh như chân máy. Vệt trên phổ vuông góc với cạnh tạo ra nó.

Nhờ vậy, những việc như làm mờ hay lấy cạnh trở thành chuyện giữ vùng nào, bỏ vùng nào trên phổ.

## 2. Công thức của phép biến đổi

$$
F(u,v)=\frac{1}{MN}\sum_{x=0}^{M-1}\sum_{y=0}^{N-1}f(x,y)\,e^{-i2\pi\left(\frac{ux}{M}+\frac{vy}{N}\right)}
$$

| Đại lượng | Là gì |
|---|---|
| $f(x,y)$ | độ sáng của pixel ở cột $x$, hàng $y$ |
| $M, N$ | chiều rộng và chiều cao của ảnh, tính bằng pixel |
| $(u,v)$ | vân đang xét |
| $e^{-i2\pi(\dots)}$ | vân mẫu $(u,v)$. Vì $e^{-i\theta}=\cos\theta-i\sin\theta$ nên đây là cách viết gọn một vân cos và một vân sin cùng lúc |
| $\sum\sum$ và $\frac{1}{MN}$ | cộng trên mọi pixel rồi chia cho số pixel, tức là lấy trung bình |
| $F(u,v)$ | một số phức cho biết vân $(u,v)$ góp vào ảnh thế nào |

**Ý nghĩa:** đem ảnh nhân với vân mẫu tại từng pixel rồi lấy trung bình. Nếu ảnh có chứa vân đó, các tích cùng chiều cộng dồn thành số lớn. Nếu không, phần dương và phần âm bù nhau, kết quả gần 0. Làm lần lượt với mọi cặp $(u,v)$ thì được cả tấm phổ.

Số phức $F(u,v)$ chứa hai thông tin: **biên độ** $|F|$ cho biết vân đậm hay nhạt (thứ ta vẽ ở Hình 3), và **pha** (góc của số phức) cho biết vân nằm lệch đi bao nhiêu. Riêng $F(0,0)$ là độ sáng trung bình của ảnh.

Chiều ngược lại, cộng tất cả các vân theo đúng phần đóng góp của chúng thì ra lại ảnh ban đầu:

$$
f(x,y)=\sum_{u=0}^{M-1}\sum_{v=0}^{N-1}F(u,v)\,e^{+i2\pi\left(\frac{ux}{M}+\frac{vy}{N}\right)}
$$

## 3. Định lý chập

- **Nhân** ($\cdot$): nhân giá trị tại cùng vị trí, không trượt, không cộng dồn.
- **Chập** ($*$): trượt kernel qua ảnh, tại mỗi vị trí nhân các cặp giá trị rồi cộng lại. Làm mờ, làm sắc, tìm cạnh đều là chập.

$$
\mathcal F\{f*h\}=F\cdot H\qquad\qquad \mathcal F\{f\cdot h\}=F*H
$$

Nói cách khác, **chập ở miền không gian chính là nhân ở miền tần số**.

Lý do: dịch ảnh chỉ làm xoay pha phổ, $f(x-m)\leftrightarrow F(u)e^{-i2\pi um/M}$. Chập là cộng các bản dịch có trọng số, nên trong tần số nó thành $F(u)$ nhân với một tổng chính là $H(u)$ (sai khác một hằng số tùy cách chuẩn hóa).

**Khi nào dùng miền nào?** Ảnh $n$ pixel, kernel $K\times K$:

- Chập trực tiếp: $n\cdot K^2$ phép nhân.
- Qua tần số: 2 lần FFT (mỗi lần cỡ $n\log_2 n$) cộng $n$ phép nhân.

Với ảnh $512\times512$, mỗi pixel tốn $K^2$ so với khoảng $37$. Kernel $3\times3$ hay $5\times5$ thì chập trực tiếp nhanh hơn; kernel $31\times31$ thì tần số nhanh hơn khoảng 25 lần.

## 4. Quy trình lọc

1. $F=\text{FFT}(f)$: đưa ảnh sang miền tần số.
2. Chuẩn bị bộ lọc $H$: đệm kernel cho bằng kích thước ảnh rồi lấy $H=\text{FFT}(h)$, hoặc thiết kế thẳng $H$ như mục 5.
3. $G=H\cdot F$: nhân từng điểm, vân nào muốn bỏ thì nhân với 0.
4. $g=\text{IFFT}(G)$: đưa kết quả về lại thành ảnh.

Trong đó:

- **FFT** (Fast Fourier Transform) là thuật toán tính đúng công thức ở mục 2 nhưng nhanh hơn nhiều: với ảnh $n$ pixel, độ phức tạp giảm từ $O(n^2)$ còn $O(n\log n)$.
- **IFFT** là phép biến đổi Fourier ngược, giúp khôi phục ảnh sau khi được xử lý qua nhân lọc trong miền tần số.

Hai điều cần nhớ khi code:

- FFT trả về phổ có tần số thấp ở **bốn góc**. Ta dùng `fftshift` để dời về tâm cho dễ thiết kế $H$, và `ifftshift` để trả lại chỗ cũ trước khi IFFT.
- Phép nhân này cho ra **chập vòng**: mép trái ảnh bị trộn với mép phải, mép trên trộn với mép dưới. Muốn có chập thông thường thì đệm ảnh lên $2M\times2N$ trước.

## 5. Các bộ lọc

Bộ lọc $H(u,v)$ là một mặt nạ trên phổ đã dịch tâm: $H\approx1$ thì giữ vân, $H\approx0$ thì bỏ. Như đã thấy ở mục 1, gần tâm là vùng mượt, xa tâm là cạnh và nhiễu. Ký hiệu $D$ là khoảng cách tới tâm, $D_0$ là bán kính cắt.

**Thông thấp (làm mượt, giảm nhiễu):** giữ vùng gần tâm.

| Bộ lọc | $H$ | Đặc điểm |
|---|---|---|
| Ideal | $1$ nếu $D\le D_0$, ngược lại $0$ | gây vân gợn (ringing) |
| Butterworth | $\frac{1}{1+(D/D_0)^{2n}}$ | mượt hơn, $n$ lớn thì gần Ideal |
| Gaussian | $e^{-D^2/2D_0^2}$ | êm nhất, không ringing |

Vì sao Ideal gây ringing? Mặt nạ của nó bị cắt vuông vức, nên kernel tương ứng trong không gian dao động lan rộng. Chập với ảnh, các dao động này in thành vân quanh cạnh. Gaussian biến đổi Fourier vẫn ra Gaussian, không dao động, nên không có ringing.

![Hình 4: trên là dạng H theo khoảng cách D của ba bộ lọc thông thấp. Dưới là kết quả trên ảnh thử: Ideal để lại vân gợn quanh hình vuông và hình tròn, Gaussian thì mượt, còn thông cao Gaussian chỉ giữ lại đường viền.](figures/fourier-bo-loc.png)

**Thông cao (giữ cạnh, chi tiết):** $H_{\text{cao}}=1-H_{\text{thấp}}$, mỗi loại giữ đặc điểm của bản thông thấp tương ứng.

**Laplacian (làm sắc):** $H=-4\pi^2(u^2+v^2)$ khuếch đại tần số cao và xóa nền. Để làm sắc mà vẫn giữ nền:

$$
g=f-c\,\nabla^2f\quad\leftrightarrow\quad G=\big(1+4\pi^2c\,(u^2+v^2)\big)F,\qquad c>0
$$

Trong hai công thức Laplacian, $u, v$ được chia cho kích thước ảnh tương ứng, tức tính theo số chu kỳ trên một pixel.

## 6. Kết quả lọc

### Kết quả: thông thấp

![Hình 5: ba bộ lọc thông thấp với D₀ = 30. Hàng trên là bộ lọc H, hàng giữa là phổ sau khi nhân, hàng dưới là ảnh kết quả.](figures/fourier-cv-thong-thap.png)

Đọc từng cột từ trên xuống: $H$ che phần xa tâm, phổ mất các vân dày, ảnh mất chi tiết nhỏ nên mờ đi. Ba ảnh mờ gần như nhau, nhưng cột Ideal có vân gợn lan khắp nền trời và quanh người, còn Gaussian thì êm.

### Kết quả: thông cao và làm sắc

![Hình 6: thông cao Gaussian (D₀ = 30) và làm sắc bằng Laplacian (c = 0,3). Ảnh thông cao đã lấy trị tuyệt đối và tăng sáng 3 lần cho dễ nhìn.](figures/fourier-cv-thong-cao.png)

- **Thông cao**: tâm phổ bị xóa nên nền trời và mảng áo chuyển thành đen, chỉ còn đường viền và chi tiết của cỏ.
- **Làm sắc**: tâm phổ giữ nguyên ($H=1$), càng ra xa càng được khuếch đại. Ảnh vẫn đủ nền nhưng cạnh và cỏ gắt hơn. Nhiễu cũng ở tần số cao nên sẽ bị khuếch đại theo, vì vậy đừng chọn $c$ quá lớn.

### Kiểm tra định lý chập

Lấy một nhân lọc $h$ quen thuộc ở miền không gian, đưa nó qua FFT rồi nhân. Theo định lý chập, kết quả phải giống hệt khi trượt $h$ trên ảnh.

![Hình 7: từ trái sang: kernel Gaussian 31×31, phổ của nó, kết quả nhân ở miền tần số, và kết quả chập trực tiếp bằng cv2.filter2D.](figures/fourier-cv-kernel.png)

Hai ảnh bên phải lệch nhau nhiều nhất khoảng 0,0003 trên thang 0–255, tức chỉ là sai số làm tròn. Cũng để ý rằng phổ của kernel làm mờ là một đốm sáng ở tâm: **làm mờ bằng Gaussian chính là một bộ lọc thông thấp.**
