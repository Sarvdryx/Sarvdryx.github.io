---
title: 'Phép biến đổi Fourier: từ bộ lọc tần số âm thanh đến công cụ xử lý ảnh'
date: '2026-12-22'
summary: Bài hôm nay mình sẽ cùng mọi người làm rõ từng ngõ ngách của phép biến đổi Fourier. Làm sao mà từ xử lý tín hiệu âm thanh lại mang qua ảnh được? Tác dụng của phép biến đổi này là gì? Các bạn hãy cùng…
lessons:
- fourier
tags:
- xử lý ảnh
- fourier
- tần số
lang: vi
---

Bài hôm nay mình sẽ cùng mọi người làm rõ từng ngõ ngách của phép biến đổi Fourier. Làm sao mà từ xử lý tín hiệu âm thanh lại mang qua ảnh được? Tác dụng của phép biến đổi này là gì? Các bạn hãy cùng mình tìm hiểu qua bài đọc sau nhé!

## 1. Âm thanh là tổng của các sóng

Fourier nói rằng bất kỳ tín hiệu tuần hoàn nào (chu kỳ $L$) cũng là tổng của các sóng sin và cos:

$$
f(x)=\frac{a_0}{2}+\sum_{n\ge1}\Big[a_n\cos\theta_n+b_n\sin\theta_n\Big],\qquad \theta_n=\frac{2\pi nx}{L}
$$

$n$ là số chu kỳ sóng lặp lại trong đoạn dài $L$. Mỗi sóng có tần số ($n$), biên độ (mạnh hay yếu) và pha (dịch bao nhiêu). Hai hệ số $a_n, b_n$ cùng nhau mã hóa biên độ và pha.

![Hình 1: tín hiệu f(x) bên trái là tổng của ba sóng cos ở giữa (n = 1, 3, 7). Gióng biên độ của từng sóng lên trục tần số ta được phổ bên phải.](figures/fourier-1d-tach-song.png)

**Hệ số được tính thế nào?**

$$
a_n=\frac{2}{L}\int_0^L f(x)\cos\theta_n\,dx,\qquad b_n=\frac{2}{L}\int_0^L f(x)\sin\theta_n\,dx
$$

Nhìn qua thì giống vòng lặp: $f$ viết bằng $a_n$, rồi $a_n$ lại tính từ $f$. Nhưng $f$ là thứ ta **đã có** (đoạn âm thanh thu được), còn $a_n$ là ẩn cần tìm. Công thức này lấy $f$ có sẵn, nhân với $\cos\theta_n$ rồi tích phân là ra ngay một con số.

Nó đến từ tính **trực giao**: hai sóng khác tần số nhân với nhau rồi tích phân trên một chu kỳ thì bằng 0, vì $\cos\theta_n\cos\theta_m=\frac12[\cos\theta_{n-m}+\cos\theta_{n+m}]$ là các sóng chạy đủ chu kỳ, phần dương và âm bù nhau. Chỉ khi $n=m$ thì $\cos\theta_0=1$ không dao động, tích phân bằng $\frac L2$. Nhân hai vế của chuỗi Fourier với $\cos\theta_m$ rồi tích phân, cả tổng vô hạn co lại còn đúng một số hạng:

$$
\int_0^L f\cos\theta_m\,dx=a_m\cdot\frac L2
$$

Giống tìm tọa độ của vector $\vec v=x\,\vec e_1+y\,\vec e_2$: lấy tích vô hướng với $\vec e_1$ thì $\vec e_2$ biến mất, còn lại $x$. Ở đây các sóng là các trục, tích phân là tích vô hướng.

Đây là ý quan trọng nhất của cả bài: **muốn biết tín hiệu chứa bao nhiêu sóng $n$, ta nhân với sóng mẫu $n$ rồi cộng lại.**

## 2. Viết gọn bằng số phức

Công thức Euler: $e^{i\theta}=\cos\theta+i\sin\theta$ và $e^{-i\theta}=\cos\theta-i\sin\theta$. Cộng và trừ hai vế:

