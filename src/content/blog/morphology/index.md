---
title: 'Phép toán hình thái: co, giãn, mở và đóng'
date: '2026-12-28'
summary: 'Phần tử cấu trúc, phép co, giãn, mở, đóng, gradient hình thái và top-hat: mỗi phép là gì, dùng để làm gì, công thức và ví dụ, áp dụng để dọn ảnh đồng xu.'
lessons:
- morphology
tags:
- xử lý ảnh
- hình thái học
- morphology
lang: vi
---

> **Bài này trả lời:** làm sao xóa đốm, lấp lỗ trong ảnh nhị phân mà giữ được hình dạng đối tượng?
>
> **Nên đọc trước:** [Phân ngưỡng ảnh](/blog/thresholding/).

## Phép toán hình thái

**Phép toán hình thái** (morphological operation) thay đổi hình dạng của các vùng trắng trong ảnh nhị phân, bằng cách xét mỗi pixel cùng các pixel xung quanh nó.

Nó dùng để sửa ảnh sau khi phân ngưỡng: xóa đốm nhỏ, lấp lỗ, tách hai vật dính nhau hoặc nối các đoạn bị đứt. Ảnh đồng xu ở [bài trước](/blog/thresholding/) còn đúng hai lỗi loại này, vài đốm trắng trên nền và nhiều lỗ đen trong đồng xu.

Cả bài dựa trên hai phép cơ bản là co và giãn. Phép mở và phép đóng là hai cách ghép chúng lại.

### Phần tử cấu trúc

**Phần tử cấu trúc** (structuring element) $B$ quy định những pixel nào được coi là xung quanh. Nó giống cửa sổ trong [lọc không gian](/blog/image-smoothing/), nhưng có hình dạng tùy chọn và không có trọng số: mỗi vị trí chỉ thuộc hoặc không thuộc $B$.

![Hình 1: ba phần tử cấu trúc cỡ 5×5 hay dùng. Ô màu thuộc B, ô có viền đậm là tâm.](figures/morphology-elements.png)

## Phép co

**Phép co** (erosion) thu nhỏ vùng trắng. Pixel ra là trắng chỉ khi đặt tâm $B$ tại đó thì mọi pixel thuộc $B$ đều trắng.

Phép này xóa các đốm nhỏ hơn $B$ và tách hai vật nối nhau bằng một cầu mảnh. Đổi lại, mọi vật đều bị mỏng đi một lớp.

Với $B$ là tập các độ dời $(i, j)$ tính từ tâm, phép co lấy giá trị nhỏ nhất:

$$
(f \ominus B)(x, y) = \min_{(i, j) \in B} f(x + i,\ y + j).
$$

Trên ảnh chỉ có $0$ và $255$, giá trị nhỏ nhất bằng $255$ đúng khi mọi pixel trong $B$ đều trắng. Công thức này cũng dùng được cho ảnh xám, khi đó nó làm ảnh tối đi và xóa các chấm sáng nhỏ.

## Phép giãn

**Phép giãn** (dilation) mở rộng vùng trắng. Pixel ra là trắng khi có ít nhất một pixel thuộc $B$ là trắng.

Phép này lấp các lỗ nhỏ hơn $B$ và nối các đoạn bị đứt. Đổi lại, mọi vật đều dày thêm một lớp, kể cả đốm nhiễu.

$$
(f \oplus B)(x, y) = \max_{(i, j) \in B} f(x - i,\ y - j).
$$

Dấu trừ không làm thay đổi kết quả khi $B$ đối xứng qua tâm, như ba phần tử ở hình 1.

![Hình 2: phép co và phép giãn với B là hình vuông 3×3. Ô xanh là pixel trắng của ảnh. Ô nhạt có viền đứt là phần bị mất sau khi co, ô cam là phần thêm vào sau khi giãn.](figures/morphology-basic.png)

**Ví dụ trên ảnh xám.** Một hàng pixel có một đỉnh sáng $80$ và một điểm tối $2$, $B$ gồm ba ô ngang. Ở hai đầu chỉ lấy các pixel nằm trong ảnh:

| $f$ | 10 | 12 | 80 | 11 | 13 | 12 | 2 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|
| Co | 10 | 10 | 11 | 11 | 11 | 2 | 2 | 2 | 11 |
| Giãn | 12 | 80 | 80 | 80 | 13 | 13 | 12 | 12 | 12 |

