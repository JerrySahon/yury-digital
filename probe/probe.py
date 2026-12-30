import urllib.request,re,json,subprocess,shutil
def g(u,n=400):
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0 (compatible; myler-snow/1.0; +https://yury.digital)'}),timeout=25);b=r.read().decode('utf8','replace');print('\n==',u,r.status,len(b),r.geturl());print(b[:n]);return b
    except Exception as e: print('\n==',u,'FAIL',e,getattr(e,'headers','') and str(e.headers)[:300]);return ''
g('https://www.myler.am/robots.txt',800)
h=g('https://www.myler.am/webcams')
print('m3u8 in html',len(re.findall(r'[\w-]{30,}\.m3u8',h)), re.findall(r'livecam[^"\\ ]{0,40}',h)[:5])
js=re.findall(r'src="([^"]+\.js[^"]*)"',h);print(len(js),js[:30])
for k in ['webcams','webcam','cameras','live-cameras','webcams-page','webcam-page']: g('https://www.myler.am/cms/api/'+k+'?populate=*',1500)
g('https://www.myler.am/cms/api/weather/current',1500)
g('https://liftstate.myler.tech/api/v1/lifts',800)
g('https://api.open-meteo.com/v1/forecast?latitude=40.51&longitude=44.46&elevation=2400&hourly=snowfall&forecast_days=1',200)
g('https://yandex.com/robots.txt',10)
y=g('https://yandex.com/weather/en?lat=40.51&lon=44.46',300)
print('captcha' in y.lower(), re.findall(r'"prec[A-Za-z]*":[^,]{1,30}',y)[:20])
g('https://api.telegram.org/',50)
print(shutil.which('ffmpeg'),shutil.which('google-chrome'),shutil.which('node'))
