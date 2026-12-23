{const $=i=>document.getElementById(i),Y=window.Y,L={ru:'ru',hy:'ru',en:'en'}[Y.loc];
// ремонт под ключ, драмов за м²; вторичка дороже на 8–14%
const T=[[0,0],[95e3,130e3],[165e3,205e3],[215e3,275e3]],R=360;
const m=(x)=>'$'+(Math.round(x/100)*100).toLocaleString(L),r=(a,b)=>a===b?m(a):m(a)+'–'+m(b).slice(1);
if($('v'))$('v').value=2;
const draw=()=>{if(!$('calc'))return;const a=+$('a').value,t=T[$('v').value],s=$('t').value==='1',b=Y.d[$('d').value]*a,lo=t[0]*a/R*(s?1.08:1),hi=t[1]*a/R*(s?1.14:1);
$('an').textContent=a+(Y.loc==='en'?' m²':Y.loc==='hy'?' մ²':' м²');$('o0').textContent=m(b);$('o1').textContent=r(lo,hi);$('o2').textContent=r(b+lo,b+hi)};
const link=()=>{const n=$('need'),i=$('info').value.trim();$('tg').href='https://t.me/jerry_sahon?text='+encodeURIComponent(Y.msg+' '+n.options[n.selectedIndex].text+(i?'. '+i:'')+'\n'+location.pathname)};
if($('calc')){$('calc').oninput=draw;$('calc').onsubmit=e=>e.preventDefault()}$('need').onchange=link;$('info').oninput=link;
if(location.pathname.includes('move-out'))$('need').value=2;
$('tg').onclick=()=>{if(window.ym&&location.hostname==='yury.digital')ym(113703480,'reachGoal','yerevan_lead')};draw();link()}
