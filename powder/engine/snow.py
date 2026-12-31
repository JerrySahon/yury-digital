"""The forecast for 2400 m, and the 2 checks off the groomed runs."""
from datetime import datetime, timedelta, date
from urllib.parse import urlencode
import cv2, numpy as np

LEVELS = (2, 5, 10, 15, 20)
MODELS = ['ecmwf_ifs', 'dwd_icon_seamless', 'ncep_gfs_seamless', 'ukmo_seamless', 'meteofrance_seamless', 'cmc_gem_seamless']
PLACE = 'latitude=40.51&longitude=44.46&elevation=2400&forecast_days=12&timeformat=unixtime&timezone=GMT'
EPOCH = date(1970, 1, 1)

def fluff(t):
    """The models count 0.7 cm of snow for 1 mm of water. Cold snow is lighter: x1 at 0 C, x2 at -10 C and below."""
    return 1 + min(1, max(0, -(t if t is not None else -2) / 10))

def morning(t): return (t - 1 + 14400 - 32400) // 86400 + 1        # an hour belongs to the 9:00 (Yerevan) that it leads to
def keys(h, f): return [k for k in h if k == f or k.startswith(f + '_')]
def total(row, at):
    v = [row[i] for i in at if row[i] is not None]; return sum(v) if len(v) >= len(at) * .75 else None
def med(v):
    v = [x for x in v if x is not None]; return float(np.median(v)) if v else None

def seen(history, base):
    """What the camera measured, day by day: how much shorter every post got since the last picture of the day before.
    history: the records, oldest first. base: the lengths of the posts on day 0. Returns {date: cm, lo, hi, posts, since, at, moves, tracks}"""
    top_of = {}; ok = [r for r in history if (r.get('fence') or {}).get('points') and r['fence'].get('cm') is not None]; out = {}; size = lambda p: p[1][1] - p[0][1]
    def grown(a, b):
        v = [(size(p) - size(q)) / n['len'] * 160 for p, q, n in zip(a['fence']['points'], b['fence']['points'], base) if p and q and n]; v = [x for x in v if -40 < x < 120]; return v if len(v) >= 6 else None
    for d in sorted({r['at'][:10] for r in ok}):
        day = [r for r in ok if r['at'][:10] == d]; before = [r for r in ok if r['at'][:10] < d]; high = next((r for r in before if before and r['id'] == top_of.get(before[-1]['at'][:10])), None); before = before[:before.index(high) + 1] if high else before      # from the fullest reading of the day before: a weak last picture must not come back as new snow
        if not before or datetime.fromisoformat(day[-1]['at']) - datetime.fromisoformat(before[-1]['at']) > timedelta(hours=40): continue
        # snow that fell does not un-fall: it settles, and at night the posts are harder to read. So the fullest reading of the day counts, not the last one
        read = [(float(np.median(v)), r, v) for r in day if (v := grown(before[-1], r))]
        if not read: continue
        _, top, v = max(read, key=lambda q: q[0]); day = day[:day.index(top) + 1]; top_of[d] = top['id']
        lo, mid, hi = np.percentile(v, [25, 50, 75]); chain = [before[-1]] + day; moves = [dict(at=b['at'], cm=round(float(np.median(g)))) for a, b in zip(chain, chain[1:]) if (g := grown(a, b))]
        up = sum(max(0, m['cm']) for m in moves); moves = [dict(m, cm=round(max(0, m['cm']) * max(0, float(mid)) / up) if up else 0) for m in moves]      # medians do not add up by themselves
        out[d] = dict(cm=max(0, round(float(mid))), lo=max(0, round(float(lo))), hi=max(0, round(float(hi))), posts=len(v), since=before[-1]['at'], at=day[-1]['at'], moves=moves, tracks=any((z or {}).get('grade', 0) >= 2 for r in history if r['at'][:10] == d for z in (r.get('off') or {}).values()))
    return out

def lesson(history):
    """How much more snow the camera sees than the models promise, learned from every snowy day. It starts at 1 and moves with care: one day is one vote, and so is \"the models are right\"."""
    last = {r['at'][:10]: r['check'] for r in history if (r.get('check') or {}).get('by') == 'cam'}; v = [np.log(min(3, max(.4, c['cam']['cm'] / c['model']))) for c in last.values() if c['model'] >= 2 and c['cam']['cm'] >= 2][-12:]
    return round(float(min(2.2, max(.7, np.exp(sum(v) / (len(v) + 1))))), 2), len(v)

def cuts(cam):
    """What the camera has already counted for a day must not come back as the snow of the next one: day number -> the last hour that is taken."""
    return {(date.fromisoformat(d) - EPOCH).days + 1: datetime.fromisoformat(c['at']).timestamp() for d, c in cam.items()}

