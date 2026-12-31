// The live card in Telegram (Bot API 10.4, sendWidget): one HTML of up to 4096 bytes after zlib, drawn inside the message, no network.
// Everything it shows is baked in when it is sent: 6 days to tap, the snow that rises to the number, and how it was counted.
import { W, steps, result, whenOf, shortOf, dateOf, deg, fallen, gap, yerevan } from './say.js';
const T = {
  ru: { fell: 'выпало', wait: 'ждём', dry: 'без снега', ground: 'лежит', how: 'Как я считаю', cm: 'см' },
  hy: { fell: 'եկել է', wait: 'սպասում ենք', dry: 'առանց ձյան', ground: 'գետնին', how: 'Ինչպես եմ հաշվում', cm: 'սմ' },
  en: { fell: 'fell', wait: 'expected', dry: 'no snow', ground: 'on the ground', how: 'How I count', cm: 'cm' },
};
/** Yesterday if snow fell then, today and the days ahead: [short name, long name, cm, words, temperature, it already fell]. */
export function days(D, l, today = yerevan()) {
  const t = T[l], f = D.forecast, past = (f.past ?? []).filter(x => x.d <= today), was = fallen(D, today), from = was && was.d < today ? was.d : today, seen = new Set(past.map(x => x.d));
  // by day the page of today is what fell; before the first measurement of the day it is the forecast
  return [...past.filter(x => x.d >= from), ...f.days.filter(x => x.d > today || !seen.has(x.d))].slice(0, 6).map(x => {
    const old = x.d <= today, cm = Math.round(x.cm), lo = Math.round(x.lo ?? x.cm), hi = Math.round(x.hi ?? x.cm), n = gap(x.d, today), name = n === -1 ? W[l].fell(1, 0).split(/\s/)[l === 'en' ? 3 : 0] : whenOf(x.d, today, l);
    return [n === 0 ? name.toLowerCase() : shortOf(x.d, l), name[0].toUpperCase() + name.slice(1), cm, cm < 1 ? t.dry : `${old ? t.fell : t.wait}${hi > lo ? ` ${lo}–${hi} ${t.cm}` : ''}`, x.t == null ? '' : deg(x.t), +old];
  });
}
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const CSS = `body{margin:0;padding:0}*{box-sizing:border-box}
#s{position:relative;height:216px;overflow:hidden;background:linear-gradient(#17335a,#5f86b3 58%,#f0c9a4 86%);color:#fff}
#s svg,canvas{position:absolute;left:0;top:0;width:100%;height:100%}
#d{position:absolute;left:0;top:0;width:100%;height:100%;background:linear-gradient(#14264a,#4a5f8c 70%,#8d9cc0);opacity:0;transition:opacity .8s}
#t{position:absolute;left:14px;top:10px}#n{font-size:15px;font-weight:600}#c{font-size:54px;font-weight:800;line-height:1;letter-spacing:-2px}#c small{font-size:24px;letter-spacing:0;margin-left:5px}#w{font-size:15px;font-weight:600}
#g,#m{transition:transform .9s cubic-bezier(.2,.8,.2,1)}
#b{display:flex;padding:8px 8px 4px}#b div{flex:1;min-width:0;text-align:center;border-radius:10px;padding:5px 0;font-size:12px;line-height:1.3;color:var(--tg-theme-hint-color);cursor:pointer}#b .on{background:var(--tg-theme-secondary-bg-color);color:var(--tg-theme-text-color)}#b b{display:block;font-size:16px;color:var(--tg-theme-text-color)}#b i{display:flex;align-items:flex-end;height:44px;margin:3px auto;width:60%;font-style:normal}#b u{display:block;width:100%;border-radius:4px;background:#8fb0d8;min-height:3px}#b .p u{background:#ff7a29}
.z{transform-origin:75px 24px;animation:z 1.4s ease-in-out infinite alternate}@keyframes z{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}a{color:var(--tg-theme-link-color)}
details{padding:2px 14px 10px;font-size:14px;line-height:1.35}summary{font-weight:600;padding:6px 0;color:var(--tg-theme-link-color);cursor:pointer}details p{margin:0 0 6px}@media(prefers-reduced-motion:reduce){.z{animation:none}}`;
// the slope: the ridge, the groomer with the dolma on its roof, the stake. #g is the snow, it rises over them
const ART = `<svg viewBox="0 0 360 216" preserveAspectRatio="xMidYMax slice"><path fill="#7d93b8" d="M0 128l52-30 34 16 62-52 40 30 38-20 60 44 74-22v90H0z"/><path fill="#e9eef7" d="M148 62l-22 19 12 2 8-6 10 9 12-4z"/><path fill="#a9bad6" d="M0 150l80-22 90 14 86-24 104 26v50H0z"/><path fill="#f4f6fb" d="M0 168q90-18 180-8t180-6v62H0z"/>
<g transform="translate(176 92)"><rect x="4" y="76" width="118" height="20" rx="10" fill="#23262f"/><path fill="none" stroke="#5b6070" stroke-width="3" stroke-dasharray="3 5" d="M12 86h102"/><path fill="#d8232a" d="M8 58h34l10-32h44l8 32h16v20H8z"/><path fill="#1d2a40" d="M56 32h16v22H49zM76 32h16l5 22H76z"/><path fill="#fff" d="M54 23h42v4H54z"/><circle cx="14" cy="66" r="4" fill="#fff3c4"/><circle cx="26" cy="66" r="4" fill="#fff3c4"/><path fill="#262a35" d="M-14 62h12l8 34h-20z"/>
<g class="z"><rect x="64" y="-14" width="22" height="38" rx="11" fill="#4f9a3a"/><path stroke="#3a7a2a" stroke-width="2" fill="none" d="M66 6q9 6 18-2M66 14q9 6 18-2"/><rect x="63" y="-7" width="24" height="8" rx="4" fill="#5a3fb0"/><path d="M71 6q4 4 8 0" stroke="#fff" stroke-width="2" fill="none"/><path stroke="#ff8a3a" stroke-width="5" d="M64 10l-9-9M86 10l9-9"/></g></g>
<g transform="translate(176 0)"><rect x="150" y="96" width="15" height="110" fill="#fff"/><path stroke="#ff5a1f" stroke-width="15" stroke-dasharray="11 11" d="M157.500 96v110"/><circle cx="157.500" cy="92" r="7" fill="#ff7a29"/></g>
<g id="g"><path fill="#fff" d="M-20 196q60-10 120-4t90-4 80 4 110-6v140H-20z"/><path fill="#dfe6f3" d="M-20 212q100-10 200 0t200-4v120H-20z"/></g></svg>`;
const JS = `var A=ALL,i0=SEL,q=function(x){return document.getElementById(x)},cm=0,to=0,b=q('b'),v=q('v'),x=v.getContext('2d'),F=[],w=360,h=216,M=Math;
function pick(k){var a=A[k],n=0;to=a[2];q('n').textContent=a[1];q('w').textContent=[a[3],a[4]].filter(Boolean).join(' · ');q('g').style.transform='translateY('+-M.min(62,to*1.5)+'px)';q('d').style.opacity=M.min(1,to/30);for(;n<A.length;n++)b.children[n].classList.toggle('on',n==k)}
A.forEach(function(a,k){var e=document.createElement('div'),m=M.max.apply(0,A.map(function(z){return z[2]}).concat(12));e.className=a[2]>4?'p':'';e.innerHTML='<b>'+(a[2]?'+'+a[2]:0)+'</b><i><u style="height:'+a[2]/m*44+'px"></u></i>'+a[0];e.onclick=function(){pick(k);try{TelegramWidget.HapticFeedback.selectionChanged()}catch(z){}};b.appendChild(e)});
for(var n=0;n<90;n++)F.push([M.random(),M.random(),M.random()]);
w=v.clientWidth||360;v.width=w*2;v.height=h*2;x.scale(2,2);x.fillStyle='#fff';
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function step(){cm+=(to-cm)*(calm?1:.09);if(M.abs(to-cm)<.4)cm=to;q('k').textContent=M.round(cm);x.clearRect(0,0,w,h);var N=M.min(90,8+cm*2.5);for(var j=0;j<N;j++){var f=F[j];f[1]+=.002+f[2]*.006;f[0]+=.0006+cm*.00004;if(f[1]>1){f[1]=0;f[0]=M.random()}if(f[0]>1)f[0]=0;x.beginPath();x.arc(f[0]*w,f[1]*h,.8+f[2]*2,0,7);x.fill()}if(!calm||cm!=to)requestAnimationFrame(step)}
var o=document.querySelector('details');if(o)o.addEventListener('toggle',function(){b.style.display=o.open?'none':'flex'});
pick(i0);step();`;
/** The card for the chat. x: the day that it is about. */
export function widget(D, l, x, today = yerevan()) {
  const all = days(D, l, today), t = T[l]; let sel = x ? all.findIndex(a => a[1].toLowerCase() === (gap(x.d, today) === -1 ? all[0][1] : whenOf(x.d, today, l)).toLowerCase()) : 0; if (sel < 0) sel = 0;
  const how = D.spare ? '' : `<details><summary>${t.how}</summary>${steps(D, l).map(([n, s, ok, url]) => `<p><b>${url ? `<a href="${esc(url)}">${n}</a>` : (ok ? '✓ ' : '') + n}</b>: ${esc(s)}</p>`).join('')}${result(D, l) ? `<p>${esc(result(D, l))}</p>` : ''}</details>`;
  return `<style>${CSS}</style><div id="s"><div id="d"></div>${ART}<canvas id="v"></canvas><div id="t"><div id="n"></div><div id="c"><span id="k">0</span><small>${t.cm}</small></div><div id="w"></div></div></div><div id="b"></div>${how}<script>${JS.replace('ALL', () => JSON.stringify(all).replace(/</g, '\\u003c')).replace('SEL', sel)}</script>`;
}
