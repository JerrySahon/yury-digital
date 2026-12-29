#!/usr/bin/env python3
"""Link-preview cards, 1200x630, for every public page of yury.digital.

One device on every card: the hero is whole and fully lit, everything around it is calmer.
Hero pixels are only scaled, never repainted. Run from the repository root: python3 _og/cards.py
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance

W, H = 1200, 630
OUT = "og"
os.makedirs(OUT, exist_ok=True)
L = Image.LANCZOS


def rgb(p):
    return Image.open(p).convert("RGB")


def calm(im, light=.42, color=.6, blur=0):
    if blur:
        im = im.filter(ImageFilter.GaussianBlur(blur))
    return ImageEnhance.Brightness(ImageEnhance.Color(im).enhance(color)).enhance(light)


def cover(im, w=W, h=H):
    s = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * s) + 1, round(im.height * s) + 1), L)
    x, y = (im.width - w) // 2, (im.height - h) // 2
    return im.crop((x, y, x + w, y + h))


def save(im, name, q=88):
    im.convert("RGB").save(f"{OUT}/{name}.jpg", quality=q, optimize=True, progressive=True, subsampling=0)


def extend(im, box, feather=0, mode="edge", blur=26):
    """Put im into box=(x,y,w) on the canvas; the space beyond its edges is its own blurred edge."""
    x, y, w = box
    h = round(im.height * w / im.width)
    im = im.resize((w, h), L)
    a = np.asarray(im)
    pad = [(max(0, y), max(0, H - y - h)), (max(0, x), max(0, W - x - w)), (0, 0)]
    big = Image.fromarray(np.pad(a, pad, mode=mode))
    ox, oy = max(0, -x), max(0, -y)
    big = big.crop((ox, oy, ox + W, oy + H))
    soft = big.filter(ImageFilter.GaussianBlur(blur))
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).rectangle((x + feather if x > 0 else -99, y + feather if y > 0 else -99,
                                 x + w - feather if x + w < W else W + 99,
                                 y + h - feather if y + h < H else H + 99), fill=255)
    if feather:
        m = m.filter(ImageFilter.GaussianBlur(feather / 2))
    return Image.composite(big, soft, m)


def light(im, mask, dim=.42, color=.55, halo=70, halo_strength=.38):
    """Hero at full light, a soft pool of light around it, the rest calmer."""
    pool = np.asarray(mask.filter(ImageFilter.GaussianBlur(halo)), float) / 255 * halo_strength
    core = np.asarray(mask.filter(ImageFilter.GaussianBlur(1.2)), float) / 255
    k = np.maximum(core, pool)[..., None]
    a, b = np.asarray(im, float), np.asarray(calm(im, dim, color), float)
    return Image.fromarray((a * k + b * (1 - k)).clip(0, 255).astype("uint8"))


def place_mask(m, box):
    x, y, w = box
    m = m.resize((w, round(m.height * w / m.width)), L)
    c = Image.new("L", (W, H), 0)
    c.paste(m, (x, y))
    return c


def poly(points, box, src_w, ss=3):
    x, y, w = box
    k = w / src_w
    c = Image.new("L", (W * ss, H * ss), 0)
    ImageDraw.Draw(c).polygon([((x + px * k) * ss, (y + py * k) * ss) for px, py in points], fill=255)
    return c.resize((W, H), L)


def rounded(size, r, ss=3):
    m = Image.new("L", (size[0] * ss, size[1] * ss), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, size[0] * ss - 1, size[1] * ss - 1), r * ss, fill=255)
    return m.resize(size, L)


def shadow(canvas, box, r, blur, alpha, dy):
    s = Image.new("L", (W, H), 0)
    x, y, w, h = box
    ImageDraw.Draw(s).rounded_rectangle((x, y + dy, x + w, y + h + dy), r, fill=int(255 * alpha))
    return Image.composite(Image.new("RGB", (W, H), (0, 0, 0)), canvas, s.filter(ImageFilter.GaussianBlur(blur)))


def screen(name, path, part, part_w, at=(W // 2, H // 2), width=1040, dim=.6, blur=1.2, lift=None, pad=(0, 0)):
    """A real screen shown whole and calmer, its key part lifted forward and lit.
    part = (x0, y0, x1, y1) in source pixels. lift is the area the part leaves empty behind it."""
    src = rgb(path)
    frag = src.crop(part)
    if lift:
        src.paste(src.getpixel(lift[:2]), lift)
    bg = calm(cover(src), .2, .7, 60)
    h = round(src.height * width / src.width)
    x, y = (W - width) // 2, (H - h) // 2
    bg = shadow(bg, (x, y, width, h), 18, 30, .6, 14)
    bg.paste(calm(src.resize((width, h), L), dim, .7, blur), (x, y), rounded((width, h), 18))
    if any(pad):
        f = Image.new("RGB", (frag.width + 2 * pad[0], frag.height + 2 * pad[1]), frag.getpixel((1, 1)))
        f.paste(frag, pad)
        frag = f
    fh = round(frag.height * part_w / frag.width)
    fx, fy = at[0] - part_w // 2, at[1] - fh // 2
    glow = Image.new("L", (W, H), 0)
    ImageDraw.Draw(glow).rounded_rectangle((fx, fy, fx + part_w, fy + fh), 20, fill=95)
    tone = Image.new("RGB", (W, H), tuple(int(v) for v in np.asarray(frag).reshape(-1, 3).max(0)))
    bg = Image.composite(tone, bg, glow.filter(ImageFilter.GaussianBlur(48)))
    bg = shadow(bg, (fx, fy, part_w, fh), 20, 22, .55, 12)
    bg.paste(frag.resize((part_w, fh), L), (fx, fy), rounded((part_w, fh), 20))
    save(bg, name)


def studio(name, path, size, tone, at=(W // 2, H // 2), alpha=True):
    """A single object, whole, in a pool of light."""
    yy, xx = np.mgrid[0:H, 0:W]
    d = np.sqrt(((xx - at[0]) / 640) ** 2 + ((yy - at[1]) / 430) ** 2)
    k = np.clip(1 - (d - .55) * .42, .55, 1)[..., None]
    im = Image.open(path)
    if alpha:
        im = im.convert("RGBA")
        im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 90 else 0).getbbox())
        s = min(size[0] / im.width, size[1] / im.height)
        im = im.resize((round(im.width * s), round(im.height * s)), L)
        c = Image.new("RGB", (W, H), tone)
        ox, oy = at[0] - im.width // 2, at[1] - im.height // 2
        # the source files carry a clipped shadow: keep the object, cast a clean one
        m = im.getchannel("A").point(lambda v: max(0, min(255, (v - 170) * 4)))
        sh = Image.new("L", (W, H), 0)
        sh.paste(m, (ox + 6, oy + 20))
        c = Image.composite(Image.new("RGB", (W, H), (96, 88, 80)), c, sh.filter(ImageFilter.GaussianBlur(20)).point(lambda v: int(v * .5)))
        c.paste(im.convert("RGB"), (ox, oy), m)
    else:
        im = im.convert("RGB")
        c = extend(im, (at[0] - size[0] // 2, at[1] - size[0] // 2, size[0]), 30)
    save(Image.fromarray((np.asarray(c, float) * k).clip(0, 255).astype("uint8")), name)


def yury():
    # the whole head, both hands and the wheel; the square crop keeps the man complete
    src = rgb("_og/src/yury-helm.webp")
    w = 1110
    box = (-62, -262, w)
    im = extend(src, box, 40, "symmetric", 7)
    save(light(im, place_mask(Image.open("_og/masks/yury-helm.png").convert("L"), box), .78, .95, 80, .5), "yury")


def tv():
    # no player names; the whole TV in the wide crop, its headline inside the square one
    src = rgb("padel-club-os/assets/club-tv.webp")
    box = (-2, -304, 1250)
    im = extend(src, box)
    m = poly([(196, 304), (922, 295), (885, 696), (232, 673)], box, src.width)
    save(light(im, m, .5, .7, 60, .3), "club-tv")


def courts():
    src = rgb("padel_club_OS/assets/rooftop.webp")
    k = 1.24
    box = (round(600 - 884 * k), round(315 - 452 * k), round(src.width * k))
    im = extend(src, box)
    m = poly([(618, 390), (678, 390), (678, 318), (1108, 318), (1108, 584), (678, 584), (618, 570)], box, src.width)
    save(light(im, m, .4, .5, 60, .35), "padel-courts")


def emozu():
    src = rgb("CV-threads/assets/emozu-wearable.jpg")
    k = .8
    box = (round(600 - 850 * k), round(315 - 690 * k), round(src.width * k))
    im = extend(src, box)
    save(light(im, place_mask(Image.open("_og/masks/emozu-wearable.png").convert("L"), box), .74, 1, 90, .6), "emozu")


def yourussia():
    src = rgb("img/yourussia/collection.jpg")
    m = Image.new("L", src.size, 0)
    d = ImageDraw.Draw(m)
    for box in ((60, 29, 385, 264), (149, 324, 440, 648), (414, 29, 827, 294), (503, 294, 827, 648)):
        d.rectangle(box, fill=255)
    area = (30, 5, 857, 672)
    lit = Image.composite(src, calm(src, .5, .8), m).crop(area)
    w = 690
    h = round(lit.height * w / lit.width)
    x, y = (W - w) // 2, (H - h) // 2
    im = shadow(calm(cover(src), .2, .6, 50), (x, y, w, h), 16, 28, .5, 12)
    im.paste(lit.resize((w, h), L), (x, y), rounded((w, h), 16))
    save(im, "yourussia")


ICONS = "b4 cropper english frontier gresco kettle nevod radar simple ua wnm".split()

if __name__ == "__main__":
    yury(); tv(); courts(); emozu(); yourussia()
    screen("padel-club-os", "img/padel-os.webp", (66, 136, 726, 298), 610, at=(600, 300), width=1000, lift=(60, 134, 740, 300), pad=(34, 34))
    screen("pearch", "img/pearch-site.jpg", (206, 262, 804, 402), 610, at=(600, 285), lift=(200, 260, 830, 620), pad=(40, 40))
    screen("synthius", "img/synthius-site.jpg", (210, 132, 1230, 244), 610, at=(600, 232), width=900, blur=2.5, lift=(160, 130, 1290, 470), pad=(70, 80))
    screen("groundtruth", "img/groundtruth.webp", (49, 518, 688, 799), 600, at=(600, 430), width=1000, lift=(40, 516, 690, 800))
    screen("wardrobe", "CV-threads/assets/wardrobe-catalog.jpg", (326, 506, 1156, 748), 610, at=(595, 480), width=1060, dim=.6)
    for i in ICONS:
        studio(f"icon-{i}", f"img/ico/{i}.webp", (600, 600), None, alpha=False)
    for i in "full tile pipe walls small".split():
        studio(f"varpetner-{i}", f"varpetner/i/{i}-t.webp", (590, 480), (244, 241, 236))
