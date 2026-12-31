// The Telegram bot of yury.digital/powder. Cloudflare Worker, free plan. It only reads /start and its own buttons: free text is never run or stored.
import { LEVELS, LEADS, LANGS, headline, facts, verdict, yerevan, dateOf, whenOf, range } from './say.js';
const SITE = 'https://yury.digital/powder/', DAY = 86400000, BATCH = 40;   // a free Worker may make 50 calls in one run
const T = {
  ru: { lv: { 2: 'снег', 5: 'паудер', 10: 'глубокий', 20: 'снегопад' }, plus: n => `${n}+ см`, ld: { 3: 'За 3 дня', 2: 'За 2 дня', 1: 'Вечером накануне', 0: 'Утром к 7:00' }, set: (u, t) => `<b>Готово, слежу за Майлером</b>\n\nНапишу, если за ночь обещают ${u.v}+ см (${t.lv[u.v]})\nКогда: ${u.w.map(w => t.ld[w].toLowerCase()).join(', ') || 'пока никогда, выбери ниже'}`, fence: f => `У забора на 2400 м с 30 декабря намело ${f.cm} см, по столбикам ${Math.max(0, f.lo)}–${f.hi}`, blind: 'Камеры сейчас недоступны, это прогноз и метеостанции', look: 'Посмотреть склон', tune: 'Настроить', now: 'Что сейчас', stop: 'Не писать мне', bye: 'Больше не пишу, настройки удалил. Вернуться можно командой /start', off: (d, r) => `<b>Отбой на ${d}</b>\nПрогноз сдулся: теперь ждём ${r}`, wait: 'Прогноз сейчас недоступен, попробуй чуть позже', say: { start: 'Подписаться', now: 'Когда ехать', settings: 'Уровень снега и время', stop: 'Не писать мне' }, about: 'Пишу, когда на Майлере будет паудер. Сам выбираешь, сколько сантиметров ждать и за сколько предупредить. Замеры по веб-камерам дважды в день' },
  hy: { lv: { 2: 'ձյուն', 5: 'փաուդեր', 10: 'խոր', 20: 'բուք' }, plus: n => `${n}+ սմ`, ld: { 3: '3 օր առաջ', 2: '2 օր առաջ', 1: 'Նախորդ երեկոյան', 0: 'Առավոտյան 7:00-ին' }, set: (u, t) => `<b>Պատրաստ է, հետևում եմ Մայլեռին</b>\n\nԿգրեմ, եթե գիշերը սպասվի ${u.v}+ սմ (${t.lv[u.v]})\nԵրբ՝ ${u.w.map(w => t.ld[w].toLowerCase()).join(', ') || 'դեռ երբեք, ընտրիր ներքևում'}`, fence: f => `Ցանկապատի մոտ, 2400 մ-ում, դեկտեմբերի 30-ից կուտակվել է ${f.cm} սմ, ըստ սյուների՝ ${Math.max(0, f.lo)}–${f.hi}`, blind: 'Տեսախցիկներն այժմ հասանելի չեն, սա կանխատեսում է և եղանակային կայաններ', look: 'Տեսնել լանջը', tune: 'Կարգավորել', now: 'Ինչ կա հիմա', stop: 'Այլևս չգրել', bye: 'Այլևս չեմ գրի, կարգավորումները ջնջված են։ Վերադառնալու համար՝ /start', off: (d, r) => `<b>${d}. չեղարկվում է</b>\nԿանխատեսումը թուլացել է, հիմա սպասվում է ${r}`, wait: 'Կանխատեսումն այժմ հասանելի չէ, փորձիր մի փոքր ուշ', say: { start: 'Բաժանորդագրվել', now: 'Երբ գնալ', settings: 'Ձյան մակարդակ և ժամ', stop: 'Այլևս չգրել' }, about: 'Գրում եմ, երբ Մայլեռում փաուդեր է սպասվում։ Ինքդ ես ընտրում, թե քանի սանտիմետր և որքան շուտ' },
  en: { lv: { 2: 'snow', 5: 'powder', 10: 'deep', 20: 'storm' }, plus: n => `${n}+ cm`, ld: { 3: '3 days ahead', 2: '2 days ahead', 1: 'The evening before', 0: 'That morning by 7:00' }, set: (u, t) => `<b>Done, I am watching Myler</b>\n\nI will write if a night should bring ${u.v}+ cm (${t.lv[u.v]})\nWhen: ${u.w.map(w => t.ld[w].toLowerCase()).join(', ') || 'never yet, pick below'}`, fence: f => `${f.cm} cm built up at the fence, 2400 m, since 30 December, ${Math.max(0, f.lo)} to ${f.hi} by post`, blind: 'The cameras are down now, this is the forecast and the weather stations', look: 'See the slope', tune: 'Settings', now: 'What is it like now', stop: 'Stop writing to me', bye: 'I will not write any more and your settings are deleted. /start brings me back', off: (d, r) => `<b>${d} is off</b>\nThe forecast faded: now ${r}`, wait: 'The forecast is not available now, try a bit later', say: { start: 'Subscribe', now: 'When to go', settings: 'Snow level and time', stop: 'Stop writing to me' }, about: 'I write when powder is coming to Myler. You pick how many centimetres and how early. Measured on the webcams twice a day' },
};
const code = u => `v${u.v}_w${u.w.join('') || 'x'}_${u.l}`;
export const parse = s => { const m = /^v(\d{1,2})_w([0-3]{1,4}|x)_(ru|hy|en)$/.exec(s ?? ''); if (!m || !LEVELS.includes(+m[1])) return null; return { v: +m[1], w: LEADS.filter(n => m[2].includes(String(n))), l: m[3] }; };

