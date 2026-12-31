"""Powder watch for Myler, Armenia. Runs twice a day: the evening before (to decide) and before dawn (to go or stay).
Pictures of the resort's webcams -> snow at the fence, old tracks off the runs. 6 weather models + 3 ensembles -> what falls by 9:00.
Every source may fail: the run notes it and goes on with the rest.   python3 run.py [--force] [--offline DIR]"""
import json, os, re, subprocess, sys, time, urllib.request, urllib.parse, shutil
from datetime import datetime, timedelta, timezone
from pathlib import Path
import cv2, numpy as np
import fence, snow

HERE = Path(__file__).parent; ROOT = HERE.parent; DATA = ROOT / 'data'; SHOTS = DATA / 'shots'; YVN = timezone(timedelta(hours=4))
UA = 'myler-powder/1.0 (+https://yury.digital/powder/)'
CAMS = {'2850': ('c2850', 'Upper station Angline 2'), '2400': ('c2400', "Upper station Nare"), '2100': ('c2100', 'Middle station'), 'velvet': ('velvet', 'Velvet'), '2000': ('c2000', "Bottom station Nare")}
ZONES = {'fence2400': ('c2400', .00125, .6589, .4975, .3389), 'velvet_off': ('velvet', .18125, .5289, .715, .4611), 'field2100': ('c2100', .0006, .6067, .43, .3833), 'wild2000': ('c2000', .2403, .0066, .7515, .4474)}

def get(url, tries=2):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=40) as r: return json.loads(r.read())
        except Exception as e:
            if i == tries - 1: raise
            time.sleep(4)

