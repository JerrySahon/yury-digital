"""Builds the home page in English and Russian: python3 _home/build.py (from the repository root)"""
import re, html as H
I = dict(re.match(r'(\w+)  d="([^"]+)"', l).groups() for l in open('_home/icons.txt') if l.strip()); CSS = open('_home/home.css').read()
UTM = '?utm_source=yury.digital&utm_medium=site&utm_campaign=home'; u = lambda x: H.escape(x)
LI = 'https://www.linkedin.com/in/yu-ry' + UTM; CALL = 'https://emozu.kids/intro/' + UTM
SOC = [('telegram', 'Telegram', 'https://t.me/jerry_sahon'), ('linkedin', 'LinkedIn', LI), ('instagram', 'Instagram', 'https://www.instagram.com/yury.digital' + UTM), ('youtube', 'YouTube', 'https://www.youtube.com/@Mr.Yu_ry'), ('twitch', 'Twitch', 'https://www.twitch.tv/yuriy_yuru'), ('substack', 'Substack', 'https://yurydigital.substack.com/' + UTM), ('github', 'GitHub', 'https://github.com/JerrySahon')]
svg = lambda k: f'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="{I[k]}"/></svg>'
T = {
'en': dict(lang='en', path='/', other=('/ru/', 'RU', 'ru', 'По-русски'), title='Yury S. · founder: Emozu, Pearch.ai, Padel Club OS', desc='Yury S., founder and product lead in Yerevan. Emozu for parents of neurodivergent children, Pearch.ai people search, Padel Club OS.', og='I marry ideas that were never meant to meet',
  role='Founder, product lead, vibe-coded to the bone', h1='I marry ideas that were never meant to meet',
  d1='I take approaches from fields that never talk to each other and combine them into one working result',
  d2='Full-stack founder in the literal sense: interviews, product, code, sales and launch. I came to tech from construction', off='Off work', offt='skiing, padel, captaining sailboats, road trips', call='Book a call', snow='snow today',
  ara='Aragats', myl='Myler', m='m', co='Companies', prob='Problem', did='What we did', web='Website', case='See the case',
  em=dict(role='Founder · since October 2026', tags=('Hardware', 'Health tech', 'Kids'), one='Emozu helps parents of neurodivergent children understand what overloads them and what calms them', p='Meltdowns look sudden, and parents are left guessing why. It touches many homes: 1 in 31 eight-year-olds in the US has an autism diagnosis', w='A notes app that remembers what helped, and our own soft band with a character kids want to keep on', n=(('October 2026', 'started'), ('10 families', 'in the first home pilot, January 2027')), e=('My essay on Substack', 'The old world wasn’t ready for autistic minds. The AI world is'), v=('The film', 'What a family dinner sounds like to an autistic child'), film='HtaJn3IqaZk'),
  pe=dict(role='Co-founder, product and partners · 2024 to 2026', tags=('Data science', 'People tech', 'Search engine', 'AI'), one='Pearch finds the right person from one plain sentence', p='Recruiters still search with filters and Boolean strings, and miss people who used other words', w='A people search engine sold as an API and MCP, so other products can search inside their own interface', n=(('$1M+', 'raised'), ('200+', 'B2B customers in 30+ countries'), ('35×', 'weekly API requests, 600 to 21,000')),
    bk='Benchmarks', bt='First place in both', b=(('SourcingAnalysis', 74, 'https://sourcinganalysis.ai/'), ('arXiv study', 64, 'https://arxiv.org/abs/2504.02463')), bn='Share of comparisons Pearch wins on average, 50% is a tie. The arXiv study is our own', pk='Paper, arXiv 2504.02463', pm='Read the paper'),
  pa=dict(role='Product builder · 2026 to now', tags=('Vibe code', 'CRM system', 'Online meets in person'), one='Padel Club OS runs a whole club from one schedule', p='Bookings, lessons, tournaments and club screens all need the same schedule, but live in separate tools', w='One system for the website, Telegram bot, admin panel, tournament console and TV screens', n=(('32 tournaments', 'run in our system, October to December'), ('78 of 127', 'group sign-ups in November made by players themselves')), lk='Launched club', lt='Live at Padel Battle in Yerevan, the biggest padel club in Armenia'),
  b4=dict(role='Co-founder, product lead · 2022 to 2023', tags=('Networking', 'Events', 'B2B SaaS'), one='b4 introduced people before they met at an event', p='At online events people listen, leave and never talk to each other', w='Matching by profile, ice-breaker questions and a quick voice call. The same team went on to build Pearch', n=(('100+ events', 'for 30+ companies'), ('5,000+', 'participants'), ('15,000+', 'conversations'))),
  ex='Previous experience', x1=('Engineering and construction', 'Business partner', '10+ sites', 'taken to commissioning', ('Handled suppliers, permits, city officials and commissioning end to end', 'Innovation: put offline face recognition on five sites. Output went up, and pay for ghost workers stopped')), x2=('BTL agency', 'Co-founder, ex-CTO', '13 stores', 'fitted out in 4 months', ('50+ people, night shifts in several cities at once', 'Worked directly with the brand’s office in Panama and adapted global window designs to local production')),
  sk='What I do best', s=(('Product', 'From the first interviews to a working version, and a pivot when it is needed. b4 became Pearch'), ('GTM', 'First customers, partners and outreach. 200+ B2B customers at Pearch'), ('AI integration', 'AI inside the tools a team already uses: APIs, MCP, bots, CRM and screens on the wall')), end='Two things that don’t fit together? Bring them', tg='Message me on Telegram', audit='AI audit'),
'ru': dict(lang='ru', path='/ru/', other=('/', 'EN', 'en', 'In English'), title='Юрий С. · фаундер: Emozu, Pearch.ai, Padel Club OS', desc='Юрий С., фаундер и продакт в Ереване. Emozu для родителей нейроотличных детей, поиск людей Pearch.ai, Padel Club OS.', og='Соединяю несоединяемое',
  role='Фаундер, продакт, навайбкожен на всю голову', h1='Соединяю несоединяемое',
  d1='Беру подходы из областей, которые друг с другом не разговаривают, и собираю из них один работающий результат',
  d2='И швец, и жнец, и на дуде игрец: интервью, продукт, код, продажи и запуск. В технологии пришёл со стройки', off='Вне работы', offt='лыжи, падел, капитаню на яхтах, роуд-трипы', call='Созвониться', snow='снег сегодня',
  ara='Арагац', myl='Майлер', m='м', co='Компании', prob='Проблема', did='Что сделали', web='Сайт', case='Посмотреть кейс',
  em=dict(role='Фаундер · с октября 2026', tags=('Железо', 'Health tech', 'Дети'), one='Emozu помогает родителям нейроотличных детей понять, что их перегружает и что успокаивает', p='Срыв выглядит внезапным, и родители гадают, почему он случился. Таких семей много: в США диагноз «аутизм» у 1 из 31 восьмилетнего ребёнка', w='Приложение с заметками, которое помнит, что помогло, и свой мягкий браслет с персонажем, который ребёнку хочется носить', n=(('Октябрь 2026', 'начали'), ('10 семей', 'в первом домашнем пилоте, январь 2027')), e=('Моё эссе на Substack', 'Старый мир не был готов к аутичным людям. Мир с ИИ готов'), v=('Фильм', 'Как звучит семейный ужин для аутичного ребёнка'), film='k59Wp4K_aHA'),
  pe=dict(role='Сооснователь, продукт и партнёры · 2024–2026', tags=('Data science', 'People tech', 'Поисковик', 'AI'), one='Pearch находит нужного человека по одной обычной фразе', p='Рекрутеры до сих пор ищут фильтрами и булевыми запросами и упускают тех, кто описал себя другими словами', w='Поисковик по людям в виде API и MCP: другие продукты ищут прямо в своём интерфейсе', n=(('$1M+', 'привлекли'), ('200+', 'B2B-клиентов в 30+ странах'), ('35×', 'рост запросов к API в неделю, с 600 до 21 000')),
    bk='Бенчмарки', bt='Первое место в обоих', b=(('SourcingAnalysis', 74, 'https://sourcinganalysis.ai/'), ('Статья на arXiv', 64, 'https://arxiv.org/abs/2504.02463')), bn='Доля сравнений, которые Pearch в среднем выигрывает, 50% это ничья. Исследование на arXiv наше', pk='Статья, arXiv 2504.02463', pm='Читать статью'),
  pa=dict(role='Делаю продукт · с 2026', tags=('Вайбкод', 'CRM-система', 'Онлайн + живые встречи'), one='Padel Club OS ведёт весь клуб по одному расписанию', p='Брони, тренировки, турниры и экраны в клубе живут по одному расписанию, но в разных программах', w='Одна система для сайта, телеграм-бота, админки, турнирной консоли и экранов', n=(('32 турнира', 'провели в нашей системе с октября по декабрь'), ('78 из 127', 'записей на группы в ноябре игроки сделали сами')), lk='Запущенный клуб', lt='Работает в Padel Battle в Ереване, самом большом падел-клубе Армении'),
  b4=dict(role='Сооснователь, продукт · 2022–2023', tags=('Нетворкинг', 'Ивенты', 'B2B SaaS'), one='b4 знакомил людей ещё до встречи на мероприятии', p='На онлайн-ивентах люди слушают, уходят и ни с кем не говорят', w='Подбор по профилю, вопросы для разговора и быстрый созвон. Та же команда потом сделала Pearch', n=(('100+ ивентов', 'для 30+ компаний'), ('5 000+', 'участников'), ('15 000+', 'разговоров'))),
  ex='Прошлый опыт', x1=('Инженерка и стройка', 'Партнёр', '10+ объектов', 'доведено до сдачи', ('Поставщики, разрешения, городские чиновники и сдача объекта от начала до конца', 'Инновации: поставили офлайн-распознавание лиц на пяти объектах. Выработка выросла, а зарплаты «мёртвым душам» прекратились')), x2=('BTL-агентство', 'Сооснователь, экс-CTO', '13 магазинов', 'оформили за 4 месяца', ('50+ человек, ночные смены в нескольких городах сразу', 'Работали напрямую с офисом бренда в Панаме и адаптировали мировые витрины под местное производство')),
  sk='В чём я силён', s=(('Продукт', 'От первых интервью до рабочей версии и пивота, когда он нужен. b4 стал Pearch'), ('GTM', 'Первые клиенты, партнёры и аутрич. 200+ B2B-клиентов в Pearch'), ('Внедрение ИИ', 'ИИ внутри того, чем команда уже пользуется: API, MCP, боты, CRM и экраны на стене')), end='Есть две вещи, которые не сочетаются? Приноси', tg='Написать в Telegram', audit='AI-аудит')}
