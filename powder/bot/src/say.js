// The words of Powder Myler. One file for the page, the cards and the Telegram bot, so that all three say the same.
export const LEVELS = [2, 5, 10, 20], LEADS = [3, 2, 1, 0], LANGS = ['ru', 'hy', 'en'];
const plural = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? b : c);
export const W = {
  ru: { cm: 'см', near: ['Сегодня', 'Завтра', 'Послезавтра'], on: ['В воскресенье', 'В понедельник', 'Во вторник', 'В среду', 'В четверг', 'В пятницу', 'В субботу'], wd: ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'],
    mon: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'], date: (n, m) => `${n} ${m}`,
    kind: { powder: 'паудер', snow: 'снег', wet: 'мокрый снег', none: 'без снега' }, dear: 'цавэ танэм', none: 'Снега пока нет', maybe: p => `шанс ${p}%`, by9: 'к 9:00', chance: p => `шанс ${p}%`,
    fell: (n, cm) => `${['Сегодня', 'Вчера'][n]} выпало ${cm} см`,
    step: { h: 'Как я считаю', fc: ['Прогноз погоды', cm => `насчитал ${cm} см`, r => `ждёт ${r}`, 'снега не ждёт'], t: ['Температура', (a, b) => a === b ? a : `от ${a} до ${b}`, 'это снег, не дождь', 'внизу снег может быть мокрым'], cam: ['Вебкамеры', cm => `у забора на 2400 м стало на ${cm} см больше`, 'у забора на 2400 м не прибавилось', 'забор сейчас не разглядеть'], dyn: ['Динамика', ['за ночь', 'за день'], 'старые следы засыпало', 'без изменений'], ya: ['Яндекс Карты', 'где снег идёт прямо сейчас'], sum: { cam: (cm, a, b) => `Итог: ${cm} см. Прогноз и камера разошлись, верю камере. У разных столбиков от ${a} до ${b} см`, same: cm => `Итог: ${cm} см. Прогноз и камера сошлись`, fc: cm => `Итог: ${cm} см. Это прогноз, камера его не подтвердила` } },
    feel: { blown: 'сдует ветром', dry: 'сухой', dense: 'плотный', wet: 'тает' }, best: (d, p) => `Ближе всего ${d}, шанс ${p}%`, say: (w, k) => `${w} ${k}`, noData: 'Прогноз сейчас недоступен' },
  hy: { cm: 'սմ', near: ['Այսօր', 'Վաղը'], on: ['Կիրակի', 'Երկուշաբթի', 'Երեքշաբթի', 'Չորեքշաբթի', 'Հինգշաբթի', 'Ուրբաթ', 'Շաբաթ'], wd: ['կիր', 'երկ', 'երք', 'չրք', 'հնգ', 'ուրբ', 'շբթ'],
    mon: ['հունվարի', 'փետրվարի', 'մարտի', 'ապրիլի', 'մայիսի', 'հունիսի', 'հուլիսի', 'օգոստոսի', 'սեպտեմբերի', 'հոկտեմբերի', 'նոյեմբերի', 'դեկտեմբերի'], date: (n, m) => `${m} ${n}`,
    kind: { powder: 'փաուդեր', snow: 'ձյուն', wet: 'թաց ձյուն', none: 'ձյուն չկա' }, dear: 'ցավդ տանեմ', none: 'Ձյուն դեռ չկա', maybe: p => `շանսը՝ ${p}%`, by9: 'մինչև 9:00', chance: p => `շանսը՝ ${p}%`,
    fell: (n, cm) => `${['Այսօր', 'Երեկ'][n]} եկել է ${cm} սմ`,
    step: { h: 'Ինչպես եմ հաշվում', fc: ['Եղանակի կանխատեսում', cm => `հաշվել է ${cm} սմ`, r => `սպասում է ${r}`, 'ձյուն չի սպասում'], t: ['Ջերմաստիճան', (a, b) => a === b ? a : `${a}-ից ${b}`, 'ձյուն է, ոչ թե անձրև', 'ներքևում ձյունը կարող է թաց լինել'], cam: ['Տեսախցիկներ', cm => `2400 մ-ի ցանկապատի մոտ ավելացել է ${cm} սմ`, '2400 մ-ի ցանկապատի մոտ չի ավելացել', 'ցանկապատն այժմ չի երևում'], dyn: ['Դինամիկա', ['գիշերը', 'ցերեկը'], 'հին հետքերը ծածկվել են', 'առանց փոփոխության'], ya: ['Yandex քարտեզ', 'որտեղ է հիմա ձյուն գալիս'], sum: { cam: (cm, a, b) => `Արդյունքը՝ ${cm} սմ։ Կանխատեսումն ու տեսախցիկը տարբերվում են, վստահում եմ տեսախցիկին։ Տարբեր սյուների մոտ՝ ${a}–${b} սմ`, same: cm => `Արդյունքը՝ ${cm} սմ։ Կանխատեսումն ու տեսախցիկը համընկնում են`, fc: cm => `Արդյունքը՝ ${cm} սմ։ Սա կանխատեսում է, տեսախցիկը չի հաստատել` } },
    feel: { blown: 'քամին կքշի', dry: 'չոր', dense: 'խիտ', wet: 'հալվում է' }, best: (d, p) => `Ամենամոտը՝ ${d}, ${p}%`, say: (w, k) => `${w} ${k}`, noData: 'Կանխատեսումն այժմ հասանելի չէ' },
  en: { cm: 'cm', near: ['today', 'tomorrow'], on: ['on Sunday', 'on Monday', 'on Tuesday', 'on Wednesday', 'on Thursday', 'on Friday', 'on Saturday'], wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    mon: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], date: (n, m) => `${m} ${n}`,
    kind: { powder: 'Powder', snow: 'Snow', wet: 'Wet snow', none: 'No snow' }, dear: 'tsavt tanem', none: 'No snow yet', maybe: p => `${p}% chance`, by9: 'by 9:00', chance: p => `${p}% chance`,
    fell: (n, cm) => `${cm} cm fell ${['today', 'yesterday'][n]}`,
    step: { h: 'How I count', fc: ['Weather forecast', cm => `counted ${cm} cm`, r => `expects ${r}`, 'expects no snow'], t: ['Temperature', (a, b) => a === b ? a : `${a} to ${b}`, 'so it is snow, not rain', 'the snow may be wet at the base'], cam: ['Webcams', cm => `${cm} cm more at the fence, 2400 m`, 'no new snow at the fence, 2400 m', 'the fence cannot be seen now'], dyn: ['Change over time', ['overnight', 'by day'], 'old tracks are buried', 'no change'], ya: ['Yandex Maps', 'where it is snowing right now'], sum: { cam: (cm, a, b) => `Result: ${cm} cm. The forecast and the camera disagree, so I trust the camera. The posts show from ${a} to ${b} cm`, same: cm => `Result: ${cm} cm. The forecast and the camera agree`, fc: cm => `Result: ${cm} cm. This is the forecast, the camera has not confirmed it` } },
    feel: { blown: 'wind-blown', dry: 'dry', dense: 'dense', wet: 'melting' }, best: (d, p) => `Closest ${d}, ${p}% chance`, say: (w, k) => `${k} ${w}`, noData: 'The forecast is not available now' },
};
export const DAY = 86400000, yerevan = (ms = Date.now()) => new Date(ms + 4 * 3600000).toISOString().slice(0, 10);
export const gap = (d, today) => Math.round((Date.parse(d) - Date.parse(today)) / DAY);
const utc = d => new Date(d + 'T00:00:00Z');
export const dateOf = (d, l) => W[l].date(utc(d).getUTCDate(), W[l].mon[utc(d).getUTCMonth()]);
export const shortOf = (d, l) => W[l].wd[utc(d).getUTCDay()] + ' ' + utc(d).getUTCDate();
export const whenOf = (d, today, l) => { const n = gap(d, today); return W[l].near[n] ?? (n < 7 && n > 0 ? W[l].on[utc(d).getUTCDay()] : dateOf(d, l)); };
export const deg = t => `${Math.round(t)}°`.replace('-', '−').replace('−0', '0');
export const range = (x, l) => { const a = Math.round(x.lo), b = Math.round(x.hi); return b < 1 ? `<1 ${W[l].cm}` : a === b ? `${a} ${W[l].cm}` : `${a}–${b} ${W[l].cm}`; };
export const feel = (x, l) => W[l].feel[x.kind === 'wet' ? 'wet' : x.g >= 50 ? 'blown' : x.t <= -4 ? 'dry' : 'dense'];
// The level that a day is judged by: powder from 5 cm, else snow from 2 cm
export const oddsOf = x => x.p[x.kind === 'powder' ? '5' : '2'];
export function facts(x, l) { if (x.seen) return [range(x, l), `${deg(x.t)}, ${feel(x, l)}`]; return [`${range(x, l)} ${W[l].by9}`, W[l].chance(oddsOf(x)), `${deg(x.t)}, ${feel(x, l)}`]; }
export function headline(x, today, l) {
  if (x.seen) return W[l].fell(Math.max(0, Math.min(1, gap(today, x.d))), Math.round(x.cm));
  const w = W[l], s = w.say(whenOf(x.d, today, l), w.kind[x.kind]), sure = oddsOf(x) >= 50;
  return x.kind === 'powder' && sure ? `${s}, ${w.dear}` : sure ? s : `${s}, ${w.maybe(oddsOf(x))}`;
}
/** What the camera measured today, or yesterday if today brought less: a day like the forecast's, but already on the ground. */
export function fallen(latest, today, back = 1) {
  const c = (latest?.forecast?.past ?? []).filter(x => x.seen && x.cm >= 5 && gap(today, x.d) >= 0 && gap(today, x.d) <= back).sort((a, b) => b.cm - a.cm)[0];
  return c ? { ...c, g: 0, kind: c.t > -1 ? 'wet' : 'powder', p: Object.fromEntries([2, 5, 10, 15, 20].map(l => [l, c.cm >= l ? 95 : 0])) } : null;
}
/** The checks, in plain words, for the page and the bot: [name, what it says, ok, link]. x: a day ahead; without it, the day that was measured. */
export const YANDEX = 'https://yandex.com/weather/en/maps/nowcast?lat=40.51&lon=44.46&z=10';
export function steps(D, l, x) {
  const t = W[l].step, c = D?.check, S = D?.stations ?? [], out = [], cm = v => `${Math.round(v)}`;
  if (x && !x.seen) out.push([t.fc[0], x.cm < .5 ? t.fc[3] : t.fc[2](range(x, l)), x.cm >= .5]); else if (c) out.push([t.fc[0], c.model < .5 ? t.fc[3] : t.fc[1](cm(c.model)), c.model >= 1]);
  if (S.length) { const v = S.map(s => s.t), cold = Math.max(...v) < 0; out.push([t.t[0], `${t.t[1](deg(Math.min(...v)), deg(Math.max(...v)))}, ${cold ? t.t[2] : t.t[3]}`, cold]); }
  if (c) { const q = c.cam, sum = [0, 0]; for (const m of q?.moves ?? []) sum[+m.at.slice(11, 13) < 13 ? 0 : 1] += m.cm;
    out.push([t.cam[0], !q ? t.cam[3] : q.cm >= 3 ? t.cam[1](cm(q.cm)) : t.cam[2], q?.cm >= 3]);
    if (q) { const g = sum.map((v, i) => v >= 2 ? `+${v} ${W[l].cm} ${t.dyn[1][i]}` : '').filter(Boolean); if (q.tracks) g.push(t.dyn[2]); out.push([t.dyn[0], g.join(', ') || t.dyn[3], g.length > 0]); } }
  out.push([t.ya[0], t.ya[1], null, YANDEX]); return out;
}
/** One line: the number, and which check it stands on. */
export function result(D, l) { const c = D?.check, t = W[l].step.sum; return !c ? '' : c.by !== 'cam' ? t.fc(Math.round(c.cm)) : Math.abs(c.cm - c.model) > Math.max(4, c.cm * .3) ? t.cam(Math.round(c.cm), c.cam.lo, c.cam.hi) : t.same(Math.round(c.cm)); }
export function verdict(latest, today, l) {
  const w = W[l], f = latest?.forecast, days = (f?.days ?? []).filter(x => x.d >= today);
  if (!days.length) return { title: w.noData, facts: [], day: null };
  let x = days.find(x => x.d === f.go); const was = fallen(latest, today);
  if (was && !(x && x.kind === 'powder' && oddsOf(x) >= 50 && gap(x.d, today) <= 1)) return { title: headline(was, today, l), facts: facts(was, l), day: was };   // snow that lies there goes before snow that may come
  if (!x) x = days.find(x => x.kind === 'powder' && x.p['5'] >= 50) ?? days.find(x => x.p['2'] >= 30 || x.cm >= 2);
  if (!x) { const b = days.reduce((a, b) => (b.p['2'] > a.p['2'] ? b : a)); return { title: w.none, facts: b.p['2'] ? [w.best(shortOf(b.d, l), b.p['2'])] : [], day: null }; }
  return { title: headline(x, today, l), facts: facts(x, l), day: x };
}
/** The snow of the 3 days to 9:00 of day d: what fell already plus the forecast. The page, the bot and the picture all use it. */
export function window3(latest, d) { const f = latest?.forecast, m = new Map([...(f?.days ?? []), ...(f?.past ?? [])].map(x => [x.d, x.cm])); let s = 0; for (let i = 0; i < 3; i++) s += m.get(new Date(Date.parse(d) - i * DAY).toISOString().slice(0, 10)) ?? 0; return s; }
