"""Draw the hero pictures (public/hero) and one cover per post (public/covers/<slug>.jpg).

    pip install numpy opencv-python scikit-image matplotlib
    python scripts/covers.py            # everything
    python scripts/covers.py svd pca    # only these covers

A new post: write a function named after its slug (dashes become underscores) and run the script.
A post without a cover still works, the site shows a plain coloured panel.
The cat (scripts/cat.jpg) is `chelsea` from scikit-image (CC0, Stefan van der Walt), enlarged four times
with Real-ESRGAN (realesr-general-x4v3) so that it stays sharp on wide screens.
"""
import sys
from pathlib import Path

import cv2
import matplotlib
import numpy as np
from skimage import data

matplotlib.use("Agg")
import matplotlib.pyplot as plt

PUBLIC = Path(__file__).resolve().parent.parent / "public"
W, H = 960, 600
INK, NAVY, TEAL, PLUM, SUN, SKY, WHITE = "#101418", "#1c2a5e", "#12454a", "#4a1d4f", "#f3b33d", "#bfe3f2", "#ffffff"
ORANGE, BLUE, MINT, PINK = "#ff7a1a", "#4cb8f0", "#7fe0c0", "#ff8fab"
rng = np.random.default_rng(3)

_cat = cv2.imread(str(Path(__file__).with_name("cat.jpg")))[80:1095]
CAT = cv2.resize(_cat, (1600, 900), interpolation=cv2.INTER_AREA)
WIDE = cv2.resize(_cat, (1920, 1080), interpolation=cv2.INTER_CUBIC)
FACE = cv2.resize(CAT[40:840, 280:1560], (W, H), interpolation=cv2.INTER_AREA)
gray = lambda im: cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
bgr = lambda im: im if im.ndim == 3 else cv2.merge([im] * 3)


def save(folder, name, im, q=84):
    (PUBLIC / folder).mkdir(parents=True, exist_ok=True)
    cv2.imwrite(str(PUBLIC / folder / f"{name}.jpg"), im, [cv2.IMWRITE_JPEG_QUALITY, q, cv2.IMWRITE_JPEG_PROGRESSIVE, 1])


class Plot:
    """A full-bleed matplotlib axes that turns into a BGR picture."""
    def __init__(self, bg, x=(0, 16), y=(0, 10)):
        self.fig = plt.figure(figsize=(9.6, 6), dpi=100, facecolor=bg)
        self.ax = self.fig.add_axes([0, 0, 1, 1])
        self.ax.axis("off")
        self.ax.set_xlim(x)
        self.ax.set_ylim(y)

    def done(self):
        self.fig.canvas.draw()
        im = np.asarray(self.fig.canvas.buffer_rgba())[:, :, :3][:, :, ::-1].copy()
        plt.close(self.fig)
        return im


def sobel(g, blur):
    s = cv2.GaussianBlur(g, (0, 0), blur)
    gx, gy = cv2.Sobel(s, cv2.CV_32F, 1, 0), cv2.Sobel(s, cv2.CV_32F, 0, 1)
    hsv = np.dstack([np.degrees(np.arctan2(gy, gx)) % 360 / 2, np.full(g.shape, 200), np.clip(np.hypot(gx, gy) * 4.2, 0, 255)])
    return cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR)


def canny(g, blur):
    return cv2.dilate(cv2.Canny(cv2.GaussianBlur(g, (0, 0), blur), 14, 34), np.ones((2, 2), np.uint8))


def otsu(g, blur=2):
    return cv2.threshold(cv2.GaussianBlur(g, (0, 0), blur), 0, 255, cv2.THRESH_OTSU)[1]


