// The words of Powder Myler. One file for the page, the cards and the Telegram bot, so that all three say the same.
export const LEVELS = [2, 5, 10, 20], LEADS = [3, 2, 1, 0], LANGS = ['ru', 'hy', 'en'];
const plural = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? b : c);
export const W = {
  ru: { cm: 'см', near: ['Сегодня', 'Завтра', 'Послезавтра'], on: ['В воскресенье', 'В понедельник', 'Во вторник', 'В среду', 'В четверг', 'В пятницу', 'В субботу'], wd: ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'],
    mon: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'], date: (n, m) => `${n} ${m}`,
    kind: { powder: 'паудер', snow: 'снег', wet: 'мокрый снег', none: 'без снега' }, dear: 'цавэ танэм', none: 'Снега пока нет', maybe: p => `шанс ${p}%`, by9: 'к 9:00', chance: p => `шанс ${p}%`,
    feel: { blown: 'сдует ветром', dry: 'сухой', dense: 'плотный', wet: 'тает' }, best: (d, p) => `Ближе всего ${d}, шанс ${p}%`, say: (w, k) => `${w} ${k}`, noData: 'Прогноз сейчас недоступен' },
  hy: { cm: 'սմ', near: ['Այսօր', 'Վաղը'], on: ['Կիրակի', 'Երկուշաբթի', 'Երեքշաբթի', 'Չորեքշաբթի', 'Հինգշաբթի', 'Ուրբաթ', 'Շաբաթ'], wd: ['կիր', 'երկ', 'երք', 'չրք', 'հնգ', 'ուրբ', 'շբթ'],
    mon: ['հունվարի', 'փետրվարի', 'մարտի', 'ապրիլի', 'մայիսի', 'հունիսի', 'հուլիսի', 'օգոստոսի', 'սեպտեմբերի', 'հոկտեմբերի', 'նոյեմբերի', 'դեկտեմբերի'], date: (n, m) => `${m} ${n}`,
    kind: { powder: 'փաուդեր', snow: 'ձյուն', wet: 'թաց ձյուն', none: 'ձյուն չկա' }, dear: 'ցավդ տանեմ', none: 'Ձյուն դեռ չկա', maybe: p => `շանսը՝ ${p}%`, by9: 'մինչև 9:00', chance: p => `շանսը՝ ${p}%`,
    feel: { blown: 'քամին կքշի', dry: 'չոր', dense: 'խիտ', wet: 'հալվում է' }, best: (d, p) => `Ամենամոտը՝ ${d}, ${p}%`, say: (w, k) => `${w} ${k}`, noData: 'Կանխատեսումն այժմ հասանելի չէ' },
  en: { cm: 'cm', near: ['today', 'tomorrow'], on: ['on Sunday', 'on Monday', 'on Tuesday', 'on Wednesday', 'on Thursday', 'on Friday', 'on Saturday'], wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    mon: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], date: (n, m) => `${m} ${n}`,
    kind: { powder: 'Powder', snow: 'Snow', wet: 'Wet snow', none: 'No snow' }, dear: 'tsavt tanem', none: 'No snow yet', maybe: p => `${p}% chance`, by9: 'by 9:00', chance: p => `${p}% chance`,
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
export function facts(x, l) { return [`${range(x, l)} ${W[l].by9}`, W[l].chance(oddsOf(x)), `${deg(x.t)}, ${feel(x, l)}`]; }
export function headline(x, today, l) {
  const w = W[l], s = w.say(whenOf(x.d, today, l), w.kind[x.kind]), sure = oddsOf(x) >= 50;
  return x.kind === 'powder' && sure ? `${s}, ${w.dear}` : sure ? s : `${s}, ${w.maybe(oddsOf(x))}`;
}
export function verdict(latest, today, l) {
  const w = W[l], f = latest?.forecast, days = (f?.days ?? []).filter(x => x.d >= today);
  if (!days.length) return { title: w.noData, facts: [], day: null };
  let x = days.find(x => x.d === f.go);
  if (!x) x = days.find(x => x.kind === 'powder' && x.p['5'] >= 50) ?? days.find(x => x.p['2'] >= 30 || x.cm >= 2);
  if (!x) { const b = days.reduce((a, b) => (b.p['2'] > a.p['2'] ? b : a)); return { title: w.none, facts: b.p['2'] ? [w.best(shortOf(b.d, l), b.p['2'])] : [], day: null }; }
  return { title: headline(x, today, l), facts: facts(x, l), day: x };
}
/** The snow of the 3 days to 9:00 of day d: what fell already plus the forecast. The page, the bot and the picture all use it. */
export function window3(latest, d) { const f = latest?.forecast, m = new Map([...(f?.days ?? []), ...(f?.past ?? [])].map(x => [x.d, x.cm])); let s = 0; for (let i = 0; i < 3; i++) s += m.get(new Date(Date.parse(d) - i * DAY).toISOString().slice(0, 10)) ?? 0; return s; }
