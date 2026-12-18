(function(){
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const sec=document.getElementById('ymap'), stage=sec.querySelector('.stage'), plane=document.getElementById('yplane');
const PW=1600,PH=1000, cl=v=>Math.max(0,Math.min(1,v));
let seed=11; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const YEN=[[370,0],[420,90],[470,140],[472,300],[530,380],[570,480],[620,520],[650,620],[790,640],[800,860],[660,930],[600,1000]];
const ANG=[[790,640],[880,590],[1000,600],[1150,585],[1290,600],[1340,570],[1480,760],[1380,880]];
function dSeg(x,y,L){let m=1e9;for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],dx=b[0]-a[0],dy=b[1]-a[1];let t=((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy);t=Math.max(0,Math.min(1,t));m=Math.min(m,Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy));}return m;}
const dRiv=(x,y)=>Math.min(dSeg(x,y,YEN),dSeg(x,y,ANG));
const TOWNS=[[628,590],[700,905],[125,882],[1010,405]];
const inTown=(x,y)=>TOWNS.some(t=>Math.hypot(x-t[0],y-t[1])<62);
const gold=(x,y)=>cl(1-Math.hypot((x-980)/260,(y-400)/170));

/* ----- ground: the 1844 map with faceted relief over it ----- */
const C=50, X0=-200, Y0=-125, nx=2000/C, ny=1250/C, V=[];
for(let j=0;j<=ny;j++){V.push([]);for(let i=0;i<=nx;i++){const e=(i===0||j===0||i===nx||j===ny)?0:1;V[j].push([X0+i*C+e*(rnd()-.5)*30,Y0+j*C+e*(rnd()-.5)*30]);}}
const inOval=(x,y)=>Math.pow(Math.abs((x-800)/1000),2.5)+Math.pow(Math.abs((y-500)/625),2.5)<.5;
let g='<image href="img/oldmap_x.webp" x="-200" y="-125" width="2000" height="1250" preserveAspectRatio="none"/>';
function tri(a,b,c){const x=(a[0]+b[0]+c[0])/3,y=(a[1]+b[1]+c[1])/3,n=rnd(),gd=gold(x,y),hill=cl((x-650)/700);
 const col=gd>.15?'150,105,20':(n>.5?'60,42,18':'255,244,214'), op=(gd>.15?gd*.22:0)+(.03+n*.11)*(.6+hill*.8);
 g+=`<polygon points="${a[0].toFixed(0)},${a[1].toFixed(0)} ${b[0].toFixed(0)},${b[1].toFixed(0)} ${c[0].toFixed(0)},${c[1].toFixed(0)}" fill="rgba(${col},${op.toFixed(3)})" stroke="rgba(74,56,25,.13)" stroke-width=".6"${gd>.3&&n>.55?` class="gf" style="animation-delay:${(-n*9).toFixed(1)}s"`:''}/>`;}
for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=V[j][i],b=V[j][i+1],c=V[j+1][i+1],d=V[j+1][i]; if((i+j)%2){tri(a,b,c);tri(a,c,d);}else{tri(a,b,d);tri(b,c,d);}}
const pl=L=>'M'+L.map(p=>p.join(',')).join(' L');
g+=`<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${pl(YEN)}" stroke="#3f7f95" stroke-opacity=".38" stroke-width="13"/><path d="${pl(ANG)}" stroke="#3f7f95" stroke-opacity=".3" stroke-width="9"/>
<path class="shim" d="${pl(YEN)}" stroke="#F0C783" stroke-opacity=".85" stroke-width="2.2" stroke-dasharray="3 26"/><path class="shim" d="${pl(ANG)}" stroke="#F0C783" stroke-opacity=".6" stroke-width="1.8" stroke-dasharray="3 30"/>
<path d="M640,582 C760,520 900,470 1000,412" stroke="#A0611C" stroke-opacity=".8" stroke-width="2" stroke-dasharray="3 9"/></g>
<g transform="translate(1440,880)" fill="none" stroke="#3C3730" stroke-opacity=".7"><circle r="34"/><path d="M0,-48 L8,0 L0,48 L-8,0Z M-48,0 L0,-8 L48,0 L0,8Z"/><text y="-56" text-anchor="middle" fill="#3C3730" stroke="none" style="font:18px var(--disp)">С</text></g>`;
let um='';{const D=125,cx=800,cy=500,pts=[];for(let j=0;j<=10;j++){pts.push([]);for(let i=0;i<=16;i++)pts[j].push([X0+i*D+(rnd()-.5)*50,Y0+j*D+(rnd()-.5)*50]);}
 const t3=(a,b,c)=>{const x=(a[0]+b[0]+c[0])/3,y=(a[1]+b[1]+c[1])/3,d=Math.hypot(x-cx,(y-cy)*1.5)/1150;um+=`<polygon points="${a.map(v=>v.toFixed(0))} ${b.map(v=>v.toFixed(0))} ${c.map(v=>v.toFixed(0))}" style="animation-delay:${(d*1.9+rnd()*.25).toFixed(2)}s;transform-origin:${x.toFixed(0)}px ${y.toFixed(0)}px"/>`;};
 for(let j=0;j<10;j++)for(let i=0;i<16;i++){const a=pts[j][i],b=pts[j][i+1],c=pts[j+1][i+1],d=pts[j+1][i];if((i+j)%2){t3(a,b,c);t3(a,c,d);}else{t3(a,b,d);t3(b,c,d);}}}
