// The second road: when the measurement of a slot has not come, the Worker counts the same forecast by itself, without cameras.
// The same rules as in engine/snow.py: 6 models at 2400 m, 24 hours to 9:00, cold snow is lighter.
const MODELS = ['ecmwf_ifs', 'dwd_icon_seamless', 'ncep_gfs_seamless', 'ukmo_seamless', 'meteofrance_seamless', 'cmc_gem_seamless'], DAY = 86400000;
const URL_ = `https://api.open-meteo.com/v1/forecast?latitude=40.51&longitude=44.46&elevation=2400&forecast_days=5&past_days=3&timeformat=unixtime&timezone=GMT&hourly=snowfall,temperature_2m,wind_gusts_10m&models=${MODELS}`;
const pct = (v, c) => { const s = [...v].sort((a, b) => a - b), i = (s.length - 1) * c, k = Math.floor(i); return s.length ? s[k] + ((s[k + 1] ?? s[k]) - s[k]) * (i - k) : null; }, r1 = x => Math.round(x * 10) / 10;
const morning = t => Math.floor((t - 1 + 14400 - 32400) / 86400) + 1;   // an hour belongs to the 9:00 in Yerevan that it leads to
export function count(h, slot, now) {
  const by = new Map(); h.time.forEach((t, i) => { const d = morning(t); by.has(d) ? by.get(d).push(i) : by.set(d, [i]); });
  const today = Math.floor((now + 4 * 3600000) / DAY), days = [], past = [], keys = f => Object.keys(h).filter(k => k.startsWith(f + '_')), row = (k, at) => at.map(i => h[k][i]).filter(x => x != null);
  const across = (f, at, pick) => pct(keys(f).map(k => row(k, at)).filter(v => v.length).map(pick), .5);
  const gone = t => slot === 'evening' && t <= now / 1000;   // by the evening the snow of the day belongs to today
  for (let d = today - 2; d <= today + 3; d++) {
    let at = by.get(d); if (!at || at.length < 20) continue; if (d === today) at = at.concat((by.get(d + 1) ?? []).filter(i => gone(h.time[i]))); if (d === today + 1) at = at.filter(i => !gone(h.time[i]));
    const t = across('temperature_2m', at, v => v.reduce((a, b) => a + b, 0) / v.length) ?? -2, k = 1 + Math.min(1, Math.max(0, -t / 10));
    const m = keys('snowfall').map(q => row(q, at)).filter(v => v.length >= at.length * .75).map(v => v.reduce((a, b) => a + b, 0) * k).sort((a, b) => a - b); if (!m.length) continue;
    const cm = pct(m, .5), iso = new Date(d * DAY).toISOString().slice(0, 10); if (d <= today) past.push({ d: iso, cm: r1(cm) }); if (d < today + (slot === 'evening')) continue;
    days.push({ d: iso, cm: r1(cm), lo: r1(Math.min(pct(m, .25), cm)), hi: r1(Math.max(pct(m, .75), cm)), p: Object.fromEntries([2, 5, 10, 15, 20].map(l => [l, Math.round(m.filter(x => x >= l).length / m.length * 20) * 5])), t: r1(t), g: Math.round(across('wind_gusts_10m', at, v => Math.max(...v)) ?? 0), kind: cm < .5 ? 'none' : t > -1 ? 'wet' : cm >= 5 ? 'powder' : 'snow', models: m.map(r1) });
  }
  return days.length ? { days, past, go: days.find(x => x.kind === 'powder' && x.p[5] >= 50)?.d ?? days.find(x => x.p[2] >= 30)?.d ?? null, basis: 'spare' } : null;
}
export async function spare(slot, now = Date.now()) {
  const r = await fetch(URL_, { cf: { cacheTtl: 600 } }); if (!r.ok) throw new Error('open-meteo ' + r.status);
  const forecast = count((await r.json()).hourly, slot, now), at = new Date(now + 4 * 3600000).toISOString(); if (!forecast) throw new Error('open-meteo: no days');
  return { id: `${at.slice(0, 10)}-${slot}`, slot, at: at.slice(0, 19) + '+04:00', spare: true, cams: {}, stations: [], fence: null, forecast };
}