def settle(plan, now, cam, stations):
    """Put the checks together. The camera decides how much fell, if something else saw the snow too: the models or the old tracks. Else the models do."""
    d = str(now.date()); x = next((x for x in plan['past'] if x['d'] == d), None)
    for p in plan['past']:
        c = cam.get(p['d']); raw = p['raw'] = p['cm']
        if c and (raw >= 1 or c['tracks'] or c['cm'] < 3): p.update(cm=round((c['cm'] + raw) / 2, 1) if c['cm'] < 3 and raw >= 5 else c['cm'], lo=c['lo'], hi=c['hi'], seen=True)
    if not x: return None
    c = cam.get(d); more = x['cm'] - x['raw']
    if more and plan.get('depth') is not None:                  # the ground got as much more as the camera saw over the models; new snow settles
        add = round(more * .7); plan['depth'] = max(0, plan['depth'] + add); plan['level'] = {k: max(0, v + add) if k >= d else v for k, v in plan['level'].items()}
    return dict(by='cam' if x.get('seen') else 'models', cm=x['cm'], model=x['raw'], cam=c, cold=all(s['t'] < 0 for s in stations) if stations else None)

def forecast(now, get, src, k=1, cut={}):
    """k: how much the models fall short at Myler, see lesson()."""
    try: h = get(f'https://api.open-meteo.com/v1/forecast?{PLACE}&past_days=7&hourly=snowfall,temperature_2m,wind_gusts_10m,snow_depth&models=' + ','.join(MODELS))['hourly']; src('models', True, '')
    except Exception as e: src('models', False, type(e).__name__); h = None
    try: e = get(f'https://ensemble-api.open-meteo.com/v1/ensemble?{PLACE}&past_days=1&hourly=snowfall&models=ecmwf_ifs025_ensemble,ncep_gefs_seamless,dwd_icon_seamless_eps')['hourly']; src('ensemble', True, '')
    except Exception as x: src('ensemble', False, type(x).__name__); e = None
    met = metno(get, src)
    if not h: return backup(now, met) if met else None
    by, eby = {}, {}
    for i, t in enumerate(h['time']): by.setdefault(morning(t), []).append(i)
    if e:
        for i, t in enumerate(e['time']): eby.setdefault(morning(t), []).append(i)
    today = (now.date() - EPOCH).days; first = today if now.hour < 13 else today + 1; days, past = [], []; gone = lambda t: now.hour >= 13 and t <= now.timestamp(); K = k; members = keys(e, 'snowfall') if e else []
    def across(field, at, pick): return med([pick([h[k][i] for i in at if h[k][i] is not None]) if any(h[k][i] is not None for i in at) else None for k in keys(h, field)])
    for d in range(today - 6, today + 11):
        at = by.get(d)
        if not at or len(at) < 20: continue
        if d == today: at = at + [i for i in by.get(d + 1, []) if gone(h['time'][i])]
        if d == today + 1: at = [i for i in at if not gone(h['time'][i])]
        if d in cut: at = [i for i in at if h['time'][i] > cut[d]] or at[-1:]
        t = across('temperature_2m', at, lambda v: sum(v) / len(v)); k = fluff(t)
        m = sorted(x * k for x in (total(h[q], at) for q in keys(h, 'snowfall')) if x is not None)
        if d <= today: past.append(dict(n=d, d=str(EPOCH + timedelta(d)), cm=round(med(m) or 0, 1), t=None if t is None else round(t, 1)))
        if d < first or not m: continue
        k *= K; m = [x * K for x in m]
        q = sorted(x * k for x in (total(e[c], [i for i in eby[d] if (d > today + 1 or not gone(e['time'][i])) and e['time'][i] > cut.get(d, 0)]) for c in members) if x is not None) if d in eby else []
        near = d - today <= 4; w = (.6 if near else .35) if len(q) > 9 else 1; share = lambda v, lim: sum(x >= lim for x in v) / len(v)
        p = {str(l): int(round((share(m, l) * w + (share(q, l) * (1 - w) if w < 1 else 0)) * 20) * 5) for l in LEVELS}
        mix = lambda c: float(np.percentile(m, c)) * w + (float(np.percentile(q, c)) * (1 - w) if w < 1 else 0)
        cm = (med(m) or 0) * w + (sum(q) / len(q) * (1 - w) if w < 1 else 0); g = across('wind_gusts_10m', at, max)
        lifts = [i for i in by.get(d + 1, []) if (h['time'][i] - 1 + 14400) % 86400 / 3600 >= 9 and (h['time'][i] - 1 + 14400) % 86400 / 3600 < 17]
        day = med([x * k for x in (total(h[c], lifts) for c in keys(h, 'snowfall')) if x is not None]) if lifts else None
        kind = 'none' if cm < .5 else 'wet' if t > -1 else 'powder' if cm >= 5 else 'snow'
        days.append(dict(n=d, d=str(EPOCH + timedelta(d)), cm=round(cm, 1), lo=round(min(mix(25), cm), 1), hi=round(max(mix(75), cm), 1), p=p, t=round(t, 1), g=round(g or 0), day=round(day or 0, 1), kind=kind, models=[round(x, 1) for x in m]))
    if not days: return backup(now, met) if met else None
    i0 = min(range(len(h['time'])), key=lambda i: abs(h['time'][i] - now.timestamp())); depth = med([h[k][i0] for k in keys(h, 'snow_depth')])
    # the snow on the ground at each 9:00: the models start from different depths, so take the middle of their changes from now
    level = {}
    for d in range(today - 1, today + 7):
        i = next((i for i, t in enumerate(h['time']) if t == d * 86400 + 32400 - 14400), None)
        if i is None or depth is None: continue
        c = med([h[k][i] - h[k][i0] for k in keys(h, 'snow_depth') if h[k][i] is not None and h[k][i0] is not None])
        if c is not None: level[str(EPOCH + timedelta(d))] = max(0, round((depth + c) * 100))
    hours = [dict(t=h['time'][i], cm=round((med([h[k][i] for k in keys(h, 'snowfall')]) or 0) * fluff(med([h[k][i] for k in keys(h, 'temperature_2m')])), 2)) for i in range(i0, min(i0 + 36, len(h['time'])))]
    return dict(days=days, past=past, depth=round(depth * 100) if depth is not None else None, hours=hours, level=level, go=when(days), basis='models', metno=met)