def hero():
    g = gray(WIDE)
    y, x = np.ogrid[:1080, :1920]
    keep = 1 - np.exp(-(((x - 960) * 1080 / 1920) ** 2 + (y - 540) ** 2) / (2 * 12**2))
    high = np.real(np.fft.ifft2(np.fft.ifftshift(np.fft.fftshift(np.fft.fft2(g.astype(float))) * keep)))
    for name, im in {
        "goc": WIDE, "sobel": sobel(g, 2.6), "canny": canny(g, 3.6), "otsu": otsu(g), "gaussian": cv2.GaussianBlur(WIDE, (0, 0), 19),
        "clahe": cv2.createCLAHE(4, (8, 8)).apply(g), "fourier": np.clip(128 + high * 1.8, 0, 255).astype(np.uint8),
    }.items():
        save("hero", name, bgr(im), 80)
        if name != "goc":  # the eye alone, for the round buttons
            save("hero", f"eye-{name}", cv2.resize(bgr(im)[184:624, 505:945], (176, 176), interpolation=cv2.INTER_AREA), 82)
    # Picture shown when someone shares the home page: the cat with the lens on it.
    view = lambda im: cv2.resize(im[:840], (1200, 630), interpolation=cv2.INTER_AREA)
    ring = cv2.circle(np.zeros((630, 1200), np.uint8), (590, 260), 190, 255, -1, cv2.LINE_AA)[..., None] / 255
    share = (view(CAT) * (1 - ring) + view(sobel(gray(CAT), 2.4)) * ring).astype(np.uint8)
    save(".", "share", cv2.circle(share, (590, 260), 190, (255, 255, 255), 5, cv2.LINE_AA))


def split(a, b, at=0.5):
    out = bgr(a).copy()
    out[:, int(W * at):] = bgr(b)[:, int(W * at):]
    return out


# ---------- image processing ----------
def edge_detection(): return split(FACE, canny(gray(FACE), 2.6))
def thresholding(): return split(FACE, otsu(gray(FACE), 1.2))


