#!/usr/bin/env python3
"""Writes the link-preview tags into every public page and checks them.

python3 _og/tags.py          write, then check
python3 _og/tags.py --check  check only
New picture for a page: save it under a NEW file name (apps cache the old address) and change it here.
"""
import glob, html, os, re, sys
from PIL import Image

SITE = "https://yury.digital/"
ALT = {
    "yury": "Yury at the helm of a sailboat at sunset",
    "club-tv": "The Padel Battle club TV in the hall: the biggest padel club in Armenia",
    "padel-courts": "Rooftop padel courts of Padel Battle in Yerevan from above, one court is pink",
    "emozu": "Emozu soft band with a ladybug, concept render",
    "padel-club-os": "Padel Club OS homepage: every empty court hour is cash",
    "pearch": "Pearch.ai homepage: the most accurate candidate search API",
    "synthius": "Synthius homepage: memory and personality layer for AI",
    "groundtruth": "GroundTruth homepage with a satellite image of a burned forest area",
    "wardrobe": "Three shirts from the digital wardrobe catalogue",
    "yourussia": "White and black YouRussia T-shirts with a vertical logo",
    "varpetner-full": "Blue sofa", "varpetner-tile": "Stack of tiles with a trowel",
    "varpetner-pipe": "Kitchen tap", "varpetner-walls": "Paint bucket and roller",
    "varpetner-small": "Hammer and screws",
}
ICON_ALT = {
    "b4": "Two speech bubbles", "cropper": "Padel ball and scissors", "english": "Open book on a speech bubble",
    "frontier": "Folded map with a flag", "gresco": "Ventilation duct with a fan", "kettle": "Kettlebell",
    "nevod": "Hand net with a catch", "radar": "Radar dial", "simple": "Knitted cube on a stand",
    "ua": "Storefront with an awning", "wnm": "Film clapperboard",
}
ALT.update({f"icon-{k}": v for k, v in ICON_ALT.items()})

PAGES = {p: "yury" for p in "index.html preview/index.html dubai/index.html uk/index.html australia/index.html "
         "kazakhstan/index.html CV/index.html p/audience-simulations.html p/call-to-content.html p/construction.html "
         "p/finbro.html p/personal-calendar.html p/review-tools.html p/stream-highlights.html".split()}
PAGES.update({
    "CV-threads/index.html": "club-tv", "cv-threads.html": "club-tv", "CV-threads/cases/padel.html": "club-tv",
    "p/padel.html": "padel-courts",
    "padel_club_OS/index.html": "padel-club-os", "padel-club-os/index.html": "padel-club-os",
    "p/pearch.html": "pearch", "CV-threads/cases/pearch.html": "pearch",
    "p/synthius.html": "synthius", "CV-threads/cases/synthius.html": "synthius",
    "p/sat.html": "groundtruth", "CV-threads/cases/groundtruth.html": "groundtruth",
    "p/emozu.html": "emozu", "CV-threads/cases/emozu.html": "emozu",
    "p/yourussia.html": "yourussia", "CV-threads/cases/yourussia.html": "yourussia",
    "p/digital-wardrobe.html": "wardrobe", "CV-threads/cases/digital-wardrobe.html": "wardrobe",
    "varpetner/index.html": "varpetner-full", "varpetner/ru/index.html": "varpetner-full",
    "varpetner/moy/index.html": "varpetner-full",
    "varpetner/kviz/index.html": "varpetner-walls",
    "varpetner/ru/katalog/index.html": "varpetner-small",
    "varpetner/ru/skolko-stoit-remont/index.html": "varpetner-walls",
    "varpetner/ru/novostroyka/index.html": "varpetner-walls",
    "varpetner/ru/smeta/index.html": "varpetner-tile", "varpetner/ru/predoplata/index.html": "varpetner-small",
    "varpetner/ru/plitka/index.html": "varpetner-tile", "varpetner/ru/vybrat-mastera/index.html": "varpetner-small",
    "varpetner/ru/master-propal/index.html": "varpetner-pipe",
    "varpetner/ru/remont-pod-sdachu/index.html": "varpetner-full",
    "varpetner/hy/verarodman-gin/index.html": "varpetner-walls",
    "varpetner/hy/vochkstrel-varpet/index.html": "varpetner-small",
    "varpetner/hy/nakhahashiv/index.html": "varpetner-tile",
})
PAGES.update({f"p/{k}.html": f"icon-{k}" for k in ICON_ALT})

