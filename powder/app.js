import { W, LEVELS, LEADS, LANGS, verdict, facts, headline, range, whenOf, dateOf, shortOf, yerevan, gap, deg, oddsOf } from './bot/src/say.js';
const BOT = '';   // the bot's @name without @. Empty: the button says that the bot opens soon
const $ = id => document.getElementById(id), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; };
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const TG = '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path fill="#141a2b" d="M21.6 3.3 2.9 10.6c-1 .4-1 1.7.1 2l4.6 1.5 1.8 5.5c.3.8 1.3 1 1.9.4l2.6-2.6 4.8 3.5c.7.5 1.6.1 1.8-.7L23.4 4.8c.2-1.1-.8-1.9-1.8-1.5ZM9.3 13.600l8.800-5.900-6.900 7.200-.3 3.100z"/></svg>';
const T = {
  ru: { name: 'Паудер Майлер', title: 'Паудер Майлер · когда ехать кататься', level: 'Написать, если за ночь выпадет', lead: 'Когда предупредить', lv: { 2: 'снег', 5: 'паудер', 10: 'глубокий', 20: 'снегопад' }, plus: n => `${n}+ см`,
    ld: { 3: ['За 3 дня', 'спланировать'], 2: ['За 2 дня', 'собрать своих'], 1: ['Накануне', 'вечером'], 0: ['В тот день', 'до рассвета'] }, cta: 'Подписаться в Telegram', soon: 'Бот в Telegram скоро откроется', pickOne: 'Выбери, когда предупредить',
    hint: n => n ? `По нынешнему прогнозу ближайшее уведомление ${n}` : 'По нынешнему прогнозу ближайшие 10 дней тихо', upd: s => `Замер ${s}`, camOk: (a, b) => `камеры ${a} из ${b}`, camOff: 'веб-камеры недоступны, считаю по прогнозу и метеостанциям', stale: 'Свежий замер задерживается, данные старые',
    daysH: 'Сколько выпадет к утру', kPowder: 'паудер, от 5 см сухого', kSnow: 'снег', kRange: 'разброс моделей', dayMore: s => `Днём, пока работают подъёмники, ещё ${s}`, wind: g => `порывы ${g} км/ч`, dry: 'Свежего снега не ждём', temp: t => `${t} на 2400 м`,
    camsH: 'Что видно с камер', live: 'Прямой эфир на myler.am', tab: { fence2400: 'Забор 2400', velvet_off: 'Вне трасс 2100', field2100: 'Поле 2100', c2400: 'Склон 2400', c2850: 'Вершина 2850', c2000: 'База 2000' }, off: 'Камера сейчас недоступна', fog: 'Камера в тумане, снег не разглядеть', dark: 'Слишком темно, снег не разглядеть',
    fenceSay: (d, c, lo, hi) => `Забор на 2400 м. С ${d} намело ${c} см. По столбикам от ${lo} до ${hi}, снег переносит ветром`, fenceNo: 'Столбиков не видно, высоту снега у забора сейчас не измерить', grade: ['Старые следы чёткие, свежего снега нет', 'Края следов припорошило', 'Следы сгладились, лёг свежий слой', 'Следов не видно, всё под свежим снегом'], trackNo: 'Сравнить следы не с чем: другой свет или нет старого кадра', tr: p => `от прежних следов видно ${p}%`, justCam: 'Общий вид, без измерения', noNew: 'Высота снега у забора не изменилась',
    histH: 'История замеров', histS: 'Нажми на замер, и его кадры откроются в сравнении выше', chartT: 'Снег у забора на 2400 м, см', more: 'Показать ещё', all: 'Скачать все замеры', at: 'у забора', cm: 'см', noFence: 'у забора не измерить', slot: { evening: 'вечер', morning: 'утро', night: 'ночь' }, fell: s => `по моделям к утру выпало ${s}`,
    howH: 'Как я считаю снег', how: [['Прогноз на 2400 м', '6 моделей погоды и 3 ансамбля, вместе больше 100 сценариев. Складываю снег за сутки до 9:00, когда открываются подъёмники. Сухой снег на морозе пушистее, поэтому сантиметров из той же воды больше'], ['Столбики забора', 'Забор стоит в кадре камеры на 2400 м. Чем короче видимый столбик, тем больше намело. Точка отсчёта 30 декабря, высоту столбика принял за 160 см. Когда метёт, ошибка около 6 см'], ['Следы вне трасс', 'Сравниваю кадр с прошлым при том же свете. Свежий снег заполняет ямки, и рельеф слабеет. Так видно, лёг ли новый слой там, где не прошёл ратрак'], ['Когда измеряю', 'Вечером около 19:40, чтобы решить на завтра. Утром около 06:40, до выезда. Если камеры не отвечают, так и пишу и опираюсь на прогноз и станции']],
    srcH: 'Источники', src: { cams: ['Веб-камеры Майлера', 'https://www.myler.am/webcams', 'кадры, забор, следы'], stations: ['Метеостанции Майлера', 'https://www.myler.am/', 'температура на 2850, 2400 и 2100 м'], lifts: ['Подъёмники и трассы', 'https://www.myler.am/', 'что открыто'], models: ['Open-Meteo, 6 моделей', 'https://open-meteo.com/en/docs', 'ECMWF, ICON, GFS, UKMO, Météo-France, GEM'], ensemble: ['Open-Meteo, ансамбли', 'https://open-meteo.com/en/docs/ensemble-api', 'шанс для каждого уровня снега'], metno: ['MET Norway', 'https://www.yr.no/en/forecast/daily-table/40.51,44.46', 'второе мнение и запасной прогноз'] },
    yandex: ['Карта осадков Яндекса', 'https://yandex.ru/pogoda/ru/maps/nowcast?lat=40.51&lon=44.46&z=10', 'где снег идёт прямо сейчас, открой и проверь. Роботам Яндекс её читать не даёт, поэтому в расчёт не входит'], ok: 'получено', bad: 'не ответил', open: 'карта',
    limits: 'Это любительский проект, не служба курорта. Лавинную опасность он не оценивает: вне трасс решай по обстановке на месте и с местными гидами.', lastH: 'Снег придёт, я напишу', lastC: 'Выбрать уведомления', foot: 'Неофициальный проект Юрия Сахончика для тех, кто катается на Майлере', scene: 'сцена из игры про Майлер' },
  hy: { name: 'Փաուդեր Մայլեռ', title: 'Փաուդեր Մայլեռ · երբ գնալ սահելու', level: 'Գրել, եթե գիշերը տեղա', lead: 'Երբ զգուշացնել', lv: { 2: 'ձյուն', 5: 'փաուդեր', 10: 'խոր', 20: 'ուժեղ ձյուն' }, plus: n => `${n}+ սմ`,
    ld: { 3: ['3 օր առաջ', 'պլանավորել'], 2: ['2 օր առաջ', 'հավաքվել'], 1: ['Նախօրեին', 'երեկոյան'], 0: ['Նույն օրը', 'լուսաբացից առաջ'] }, cta: 'Բաժանորդագրվել Telegram-ում', soon: 'Telegram բոտը շուտով կբացվի', pickOne: 'Ընտրիր, թե երբ զգուշացնել',
    hint: n => n ? `Այս կանխատեսմամբ մոտակա ծանուցումը՝ ${n}` : 'Այս կանխատեսմամբ մոտակա 10 օրը հանգիստ է', upd: s => `Չափումը՝ ${s}`, camOk: (a, b) => `տեսախցիկներ՝ ${a}/${b}`, camOff: 'տեսախցիկները հասանելի չեն, հաշվում եմ կանխատեսումով և եղանակային կայաններով', stale: 'Նոր չափումն ուշանում է, տվյալները հին են',
    daysH: 'Որքան ձյուն կգա մինչև առավոտ', kPowder: 'փաուդեր, 5 սմ-ից չոր', kSnow: 'ձյուն', kRange: 'մոդելների տարբերությունը', dayMore: s => `Ցերեկը, երբ ճոպանուղիները աշխատում են, ևս ${s}`, wind: g => `քամու պոռթկումներ՝ ${g} կմ/ժ`, dry: 'Նոր ձյուն չենք սպասում', temp: t => `${t} 2400 մ-ում`,
    camsH: 'Ինչ է երևում տեսախցիկներից', live: 'Ուղիղ եթեր myler.am-ում', tab: { fence2400: 'Ցանկապատ 2400', velvet_off: 'Ուղուց դուրս 2100', field2100: 'Դաշտ 2100', c2400: 'Լանջ 2400', c2850: 'Գագաթ 2850', c2000: 'Բազա 2000' }, off: 'Տեսախցիկն այժմ հասանելի չէ', fog: 'Տեսախցիկը մառախուղի մեջ է, ձյունը չի երևում', dark: 'Շատ մութ է, ձյունը չի երևում',
    fenceSay: (d, c, lo, hi) => `Ցանկապատը 2400 մ-ում։ ${d}-ից կուտակվել է ${c} սմ։ Ըստ սյուների՝ ${lo}–${hi} սմ, ձյունը տեղափոխում է քամին`, fenceNo: 'Սյուները չեն երևում, ձյան բարձրությունն այժմ չի չափվում', grade: ['Հին հետքերը հստակ են, նոր ձյուն չկա', 'Հետքերի եզրերը ծածկվել են', 'Հետքերը հարթվել են, նոր շերտ կա', 'Հետքեր չեն երևում, ամեն ինչ նոր ձյան տակ է'], trackNo: 'Համեմատելու կադր չկա կամ լույսն այլ է', tr: p => `նախկին հետքերից երևում է ${p}%-ը`, justCam: 'Ընդհանուր տեսք, առանց չափման', noNew: 'Ցանկապատի մոտ ձյան բարձրությունը չի փոխվել',
    histH: 'Չափումների պատմություն', histS: 'Սեղմիր չափման վրա, և կադրերը կբացվեն վերևի համեմատության մեջ', chartT: 'Ձյունը ցանկապատի մոտ, 2400 մ, սմ', more: 'Ցույց տալ ևս', all: 'Ներբեռնել բոլոր չափումները', at: 'ցանկապատի մոտ', cm: 'սմ', noFence: 'ցանկապատի մոտ չի չափվում', slot: { evening: 'երեկո', morning: 'առավոտ', night: 'գիշեր' }, fell: s => `ըստ մոդելների՝ մինչև առավոտ եկել է ${s}`,
    howH: 'Ինչպես եմ հաշվում ձյունը', how: [['Կանխատեսում 2400 մ-ի համար', 'Եղանակի 6 մոդել և 3 անսամբլ՝ ավելի քան 100 սցենար։ Գումարում եմ մեկ օրվա ձյունը մինչև 9:00, երբ բացվում են ճոպանուղիները։ Սառնամանիքին չոր ձյունն ավելի փափուկ է, ուստի նույն ջրից ավելի շատ սանտիմետր է ստացվում'], ['Ցանկապատի սյուները', 'Ցանկապատը երևում է 2400 մ-ի տեսախցիկից։ Որքան կարճ է սյան տեսանելի մասը, այնքան շատ ձյուն կա։ Հաշվարկի սկիզբը դեկտեմբերի 30-ն է, սյան բարձրությունն ընդունել եմ 160 սմ։ Քամու ժամանակ սխալը մոտ 6 սմ է'], ['Հետքերը ուղուց դուրս', 'Կադրը համեմատում եմ նույն լույսով նախորդ կադրի հետ։ Նոր ձյունը լցնում է փոսիկները, և ռելիեֆը թուլանում է'], ['Երբ եմ չափում', 'Երեկոյան մոտ 19:40, որ որոշես վաղվա համար։ Առավոտյան մոտ 06:40, մինչև ճանապարհ ընկնելը։ Եթե տեսախցիկները չեն պատասխանում, այդպես էլ գրում եմ և հենվում կանխատեսման ու կայանների վրա']],
    srcH: 'Աղբյուրներ', src: { cams: ['Մայլեռի տեսախցիկներ', 'https://www.myler.am/webcams', 'կադրեր, ցանկապատ, հետքեր'], stations: ['Մայլեռի եղանակային կայաններ', 'https://www.myler.am/', 'ջերմաստիճանը 2850, 2400 և 2100 մ-ում'], lifts: ['Ճոպանուղիներ և ուղիներ', 'https://www.myler.am/', 'ինչն է բաց'], models: ['Open-Meteo, 6 մոդել', 'https://open-meteo.com/en/docs', 'ECMWF, ICON, GFS, UKMO, Météo-France, GEM'], ensemble: ['Open-Meteo, անսամբլներ', 'https://open-meteo.com/en/docs/ensemble-api', 'ձյան յուրաքանչյուր մակարդակի հավանականությունը'], metno: ['MET Norway', 'https://www.yr.no/en/forecast/daily-table/40.51,44.46', 'երկրորդ կարծիք և պահեստային կանխատեսում'] },
    yandex: ['Yandex-ի տեղումների քարտեզ', 'https://yandex.com/weather/en/maps/nowcast?lat=40.51&lon=44.46&z=10', 'որտեղ է ձյուն գալիս հենց հիմա։ Yandex-ը թույլ չի տալիս ռոբոտներին կարդալ այն, ուստի հաշվարկի մեջ չի մտնում'], ok: 'ստացվել է', bad: 'չի պատասխանել', open: 'քարտեզ',
    limits: 'Սա սիրողական նախագիծ է, ոչ թե հանգստավայրի ծառայություն։ Ձնահյուսի վտանգը չի գնահատում․ ուղուց դուրս որոշիր տեղում և տեղացի ուղեկցորդների հետ։', lastH: 'Ձյունը կգա, ես կգրեմ', lastC: 'Ընտրել ծանուցումները', foot: 'Յուրի Սախոնչիկի ոչ պաշտոնական նախագիծը Մայլեռում սահողների համար', scene: 'տեսարան Մայլեռի մասին խաղից' },
  en: { name: 'Powder Myler', title: 'Powder Myler · when to go riding', level: 'Tell me if overnight it brings', lead: 'When to warn me', lv: { 2: 'snow', 5: 'powder', 10: 'deep', 20: 'storm' }, plus: n => `${n}+ cm`,
    ld: { 3: ['3 days out', 'to plan'], 2: ['2 days out', 'to get a crew'], 1: ['Day before', 'evening'], 0: ['That day', 'before dawn'] }, cta: 'Subscribe on Telegram', soon: 'The Telegram bot opens soon', pickOne: 'Pick when to warn you',
    hint: n => n ? `On this forecast your next alert is ${n}` : 'On this forecast the next 10 days are quiet', upd: s => `Measured ${s}`, camOk: (a, b) => `${a} of ${b} cameras`, camOff: 'webcams are down, so this rests on the forecast and the weather stations', stale: 'The new measurement is late, this data is old',
    daysH: 'How much falls by morning', kPowder: 'powder, 5 cm or more, dry', kSnow: 'snow', kRange: 'spread of the models', dayMore: s => `${s} more by day, while the lifts run`, wind: g => `gusts ${g} km/h`, dry: 'No fresh snow expected', temp: t => `${t} at 2400 m`,
    camsH: 'What the cameras see', live: 'Live on myler.am', tab: { fence2400: 'Fence 2400', velvet_off: 'Off-piste 2100', field2100: 'Field 2100', c2400: 'Slope 2400', c2850: 'Top 2850', c2000: 'Base 2000' }, off: 'This camera is down right now', fog: 'The camera is in fog, the snow cannot be read', dark: 'Too dark to read the snow',
    fenceSay: (d, c, lo, hi) => `The fence at 2400 m. ${c} cm have built up since ${d}. Post by post it is ${lo} to ${hi}, because wind moves the snow`, fenceNo: 'The posts are out of sight, so the snow at the fence cannot be measured now', grade: ['Old tracks are sharp, no fresh snow', 'The edges of the tracks are dusted', 'Tracks are smooth, a fresh layer is down', 'No tracks left, all under fresh snow'], trackNo: 'No earlier picture in the same light to compare with', tr: p => `${p}% of the old tracks still show`, justCam: 'A general view, not measured', noNew: 'The snow at the fence has not changed',
    histH: 'Every measurement', histS: 'Tap one and its pictures open in the comparison above', chartT: 'Snow at the fence, 2400 m, cm', more: 'Show more', all: 'Download all measurements', at: 'at the fence', cm: 'cm', noFence: 'fence not readable', slot: { evening: 'evening', morning: 'morning', night: 'night' }, fell: s => `the models say ${s} fell by morning`,
    howH: 'How I count the snow', how: [['The forecast for 2400 m', '6 weather models and 3 ensembles, over 100 scenarios in all. I add up the snow of the 24 hours to 9:00, when the lifts open. Cold snow is fluffier, so the same water makes more centimetres'], ['The posts of the fence', 'The camera at 2400 m looks at a fence. The shorter the visible post, the more snow there is. Day zero is 30 December, and I take a post as 160 cm tall. In blowing snow the error is about 6 cm'], ['Tracks off the runs', 'I compare a picture with an earlier one in the same light. Fresh snow fills the dents and the relief fades. That shows a new layer where no groomer has been'], ['When I measure', 'About 19:40, so you can decide on tomorrow. About 06:40, before you set off. If the cameras do not answer, I say so and rely on the forecast and the stations']],
    srcH: 'Sources', src: { cams: ['Myler webcams', 'https://www.myler.am/webcams', 'pictures, fence, tracks'], stations: ['Myler weather stations', 'https://www.myler.am/', 'temperature at 2850, 2400 and 2100 m'], lifts: ['Lifts and runs', 'https://www.myler.am/', 'what is open'], models: ['Open-Meteo, 6 models', 'https://open-meteo.com/en/docs', 'ECMWF, ICON, GFS, UKMO, Météo-France, GEM'], ensemble: ['Open-Meteo, ensembles', 'https://open-meteo.com/en/docs/ensemble-api', 'the chance for each level of snow'], metno: ['MET Norway', 'https://www.yr.no/en/forecast/daily-table/40.51,44.46', 'a second opinion and the backup forecast'] },
    yandex: ['Yandex precipitation map', 'https://yandex.com/weather/en/maps/nowcast?lat=40.51&lon=44.46&z=10', 'where it snows right now, for you to check. Yandex does not let robots read it, so it is not in the numbers'], ok: 'received', bad: 'no answer', open: 'map',
    limits: 'This is an amateur project, not a service of the resort. It does not judge avalanche danger: off the runs, decide on the spot and with local guides.', lastH: 'Snow will come. I will write', lastC: 'Choose alerts', foot: 'An unofficial project by Yury Sakhonchyk for people who ride at Myler', scene: 'a scene from the game about Myler' },
};
const qs = new URLSearchParams(location.search), own = (navigator.language || '').slice(0, 2);
let L = LANGS.find(l => l === qs.get('l')) ?? LANGS.find(l => l === store.get('pw-l')) ?? (own === 'hy' ? 'hy' : ['ru', 'be', 'uk', 'kk'].includes(own) || !own ? 'ru' : 'en');
let level = LEVELS.includes(+store.get('pw-v')) ? +store.get('pw-v') : 5, leads = new Set((store.get('pw-w') ?? '210').split('').map(Number).filter(n => LEADS.includes(n)));
let D = null, H = [], picked = null, tab = 'fence2400', shown = null, all = false;
const today = () => yerevan(), clock = at => at.slice(11, 16), when = at => { const n = gap(at.slice(0, 10), today()); return (n === 0 ? '' : dateOf(at.slice(0, 10), L) + ', ') + clock(at); };