def when(days):
    """The first likely powder. Else the next snowfall, or a clearly bigger one within 3 days after it."""
    snowy = lambda x: x['p']['2'] >= 30 or x['cm'] >= 2
    nxt = next((x for x in days if snowy(x)), None)
    go = next((x for x in days if x['kind'] == 'powder' and x['p']['5'] >= 50 and (not nxt or x['n'] <= nxt['n'] + 5)), None)
    if not go and nxt:
        go = nxt
        for x in days:
            if nxt['n'] < x['n'] <= nxt['n'] + 3 and snowy(x) and x['p']['2'] >= nxt['p']['2'] and x['cm'] >= go['cm'] * 1.8: go = x
    return go and go['d']

def metno(get, src):
    """MET Norway, a second opinion that does not hang on Open-Meteo: mm of water to each 9:00, as snow."""
    try:
        by = {}
        for s in get('https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=40.51&lon=44.46&altitude=2400')['properties']['timeseries']:
            t = datetime.fromisoformat(s['time'].replace('Z', '+00:00')).timestamp(); one, six = s['data'].get('next_1_hours'), s['data'].get('next_6_hours')
            part = one or six
            if not part: continue
            b = by.setdefault(int(morning(int(t) + 1)), [0.0, [], 0]); b[0] += part['details'].get('precipitation_amount', 0); b[1].append(s['data']['instant']['details']['air_temperature']); b[2] += 1 if one else 6
        src('metno', True, ''); return [dict(n=n, d=str(EPOCH + timedelta(n)), cm=round(mm * .7 * fluff(sum(t) / len(t)) if sum(t) / len(t) < 1 else 0, 1), t=round(sum(t) / len(t), 1), hours=hrs) for n, (mm, t, hrs) in sorted(by.items())][:9]
    except Exception as e: src('metno', False, type(e).__name__); return None

def backup(now, met):
    today = (now.date() - EPOCH).days; first = today if now.hour < 13 else today + 1; days = []
    for x in met:
        if x['n'] < first or (x['hours'] < 18 and x['n'] > first): continue
        cm = x['cm']; days.append(dict(n=x['n'], d=x['d'], cm=cm, lo=round(cm * .5, 1), hi=round(cm * 1.5, 1), p={str(l): 70 if cm >= l * 1.3 else 50 if cm >= l else 20 if cm >= l * .6 else 0 for l in LEVELS}, t=x['t'], g=0, day=0, kind='none' if cm < .5 else 'wet' if x['t'] > -1 else 'powder' if cm >= 5 else 'snow', models=[cm]))
    return dict(days=days, past=[], depth=None, hours=[], go=when(days), basis='metno', metno=met) if days else None

def relief(im):
    g = cv2.cvtColor(cv2.resize(im, (900, round(im.shape[0] * 900 / im.shape[1])), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY).astype(np.float32)
    big = cv2.GaussianBlur(g, (0, 0), 8); d = (cv2.GaussianBlur(g, (0, 0), 1.5) - big) / (big + 8); ok = (big > 60) & (big < 235)
    return (float(np.sqrt((d[ok] ** 2).mean())) if ok.mean() > .15 else None), float(np.median(g))

def tracks(now, ref):
    """How clear the old tracks still are, 100 = as in the picture of the same hour before. Fresh snow fills them."""
    (a, la), (b, lb) = relief(now), relief(ref)
    if not a or not b: return dict(pct=None, why='dark')
    if abs(la - lb) > 45: return dict(pct=None, why='light')
    p = round(100 * a / b); return dict(pct=p, grade=0 if p >= 93 else 1 if p >= 82 else 2 if p >= 60 else 3)

def cover(im):
    """Share of the wild slope over the base that is white. Daylight only."""
    b = cv2.resize(im, (900, round(im.shape[0] * 900 / im.shape[1])), interpolation=cv2.INTER_AREA).astype(np.float32)[..., 0]; b = b[int(len(b) * .12):int(len(b) * .72)]
    if np.median(b) < 60: return dict(pct=None, why='dark')
    if b.std() < 14: return dict(pct=None, why='fog')
    t, _ = cv2.threshold(b.astype(np.uint8), 0, 255, cv2.THRESH_OTSU); return dict(pct=round(float((b > max(127, t)).mean()) * 100))