OURS = r'og:image(?::[a-z_]+)?|twitter:card|twitter:image(?::[a-z]+)?'
META = re.compile(r'[ \t]*<meta\s+(?:property|name)="(?:%s)"\s+content="[^"]*"\s*/?>[ \t]*\n?' % OURS, re.I)


def write(page, card):
    s = open(page, encoding="utf-8", newline="").read()
    hit = META.search(s)
    s2 = META.sub("", s)
    indent = "  " if re.search(r'\n  <meta', s) else ""
    img, alt = f"{SITE}og/{card}.jpg", html.escape(ALT[card])
    tags = [("property", "og:image", img), ("property", "og:image:type", "image/jpeg"),
            ("property", "og:image:width", "1200"), ("property", "og:image:height", "630"),
            ("property", "og:image:alt", alt), ("name", "twitter:card", "summary_large_image"),
            ("name", "twitter:image", img), ("name", "twitter:image:alt", alt)]
    # pages that never had a preview also get their own title, text and address
    head = []
    title = re.search(r"<title>(.*?)</title>", s, re.S)
    desc = re.search(r'<meta\s+name="description"\s+content="([^"]*)"', s)
    if "og:title" not in s and title:
        head.append(("property", "og:title", title[1].strip().replace('"', "&quot;")))
    if "og:description" not in s and desc:
        head.append(("property", "og:description", desc[1]))
    block = "".join(f'{indent}<meta {a}="{n}" content="{v}">\n' for a, n, v in head + tags)
    if hit:
        at = hit.start()
    else:
        t = re.search(r"</title>[ \t]*\n?", s2)
        at = t.end()
    if at and s2[at - 1] != "\n":
        block = "\n" + block
    s2 = s2[:at] + block + s2[at:]
    if s2 != s:
        open(page, "w", encoding="utf-8", newline="").write(s2)


def check():
    bad = []
    locs = re.findall(r"<loc>%s(.*?)</loc>" % re.escape(SITE), open("sitemap.xml").read())
    for u in locs:
        f = u + "index.html" if u == "" or u.endswith("/") else u
        if f not in PAGES:
            bad.append(f"{f}: in the sitemap, no card chosen")
    for page, card in PAGES.items():
        s = open(page, encoding="utf-8").read()
        for t in ("og:title", "og:image", "og:image:width", "og:image:height", "og:image:alt", "twitter:card", "twitter:image"):
            n = len(re.findall(f'="{t}"', s))
            if n != 1:
                bad.append(f"{page}: {t} x{n}")
        if f'property="og:image" content="{SITE}og/{card}.jpg"' not in s or "summary_large_image" not in s:
            bad.append(f"{page}: wrong picture or card type")
        if s.find('"og:image"') > s.find("</head>") > 0:
            bad.append(f"{page}: tags outside head")
    for f in glob.glob("og/*.jpg"):
        if Image.open(f).size != (1200, 630) or os.path.getsize(f) > 300_000:
            bad.append(f"{f}: size")
    for c in set(PAGES.values()):
        if not os.path.exists(f"og/{c}.jpg"):
            bad.append(f"og/{c}.jpg missing")
    print("\n".join(bad) or f"ok: {len(PAGES)} pages, {len(locs)} from the sitemap, {len(set(PAGES.values()))} cards")
    return not bad


if __name__ == "__main__":
    if "--check" not in sys.argv:
        for p, c in PAGES.items():
            write(p, c)
    sys.exit(0 if check() else 1)
