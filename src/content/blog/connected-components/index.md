---
title: Thành phần liên thông
date: '2026-12-28'
summary: Thành phần liên thông là gì, thuật toán hai lượt với union-find, đo diện tích và vị trí từng vật, lọc theo diện tích và quy trình đếm đồng xu từ đầu tới cuối.
lessons:
- connected-components
tags:
- xử lý ảnh
- connected components
- union-find
lang: vi
---

> **Bài này trả lời:** làm sao biết mỗi pixel trắng thuộc vật nào, để đếm và đo từng vật?
>
> **Nên đọc trước:** [Phép toán hình thái](/blog/morphology/).

## Thành phần liên thông

**Thành phần liên thông** (connected component) là một nhóm pixel trắng nối liền với nhau và tách khỏi mọi pixel trắng khác. **Đánh nhãn** (labeling) là gán cho mỗi nhóm một số riêng $1, 2, 3, \dots$, còn nền mang số $0$.

Phép này dùng để đếm vật và để đo từng vật. Sau [bài trước](/blog/morphology/), ta đã có ảnh nhị phân sạch của 24 đồng xu, nhưng mỗi pixel chỉ có giá trị 0 hoặc 255, chưa cho biết nó thuộc đồng xu nào. Ảnh nhãn bổ sung thông tin đó.

### Liên thông 4 và liên thông 8

