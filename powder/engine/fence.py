"""Snow at the fence of Myler, 2400 m camera. Every post is a snow stake: fresh snow hides its foot, so the visible post gets shorter.
Each post is found again in every picture (wind tilts them), its visible length is compared with the length on 30 Dec 2026."""
import cv2, numpy as np
W, H, POST_CM = 1565, 600, 160          # a post stood about 1.6 m over the snow on 30 Dec 2026 (estimate)
# the 2 posts on the far left stand in the dark, their foot cannot be read
BASE = [(612,108,590,268),(753,100,742,263),(910,122,904,268),(1027,122,1028,267),(1127,138,1127,270),(1224,155,1221,271),(1329,166,1331,277),(1397,178,1399,282),(1511,177,1511,283)]

def norm(im):
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY) if im.ndim == 3 else im
    return cv2.resize(g, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32)

def ridge(g):
    """How much darker (or, by day, just different) a thin upright line is than both of its sides."""
    k = lambda x: cv2.blur(np.roll(g, x, 1), (3, 5))
    core, l, r = cv2.blur(g, (3, 5)), k(9), k(-9)
    return np.clip((np.minimum(l, r) - core) / (np.minimum(l, r) + 14), -0.2, 0.8)

def longest(on, mid):
    i = mid
    while i < len(on) - 1 and on[i:i + 5].any(): i += 1
    j = mid
    while j > 0 and on[max(0, j - 4):j + 1].any(): j -= 1
    return j, i

def post(R, p):
    x0, y0, x1, y1 = p; n = y1 - y0; ys = np.arange(y0 - 22, min(H - 1, y1 + 24)); f = (ys - y0) / n; best = (-1, None)
    core = (f > 0.18) & (f < 0.72)
    for a in range(-32, 33, 2):
        for b in range(-32, 33, 2):
            if abs(a - b) > 40: continue
            xs = np.clip(np.rint(x0 + a + (x1 + b - x0 - a) * f).astype(int), 0, W - 1); v = R[ys[core], xs[core]]; s = float(np.minimum(v, 0.35).mean())
            if s > best[0]: best = (s, (a, b))
    s, (a, b) = best; xs = np.clip(np.rint(x0 + a + (x1 + b - x0 - a) * f).astype(int), 1, W - 2)
    prof = np.convolve(np.max([R[ys, xs - 1], R[ys, xs], R[ys, xs + 1]], 0), np.ones(5) / 5, 'same')
    if s < 0.09: return None
    j, i = longest(prof > max(0.07, 0.4 * np.median(prof[core])), int(np.argmin(abs(f - 0.45))))
    return dict(score=round(s, 2), top=[int(xs[j]), int(ys[j])], foot=[int(xs[i]), int(ys[i])], len=int(ys[i] - ys[j]))

def read(im):
    R = ridge(norm(im)); return [post(R, p) for p in BASE]

def measure(im, base):
    """base: the lengths of the posts on day 0. Returns cm over day 0, the range between posts, and the posts for drawing."""
    now = read(im); cm = [round((b['len'] - n['len']) / b['len'] * POST_CM, 1) if b and n else None for b, n in zip(base, now)]
    ok = [c for c in cm if c is not None and -25 < c < 120]
    out = dict(posts=len(ok), of=len(BASE), points=now, each=cm)
    if len(ok) < 4: return dict(out, cm=None, why='posts_hidden')
    q = np.percentile(ok, [25, 50, 75]); out.update(lo=round(float(q[0])), hi=round(float(q[2])))
    return dict(out, cm=round(float(q[1])), drift=bool(q[2] - q[0] > 14))