Phép co xóa đỉnh $80$ nhưng làm điểm tối $2$ rộng ra. Phép giãn thì ngược lại.

## Phép mở

**Phép mở** (opening) là co rồi giãn với cùng phần tử cấu trúc:

$$
f \circ B = (f \ominus B) \oplus B.
$$

Nó dùng để xóa đốm trắng mà không làm vật nhỏ đi. Phép co xóa hẳn những vùng không chứa nổi $B$. Những vùng còn lại bị mỏng đi một lớp, và phép giãn trả lại lớp đó. Góc nhọn và những chỗ hẹp hơn $B$ thì không được trả lại, nên vật có thể bị bo góc.

## Phép đóng

**Phép đóng** (closing) là giãn rồi co với cùng phần tử cấu trúc:

$$
f \bullet B = (f \oplus B) \ominus B.
$$

Nó dùng để lấp lỗ đen và nối khe hẹp mà không làm vật to ra. Phép giãn lấp kín những lỗ không chứa nổi $B$. Những vùng trắng dày thêm một lớp, và phép co bỏ lớp đó đi.

![Hình 3: hàng trên là phép mở, đốm trắng biến mất ở bước co và không quay lại. Hàng dưới là phép đóng, lỗ đen được lấp ở bước giãn và không mở ra lại.](figures/morphology-open-close.png)

**Ví dụ trên ảnh xám.** Cùng hàng pixel ở trên:

| $f$ | 10 | 12 | 80 | 11 | 13 | 12 | 2 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|
| Mở | 10 | 11 | **11** | 11 | 11 | 11 | 2 | 11 | 11 |
| Đóng | 12 | 12 | 80 | 13 | 13 | 12 | **12** | 12 | 12 |

Phép mở cắt đỉnh $80$ và giữ điểm tối. Phép đóng lấp điểm tối $2$ và giữ đỉnh.

### Tính chất của phép mở và phép đóng

- Phép mở chỉ bớt đi, phép đóng chỉ thêm vào: $f \circ B \le f \le f \bullet B$ tại mọi pixel.
- Làm lại lần thứ hai với cùng $B$ không đổi gì thêm: $(f \circ B) \circ B = f \circ B$, và phép đóng cũng vậy. Muốn tác động mạnh hơn thì phải tăng cỡ của $B$.
- Mở vùng trắng tương đương với đóng vùng đen. Với $B$ đối xứng, đóng $f$ bằng cách lấy âm bản, mở, rồi lấy âm bản lần nữa.

## Dọn ảnh đồng xu

Ảnh đồng xu sau phân ngưỡng cần cả hai việc: lấp lỗ bằng phép đóng và xóa đốm bằng phép mở. Dùng phần tử elip $5 \times 5$ và đếm số vùng trắng cùng số pixel nằm trong lỗ:

| Cách làm | Số vùng trắng | Số pixel lỗ |
|---|---|---|
| Sau phân ngưỡng | 32 | 1830 |
| Chỉ mở | 30 | 839 |
| Chỉ đóng | 29 | 0 |
| Mở rồi đóng | 27 | 626 |
| Đóng rồi mở | **24** | **0** |

![Hình 4: ảnh đồng xu sau phân ngưỡng, sau phép đóng, và sau đóng rồi mở. Hàng dưới phóng to vùng trong khung cam.](figures/morphology-clean.png)

Đóng rồi mở cho đúng 24 vùng, bằng số đồng xu, và không còn lỗ. Thứ tự ngược lại kém hơn vì phép mở làm các lỗ trong đồng xu rộng ra trước, và phép đóng sau đó không lấp lại được hết. Với ảnh có nhiều đốm nhiễu nằm sát nhau thì nên mở trước, nếu không phép đóng sẽ nối các đốm thành mảng lớn.

## Chọn phần tử cấu trúc

**Cỡ** phải lớn hơn lỗi cần sửa, nhỏ hơn vật cần giữ và nhỏ hơn khoảng cách giữa các vật. Kết quả đóng rồi mở với phần tử elip cỡ $k$:

