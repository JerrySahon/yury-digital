// The Telegram bot of yury.digital/powder. Cloudflare Worker, free plan. It only reads /start and its own buttons: free text is never run or stored.
import { W, LEVELS, LEADS, LANGS, headline, facts, verdict, yerevan, dateOf, whenOf, range, window3, fallen, steps, result } from './say.js';
import { spare } from './spare.js'; import { widget } from './widget.js';
const SITE = 'https://yury.digital/powder/', DAY = 86400000, BATCH = 40;   // a free Worker may make 50 calls in one run
const VERSION = ' 3';   // raise it to send the profile, the commands and the menu again
const T = {
  ru: { pic: 'Не видно карточку? Покажу картинкой', spare: 'Свежего замера с камер нет, это только прогноз погоды', ask: { q: 'Сегодня на Майлере был паудер?', y: 'Да, был', n: 'Нет', x: 'Не катался', ok: 'Спасибо, записал. Так прогноз станет точнее' }, ob: { q1: '<b>1 из 2. Сколько снега ждём?</b>\n\nНапишу, если за ночь обещают столько или больше', q2: '<b>2 из 2. Когда написать?</b>', how: 'Меряю снег утром и вечером. Если снега нет, молчу', e: 'Вечером накануне', m: 'Утром к 7:00', a: 'Всё: за 2 дня, вечером, утром' }, three: n => `За 3 дня ${n} см`, nowIs: 'Сейчас', undo: 'Вернуть уведомления', share: 'Позвать друга', shareText: 'Пишет, когда на Майлере паудер', open: 'Открыть склон', short: 'Напишу, когда на Майлере паудер. Прогноз, камеры, снег за 3 дня', quiet: 'Прогноз за 2–3 дня приходит без звука', lv: { 2: 'снег', 5: 'паудер', 10: 'глубокий', 20: 'снегопад' }, plus: n => `${n}+ см`, ld: { 3: 'За 3 дня', 2: 'За 2 дня', 1: 'Вечером накануне', 0: 'Утром к 7:00' }, set: (u, t) => `<b>Готово, слежу за Майлером</b>\n\nНапишу, если за ночь обещают ${u.v}+ см (${t.lv[u.v]})\nКогда: ${u.w.map(w => t.ld[w].toLowerCase()).join(', ') || 'пока никогда, выбери ниже'}`, fence: 'По камере на 2400 м снега у забора прибавилось', blind: 'Камеры сейчас недоступны, это прогноз и метеостанции', look: 'Посмотреть склон', tune: 'Настроить', now: 'Что сейчас', stop: 'Не писать мне', bye: 'Больше не пишу, настройки удалил. Вернуться можно командой /start', off: (d, r) => `<b>Отбой на ${d}</b>\nПрогноз сдулся: теперь ждём ${r}`, wait: 'Прогноз сейчас недоступен, попробуй чуть позже', say: { start: 'Подписаться', now: 'Когда ехать', settings: 'Уровень снега и время', stop: 'Не писать мне' }, about: 'Пишу, когда на Майлере будет паудер. Сам выбираешь, сколько сантиметров ждать и за сколько предупредить. Замеры по веб-камерам дважды в день' },
  hy: { pic: 'Քարտը չի՞ երևում։ Ցույց տալ նկարով', spare: 'Տեսախցիկներից թարմ չափում չկա, սա միայն եղանակի կանխատեսում է', ask: { q: 'Այսօր Մայլեռում փաուդեր կա՞ր', y: 'Այո, կար', n: 'Ոչ', x: 'Չեմ սահել', ok: 'Շնորհակալություն, գրանցեցի։ Այդպես կանխատեսումն ավելի ճշգրիտ կդառնա' }, ob: { q1: '<b>1/2. Որքա՞ն ձյան ենք սպասում</b>\n\nԿգրեմ, եթե գիշերը սպասվի այսքան կամ ավելի', q2: '<b>2/2. Ե՞րբ գրել</b>', how: 'Ձյունը չափում եմ առավոտյան և երեկոյան։ Եթե ձյուն չկա, լռում եմ', e: 'Նախորդ երեկոյան', m: 'Առավոտյան 7:00-ին', a: 'Բոլորը՝ 2 օր առաջ, երեկոյան, առավոտյան' }, three: n => `3 օրում՝ ${n} սմ`, nowIs: 'Հիմա', undo: 'Վերադարձնել ծանուցումները', share: 'Կանչել ընկերոջը', shareText: 'Գրում է, երբ Մայլեռում փաուդեր է', open: 'Բացել լանջը', short: 'Կգրեմ, երբ Մայլեռում փաուդեր լինի։ Կանխատեսում, տեսախցիկներ, 3 օրվա ձյունը', quiet: '2–3 օր առաջվա կանխատեսումը գալիս է առանց ձայնի', lv: { 2: 'ձյուն', 5: 'փաուդեր', 10: 'խոր', 20: 'բուք' }, plus: n => `${n}+ սմ`, ld: { 3: '3 օր առաջ', 2: '2 օր առաջ', 1: 'Նախորդ երեկոյան', 0: 'Առավոտյան 7:00-ին' }, set: (u, t) => `<b>Պատրաստ է, հետևում եմ Մայլեռին</b>\n\nԿգրեմ, եթե գիշերը սպասվի ${u.v}+ սմ (${t.lv[u.v]})\nԵրբ՝ ${u.w.map(w => t.ld[w].toLowerCase()).join(', ') || 'դեռ երբեք, ընտրիր ներքևում'}`, fence: 'Տեսախցիկով երևում է, որ 2400 մ-ում, ցանկապատի մոտ ձյունն ավելացել է', blind: 'Տեսախցիկներն այժմ հասանելի չեն, սա կանխատեսում է և եղանակային կայաններ', look: 'Տեսնել լանջը', tune: 'Կարգավորել', now: 'Ինչ կա հիմա', stop: 'Այլևս չգրել', bye: 'Այլևս չեմ գրի, կարգավորումները ջնջված են։ Վերադառնալու համար՝ /start', off: (d, r) => `<b>${d}. չեղարկվում է</b>\nԿանխատեսումը թուլացել է, հիմա սպասվում է ${r}`, wait: 'Կանխատեսումն այժմ հասանելի չէ, փորձիր մի փոքր ուշ', say: { start: 'Բաժանորդագրվել', now: 'Երբ գնալ', settings: 'Ձյան մակարդակ և ժամ', stop: 'Այլևս չգրել' }, about: 'Գրում եմ, երբ Մայլեռում փաուդեր է սպասվում։ Ինքդ ես ընտրում, թե քանի սանտիմետր և որքան շուտ' },
  en: { pic: 'No card here? Show a picture', spare: 'There is no fresh measurement from the cameras, this is only the weather forecast', ask: { q: 'Was there powder at Myler today?', y: 'Yes', n: 'No', x: 'I did not ride', ok: 'Thank you, noted. This makes the forecast more exact' }, ob: { q1: '<b>1 of 2. How much snow are you waiting for?</b>\n\nI will write if a night should bring this much or more', q2: '<b>2 of 2. When should I write?</b>', how: 'I measure the snow every morning and evening. No snow, no messages', e: 'The evening before', m: 'That morning by 7:00', a: 'All: 2 days ahead, evening, morning' }, three: n => `${n} cm in 3 days`, nowIs: 'Now', undo: 'Bring alerts back', share: 'Invite a friend', shareText: 'It writes when there is powder at Myler', open: 'Open the slope', short: 'I write when there is powder at Myler. Forecast, cameras, snow of 3 days', quiet: 'Alerts 2 to 3 days ahead come without sound', lv: { 2: 'snow', 5: 'powder', 10: 'deep', 20: 'storm' }, plus: n => `${n}+ cm`, ld: { 3: '3 days ahead', 2: '2 days ahead', 1: 'The evening before', 0: 'That morning by 7:00' }, set: (u, t) => `<b>Done, I am watching Myler</b>\n\nI will write if a night should bring ${u.v}+ cm (${t.lv[u.v]})\nWhen: ${u.w.map(w => t.ld[w].toLowerCase()).join(', ') || 'never yet, pick below'}`, fence: 'The camera at 2400 m shows more snow at the fence', blind: 'The cameras are down now, this is the forecast and the weather stations', look: 'See the slope', tune: 'Settings', now: 'What is it like now', stop: 'Stop writing to me', bye: 'I will not write any more and your settings are deleted. /start brings me back', off: (d, r) => `<b>${d} is off</b>\nThe forecast faded: now ${r}`, wait: 'The forecast is not available now, try a bit later', say: { start: 'Subscribe', now: 'When to go', settings: 'Snow level and time', stop: 'Stop writing to me' }, about: 'I write when powder is coming to Myler. You pick how many centimetres and how early. Measured on the webcams twice a day' },
};
const code = u => `v${u.v}_w${u.w.join('') || 'x'}_${u.l}`;
export const parse = s => { const m = /^v(\d{1,2})_w([0-3]{1,4}|x)_(ru|hy|en)$/.exec(s ?? ''); if (!m || !LEVELS.includes(+m[1])) return null; return { v: +m[1], w: LEADS.filter(n => m[2].includes(String(n))), l: m[3] }; };

