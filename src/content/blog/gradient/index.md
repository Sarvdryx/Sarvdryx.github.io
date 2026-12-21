---
title: Đạo hàm riêng và vector gradient
date: '2026-12-21'
summary: Chào các bạn đã đến với blog đầu tay của mình!!! Đây một chuỗi các bài viết để giúp mình vừa học, vừa ôn tập và cũng là nơi chia sẻ kiến thức về Deep Learning đến với mọi người. Với bài viết hôm nay,…
lessons:
- gradient
- chain-rule
- jacobian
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

## Hai ý nghĩa của vector gradient

Cuối cùng, với ý nghĩa của vector gradient sẽ cho chúng ta biết hướng mà chúng ta đi trong một hàm nhiều biến f. Có thể hình dung nó như một cái la bàn giúp bạn tìm đến các đỉnh hoặc thung lũng - điểm cực trị trong một ngọn núi - hàm f. Đây là một công cụ đặc biệt hữu ích trong gradient descent mà chúng ta sẽ học về sau giúp cập nhật tham số mạng dần qua các vòng lặp tối ưu để hàm mất mát hội tụ về giá trị cực tiểu.

### Ý nghĩa thứ nhất: hướng dốc nhất

Đứng tại điểm $P(\mathbf{x}, f(\mathbf{x}))$ trên đồ thị, nếu quay mặt về hướng của $\nabla f(\mathbf{x})$ thì mặt cong đồ thị lên dốc "gắt" nhất. Nếu quay mặt về hướng $-\nabla f(\mathbf{x})$ thì mặt cong tuột dốc nhiều nhất.

![Hình 1: mặt cong z = f(x, y). Mũi tên đỏ là hướng dốc lên nhanh nhất (∇f), mũi tên xanh là hướng tuột dốc nhanh nhất (−∇f). Mũi tên đỏ nằm dưới đáy là hình chiếu của ∇f xuống mặt phẳng Oxy.](figures/gradient-surface.png)

### Ý nghĩa thứ hai: vuông góc với tập mức

Gradient của một hàm nhiều biến khả vi, nếu khác vector không, thì luôn vuông góc với tập mức của hàm ấy, đồng thời chỉ hướng tăng giá trị của mức.

![Hình 2: đường đồng mức của f trên mặt phẳng Oxy. Tại điểm được tô đỏ, ∇f vuông góc với tiếp tuyến (nét đứt) của đường đồng mức và chỉ về phía giá trị f lớn hơn.](figures/gradient-contour.png)

## Code vẽ hình

Hai hình trên được vẽ bằng `matplotlib`. File gốc là `figures/gradient_figures.py`; chạy `python gradient_figures.py` trong thư mục `figures/` để vẽ lại.

<details><summary><b>gradient_figures.py</b></summary>

