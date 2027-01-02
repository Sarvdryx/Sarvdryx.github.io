"""Make the hero pictures (public/hero) and one cover per post (public/covers/<slug>.jpg).

    pip install numpy opencv-python scikit-image matplotlib
    python scripts/covers.py            # everything
    python scripts/covers.py svd pca    # only these covers

Covers are real photographs. Where the lesson is about an operation, the operation is really run on the photo.
The photos are downloaded once into scripts/.photos (not committed). What each cover shows, and who took the
photo, is written in src/data/covers.ts and printed under the cover.
A new post: write a function named after its slug (dashes become underscores), add its line to covers.ts.
The cat (scripts/cat.jpg) is `chelsea` from scikit-image (CC0, Stefan van der Walt), enlarged four times
with Real-ESRGAN (realesr-general-x4v3) so that it stays sharp on wide screens.
"""
import sys
import urllib.parse
import urllib.request
from pathlib import Path

import cv2
import matplotlib
import numpy as np
from skimage import data

matplotlib.use("Agg")
import matplotlib.pyplot as plt

HERE = Path(__file__).resolve().parent
PUBLIC = HERE.parent / "public"
W, H = 1280, 800
rng = np.random.default_rng(3)

_cat = cv2.imread(str(HERE / "cat.jpg"))[80:1095]
CAT = cv2.resize(_cat, (1600, 900), interpolation=cv2.INTER_AREA)
WIDE = cv2.resize(_cat, (1920, 1080), interpolation=cv2.INTER_CUBIC)
FACE = cv2.resize(CAT[40:840, 280:1560], (W, H), interpolation=cv2.INTER_AREA)
gray = lambda im: cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
bgr = lambda im: im if im.ndim == 3 else cv2.merge([im] * 3)

POP = "https://raw.githubusercontent.com/pop-os/wallpapers/20a9fdd1ed86aadfbbfcd55dc3d2d9eb8ae28e15/original/"
ELEMENTARY = "https://raw.githubusercontent.com/elementary/wallpapers/e5d614c1ad9190c2b2568f88ee9614a787c686ed/backgrounds/"


def photo(url, x=0.5, y=0.5, zoom=1.0):
    """A W x H crop of a photo: (x, y) is where the crop sits (0 to 1), zoom 1 is the largest crop."""
    file = HERE / ".photos" / url.rsplit("/", 1)[1]
    if not file.exists():
        file.parent.mkdir(exist_ok=True)
        base, name = url.rsplit("/", 1)
        urllib.request.urlretrieve(f"{base}/{urllib.parse.quote(name)}", file)
    im = cv2.imread(str(file))
    h, w = im.shape[:2]
    k = min(w / W, h / H) / zoom
    cw, ch = int(W * k), int(H * k)
    a, b = int((w - cw) * x), int((h - ch) * y)
    return cv2.resize(im[b:b + ch, a:a + cw], (W, H), interpolation=cv2.INTER_AREA)


def save(folder, name, im, q=80):
    (PUBLIC / folder).mkdir(parents=True, exist_ok=True)
    cv2.imwrite(str(PUBLIC / folder / f"{name}.jpg"), im, [cv2.IMWRITE_JPEG_QUALITY, q, cv2.IMWRITE_JPEG_PROGRESSIVE, 1])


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