const app = l => ({ url: `${SITE}?l=${l}` }), share = l => ({ text: T[l].share, url: `https://t.me/share/url?url=${encodeURIComponent('https://t.me/myler_powder_bot')}&text=${encodeURIComponent(T[l].shareText)}` });
export function keyboard(u) {
  const t = T[u.l], b = (on, text, next) => ({ text: (on ? '✓ ' : '') + text, callback_data: 's:' + code(next), ...(on && { style: 'primary' }) }), flip = n => ({ ...u, w: LEADS.filter(x => (x === n) !== u.w.includes(x)) }), lead = n => b(u.w.includes(n), t.ld[n], flip(n));
  return { inline_keyboard: [LEVELS.map(v => b(v === u.v, t.plus(v), { ...u, v })), [lead(3), lead(2)], [lead(1), lead(0)], ['en', 'hy', 'ru'].map(l => b(l === u.l, { ru: 'Русский', hy: 'Հայերեն', en: 'English' }[l], { ...u, l })), [{ text: t.now, callback_data: 'now', style: 'success' }], [share(u.l), { text: t.stop, callback_data: 'stop', style: 'danger' }]] };
}
/** The first meeting: language, how much snow, when. One tap a step, all in one message. */
export function step(n, u) {
  const o = T[u.l].ob, b = (text, k, next) => ({ text, callback_data: `o${k}:` + code(next) });
  if (n === 0) return { text: '<b>Powder Myler</b>\n\nI write when powder is coming to Myler\nԳրում եմ, երբ Մայլեռում փաուդեր է սպասվում\nПишу, когда на Майлере будет паудер', reply_markup: { inline_keyboard: [[['en', 'English'], ['hy', 'Հայերեն'], ['ru', 'Русский']].map(([l, x]) => b(x, 1, { ...u, l }))] } };
  if (n === 1) return { text: o.q1, reply_markup: { inline_keyboard: [LEVELS.slice(0, 2), LEVELS.slice(2)].map(r => r.map(v => ({ ...b(`${T[u.l].plus(v)} · ${T[u.l].lv[v]}`, 2, { ...u, v }), ...(v === 5 && { style: 'primary' }) }))) } };
  return { text: o.q2, reply_markup: { inline_keyboard: [[{ ...b(o.a, 3, { ...u, w: [2, 1, 0] }), style: 'primary' }], [b(o.e, 3, { ...u, w: [1] }), b(o.m, 3, { ...u, w: [0] })]] } };
}
/** What a rider gets from one measurement. Evening: 1 to 3 days ahead. Morning: today. Gone after a warning: a call-off. */
export function due(u, D, today) {
  const days = D?.forecast?.days ?? [], at = n => days.find(x => x.d === new Date(Date.parse(today) + n * DAY).toISOString().slice(0, 10)), sent = u.s ?? {}, out = [], here = fallen(D, today, 0);
  if (D?.slot !== 'evening' && D?.slot !== 'morning') return out;
  for (const w of D.slot === 'evening' ? [1, 2, 3] : [0]) {
    const f = at(w), x = w === 0 && here && here.cm >= (f?.cm ?? 0) ? here : f; if (!x) continue; const p = x.p[u.v] ?? 0;
    if (u.w.includes(w) && p >= (w >= 2 ? 40 : 50) && !(sent[x.d] <= w)) out.push({ type: 'go', x, w });
    else if (w <= 1 && sent[x.d] >= 1 && p <= 20) out.push({ type: 'off', x, w });
  }
  if (D.slot === 'evening' && here && here.cm >= u.v && u.w.some(w => w <= 1) && !(today in sent)) out.unshift({ type: 'go', x: here, w: 0 });   // the forecast missed it, the camera did not: say it the same evening
  return out.some(o => o.type === 'go' && o.w <= 1) ? out.filter(o => o.w <= 1) : out;   // in a long storm one message an evening: tomorrow. The later day gets its own evening
}
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
/** How it was counted, folded: one tap opens the checks. */
function why(D, x, l) {
  if (D.spare) return ''; const mark = ok => ok ? '✅' : ok === null ? '🗺' : '▫️';
  return `\n\n<blockquote expandable><b>${W[l].step.h}</b>\n${steps(D, l, x).map(([n, s, ok, url]) => `${mark(ok)} ${url ? `<a href="${esc(url)}">${n}</a>` : n}: ${esc(s)}`).join('\n')}${x.seen && x.d === D.at?.slice(0, 10) ? '\n' + esc(result(D, l)) : ''}</blockquote>`;
}
export function message(u, D, x, today) {
  const t = T[u.l], sum = Math.round(window3(D, x.d < today ? today : x.d)), up = Object.values(D.cams ?? {}).some(c => c.state !== 'off');
  return { photo: `${SITE}s/c/${u.l === 'ru' ? '' : u.l + '/'}${String(Math.min(45, sum)).padStart(2, '0')}.jpg`, caption: `<b>${headline(x, today, u.l)}</b>\n${facts(x, u.l).join(' · ')}\n${t.three(sum)}${D.spare ? '\n\n' + t.spare : up ? '' : '\n\n' + t.blind}${why(D, x, u.l)}`, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: t.open, web_app: app(u.l), style: 'primary' }], [{ text: t.tune, callback_data: 'tune' }, share(u.l)]] } };
}