$$
\cos\theta=\frac{e^{i\theta}+e^{-i\theta}}{2},\qquad \sin\theta=\frac{e^{i\theta}-e^{-i\theta}}{2i}
$$

$e^{i\theta}$ là điểm $(\cos\theta,\sin\theta)$ trên vòng tròn đơn vị, $e^{-i\theta}$ là điểm đối xứng với nó qua trục ngang. Cộng hai điểm thì phần dọc triệt tiêu, chỉ còn $2\cos\theta$ trên trục thực:

![Hình 2: e^{iθ} và e^{−iθ} quay ngược chiều nhau trên vòng tròn đơn vị. Tổng của chúng nằm trên trục thực và bằng 2cosθ.](figures/fourier-euler.png)

Thay vào chuỗi Fourier rồi gom số hạng:

$$
a_n\cos\theta_n+b_n\sin\theta_n=\underbrace{\frac{a_n-ib_n}{2}}_{c_n}e^{i\theta_n}+\underbrace{\frac{a_n+ib_n}{2}}_{c_{-n}}e^{-i\theta_n}
$$

Mỗi cos/sin bị tách thành hai thành phần quay ngược chiều nhau, nên chỉ số chạy cả phần âm:

$$
f(x)=\sum_{n=-\infty}^{\infty}c_n\,e^{i2\pi nx/L},\qquad c_n=\frac1L\int_0^L f(x)\,e^{-i2\pi nx/L}\,dx
$$

Công thức của $c_n$ vẫn là "nhân với sóng mẫu rồi cộng", chỉ là đo cos và sin cùng lúc. $|c_n|$ là biên độ, góc của $c_n$ là pha.

## 3. Lên ảnh 2D: sóng vân

Ảnh là hàm hai biến $f(x,y)$. Thành phần cơ bản là tích của một sóng ngang và một sóng dọc:

$$
e^{i2\pi(ux+vy)/L}=e^{i2\pi ux/L}\cdot e^{i2\pi vy/L}
$$

Giá trị chỉ phụ thuộc vào $ux+vy$, nên trên mỗi đường thẳng $ux+vy=\text{const}$ độ sáng không đổi. Các đường này song song, tạo ra **sóng vân**: các vạch sáng tối song song, vuông góc với hướng $(u,v)$.

- $u$: số lần vân lặp qua chiều rộng ảnh; $v$: qua chiều cao ảnh.
- $v=0$ là vân đứng, $u=0$ là vân ngang, cả hai khác 0 là vân nghiêng.

![Hình 3: sóng vân cos(2π(ux + vy)/L) với vài cặp (u, v). (0, 0) là ảnh phẳng, (u, 0) là vân đứng, (0, v) là vân ngang, còn lại là vân nghiêng vuông góc với hướng (u, v).](figures/fourier-van-2d.png)

Mỗi cặp $(u,v)$ là một kiểu vân, nên trục tần số của ảnh là một **lưới**. Hệ số được tính y như 1D, chỉ khác là cộng trên toàn bộ ảnh:

$$
c_{uv}=\frac{1}{L^2}\iint f(x,y)\,e^{-i2\pi(ux+vy)/L}\,dx\,dy
$$

## 4. Từ liên tục sang rời rạc

Ảnh số chỉ có $M$ pixel theo mỗi chiều: máy ảnh đo độ sáng tại các điểm cách đều nhau, gọi là **lấy mẫu**:

$$
x=k\Delta,\qquad \Delta=\frac LM,\qquad k=0,\dots,M-1
$$

Thay vào công thức $c_n$: tích phân thành tổng ($dx\to\Delta$), và $e^{-i2\pi n(k\Delta)/L}=e^{-i2\pi nk/M}$:

$$
c_n\approx\frac1L\sum_k f[k]\,e^{-i2\pi nk/M}\,\Delta=\frac1M\sum_{k=0}^{M-1}f[k]\,e^{-i2\pi nk/M}
$$