function words() {
  const t = T[L]; document.documentElement.lang = L; document.title = t.title;
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t[e.dataset.t];
  for (const b of document.querySelectorAll('[data-l]')) b.setAttribute('aria-pressed', b.dataset.l === L);
  $('howlist').replaceChildren(...t.how.map(([h, p], i) => { const a = el('article'); if (i === 1 && last()) { const m = el('img'); m.src = shot(last(), 'fence2400'); m.alt = ''; m.loading = 'lazy'; a.append(m); } a.append(el('h4', '', h), el('p', '', p)); return a; }));
}
const last = () => H[H.length - 1], shot = (r, k) => `data/shots/${r.id}/${k}.jpg`;

function first() {
  const t = T[L], v = D ? verdict(D, today(), L) : { title: W[L].noData, facts: [], day: null };
  $('title').textContent = v.title; $('facts').replaceChildren(...v.facts.map(f => el('li', '', f)));
  if (D) {
    const n = Object.values(D.cams), up = n.filter(c => c.state !== 'off').length, old = Date.now() - Date.parse(D.at) > 20 * 3600000;
    $('proof').textContent = old ? `${t.stale}. ${t.upd(when(D.at))}` : `${t.upd(when(D.at))}, ${up ? t.camOk(up, n.length) : t.camOff}`;
  }
  const cm = v.day ? v.day.cm : 0, h = Math.min(46, 7 + cm * 1.7), p = $('drift').firstElementChild;
  // the drift on the card is as high as the forecast
  p.setAttribute('d', `M0 60V${54 - h * .35}C40 ${54 - h * .5} 62 ${52 - h * .95} 112 ${54 - h * .9}S190 ${56 - h * .42} 236 ${55 - h * .55}S318 ${50 - h} 356 ${53 - h * .8}S392 ${56 - h * .3} 400 ${56 - h * .3}V60Z`);
  snowfall(v.day);
}
function ask() {
  const t = T[L];
  const opt = (on, b, s, f) => { const x = el('button', 'opt'); x.type = 'button'; x.setAttribute('aria-pressed', on); x.append(el('b', '', b), el('span', '', s)); x.onclick = f; return x; };
  $('levels').replaceChildren(...LEVELS.map(n => opt(n === level, t.plus(n), t.lv[n], () => { level = n; store.set('pw-v', n); ask(); })));
  $('leads').replaceChildren(...LEADS.map(n => opt(leads.has(n), ...t.ld[n], () => { leads.has(n) ? leads.delete(n) : leads.add(n); store.set('pw-w', [...leads].join('')); ask(); })));
  const c = $('cta'), ready = BOT && leads.size; c.setAttribute('aria-disabled', !ready);
  if (ready) { c.href = `https://t.me/${BOT}?start=v${level}_w${[...leads].sort().reverse().join('')}_${L}`; c.innerHTML = TG; c.append(t.cta); } else { c.removeAttribute('href'); c.textContent = leads.size ? t.soon : t.pickOne; }
  $('hint').textContent = D?.forecast ? t.hint(nextAlert()) : '';
}
// The same rule as in the bot: 50% for tomorrow and today, 40% for 2 and 3 days ahead
function nextAlert() {
  const now = today(), hour = new Date(Date.now() + 4 * 3600000).getUTCHours(); let best = null;
  for (const x of D.forecast.days) for (const w of leads) {
    if (x.p[level] < (w >= 2 ? 40 : 50)) continue;
    const on = new Date(Date.parse(x.d) - w * 86400000).toISOString().slice(0, 10), n = gap(on, now), passed = n < 0 || (n === 0 && hour >= (w ? 20 : 7)); if (passed) continue;
    const at = on + (w ? 'T20' : 'T07'); if (!best || at < best.at) best = { at, on, w };
  }
  if (!best) return null;
  const s = whenOf(best.on, now, L); return (L === 'en' ? s : s[0].toLowerCase() + s.slice(1)) + (best.w ? { ru: ' около 20:00', hy: ' մոտ 20:00', en: ' around 20:00' } : { ru: ' около 7:00', hy: ' մոտ 7:00', en: ' around 7:00' })[L];
}
function days() {
  const t = T[L], list = (D?.forecast?.days ?? []).filter(x => x.d >= today()).slice(0, 10); if (!list.length) { $('days').hidden = true; return; }
  picked = list.find(x => x.d === picked)?.d ?? list.find(x => x.d === D.forecast.go)?.d ?? list[0].d;
  const max = Math.max(12, ...list.map(x => x.hi)), box = 118, x = list.find(x => x.d === picked), P = $('pick');
  P.replaceChildren(el('b', '', x.kind === 'none' ? `${W[L].say(whenOf(x.d, today(), L), W[L].kind.none)}` : headline(x, today(), L)), el('span', '', x.kind === 'none' ? [t.temp(deg(x.t)), t.wind(x.g)].join(' · ') : [...facts(x, L), t.wind(x.g)].join(' · ') + (x.day >= 1 ? `. ${t.dayMore(Math.round(x.day) + ' ' + W[L].cm)}` : '')));
  $('bars').replaceChildren(...list.map(x => {
    const b = el('button', 'bar ' + (x.kind === 'none' ? 'none' : x.kind === 'powder' ? 'powder' : 'snow')); b.type = 'button'; b.setAttribute('aria-pressed', x.d === picked); b.setAttribute('aria-label', `${dateOf(x.d, L)}: ${range(x, L)}, ${oddsOf(x)}%`);
    const c = el('div', 'c'), h = v => v / max * box; c.style.height = Math.max(3, h(x.cm)) + 'px';
    if (x.hi >= 1) { const w = el('i', 'w'); w.style.bottom = h(x.lo) + 'px'; w.style.height = Math.max(2, h(x.hi - x.lo)) + 'px'; c.append(w); }
    const v = el('div', 'v', x.hi >= 1 ? Math.round(x.lo) + '–' + Math.round(x.hi) : ' '); v.style.marginBottom = 4 + h(Math.max(0, x.hi - x.cm)) + 'px';
    const d = el('div', 'd'), [wd, n] = shortOf(x.d, L).split(' '); d.append(wd, el('em', '', n)); b.append(v, c, d, el('div', 'p', oddsOf(x) ? oddsOf(x) + '%' : ' ')); b.onclick = () => { picked = x.d; days(); }; return b;
  }));
}
const camOf = { fence2400: 'c2400', velvet_off: 'velvet', field2100: 'c2100' }, stateOf = (r, k) => r.cams?.[camOf[k] ?? k]?.state ?? 'off';
function finding(r, k) {
  const t = T[L], s = stateOf(r, k); if (s !== 'ok') return t[s];
  if (k === 'fence2400') { const f = r.fence; return !f || f.cm == null ? t.fenceNo : Math.abs(f.cm) < 2 ? t.noNew : t.fenceSay(dateOf('2026-12-30', L), f.cm, Math.max(0, f.lo), f.hi); }
  if (k === 'velvet_off' || k === 'field2100') { const o = r.off?.[k]; return o?.pct == null ? t.trackNo : `${t.grade[o.grade]}, ${t.tr(Math.min(100, o.pct))}`; }
  return t.justCam;
}
function cams() {
  const t = T[L], r = H.find(x => x.id === shown) ?? last(); if (!r) { $('cams').hidden = true; return; }
  const i = H.indexOf(r), k = tab, seen = x => stateOf(x, k) !== 'off';
  const pair = H.find(x => x.id === r.off?.[k]?.ref) ?? (k === 'fence2400' ? H.find(x => x !== r && seen(x)) : [...H.slice(0, i)].reverse().find(seen)), C = $('cmp'), off = !seen(r);
  $('tabs').replaceChildren(...Object.keys(t.tab).map(x => { const b = el('button', stateOf(r, x) === 'ok' ? '' : 'bad', t.tab[x]); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', x === k); b.onclick = () => { tab = x; cams(); }; return b; }));
  C.classList.toggle('one', !pair || pair === r); C.classList.toggle('off', off); C.dataset.off = t.off; C.style.aspectRatio = { fence2400: '1565/600', velvet_off: '1565/568', field2100: '1204/604' }[k] ?? '16/9';
  if (!off) { $('imB').src = shot(r, k); $('imB').alt = finding(r, k); if (pair && pair !== r) $('imA').src = shot(pair, k); }
  const lines = k === 'fence2400' && !off ? (r.fence?.points ?? []).filter(Boolean) : [];
  $('posts').innerHTML = lines.map(([a, b]) => `<line x1="${+a[0]}" y1="${+a[1]}" x2="${+b[0]}" y2="${+b[1]}"/>`).join('');
  $('tagA').textContent = pair ? when(pair.at) : ''; $('tagB').textContent = when(r.at); $('finding').textContent = finding(r, k);
  const s = r.stations ?? []; $('camsay').textContent = [t.upd(when(r.at)), ...s.map(x => `${x.alt} м ${deg(x.t)}`.replace('м', { ru: 'м', hy: 'մ', en: 'm' }[L]))].join(' · ');
}
function history() {
  const t = T[L], F = H.filter(r => r.fence?.cm != null).slice(-40), w = Math.max(320, Math.min(1060, $('chart').clientWidth || 340)), h = 190, l = 26, b = 26;
  const top = Math.max(20, ...F.map(r => r.fence.hi)) * 1.12, a = Date.parse(F[0]?.at ?? D?.at ?? Date.now()), z = Math.max(a + 3 * 86400000, Date.parse(last()?.at ?? 0)), X = at => l + 10 + (Date.parse(at) - a) / (z - a) * (w - l - 26), Y = v => h - b - Math.max(0, v) / top * (h - b - 24);
  let s = `<text x="0" y="11">${t.chartT}</text>`; const step = top > 60 ? 20 : 10;
  for (let v = 0; v < top; v += step) s += `<line x1="${l}" x2="${w}" y1="${Y(v)}" y2="${Y(v)}" stroke="#d9ddea"/><text x="0" y="${Y(v) + 4}">${v}</text>`;
  for (let d = a - a % 86400000; d <= z; d += 86400000 * Math.ceil((z - a) / 86400000 / 6)) { const x = X(new Date(d + 43200000).toISOString()); if (x > l && x < w - 20) s += `<text x="${x}" y="${h - 6}" text-anchor="middle">${shortOf(new Date(d).toISOString().slice(0, 10), L)}</text>`; }
  if (F.length) s += `<path d="M${F.map(r => X(r.at) + ' ' + Y(r.fence.cm)).join('L')}" fill="none" stroke="#2447a8" stroke-width="2.5" stroke-linejoin="round"/>`;
  for (const r of F) s += `<line x1="${X(r.at)}" x2="${X(r.at)}" y1="${Y(r.fence.lo)}" y2="${Y(r.fence.hi)}" stroke="#a9bfe8" stroke-width="5" stroke-linecap="round"/><circle cx="${X(r.at)}" cy="${Y(r.fence.cm)}" r="4.5" fill="#2447a8" stroke="#fff" stroke-width="1.5"/>`;
  if (F.length) { const r = F[F.length - 1], x = X(r.at); s += `<text class="n" x="${x + 9 > w - 40 ? x - 9 : x + 9}" y="${Y(r.fence.cm) + 4}" text-anchor="${x + 9 > w - 40 ? 'end' : 'start'}">${r.fence.cm} ${t.cm}</text>`; }
  $('chart').innerHTML = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${t.chartT}">${s}</svg>`;
  const rows = [...H].reverse(), list = all ? rows : rows.slice(0, 4); $('more').hidden = all || rows.length <= 4;
  $('log').replaceChildren(...list.map(r => {
    const b = el('button'); b.type = 'button'; const up = Object.values(r.cams).some(c => c.state !== 'off');
    if (stateOf(r, 'c2400') !== 'off') { const m = el('img'); m.src = shot(r, 'fence2400'); m.alt = ''; m.loading = 'lazy'; b.append(m); } else b.append(el('i'));
    const o = r.off?.velvet_off?.pct != null ? r.off.velvet_off : r.off?.field2100;
    b.append(el('b', '', `${shortOf(r.at.slice(0, 10), L)}, ${t.slot[r.slot]} ${clock(r.at)}`), el('span', '', up ? [r.fence?.cm != null ? `${t.at} ${r.fence.cm} ${t.cm}` : t.noFence, o?.pct != null ? t.grade[o.grade].toLowerCase() : null].filter(Boolean).join(', ') : [t.camOff, r.fell != null ? t.fell(`${r.fell} ${t.cm}`) : null].filter(Boolean).join(', ')));
    b.onclick = () => { shown = r.id; cams(); $('cams').scrollIntoView(); }; return b;
  }));
}
function sources() {
  const t = T[L], S = D?.sources ?? {}, row = ([n, u, s], e, c) => { const d = el('div'), a = el('a', '', n); a.href = u; a.target = '_blank'; a.rel = 'noopener'; d.append(a, el('em', c, e), el('span', '', s)); return d; };
  $('src').replaceChildren(...Object.keys(t.src).map(k => row(t.src[k], (S[k]?.ok ? t.ok : t.bad) + (S[k]?.note?.includes('/') ? ' ' + S[k].note : ''), S[k]?.ok ? '' : 'no')), row(t.yandex, t.open, 'link'));
}
// Snow in the air: thick when it is due today, light when it is not
let flakes = [], run = 0; const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
function snowfall(day) {
  const c = $('flakes'), n = calm ? 0 : day && gap(day.d, today()) <= 1 ? Math.min(150, 40 + day.cm * 8) : 24, dpr = Math.min(2, devicePixelRatio || 1), g = c.getContext('2d'), r = Math.random;
  const w = c.clientWidth, h = c.clientHeight; c.width = w * dpr; c.height = h * dpr; flakes = Array.from({ length: n }, () => { const z = r(); return { x: r() * w, y: r() * h, s: 1 + z * z * 3, v: 26 + z * 62, a: r() * 7, o: .45 + z * .5 }; });
  const id = ++run; let then = performance.now(), seen = true; new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(c);
  const draw = now => { if (id !== run) return; const dt = Math.min(.05, (now - then) / 1000); then = now;
    if (seen && !document.hidden) { g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); g.fillStyle = '#fff';
      for (const f of flakes) { f.y += f.v * dt; f.a += dt; f.x += (Math.sin(f.a) * 9 + 11) * dt; if (f.y > h) { f.y = -5; f.x = r() * w; } if (f.x > w + 5) f.x = -5; g.globalAlpha = f.o; g.beginPath(); g.arc(f.x, f.y, f.s, 0, 7); g.fill(); } }
    requestAnimationFrame(draw); }; if (n) requestAnimationFrame(draw);
}
function paint() { words(); first(); ask(); days(); cams(); history(); sources(); }
for (const b of document.querySelectorAll('[data-l]')) b.onclick = () => { L = b.dataset.l; store.set('pw-l', L); paint(); };
$('slide').oninput = e => $('cmp').style.setProperty('--x', e.target.value + '%');
$('more').onclick = () => { all = true; history(); }; $('ask').onsubmit = e => e.preventDefault();
let width = innerWidth; addEventListener('resize', () => { if (innerWidth !== width) { width = innerWidth; first(); history(); } });
if (calm) document.querySelector('video').removeAttribute('autoplay');
words(); ask();
const load = u => fetch(u + '?t=' + Math.floor(Date.now() / 300000)).then(r => { if (!r.ok) throw r.status; return r.json(); });
const [d, h] = await Promise.allSettled([load('data/latest.json'), load('data/history.json')]);
D = d.value ?? null; H = h.value ?? []; paint();