/** The live card: the same words as the caption, so that the push, the chat list and an old app say it all. */
export function card(u, D, x, today) {
  const t = T[u.l], sum = Math.round(window3(D, today)), title = x ? headline(x, today, u.l) : W[u.l].none;
  return { html: widget(D, u.l, x, today), caption: `<b>${title}</b>\n${x ? facts(x, u.l).join(' · ') + '\n' : ''}${t.three(sum)}${D.spare ? '\n\n' + t.spare : ''}`, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: t.tune, callback_data: 'tune' }, share(u.l)], [{ text: t.pic, callback_data: 'pic' }]] } };
}
async function tg(env, method, body) {
  const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }), j = await r.json().catch(() => ({}));
  return { ok: !!j.ok, code: j.error_code ?? r.status, result: j.result, wait: j.parameters?.retry_after, why: j.description };
}
const FIRE = '5104841245755180586';   // Telegram's own flame effect, private chats only
async function post(env, chat_id, m, { fire = false, silent = false } = {}) {
  const base = { chat_id, disable_notification: silent }; let r = await tg(env, 'sendPhoto', { ...base, ...m, ...(fire && { message_effect_id: FIRE }) });
  if (r.code === 400 && fire) r = await tg(env, 'sendPhoto', { ...base, ...m });
  if (r.code === 400) r = await tg(env, 'sendMessage', { ...base, text: m.caption, parse_mode: 'HTML', reply_markup: m.reply_markup });   // no picture for this day: the words alone
  return r;
}
const key = id => `u:${id}`, save = (env, id, u) => env.DB.put(key(id), '', { metadata: { v: u.v, w: u.w, l: u.l, s: u.s ?? {} } });
const read = async (env, id) => (await env.DB.getWithMetadata(key(id))).metadata, latest = async () => { const r = await fetch(`${SITE}data/latest.json?t=${Math.floor(Date.now() / 60000)}`); return r.ok ? r.json() : null; };
/** The newest there is: the page's measurement, or our own forecast if that one is older than half a day. */
const fresh = async env => { const D = await latest().catch(() => null); if (D && Date.now() - Date.parse(D.at) < 14 * 3600000) return D; const s = await env.DB.get('spare', 'json'); if (s && Date.now() - Date.parse(s.at) < 14 * 3600000) return s; return spare(new Date(Date.now() + 144e5).getUTCHours() < 13 ? 'morning' : 'evening').catch(() => D); };
const secret = async env => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('powder:' + env.BOT_TOKEN)))].map(b => b.toString(16).padStart(2, '0')).join('');

