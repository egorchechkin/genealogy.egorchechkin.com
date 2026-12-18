/* Кино 2 transitions: cloud curtain + memory screen, self-finishing map reveal */
(function(){if(!window.gsap)return;
var RM=matchMedia('(prefers-reduced-motion:reduce)').matches, memo=document.getElementById('memo'); if(!memo)return;
var q=function(s){return memo.querySelector(s)}, md=q('.md'), mm=q('.mm'), mq=q('.mq'), ms=q('.ms');
var LB=q('.mc.l.b'), RB=q('.mc.r.b'), LF=q('.mc.l.f'), RF=q('.mc.r.f'), C=[LB,RB,LF,RF];
/* real words from the family archive, as they stand on the site */
var Q={leib:[
 ['Пусть будет сия карточка воспоминанием проведённых совместно 8 дней в городе Томске','надпись на снимке · Томск, 1929'],
 ['Дорогим: сестре Эне, брату Сане и племяннику! Шлём свой сибирский привет','сибирская родня · надпись на снимке'],
 ['Дорогая сестрица! Будь воздержанной с этой карточкой…','Исай · май 1917'],
 ['Мужу Минею Лейбовичу. Не потеряй','Софья · надпись на снимке, Харбин'],
 ['В воспоминании о прошлом хорошем к 28-й годовщине','надпись на семейном снимке · 1945'],
 ['Папа, это ведь Мишка!!!','Гриша · семейная память'],
 ['А ты уже совсем большая','Михаил — Лизе · 1946'],
 ['Рожать в Виннице. Если будет сын, назовём Виктор','телеграмма · 1948'],
 ['Милым и славным, дорогим дедушке Сане, бабушке Эне от их внуков Вити и Борика','надпись на снимке · 1951'],
 ['На добрую и долгую память лучшему другу и товарищу…','Михаилу от Бориса · Винница, 1932']]};
var qi={};
function pick(k){var L=Q[k];if(!L)return null;var i;try{i=(+sessionStorage.getItem('memo-'+k)||0)%L.length;sessionStorage.setItem('memo-'+k,i+1);}catch(e){i=(qi[k]=(qi[k]||0)+1)%L.length;}return L[i];}
var t0=0;
function cover(o){o=o||{};return new Promise(function(res0){var res=function(){t0=performance.now();res0();};
  var w=pick(o.quote); mq.textContent=w?'«'+w[0]+'»':''; ms.textContent=w?w[1]:'';
  memo.classList.add('on'); gsap.killTweensOf([md,mm].concat(C)); t0=performance.now();
  if(RM||!o.clouds){gsap.set(C,{opacity:0});
    gsap.timeline({onComplete:res}).fromTo(md,{opacity:0},{opacity:1,duration:RM?.2:.45,ease:'power1.inOut'}).fromTo(mm,{opacity:0},{opacity:1,duration:.4},'-=.1');return;}
  gsap.set(md,{opacity:0}); gsap.set(mm,{opacity:0});
  var tl=gsap.timeline({onComplete:res});
  /* the side clouds wake up at the edges, then close in, the front layer a little later and faster */
  tl.fromTo(LB,{xPercent:-74,scale:1.12,opacity:0},{xPercent:-4,scale:1,opacity:1,duration:1.6,ease:'power3.inOut'},0)
    .fromTo(RB,{xPercent:74,scale:1.12,opacity:0},{xPercent:4,scale:1,opacity:1,duration:1.6,ease:'power3.inOut'},.05)
    .fromTo(LF,{xPercent:-95,scale:1.3,opacity:0},{xPercent:10,scale:1.04,opacity:.95,duration:1.5,ease:'power3.inOut'},.25)
    .fromTo(RF,{xPercent:95,scale:1.3,opacity:0},{xPercent:-10,scale:1.04,opacity:.95,duration:1.5,ease:'power3.inOut'},.3)
    .to(md,{opacity:1,duration:.85,ease:'power1.in'},1.35)
    .to(mm,{opacity:1,duration:.7,ease:'power1.out'},1.9)
    .add(function(){},2.3);});}
/* wait for what the next screen needs (and give the words time to be read), at most 7 s */
function ready(urls,minMs){var need=(minMs==null?(mq.textContent?Math.min(5200,2200+mq.textContent.length*28):500):minMs);
  var loads=(urls||[]).map(function(u){return new Promise(function(r){var im=new Image();im.onload=im.onerror=function(){(im.decode?im.decode():Promise.resolve()).then(r,r);};im.src=u;});});
  if(document.fonts&&document.fonts.ready)loads.push(document.fonts.ready);
  var wait=new Promise(function(r){setTimeout(r,Math.max(0,need-(performance.now()-t0)));});
  var all=Promise.all(loads.concat([wait])).then(function(){return new Promise(function(r){requestAnimationFrame(function(){requestAnimationFrame(r);});});});
  return Promise.race([all,new Promise(function(r){setTimeout(r,7000);})]);}
function uncover(o){o=o||{};return new Promise(function(res){
  var done=function(){memo.classList.remove('on');gsap.set(C,{opacity:0});res();};
  if(RM||!o.clouds){gsap.timeline({onComplete:done}).to(mm,{opacity:0,duration:.3}).to(md,{opacity:0,duration:RM?.2:.7,ease:'power1.out'},'-=.05').add(function(){o.onOpen&&o.onOpen();},.25);return;}
  var tl=gsap.timeline({onComplete:done});
  tl.to(mm,{opacity:0,duration:.45,ease:'power1.in'},0)
    .to(md,{opacity:0,duration:.8,ease:'power1.out'},.35)
    .add(function(){o.onOpen&&o.onOpen();},.75)
    /* flying through: the front clouds rush past and grow, the back ones part more slowly */
    .to(LF,{xPercent:-150,scale:1.9,opacity:0,duration:1.7,ease:'power2.in'},.8)
    .to(RF,{xPercent:150,scale:1.9,opacity:0,duration:1.7,ease:'power2.in'},.8)
    .to(LB,{xPercent:-118,scale:1.4,duration:2.1,ease:'power2.inOut'},.9)
    .to(RB,{xPercent:118,scale:1.4,duration:2.1,ease:'power2.inOut'},.9)
    .to([LB,RB],{opacity:0,duration:.6},2.4);});}
window.__memo={cover:cover,uncover:uncover,ready:ready};
/* off-screen chapters sleep: their endless css animations and 3d layers stop costing frames */
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('zz',!e.isIntersecting);});},{rootMargin:'60% 0px'});
 ['gate','ymap','gold','voice'].forEach(function(id){var el=document.getElementById(id);if(el)io.observe(el);});}