Làm cho cả hai chiều và đổi ký hiệu, ta được **DFT**:

$$
F(u,v)=\frac{1}{MN}\sum_{x=0}^{M-1}\sum_{y=0}^{N-1}f(x,y)\,e^{-i2\pi\left(\frac{ux}{M}+\frac{vy}{N}\right)},\qquad f(x,y)=\sum_{u}\sum_{v}F(u,v)\,e^{+i2\pi\left(\frac{ux}{M}+\frac{vy}{N}\right)}
$$

Hệ số $\frac1{MN}$ chính là $\frac1{L^2}$ sau khi rời rạc hóa, tức là **lấy trung bình** trên các pixel. Vì vậy $F(0,0)$ bằng độ sáng trung bình của ảnh.

> Công thức tích phân trên toàn mặt phẳng trong slide là bản cho tín hiệu không tuần hoàn ($L\to\infty$). Ảnh có kích thước hữu hạn nên ta đi thẳng từ chuỗi Fourier sang DFT như trên.

## 5. Lấy mẫu làm phổ tuần hoàn

Vì $x$ là số nguyên nên $e^{-i2\pi x}=1$, suy ra:

$$
e^{-i2\pi(u+M)x/M}=e^{-i2\pi ux/M}\quad\Rightarrow\quad F(u+M,v)=F(u,v)
$$

Tại các pixel, vân $u$ và vân $u+M$ giống hệt nhau. Ý nghĩa:

- Ảnh $M$ pixel chỉ có $M$ tần số phân biệt. Tần số cao nhất là $u=M/2$: $e^{-i\pi x}=(-1)^x$, sáng tối xen kẽ từng pixel.
- Chi tiết dày hơn mức đó sẽ "đội lốt" vân thưa (**aliasing**), ví dụ vân moiré khi chụp áo sọc hoặc thu nhỏ ảnh.

![Hình 4: với M = 8 pixel, sóng u = 7 (đỏ) dao động nhanh hơn hẳn sóng u = 1 (xanh), nhưng tại 8 pixel (chấm đen) hai sóng cho cùng giá trị.](figures/fourier-lay-mau.png)

**Vì sao tần số thấp nằm ở góc?** Vì tuần hoàn, dãy $0,1,\dots,M-1$ thực chất là $0,1,2,\dots,-2,-1$. Tần số thấp nằm ở hai đầu dãy, trong 2D thành bốn góc.

Nhân ảnh với $(-1)^{x+y}=e^{i2\pi(\frac{M}{2}\frac xM+\frac N2\frac yN)}$ trước khi biến đổi sẽ dịch phổ đi nửa bảng:

$$
\text{DFT}\{f(x,y)(-1)^{x+y}\}=F\big(u-\tfrac M2,\ v-\tfrac N2\big)
$$

Đây là **fftshift**: đưa tần số thấp về tâm. Vì vậy các bộ lọc đo khoảng cách tới tâm bằng $D(u,v)=\sqrt{(u-\frac M2)^2+(v-\frac N2)^2}$.

![Hình 5: ảnh thử và phổ biên độ (thang log). Chưa dịch thì năng lượng lớn nằm ở bốn góc; sau fftshift thì dồn về tâm. Hai chấm sáng hai bên tâm đến từ mảng vân sọc.](figures/fourier-pho-dich-tam.png)

## 6. Đối xứng của phổ ảnh thực

Ảnh là số thực nên $\overline{f}=f$. Lấy liên hợp của $F$:

$$
\overline{F(u,v)}=\frac1{MN}\sum\sum f(x,y)\,e^{+i2\pi\left(\frac{ux}M+\frac{vy}N\right)}=F(-u,-v)
$$

Ghép cặp này lại trong công thức ngược, với $F=|F|e^{i\varphi}$:

$$
F e^{i\theta}+\overline{F}e^{-i\theta}=2|F|\cos(\theta+\varphi)
$$