export function keyboard(u) {
  const t = T[u.l], b = (on, text, next) => ({ text: (on ? '✓ ' : '') + text, callback_data: 's:' + code(next) }), flip = n => ({ ...u, w: LEADS.filter(x => (x === n) !== u.w.includes(x)) }), lead = n => b(u.w.includes(n), t.ld[n], flip(n));
  return { inline_keyboard: [LEVELS.map(v => b(v === u.v, t.plus(v), { ...u, v })), [lead(3), lead(2)], [lead(1), lead(0)], LANGS.map(l => b(l === u.l, { ru: 'Русский', hy: 'Հայերեն', en: 'English' }[l], { ...u, l })), [{ text: t.now, callback_data: 'now' }, { text: t.stop, callback_data: 'stop' }]] };
}
/** What a rider gets from one measurement. Evening: 1 to 3 days ahead. Morning: today. Gone after a warning: a call-off. */
export function due(u, D, today) {
  const days = D?.forecast?.days ?? [], at = n => days.find(x => x.d === new Date(Date.parse(today) + n * DAY).toISOString().slice(0, 10)), sent = u.s ?? {}, out = [];
  if (D?.slot !== 'evening' && D?.slot !== 'morning') return out;
  for (const w of D.slot === 'evening' ? [1, 2, 3] : [0]) {
    const x = at(w); if (!x) continue; const p = x.p[u.v] ?? 0;
    if (u.w.includes(w) && p >= (w >= 2 ? 40 : 50) && !(sent[x.d] <= w)) out.push({ type: 'go', x, w });
    else if (w <= 1 && sent[x.d] >= 1 && p <= 20) out.push({ type: 'off', x, w });
  }
  return out;
}
export function message(u, D, x, today) {
  const t = T[u.l], lines = [`<b>${headline(x, today, u.l)}</b>`, facts(x, u.l).join(' · ')], up = Object.values(D.cams ?? {}).some(c => c.state !== 'off');
  if (!up) lines.push('', t.blind); else if (D.fence?.cm >= 2) lines.push('', t.fence(D.fence));
  return { photo: `${SITE}data/cards/${x.d}-${u.l}.jpg?v=${D.id}`, caption: lines.join('\n'), parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: t.look, url: `${SITE}?l=${u.l}#cams` }, { text: t.tune, callback_data: 'tune' }]] } };
}

async function tg(env, method, body) {
  const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }), j = await r.json().catch(() => ({}));
  return { ok: !!j.ok, code: j.error_code ?? r.status, result: j.result, wait: j.parameters?.retry_after };
}
async function post(env, chat_id, m) {
  let r = await tg(env, 'sendPhoto', { chat_id, ...m });
  if (r.code === 400) r = await tg(env, 'sendMessage', { chat_id, text: m.caption, parse_mode: 'HTML', reply_markup: m.reply_markup });   // no card for this day: the words alone
  return r;
}
const key = id => `u:${id}`, save = (env, id, u) => env.DB.put(key(id), '', { metadata: { v: u.v, w: u.w, l: u.l, s: u.s ?? {} } });
const read = async (env, id) => (await env.DB.getWithMetadata(key(id))).metadata, latest = async () => { const r = await fetch(`${SITE}data/latest.json?t=${Math.floor(Date.now() / 60000)}`); return r.ok ? r.json() : null; };
const secret = async env => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('powder:' + env.BOT_TOKEN)))].map(b => b.toString(16).padStart(2, '0')).join('');