```python
"""Hình minh họa cho gradient.md. Chạy: python gradient_figures.py (ghi PNG cạnh file này)."""
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np

OUT = Path(__file__).parent

def f(x, y):
    """Hàm số uốn lượn dùng cho cả hai hình."""
    return np.sin(x) * np.cos(y)

def grad_f(x, y):
    """Vector gradient (f_x, f_y) tính tay từ f."""
    return np.cos(x) * np.cos(y), -np.sin(x) * np.sin(y)

def plot_surface_gradient(path=OUT / "gradient-surface.png", p=(-0.3, -0.5)):
    """Hình 1: mặt cong z = f(x, y); mũi tên đỏ là hướng dốc lên nhanh nhất, xanh là hướng tuột dốc nhanh nhất."""
    xs = np.linspace(-2, 2, 80)
    X, Y = np.meshgrid(xs, xs)
    Z = f(X, Y)
    zmin = Z.min() - 0.3

    px, py = p
    pz = f(px, py)
    gx, gy = grad_f(px, py)
    g2 = gx**2 + gy**2          # |grad f|^2: độ cao tăng thêm khi đi 1 đơn vị theo hướng gradient
    k = 0.9 / np.sqrt(g2 + g2**2)  # co mũi tên về độ dài dễ nhìn

    fig = plt.figure(figsize=(7, 5.5))
    ax = fig.add_subplot(projection="3d")
    ax.computed_zorder = False  # vẽ theo zorder để mũi tên luôn nằm trên mặt cong
    ax.plot_surface(X, Y, Z, cmap="viridis", alpha=0.55, linewidth=0, antialiased=True, zorder=1)
    ax.scatter([px], [py], [pz], color="black", s=40, zorder=10)

    # Hướng dốc lên nhanh nhất: đi theo grad f trong mặt phẳng Oxy, độ cao tăng |grad f|^2
    ax.quiver(px, py, pz, k * gx, k * gy, k * g2, color="crimson", linewidth=2.5,
              arrow_length_ratio=0.2, zorder=10)
    ax.quiver(px, py, pz, -k * gx, -k * gy, -k * g2, color="royalblue", linewidth=2.5,
              arrow_length_ratio=0.2, zorder=10)
    # Hình chiếu của ∇f xuống mặt phẳng Oxy
    ax.quiver(px, py, zmin, k * gx, k * gy, 0, color="crimson", linewidth=1.8,
              arrow_length_ratio=0.25, zorder=10)
    ax.plot([px, px], [py, py], [zmin, pz], color="gray", linestyle=":", linewidth=1, zorder=10)

    ax.text(px + k * gx, py + k * gy, pz + k * g2 + 0.12, r"$\nabla f$", color="crimson", fontsize=14, zorder=11)
    ax.text(px - k * gx, py - k * gy, pz - k * g2 - 0.2, r"$-\nabla f$", color="royalblue", fontsize=14, zorder=11)
    ax.set_zlim(zmin, Z.max() + 0.2)
    ax.set_xlabel("x")
    ax.set_ylabel("y")
    ax.set_zlabel("z = f(x, y)")
    ax.view_init(elev=32, azim=-65)
    ax.set_title(r"Mặt cong $z=f(x,y)$ và hướng của $\nabla f$")
    fig.tight_layout()
    fig.savefig(path, dpi=160)
    plt.close(fig)

def plot_contour_gradient(path=OUT / "gradient-contour.png", p=(-0.3, -0.5)):
    """Hình 2: đường đồng mức của f trên Oxy; gradient vuông góc với đường đồng mức và chỉ về phía f tăng."""
    xs = np.linspace(-2, 2, 400)
    X, Y = np.meshgrid(xs, xs)
    Z = f(X, Y)

    fig, ax = plt.subplots(figsize=(6.4, 5.6))
    cs = ax.contour(X, Y, Z, levels=np.linspace(-0.9, 0.9, 13), cmap="viridis")
    ax.clabel(cs, fmt=lambda v: f"{v:.1f}".replace("-0.0", "0.0"), fontsize=7)

    # Vài điểm ngẫu nhiên: mũi tên đen là ∇f đã chuẩn hóa độ dài
    pts = [(-1.4, -0.6), (-0.3, 1.2), (1.3, -1.2), (1.5, 1.0), (0.2, -0.4)]
    for (x, y) in pts:
        gx, gy = grad_f(x, y)
        n = np.hypot(gx, gy)
        ax.annotate("", xy=(x + 0.35 * gx / n, y + 0.35 * gy / n), xytext=(x, y),
                    arrowprops=dict(arrowstyle="-|>", color="black", lw=1.6))
        ax.plot(x, y, "ko", ms=3)

    # Một điểm được làm nổi bật: ∇f (đỏ), tiếp tuyến của đường mức (xám đứt), ký hiệu góc vuông
    px, py = p
    gx, gy = grad_f(px, py)
    n = np.hypot(gx, gy)
    u = np.array([gx, gy]) / n           # hướng gradient
    t = np.array([-u[1], u[0]])          # hướng tiếp tuyến với đường mức (xoay 90°)
    ax.plot(px, py, "o", color="crimson", ms=6)
    ax.annotate("", xy=(px + 0.55 * u[0], py + 0.55 * u[1]), xytext=(px, py),
                arrowprops=dict(arrowstyle="-|>", color="crimson", lw=2.4))
    ax.plot([px - 0.5 * t[0], px + 0.5 * t[0]], [py - 0.5 * t[1], py + 0.5 * t[1]],
            "--", color="gray", lw=1.8)
    s = 0.12
    ax.plot([px + s * u[0], px + s * (u[0] + t[0]), px + s * t[0]],
            [py + s * u[1], py + s * (u[1] + t[1]), py + s * t[1]], color="crimson", lw=1.2)
    ax.text(px + 0.6 * u[0], py + 0.6 * u[1], r"$\nabla f$", color="crimson", fontsize=14)

    ax.set_aspect("equal")
    ax.set_xlabel("x")
    ax.set_ylabel("y")
    ax.set_title(r"Đường đồng mức của $f$ trên Oxy và $\nabla f$ vuông góc với chúng")
    fig.tight_layout()
    fig.savefig(path, dpi=160)
    plt.close(fig)

if __name__ == "__main__":
    plot_surface_gradient()
    plot_contour_gradient()
    print("done")
```

</details>