Phần ảo triệt tiêu, chỉ còn một vân cos thực. Vì vậy **mỗi vân thật trên ảnh hiện thành một cặp điểm đối xứng qua tâm** trên phổ, có cùng biên độ.

Ví dụ ($M=8$): $f(x)=\cos\frac{2\pi\cdot2x}{8}$ cho $F(2)=F(6)=\frac12$, các hệ số khác bằng 0.

![Hình 6: một vân cos duy nhất với (u, v) = (6, 3). Phổ chỉ có đúng hai điểm sáng tại (6, 3) và (−6, −3), đối xứng qua tâm.](figures/fourier-doi-xung.png)

## 7. Tần số thấp, tần số cao và cạnh

So sánh một vân tại hai pixel cạnh nhau:

$$
\big|e^{i2\pi u(x+1)/M}-e^{i2\pi ux/M}\big|=2\left|\sin\frac{\pi u}M\right|
$$

- $u$ nhỏ: chênh lệch gần 0, vân **mượt** (nền, mảng màu lớn).
- $u=M/2$: chênh lệch lớn nhất, vân **đổi đột ngột** (cạnh, chi tiết, nhiễu).

Phép tìm cạnh bằng hiệu pixel $f(x+1)-f(x)$ thực chất là nhân phổ với $e^{i2\pi u/M}-1$, có độ lớn đúng bằng $2|\sin\frac{\pi u}M|$. Nó xóa tần số thấp và giữ tần số cao: **phát hiện cạnh chính là lọc thông cao**.

Tương tự, Laplacian $f(x+1)-2f(x)+f(x-1)$ ứng với nhân phổ với $-4\sin^2\frac{\pi u}M\approx-\left(\frac{2\pi u}{M}\right)^2$, chính là dạng $-4\pi^2(u^2+v^2)$ trên slide.

![Hình 7: phổ của cạnh sắc (đỏ) giảm chậm, vẫn còn năng lượng ở tần số cao; phổ của cạnh mờ (xanh) tụt nhanh hơn. Đường nét đứt là |H| của phép lấy hiệu pixel: gần 0 ở tần số thấp, lớn ở tần số cao.](figures/fourier-canh.png)

## 8. Định lý chập

- **Nhân** ($\cdot$): nhân giá trị tại cùng vị trí, không trượt, không cộng dồn.
- **Chập** ($*$): trượt kernel qua ảnh, tại mỗi vị trí nhân các cặp giá trị rồi cộng lại. Làm mờ, làm sắc, tìm cạnh đều là chập.

$$
\mathcal F\{f*h\}=F\cdot H\qquad\qquad \mathcal F\{f\cdot h\}=F*H
$$

Lý do: dịch ảnh chỉ làm xoay pha phổ, $f(x-m)\leftrightarrow F(u)e^{-i2\pi um/M}$. Chập là cộng các bản dịch có trọng số, nên trong tần số nó thành $F(u)$ nhân với một tổng chính là $H(u)$ (sai khác một hằng số tùy cách chuẩn hóa).

**Khi nào dùng miền nào?** Ảnh $n$ pixel, kernel $K\times K$:

- Chập trực tiếp: $n\cdot K^2$ phép nhân.
- Qua tần số: 2 lần FFT (mỗi lần cỡ $n\log_2 n$) cộng $n$ phép nhân.

Với ảnh $512\times512$, mỗi pixel tốn $K^2$ so với khoảng $37$. Kernel $3\times3$ hay $5\times5$ thì chập trực tiếp nhanh hơn; kernel $31\times31$ thì tần số nhanh hơn khoảng 25 lần.

**Quy trình lọc:**

1. $F=\text{FFT}(f)$
2. Đệm kernel cho bằng kích thước ảnh, $H=\text{FFT}(h)$ (hoặc thiết kế thẳng $H$ như mục 9)
3. $G=H\cdot F$
4. $g=\text{IFFT}(G)$

