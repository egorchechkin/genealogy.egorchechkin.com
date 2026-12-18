(function(){
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches, M=window.MAP, NS='http://www.w3.org/2000/svg';
const $=(s,r)=>[...(r||document).querySelectorAll(s)], cl=(v)=>Math.max(0,Math.min(1,v));
const gate=document.getElementById('gate'), stage=gate.querySelector('.stage'), space=document.getElementById('space'),
 wrap=document.getElementById('mapwrap'), map=document.getElementById('map'), star=document.getElementById('star'),
 trp=document.getElementById('trp'), fly=document.getElementById('fly'), pick=document.getElementById('pick'),pickb=document.getElementById('pickb'),
 soon=document.getElementById('soon'), quote=document.getElementById('quote'), skip=document.getElementById('skip'), tclipr=document.getElementById('tclipr'), veil=document.getElementById('veil'), ghint=document.getElementById('ghint');
const small=()=>innerWidth<760;

/* ---------- the old map ---------- */
const P=M.pts;
const BR=[
 {k:'leib',md:'Енисейская губерния · Енисейск, золотые прииски',nm:'Лейбовичи',pl:'Енисейскъ · золотые пріиски',p:P.yen,rg:'yen',rn:'Енисейская губернія',dx:16,dy:-10,a:'start',ready:true},
 {k:'bah',md:'Енисейская губерния · Тюхтят, Минусинский уезд',nm:'Бахиревы',pl:'Тюхтятъ · Минусинскій уѣздъ',p:P.tyu,rg:'yen',rn:'Енисейская губернія',dx:16,dy:30,a:'start'},
 {k:'pod',md:'Пермская губерния · деревня Черновая, Юсьвинская волость',nm:'Подъяновы',pl:'д. Черновая · Юсьвинская волость',p:P.chern,rg:'perm',rn:'Пермская губернія',dx:0,dy:-34,a:'middle'},
 {k:'sus',md:'Томская губерния · Кудряковы, Русаковы · Юрга',nm:'Сущевы',pl:'Кудряковы · Русаковы · Юрга',p:P.yurga,rg:'tomsk',rn:'Томская губернія',dx:-16,dy:34,a:'end'},
 {k:'les',md:'Подольская губерния · Гайсин, Балта, Винница',nm:'Лесничевские',pl:'Гайсинъ · Балта · Винница',p:P.gaisin,rg:'podol',rn:'Подольская губернія',dx:-4,dy:54,a:'start'}];
const cities=[['С.-Петербургъ',P.spb],['Москва',P.msk],['Тобольскъ',P.tobolsk],['Иркутскъ',P.irk],['Владивостокъ',P.vlad],['Кіевъ',P.kiev],['Харбинъ',P.harbin]];
let h=`<defs><radialGradient id="paper" cx="50%" cy="48%" r="70%"><stop offset="0" stop-color="#E7E0D0"/><stop offset=".7" stop-color="#D5CBB4"/><stop offset="1" stop-color="#B9AE95"/></radialGradient>
<pattern id="sea" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 3H6" stroke="#5E584E" stroke-width=".5" opacity=".28"/></pattern>
<filter id="ink"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="8"/><feDisplacementMap in="SourceGraphic" scale="2.2"/></filter></defs>
<rect x="-400" y="-400" width="2400" height="1700" fill="#C6BCA4"/><rect x="-400" y="-400" width="2400" height="1700" fill="url(#sea)"/>
<path d="${M.grat}" fill="none" stroke="#5E584E" stroke-width=".6" opacity=".25"/>
<path d="${M.land}" fill="none" stroke="#5E584E" stroke-width="9" opacity=".16" stroke-linejoin="round"/>
<path d="${M.land}" fill="url(#paper)" stroke="#3C3730" stroke-width="1"/><path d="${M.borders}" fill="none" stroke="#6B5F4C" stroke-width="1.3" stroke-dasharray="7 4 1.5 4" opacity=".7"/>`;
for(const k in M.regions) h+=`<path class="rg" id="rg-${k}" d="${M.regions[k]}" filter="url(#ink)"/>`;
h+=`<g fill="none" stroke="#4d6a73" stroke-width="1.4" opacity=".75" stroke-linecap="round" filter="url(#ink)">${M.rivers.map(d=>`<path d="${d}"/>`).join('')}</g>`;
const a=P.chern,b=P.tyu;
h+=`<path id="podway" d="M${a[0]},${a[1]} Q${(a[0]+b[0])/2},${a[1]+30} ${b[0]},${b[1]}" fill="none" stroke="#A0611C" stroke-width="1.6" stroke-dasharray="2 7" stroke-linecap="round" opacity="0"/>`;
h+=cities.map(c=>`<circle cx="${c[1][0]}" cy="${c[1][1]}" r="2.4" fill="none" stroke="#3C3730"/><text class="city" x="${c[1][0]+7}" y="${c[1][1]-6}">${c[0]}</text>`).join('');
h+=`<text class="land" x="430" y="300">РОССІЙСКАЯ ИМПЕРІЯ</text><text class="land" x="770" y="420" style="letter-spacing:.9em">СИБИРЬ</text><text class="land s" x="150" y="292">УКРАИНА</text><text class="land" x="1010" y="760">КИТАЙ</text><text class="land s" x="890" y="668">МОНГОЛІЯ</text><text class="land s" x="1130" y="668">МАНЬЧЖУРІЯ</text>`;
h+=`<g class="cart" transform="translate(500,715)" text-anchor="middle"><title>Наведите, чтобы прочитать в современной орфографии</title><path d="M-250,-52 h500 q14,0 14,14 v62 q0,14 -14,14 h-500 q-14,0 -14,-14 v-62 q0,-14 14,-14z" fill="#E3DBC9" stroke="#3C3730" stroke-width="1.2"/><path d="M-244,-46 h488 q8,0 8,8 v62 q0,8 -8,8 h-488 q-8,0 -8,-8 v-62 q0,-8 8,-8z" fill="none" stroke="#3C3730" stroke-width=".5"/>
<g class="od"><text y="-14" style="font-size:22px;letter-spacing:.16em">КАРТА РОССІЙСКОЙ ИМПЕРІИ</text><text y="14" style="font-size:16px;font-style:italic">съ показаніемъ мѣстъ, откуда вышелъ родъ</text></g><g class="nw"><text y="-14" style="font-size:22px;letter-spacing:.16em">КАРТА РОССИЙСКОЙ ИМПЕРИИ</text><text y="14" style="font-size:16px;font-style:italic">с указанием мест, откуда вышел род</text></g></g>`;
h+=`<g transform="translate(1120,300)" stroke="#3C3730" fill="none" opacity=".8"><circle r="34"/><circle r="26" stroke-width=".5"/><path d="M0,-46 L7,0 L0,46 L-7,0Z M-46,0 L0,-7 L46,0 L0,7Z" fill="#D5CBB4"/><path d="M0,-46 L7,0 L-7,0Z" fill="#3C3730"/><text y="-52" text-anchor="middle" stroke="none" style="font-size:15px">С</text></g>`;
BR.forEach(B=>{const [x,y]=B.p;
 h+=`<g class="br" data-k="${B.k}" style="transform-origin:${x}px ${y}px;--i:${BR.indexOf(B)}" tabindex="0" role="button" aria-label="${B.nm}"><line x1="${x}" y1="${y}" x2="${x+B.dx*.8}" y2="${y+B.dy*.6}" stroke="#3C3730" stroke-width=".7"/>
 <text class="nm" x="${x+B.dx}" y="${y+B.dy}" text-anchor="${B.a}">${B.nm}</text><text class="pl" x="${x+B.dx}" y="${y+B.dy+17}" text-anchor="${B.a}">${B.pl}</text>
 <circle class="rp" cx="${x}" cy="${y}" r="6"/><circle class="dot" cx="${x}" cy="${y}" r="5.5"/><circle cx="${x}" cy="${y}" r="26" fill="transparent"/></g>`;});
{let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647,D=100,pts=[];let tr='';
 for(let j=0;j<=9;j++){pts.push([]);for(let i=0;i<=16;i++)pts[j].push([i*D+(rn()-.5)*44,j*D+(rn()-.5)*44]);}
 const t3=(a,b,c)=>{const x=(a[0]+b[0]+c[0])/3,y=(a[1]+b[1]+c[1])/3;tr+=`<polygon data-x="${x.toFixed(0)}" data-y="${y.toFixed(0)}" points="${a.map(v=>v.toFixed(0))} ${b.map(v=>v.toFixed(0))} ${c.map(v=>v.toFixed(0))}" style="transform-origin:${x.toFixed(0)}px ${y.toFixed(0)}px"/>`;};
 for(let j=0;j<9;j++)for(let i=0;i<16;i++){const a=pts[j][i],b=pts[j][i+1],c=pts[j+1][i+1],d=pts[j+1][i];if((i+j)%2){t3(a,b,c);t3(a,c,d);}else{t3(a,b,d);t3(b,c,d);}}
 map.innerHTML='<defs><mask id="emm" maskUnits="userSpaceOnUse" x="-100" y="-100" width="1800" height="1100"><g class="em" fill="#fff" stroke="#fff" stroke-width="3">'+tr+'</g></mask></defs><g id="mroot">'+h+'</g>';}
function foldMap(cx,cy){/* light version: no per-triangle SVG mask, only opacity+scale on one layer */const pt=scr([cx,cy]),r=map.getBoundingClientRect(),s=stage.getBoundingClientRect();const ox=Math.max(0,Math.min(100,(pt[0]+s.left-r.left)/r.width*100)),oy=Math.max(0,Math.min(100,(pt[1]+s.top-r.top)/r.height*100));map.style.willChange='transform,opacity';gsap.fromTo(map,{opacity:1,scale:1},{opacity:0,scale:1.22,transformOrigin:ox.toFixed(1)+'% '+oy.toFixed(1)+'%',duration:1.5,ease:'power2.in'});}
function unfoldMap(){gsap.killTweensOf(map);gsap.set(map,{clearProps:'opacity,transform,transformOrigin,willChange'});}
function fitMap(){ if(small()){const W=map.clientWidth||innerWidth*.92,H=map.clientHeight||innerWidth*1.15,w=990,h=Math.round(w*H/W);map.setAttribute('viewBox','128 '+Math.round(468-h/2)+' '+w+' '+h);map.setAttribute('preserveAspectRatio','xMidYMid meet');}
 else{map.setAttribute('viewBox','-210 0 1600 900');map.setAttribute('preserveAspectRatio','xMidYMid slice');} }
fitMap();
function scr(p){const pt=map.createSVGPoint();pt.x=p[0];pt.y=p[1];const r=pt.matrixTransform(map.getScreenCTM()), s=stage.getBoundingClientRect();return [r.x-s.left,r.y-s.top];}

/* ---------- floating things ---------- */
const fl=$('.fl',space).map((el,i)=>{const d=el.dataset, z=+d.z-1150, sm=small(), fig=el.tagName==='FIGURE';
 if(sm&&fig&&i%3===2){el.style.display='none';}
 const x=sm?(fig?d.x*.42:0):d.x, y=sm?(fig?(d.y<0?-1:1)*(15+Math.abs(d.y)*.75):d.y*.4):d.y;
 el.style.transform=`translate(-50%,-50%) translate3d(${x}vw,${y}vh,${z}px) rotateY(${sm?(d.r||0)*.5:(d.r||0)}deg)`;return {el,z};});window.__fl=fl;

/* ---------- trail ---------- */
let W=0,H=0,TL=0;
const dotsG=document.createElementNS(NS,'g');trp.parentNode.appendChild(dotsG);let DOTS=[];
function fitTrail(){W=stage.clientWidth;H=stage.clientHeight;const c=W/2,m=H/2,A=Math.min(W*.2,260),B=H*.2;
 trp.setAttribute('d',`M${c},${m} C${c-A*.6},${m+B*.5} ${c-A},${m+B*.2} ${c-A},${m-B*.3} S${c-A*.2},${m-B*1.1} ${c+A*.5},${m-B*.5} S${c+A*1.1},${m+B*.9} ${c+A*.2},${m+B} S${c-A*.5},${m+B*.2} ${c},${m}`);
 TL=trp.getTotalLength();trp.style.display='none';dotsG.innerHTML='';DOTS=[];const n=Math.round(TL/15);
 for(let i=1;i<n;i++){const p=trp.getPointAtLength(TL*i/n),d=document.createElementNS(NS,'circle');d.setAttribute('cx',(p.x+(Math.sin(i*12.9)*2.2)).toFixed(1));d.setAttribute('cy',(p.y+(Math.cos(i*7.3)*2.2)).toFixed(1));d.setAttribute('r',1.5+Math.abs(Math.sin(i*3.7))*.9);d.setAttribute('fill','#F0C783');d.style.opacity=0;dotsG.appendChild(d);DOTS.push(d);}}
fitTrail();
/* quote words */
function moths(node,alive){if(RM||!node)return;const iv=setInterval(()=>{const st=alive();if(st===-1){clearInterval(iv);return;}if(!st||document.hidden||scrollY>gate.offsetTop+gate.offsetHeight-innerHeight*.5)return;const r=node.getBoundingClientRect(),sr=stage.getBoundingClientRect();for(let k=0;k<2;k++){const e=document.createElement('i');e.className='spk mo';stage.appendChild(e);const x=r.left-sr.left+Math.random()*r.width,y=r.top-sr.top+r.height*(.25+Math.random()*.55),sz=1+Math.random()*2.2;
   gsap.set(e,{x,y,width:sz,height:sz,opacity:0});gsap.to(e,{opacity:.95,duration:.35});
   gsap.to(e,{x:x+(Math.random()-.5)*90,y:y-25-Math.random()*70,duration:1.8+Math.random()*1.6,ease:'sine.out'});
   gsap.to(e,{opacity:0,duration:.9,delay:1+Math.random()*1.2,onComplete:()=>e.remove()});}},110);}
(function(){const el=quote.querySelector('p');el.innerHTML=el.textContent.split(' ').map(w=>`<span${/^воспоминани/i.test(w)?' class="gw"':''}>${w}</span>`).join(' ');
 const gw=el.querySelector('.gw');moths(gw,()=>QG.gone?-1:(getComputedStyle(gw).opacity>.6?1:0));
 (window.__boot||Promise.resolve()).then(()=>{gsap.to(el.children,{opacity:1,y:0,filter:'blur(0px)',duration:1.1,ease:'power2.out',stagger:.075,delay:.5});
 gsap.to(quote.querySelector('cite'),{opacity:1,duration:1.4,delay:.5+el.children.length*.075+.3});});})();
const QG={v:0,s:.04,h:0,done:false,gone:false};
function sparks(){const n=54;for(let i=0;i<n;i++){const e=document.createElement('i');e.className='spk';stage.appendChild(e);const a=Math.random()*6.283,r=90+Math.random()*Math.min(W,H)*.42,sz=1.5+Math.random()*3;
  gsap.set(e,{x:W/2,y:H/2,width:sz,height:sz,opacity:1});
  gsap.to(e,{x:W/2+Math.cos(a)*r,y:H/2+Math.sin(a)*r+40,duration:1.6+Math.random()*1.8,ease:'power3.out'});
  gsap.to(e,{opacity:0,duration:1.2+Math.random()*1.4,delay:.7+Math.random()*.8,ease:'power1.in',onComplete:()=>e.remove()});}}
function gather(gw){const r=gw.getBoundingClientRect(),sr=stage.getBoundingClientRect(),cx=sr.width/2,cy=sr.height/2;
 for(let i=0;i<34;i++){const e=document.createElement('i');e.className='spk mo';stage.appendChild(e);const x=r.left-sr.left+Math.random()*r.width,y=r.top-sr.top+Math.random()*r.height,sz=1.5+Math.random()*2.6,d=i*.03;
  gsap.set(e,{x,y,width:sz,height:sz,opacity:0});gsap.to(e,{opacity:1,duration:.3,delay:d});
  gsap.to(e,{x:x+(Math.random()-.5)*160,y:y+(Math.random()-.5)*110,duration:.7,delay:d,ease:'sine.out'});
  gsap.to(e,{x:cx,y:cy,duration:1.25,delay:d+.7,ease:'power2.in'});
  gsap.to(e,{opacity:0,scale:.2,duration:.3,delay:d+1.75,onComplete:()=>e.remove()});}}
function finishIntro(){QG.fin=true;QG.done=true;QG.gone=true;QG.tl&&QG.tl.kill();gsap.killTweensOf(quote.querySelectorAll('span,cite'));quote.style.display='none';gsap.to(QG,{v:1,s:1,h:1,duration:.5,overwrite:true});}
function quoteOut(){if(QG.done)return;QG.done=true;const gw=quote.querySelector('.gw'),rest=[...quote.querySelectorAll('p span:not(.gw)'),quote.querySelector('cite')];
 if(RM||!gw){gsap.to(quote,{opacity:0,duration:1});QG.gone=true;QG.fin=true;QG.v=1;QG.s=1;QG.h=1;return;}
 gsap.killTweensOf([...rest,gw]);gsap.set(gw,{opacity:1,y:0,filter:'blur(0px)'});
 gsap.to(rest,{opacity:0,filter:'blur(6px)',duration:1.5,ease:'power2.inOut'});
 gsap.delayedCall(4.2,()=>{quote.style.display='none';});
 gsap.delayedCall(2.3,()=>{if(QG.fin)return;gather(gw);QG.gone=true;gsap.to(gw,{opacity:0,filter:'blur(5px)',duration:1.1,delay:.3});});
 QG.tl=gsap.timeline({delay:4.3,onComplete(){QG.fin=true;}}).to(QG,{v:1,duration:1,ease:'power1.in'},0).to(QG,{s:1,duration:2.6,ease:'power2.in'},0)
  .to(QG,{s:4.2,duration:.28,ease:'power2.out'}).add(sparks,'-=.12').to(QG,{s:1,duration:1.1,ease:'elastic.out(1,.5)'}).to(QG,{h:1,duration:1.2},'-=.5');}
moths(document.querySelector('#pick .hw'),()=>+pick.style.opacity>.5?1:0);
moths(document.querySelector('#ghint .hw'),()=>QG.h>.6&&+ghint.style.opacity>.5?1:0);
{const t0=performance.now(),minT=(.6+quote.querySelector('p').children.length*.075+9)*1000;(window.__boot||Promise.resolve()).then(()=>setTimeout(quoteOut,minT));}
try{history.scrollRestoration='manual';}catch(e){}
document.getElementById('restart').addEventListener('click',()=>{scrollTo(0,0);location.reload();});
/* smooth wheel, normal direction */
const SW={t:0,c:0,on:false,last:-1};window.__swStop=()=>{SW.on=false;SW.t=SW.c=scrollY;};
function swStep(){SW.c+=(SW.t-SW.c)*.085; if(Math.abs(SW.t-SW.c)<.4){SW.c=SW.t;SW.on=false;} SW.last=Math.round(SW.c); scrollTo(0,SW.last); if(SW.on) requestAnimationFrame(swStep);}
addEventListener('wheel',e=>{if(e.ctrlKey||RM)return; if(e.target.closest&&e.target.closest('#lb,#ycard,.sidep'))return; e.preventDefault();
 if(!SW.on){SW.c=SW.t=scrollY;} const max=document.documentElement.scrollHeight-innerHeight;
 SW.t=Math.max(0,Math.min(max,SW.t+e.deltaY/1.5*(e.deltaMode===1?32:e.deltaMode===2?innerHeight:1)));
 if(!SW.on){SW.on=true;requestAnimationFrame(swStep);}},{passive:false});
addEventListener('scroll',()=>{if(SW.on&&Math.abs(scrollY-SW.last)>3){SW.on=false;}},{passive:true});
const gateEnd=()=>gate.offsetTop+gate.offsetHeight-innerHeight;
skip.addEventListener('click',()=>{scrollTo(0,gateEnd()-2);});

/* ---------- state ---------- */
let hov=null,last=null,Pg=0,p=0,mx=0,my=0,tx=0,ty=0,sel=null,busy=false,S={zoom:1,ox:0,oy:0,sx:0,sy:0,flown:false,sa:1};
ScrollTrigger.create({trigger:gate,start:'top top',end:'bottom bottom',onUpdate:s=>Pg=s.progress});
addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;},{passive:true});
function setRegion(k){$('.rg',map).forEach(r=>r.classList.toggle('on',!!k&&r.id==='rg-'+k));}
function show(B){ $('.br',map).forEach(g=>g.classList.toggle('on',!!B&&g.dataset.k===B.k)); map.classList.toggle('dim',!!B&&(hov===B||busy));
 setRegion(B&&B.rg); 
 document.getElementById('podway').setAttribute('opacity',B&&(B.k==='pod')?1:0); }
