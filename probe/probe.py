import urllib.request,re,json,subprocess
UA='Mozilla/5.0 (compatible; myler-snow/1.0; +https://yury.digital)'
def g(u):
    try: return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':UA}),timeout=30).read().decode('utf8','replace')
    except Exception as e: print('FAIL',u[:90],e); return ''
for i,c in enumerate(json.loads(g('https://www.myler.am/cms/api/webcam?populate=*'))['data']['cam']):
    if c['type']!='camera': continue
    r=subprocess.run(['ffmpeg','-v','error','-y','-user_agent',UA,'-i',c['url'],'-frames:v','1','-q:v','3',f'probe/cam{i}.jpg'],capture_output=True,text=True,timeout=60)
    p=subprocess.run(['ffprobe','-v','error','-show_entries','stream=width,height,codec_name','-of','csv=p=0',f'probe/cam{i}.jpg'],capture_output=True,text=True).stdout.strip()
    print(i,c['name'],c['enabled'],p,r.stderr[-300:])
ro=g('https://yandex.com/robots.txt'); print([l for l in ro.splitlines() if 'weather' in l.lower() or 'pogoda' in l.lower()][:40])
for u,n in (('https://yandex.com/weather/en?lat=40.51&lon=44.46','y'),('https://yandex.com/weather/en/maps/nowcast?lat=40.51&lon=44.46','n')):
    h=g(u); open(f'probe/{n}.html','w').write(h); print(n,len(h))
