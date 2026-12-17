/* Кино 2: chapter titles, cursor light, remembered font choice */
(function(){if(!window.gsap||!window.ScrollTrigger)return;
var RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
try{var HF={noto:'1',spectral:'2',inter:'3',sakharov:'4'}[(location.hash||'').slice(1).toLowerCase()];var f=HF||'4';/* Сахаров is the site font now; other sets only via #noto/#spectral/#inter for comparison */if(f){var b=document.querySelector('#fonts button[data-f="'+f+'"]');if(b)b.click();}}catch(e){}
document.querySelectorAll('#fonts button').forEach(function(b){b.addEventListener('click',function(){try{localStorage.setItem('kino2-font3',b.dataset.f)}catch(e){}})});
/* HUD */
var hud=document.createElement('div');hud.id='hud';hud.setAttribute('aria-hidden','true');hud.innerHTML='<b class="hy"></b><span class="ht"></span>';document.body.appendChild(hud);
var hy=hud.querySelector('.hy'),ht=hud.querySelector('.ht'),cur={v:0},first=true,active=0;
var secs=[].slice.call(document.querySelectorAll('#story .sc')).filter(function(s){return s.querySelector('h2')});
function setCh(yr,t){
  if(yr){if(first){cur.v=yr-25;first=false;}gsap.to(cur,{v:yr,duration:RM?0:1.4,ease:'power3.out',overwrite:true,onUpdate:function(){hy.textContent=Math.round(cur.v)}});}
  else{hy.textContent='';}
  ht.textContent=t;gsap.fromTo(ht,{opacity:0,y:8},{opacity:1,y:0,duration:.7,ease:'power2.out'});
}
secs.forEach(function(s){var k=s.querySelector('.kick'),m=(k&&k.textContent.match(/1[789]\d\d/));var yr=m?+m[0]:null;
  var t=s.querySelector('h2').textContent.replace(/\s+/g,' ').trim();if(t.length>48)t=t.slice(0,46)+'…';
  ScrollTrigger.create({trigger:s,start:'top 50%',end:'bottom 50%',onToggle:function(self){active+=self.isActive?1:-1;hud.classList.toggle('vis',active>0);document.documentElement.classList.toggle('hudon',active>0);if(self.isActive)setCh(yr,t);}});});
/* cursor light */
if(!RM&&matchMedia('(pointer:fine)').matches){var L=document.createElement('div');L.id='torch';document.body.appendChild(L);
  var qx=gsap.quickTo(L,'x',{duration:1.1,ease:'power3'}),qy=gsap.quickTo(L,'y',{duration:1.1,ease:'power3'});
  addEventListener('pointermove',function(e){qx(e.clientX);qy(e.clientY);L.classList.add('on');},{passive:true});
  document.addEventListener('pointerleave',function(){L.classList.remove('on')});}
})();