function clear(){last=null;sel=null;S.flown=false;fly.setAttribute('d','');star.classList.remove('onmap');show(null);gsap.to(soon,{opacity:0,y:20,duration:.3});}

function render(){
 p+=(Pg-p)*(RM?1:.07); mx+=(tx-mx)*.03; my+=(ty-my)*.03;
 const ready=p>.86;
 if(document.body.classList.contains('locked')&&gate.getBoundingClientRect().bottom>-50){
  const m=cl((p-.5)/.34), e=1-Math.pow(1-m,3), k=1-e, pe=m*m*(3-2*m);
  if(QG.v>.02)QG.c0=QG.c0==null?Math.max(.05,p):Math.min(QG.c0,Math.max(.05,p)); const c0=QG.c0==null?.05:QG.c0;const cam=-700+cl((p-c0)/Math.max(.18,.67-c0))*9650, so=QG.v*cl((p-.03)/.05)*(1-cl((m-.3)/.55)); window.__cam=cam;if(window.__flOn&&Math.abs(cam-window.__flOn.c)>320)window.__flClose();
  if(!QG.done&&p>.06) quoteOut(); if(!QG.fin&&p>.2) finishIntro();
  space.style.opacity=so; space.style.visibility=so<=0?'hidden':'visible';
  if(so>0){ space.style.transform=`translateY(${-pe*95}vh) rotateX(${-pe*58}deg) rotateY(${mx*4}deg) rotateX(${-my*2.2}deg) translateZ(${cam}px)`;
   fl.forEach(f=>{const d=f.z+cam;const fi=cl((d+2150)/1350),fo=cl((560-d)/700);let o=Math.round((fi*fi*(3-2*fi))*(fo*fo*(3-2*fo))*100)/100;if(window.__flOn&&window.__flOn.f===f)o=Math.max(o,.92);if(o!==f.o){f.o=o;f.el.style.opacity=o;const v=o>0?'visible':'hidden';if(v!==f.v){f.v=v;f.el.style.visibility=v;}}}); }
  wrap.style.opacity=cl(m*2.4); wrap.style.visibility=m<=0?'hidden':'visible';
  wrap.style.transformOrigin=S.zoom>1?`${S.ox}px ${S.oy}px`:'50% 50%';
  wrap.style.transform=`translateY(${k*40}%) rotateX(${k*66}deg) rotateY(${mx*2.5*k}deg) scale(${(1+k*.8)*S.zoom})`;
  if(ready&&!S.rt)S.rt=performance.now();if(!ready){S.rt=0;S.ok=false;}const pk=ready&&(RM||performance.now()-S.rt>2500);if(pk)S.ok=true;map.classList.toggle('ready',ready); mlist.classList.toggle('ready',ready); pick.style.opacity=pk?1:0;{const C=pk?(hov||last):null;if(C!==S.pc){S.pc=C;pick.classList.toggle('has',!!C);if(C)pickb.innerHTML='<b>'+C.nm+'</b><span class=md>'+C.md+'</span><em>'+(C.ready?'Нажмите, чтобы войти в историю':'Страница этой ветви ещё не собрана, первой открыта история Лейбовичей')+'</em>';}} ghint.style.opacity=QG.h*(1-cl((p-.17)/.08)); skip.style.opacity=ready?0:1; skip.style.pointerEvents=ready?'none':'auto';
  if(!ready&&S.flown&&!busy) clear();
  const q=cl(p/.52), tf=1-cl((p-.58)/.16), nq=q*DOTS.length; for(let i=0;i<DOTS.length;i++){const o=i<nq?tf*(.35+.65*cl(1-(nq-i)/60)):0; if(DOTS[i]._o!==o){DOTS[i]._o=o;DOTS[i].style.opacity=o;}}
  if(!busy){let t; if(!ready)last=null; const H=ready?(hov||(S.flown&&sel)||last||null):null;
   if(H){t=scr(H.p);} else {const pt=trp.getPointAtLength(TL*q);t=[pt.x,pt.y];}
   if(ready&&!RM){S.sx+=(t[0]-S.sx)*.075;S.sy+=(t[1]-S.sy)*.075;} else {S.sx=t[0];S.sy=t[1];}
   if(!S.flown) S.sa=QG.v; }
  {const t=performance.now()/1000,wob=busy?0:1;star.style.transform=`translate(${(S.sx+wob*(Math.sin(t*.9)*8+Math.sin(t*2.3)*3)).toFixed(1)}px,${(S.sy+wob*(Math.cos(t*1.1)*7+Math.sin(t*1.9)*3)).toFixed(1)}px) scale(${QG.s})`;} star.style.opacity=S.sa;
  star.classList.toggle('wait',ready&&!S.flown&&!busy);
  if(!S.flown&&!busy) star.classList.toggle('onmap',m>.55);
 }
 requestAnimationFrame(render);
}
requestAnimationFrame(render);