async function update(env, up) {
  const q = up.callback_query, m = up.message, chat = (q?.message ?? m)?.chat; if (!chat || chat.type !== 'private') return;
  const id = chat.id, old = await read(env, id), base = old ?? { v: 5, w: [2, 1, 0], l: 'en', s: {} };
  const settings = (u, head = '') => ({ text: head + T[u.l].set(u, T[u.l]) + (u.w.some(w => w >= 2) ? `\n\n${T[u.l].quiet}` : ''), link_preview_options: { is_disabled: true }, parse_mode: 'HTML', reply_markup: keyboard(u) });
  const now = async (u, live = true) => { await tg(env, 'sendChatAction', { chat_id: id, action: 'upload_photo' }); const D = await fresh(env), v = D && verdict(D, yerevan(), u.l); if (!D?.forecast) return tg(env, 'sendMessage', { chat_id: id, text: T[u.l].wait }); if (live && !(await env.DB.get('nowidget'))) { const r = await tg(env, 'sendWidget', { chat_id: id, ...card(u, D, v.day, yerevan()), ...(v.day?.kind === 'powder' && { message_effect_id: FIRE }) }); if (r.ok) return r; console.log('widget', r.code, r.why);
      if (/NOT_ALLOWED/.test(r.why)) await env.DB.put('nowidget', '1', { expirationTtl: 6 * 3600 }); }   // since November 2026 Telegram refuses widgets from ordinary bots: do not ask on every tap, look again in 6 hours
    return v.day ? post(env, id, message(u, D, v.day, yerevan()), { fire: v.day.kind === 'powder' }) : tg(env, 'sendMessage', { chat_id: id, text: [`<b>${v.title}</b>`, ...v.facts].join('\n'), parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: T[u.l].open, web_app: app(u.l), style: 'primary' }], [{ text: T[u.l].tune, callback_data: 'tune' }]] } }); };
  const stop = async () => { await env.DB.delete(key(id)); await tg(env, 'sendMessage', { chat_id: id, text: T[base.l].bye, reply_markup: { inline_keyboard: [[{ text: T[base.l].undo, callback_data: 's:' + code(base), style: 'primary' }]] } }); };
  // the last step: what was chosen, how it works, and the snow of today
  const done = async u => { const D = await fresh(env), v = D?.forecast && verdict(D, yerevan(), u.l), t = T[u.l]; return { text: `${t.set(u, t)}\n\n${t.ob.how}${v ? `\n\n<blockquote><b>${t.nowIs}</b>: ${v.title}. ${t.three(Math.round(window3(D, yerevan())))}</blockquote>` : ''}`, parse_mode: 'HTML', link_preview_options: { is_disabled: true }, reply_markup: { inline_keyboard: [[{ text: t.now, callback_data: 'now', style: 'primary' }], [{ text: t.tune, callback_data: 'tune' }, share(u.l)]] } }; };
  if (q) {
    const said = /^a:(\d{4}-\d\d-\d\d):([ynx])$/.exec(q.data ?? '');
    if (said) { if (Math.abs(gapDays(said[1])) <= 3) { await env.DB.put(`a:${said[1]}:${await mark(env, id)}`, '', { metadata: said[2], expirationTtl: 30 * 86400 }); await tg(env, 'editMessageText', { chat_id: id, message_id: q.message.message_id, text: `${T[base.l].ask.q} ${T[base.l].ask[said[2]]}\n\n${T[base.l].ask.ok}` }); } return tg(env, 'answerCallbackQuery', { callback_query_id: q.id }); }
    const ob = /^o([1-3]):(.+)$/.exec(q.data ?? ''), pick = ob && parse(ob[2]);
    if (pick) { const u = { ...pick, s: old?.s ?? {} }; await Promise.all([save(env, id, u), tg(env, 'editMessageText', { chat_id: id, message_id: q.message.message_id, parse_mode: 'HTML', ...(ob[1] === '3' ? await done(u) : step(+ob[1], u)) })]); return tg(env, 'answerCallbackQuery', { callback_query_id: q.id }); }
    const set = q.data?.startsWith('s:') && parse(q.data.slice(2));
    if (set) { const u = { ...set, s: old?.s ?? {} }; await Promise.all([save(env, id, u), tg(env, 'editMessageText', { chat_id: id, message_id: q.message.message_id, ...settings(u) })]); }
    else if (q.data === 'tune') await tg(env, 'sendMessage', { chat_id: id, ...settings(base) });
    else if (q.data === 'now') await now(base); else if (q.data === 'pic') await now(base, false);
    else if (q.data === 'stop') await stop();
    return tg(env, 'answerCallbackQuery', { callback_query_id: q.id });
  }
  const [cmd, arg] = (m.text ?? '').split(/\s+/);
  if (cmd === '/stop') return stop();
  if (cmd === '/now') return now(base);
  if (cmd !== '/start') return tg(env, 'sendMessage', { chat_id: id, ...settings(base) });
  const picked = parse(arg), u = { ...base, ...picked };   // the page sends the choice along: ?start=v5_w210_ru, then nothing is asked twice
  await save(env, id, u);                                  // alerts work from the first tap, even if the questions are left half way
  if (picked) await tg(env, 'setMessageReaction', { chat_id: id, message_id: m.message_id, reaction: [{ type: 'emoji', emoji: '🔥' }] });
  return tg(env, 'sendMessage', { chat_id: id, parse_mode: 'HTML', ...(picked ? await done(u) : step(0, u)) });
}

