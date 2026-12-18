(function(){
const $=(s,r)=>[...(r||document).querySelectorAll(s)];
/* flip photos */
$('.pf.hasbk').forEach(f=>{f.setAttribute('tabindex','0');const t=()=>f.classList.toggle('flp');
 f.addEventListener('click',t);f.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();t();}});});
/* documents lightbox */
const lb=document.getElementById('lb');
document.addEventListener('click',e=>{const d=e.target.closest('.doc');
 if(d){lb.querySelector('img').src=d.dataset.full;lb.querySelector('p').textContent=d.querySelector('span').textContent;lb.classList.add('on');return;}
 if(e.target.closest('#lb')) lb.classList.remove('on');});
addEventListener('keydown',e=>{if(e.key==='Escape')lb.classList.remove('on');});
/* five children */
const K=[
 ['Исай (Александр), 1895 — 1961','alex_child','Родился на прииске, окончил Енисейскую гимназию и медицинский факультет в Томске, уехал на Украину и не вернулся. Санитарный врач, в войну начальник эвакогоспиталя, подполковник. Два сына. Это наша линия.','документы'],
 ['Иосиф (Осип), 1896 — после 1968','iosif_form','Фельдшер военного госпиталя в 1918–1920 годах, в 1922-м «студент-медик». С 1939 года военврач, в войну майор медслужбы, две медали. После войны детский врач в Красноярске. Жена Берта (Бася). Их единственная дочь умерла ребёнком.','документы и семейная память'],
 ['Любовь (Люба), около 1898','zina_basya_marusya','Всю жизнь работала в аптеке. Была замужем за Двиновым; их ребёнок умер в детстве. Родные помнили её одинокой.','семейная память'],
 ['Зинаида (Зельда), около 1904 — 1990','zina_basya_marusya','Матери лишилась в три года. Выросла в чужой красноярской семье, стала фармацевтом. Муж Семён Кеслер, врач. Две дочери. Похоронена в Красноярске рядом с мужем.','семейная память'],
 ['Мариам (Маруся), около 1905','marusya','Младшая. В 1929 году снята в Томске. По рассказам, юрисконсульт на заводе в Нижнем Тагиле; детей не было.','подпись на снимке и семейная память']];
const ki=document.getElementById('kidinfo'), kids=$('.kid');
/* one steady card: preload photos, swap content with a short fade, fixed height */
K.forEach(k=>{const im=new Image();im.src='img/'+k[1]+'.webp';});
let curK=-1;
const box=ki.querySelector('.ki'), kImg=box.querySelector('img'), kH=box.querySelector('h3'), kP=box.querySelector('p');
let kS=box.querySelector('small'); if(!kS){kS=document.createElement('small');kP.after(kS);}
const kEls=[kImg,kH,kP,kS];
function fixKH(){if(!ki.offsetWidth)return;box.style.minHeight='';if(innerWidth<=760)return;const c=box.cloneNode(true);c.style.cssText='position:absolute;visibility:hidden;left:0;right:0;top:0;min-height:0';ki.appendChild(c);
  let mx=box.offsetHeight;K.forEach(k=>{c.querySelector('h3').textContent=k[0];c.querySelector('p').textContent=k[2];c.querySelector('small').textContent=k[3];mx=Math.max(mx,c.offsetHeight);});
  c.remove();box.style.minHeight=mx+'px';}
if(matchMedia('(hover:none)').matches&&/Наведите/.test(kH.textContent))kH.textContent='Нажмите на имя';
fixKH();addEventListener('resize',()=>{clearTimeout(fixKH.t);fixKH.t=setTimeout(fixKH,200);});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fixKH);
if(window.ScrollTrigger)ScrollTrigger.addEventListener('refresh',fixKH);
function showKid(i){if(i===curK)return;curK=i;const k=K[i];
 kids.forEach(b=>b.classList.toggle('act',+b.dataset.k===i));
 const apply=()=>{kImg.src='img/'+k[1]+'.webp';kH.textContent=k[0];kP.textContent=k[2];kS.textContent=k[3];};
 if(window.gsap&&!matchMedia('(prefers-reduced-motion:reduce)').matches){gsap.killTweensOf(kEls);
   gsap.to(kEls,{opacity:0,duration:.14,ease:'power1.in',onComplete(){apply();gsap.to(kEls,{opacity:1,duration:.3,ease:'power1.out',stagger:.03});}});}
 else apply();}
kids.forEach(b=>{const i=+b.dataset.k;b.addEventListener('pointerenter',()=>showKid(i));b.addEventListener('focus',()=>showKid(i));b.addEventListener('click',()=>showKid(i));});
/* side panel toggle for touch */
$('.side').forEach(s=>s.querySelector('.sideb').addEventListener('click',()=>s.classList.toggle('on')));
/* documents drift sideways while scrolling */
if(window.gsap&&window.ScrollTrigger&&innerWidth>760&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
 $('.sc.s2 .docs').forEach((d,i)=>gsap.from(d,{x:i%2?60:-60,duration:1.8,ease:'power3.out',scrollTrigger:{trigger:d,start:'top 90%',toggleActions:'play none none none'}}));
 $('.att b').forEach(b=>gsap.from(b,{textContent:0,duration:1.2,snap:{textContent:1},scrollTrigger:{trigger:b,start:'top 85%'}}));
 $('.sons div').forEach((d,i)=>gsap.from(d,{opacity:0,y:40,duration:.9,delay:i*.25,scrollTrigger:{trigger:d,start:'top 88%'}}));
}
})();