/* ---------- choosing a branch ---------- */
function choose(B){
 if(busy||p<.86||!S.ok) return; if(!B.ready){last=B;show(B);pick.classList.remove('tap');void pick.offsetWidth;pick.classList.add('tap');return;} busy=true; hov=null; sel=B; show(B); gsap.to(soon,{opacity:0,y:20,duration:.2});
 const t=scr(B.p), a=[S.sx,S.sy], c=[(a[0]+t[0])/2,(a[1]+t[1])/2-Math.max(90,Math.hypot(t[0]-a[0],t[1]-a[1])*.35)];
 fly.setAttribute('d',`M${a[0]},${a[1]} Q${c[0]},${c[1]} ${t[0]},${t[1]}`); fly.style.opacity=1;
 const o={t:0};
 gsap.to(o,{t:1,duration:RM?.01:1.15,ease:'power2.inOut',onUpdate(){const u=o.t,v=1-u;
   S.sx=v*v*a[0]+2*v*u*c[0]+u*u*t[0]; S.sy=v*v*a[1]+2*v*u*c[1]+u*u*t[1];},
  onComplete(){S.flown=true;star.classList.add('onmap');gsap.to(fly,{opacity:0,duration:1.2});
   if(B.ready) dive(t); else {busy=false;
    soon.innerHTML=`<b>${B.nm}</b>${B.md.split(' · ')[0]}. Страница этой ветви ещё не собрана, первой открыта история Лейбовичей.`;
    gsap.to(soon,{opacity:1,y:0,duration:.5});}}});
}
function dive(t){
 S.ox=t[0];S.oy=t[1];
 const land=()=>{document.body.classList.remove('locked');window.__yT=.8;ScrollTrigger.refresh();const st=document.getElementById('ymap');scrollTo(0,st.getBoundingClientRect().top+scrollY);
     Pg=1;p=1;S.zoom=1;busy=false;clear();ScrollTrigger.update();window.playIntro&&window.playIntro();if(!window.__memoHold)window.__yUnfold&&window.__yUnfold();};
 if(RM){gsap.timeline().to(veil,{opacity:1,duration:.4}).add(land).to(veil,{opacity:0,duration:.6});return;}
 const era=document.getElementById('era'); new Image().src='img/oldmap_x.webp'; new Image().src='img/edge.webp';
 gsap.set(era,{opacity:0,y:18});
 const land0=land, B0=sel;
 if(window.__memo){const M2=window.__memo;
 gsap.timeline({delay:.15})
   .to([pick,mlist],{autoAlpha:0,duration:.5},0)
   .to(era,{opacity:1,y:0,duration:1,ease:'power2.out'},.1)
   .to(S,{zoom:1.32,duration:3.4,ease:'sine.inOut'},0)
   .to(era,{opacity:0,duration:.6,ease:'power1.in'},2.0)
   .add(()=>{M2.cover({clouds:true,quote:B0.k}).then(()=>{window.__memoHold=true;gsap.set(S,{sa:0});land0();unfoldMap();gsap.set([pick,mlist],{clearProps:'opacity,visibility'});
       M2.ready(['img/oldmap_x.webp','img/yen.webp','img/rem.webp']).then(()=>M2.uncover({clouds:true,onOpen:()=>{window.__memoHold=false;window.__yUnfold&&window.__yUnfold();}}));});},1.45);
 return;}
 gsap.timeline({delay:.2})
   .to([pick,mlist],{autoAlpha:0,duration:.5},0)
   .to(era,{opacity:1,y:0,duration:1.1,ease:'power2.out'},.1)
   .to(S,{zoom:1.5,duration:5,ease:'sine.inOut'},0)
   .to(era,{opacity:0,duration:.7,ease:'power1.in'},2.9)
   .add(()=>foldMap(B0.p[0],B0.p[1]),3.3)
   .to(S,{sa:0,duration:.6},4.7)
   .to(veil,{opacity:1,duration:.35},5.0)
   .add(()=>{land0();unfoldMap();requestAnimationFrame(()=>requestAnimationFrame(()=>gsap.to(veil,{opacity:0,duration:.9,ease:'power1.out'})));},5.4)
   .set([pick,mlist],{clearProps:'opacity,visibility'},5.5);
}
$('.br',map).forEach(g=>{const B=BR.find(b=>b.k===g.dataset.k);
 g.addEventListener('click',()=>choose(B));
 g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(B);}});
 g.addEventListener('pointerenter',()=>{if(!busy&&p>.86){hov=B;last=B;show(B);}});
 g.addEventListener('pointerleave',()=>{if(hov===B)hov=null;if(!busy) show(sel||last);});});