plane.insertAdjacentHTML('afterbegin',`<svg class="gr" viewBox="-200 -125 2000 1250" aria-hidden="true"><defs><mask id="yum" maskUnits="userSpaceOnUse" x="-200" y="-125" width="2000" height="1250"><g class="um" fill="#fff" stroke="#fff" stroke-width="2">${um}</g></mask></defs><g id="ygr">${g}</g></svg>`);
const ygr=plane.querySelector('#ygr'), grsvg=plane.querySelector('.gr');
window.__yUnfold=()=>{if(RM)return;/* light version: fade+settle instead of a per-triangle SVG mask */gsap.fromTo(grsvg,{opacity:0,scale:.93,transformOrigin:'50% 55%'},{opacity:1,scale:1,duration:1.7,ease:'power3.out',clearProps:'transform,opacity'});window.__yG=0;gsap.to(window,{__yG:1,duration:2.2,delay:.7,ease:'power1.out'});};
window.__yG=1;

/* ----- standing things ----- */
const tree=(h,t)=>`<svg ${rnd()<.3?`class="gl" style="animation-delay:${(-rnd()*4.5).toFixed(1)}s"`:''} viewBox="0 0 40 80" preserveAspectRatio="none"><path d="M20 80V58" stroke="#3b2b17" stroke-width="3"/><path d="M20 2 4 62H20Z" fill="${t?'#2f5140':'#27463a'}"/><path d="M20 2 36 62H20Z" fill="${t?'#1c3328':'#16291f'}"/><path d="M20 2 4 62" stroke="#E9B464" stroke-opacity=".35" fill="none"/></svg>`;
const church=`<svg viewBox="0 0 80 150"><path d="M14 150V78L40 60 66 78V150Z" fill="#E7E3DA"/><path d="M40 60 66 78V150H40Z" fill="#b9ac8e"/><path d="M30 60h20v-12h-20z" fill="#D6D1C6"/><path d="M40 12c14 12 16 24 10 36H30c-6-12-4-24 10-36z" fill="#E9B464"/><path d="M40 12c14 12 16 24 10 36H40z" fill="#B47E36"/><path d="M40 0v14M35 5h10" stroke="#F0C783" stroke-width="2"/><path d="M34 150v-26a6 6 0 0 1 12 0v26z" fill="#3a2c1a"/></svg>`;
const house=(c)=>`<svg viewBox="0 0 60 44"><path d="M4 44V20L30 4 56 20V44Z" fill="${c}"/><path d="M30 4 56 20V44H30Z" fill="#000" fill-opacity=".28"/><path d="M0 22 30 2 60 22" fill="none" stroke="#2B2823" stroke-width="4"/><rect x="12" y="26" width="8" height="9" fill="#F0C783" fill-opacity=".8"/></svg>`;
const dredge=`<svg viewBox="0 0 140 90"><path d="M6 66h128l-12 22H18z" fill="#4a3a22"/><path d="M70 66h64l-12 22H70z" fill="#33270f"/><rect x="30" y="34" width="62" height="32" fill="#8a7448"/><rect x="62" y="34" width="30" height="32" fill="#5f4e2c"/><path d="M92 60 134 20" stroke="#C6BCA4" stroke-width="5"/><path d="M48 34V8h8v26" fill="#2B2823"/><path d="M52 8c-6-6-2-10-10-12" stroke="#bbb" stroke-opacity=".5" fill="none" stroke-width="3"/></svg>`;
let h='';
function st(x,y,w,ht,svg,cls){const d=Math.min(.58,Math.hypot(x-628,y-590)/2200+rnd()*.12);
 h+=`<div class="st ${cls||''}" style="left:${x}px;top:${y}px;width:${w}px;height:${ht}px;margin:-${ht}px 0 0 -${w/2}px;--d:${d.toFixed(2)}">${svg}</div>`;}