Hai pixel trắng được coi là nối với nhau tùy theo cách định nghĩa [lân cận](/blog/digital-image/#lân-cận):

- **Liên thông 4**: chỉ tính bốn pixel chung cạnh.
- **Liên thông 8**: tính cả bốn pixel chéo góc.

![Hình 1: cùng một ảnh. Theo liên thông 4 có ba thành phần, theo liên thông 8 có hai, vì hai pixel chéo góc ở bên phải được nối lại.](figures/components-connectivity.png)

Liên thông 8 thường được dùng cho vật, để nét chéo mảnh không bị đứt thành nhiều mảnh. Khi đó nền nên xét theo liên thông 4. Nếu cả hai cùng dùng liên thông 8, nền bên trong một vòng tròn mảnh sẽ nối ra ngoài qua khe giữa hai pixel chéo.

## Thuật toán hai lượt

**Thuật toán hai lượt** (two-pass) đánh nhãn bằng cách quét ảnh hai lần từ trái sang phải, từ trên xuống dưới. Lượt một gán nhãn tạm và ghi lại những nhãn thuộc cùng một vật. Lượt hai thay nhãn tạm bằng nhãn cuối.

**Lượt một.** Với mỗi pixel trắng, xem các lân cận đã được quét, tức là bên trái và hàng phía trên:

1. Nếu không có lân cận nào trắng, gán một nhãn mới.
2. Nếu có, gán nhãn nhỏ nhất trong số nhãn của chúng.
3. Nếu các lân cận mang nhiều nhãn khác nhau, ghi lại rằng các nhãn đó tương đương.

**Lượt hai.** Thay mỗi nhãn bằng nhãn đại diện của nhóm tương đương, rồi đánh số lại từ $1$.

**Ví dụ.** Ảnh ở hình 1 với liên thông 8:

$$
f = \begin{bmatrix} 1&0&1&0&0&0 \\ 1&0&1&0&0&1 \\ 1&1&1&0&1&0 \\ 0&0&0&0&0&0 \end{bmatrix}
$$

| Pixel (cột, hàng) | Nhãn của lân cận đã quét | Việc làm |
|---|---|---|
| $(0, 0)$ | không có | nhãn mới 1 |
| $(2, 0)$ | không có | nhãn mới 2 |
| $(0, 1)$ | 1 | gán 1 |
| $(2, 1)$ | 2 | gán 2 |
| $(5, 1)$ | không có | nhãn mới 3 |
| $(0, 2)$ | 1 | gán 1 |
| $(1, 2)$ | 1 và 2 | gán 1, ghi 1 và 2 tương đương |
| $(2, 2)$ | 1 và 2 | gán 1 |
| $(4, 2)$ | 3 | gán 3 |

![Hình 2: nhãn sau lượt một và sau lượt hai. Nhãn 2 được thay bằng 1, nhãn 3 được đánh số lại thành 2.](figures/components-twopass.png)

Hai nhánh của hình chữ U nhận hai nhãn khác nhau, vì khi quét hàng đầu chưa biết chúng nối nhau ở phía dưới. Bước ghi tương đương giải quyết trường hợp này.

### Union-find

**Union-find** là cấu trúc dữ liệu dùng để ghi các nhãn tương đương. Mỗi nhãn trỏ tới một nhãn cha. Nhãn tự trỏ tới chính mình là đại diện của nhóm. Có hai thao tác:

- `find(a)`: đi theo cha từ `a` cho tới đại diện, dùng để biết `a` thuộc nhóm nào.
- `union(a, b)`: cho đại diện lớn hơn trỏ tới đại diện nhỏ hơn, dùng để gộp hai nhóm.

**Ví dụ.** Trong ảnh trên, sau khi gộp 1 và 2:

| Nhãn | 1 | 2 | 3 |
|---|---|---|---|
| Cha | 1 | 1 | 3 |

`find(2)` trả về 1 và `find(3)` trả về 3, nên có hai nhóm.

## Đo từng vật

Khi mỗi vật đã có nhãn riêng, các số đo được tính từ tập pixel $S_k$ mang nhãn $k$:

| Số đo | Cách tính | Cho biết |
|---|---|---|
| Diện tích $A_k$ | số pixel trong $S_k$ | vật to hay nhỏ |
| Trọng tâm $(\bar x_k, \bar y_k)$ | trung bình của $x$ và của $y$ trong $S_k$ | vị trí của vật |
| Khung bao | $x$, $y$ nhỏ nhất và lớn nhất trong $S_k$ | vùng ảnh chứa vật |
| Đường kính tương đương | $2\sqrt{A_k/\pi}$ | đường kính hình tròn có cùng diện tích |

**Ví dụ.** Vật số 2 ở hình 2 gồm hai pixel $(5, 1)$ và $(4, 2)$. Diện tích là $2$, trọng tâm là $(4{,}5;\ 1{,}5)$, khung bao rộng 2 và cao 2.

Hàm `cv2.connectedComponentsWithStats` làm cả hai việc, đánh nhãn và đo.

## Lọc theo diện tích

**Lọc theo diện tích** bỏ mọi thành phần có diện tích nhỏ hơn một ngưỡng $A_{\min}$. Nó dùng để xóa đốm nhiễu mà không làm thay đổi hình dạng của các vật còn lại.

1. Đánh nhãn và đo diện tích của từng thành phần.
2. Lập bảng cho biết nhãn nào được giữ, là các nhãn có $A_k \ge A_{\min}$. Nhãn $0$ của nền luôn bị bỏ.
3. Tra bảng cho mọi pixel: nhãn được giữ thành trắng, nhãn bị bỏ thành đen.

**Ví dụ.** Ba thành phần có diện tích $3, 1, 2$ và $A_{\min} = 2$. Nhãn 1 và 3 được giữ, nhãn 2 bị bỏ:

$$
\begin{bmatrix} 1&1&0&2 \\ 1&0&3&3 \end{bmatrix} \quad\longrightarrow\quad \begin{bmatrix} 255&255&0&0 \\ 255&0&255&255 \end{bmatrix}.
$$

[Phép mở](/blog/morphology/#phép-mở) cũng xóa được đốm nhỏ nhưng theo tiêu chuẩn khác:

| | Phép mở | Lọc theo diện tích |
|---|---|---|
| Xóa vùng khi | không chứa nổi phần tử cấu trúc | có quá ít pixel |
| Đường mảnh và dài | bị xóa | được giữ |
| Hình dạng vật còn lại | có thể bị gọt góc | không đổi |

### Lấp lỗ

Lỗ là một vùng nền bị vật bao kín, nên cũng tìm được bằng thành phần liên thông: đánh nhãn cho **nền** theo liên thông 4, thành phần nào không chạm biên ảnh là lỗ, rồi tô trắng nó. So với phép đóng, cách này lấp được lỗ có kích thước bất kỳ và không nối nhầm hai vật nằm gần nhau, nhưng không lấp được khe hở thông ra ngoài.

## Đếm đồng xu

Ghép ba bài lại, quy trình đếm đồng xu gồm bốn bước:

1. [Chuẩn hóa ánh sáng](/blog/thresholding/#chuẩn-hóa-ánh-sáng) để nền đều.
2. [Phân ngưỡng bằng Otsu](/blog/thresholding/#phương-pháp-otsu) để tách đồng xu khỏi nền.
3. [Đóng rồi mở](/blog/morphology/#dọn-ảnh-đồng-xu) để lấp lỗ và xóa đốm.
4. Đánh nhãn, đếm và đo.

![Hình 3: bốn bước của quy trình trên ảnh coins.](figures/components-pipeline.png)

Số thành phần đếm được sau mỗi mức xử lý:

| Ảnh nhị phân | Số thành phần | Lớn nhất (pixel) |
|---|---|---|
| Otsu trên ảnh gốc | 96 | 8792 |
| Chuẩn hóa ánh sáng rồi Otsu | 32 | 2955 |
| Thêm đóng rồi mở | **24** | 3091 |

Kết quả cuối đúng bằng số đồng xu. Diện tích của chúng từ $1090$ đến $3091$ pixel, ứng với đường kính tương đương từ $37$ đến $63$ pixel.

![Hình 4: 24 đồng xu với khung bao và số nhãn.](figures/components-coins.png)

Có thể thay bước 3 bằng lọc theo diện tích rồi lấp lỗ. Để chọn $A_{\min}$, ta xếp diện tích của 32 thành phần sau bước 2 theo thứ tự tăng dần. Có 8 đốm không quá 4 pixel và 24 vùng trên 1000 pixel, giữa hai nhóm không có gì, nên $A_{\min} = 100$ tách được chúng và cũng cho 24.

![Hình 5: diện tích của 32 thành phần, trục dọc theo thang log. Tám đốm nhiễu nằm tách hẳn khỏi 24 đồng xu.](figures/components-area.png)

### Vật dính nhau và vật chạm biên

Ảnh `coins` không có hai trường hợp này, nhưng chúng thường gặp ở ảnh khác.

**Vật dính nhau** bị đếm thành một, có diện tích gần bằng tổng của chúng. Nếu chỗ dính hẹp, dùng phép co để cắt nó ra rồi mới đánh nhãn. Nếu hai vật chồng lên nhau nhiều thì cần thuật toán khác, thường là **watershed**.

**Vật chạm biên** bị cắt mất một phần nên diện tích và trọng tâm đo được đều sai. Khi đo kích thước nên loại các vật này. Nhận ra chúng bằng khung bao có cạnh trùng với mép ảnh.

## Dễ nhầm

- `n` do OpenCV trả về tính cả nền, số vật là `n - 1`. Khi tính min, max, trung bình diện tích phải bỏ dòng 0 của `stats`.
- Mọi pixel khác 0 đều được coi là vật. Đối tượng tối trên nền sáng phải đảo mặt nạ trước, nếu không ta đếm các vùng nền.
- `connectedComponents` mặc định liên thông 8. `scipy.ndimage.label` mặc định liên thông 4, hai hàm có thể cho số đếm khác nhau trên cùng mặt nạ.
- Đếm đúng 24 chưa chắc mọi vùng đều đúng: mất một đồng xu và còn sót một đốm cũng cho tổng là 24. Nên xem thêm khoảng diện tích và vẽ khung bao lên ảnh.
- Đưa ảnh xám chưa phân ngưỡng vào thì gần như cả ảnh là một thành phần, vì rất ít pixel đúng bằng 0.
- Số thứ tự nhãn không ổn định giữa các thư viện. Muốn chỉ một vật cụ thể thì dựa vào trọng tâm hoặc khung bao.

## Bài tiếp theo

Trong ba bài về ảnh đồng xu, $\sigma$, cỡ cửa sổ, phần tử cấu trúc và $A_{\min}$ đều được chọn bằng tay, và ảnh khác có thể cần bộ số khác. [Mạng tích chập](/blog/convolutional-networks/) giữ phép trượt kernel trên ảnh nhưng học trọng số của kernel từ dữ liệu.

## Tham khảo

- R. C. Gonzalez, R. E. Woods, *Digital Image Processing*, chương 2 và chương 9.
- A. Rosenfeld, J. Pfaltz, *Sequential Operations in Digital Picture Processing*, 1966.
- Tài liệu OpenCV, `cv2.connectedComponentsWithStats`.
- Lý Quốc Ngọc, bài giảng *Digital Image & Video Processing*, chương 2.