const gapDays = d => (Date.parse(yerevan()) - Date.parse(d)) / DAY;
/** An answer is kept under a mark, not under the person's id: enough for one vote each. */
const mark = async (env, id) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`vote:${env.BOT_TOKEN}:${id}`)))].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');

/** What to tell now. If the measurement has not come by 7:05 or 20:30, the Worker takes the forecast itself: silence must mean no snow. */
export async function current(env, now = Date.now()) {
  const D = await latest().catch(() => null), y = new Date(now + 4 * 3600000), m = y.getUTCHours() * 60 + y.getUTCMinutes(), slot = m >= 425 && m < 600 ? 'morning' : m >= 1230 && m < 1380 ? 'evening' : null;
  if (!slot) return D; const want = `${y.toISOString().slice(0, 10)}-${slot}`; if (D?.id === want && D.forecast) return D;
  const kept = await env.DB.get('spare', 'json'); if (kept?.id === want) return kept;
  try { const s = await spare(slot, now); await env.DB.put('spare', JSON.stringify(s)); console.log('spare forecast', want); return s; } catch (e) { console.log('spare', e.message); return D; }
}
/** From 18:00 on a day that we called: one silent question to those who got the call. The next noon the answers become one line of the score. */
export async function askDay(env, now = Date.now()) {
  const y = new Date(now + 4 * 3600000), h = y.getUTCHours(), today = y.toISOString().slice(0, 10), job = (await env.DB.get('ask', 'json')) ?? {};
  if (job.d && job.d < today && !job.summed && h >= 12) {
    const c = { y: 0, n: 0, x: 0 }; let cursor; do { const p = await env.DB.list({ prefix: `a:${job.d}:`, cursor }); for (const k of p.keys) if (k.metadata in c) c[k.metadata]++; cursor = p.list_complete ? null : p.cursor; } while (cursor);
    if (job.asked) { const all = (await env.DB.get('score', 'json')) ?? []; await env.DB.put('score', JSON.stringify([...all.filter(x => x.d !== job.d), { d: job.d, cm: job.cm, asked: job.asked, yes: c.y, no: c.n, away: c.x }].slice(-200))); }
    await env.DB.put('ask', JSON.stringify({ ...job, summed: true })); return 0;
  }
  if (h < 18 || h >= 21 || (job.d === today && job.done)) return 0;
  const go = job.d === today ? job : { d: today, asked: 0, cm: await (async () => { const D = await fresh(env); return [...(D?.forecast?.past ?? []), ...(D?.forecast?.days ?? [])].find(x => x.d === today)?.cm ?? null; })() };
  const page = await env.DB.list({ prefix: 'u:', limit: BATCH / 2, cursor: go.cursor }); let n = 0;
  for (const { name, metadata: u } of page.keys) {
    if (!(u?.s?.[today] === 0 || u?.s?.[today] === 1)) continue; const t = T[u.l].ask, id = +name.slice(2), b = k => ({ text: t[k], callback_data: `a:${today}:${k}` });
    const r = await tg(env, 'sendMessage', { chat_id: id, text: t.q, disable_notification: true, reply_markup: { inline_keyboard: [[b('y'), b('n')], [b('x')]] } });
    if (r.code === 403) await env.DB.delete(name); else if (r.ok) { n++; await save(env, id, { ...u, s: { ...u.s, [today]: -1 } }); }   // -1: called and asked
  }
  await env.DB.put('ask', JSON.stringify({ d: today, cm: go.cm, asked: go.asked + n, ...(page.list_complete ? { done: true } : { cursor: page.cursor }) })); return n;
}
/** Every 2 minutes: is there a new measurement? Then 40 riders a run, so that the free plan carries it. */
export async function deliver(env, today = yerevan(), given) {
  const D = given ?? await latest(); if (!D) return 0;
  const job = (await env.DB.get('job', 'json')) ?? {}; if (job.id === D.id && job.done) return 0;
  if (Date.now() - Date.parse(D.at) > 6 * 3600000) { if (job.id !== D.id) await env.DB.put('job', JSON.stringify({ id: D.id, done: true })); return 0; }   // old news wakes nobody
  const page = await env.DB.list({ prefix: 'u:', limit: BATCH / 2, cursor: job.id === D.id ? job.cursor : undefined }); let n = 0;
  for (const { name, metadata: u } of page.keys) {
    if (!u) continue; const id = +name.slice(2), list = due(u, D, today).slice(0, 2); if (!list.length) continue;
    const s = Object.fromEntries(Object.entries(u.s ?? {}).filter(([d]) => d >= today)); let gone = false, hit = false;
    for (const { type, x, w } of list) {
      const t = T[u.l], r = type === 'go' ? await post(env, id, message(u, D, x, today), { fire: w <= 1 && x.kind === 'powder', silent: w >= 2 }) : await tg(env, 'sendMessage', { chat_id: id, text: t.off(dateOf(x.d, u.l), x.cm < .5 ? '0' : range(x, u.l)), parse_mode: 'HTML' });
      if (r.code === 403) { gone = true; break; } if (r.ok) { hit = true; n++; if (type === 'go') s[x.d] = w; else delete s[x.d]; }
    }
    if (gone) await env.DB.delete(name); else if (hit) await save(env, id, { ...u, s });
  }
  await env.DB.put('job', JSON.stringify(page.list_complete ? { id: D.id, done: true } : { id: D.id, cursor: page.cursor })); return n;
}
async function setup(env, origin) {
  const me = await tg(env, 'getMe', {}); if (!me.ok) return 'The bot token is wrong or missing';
  if ((await env.DB.get('hook')) !== origin + me.result.username + VERSION) {
    const r = await tg(env, 'setWebhook', { url: origin + '/hook', secret_token: await secret(env), allowed_updates: ['message', 'callback_query'], drop_pending_updates: false }); if (!r.ok) return 'Telegram refused the webhook';
    for (const l of LANGS) { const x = l === 'en' ? {} : { language_code: l }; await tg(env, 'setMyCommands', { commands: Object.entries(T[l].say).map(([command, description]) => ({ command, description })), ...x }); await tg(env, 'setMyName', { name: { ru: 'Паудер Майлер', hy: 'Փաուդեր Մայլեռ', en: 'Powder Myler' }[l], ...x }); await tg(env, 'setMyDescription', { description: T[l].about, ...x }); await tg(env, 'setMyShortDescription', { short_description: T[l].short, ...x }); }
    await tg(env, 'setChatMenuButton', { menu_button: { type: 'web_app', text: 'Myler', web_app: { url: SITE } } });
    const pic = await fetch(SITE + 'i/avatar.jpg').catch(() => null); if (pic?.ok) { const f = new FormData(); f.set('photo', JSON.stringify({ type: 'static', photo: 'attach://a' })); f.set('a', await pic.blob(), 'a.jpg'); await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/setMyProfilePhoto`, { method: 'POST', body: f }).catch(() => {}); }
    await env.DB.put('hook', origin + me.result.username + VERSION);
  }
  return `@${me.result.username} is up: https://t.me/${me.result.username}`;
}
export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (req.method === 'POST' && url.pathname === '/hook') {
      if (req.headers.get('x-telegram-bot-api-secret-token') !== await secret(env)) return new Response('no', { status: 403 });
      const up = await req.json(); ctx.waitUntil(update(env, up).catch(e => console.log('update', e.message))); return new Response('ok');
    }
    if (url.pathname === '/') return new Response(env.BOT_TOKEN ? await setup(env, url.origin) : 'BOT_TOKEN is not set', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    if (url.pathname === '/spare') { const s = await spare(new Date(Date.now() + 144e5).getUTCHours() < 13 ? 'morning' : 'evening').catch(e => ({ error: e.message })); return Response.json(s, { status: s.error ? 502 : 200, headers: { 'cache-control': 'max-age=600', 'access-control-allow-origin': 'https://yury.digital' } }); }   // the page takes it when the measurement is late
    if (url.pathname === '/score') { const all = (await env.DB.get('score', 'json')) ?? []; return new Response(['Был ли паудер в дни, когда мы звали', '', ...(all.length ? all.map(x => `${x.d}: обещали ${x.cm} см. Спросили ${x.asked}: да ${x.yes}, нет ${x.no}, не катались ${x.away}`) : ['Ответов пока нет'])].join('\n'), { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'max-age=300' } }); }
    return new Response('not found', { status: 404 });
  },
  async scheduled(_, env) { if (!env.BOT_TOKEN) return; const D = await current(env); if (!(D && await deliver(env, yerevan(), D))) await askDay(env); },
};