def digital_image():
    out = FACE.copy()
    for k, block in enumerate((8, 20, 40, 60)):
        part = out[:, 240 * k:240 * (k + 1)]
        small = cv2.resize(part, (240 // block, H // block), interpolation=cv2.INTER_AREA)
        out[:, 240 * k:240 * (k + 1)] = cv2.resize(small, (240, H), interpolation=cv2.INTER_NEAREST)
    return out


def color_transformations():
    h = np.bincount(gray(FACE).ravel(), minlength=256).reshape(64, 4).sum(1).astype(float)
    p = Plot(TEAL, (-2, 65), (0, h.max() * 1.25))
    p.ax.bar(range(64), h, width=0.74, color=[plt.cm.gray(0.2 + 0.8 * i / 63) for i in range(64)])
    p.ax.plot(range(64), np.cumsum(h) / h.sum() * h.max() * 1.12, color=ORANGE, lw=7, solid_capstyle="round")
    return p.done()


def geometric_transformations():
    out = np.full((H, W, 3), (94, 42, 28), np.uint8)
    im = cv2.copyMakeBorder(cv2.resize(FACE, (640, 400)), 12, 12, 12, 12, cv2.BORDER_CONSTANT, value=(255, 255, 255))
    h, w = im.shape[:2]
    src = np.float32([[0, 0], [w, 0], [w, h], [0, h]])
    for dst in ([[70, 60], [520, 130], [470, 480], [20, 400]], [[330, 210], [860, 90], [930, 520], [420, 560]]):
        M = cv2.getPerspectiveTransform(src, np.float32(dst))
        mask = cv2.warpPerspective(np.full((h, w), 255, np.uint8), M, (W, H), flags=cv2.INTER_AREA)[..., None] / 255
        out = (out * (1 - mask) + cv2.warpPerspective(im, M, (W, H)) * mask).astype(np.uint8)
    return out


def image_smoothing():
    grain = cv2.resize(rng.normal(0, 70, (H // 5, W // 5)), (W, H), interpolation=cv2.INTER_NEAREST)[..., None]
    noisy = np.clip(FACE + grain, 0, 255).astype(np.uint8)
    return split(noisy, cv2.bilateralFilter(FACE, 15, 60, 12))


def karhunen_loeve():
    g = cv2.resize(gray(CAT), (800, 448)).astype(float)
    X = g.reshape(56, 8, 100, 8).swapaxes(1, 2).reshape(-1, 64)
    _, vec = np.linalg.eigh(np.cov(X.T))
    out = np.full((H, W, 3), (24, 20, 16), np.uint8)
    for i in range(40):
        a = vec[:, 63 - i].reshape(8, 8)
        a = a if i else np.abs(a)
        t = cv2.applyColorMap(np.clip(128 + a * 420, 0, 255).astype(np.uint8), cv2.COLORMAP_TWILIGHT_SHIFTED if i else cv2.COLORMAP_BONE)
        r, c = divmod(i, 8)
        out[r * 120 + 6:r * 120 + 114, c * 120 + 6:c * 120 + 114] = cv2.resize(t, (108, 108), interpolation=cv2.INTER_NEAREST)
    return out


def fourier():
    x = np.linspace(0, 16, 1200)
    p = Plot(INK)
    waves = [(1, 0.85, BLUE), (3, 0.5, MINT), (7, 0.3, PINK)]
    for (f, a, c), y in zip(waves, (8.6, 6.9, 5.4)):
        p.ax.plot(x, y + a * np.sin(f * x * np.pi / 8), color=c, lw=5)
    p.ax.plot(x, 2.4 + 1.25 * sum(a * np.sin(f * x * np.pi / 8) for f, a, _ in waves), color=ORANGE, lw=10)
    return p.done()


def coins():
    im = data.coins()
    bg = cv2.GaussianBlur(im.astype(np.float32), (0, 0), 30)
    t = cv2.threshold(np.clip(im / bg * bg.mean(), 0, 255).astype(np.uint8), 0, 255, cv2.THRESH_OTSU)[1]
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    return im, t, cv2.morphologyEx(cv2.morphologyEx(t, cv2.MORPH_CLOSE, k), cv2.MORPH_OPEN, k)


def connected_components():
    im, _, m = coins()
    big = lambda a, i: cv2.resize(a[32:262, 8:376], (W, H), interpolation=i)
    n, lab = cv2.connectedComponents(m)
    pal = (plt.cm.tab20(np.arange(n) % 20)[:, 2::-1] * 255).astype(np.uint8)
    pal[0] = 0
    color = cv2.GaussianBlur(big(pal[lab], cv2.INTER_CUBIC), (0, 0), 1.2)
    mask = cv2.GaussianBlur(big(m, cv2.INTER_CUBIC), (0, 0), 1.2)[..., None] / 255
    return (bgr(big(im, cv2.INTER_CUBIC)) * (1 - mask) * 0.8 + color * mask).clip(0, 255).astype(np.uint8)


def morphology():
    _, t, m = coins()
    crop = lambda a: cv2.resize(a[195:295, 20:180], (W, H), interpolation=cv2.INTER_NEAREST)
    a, b = crop(t), crop(m)
    out = np.full((H, W, 3), (74, 69, 18), np.uint8)
    out[(b > 0) & (a == 0)] = (26, 122, 255)
    out[a > 0] = (242, 227, 191)
    return out


# ---------- maths ----------
def grid(ax, M, color, lw, n=9, o=(0, 0)):
    for k in range(-n, n + 1):
        for a, b in (((k, -n), (k, n)), ((-n, k), (n, k))):
            q = np.array([a, b]) @ np.array(M).T + o
            ax.plot(q[:, 0], q[:, 1], color=color, lw=lw, solid_capstyle="butt")


def arrow(ax, a, b, color, lw=9, head=34):
    ax.annotate("", b, a, arrowprops={"arrowstyle": "-|>", "color": color, "lw": lw, "mutation_scale": head, "shrinkA": 0, "shrinkB": 0})


def vectors_and_matrices():
    p = Plot(NAVY, (-4, 4), (-2.5, 2.5))
    grid(p.ax, [[1, 0], [0, 1]], "#33447f", 2)
    M = np.array([[1.3, 0.7], [0.25, 1.1]])
    grid(p.ax, M, BLUE, 3)
    arrow(p.ax, (0, 0), M @ (1, 0), ORANGE)
    arrow(p.ax, (0, 0), M @ (0, 1), SUN)
    return p.done()


def norms_dot_cosine():
    p = Plot(SUN, (-4, 4), (-2.5, 2.5))
    t = np.linspace(0, 2 * np.pi, 400)
    for r, c in ((np.inf, "#7a1f3d"), (2, "#c2452d"), (1, "#f8e3b0")):
        q = np.vstack([np.cos(t), np.sin(t)])
        q = q / np.linalg.norm(q, r, axis=0) * 2.0
        p.ax.fill(q[0], q[1], color=c)
    return p.done()


def eigenvalues():
    p = Plot(PLUM, (-4, 4), (-2.5, 2.5))
    M = np.array([[1.45, 0.65], [0.65, 0.9]])
    _, V = np.linalg.eigh(M)
    for t in np.linspace(0, 2 * np.pi, 24, endpoint=False):
        v = np.array([np.cos(t), np.sin(t)])
        arrow(p.ax, v, M @ v * 1.1, "#b06fb8", 3, 18)
    for k, c in ((0, MINT), (1, ORANGE)):
        v = V[:, k] * 6
        p.ax.plot([-v[0], v[0]], [-v[1], v[1]], color=c, lw=8)
    return p.done()


def pca():
    p = Plot(TEAL, (-4, 4), (-2.5, 2.5))
    q = rng.normal(size=(420, 2)) * (1.45, 0.42)
    a = np.radians(27)
    R = np.array([[np.cos(a), -np.sin(a)], [np.sin(a), np.cos(a)]])
    q = q @ R.T
    p.ax.scatter(q[:, 0], q[:, 1], s=90, color=MINT, alpha=0.75, lw=0)
    arrow(p.ax, (0, 0), R @ (3.1, 0), ORANGE, 11, 42)
    arrow(p.ax, (0, 0), R @ (0, 1.35), WHITE, 11, 42)
    return p.done()


def svd():
    g = gray(FACE).astype(float)
    U, s, Vt = np.linalg.svd(g, full_matrices=False)
    out = np.zeros((H, W))
    for k, r in enumerate((150, 20, 7, 2)):
        out[:, 240 * k:240 * (k + 1)] = ((U[:, :r] * s[:r]) @ Vt[:r])[:, 240 * k:240 * (k + 1)]
    return cv2.applyColorMap(out.clip(0, 255).astype(np.uint8), cv2.COLORMAP_BONE)


def bowl(x, y): return 0.35 * x**2 + 1.6 * y**2 + 0.5 * np.sin(1.5 * x)
def dbowl(q): return np.array([0.7 * q[0] + 0.75 * np.cos(1.5 * q[0]), 3.2 * q[1]])


def contour(bg, cmap):
    p = Plot(bg, (-3.2, 3.2), (-2, 2))
    X, Y = np.meshgrid(np.linspace(-3.2, 3.2, 400), np.linspace(-2, 2, 250))
    p.ax.contourf(X, Y, bowl(X, Y), levels=16, cmap=cmap)
    return p


def gradient():
    p = contour(NAVY, "BuPu_r")
    X, Y = np.meshgrid(np.linspace(-2.8, 2.8, 12), np.linspace(-1.65, 1.65, 7))
    g = np.array([dbowl((a, b)) for a, b in zip(X.ravel(), Y.ravel())])
    n = np.linalg.norm(g, axis=1, keepdims=True)
    g = g / n * np.minimum(0.42, 0.12 * n + 0.1)
    p.ax.quiver(X.ravel(), Y.ravel(), g[:, 0], g[:, 1], color=SUN, angles="xy", scale_units="xy", scale=1, width=0.006)
    return p.done()


def probability_basics():
    x = np.linspace(-4, 4, 500)
    p = Plot(SUN, (-4, 4), (0, 0.8))
    for mu, sd, a in ((-1.5, 0.6, 0.75), (0.1, 1, 0.5), (1.6, 0.8, 0.65)):
        p.ax.fill_between(x, np.exp(-((x - mu) ** 2) / 2 / sd**2) / sd / 2.5066, color="#7a1f3d", alpha=a, lw=0)
    return p.done()


def mle():
    x = np.linspace(-4, 4, 500)
    p = Plot(NAVY, (-4, 4), (-0.09, 0.62))
    for mu, c, lw in ((-2.1, "#5268b5", 5), (-0.9, "#5268b5", 5), (0.6, ORANGE, 11)):
        p.ax.plot(x, np.exp(-((x - mu) ** 2) / 2 / 0.75**2) / 0.75 / 2.5066, color=c, lw=lw)
    p.ax.scatter(np.linspace(-0.9, 2.1, 9) + rng.normal(0, 0.12, 9), np.full(9, -0.045), s=330, color=SKY, alpha=0.85, lw=0)
    return p.done()


def entropy_cross_entropy_kl():
    p = Plot(INK, (-0.6, 7.6), (0, 0.42))
    a = np.array([0.05, 0.1, 0.2, 0.3, 0.2, 0.1, 0.03, 0.02])
    b = np.array([0.02, 0.05, 0.08, 0.15, 0.2, 0.25, 0.17, 0.08])
    p.ax.bar(np.arange(8) - 0.2, a, width=0.38, color=BLUE)
    p.ax.bar(np.arange(8) + 0.2, b, width=0.38, color=ORANGE)
    return p.done()


# ---------- neural networks ----------
def net(p, sizes, off=(), pos=BLUE, neg=ORANGE, node=WHITE):
    X = np.linspace(2, 14, len(sizes))
    pts = [[(x, 5 + (j - (n - 1) / 2) * 1.55) for j in range(n)] for x, n in zip(X, sizes)]
    dead = {(i, j) for i, j in off}
    for i, (u, v) in enumerate(zip(pts, pts[1:])):
        for j, a in enumerate(u):
            for k, b in enumerate(v):
                w = rng.normal()
                if (i, j) in dead or (i + 1, k) in dead:
                    continue
                p.ax.plot(*zip(a, b), color=pos if w > 0 else neg, lw=0.6 + abs(w) * 2.2, alpha=0.65)
    for i, l in enumerate(pts):
        for j, q in enumerate(l):
            if (i, j) in dead:
                p.ax.plot(*q, "o", ms=32, mfc="none", mec="#6b7480", mew=3)
            else:
                p.ax.plot(*q, "o", ms=36, color=node)


def mlp():
    p = Plot(INK)
    net(p, [4, 6, 6, 3])
    return p.done()


def regularization():
    p = Plot("#2a1a40")
    net(p, [4, 6, 6, 3], off=[(1, 1), (1, 4), (2, 0), (2, 3), (2, 5)], pos=MINT, neg=PINK)
    return p.done()


def perceptron():
    p = Plot(SKY, (-1.1, 2.1), (-0.5, 1.5))
    p.ax.fill_between([-2, 3], [2.6, -2.4], [3.6, -1.4], color="#8fcbe4", lw=0)
    p.ax.plot([-1.5, 2.5], [2.0, -2.0], color=INK, lw=8)
    p.ax.plot([-1.5, 2.5], [3.0, -1.0], color=INK, lw=8)
    for x, y in ((0, 0), (1, 1)): p.ax.plot(x, y, "o", ms=70, color=NAVY)
    for x, y in ((0, 1), (1, 0)): p.ax.plot(x, y, "o", ms=70, color=ORANGE)
    return p.done()


def mlp_forward_pass():
    p = Plot(TEAL)
    for (x, w, h, c) in ((1, 3, 5, BLUE), (5, 4, 3, SUN), (10, 4, 5, ORANGE)):
        for i in range(w):
            for j in range(h):
                a = 0.45 + 0.55 * rng.random()
                p.ax.add_patch(plt.Rectangle((x + i * 1.05, 5 - h * 0.525 + j * 1.05), 0.95, 0.95, color=c, alpha=a, lw=0))
    return p.done()


def activations():
    x = np.linspace(-4, 4, 500)
    p = Plot(PLUM, (-4, 4), (-1.5, 2.6))
    for y, c in ((np.tanh(x), MINT), (1 / (1 + np.exp(-x)), PINK), (np.maximum(0, x), SUN)):
        p.ax.plot(x, y, color=c, lw=11, solid_capstyle="round")
    return p.done()


def weight_initialization():
    p = Plot(INK, (-0.2, 5), (-0.25, 2.3))
    x = np.linspace(-1, 1, 300)
    for k in range(5):
        for base, sd, c in ((1.2, 0.36 * 0.52**k, ORANGE), (0, 0.33, BLUE)):
            y = np.exp(-(x**2) / 2 / sd**2) * 0.85
            p.ax.fill_between(k + 0.4 + x * 0.42, base, base + y, color=c, lw=0)
    return p.done()


def loss_functions():
    x = np.linspace(0.004, 1, 500)
    p = Plot(NAVY, (0, 1), (-0.2, 3.6))
    p.ax.plot(x, -np.log(x), color=ORANGE, lw=11)
    p.ax.plot(x, -np.log(1 - x + 1e-9), color=BLUE, lw=11)
    p.ax.plot(x, 3 * (1 - x) ** 2, color=MINT, lw=7, ls=(0, (2.2, 1.6)))
    return p.done()


def walk(start, step, n, beta=0.0, rms=False):
    q, v, s, out = np.array(start, float), np.zeros(2), np.zeros(2), [np.array(start, float)]
    for _ in range(n):
        g = dbowl(q)
        v = beta * v + g
        s = 0.9 * s + 0.1 * g**2
        q = q - step * (g / (np.sqrt(s) + 1e-6) if rms else v)
        out.append(q)
    return np.array(out)


def gradient_descent():
    p = contour(NAVY, "Blues_r")
    q = walk((-2.8, 1.6), 0.52, 18)
    p.ax.plot(q[:, 0], q[:, 1], "-o", color=ORANGE, lw=6, ms=17)
    return p.done()


def optimizers():
    p = contour(TEAL, "GnBu_r")
    for args, c in ((((-2.9, 1.65), 0.5, 14), PINK), (((-2.9, 1.65), 0.09, 34, 0.75), SUN), (((-2.9, 1.65), 0.13, 26, 0, True), ORANGE)):
        q = walk(*args)
        p.ax.plot(q[:, 0], q[:, 1], "-o", color=c, lw=6, ms=11)
    return p.done()


def backpropagation():
    p = Plot("#231a4a")
    N = [(2.2, 7.6), (2.2, 2.4), (6.4, 5), (10.4, 5), (14, 5)]
    E = [(0, 2), (1, 2), (2, 3), (3, 4)]
    for a, b in E:
        a, b = np.array(N[a]), np.array(N[b])
        d = (b - a) / np.linalg.norm(b - a)
        o = np.array([-d[1], d[0]]) * 0.36
        arrow(p.ax, a + d * 1.15 + o, b - d * 1.15 + o, BLUE, 7, 30)
        arrow(p.ax, b - d * 1.15 - o, a + d * 1.15 - o, ORANGE, 7, 30)
    for q in N: p.ax.plot(*q, "o", ms=78, color=WHITE)
    return p.done()


def lr_schedule_warmup_clipping():
    t = np.linspace(0, 1, 600)
    y = np.where(t < 0.14, t / 0.14, 0.5 * (1 + np.cos(np.pi * (t - 0.14) / 0.86)))
    p = Plot(SUN, (-0.03, 1.03), (-0.12, 1.25))
    p.ax.fill_between(t, -0.12, y, color="#e2912b", lw=0)
    p.ax.plot(t, y, color="#7a1f3d", lw=12, solid_capstyle="round")
    return p.done()


def normalization():
    x = np.linspace(-6, 6, 600)
    p = Plot(TEAL, (-6, 6), (-0.2, 4.6))
    for k, (mu, sd) in enumerate(((-3, 0.6), (2.6, 1.3), (-0.6, 0.4), (3.4, 0.7))):
        p.ax.fill_between(x, 3.2 - k * 1.05, 3.2 - k * 1.05 + 1.05 * np.exp(-((x - mu) ** 2) / 2 / sd**2), color="#2b7076", lw=0)
        p.ax.fill_between(x, 3.2 - k * 1.05, 3.2 - k * 1.05 + 1.05 * np.exp(-(x**2) / 2), color=[MINT, SUN, PINK, BLUE][k], alpha=0.92, lw=0)
    return p.done()


def gradient_accumulation_checkpointing():
    p = Plot("#231a4a")
    for k, c in enumerate((BLUE, MINT, SUN, PINK)):
        p.ax.add_patch(plt.Rectangle((1.2 + k * 1.75, 1.6), 1.45, 1.65, color=c, lw=0))
        p.ax.add_patch(plt.Rectangle((11.4, 1.6 + k * 1.72), 3.2, 1.62, color=c, lw=0))
    arrow(p.ax, (8.5, 5), (10.9, 5), WHITE, 9, 44)
    return p.done()


if __name__ == "__main__":
    slugs = sorted(d.name for d in (PUBLIC.parent / "src/content/blog").iterdir() if d.is_dir())
    want = sys.argv[1:] or slugs
    if not sys.argv[1:]:
        hero()
    for slug in want:
        draw = globals().get(slug.replace("-", "_"))
        if draw is None:
            print("no cover function for", slug)
            continue
        rng = np.random.default_rng(3)
        save("covers", slug, draw())
