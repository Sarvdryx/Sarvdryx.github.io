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
- opencv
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

## 6. Code với OpenCV

Giờ mình làm đúng bốn bước ở mục 4 trên ảnh thật. OpenCV có sẵn `cv2.dft` và `cv2.idft`, bên trong dùng thuật toán FFT.

### Bước 1: đưa ảnh sang miền tần số

```python
import cv2
import numpy as np

def fft(img):
    """Ảnh xám -> phổ F (2 kênh: phần thực, phần ảo), tần số thấp nằm ở tâm."""
    F = cv2.dft(np.float32(img), flags=cv2.DFT_COMPLEX_OUTPUT)
    return np.fft.fftshift(F, axes=(0, 1))
```

- `np.float32(img)`: `cv2.dft` chỉ nhận số thực, còn ảnh đọc vào là số nguyên 0–255 nên phải đổi kiểu.
- `DFT_COMPLEX_OUTPUT`: mỗi $F(u,v)$ là một số phức, nên kết quả là mảng 2 kênh, kênh 0 là phần thực, kênh 1 là phần ảo.
- `fftshift`: dời tần số thấp từ bốn góc về tâm. `axes=(0, 1)` để chỉ dời theo hàng và cột, không đụng tới 2 kênh.

### Bước 2: tạo bộ lọc H

```python
def make_filters(shape, D0=30, n=2, c=0.3):
    rows, cols = shape
    v, u = np.mgrid[0:rows, 0:cols].astype(np.float32)
    u -= cols // 2
    v -= rows // 2
    D = np.sqrt(u**2 + v**2)  # khoảng cách tới tâm phổ

    gauss = np.exp(-(D**2) / (2 * D0**2))
    return {
        "Ideal": np.float32(D <= D0),
        "Butterworth": 1 / (1 + (D / D0) ** (2 * n)),
        "Gaussian": gauss,
        "Thông cao Gaussian": 1 - gauss,
        # u, v chia cho kích thước ảnh để ra đơn vị "chu kỳ / pixel"
        "Làm sắc Laplacian": 1 + 4 * np.pi**2 * c * ((u / cols) ** 2 + (v / rows) ** 2),
    }
```

- `np.mgrid` tạo hai bảng ghi số hàng và số cột của từng điểm. Trừ đi nửa kích thước ảnh thì điểm ở tâm có tọa độ $(0,0)$.
- `D` là khoảng cách từ mỗi điểm tới tâm, cùng kích thước với ảnh.
- Mỗi bộ lọc chỉ là một công thức ở mục 5 áp lên cả bảng `D`, nên $H$ cũng là một "bức ảnh" có giá trị tại từng điểm $(u,v)$. Riêng Laplacian dùng thẳng $u, v$.
- `D0` là bán kính cắt: càng nhỏ thì thông thấp giữ càng ít vân, ảnh càng mờ.

### Bước 3: nhân phổ với bộ lọc

```python
def apply_filter(img, H):
    G = fft(img) * H[..., None]  # H nhân vào cả phần thực lẫn phần ảo
    return ifft(G), G
```

$F$ có 2 kênh còn $H$ chỉ có 1. `H[..., None]` thêm một chiều cho $H$ để NumPy nhân cùng một giá trị vào cả phần thực lẫn phần ảo. Nhờ vậy biên độ của vân thay đổi còn pha giữ nguyên, tức là các vân đậm nhạt khác đi nhưng không bị xê dịch.

### Bước 4: đưa kết quả về lại thành ảnh

Hàm `ifft` được gọi ở bước 3 làm ngược lại đúng những gì bước 1 đã làm:

```python
def ifft(F):
    """Phổ F (tần số thấp ở tâm) -> ảnh."""
    F = np.fft.ifftshift(F, axes=(0, 1))
    return cv2.idft(F, flags=cv2.DFT_SCALE | cv2.DFT_REAL_OUTPUT)
```