const things=[];
for(let k=0;k<(innerWidth<760?50:230);k++){const x=30+rnd()*1540,y=30+rnd()*940; if(dRiv(x,y)<34||inTown(x,y)||!inOval(x,y)) continue; if(x<600&&rnd()<.55) continue; const s=34+rnd()*40; things.push([y,()=>st(x,y,s*.5,s,tree(s,rnd()>.5))]);}
[[612,588,56,104],[650,606,44,84],[596,616,40,76],[694,902,50,94],[118,880,44,82]].forEach(c=>things.push([c[1],()=>st(c[0],c[1],c[2],c[3],church)]));
TOWNS.slice(0,3).forEach((t,ti)=>{for(let k=0;k<(ti?5:10);k++){const x=t[0]-50+rnd()*100,y=t[1]-40+rnd()*80; if(dRiv(x,y)<16) continue; const c=['#a08a5c','#8c7446','#b39b68'][k%3]; things.push([y,()=>st(x,y,34,26,house(c))]);}});
[[975,392],[1015,378],[1050,410],[1000,428]].forEach(c=>things.push([c[1],()=>st(c[0],c[1],42,30,house('#7a6a48'))]));
things.push([445,()=>st(1045,446,96,62,dredge)]);
things.sort((a,b)=>a[0]-b[0]).forEach(t=>t[1]());
const PL=[
 {x:628,y:590,h:190,nm:'Енисейск',sub:'дом купца Иосифа Шмулевича',to:'yen',f:'город на Енисее',d:[['1619','основан как острог на левом берегу Енисея'],['XIX век','столица сибирской золотой лихорадки'],['1880','в списке енисейских купцов — Иосиф Шмулевич Лейбович, до того канский купец']]},
 {x:1010,y:405,h:170,nm:'Прииски',sub:'золото, с 1873 года',to:'gold',f:'енисейская тайга, река Мамон',d:[['1873','семья берёт прииски на реке Мамон'],['прииски','Надеждо-Любовинский, Софие-Исаевский, Отцовский'],['1895','на прииске рождается Исай'],['1898','отводы уходят в казну']]},
 {x:700,y:905,h:150,nm:'Красноярск',sub:'вверх по Енисею',to:'ms',f:'губернский город',d:[['1628','основан как острог Красный Яр'],['1890-е','Миней снимается в фотографии Аксельрода'],['до 1990','здесь живёт младшая дочь, Зинаида']]},
 {x:125,y:882,h:150,nm:'Томск',sub:'университет, 1915',to:'tomsk',f:'университетский город',d:[['1604','основан как острог на Томи'],['1888','открыт первый университет Сибири'],['1915','Исай Лейбович поступает в университет']]}];
PL.forEach(p=>{h+=`<i class="pr" style="left:${p.x}px;top:${p.y}px"></i>`;});
plane.insertAdjacentHTML('beforeend',h);
const pins=document.getElementById('ypins');
pins.innerHTML=PL.map(p=>`<div class="yp"><button type="button" data-to="${p.to}"><b>${p.nm}</b><small>${p.sub}</small></button><i style="height:${Math.round(p.h*.5)}px"></i></div>`.replace('<button ',`<button style="--h:${Math.round(p.h*.5)}px" `)).join('');
const probes=[...plane.querySelectorAll('.pr')], yps=[...pins.children];
const card=document.getElementById('ycard');let ct;
function openCard(i){clearTimeout(ct);const p=PL[i];card.innerHTML=`<h3>${p.nm}</h3><p class="f">${p.f}</p><dl>${p.d.map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl><button type="button" data-to="${p.to}">Перейти сразу к этой части</button>`;card.classList.add('on');}
function closeCard(){ct=setTimeout(()=>card.classList.remove('on'),350);}
yps.forEach((el,i)=>{const b=el.firstChild;b.addEventListener('pointerenter',()=>openCard(i));b.addEventListener('focus',()=>openCard(i));b.addEventListener('pointerleave',closeCard);});
card.addEventListener('pointerenter',()=>clearTimeout(ct));card.addEventListener('pointerleave',closeCard);
function go(to){const t=document.getElementById(to);card.classList.remove('on');scrollTo({top:t.getBoundingClientRect().top+scrollY+(to==='gold'?innerHeight*.3:innerHeight*.12),behavior:RM?'auto':'smooth'});}
card.addEventListener('click',e=>{const b=e.target.closest('button[data-to]');if(b)go(b.dataset.to);});
pins.addEventListener('click',e=>{const b0=e.target.closest('button[data-to]');if(b0)openCard(yps.indexOf(b0.parentNode));});