Vì phổ tuần hoàn, phép nhân này cho ra chập vòng. Muốn có chập thông thường thì đệm ảnh lên $2M\times2N$ trước.

## 9. Các bộ lọc

Bộ lọc $H(u,v)$ là một mặt nạ trên phổ đã dịch tâm: $H\approx1$ thì giữ vân, $H\approx0$ thì bỏ. Kết hợp với mục 7: gần tâm là vùng mượt, xa tâm là cạnh và nhiễu. Ký hiệu $D$ là khoảng cách tới tâm, $D_0$ là bán kính cắt.

**Thông thấp (làm mượt, giảm nhiễu):** giữ vùng gần tâm.

| Bộ lọc | $H$ | Đặc điểm |
|---|---|---|
| Ideal | $1$ nếu $D\le D_0$, ngược lại $0$ | gây vân gợn (ringing) |
| Butterworth | $\frac{1}{1+(D/D_0)^{2n}}$ | mượt hơn, $n$ lớn thì gần Ideal |
| Gaussian | $e^{-D^2/2D_0^2}$ | êm nhất, không ringing |

Vì sao Ideal gây ringing? Một mặt nạ cắt vuông vức là "cạnh sắc" trong miền tần số, nên theo mục 7, kernel tương ứng trong không gian dao động lan rộng. Chập với ảnh, các dao động này in thành vân quanh cạnh. Gaussian biến đổi Fourier vẫn ra Gaussian, không dao động, nên không có ringing.

![Hình 8: trên là dạng H theo khoảng cách D của ba bộ lọc thông thấp. Dưới là kết quả trên ảnh thử: Ideal để lại vân gợn quanh hình vuông và hình tròn, Gaussian thì mượt, còn thông cao Gaussian chỉ giữ lại đường viền.](figures/fourier-bo-loc.png)

**Thông cao (giữ cạnh, chi tiết):** $H_{\text{cao}}=1-H_{\text{thấp}}$, mỗi loại giữ đặc điểm của bản thông thấp tương ứng.

**Laplacian (làm sắc):** $H=-4\pi^2(u^2+v^2)$ khuếch đại tần số cao và xóa nền. Để làm sắc mà vẫn giữ nền:

$$
g=f-c\,\nabla^2f\quad\leftrightarrow\quad G=\big(1+4\pi^2c\,(u^2+v^2)\big)F,\qquad c>0
$$

## Code vẽ hình

Các hình trong bài được vẽ bằng `matplotlib`. File gốc là `figures/fourier_figures.py`; chạy `python fourier_figures.py` trong thư mục `figures/` để vẽ lại.

<details><summary><b>fourier_figures.py</b></summary>