ar = '<span aria-hidden="true">↗</span>'
def page(t):
    soc = lambda c: f'<nav class="{c}" aria-label="Social">' + ''.join(f'<a href="{u(l)}" aria-label="{n}" title="{n}">{svg(k)}</a>' for k, n, l in SOC) + '</nav>'
    tags = lambda x: '<ul class="tags">' + ''.join(f'<li>{y}</li>' for y in x) + '</ul>'; nums = lambda x: '<dl class="nums">' + ''.join(f'<div><dt>{b}</dt><dd>{a}</dd></div>' for a, b in x) + '</dl>'
    def co(id, c, logo, x, snip, link=None):
        go = f'<a class="go" href="{u(link[0])}">{link[1]} {ar}</a>' if link else ''
        return f'<article class="co" id="{id}" style="--c:{c}">\n  <div class="id"><div class="logo">{logo}</div><p class="role">{x["role"]}</p>{tags(x["tags"])}{go}</div>\n  <div class="tx"><h3>{x["one"]}</h3><div class="ps"><p><b>{t["prob"]}</b>{x["p"]}</p><p><b>{t["did"]}</b>{x["w"]}</p></div>{nums(x["n"])}{snip}</div>\n</article>'
    card = lambda href, img, w, h, k, b, play='': f'<a class="snip" href="{u(href)}"><span class="pic{play}"><img src="/img/home/{img}" alt="" width="{w}" height="{h}" loading="lazy"></span><span class="cap"><small>{k}</small><b>{b}</b></span></a>'
    e, p, a, b = t['em'], t['pe'], t['pa'], t['b4']
    bench = f'<div class="snip bench"><span class="cap"><small>{p["bk"]}</small><b>{p["bt"]}</b></span><ul>' + ''.join(f'<li style="--v:{v}%"><a href="{l}">{n}</a><i></i><b>{v}%</b></li>' for n, v, l in p['b']) + f'</ul><p>{p["bn"]}</p></div>'
    paper = f'<a class="snip paper" href="https://arxiv.org/abs/2504.02463"><span class="cap"><small>{p["pk"]}</small><b lang="en">Evaluating AI Recruitment Sourcing Tools by Human Preference</b><em lang="en">Slaykovskiy, Zvegintsev, Sakhonchyk, Ajamian · 2025</em></span><span class="more">{p["pm"]} {ar}</span></a>'
    C = [co('emozu', '#ffb27a', '<img src="/img/home/emozu.webp" alt="Emozu" width="520" height="151">', e, '<div class="snips">' + card('https://yurydigital.substack.com/p/autistic-minds-ai' + UTM, 'essay.webp', 900, 520, *e['e']) + card('https://www.youtube.com/watch?v=' + e['film'], 'render.webp', 1000, 578, *e['v'], ' play') + '</div>', ('https://emozu.kids/' + UTM, 'emozu.kids')),
      co('pearch', '#8fb6ff', '<img class="inv" src="/img/home/pearch.webp" alt="Pearch.ai" width="520" height="106">', p, f'<div class="snips">{bench}{paper}</div>', ('https://pearch.ai/', 'pearch.ai')),
      co('padel', '#ff6fb1', '<img class="ball" src="/img/home/os-ball.webp" alt="" width="320" height="320"><span class="word">Padel Club OS</span>', a, f'<div class="snips one"><a class="snip wide" href="https://padelbattle.am/"><span class="pic"><img src="/img/home/club.webp" alt="" width="1000" height="760" loading="lazy"></span><span class="cap"><img class="pb" src="/img/home/padel-battle.webp" alt="Padel Battle" width="288" height="202" loading="lazy"><small>{a["lk"]}</small><b>{a["lt"]}</b></span></a></div>', ('/padel-club-os/', t['case'])),
      co('b4', '#b7a5ff', '<span class="word">b4 Networking</span>', b, '')]
    site = lambda x, logo='': f'<article class="site"><p class="role">{x[1]}</p><h3>{x[0]}</h3><p class="fig">{x[2]} <span>{x[3]}</span></p>{logo}<ul>' + ''.join(f'<li>{y}</li>' for y in x[4]) + '</ul></article>'
    ua = re.search(r'<path[^>]*/?>', open('img/logo/underarmour.svg').read()).group(0)
    return f'''<!doctype html>
<html lang="{t['lang']}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<script>if (/^#(audit|bundles|examples|work)$/.test(location.hash)) location.replace('/audit/' + location.hash)</script>
<title>{t['title']}</title>
<meta name="description" content="{t['desc']}">
<meta name="theme-color" content="#090b10">
<link rel="canonical" href="https://yury.digital{t['path']}"><link rel="alternate" hreflang="en" href="https://yury.digital/"><link rel="alternate" hreflang="ru" href="https://yury.digital/ru/"><link rel="alternate" hreflang="x-default" href="https://yury.digital/">
<meta property="og:type" content="profile"><meta property="og:url" content="https://yury.digital{t['path']}"><meta property="og:title" content="{t['title'].split(' ·')[0]}"><meta property="og:description" content="{t['og']}">
<meta property="og:image" content="https://yury.digital/og/home-{t['lang']}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23090b10'/%3E%3Cpath d='M5 24l8-13 4 6 3-4 7 11z' fill='%23ff9dbb'/%3E%3C/svg%3E">
<link rel="preload" href="/f/onest-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<style>
{CSS}</style>
</head>
<body>
<canvas id="sky" aria-hidden="true"></canvas>
<header class="hero" id="top">
  <div class="top"><div class="me"><img src="/img/home/yury.webp" alt="" width="320" height="320"><p><b>{t['title'].split(' ·')[0]}</b><span>{t['role']}</span></p></div><div class="right">{soc('soc')}<a class="lng" href="{t['other'][0]}" hreflang="{t['other'][2]}" lang="{t['other'][2]}" title="{t['other'][3]}">{t['other'][1]}</a></div></div>
  <div class="peak" id="ara" hidden><b>{t['ara']}</b><span>4090 {t['m']}</span></div>
  <div class="peak" id="myl" hidden><b>{t['myl']}</b><span>2850 {t['m']}</span><a href="/powder/?l={t['lang']}">{t['snow']}</a></div>
  <div class="say" id="say">
    <h1>{t['h1']}</h1>
    <p class="d">{t['d1']}</p><p>{t['d2']}</p>
    <p class="off"><b>{t['off']}:</b> {t['offt']}</p>
    <p class="acts"><a class="tg" href="{u(CALL)}">{t['call']}</a><a class="ln" href="{u(LI)}">{svg('linkedin')}LinkedIn</a></p>
  </div>
</header>
<main>
<section class="wrap"><h2>{t['co']}</h2>
{chr(10).join(C)}
</section>
<section class="wrap"><details class="prev"><summary><h2>{t['ex']}</h2></summary><div class="two">{site(t['x1'])}{site(t['x2'], f'<p class="ua"><svg viewBox="0 0 24 24" aria-hidden="true">{ua}</svg>Under Armour</p>')}</div></details></section>
<section class="wrap" id="skills"><h2>{t['sk']}</h2><div class="three">{''.join(f'<article><h3>{x}</h3><p>{y}</p></article>' for x, y in t['s'])}</div></section>
</main>
<footer class="wrap end"><p class="big">{t['end']}</p><p class="acts"><a class="tg" href="{u(CALL)}">{t['call']}</a><a class="ln" href="https://t.me/jerry_sahon">{svg('telegram')}{t['tg']}</a></p>{soc('soc')}<p class="small"><a href="/CV/">CV</a><a href="/audit/">{t['audit']}</a><a href="{t['other'][0]}" lang="{t['other'][2]}">{t['other'][3]}</a></p></footer>
<script type="module" src="/home.js?v=4"></script>
<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{{"token": "8c48b7a0a3a44b38b9c355faa1990082"}}'></script>
</body>
</html>
'''
for k, f in (('en', 'index.html'), ('ru', 'ru/index.html')): open(f, 'w').write(page(T[k]))