- `ifftshift`: trả tần số thấp về bốn góc, vì `cv2.idft` cần đúng thứ tự gốc.
- `DFT_REAL_OUTPUT`: chỉ lấy phần thực, vì ảnh là số thực.
- `DFT_SCALE`: chia cho $MN$. OpenCV không chia ở chiều đi như công thức mục 2 mà chia ở chiều về. Quên cờ này thì ảnh kết quả bị trắng xóa.

### Chạy thử

```python
img = cv2.imread("fourier-anh-goc.png", cv2.IMREAD_GRAYSCALE)
H = make_filters(img.shape)["Gaussian"]
g, G = apply_filter(img, H)
cv2.imwrite("ket-qua.png", np.uint8(np.clip(g, 0, 255)))
```

$g$ là số thực và có thể vượt ra ngoài 0–255 một chút, nên cần `np.clip` trước khi đổi về `uint8` để lưu. Đổi `"Gaussian"` thành tên khác trong `make_filters` để thử các bộ lọc còn lại. Riêng thông cao cho ra cả số âm, nên hãy lấy `np.abs(g)` trước khi lưu.

### Kết quả: thông thấp

![Hình 5: ba bộ lọc thông thấp với D₀ = 30. Hàng trên là bộ lọc H, hàng giữa là phổ sau khi nhân, hàng dưới là ảnh kết quả.](figures/fourier-cv-thong-thap.png)

Đọc từng cột từ trên xuống: $H$ che phần xa tâm, phổ mất các vân dày, ảnh mất chi tiết nhỏ nên mờ đi. Ba ảnh mờ gần như nhau, nhưng cột Ideal có vân gợn lan khắp nền trời và quanh người, còn Gaussian thì êm.

### Kết quả: thông cao và làm sắc

![Hình 6: thông cao Gaussian (D₀ = 30) và làm sắc bằng Laplacian (c = 0,3). Ảnh thông cao đã lấy trị tuyệt đối và tăng sáng 3 lần cho dễ nhìn.](figures/fourier-cv-thong-cao.png)

- **Thông cao**: tâm phổ bị xóa nên nền trời và mảng áo chuyển thành đen, chỉ còn đường viền và chi tiết của cỏ.
- **Làm sắc**: tâm phổ giữ nguyên ($H=1$), càng ra xa càng được khuếch đại. Ảnh vẫn đủ nền nhưng cạnh và cỏ gắt hơn. Nhiễu cũng ở tần số cao nên sẽ bị khuếch đại theo, vì vậy đừng chọn $c$ quá lớn.

### Kiểm tra định lý chập

Ở trên mình thiết kế thẳng $H$. Cách còn lại là lấy một nhân lọc $h$ quen thuộc ở miền không gian, đưa nó qua FFT rồi nhân. Theo định lý chập, kết quả phải giống hệt khi trượt $h$ trên ảnh:

```python
def conv_fft(img, h):
    """Chập ảnh với kernel lẻ h qua miền tần số, ngoài biên coi như bằng 0."""
    rows, cols = img.shape
    k = h.shape[0]
    size = (rows + k - 1, cols + k - 1)  # đệm đủ chỗ để không bị chập vòng
    f_pad, h_pad = np.zeros(size, np.float32), np.zeros(size, np.float32)
    f_pad[:rows, :cols] = img
    h_pad[:k, :k] = h

    F = cv2.dft(f_pad, flags=cv2.DFT_COMPLEX_OUTPUT)
    H = cv2.dft(h_pad, flags=cv2.DFT_COMPLEX_OUTPUT)
    G = cv2.mulSpectrums(F, H, 0)  # nhân hai số phức tại từng vị trí
    g = cv2.idft(G, flags=cv2.DFT_SCALE | cv2.DFT_REAL_OUTPUT)
    r = k // 2
    return g[r : r + rows, r : r + cols], H
```