```python
"""Hình minh họa cho fourier.md. Chạy: python fourier_figures.py (ghi PNG cạnh file này)."""
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np

OUT = Path(__file__).parent
plt.rcParams.update({"font.size": 11, "axes.titlesize": 12})

def save(fig, name):
    fig.tight_layout()
    fig.savefig(OUT / name, dpi=130)
    plt.close(fig)

def test_image(n=256, noise=0.08, seed=0):
    """Ảnh thử: nền tối, một hình chữ nhật, một hình tròn, một mảng vân sọc và chút nhiễu."""
    y, x = np.mgrid[0:n, 0:n]
    img = np.full((n, n), 0.2)
    img[60:140, 40:120] = 0.9
    img[(x - 180) ** 2 + (y - 90) ** 2 < 40**2] = 0.6
    stripes = (y > 170) & (y < 230) & (x > 120) & (x < 230)
    img[stripes] = 0.5 + 0.35 * np.cos(2 * np.pi * 16 * x[stripes] / n)
    img += noise * np.random.default_rng(seed).standard_normal((n, n))
    return img

def log_spectrum(img, shift=True):
    F = np.fft.fft2(img)
    if shift:
        F = np.fft.fftshift(F)
    return np.log1p(np.abs(F))

def fig_1d():
    """Hình 1: một tín hiệu = tổng ba sóng; gióng biên độ lên trục tần số."""
    L = 1.0
    x = np.linspace(0, L, 600)
    parts = [(1, 1.0, 0.0), (3, 0.6, 0.8), (7, 0.3, 2.0)]  # (n, biên độ, pha)
    waves = [A * np.cos(2 * np.pi * n * x / L - p) for n, A, p in parts]
    f = sum(waves)

    fig, ax = plt.subplots(1, 3, figsize=(12, 3.4))
    ax[0].plot(x, f, color="black")
    ax[0].set_title("Tín hiệu f(x)")
    for i, ((n, A, _), w) in enumerate(zip(parts, waves)):
        ax[1].plot(x, w - 2.2 * i)
        ax[1].text(1.04, -2.2 * i, f"n = {n}", va="center")
    ax[1].set_xlim(0, 1.22)
    ax[1].set_title("Tách thành ba sóng cos")
    ax[1].set_yticks([])
    ax[2].stem([n for n, _, _ in parts], [A for _, A, _ in parts], basefmt=" ")
    ax[2].set_xlim(0, 9)
    ax[2].set_ylim(0, 1.2)
    ax[2].set_xlabel("tần số n")
    ax[2].set_ylabel("biên độ")
    ax[2].set_title("Phổ tần số")
    for a in ax[:2]:
        a.set_xlabel("x")
    save(fig, "fourier-1d-tach-song.png")

def fig_euler():
    """Hình 2: e^{iθ} và e^{-iθ} quay ngược chiều; tổng nằm trên trục thực, bằng 2cosθ."""
    t = np.linspace(0, 2 * np.pi, 300)
    th = 0.9
    p, q = np.exp(1j * th), np.exp(-1j * th)
    fig, ax = plt.subplots(figsize=(5.2, 5))
    ax.plot(np.cos(t), np.sin(t), color="lightgray")
    ax.axhline(0, color="gray", lw=0.8)
    ax.axvline(0, color="gray", lw=0.8)
    kw = dict(angles="xy", scale_units="xy", scale=1, width=0.012)
    ax.quiver(0, 0, p.real, p.imag, color="crimson", **kw)
    ax.quiver(0, 0, q.real, q.imag, color="royalblue", **kw)
    ax.plot([p.real, p.real], [p.imag, q.imag], ":", color="gray")
    ax.plot([2 * np.cos(th)], [0], "o", color="black")
    ax.annotate("", xy=(2 * np.cos(th), 0), xytext=(0, 0),
                arrowprops=dict(arrowstyle="->", lw=2, color="black"))
    ax.text(p.real + 0.05, p.imag + 0.05, r"$e^{i\theta}$", color="crimson", fontsize=15)
    ax.text(q.real + 0.05, q.imag - 0.18, r"$e^{-i\theta}$", color="royalblue", fontsize=15)
    ax.text(2 * np.cos(th) - 0.35, 0.12, r"$2\cos\theta$", fontsize=14)
    ax.text(1.3, -0.15, "thực", color="gray")
    ax.text(0.03, 1.12, "ảo", color="gray")
    ax.set_xlim(-1.3, 1.6)
    ax.set_ylim(-1.3, 1.3)
    ax.set_aspect("equal")
    ax.set_xticks([])
    ax.set_yticks([])
    ax.set_title("Hai điểm quay ngược chiều: phần ảo triệt tiêu")
    save(fig, "fourier-euler.png")

def fig_van():
    """Hình 3: các sóng vân cos(2π(ux + vy)/L) với vài cặp (u, v)."""
    n = 200
    y, x = np.mgrid[0:n, 0:n] / n
    pairs = [(0, 0), (1, 0), (4, 0), (0, 3), (2, 2), (3, 5)]
    fig, ax = plt.subplots(1, len(pairs), figsize=(13, 2.7))
    for a, (u, v) in zip(ax, pairs):
        a.imshow(np.cos(2 * np.pi * (u * x + v * y)), cmap="gray", vmin=-1, vmax=1)
        a.set_title(f"(u, v) = ({u}, {v})")
        a.set_xticks([])
        a.set_yticks([])
    save(fig, "fourier-van-2d.png")

def fig_sampling():
    """Hình 4: M = 8 pixel; sóng u = 1 và u = 7 khác nhau ở bản liên tục nhưng trùng nhau tại pixel."""
    M = 8
    xs = np.linspace(0, M, 800)
    k = np.arange(M)
    fig, ax = plt.subplots(figsize=(9, 3.4))
    ax.plot(xs, np.cos(2 * np.pi * 1 * xs / M), color="royalblue", label="u = 1")
    ax.plot(xs, np.cos(2 * np.pi * 7 * xs / M), color="crimson", alpha=0.6, label="u = 7")
    ax.plot(k, np.cos(2 * np.pi * k / M), "o", color="black", ms=8, label="giá trị tại pixel")
    ax.set_xticks(k)
    ax.set_xlabel("chỉ số pixel x")
    ax.set_title("Tại 8 pixel, vân u = 7 trùng với vân u = 1 (tức u = −1)")
    ax.legend(loc="lower left", fontsize=9)
    save(fig, "fourier-lay-mau.png")

def fig_shift():
    """Hình 5: ảnh thử, phổ biên độ chưa dịch (tần số thấp ở 4 góc) và sau fftshift (về tâm)."""
    img = test_image(noise=0.01)
    fig, ax = plt.subplots(1, 3, figsize=(12, 4.5))
    ax[0].imshow(img, cmap="gray")
    ax[0].set_title("Ảnh")
    ax[1].imshow(log_spectrum(img, shift=False), cmap="magma")
    ax[1].set_title("log|F| chưa dịch: sáng ở 4 góc")
    ax[2].imshow(log_spectrum(img, shift=True), cmap="magma")
    ax[2].set_title("Sau fftshift: tần số thấp ở tâm")
    for a in ax:
        a.set_xticks([])
        a.set_yticks([])
    save(fig, "fourier-pho-dich-tam.png")

def fig_symmetry():
    """Hình 6: một vân cos duy nhất cho đúng hai điểm sáng đối xứng qua tâm phổ."""
    n = 64
    y, x = np.mgrid[0:n, 0:n]
    u, v = 6, 3
    img = np.cos(2 * np.pi * (u * x + v * y) / n)
    S = np.abs(np.fft.fftshift(np.fft.fft2(img))) / (n * n)
    fig, ax = plt.subplots(1, 2, figsize=(8.5, 4.2))
    ax[0].imshow(img, cmap="gray")
    ax[0].set_title(f"Vân cos với (u, v) = ({u}, {v})")
    ax[1].imshow(S, cmap="magma", extent=(-n / 2 - 0.5, n / 2 - 0.5, n / 2 - 0.5, -n / 2 - 0.5))
    ax[1].plot(0, 0, "+", color="white", ms=12)
    ax[1].scatter([u, -u], [v, -v], s=160, facecolors="none", edgecolors="cyan", linewidths=1.5)
    ax[1].annotate(f"({u}, {v})", (u, v), (u + 4, v + 8), color="white",
                   arrowprops=dict(arrowstyle="->", color="white"))
    ax[1].annotate(f"({-u}, {-v})", (-u, -v), (-u - 18, -v - 8), color="white",
                   arrowprops=dict(arrowstyle="->", color="white"))
    ax[1].set_title("|F| sau fftshift: hai điểm đối xứng, mỗi điểm 1/2")
    ax[1].set_xlabel("u")
    ax[1].set_ylabel("v")
    ax[0].set_xticks([])
    ax[0].set_yticks([])
    save(fig, "fourier-doi-xung.png")

def fig_edges():
    """Hình 7: cạnh sắc và cạnh mờ (1D) cùng phổ biên độ; đường nét đứt là |H| của phép lấy hiệu pixel."""
    M = 128
    x = np.arange(M)
    sharp = (x >= M // 2).astype(float)
    smooth = 1 / (1 + np.exp(-(x - M // 2) / 6))
    u = np.arange(1, M // 2 + 1)
    fig, ax = plt.subplots(1, 2, figsize=(11, 3.6))
    ax[0].plot(x, sharp, label="cạnh sắc", color="crimson")
    ax[0].plot(x, smooth, label="cạnh mờ", color="royalblue")
    ax[0].set_xlabel("x")
    ax[0].set_title("Hai cạnh")
    ax[0].legend()
    for sig, c, lab in [(sharp, "crimson", "cạnh sắc"), (smooth, "royalblue", "cạnh mờ")]:
        F = np.abs(np.fft.fft(sig - sig.mean())) / M
        uu = u[F[u] > 1e-9]
        ax[1].semilogy(uu, F[uu], color=c, label=lab, marker="o" if c == "crimson" else None, ms=3)
    ax2 = ax[1].twinx()
    ax2.plot(u, 2 * np.abs(np.sin(np.pi * u / M)), "--", color="gray")
    ax2.set_ylabel(r"$|H| = 2|\sin(\pi u/M)|$ (lấy hiệu pixel)", color="gray")
    ax[1].set_xlabel("tần số u")
    ax[1].set_ylabel("|F(u)| (thang log)")
    ax[1].set_title("Cạnh sắc còn năng lượng ở tần số cao")
    ax[1].legend(loc="upper center")
    save(fig, "fourier-canh.png")

def fig_filters():
    """Hình 8: dạng H theo D của ba bộ lọc thông thấp, và kết quả lọc trên ảnh thử."""
    n, D0 = 256, 30
    img = test_image()
    y, x = np.mgrid[0:n, 0:n]
    D = np.sqrt((x - n / 2) ** 2 + (y - n / 2) ** 2)
    H = {
        "Ideal": (D <= D0).astype(float),
        "Butterworth (n = 2)": 1 / (1 + (D / D0) ** 4),
        "Gaussian": np.exp(-(D**2) / (2 * D0**2)),
    }
    F = np.fft.fftshift(np.fft.fft2(img))

    def apply(h):
        return np.real(np.fft.ifft2(np.fft.ifftshift(F * h)))

    fig = plt.figure(figsize=(13, 6.6))
    gs = fig.add_gridspec(2, 4, height_ratios=[1, 1.15])
    a = fig.add_subplot(gs[0, :])
    d = np.linspace(0, 3 * D0, 400)
    a.plot(d, (d <= D0).astype(float), label="Ideal")
    a.plot(d, 1 / (1 + (d / D0) ** 4), label="Butterworth (n = 2)")
    a.plot(d, np.exp(-(d**2) / (2 * D0**2)), label="Gaussian")
    a.axvline(D0, color="gray", ls=":")
    a.text(D0 + 1, 0.9, r"$D_0$", color="gray")
    a.set_xlabel("D: khoảng cách tới tâm phổ")
    a.set_ylabel("H")
    a.set_title("Ba bộ lọc thông thấp (thông cao = 1 − thông thấp)")
    a.legend()
    shows = [
        ("Ảnh gốc (có nhiễu)", img),
        ("Thông thấp Ideal: có vân gợn", apply(H["Ideal"])),
        ("Thông thấp Gaussian: mượt", apply(H["Gaussian"])),
        ("Thông cao Gaussian: còn cạnh", apply(1 - H["Gaussian"])),
    ]
    for i, (title, im) in enumerate(shows):
        b = fig.add_subplot(gs[1, i])
        b.imshow(im, cmap="gray")
        b.set_title(title, fontsize=11)
        b.set_xticks([])
        b.set_yticks([])
    save(fig, "fourier-bo-loc.png")

if __name__ == "__main__":
    fig_1d()
    fig_euler()
    fig_van()
    fig_sampling()
    fig_shift()
    fig_symmetry()
    fig_edges()
    fig_filters()
```

</details>