new Image().src='img/cloud.webp';

/* the empire map plays its reveal by itself: past the photos one swipe is enough */
var g=document.getElementById('gate'); if(!g||RM)return;
var auto=null,lastP=0;
function prog(){var h=g.offsetHeight-innerHeight;return h>0?(scrollY-g.offsetTop)/h:0;}
function block(e){if(auto){if(e.cancelable)e.preventDefault();e.stopImmediatePropagation();}}
addEventListener('wheel',block,{capture:true,passive:false});
addEventListener('touchmove',block,{capture:true,passive:false});
addEventListener('keydown',function(e){if(auto&&/Arrow|Page|Space|Home|End/.test(e.code)){e.preventDefault();e.stopImmediatePropagation();}},true);
addEventListener('scroll',function(){var p=prog();
  if(!auto&&lastP<=.45&&p>.45&&p<.9&&!memo.classList.contains('on')){
    window.__swStop&&window.__swStop();var end=g.offsetTop+g.offsetHeight-innerHeight-4,o={y:scrollY},d=Math.max(3.8,Math.min(5.2,(end-scrollY)/innerHeight*1.5));
    auto=gsap.to(o,{y:end,duration:d,ease:'power1.inOut',onUpdate:function(){scrollTo(0,o.y);},onComplete:function(){lastP=1;setTimeout(function(){auto=null;lastP=1;},2700);}});}
  if(!auto)lastP=p;},{passive:true});
})();
