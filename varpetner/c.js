/* ПРОДАЖА СПИСКА МАСТЕРОВ. Всё включается в этих четырёх строках, больше нигде.
   url: адрес товара вида https://ИМЯ.gumroad.com/l/КОД. Пусто = на сайте нет ни кнопки, ни цены.
   n: сколько мастеров в файле. 0 = число не показываем. */
const BUY={
  url:'',
  usd:'2.99',
  amd:1080,
  n:0
};
const F=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,'\u00a0'),QS=new URLSearchParams(location.search);
const ST={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const VI=/^(st-|sit$|kat$)/,V0=(ST.get('vpV')||''),SRC=(()=>{let h='';try{h=new URL(document.referrer).hostname}catch{}if(h==location.hostname)return'';const s=(QS.get('utm_source')||'').toLowerCase()+' '+h;for(const[t,r]of[['ai-chatgpt',/chatgpt\.com|chat\.openai/],['ai-perplexity',/perplexity/],['ai-gemini',/gemini\.google/],['ai-claude',/claude\.ai/],['ai-copilot',/copilot/],['se-google',/(^|[ .])google\./],['se-yandex',/(^|[ .])(yandex\.|ya\.ru)/],['se-bing',/(^|[ .])bing\./]])if(r.test(s))return t;return''})(),V1=(QS.get('v')||(V0&&!VI.test(V0)?'':SRC)),V=(V1&&!(VI.test(V1)&&V0&&!VI.test(V0))?V1:V0).replace(/[^\w-]/g,'').slice(0,40);if(V)ST.set('vpV',V);
const HIT=(e,once)=>{if(/bot|crawl|spider|headless/i.test(navigator.userAgent)||location.protocol=='file:')return;const d=new Date().toISOString().slice(0,10);if(once){try{if(sessionStorage['h'+e])return;sessionStorage['h'+e]=1}catch{}}for(const k of[e+'--'+d].concat(V?[e+'--v-'+V]:[]))fetch('https://abacus.jasoncameron.dev/hit/varpetner-yd1224/'+k,{keepalive:true}).catch(()=>{})};
HIT('visit',1);
document.addEventListener('DOMContentLoaded',()=>{const q=ST.get('vpQ'),h=document.documentElement.lang=='hy';if(!q||!q.sum||/quiz|moy|kat/.test(document.body.dataset.p)||SELL&&document.body.dataset.p=='home')return;try{if(sessionStorage.nb)return}catch{}
const d=document.createElement('div');d.className='back';d.innerHTML=`<span></span><a class="bt" href="${document.body.dataset.r}moy/?l=${h?'hy':'ru'}">${h?'Բացել':'Открыть'}</a><button class="x" aria-label="${h?'Փակել':'Закрыть'}">×</button>`;d.querySelector('span').textContent=(h?'Ձեր հաշվարկը՝ ':'Ваш расчёт: ')+q.sum;d.querySelector('.x').onclick=()=>{d.remove();try{sessionStorage.nb=1}catch{}};document.body.append(d)});

/* продажа: включает <template data-sale>, ставит цену, число и ссылку с меткой источника */
const SELL=/^https:\/\/\S+$/.test(BUY.url),LN3=()=>({hy:'hy',en:'en'})[document.documentElement.lang]||'ru';
if(SELL)document.documentElement.classList.add('sale');
const BURL=()=>{const u=new URL(BUY.url);for(const[k,v]of[['utm_source',V||'direct'],['utm_medium','site'],['utm_campaign','varpetner']])u.searchParams.set(k,v);return u.href};
const PRICE=()=>`$${BUY.usd} (${{ru:'около',hy:'մոտ',en:'about'}[LN3()]} ${F(BUY.amd)}\u00a0֏)`;
const FILL=r=>{r.querySelectorAll('[data-price]').forEach(e=>e.textContent=PRICE());r.querySelectorAll('[data-usd]').forEach(e=>e.textContent='$'+BUY.usd);r.querySelectorAll('[data-amd]').forEach(e=>e.textContent=F(BUY.amd)+'\u00a0֏');r.querySelectorAll('[data-n]').forEach(e=>BUY.n?e.querySelector('b').textContent=F(BUY.n):e.remove());r.querySelectorAll('a[data-buy]').forEach(e=>e.href=BURL());return r};
const SALE=()=>{document.querySelectorAll('template[data-sale]').forEach(t=>SELL?t.replaceWith(FILL(t.content)):t.remove());if(!SELL)return;document.querySelectorAll('[data-free]').forEach(e=>e.remove());document.querySelectorAll('h1[data-h]').forEach(h=>{const n=document.createElement('h2');n.innerHTML=h.innerHTML;h.replaceWith(n)})};
/* блок покупки для квиза, «Моего ремонта», статей и каталога; пусто, пока продажа не включена */
const OFFER=(b='bt',extra='')=>{if(!SELL)return'';const l=LN3(),t={ru:['Список мастеров с телефонами','Имена, работы, районы и номера одним файлом. Собрано из открытых объявлений, качество работ не проверяли.','Мастеров в списке: ','Купить список','Что в файле и пример'],hy:['Վարպետների ցանկը՝ հեռախոսահամարներով','Անունները, աշխատանքները, թաղամասերը և հեռախոսահամարները՝ մեկ ֆայլում։ Հավաքել ենք հրապարակված հայտարարություններից, աշխատանքի որակը չենք ստուգել։','Վարպետների թիվը ցանկում՝ ','Գնել ցանկը','Տեսնել ֆայլի բովանդակությունը և օրինակը'],en:['The list of pros with phone numbers','Names, jobs, districts and numbers in one file. Collected from public listings. We have not checked the quality of their work.','Pros in the list: ','Buy the list','What is in the file, with an example (in Russian)']}[l],d=document.createElement('div');d.innerHTML=`<h2>${t[0]}</h2><p>${t[1]}</p>${extra?`<p>${extra}</p>`:''}<p data-n>${t[2]}<b></b></p><p class="pay"><b data-price></b><a class="${b}" data-buy>${t[3]}</a></p><p class="m"><a href="${document.body.dataset.r}${l=='hy'?'':'ru/'}#spisok">${t[4]}</a></p>`;return`<div class="inq box offer">${FILL(d).innerHTML}</div>`};
document.addEventListener('click',e=>{if(e.target.closest('a[data-buy]'))HIT('buy',1)});
document.addEventListener('DOMContentLoaded',()=>{SALE();document.querySelectorAll('[data-offer]').forEach(e=>e.innerHTML=OFFER())});