$('.rg',map).forEach(r=>{const bs=BR.filter(b=>'rg-'+b.rg===r.id);if(bs.length!==1)return;const B=bs[0];r.style.pointerEvents='all';r.style.cursor='pointer';
 r.addEventListener('click',()=>choose(B));
 r.addEventListener('pointerenter',()=>{if(!busy&&p>.86){hov=B;last=B;show(B);}});
 r.addEventListener('pointerleave',()=>{if(hov===B)hov=null;if(!busy) show(sel||last);});});

const mlist=document.getElementById('mlist');
BR.forEach(B=>{const b=document.createElement('button');b.type='button';b.innerHTML=`<b>${B.nm}</b><span>${B.pl}</span>`;b.dataset.k=B.k;b.style.setProperty('--i',BR.indexOf(B));
 b.addEventListener('click',()=>{if(busy||p<.86||!S.ok)return;$('button',mlist).forEach(x=>x.classList.toggle('on',x===b));choose(B);});mlist.appendChild(b);});
/* ---------- top bar ---------- */
const tb=document.querySelector('#top b'), ts=document.querySelector('#top span');
ScrollTrigger.create({trigger:gate,start:'top top',end:'bottom 40%',onToggle:s=>{tb.textContent=s.isActive?'Родословная':'← к карте · Лейбовичи';ts.textContent=s.isActive?'Прототип · вход':'Прототип · история ветви';}});
tb.addEventListener('click',()=>{const go=()=>{document.body.classList.add('locked');ScrollTrigger.refresh();SW.on=false;scrollTo(0,gateEnd()-4);Pg=1;p=1;ScrollTrigger.update();};if(window.__memo&&!RM){window.__memo.cover({clouds:false}).then(()=>{go();window.__memo.ready([],650).then(()=>window.__memo.uncover({clouds:false}));});}else go();});
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{fitMap();fitTrail();},150);});
window.__gate={choose:k=>choose(BR.find(b=>b.k===k))};
})();