`cv2.mulSpectrums` nhân hai số phức tại từng vị trí. Trước đó cả ảnh lẫn kernel được đệm số 0 để tránh chập vòng; chỉ cần đệm thêm $K-1$ pixel mỗi chiều là đủ, không nhất thiết phải gấp đôi.

![Hình 7: từ trái sang: kernel Gaussian 31×31, phổ của nó, kết quả nhân ở miền tần số, và kết quả chập trực tiếp bằng cv2.filter2D.](figures/fourier-cv-kernel.png)

Hai ảnh bên phải lệch nhau nhiều nhất khoảng 0,0003 trên thang 0–255, tức chỉ là sai số làm tròn. Cũng để ý rằng phổ của kernel làm mờ là một đốm sáng ở tâm: **làm mờ bằng Gaussian chính là một bộ lọc thông thấp.**

<details><summary><b>Toàn bộ code, gồm cả phần vẽ hình (fourier_opencv.py)</b></summary>

```python
"""Lọc ảnh trong miền tần số bằng OpenCV (code của fourier.md). Chạy: python fourier_opencv.py trong thư mục figures/."""
import cv2
import matplotlib.pyplot as plt
import numpy as np

# --- Bước 1: ảnh -> phổ ---
def fft(img):
    """Ảnh xám -> phổ F (2 kênh: phần thực, phần ảo), tần số thấp nằm ở tâm."""
    F = cv2.dft(np.float32(img), flags=cv2.DFT_COMPLEX_OUTPUT)
    return np.fft.fftshift(F, axes=(0, 1))

def ifft(F):
    """Phổ F (tần số thấp ở tâm) -> ảnh."""
    F = np.fft.ifftshift(F, axes=(0, 1))
    return cv2.idft(F, flags=cv2.DFT_SCALE | cv2.DFT_REAL_OUTPUT)

def log_magnitude(F):
    """Biên độ |F| ở thang log để mắt nhìn được."""
    return np.log1p(cv2.magnitude(F[..., 0], F[..., 1]))

# --- Bước 2: các bộ lọc H, cùng kích thước với ảnh ---
def make_filters(shape, D0=30, n=2, c=0.3):
    rows, cols = shape
    v, u = np.mgrid[0:rows, 0:cols].astype(np.float32)
    u -= cols // 2
    v -= rows // 2
    D = np.sqrt(u**2 + v**2)  # khoảng cách tới tâm phổ

    gauss = np.exp(-(D**2) / (2 * D0**2))
    return {
        "Ideal": np.float32(D <= D0),
        "Butterworth": 1 / (1 + (D / D0) ** (2 * n)),
        "Gaussian": gauss,
        "Thông cao Gaussian": 1 - gauss,
        # u, v chia cho kích thước ảnh để ra đơn vị "chu kỳ / pixel"
        "Làm sắc Laplacian": 1 + 4 * np.pi**2 * c * ((u / cols) ** 2 + (v / rows) ** 2),
    }

# --- Bước 3 và 4: nhân phổ với H rồi biến đổi ngược ---
def apply_filter(img, H):
    G = fft(img) * H[..., None]  # H nhân vào cả phần thực lẫn phần ảo
    return ifft(G), G

# --- Vẽ hình ---
def save(fig, name):
    for a in fig.axes:
        a.set_xticks([])
        a.set_yticks([])
    fig.tight_layout()
    fig.savefig(name, dpi=130)
    plt.close(fig)

def show_spectrum(img, name):
    fig, ax = plt.subplots(1, 2, figsize=(9, 4.8))
    ax[0].imshow(img, cmap="gray", vmin=0, vmax=255)
    ax[0].set_title("Miền không gian: ảnh f")
    ax[1].imshow(log_magnitude(fft(img)), cmap="magma")
    ax[1].set_title("Miền tần số: log|F|")
    save(fig, name)

def show_filters(img, filters, name):
    vmax = log_magnitude(fft(img)).max()
    fig, ax = plt.subplots(3, len(filters), figsize=(4.2 * len(filters), 13), squeeze=False)
    for j, (title, H) in enumerate(filters.items()):
        g, G = apply_filter(img, H)
        if "Thông cao" in title:
            g = np.abs(g) * 3  # kết quả có cả số âm và khá tối: lấy trị tuyệt đối, tăng sáng để nhìn
        ax[0, j].imshow(H, cmap="gray", vmin=0)
        ax[0, j].set_title(f"{title}\nbộ lọc H")
        ax[1, j].imshow(log_magnitude(G), cmap="magma", vmin=0, vmax=vmax)
        ax[1, j].set_title("G = H · F")
        ax[2, j].imshow(np.clip(g, 0, 255), cmap="gray", vmin=0, vmax=255)
        ax[2, j].set_title("ảnh kết quả g")
    save(fig, name)

# --- Kiểm tra định lý chập: nhân phổ với FFT của kernel = chập trực tiếp ---
def conv_fft(img, h):
    """Chập ảnh với kernel lẻ h qua miền tần số, ngoài biên coi như bằng 0."""
    rows, cols = img.shape
    k = h.shape[0]
    size = (rows + k - 1, cols + k - 1)  # đệm đủ chỗ để không bị chập vòng
    f_pad, h_pad = np.zeros(size, np.float32), np.zeros(size, np.float32)
    f_pad[:rows, :cols] = img
    h_pad[:k, :k] = h

    F = cv2.dft(f_pad, flags=cv2.DFT_COMPLEX_OUTPUT)
    H = cv2.dft(h_pad, flags=cv2.DFT_COMPLEX_OUTPUT)
    G = cv2.mulSpectrums(F, H, 0)  # nhân hai số phức tại từng vị trí
    g = cv2.idft(G, flags=cv2.DFT_SCALE | cv2.DFT_REAL_OUTPUT)
    r = k // 2
    return g[r : r + rows, r : r + cols], H

def show_kernel(img, name, k=31, sigma=5):
    g1 = cv2.getGaussianKernel(k, sigma)
    h = np.float32(g1 @ g1.T)
    by_fft, H = conv_fft(img, h)
    direct = cv2.filter2D(np.float32(img), -1, h, borderType=cv2.BORDER_CONSTANT)
    print(f"Sai khác lớn nhất: {np.abs(by_fft - direct).max():.5f} (thang 0-255)")

    H_mag = np.fft.fftshift(cv2.magnitude(H[..., 0], H[..., 1]))
    fig, ax = plt.subplots(1, 4, figsize=(16, 4.6))
    ax[0].imshow(h, cmap="gray")
    ax[0].set_title(f"Kernel h ({k}×{k})")
    ax[1].imshow(H_mag, cmap="gray")
    ax[1].set_title("|H| = |FFT(h)|")
    ax[2].imshow(by_fft, cmap="gray", vmin=0, vmax=255)
    ax[2].set_title("IFFT(H · F)")
    ax[3].imshow(direct, cmap="gray", vmin=0, vmax=255)
    ax[3].set_title("Chập trực tiếp f * h")
    save(fig, name)

if __name__ == "__main__":
    img = cv2.imread("fourier-anh-goc.png", cv2.IMREAD_GRAYSCALE)
    f = make_filters(img.shape)

    print(f"Khôi phục khi không lọc, sai khác lớn nhất: {np.abs(ifft(fft(img)) - img).max():.5f}")
    show_spectrum(img, "fourier-cv-pho.png")
    show_filters(img, {k: f[k] for k in ("Ideal", "Butterworth", "Gaussian")}, "fourier-cv-thong-thap.png")
    show_filters(img, {k: f[k] for k in ("Thông cao Gaussian", "Làm sắc Laplacian")}, "fourier-cv-thong-cao.png")
    show_kernel(img, "fourier-cv-kernel.png")
```

</details>

*Ảnh dùng trong mục 6 là ảnh `camera` có sẵn trong thư viện scikit-image.*
