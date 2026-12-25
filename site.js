const AR=document.documentElement.lang==='ar',L=(en,ar)=>AR?ar:en;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
document.documentElement.classList.add('js');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const menu=$('.menu'),nav=$('#nav'),drop=nav.querySelector('.drop');
const setMenu=o=>{nav.classList.toggle('open',o);menu.setAttribute('aria-expanded',o)};
menu.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
nav.addEventListener('click',e=>{if(e.target.closest('a')){setMenu(false);drop.open=false}});
document.addEventListener('click',e=>{if(!drop.contains(e.target))drop.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){drop.open=false;setMenu(false)}});
$('#year').textContent=new Date().getFullYear();

/* pause everything that moves on its own */
let still=reduce;
const pause=$('.pause');
const applyStill=()=>{
  document.body.classList.toggle('still',still);
  pause.setAttribute('aria-pressed',still);pause.textContent=still?L('Play motion','تشغيل الحركة'):L('Pause motion','إيقاف الحركة');
  $$('video').forEach(v=>still?v.pause():v.play().catch(()=>{}));
};
pause.addEventListener('click',()=>{still=!still;applyStill()});
applyStill();

/* reveal on scroll */
const seen=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return;
  e.target.classList.add('seen');seen.unobserve(e.target);
  e.target.querySelectorAll('[data-count]').forEach(el=>{
    const end=+el.dataset.count,dec=(el.dataset.count.split('.')[1]||'').length,t0=performance.now();
    if(still)return;
    const tick=t=>{const k=Math.min(1,(t-t0)/1400);el.textContent=(end*(1-(1-k)**3)).toFixed(dec);if(k<1)requestAnimationFrame(tick)};
    requestAnimationFrame(tick);
  });
}),{threshold:.1});
$$('.block h2,.block .split>div,.rows li,.steps li,.specs>div,.delivs li,.stats,.sheet,.bars,.details figure').forEach((el,i)=>{
  el.classList.add('reveal');el.style.transitionDelay=(i%3)*90+'ms';seen.observe(el);
});

/* exploded view */
const range=$('.explode input');
function setParts(v){
  const t=v/100;range.value=v;
  $('.stage .whole').style.opacity=Math.max(0,1-t*2.5);
  const p=$('.stage .parts');p.style.opacity=Math.min(1,Math.max(0,t*2.5-.6));p.style.transform=`scaleX(${.7+.3*t})`;
}
range&&range.addEventListener('input',()=>setParts(range.value));

function onScroll(){
  const max=document.documentElement.scrollHeight-innerHeight;
  $('.progress').style.transform=`scaleX(${max>0?scrollY/max:0})`;
  if(range&&!reduce){
    const s=$('.explode'),r=s.getBoundingClientRect(),span=r.height-innerHeight;
    if(r.top<innerHeight&&r.bottom>0)setParts(Math.round(Math.min(1,Math.max(0,-r.top/span*1.3))*100));
  }
}
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* slideshows */
$$('.show').forEach(show=>{
  const imgs=[...show.querySelectorAll('.screen img')],tabs=[...show.querySelectorAll('.tabs button')];
  let i=0,hold=0;
  const go=n=>{i=(n+imgs.length)%imgs.length;imgs.forEach((m,k)=>m.classList.toggle('on',k===i));tabs.forEach((b,k)=>b.setAttribute('aria-pressed',k===i))};
  tabs.forEach((b,k)=>b.addEventListener('click',()=>{go(k);hold=Date.now()+10000}));
  setInterval(()=>{if(!still&&Date.now()>hold)go(i+1)},+show.dataset.every);
});

/* assembly player */
const player=$('.player');
if(player){
  const imgs=[...player.querySelectorAll('img')],r=player.querySelector('input'),b=player.querySelector('[data-play]'),name=player.querySelector('.step-name');
  let timer=null;
  const go=n=>{r.value=n;imgs.forEach((m,k)=>{m.classList.toggle('on',k===n-1);if(Math.abs(k-n+1)<3)m.loading='eager'});name.textContent=`${n}. ${imgs[n-1].alt.replace(/^[^:]+: /,'')}`};
  const stop=()=>{clearInterval(timer);timer=null;b.textContent=L('Play','تشغيل')};
  r.addEventListener('input',()=>{stop();go(+r.value)});
  b.addEventListener('click',()=>{if(timer)return stop();b.textContent=L('Pause','إيقاف');go(+r.value%22+1);timer=setInterval(()=>go(+r.value%22+1),1400)});
}

$('#brief').addEventListener('submit',e=>{
  e.preventDefault();
  const f=new FormData(e.target);
  const body=`From: ${f.get('name')} (${f.get('email')})\n\n${f.get('body')}`;
  location.href=`mailto:info@inventrex.net?subject=${encodeURIComponent(f.get('subject'))}&body=${encodeURIComponent(body)}`;
});

$$('.rows a').forEach(a=>a.addEventListener('pointermove',e=>{const r=a.getBoundingClientRect();a.style.setProperty('--x',e.clientX-r.left+'px');a.style.setProperty('--y',e.clientY-r.top+'px')}));

/* service chips set the subject, copy button, picture viewer */
$$('.chip').forEach(c=>c.addEventListener('click',()=>{
  $$('.chip').forEach(o=>o.setAttribute('aria-pressed',o===c));
  $('#brief [name=subject]').value=c.dataset.subject;
}));
const copy=$('.copy');
copy&&copy.addEventListener('click',()=>navigator.clipboard.writeText('info@inventrex.net').then(()=>copy.textContent=L('Address copied','تم نسخ العنوان'),()=>copy.textContent=L('Select the address to copy it','حدد العنوان لنسخه')));
const box=$('.box');
document.addEventListener('click',e=>{
  const z=e.target.closest('.zoom');
  if(z){const i=z.querySelector('img');box.querySelector('img').src=i.src;box.querySelector('img').alt=i.alt;box.querySelector('p').textContent=i.alt;box.showModal()}
  else if(e.target===box||e.target.closest('.box .close'))box.close();
});
$$('.card,.pipe li,.c-steps li,.c-panel').forEach((el,i)=>{el.classList.add('reveal');el.style.transitionDelay=(i%3)*90+'ms';seen.observe(el)});

/* some phones block autoplay: start the videos on the first touch */
addEventListener('touchstart',()=>{if(!still)$$('video').forEach(v=>v.play().catch(()=>{}))},{once:true,passive:true});

/* later videos download only when you get near them, so the opening one loads first */
const near=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return;
  const v=e.target;near.unobserve(v);v.src=v.dataset.src;
  if(!still)v.play().catch(()=>{});
}),{rootMargin:'300px'});
$$('video[data-src]').forEach(v=>near.observe(v));