async function update(env, up) {
  const q = up.callback_query, m = up.message, chat = (q?.message ?? m)?.chat; if (!chat || chat.type !== 'private') return;
  const id = chat.id, old = await read(env, id), own = (q ?? m).from?.language_code?.slice(0, 2), base = old ?? { v: 5, w: [2, 1, 0], l: own === 'hy' ? 'hy' : ['ru', 'be', 'uk', 'kk'].includes(own) ? 'ru' : 'en', s: {} };
  const settings = u => ({ text: T[u.l].set(u, T[u.l]), parse_mode: 'HTML', reply_markup: keyboard(u) });
  const now = async u => { const D = await latest(), v = D && verdict(D, yerevan(), u.l); if (!D?.forecast) return tg(env, 'sendMessage', { chat_id: id, text: T[u.l].wait }); return v.day ? post(env, id, message(u, D, v.day, yerevan())) : tg(env, 'sendMessage', { chat_id: id, text: [`<b>${v.title}</b>`, ...v.facts].join('\n'), parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: T[u.l].look, url: `${SITE}?l=${u.l}#cams` }, { text: T[u.l].tune, callback_data: 'tune' }]] } }); };
  const stop = async () => { await env.DB.delete(key(id)); await tg(env, 'sendMessage', { chat_id: id, text: T[base.l].bye }); };
  if (q) {
    const set = q.data?.startsWith('s:') && parse(q.data.slice(2));
    if (set) { const u = { ...set, s: old?.s ?? {} }; await Promise.all([save(env, id, u), tg(env, 'editMessageText', { chat_id: id, message_id: q.message.message_id, ...settings(u) })]); }
    else if (q.data === 'tune') await tg(env, 'sendMessage', { chat_id: id, ...settings(base) });
    else if (q.data === 'now') await now(base);
    else if (q.data === 'stop') await stop();
    return tg(env, 'answerCallbackQuery', { callback_query_id: q.id });
  }
  const [cmd, arg] = (m.text ?? '').split(/\s+/);
  if (cmd === '/stop') return stop();
  if (cmd === '/now') return now(base);
  const u = { ...base, ...(cmd === '/start' && parse(arg)) };   // the page sends the choice along: ?start=v5_w210_ru
  if (cmd === '/start') await save(env, id, u);
  return tg(env, 'sendMessage', { chat_id: id, ...settings(u) });
}

/** Every 2 minutes: is there a new measurement? Then 40 riders a run, so that the free plan carries it. */
export async function deliver(env, today = yerevan()) {
  const D = await latest(); if (!D) return 0;
  const job = (await env.DB.get('job', 'json')) ?? {}; if (job.id === D.id && job.done) return 0;
  if (Date.now() - Date.parse(D.at) > 6 * 3600000) { if (job.id !== D.id) await env.DB.put('job', JSON.stringify({ id: D.id, done: true })); return 0; }   // old news wakes nobody
  const page = await env.DB.list({ prefix: 'u:', limit: BATCH / 2, cursor: job.id === D.id ? job.cursor : undefined }); let n = 0;
  for (const { name, metadata: u } of page.keys) {
    if (!u) continue; const id = +name.slice(2), list = due(u, D, today).slice(0, 2); if (!list.length) continue;
    const s = Object.fromEntries(Object.entries(u.s ?? {}).filter(([d]) => d >= today)); let gone = false, hit = false;
    for (const { type, x, w } of list) {
      const t = T[u.l], r = type === 'go' ? await post(env, id, message(u, D, x, today)) : await tg(env, 'sendMessage', { chat_id: id, text: t.off(dateOf(x.d, u.l), x.cm < .5 ? '0' : range(x, u.l)), parse_mode: 'HTML' });
      if (r.code === 403) { gone = true; break; } if (r.ok) { hit = true; n++; if (type === 'go') s[x.d] = w; else delete s[x.d]; }
    }
    if (gone) await env.DB.delete(name); else if (hit) await save(env, id, { ...u, s });
  }
  await env.DB.put('job', JSON.stringify(page.list_complete ? { id: D.id, done: true } : { id: D.id, cursor: page.cursor })); return n;
}
async function setup(env, origin) {
  const me = await tg(env, 'getMe', {}); if (!me.ok) return 'The bot token is wrong or missing';
  if ((await env.DB.get('hook')) !== origin + me.result.username) {
    const r = await tg(env, 'setWebhook', { url: origin + '/hook', secret_token: await secret(env), allowed_updates: ['message', 'callback_query'], drop_pending_updates: false }); if (!r.ok) return 'Telegram refused the webhook';
    for (const l of LANGS) { const x = l === 'en' ? {} : { language_code: l }; await tg(env, 'setMyCommands', { commands: Object.entries(T[l].say).map(([command, description]) => ({ command, description })), ...x }); await tg(env, 'setMyDescription', { description: T[l].about, ...x }); }
    await env.DB.put('hook', origin + me.result.username);
  }
  return `Бот @${me.result.username} работает: https://t.me/${me.result.username}`;
}
export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (req.method === 'POST' && url.pathname === '/hook') {
      if (req.headers.get('x-telegram-bot-api-secret-token') !== await secret(env)) return new Response('no', { status: 403 });
      const up = await req.json(); ctx.waitUntil(update(env, up).catch(e => console.log('update', e.message))); return new Response('ok');
    }
    if (url.pathname === '/') return new Response(env.BOT_TOKEN ? await setup(env, url.origin) : 'BOT_TOKEN is not set', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    return new Response('not found', { status: 404 });
  },
  async scheduled(_, env) { if (env.BOT_TOKEN) await deliver(env); },
};
