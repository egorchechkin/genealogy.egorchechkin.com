(function(){
const btn=document.getElementById('snd'), gate=document.getElementById('gate');
const A={entry:new Audio('audio/entry.mp3'),leib:new Audio('audio/leib.mp3'),enya:new Audio('audio/enya.mp3')};
for(const k in A){A[k].loop=true;A[k].preload='none';A[k].volume=0;}
let on=false,cur=null;const MAX=.55;
function zone(){if(document.body.classList.contains('locked')||gate.getBoundingClientRect().bottom>innerHeight*.5)return 'entry';const e=document.getElementById('enya');return e&&e.getBoundingClientRect().top<innerHeight*.6?'enya':'leib';}
function fade(a,v,d){gsap.to(a,{volume:v,duration:d,ease:'none',overwrite:true,onComplete(){if(v===0)a.pause();}});}
function sync(){ if(!on) return; const z=zone(); if(z===cur) return;
 if(cur) fade(A[cur],0,2.2); cur=z; const a=A[z]; const p=a.play(); if(p&&p.catch) p.catch(()=>{}); fade(a,MAX,2.6); }
function set(v){on=v;btn.classList.toggle('on',v);btn.setAttribute('aria-pressed',v);btn.querySelector('span').textContent=v?'Звук включён':'Включить звук';
 if(v){cur=null;sync();} else {for(const k in A) fade(A[k],0,.6);cur=null;} }
btn.addEventListener('click',e=>{e.stopPropagation();touched=true;off=on;if(!on){live=true;EV.forEach(ev=>removeEventListener(ev,first,true));}set(!on);try{on?localStorage.removeItem('sndOff'):localStorage.setItem('sndOff','1');}catch(_){}});
let touched=false,live=false,off=false;const EV=['pointerdown','pointerup','mousedown','click','touchend','keydown'];function kick(){if(live||off)return;const z=zone(),a=A[z];a.volume=0;const pr=a.play();if(pr&&pr.then)pr.then(()=>{if(live||off){if(off)a.pause();return;}live=true;touched=true;EV.forEach(ev=>removeEventListener(ev,first,true));on=true;cur=z;btn.classList.add('on');btn.setAttribute('aria-pressed',true);btn.querySelector('span').textContent='Звук включён';fade(a,MAX,2.6);}).catch(()=>{});}const first=(e)=>{if(e&&e.target&&e.target.closest&&e.target.closest('#snd'))return;kick();};
EV.forEach(ev=>addEventListener(ev,first,true));
const fb=[...document.querySelectorAll('#fonts button')];const setF=n=>{document.documentElement.dataset.f=n;fb.forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===String(n)));try{ScrollTrigger.refresh();}catch(e){}};
fb.forEach(b=>b.addEventListener('click',()=>setF(b.dataset.f)));setF(1);
/* try to start with the very first screen; browsers may refuse until a tap or key */
try{off=!!localStorage.getItem('sndOff');}catch(_){}kick();setTimeout(function(){if(touched||live||off)return;const a=A.entry;a.volume=0;const p=a.play();if(p&&p.then)p.then(()=>{if(!touched){touched=true;cur='entry';on=true;btn.classList.add('on');btn.setAttribute('aria-pressed',true);btn.querySelector('span').textContent='Звук включён';fade(a,MAX,3);}}).catch(()=>{});},2000);
addEventListener('scroll',sync,{passive:true}); setInterval(sync,700);
let held=false;addEventListener('blur',()=>{if(!on)return;held=true;for(const k in A){gsap.killTweensOf(A[k]);A[k].pause();}});addEventListener('focus',()=>{if(held&&on){held=false;cur=null;sync();}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){for(const k in A)A[k].pause();}else if(on){cur=null;sync();}});
})();