/* cartouche: tap toggles the modern spelling on touch screens */
document.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('#map .cart');if(c){c.classList.toggle('on');e.stopPropagation();}},true);

/* stopping on a photo: a click lifts it a little and tells what is on it; scrolling on puts it back */
(function(){const CAP={"yen": ["Енисейск. Набережная", "открытка начала XX века"], "marusya": ["Маруся", "Томск, 1929"], "family1947": ["Александр, Эня, Михаил с молодой женой, Гриша", "1 января 1947 года"], "enya_menka": ["Эня с сестрой Менькой", "8 февраля 1918 года"], "minei": ["Миней, 28 марта 1890 года", "ателье Аксельрода, Красноярск"], "stockerau": ["Михаил", "9 мая 1945 года, Штоккерау, Австрия"], "isai_enya": ["Исай и Эня", "1917 год"], "kursy1927": ["Курсы санитарных врачей", "Ленинград, май 1927 года"], "oyzer": ["Ойзер-Вигдор Халифман", "отец Эни"], "zina_basya_marusya": ["Зина, Бася и Маруся", "Томск"], "sofia_harbin": ["Софья. Харбин", "последний снимок"], "alex_pensne": ["Исай, май 1917 года", "портрет в пенсне"], "mikhail_boris": ["Михаил и Борис", "Винница, 1932 год"], "enya": ["Эня Халифман", "ателье Ташкера, Бричаны"], "family_siberia": ["Сибирская родня", "привет из Сибири в Винницу"], "iosif_form": ["Иосиф Минеевич", "брат Исая (Александра); дарит снимок «племяннику М. А.»"], "mikhail": ["Михаил Александрович", "1918 — 1981"], "alex_child": ["Исай", "потом его назовут Александром"], "three": ["Иосиф, Люба и Исай", "Томск, июнь 1929 года; состав «тройки» под вопросом"], "minei_sofia": ["Миней и Шифра-Лея (Софья)", "общий портрет из семейного альбома"]}, NO=["Кто на снимке — пока не подписано", "из семейного архива"];
 const fl=window.__fl||[];
 function close(){const o=window.__flOn;if(!o)return;o.f.el.classList.remove('on');window.__flOn=null;}
 window.__flClose=close;
 fl.forEach(f=>{const el=f.el;if(el.tagName!=='FIGURE')return;const im=el.querySelector('img');if(!im)return;
  const k=((im.getAttribute('data-gsrc')||im.getAttribute('src')||'').match(/img\/([a-z0-9_]+)/)||[])[1];const c=CAP[k]||NO;
  const cap=document.createElement('figcaption');cap.className='flc';cap.innerHTML='<b></b><span></span><i>листайте дальше ↓</i>';
  cap.children[0].textContent=c[0];cap.children[1].textContent=c[1];el.appendChild(cap);
  el.setAttribute('tabindex','0');el.setAttribute('role','button');el.setAttribute('aria-label',c[0]);
  const go=e=>{e.stopPropagation();if(window.__flOn&&window.__flOn.f===f){close();return;}close();
   el.classList.remove('pop');void el.offsetWidth;el.classList.add('on','pop');window.__flOn={f,c:window.__cam||0};};
  el.addEventListener('click',go);el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go(e);}});});
 document.addEventListener('click',e=>{if(window.__flOn&&!e.target.closest('#space figure'))close();});
 addEventListener('keydown',e=>{if(e.key==='Escape')close();});
})();