/* ----- motion ----- */
let P=0,p=0,mx=0,tx=0,my=0,ty=0,s=1;
const fit=()=>{s=Math.min(stage.clientWidth/2250,stage.clientHeight/1250);if(innerWidth<760)s=Math.min(stage.clientWidth/1500,stage.clientHeight/1500);};fit();addEventListener('resize',fit);ScrollTrigger.addEventListener('refresh',fit);
ScrollTrigger.create({trigger:sec,start:'top 80%',end:'bottom bottom',onUpdate:t=>P=t.progress});
addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;},{passive:true});
function frame(){const r=sec.getBoundingClientRect();
 if(r.bottom>-100&&r.top<innerHeight+100){ p+=(Math.max(P,window.__yT||0)-p)*(RM?1:.1); if(window.__yT&&p<window.__yT)p=window.__yT; stage.style.opacity=cl((r.bottom-stage.clientHeight)/(stage.clientHeight*.45));mx+=(tx-mx)*.06;my+=(ty-my)*.06;
  const yk=p.toFixed(4)+'|'+mx.toFixed(3)+'|'+my.toFixed(3)+'|'+s+'|'+window.__yG+'|'+innerWidth; if(yk!==window.__yK){window.__yK=yk;
  const e=cl(p/.55), k=1-Math.pow(1-e,3), bz=-16+mx*5+(1-k)*14, ax=k*56-my*4*k;
  {const qb=(Math.round(bz*5)/5)+'deg', qg=String(RM?1:Math.round(cl((p-.18)/.5)*1.6*(window.__yG==null?1:window.__yG)*40)/40);if(qb!==plane.__qb){plane.__qb=qb;plane.style.setProperty('--bz',qb);} if(qg!==plane.__qg){plane.__qg=qg;plane.style.setProperty('--grow',qg);}}
  plane.style.transform=`translate(-50%,-50%) translateY(${k*-9}%) scale(${s*(.72+k*.38)}) rotateX(${ax}deg) rotateZ(${bz}deg)`;
  plane.style.opacity=cl(p/.12); if(p>.93) card.classList.remove('on');
  const gv=cl((p-.5)/.25); if(gv<=0&&window.__yH){} else { window.__yH=gv<=0; const sr=stage.getBoundingClientRect();
  const QR=probes.map(pr=>pr.getBoundingClientRect()); if(!window.__ypw||window.__ypw.length!==yps.length||!window.__ypw[0])window.__ypw=yps.map(el=>el.firstChild.offsetWidth);probes.forEach((pr,i)=>{const q=QR[i], el=yps[i], hw=window.__ypw[i]/2+10;
   const x=q.left-sr.left, y=q.top-sr.top, lx=Math.max(hw,Math.min(sr.width-hw,x))-x;
   el.style.transform=`translate(${x.toFixed(1)}px,${Math.max(150,y).toFixed(1)}px)`; el.firstChild.style.marginLeft=lx.toFixed(0)+'px';
   const o=cl(gv*1.6-i*.1); el.style.opacity=o; el.style.pointerEvents=o>.6?'auto':'none'; el.style.setProperty('--u',(1-o)*24+'px');});}}
 }
 requestAnimationFrame(frame);}
requestAnimationFrame(frame);
})();

addEventListener('resize',()=>{window.__ypw=null;});if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{window.__ypw=null;});

addEventListener('resize',()=>{window.__yK=null;window.__yH=0;});ScrollTrigger.addEventListener('refresh',()=>{window.__yK=null;});if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{window.__yK=null;});