def grab(url, out):
    """3 pictures from the stream, 1 s apart. Their median has less noise and fewer flakes in front of the lens."""
    d = Path('/tmp/cam'); shutil.rmtree(d, ignore_errors=True); d.mkdir(parents=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-user_agent', UA, '-i', url, '-vf', 'fps=1', '-frames:v', '3', '-q:v', '2', str(d / '%d.jpg')], timeout=90, check=True, capture_output=True)
    ims = [cv2.imread(str(p)) for p in sorted(d.glob('*.jpg'))]; ims = [i for i in ims if i is not None]
    if not ims: raise RuntimeError('no picture')
    return np.median(np.stack(ims), 0).astype(np.uint8) if len(ims) == 3 else ims[-1]

def look(im):
    """What the camera can see: 'ok', 'fog' (no edges) or 'dark'."""
    g = cv2.GaussianBlur(cv2.cvtColor(cv2.resize(im, (960, 540), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY), (0, 0), 1.2)
    e = np.hypot(cv2.Sobel(g, cv2.CV_32F, 1, 0), cv2.Sobel(g, cv2.CV_32F, 0, 1)); edges = float((e > 40).mean() * 100); light = float(np.median(g))
    return ('dark' if light < 14 else 'fog' if edges < 0.9 else 'ok'), round(edges, 1), round(light)

def crop(im, z):
    _, x, y, w, h = z; H, W = im.shape[:2]; return im[int(y * H):int((y + h) * H), int(x * W):int((x + w) * W)]

def save(im, name, width, q=72):
    h = round(im.shape[0] * width / im.shape[1]); cv2.imwrite(str(name), cv2.resize(im, (width, h), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, q, cv2.IMWRITE_JPEG_PROGRESSIVE, 1])

def cameras(id_, slot, history, src):
    cams, shots = {}, SHOTS / id_; shots.mkdir(parents=True, exist_ok=True)
    listed = {}
    try:
        for c in get('https://www.myler.am/cms/api/webcam?populate=*')['data']['cam']:
            for key, (name, start) in CAMS.items():
                if c.get('type') == 'camera' and start.lower() in (c.get('name') or '').lower() and re.match(r'https://livecam\.myler\.am/[\w./-]+$', c.get('url') or ''): listed[name] = (c['url'], c.get('enabled'))
    except Exception as e: src('cams', False, 'list: ' + type(e).__name__)
    ims = {}
    for key, (name, _) in CAMS.items():
        try:
            if name not in listed or not listed[name][1]: raise RuntimeError('off')
            im = ims[name] = grab(listed[name][0], name); state, edges, light = look(im)
            save(im, shots / f'{name}.jpg', 960); cams[name] = dict(state=state, edges=edges, light=light)
        except Exception as e: cams[name] = dict(state='off'); print('camera', name, type(e).__name__, e)
    seen = [n for n, c in cams.items() if c['state'] != 'off']
    src('cams', len(seen) > 0, f'{len(seen)}/{len(CAMS)}')
    m = dict(fence=None, off={})
    if 'c2400' in ims:
        z = crop(ims['c2400'], ZONES['fence2400']); f = fence.measure(z, fence.read(cv2.imread(str(HERE / 'fence-base.jpg'))))
        save(z, shots / 'fence2400.jpg', 1100, 70); m['fence'] = f
    for zone in ('velvet_off', 'field2100', 'wild2000'):
        cam = ZONES[zone][0]
        if cam not in ims: continue
        z = crop(ims[cam], ZONES[zone]); save(z, shots / f'{zone}.jpg', 900, 70)
        if zone == 'wild2000': m['off'][zone] = snow.cover(z); continue
        # the old tracks against the last picture in the same light: the evening before, else the same hour of a day before
        for r in reversed([r for r in history if r['slot'] != 'night'][-4:]):
            p = SHOTS / r['id'] / f'{zone}.jpg'
            if not p.exists(): continue
            t = snow.tracks(cv2.imread(str(shots / f'{zone}.jpg')), cv2.imread(str(p)))
            if t.get('pct') is not None: m['off'][zone] = dict(t, ref=r['id']); break
        m['off'].setdefault(zone, dict(pct=None, why='no_pair'))
    return cams, m

def resort(src):
    out = dict(stations=[], lifts=[], runs=None)
    try:
        for s in get('https://www.myler.am/cms/api/weather/current')['stations']:
            alt = {'2761': 2850, '2818': 2400, '2965': 2100}.get(str(s['objectId'])); at = f"{s['date']}T{s['time']}+04:00"
            if not alt: continue
            f = lambda k: (float(s[k]) if s.get(k) not in (None, '') else None)
            fresh = datetime.now(YVN) - datetime.fromisoformat(at) < timedelta(hours=3)
            if fresh: out['stations'].append(dict(alt=alt, t=round(f('temperature_outside'), 1), w=f('wind_speed'), h=f('humidity_outside'), at=at))
        out['stations'].sort(key=lambda s: -s['alt']); src('stations', bool(out['stations']), f"{len(out['stations'])}/3")
    except Exception as e: src('stations', False, type(e).__name__)
    try:
        out['lifts'] = [dict(name=str(x['name'])[:40], open=x['state'] == 'open') for x in get('https://liftstate.myler.tech/api/v1/lifts')]
        runs = get('https://liftstate.myler.tech/api/v1/trails'); out['runs'] = [sum(x['state'] == 'open' for x in runs), len(runs)]; src('lifts', True, '')
    except Exception as e: src('lifts', False, type(e).__name__)
    return out

def main():
    now = datetime.now(YVN); slot = os.environ.get('SLOT') or ('night' if now.hour < 5 else 'morning' if now.hour < 13 else 'evening'); id_ = now.strftime('%Y-%m-%d-') + slot
    hist = DATA / 'history.json'; history = json.loads(hist.read_text()) if hist.exists() else []
    if '--force' not in sys.argv and any(r['id'] == id_ for r in history): print('done already:', id_); return
    for r in history:                                    # a second run of the same slot keeps the first reading under its own name
        if r['id'] == id_: r['id'] = f"{id_}-{r['at'][11:16].replace(':', '')}"; (SHOTS / id_).exists() and not (SHOTS / r['id']).exists() and (SHOTS / id_).rename(SHOTS / r['id'])
    sources = {}
    src = lambda k, ok, note='': sources.__setitem__(k, dict(ok=bool(ok), note=note))
    DATA.mkdir(exist_ok=True)
    cams, m = cameras(id_, slot, history, src); here = resort(src); base = fence.read(cv2.imread(str(HERE / 'fence-base.jpg'))); k, votes = snow.lesson(history); plan = snow.forecast(now, get, src, k, snow.cuts({d: c for d, c in snow.seen(history, base).items() if d < str(now.date())}))
    if not plan and not any(c['state'] != 'off' for c in cams.values()): raise SystemExit('no camera and no forecast: nothing to publish')
    prev = next((r for r in reversed(history) if r.get('fence') and r['fence'].get('cm') is not None), None); f = m['fence']
    f = f and dict(cm=f['cm'], lo=f.get('lo'), hi=f.get('hi'), posts=f['posts'], of=f['of'], drift=f.get('drift', False), points=[p and [p['top'], p['foot']] for p in f['points']])
    if f and f['cm'] is not None and prev: f.update(change=f['cm'] - prev['fence']['cm'], since=prev['at'])
    rec = dict(id=id_, slot=slot, at=now.isoformat(timespec='seconds'), cams=cams, fence=f, off=m['off'], **here)
    if plan:
        cam = snow.seen(history + [rec], base); rec['check'] = snow.settle(plan, now, cam, here['stations'])
        if rec['check']: rec['check'].update(k=k, votes=votes); print('check', rec['check'])
        t = (now.date() - datetime(1970, 1, 1).date()).days; near = next((x for x in plan['days'] if x['n'] == t + (now.hour >= 13)), None); fell = next((x for x in plan['past'] if x['n'] == t), None)
        rec['next'] = near and {k: near[k] for k in ('d', 'cm', 'lo', 'hi', 'p')}; rec['fell'] = fell and fell['cm']; rec['depth'] = plan['depth']
    history = (history + [rec])[-400:]
    latest = dict(rec, forecast=plan, sources=sources, count=len(history))
    (DATA / 'latest.json').write_text(json.dumps(latest, ensure_ascii=False, separators=(',', ':')))
    slim = [{k: v for k, v in r.items() if k != 'humidity'} for r in history]
    hist.write_text('[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in slim) + '\n]\n')
    print(json.dumps({k: latest[k] for k in ('id', 'cams', 'fence', 'off', 'stations', 'sources')}, ensure_ascii=False)[:3000])
    if plan: print('go', plan['go'], [(x['d'], x['cm'], x['p']) for x in plan['days'][:6]])

if __name__ == '__main__': main()
