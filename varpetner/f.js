/* Заявка на подбор 3 мастеров: форма #zf на главных hy и ru. Отправляет /lead.js, письмо приходит на почту.
   События: form (начали заполнять, раз за визит), sent (заявка принята), mailfail (не ушла). */
{const f=document.getElementById('zf'),hy=document.documentElement.lang=='hy',t=(r,h)=>hy?h:r,$f=n=>f.elements[n],MAIL='<a href="mailto:lakshmibwanea@gmail.com?subject=varpetner">lakshmibwanea@gmail.com</a>';
const er=document.getElementById('zx'),bt=f.querySelector('button'),label=bt.textContent,N=['job','area','when','how','to'];let busy=false;
/* черновик: переживает перезагрузку, стирается после отправки */
const d=ST.get('vpF')||{},j=ST.get('vpJ');for(const n of N)if(d[n])$f(n).value=d[n];
if(j&&j.l==(hy?'hy':'ru')&&!$f('job').value){$f('job').value=j.t;if(!$f('when').value&&j.w)$f('when').selectedIndex=['','now','m1','m3','look'].indexOf(j.w)}
const hint=()=>{const g=$f('how').value=='Telegram';$f('to').placeholder=g?t('@имя или номер','@օգտանուն կամ համար'):'+374 99 123 456';$f('to').inputMode=g?'text':'tel'};hint();
const say=(h,el)=>{er.hidden=!h;er.innerHTML=h;for(const n of N)if(n!='how')$f(n).removeAttribute('aria-invalid');if(el){el.setAttribute('aria-invalid','true');el.focus()}};
f.addEventListener('input',()=>{HIT('form',1);ST.set('vpF',Object.fromEntries(N.map(n=>[n,$f(n).value])));hint()});
const phone=v=>/^[+\d\s().-]+$/.test(v)&&v.replace(/\D/g,'').length>7&&v.replace(/\D/g,'').length<16,tg=v=>/^(@|https?:\/\/t\.me\/|t\.me\/)?[a-z]\w{3,31}$/i.test(v);
f.addEventListener('submit',async e=>{e.preventDefault();if(busy)return;const v=Object.fromEntries(N.map(n=>[n,$f(n).value.trim()]));
if(v.job.length<3)return say(t('Напишите, какая работа нужна','Գրեք, թե ինչ աշխատանք է պետք'),$f('job'));
if(!v.area)return say(t('Выберите район','Ընտրեք թաղամասը'),$f('area'));
if(!v.when)return say(t('Выберите, когда нужен мастер','Ընտրեք, թե երբ է պետք վարպետը'),$f('when'));
if(!phone(v.to)&&!(v.how=='Telegram'&&tg(v.to)))return say(v.how=='Telegram'?t('Напишите имя в Telegram или номер телефона','Գրեք ձեր Telegram-ի օգտանունը կամ հեռախոսահամարը'):t('Напишите номер телефона полностью','Գրեք ամբողջական հեռախոսահամարը'),$f('to'));
busy=true;say('');bt.disabled=true;bt.textContent=t('Отправляем…','Ուղարկում ենք…');
/* прошлая неушедшая попытка уступает место этой, чтобы потом не пришли две */
ST.set('leadBox',(ST.get('leadBox')||[]).filter(x=>x?.lead?.order!='podbor'));
let ok=false;try{ok=await sendLead({source:'varpetner',order:'podbor',contact:v.how+': '+v.to,message:[v.job,v.area,v.when].join('; '),job:v.job,district:v.area,when:v.when,channel:v.how,lang:hy?'hy':'ru',video:V||'direct'})===true}catch{}
busy=false;bt.disabled=false;bt.textContent=label;
if(!ok){HIT('mailfail');er.hidden=false;er.innerHTML=t('Заявка не ушла. Всё, что вы написали, осталось здесь. Проверьте интернет и нажмите ещё раз или напишите нам: ','Հայտը չուղարկվեց։ Ձեր գրածը մնացել է այստեղ։ Ստուգեք ինտերնետը և նորից սեղմեք «Ուղարկել հայտը» կամ գրեք մեզ՝ ')+MAIL;er.scrollIntoView({block:'center'});return}
HIT('sent');ST.set('vpF',{});f.hidden=true;const k=document.getElementById('zk');k.hidden=false;k.querySelector('b').textContent=v.how+', '+v.to;const h=k.querySelector('h2');h.focus({preventScroll:true});k.scrollIntoView({block:'center'})})}