def strips(ims):
    """Vertical strips, one per picture, all showing the same scene."""
    n, out = len(ims), bgr(ims[0]).copy()
    for k, im in enumerate(ims):
        out[:, W * k // n:W * (k + 1) // n] = bgr(im)[:, W * k // n:W * (k + 1) // n]
    return out


# ---------- the photo itself makes the point ----------
def vectors_and_matrices(): return photo(POP + "ricardo-gomez-angel-180819-blue.jpg")
def norms_dot_cosine(): return photo(POP + "galen-crout-175291.jpg", y=0.4)
def eigenvalues(): return photo(POP + "tony-webster-97532.jpg", y=0.6)
def gradient(): return photo(ELEMENTARY + "Ashim DSilva.jpg", y=0.6)
def gradient_descent(): return photo(POP + "sean-afnan-244576.jpg", y=0.4)
def mle(): return photo(ELEMENTARY + "A Trail of Footprints In The Sand.jpg", y=0.95)
def activations(): return photo(POP + "jake-hills-36605.jpg")
def mlp(): return photo(POP + "nasa-53884.jpg", y=0.75, zoom=1.15)
def mlp_forward_pass(): return photo(POP + "jad-limcaco-183877.jpg", y=0.8)
def backpropagation(): return photo(POP + "sebastien-gabriel-232361.jpg", x=0.6, y=0.5, zoom=1.35)
def loss_functions(): return photo(ELEMENTARY + "Photo of Valley.jpg")
def lr_schedule_warmup_clipping(): return photo(ELEMENTARY + "Snow-Capped Mountain.jpg", x=0.45, y=0.5, zoom=1.25)
def gradient_accumulation_checkpointing(): return photo(POP + "ahmadreza-sajadi-10140-edit.jpg", x=0.6)


def git_basics(): return photo(ELEMENTARY + "Martin Adams.jpg", x=0.0, y=1.0)
def github_workflow(): return photo(ELEMENTARY + "Sunset by the Pier.jpg", y=0.6)


def weight_initialization(): return photo(POP + "ng-32703.jpg", y=0.4)


def probability_basics():
    im = data.hubble_deep_field()[:, :, ::-1]
    return cv2.resize(im[120:120 + 625, :1000], (W, H), interpolation=cv2.INTER_CUBIC)


# ---------- image processing, run on the photo ----------
def edge_detection():
    im = photo(POP + "ferdinand-stohr-149422.jpg", zoom=1.35)
    return split(im, cv2.dilate(cv2.Canny(cv2.GaussianBlur(gray(im), (0, 0), 2), 25, 60), np.ones((2, 2), np.uint8)))


def convolutional_networks():
    """The photo, its feature maps from two 3 x 3 filters (after ReLU), and the second map after five 2 x 2 max pools."""
    im = photo(ELEMENTARY + "Canazei Granite Ridges.jpg", y=0.45)
    g = cv2.GaussianBlur(gray(im), (0, 0), 1.6).astype(np.float32)
    k = np.float32([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]])
    fmap = lambda f: np.maximum(cv2.filter2D(g, -1, f), 0)  # filter2D is correlation, as in a CONV layer
    paint = lambda a, cmap: cv2.applyColorMap(np.clip(a / np.percentile(a, 99) * 255, 0, 255).astype(np.uint8), cmap)
    a, b = fmap(k), fmap(k.T)
    pooled = b
    for _ in range(5):
        h, w = pooled.shape
        pooled = pooled.reshape(h // 2, 2, w // 2, 2).max((1, 3))
    pooled = cv2.resize(pooled, (W, H), interpolation=cv2.INTER_NEAREST)
    return strips([im, paint(a, cv2.COLORMAP_INFERNO), paint(b, cv2.COLORMAP_INFERNO), paint(pooled, cv2.COLORMAP_INFERNO)])


def thresholding():
    im = photo(POP + "benjamin-voros-250200.jpg", y=0.6)
    return split(im, otsu(gray(im), 1))


def digital_image():
    out = FACE.copy()
    for k, block in enumerate((8, 20, 40, 80)):
        part = out[:, 320 * k:320 * (k + 1)]
        small = cv2.resize(part, (320 // block, H // block), interpolation=cv2.INTER_AREA)
        out[:, 320 * k:320 * (k + 1)] = cv2.resize(small, (320, H), interpolation=cv2.INTER_NEAREST)
    return out


def color_transformations():
    im = photo(ELEMENTARY + "Morskie Oko.jpg", x=0.8)
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    hsv[:, :, 2] = cv2.createCLAHE(6, (4, 4)).apply(hsv[:, :, 2])
    return split(im, cv2.cvtColor(hsv, cv2.COLOR_HSV2BGR))


def geometric_transformations():
    """Polar map: the horizon becomes a circle."""
    im = photo(POP + "jasper-van-der-meij-97274-edit.jpg", y=0.35)
    pano = np.hstack([im, im[:, ::-1]])  # mirrored so that the two ends meet
    y, x = np.mgrid[:H, :W].astype(np.float32)
    dx, dy = x - W / 2, y - H / 2
    r = np.hypot(dx, dy) / np.hypot(W / 2, H / 2)
    a = (np.arctan2(dx, -dy) / (2 * np.pi) + 0.25) % 1
    return cv2.remap(pano, (a * (pano.shape[1] - 1)).astype(np.float32), ((1 - r**0.62) * (H - 1)).astype(np.float32), cv2.INTER_LINEAR)


def image_smoothing():
    im = photo(POP + "nasa-45068.jpg", y=0.8, zoom=1.2)
    grain = cv2.resize(rng.normal(0, 60, (H // 4, W // 4)), (W, H), interpolation=cv2.INTER_NEAREST)[..., None]
    return split(np.clip(im + grain, 0, 255).astype(np.uint8), cv2.bilateralFilter(im, 9, 30, 6))


def fourier():
    im = photo(POP + "samuel-zeller-337041.jpg")
    g = gray(im).astype(float)
    win = np.outer(np.hanning(H), np.hanning(W))
    spec = np.log1p(np.abs(np.fft.fftshift(np.fft.fft2((g - g.mean()) * win))))
    spec = cv2.GaussianBlur(spec, (0, 0), 1)[H // 4:H // 4 * 3, W // 4:W // 4 * 3]
    lo, hi = np.percentile(spec, (40, 99.97))
    spec = cv2.resize((np.clip((spec - lo) / (hi - lo), 0, 1) ** 1.4 * 255).astype(np.uint8), (W, H), interpolation=cv2.INTER_CUBIC)
    spec = np.roll(spec, W // 4, axis=1)  # centre of the spectrum in the middle of the right half
    return split(im, cv2.applyColorMap(spec, cv2.COLORMAP_INFERNO))


def karhunen_loeve():
    """Blocks of 16 x 16 x 3 rebuilt from their first 1, 4, 16 and all principal components."""
    im = photo(POP + "nasa-89125.jpg").astype(float)
    b = 16
    X = im.reshape(H // b, b, W // b, b, 3).swapaxes(1, 2).reshape(-1, b * b * 3)
    mean = X.mean(0)
    _, V = np.linalg.eigh(np.cov((X - mean).T))
    V = V[:, ::-1]
    out = []
    for k in (1, 4, 16, b * b * 3):
        Y = (X - mean) @ V[:, :k] @ V[:, :k].T + mean
        out.append(Y.reshape(H // b, W // b, b, b, 3).swapaxes(1, 2).reshape(H, W, 3).clip(0, 255).astype(np.uint8))
    return strips(out)


def connected_components():
    im = data.coins()
    bg = cv2.GaussianBlur(im.astype(np.float32), (0, 0), 30)
    t = cv2.threshold(np.clip(im / bg * bg.mean(), 0, 255).astype(np.uint8), 0, 255, cv2.THRESH_OTSU)[1]
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    m = cv2.morphologyEx(cv2.morphologyEx(t, cv2.MORPH_CLOSE, k), cv2.MORPH_OPEN, k)
    big = lambda a: cv2.resize(a[32:262, 8:376], (W, H), interpolation=cv2.INTER_CUBIC)
    n, lab = cv2.connectedComponents(m)
    pal = (plt.cm.tab20(np.arange(n) % 20)[:, 2::-1] * 255).astype(np.uint8)
    pal[0] = 0
    color = cv2.GaussianBlur(big(pal[lab]), (0, 0), 1.6).astype(float)
    mask = cv2.GaussianBlur(big(m), (0, 0), 1.6)[..., None] / 255
    coin = bgr(big(im)).astype(float)
    # The colour of the label is laid over the coin, whose relief stays visible.
    return (coin * (1 - mask) * 0.8 + color * (0.35 + coin / 255 * 0.85) * mask).clip(0, 255).astype(np.uint8)


def morphology():
    """Brush strokes on a paper lantern, and the same strokes after dilation (added pixels in orange)."""
    photo(ELEMENTARY + "Mr. Lee.jpg")  # downloads it
    im = cv2.imread(str(HERE / ".photos" / "Mr. Lee.jpg"))[655:1335, 1079:1623]
    im = cv2.resize(im, (W // 2, H), interpolation=cv2.INTER_CUBIC)
    ink = 255 - otsu(gray(im), 2)
    wide = cv2.dilate(ink, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17)))
    right = np.full_like(im, 255)
    right[wide > 0] = (26, 122, 255)
    right[ink > 0] = (24, 20, 16)
    return np.hstack([im, right])


# ---------- maths and networks, run on real data ----------
def svd():
    im = photo(ELEMENTARY + "Viktor Forgacs.jpg", x=1, y=1, zoom=1.5).astype(float)
    parts = [np.linalg.svd(im[:, :, c], full_matrices=False) for c in range(3)]
    low = lambda r: np.dstack([(U[:, :r] * s[:r]) @ Vt[:r] for U, s, Vt in parts]).clip(0, 255).astype(np.uint8)
    return strips([low(2), low(8), low(30), low(300)])


def pca():
    """Handwritten digits placed at their first two principal components."""
    from sklearn.datasets import load_digits
    d = load_digits()
    X = d.data - d.data.mean(0)
    P = X @ np.linalg.svd(X, full_matrices=False)[2][:2].T
    lo, hi = np.percentile(P, 1, axis=0), np.percentile(P, 99, axis=0)
    out = np.full((H, W, 3), (24, 20, 16), np.uint8)
    size, taken = 36, np.zeros((H, W), bool)
    for i in rng.permutation(len(X)):
        x, y = ((P[i] - lo) / (hi - lo) * (W - size, H - size)).astype(int)
        if not (0 <= x <= W - size and 0 <= y <= H - size) or taken[y:y + size, x:x + size].mean() > 0.12:
            continue
        taken[y:y + size, x:x + size] = True
        a = cv2.resize(d.images[i] / 16, (size, size), interpolation=cv2.INTER_CUBIC).clip(0, 1)[..., None]
        c = np.array(plt.cm.tab10(d.target[i])[2::-1]) * 255
        c = c * 0.75 + 64
        out[y:y + size, x:x + size] = (out[y:y + size, x:x + size] * (1 - a) + c * a).astype(np.uint8)
    return out


def entropy_cross_entropy_kl():
    """Left: the photo. Right: entropy of the grey levels around each pixel."""
    from skimage.filters.rank import entropy
    from skimage.morphology import disk
    im = photo(ELEMENTARY + "A Large Body of Water Surrounded By Mountains.jpg", y=0.7)
    e = entropy(gray(im), disk(9))
    e = ((e - e.min()) / (e.max() - e.min()) * 255).astype(np.uint8)
    return split(im, cv2.applyColorMap(e, cv2.COLORMAP_INFERNO))


def perceptron():
    """A perceptron trained on pixel positions to tell land from sea; the line is its decision boundary."""
    im = photo(POP + "spacex-81773.jpg", zoom=1.0)
    small = cv2.resize(im, (128, 80), interpolation=cv2.INTER_AREA).astype(int)
    y, x = np.mgrid[:80, :128]
    X = np.stack([np.ones(x.size), x.ravel() / 64 - 1, y.ravel() / 40 - 1], 1)
    t = np.where(small[:, :, 2].ravel() > small[:, :, 0].ravel() + 4, 1, -1)
    w, best, score = np.zeros(3), None, 0
    for _ in range(30):  # pocket algorithm: keep the best weights seen
        for i in rng.permutation(len(X))[:3000]:
            if t[i] * (X[i] @ w) <= 0:
                w = w + 0.02 * t[i] * X[i]
        acc = (np.sign(X @ w) == t).mean()
        if acc > score:
            best, score = w.copy(), acc
    print(f"perceptron accuracy {score:.3f}")
    py = lambda px: int(((-best[0] - best[1] * (px / (W / 2) - 1)) / best[2] + 1) * H / 2)
    return cv2.line(im, (0, py(0)), (W, py(W)), (255, 255, 255), 5, cv2.LINE_AA)


def terrain():
    """Real elevation data (Jacksboro fault, SRTM) as shaded relief, with its slope."""
    import matplotlib.cbook as cbook
    from matplotlib.colors import LightSource
    z = cbook.get_sample_data("jacksboro_fault_dem.npz")["elevation"].astype(np.float32)[60:60 + 240, 10:10 + 384]
    z = cv2.GaussianBlur(cv2.resize(z, (W, H), interpolation=cv2.INTER_CUBIC), (0, 0), 3)
    rgb = LightSource(315, 42).shade(z, cmap=plt.cm.cividis, vert_exag=0.1, blend_mode="soft", vmin=z.min() - 160, vmax=z.max() + 60)
    return z, (rgb[:, :, 2::-1] * 255).astype(np.uint8)


def optimizers():
    z, im = terrain()
    s = cv2.GaussianBlur(z, (0, 0), 34)
    gy, gx = np.gradient(s)
    at = lambda p: np.array([gx[int(p[1]), int(p[0])], gy[int(p[1]), int(p[0])]])
    start = np.array([600.0, 395.0])
    keep = lambda p: np.clip(p, 6, (W - 7, H - 7))
    for color, kind in (((60, 200, 255), "momentum"), ((255, 240, 120), "sgd"), ((40, 100, 255), "adam")):
        p, m, v, path = start.copy(), np.zeros(2), np.zeros(2), [start.copy()]
        for i in range(1, 400):
            g = at(p)
            if kind == "sgd":
                step = 3 * g
            elif kind == "momentum":
                m = 0.97 * m + g
                step = 0.45 * m
            else:
                m, v = 0.9 * m + 0.1 * g, 0.99 * v + 0.01 * g * g
                step = 3 * (m / (1 - 0.9**i)) / (np.sqrt(v / (1 - 0.99**i)) + 1e-6)
            p = keep(p - step)
            path.append(p.copy())
        pts = (np.array(path) * 16).astype(np.int32)
        cv2.polylines(im, [pts], False, (30, 25, 20), 13, cv2.LINE_AA, 4)
        cv2.polylines(im, [pts], False, color, 7, cv2.LINE_AA, 4)
    cv2.circle(im, tuple(start.astype(int)), 15, (30, 25, 20), -1, cv2.LINE_AA)
    cv2.circle(im, tuple(start.astype(int)), 11, (255, 255, 255), -1, cv2.LINE_AA)
    return im


def normalization():
    """Left: the photo squeezed into a narrow range. Right: (x - mean) / std, back on a normal scale."""
    im = photo(ELEMENTARY + "Nattu Adnan.jpg", y=0.4).astype(float)
    flat = im * 0.28 + 150
    z = (flat - flat.mean((0, 1))) / flat.std((0, 1))
    return split(flat.astype(np.uint8), (z * 58 + im.mean((0, 1))).clip(0, 255).astype(np.uint8))


def regularization():
    """Dropout on the input: random 40 x 40 blocks set to zero."""
    im = photo(ELEMENTARY + "Tj Holowaychuk.jpg", x=0.3)
    drop = rng.random((H // 40, W // 40)) < 0.3
    return im * ~np.kron(drop, np.ones((40, 40), bool))[..., None]


# ---------- CNN lessons ----------
def conv_variants():
    """One 3 x 3 edge filter with dilation 1, 4, 8 and 16."""
    im = photo(POP + "tony-webster-97532.jpg", y=0.6)
    g = cv2.GaussianBlur(gray(im), (0, 0), 1.6).astype(np.float32)
    out = []
    for d in (1, 4, 8, 16):
        k = np.zeros((2 * d + 1, 2 * d + 1), np.float32)
        k[::d, ::d] = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]
        a = np.maximum(cv2.filter2D(g, -1, k), 0)  # ReLU
        out.append(cv2.applyColorMap(np.clip(a / np.percentile(a, 99) * 255, 0, 255).astype(np.uint8), cv2.COLORMAP_INFERNO))
    return strips(out)


def boxes(im, items):
    """Draw (x1, y1, x2, y2, colour) boxes with a dark outline."""
    im = im.copy()
    for w, dark in ((14, True), (7, False)):
        for x1, y1, x2, y2, c in items:
            cv2.rectangle(im, (int(x1), int(y1)), (int(x2), int(y2)), (30, 25, 20) if dark else c, w, cv2.LINE_AA)
    return im


def image_datasets():
    """Two bounding boxes, in pixels of the original 600 x 400 photo."""
    k, dy = W / 600, (400 * W / 600 - H) / 2
    im = cv2.resize(data.coffee()[:, :, ::-1], (W, int(400 * k)), interpolation=cv2.INTER_CUBIC)[int(dy):int(dy) + H]
    at = lambda x, y, w, h, c: (x * k, y * k - dy, (x + w) * k, (y + h) * k - dy, c)
    return boxes(im, [at(172, 16, 238, 292, (255, 170, 70)), at(326, 66, 98, 258, (60, 210, 255))])


def benchmarks():
    """The five 224 x 224 crops of a 10-crop test, on an image whose short side is 256."""
    im = photo(ELEMENTARY + "Snow-Capped Mountain.jpg", x=0.45, y=0.5)
    s = H * 224 // 256
    corners = ((0, 0, (255, 170, 70)), (W - s, 0, (80, 150, 255)), (0, H - s, (110, 200, 110)), (W - s, H - s, (150, 90, 230)),
               ((W - s) // 2, (H - s) // 2, (60, 210, 255)))
    return boxes(im, [(x + 6, y + 6, x + s - 6, y + s - 6, c) for x, y, c in corners])


def lenet_alexnet():
    """Handwritten digits, and the same digits after one 3 x 3 edge filter and ReLU, pixel by pixel."""
    from sklearn.datasets import load_digits
    b = 16  # one pixel of a digit; every 8 x 8 digit gets a border of one pixel
    rows, cols = H // (b * 10), W // (b * 10)
    tiles = [np.pad(d.astype(np.float32), 1) for d in load_digits().images[: rows * cols]]
    k = np.float32([[1, 2, 1], [0, 0, 0], [-1, -2, -1]])
    maps = [np.maximum(cv2.filter2D(t, -1, k), 0) for t in tiles]
    grid = lambda ts: np.kron(np.vstack([np.hstack(ts[r * cols:(r + 1) * cols]) for r in range(rows)]), np.ones((b, b)))
    to8 = lambda a: np.clip(a / np.percentile(a, 99.5) * 255, 0, 255).astype(np.uint8)
    return split(to8(grid(tiles)), cv2.applyColorMap(to8(grid(maps)), cv2.COLORMAP_INFERNO))


def vgg_inception():
    """The photo, then its responses to a small, a medium and a large filter."""
    im = photo(POP + "jasper-van-der-meij-97274-edit.jpg", y=0.35)
    g = gray(im).astype(np.float32)
    out = [im]
    for s in (1.5, 5, 16):
        a = np.abs(cv2.GaussianBlur(g, (0, 0), s) - cv2.GaussianBlur(g, (0, 0), s * 1.6))
        out.append(cv2.applyColorMap(np.clip(a / np.percentile(a, 98.5) * 255, 0, 255).astype(np.uint8), cv2.COLORMAP_INFERNO))
    return strips(out)


def resnet():
    """x is a blurred photo, F(x) is what it lacks, x + F(x) is the photo."""
    im = photo(ELEMENTARY + "Photo of Valley.jpg").astype(np.float32)
    x = cv2.GaussianBlur(im, (0, 0), 14)
    f = np.clip(128 + (im - x) * 1.3, 0, 255)
    return strips([x.astype(np.uint8), f.astype(np.uint8), im.astype(np.uint8)])


def resnext_densenet_senet():
    """The red, green and blue channel on their own, then the three together."""
    im = photo(ELEMENTARY + "Nattu Adnan.jpg", y=0.4)
    return strips([im * np.uint8([c == k for c in range(3)]) for k in (2, 1, 0)] + [im])


def mobilenet_efficientnet():
    """Frames that grow by 1.15 each time, the image-size step of EfficientNet."""
    im = photo(ELEMENTARY + "Tj Holowaychuk.jpg", x=0.3)
    h = np.array([H * 0.86 / 1.15 ** k for k in range(5)])
    out = im.astype(np.float32) * 0.45
    for k, s in enumerate(h):
        y1, x1 = int((H - s) / 2), int((W - s) / 2)
        out[y1:y1 + int(s), x1:x1 + int(s)] = im[y1:y1 + int(s), x1:x1 + int(s)] * (0.6 + 0.1 * k)
    return boxes(out.astype(np.uint8), [((W - s) / 2, (H - s) / 2, (W + s) / 2, (H + s) / 2, (60, 210, 255)) for s in h])


def classification_metrics():
    """Coin pixels found by one global threshold, checked pixel by pixel against a watershed mask."""
    from scipy.ndimage import binary_fill_holes
    from skimage import filters, segmentation
    im = data.coins()
    markers = np.where(im < 30, 1, np.where(im > 150, 2, 0))
    truth = binary_fill_holes(segmentation.watershed(filters.sobel(im), markers) == 2)
    pred = im > 110
    out = cv2.cvtColor(im, cv2.COLOR_GRAY2BGR).astype(np.float32)
    for mask, colour in ((truth & pred, (80, 190, 60)), (~truth & pred, (60, 70, 235)), (truth & ~pred, (235, 150, 40))):
        out[mask] = out[mask] * 0.35 + np.array(colour, np.float32) * 0.65
    k = W / im.shape[1]
    big = cv2.resize(out.astype(np.uint8), (W, int(im.shape[0] * k)), interpolation=cv2.INTER_CUBIC)
    top = (big.shape[0] - H) // 2
    return big[top:top + H]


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