| $k$ | 3 | 5 | 7 | 9 | 15 |
|---|---|---|---|---|---|
| Số vùng trắng | 24 | 24 | 24 | 23 | 21 |
| Số pixel lỗ | 231 | 0 | 0 | 0 | 0 |

Cỡ 3 chưa lấp hết lỗ. Từ cỡ 9, phép đóng nối hai đồng xu nằm gần nhau thành một. Ta chọn 5.

**Hình dạng** nên giống vật cần giữ:

- Elip cho vật tròn.
- Hình chữ nhật cho vật có cạnh thẳng ngang dọc.
- Một hàng $1 \times k$ để chỉ giữ các đường ngang, một cột $k \times 1$ để chỉ giữ các đường dọc.

Phép mở xét hình dạng chứ không xét diện tích. Với phần tử vuông $3 \times 3$, một đường thẳng dày 1 pixel, dài 13 pixel bị xóa hoàn toàn, còn một khối $3 \times 3$ chỉ có 9 pixel được giữ nguyên.

## Các phép ghép khác

### Gradient hình thái

**Gradient hình thái** là hiệu của ảnh giãn và ảnh co. Nó cho đường viền của vật trên ảnh nhị phân, và cho biết nơi mức xám thay đổi mạnh trên ảnh xám:

$$
(f \oplus B) - (f \ominus B).
$$

Khác với gradient trong bài [Phát hiện cạnh](/blog/edge-detection/), nó không cho biết hướng của cạnh.

### Top-hat và black-hat

**Top-hat** là ảnh gốc trừ đi ảnh mở. Nó lấy ra các vật sáng nhỏ hơn $B$ và bỏ phần nền thay đổi chậm:

$$
f - (f \circ B).
$$

Khi $B$ lớn hơn mọi vật, phép mở xóa hết vật và chỉ còn nền, nên hiệu là các vật trên nền gần bằng $0$. Đây là cách thứ ba để xử lý ánh sáng không đều, bên cạnh hai cách ở bài trước. Trên ảnh `coins`, top-hat với elip cỡ $101$, rồi Otsu, rồi đóng và mở cỡ $5$ cũng cho 24 vùng.

**Black-hat** là ảnh đóng trừ đi ảnh gốc, $(f \bullet B) - f$. Nó lấy ra các vật tối nhỏ hơn $B$ trên nền sáng, như chữ trên trang giấy có bóng.

![Hình 5: gradient hình thái của ảnh đồng xu đã dọn, nền ước lượng bằng phép mở cỡ 101, và kết quả top-hat có nền gần đen đều.](figures/morphology-tophat.png)

## Dễ nhầm

- Phép toán tác động lên vùng **trắng**. Đối tượng tối trên nền sáng mà không đảo ảnh trước thì "mở" sẽ có tác dụng như lấp lỗ của đối tượng.
- Hai lần phép mở $3 \times 3$ không bằng một lần $5 \times 5$, vì phép mở lũy đẳng. Trong OpenCV, `MORPH_OPEN` với `iterations=2` là co hai lần rồi giãn hai lần, khác với gọi phép mở hai lần.
- `cv2.dilate` không lật phần tử cấu trúc. Với $B$ không đối xứng, kết quả khác định nghĩa $A \oplus B$ ở trên, cần truyền `B[::-1, ::-1]`. Nếu tâm của $B$ không nằm chính giữa thì phải đổi cả `anchor` theo.
- `getStructuringElement` với `MORPH_ELLIPSE` cỡ nhỏ không tròn hẳn. Cỡ $3$ cho ra hình chữ thập.
- Trừ hai ảnh `uint8` theo thứ tự sai, ví dụ ảnh co trừ ảnh gốc, sẽ tràn số thành giá trị lớn.

## Bài tiếp theo

Ảnh đã sạch nhưng mới chỉ là các pixel trắng và đen. Để biết mỗi pixel thuộc đồng xu nào, ta cần [thành phần liên thông](/blog/connected-components/).

## Tham khảo

- R. C. Gonzalez, R. E. Woods, *Digital Image Processing*, chương 9.
- J. Serra, *Image Analysis and Mathematical Morphology*, 1982.
- Tài liệu OpenCV, [Morphological Transformations](https://docs.opencv.org/4.x/d9/d61/tutorial_py_morphological_ops.html).
