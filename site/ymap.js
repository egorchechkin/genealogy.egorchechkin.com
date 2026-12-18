(function(){
/* Siberia map, drawn on the graphics card.
   The ground (the 1844 map, relief, rivers) is painted once into one picture;
   trees and buildings come from one sprite sheet; gold flicker, river glints and
   tree glints are computed by the card. Labels follow the same math, so nothing
   on the page is measured while it moves. */
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches, PHONE=matchMedia('(max-width:760px)').matches;
const HOVER=matchMedia('(hover:hover) and (pointer:fine)').matches;
const sec=document.getElementById('ymap'), stage=sec.querySelector('.stage'), plane=document.getElementById('yplane');
const cl=v=>Math.max(0,Math.min(1,v));
let seed=11; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const YEN=[[370,0],[420,90],[470,140],[472,300],[530,380],[570,480],[620,520],[650,620],[790,640],[800,860],[660,930],[600,1000]];
const ANG=[[790,640],[880,590],[1000,600],[1150,585],[1290,600],[1340,570],[1480,760],[1380,880]];
/* the Mamon, the small gold river of the claims */
const MAM=[[880,505],[930,478],[985,470],[1040,456],[1092,470],[1150,462],[1210,478],[1262,470]];
function dSeg(x,y,L){let m=1e9;for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],dx=b[0]-a[0],dy=b[1]-a[1];let t=((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy);t=Math.max(0,Math.min(1,t));m=Math.min(m,Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy));}return m;}
const dRiv=(x,y)=>Math.min(dSeg(x,y,YEN),dSeg(x,y,ANG),dSeg(x,y,MAM)+12);
const TOWNS=[[628,590],[700,905],[125,882],[1010,405]];
const inTown=(x,y)=>TOWNS.some(t=>Math.hypot(x-t[0],y-t[1])<62);
const gold=(x,y)=>cl(1-Math.hypot((x-980)/260,(y-400)/170));
const css=getComputedStyle(document.documentElement);
const GOLD=(css.getPropertyValue('--gold-rgb')||'233,180,100').trim()||'233,180,100';
const DISP=(css.getPropertyValue('--disp')||'Georgia,serif').trim();

/* ----- ground: relief triangles over the 1844 map ----- */
const C=50, X0=-200, Y0=-125, nx=2000/C, ny=1250/C, V=[];
for(let j=0;j<=ny;j++){V.push([]);for(let i=0;i<=nx;i++){const e=(i===0||j===0||i===nx||j===ny)?0:1;V[j].push([X0+i*C+e*(rnd()-.5)*30,Y0+j*C+e*(rnd()-.5)*30]);}}
const inOval=(x,y)=>Math.pow(Math.abs((x-800)/1000),2.5)+Math.pow(Math.abs((y-500)/625),2.5)<.5;
let g='';const FL=[];
function tri(a,b,c){const x=(a[0]+b[0]+c[0])/3,y=(a[1]+b[1]+c[1])/3,n=rnd(),gd=gold(x,y),hill=cl((x-650)/700);
 const col=gd>.15?'150,105,20':(n>.5?'60,42,18':'255,244,214'), op=(gd>.15?gd*.22:0)+(.03+n*.11)*(.6+hill*.8), fl=gd>.3&&n>.55;
 if(fl)FL.push([a,b,c,-n*9]);
 g+=`<polygon points="${a[0].toFixed(0)},${a[1].toFixed(0)} ${b[0].toFixed(0)},${b[1].toFixed(0)} ${c[0].toFixed(0)},${c[1].toFixed(0)}" fill="${fl?`rgba(${GOLD},.12)`:`rgba(${col},${op.toFixed(3)})`}" stroke="rgba(74,56,25,.13)" stroke-width=".6"/>`;}
for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=V[j][i],b=V[j][i+1],c=V[j+1][i+1],d=V[j+1][i]; if((i+j)%2){tri(a,b,c);tri(a,c,d);}else{tri(a,b,d);tri(b,c,d);}}
const pl=L=>'M'+L.map(p=>p.join(',')).join(' L');
g+=`<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${pl(YEN)}" stroke="#3f7f95" stroke-opacity=".38" stroke-width="13"/><path d="${pl(ANG)}" stroke="#3f7f95" stroke-opacity=".3" stroke-width="9"/>
<path d="${pl(MAM)}" stroke="#3f7f95" stroke-opacity=".34" stroke-width="5"/>
<path d="M640,582 C760,520 900,470 1000,412" stroke="#A0611C" stroke-opacity=".8" stroke-width="2" stroke-dasharray="3 9"/></g>
<g transform="translate(1440,880)" fill="none" stroke="#3C3730" stroke-opacity=".7"><circle r="34"/><path d="M0,-48 L8,0 L0,48 L-8,0Z M-48,0 L0,-8 L48,0 L0,8Z"/></g>`;
/* (the old unfold mask used these numbers: drawn the same way so every tree keeps its place) */
for(let k=0;k<11*17*2+320;k++)rnd();

/* ----- standing things ----- */
const KINDS={
 t0:[40,80,`<path d="M20 80V58" stroke="#3b2b17" stroke-width="3"/><path d="M20 2 4 62H20Z" fill="#27463a"/><path d="M20 2 36 62H20Z" fill="#16291f"/><path d="M20 2 4 62" stroke="#E9B464" stroke-opacity=".35" fill="none"/>`,1.6],
 t1:[40,80,`<path d="M20 80V58" stroke="#3b2b17" stroke-width="3"/><path d="M20 2 4 62H20Z" fill="#2f5140"/><path d="M20 2 36 62H20Z" fill="#1c3328"/><path d="M20 2 4 62" stroke="#E9B464" stroke-opacity=".35" fill="none"/>`,1.6],
 church:[80,150,`<path d="M14 150V78L40 60 66 78V150Z" fill="#E7E3DA"/><path d="M40 60 66 78V150H40Z" fill="#b9ac8e"/><path d="M30 60h20v-12h-20z" fill="#D6D1C6"/><path d="M40 12c14 12 16 24 10 36H30c-6-12-4-24 10-36z" fill="#E9B464"/><path d="M40 12c14 12 16 24 10 36H40z" fill="#B47E36"/><path d="M40 0v14M35 5h10" stroke="#F0C783" stroke-width="2"/><path d="M34 150v-26a6 6 0 0 1 12 0v26z" fill="#3a2c1a"/>`,1.2],
 dredge:[140,90,`<path d="M6 66h128l-12 22H18z" fill="#4a3a22"/><path d="M70 66h64l-12 22H70z" fill="#33270f"/><rect x="30" y="34" width="62" height="32" fill="#8a7448"/><rect x="62" y="34" width="30" height="32" fill="#5f4e2c"/><path d="M92 60 134 20" stroke="#C6BCA4" stroke-width="5"/><path d="M48 34V8h8v26" fill="#2B2823"/><path d="M52 8c-6-6-2-10-10-12" stroke="#bbb" stroke-opacity=".5" fill="none" stroke-width="3"/>`,1.2],
 /* Krasnoyarsk: the chapel of Paraskeva Pyatnitsa on Karaulnaya hill, white with a red tent roof */
 chapel:[100,120,`<path d="M0 120C14 98 30 80 50 77C70 80 86 98 100 120Z" fill="#5b4a2b"/><path d="M50 77C70 80 86 98 100 120H50Z" fill="#3f331d"/><path d="M8 112C26 96 40 88 50 86" stroke="#8a7a4e" stroke-opacity=".5" fill="none" stroke-width="2"/>
<path d="M39 80V54h22v26Z" fill="#F1EDE3"/><path d="M50 54h11v26H50Z" fill="#c9c0ab"/><path d="M36 55 50 47 64 55Z" fill="#B3392A"/><path d="M50 47 64 55H50Z" fill="#7f2318"/>
<path d="M44 48V40h12v8Z" fill="#F1EDE3"/><path d="M50 40h6v8h-6Z" fill="#c9c0ab"/><path d="M42 41 50 12 58 41Z" fill="#C13E2C"/><path d="M50 12 58 41H50Z" fill="#842418"/>
<circle cx="50" cy="11" r="3.2" fill="#E9B464"/><path d="M50 0v8M46.5 3.5h7" stroke="#F0C783" stroke-width="1.6"/><path d="M47 80v-9a3 3 0 0 1 6 0v9Z" fill="#3a2c1a"/><rect x="41.5" y="60" width="3" height="6" fill="#3a2c1a" fill-opacity=".7"/>`,1.5],
 /* Yeniseisk: the Spaso-Preobrazhensky monastery, white walls, green domes, a bell tower with a spire */
 mona:[130,100,`<path d="M4 100V80h122v20Z" fill="#E9E4D8"/><path d="M65 80h61v20H65Z" fill="#bfb6a1"/><path d="M4 80h122" stroke="#9c9179" stroke-width="2"/>
<path d="M0 100V72h12v28Z" fill="#E9E4D8"/><path d="M-1 72 6 60 13 72Z" fill="#2f6a4d"/><path d="M118 100V72h12v28Z" fill="#cfc7b3"/><path d="M117 72 124 60 131 72Z" fill="#244f3a"/>
<path d="M58 100V86a7 7 0 0 1 14 0v14Z" fill="#3a2c1a"/>
<path d="M44 80V44h46v36Z" fill="#F1EDE3"/><path d="M67 44h23v36H67Z" fill="#c9c0ab"/><path d="M42 45 67 36 92 45Z" fill="#2f6a4d"/>
<path d="M59 37V26h16v11Z" fill="#F1EDE3"/><path d="M67 26h8v11h-8Z" fill="#c9c0ab"/><path d="M67 6c10 8 12 14 8 20H59c-4-6-2-12 8-20z" fill="#3a8a62"/><path d="M67 6c10 8 12 14 8 20h-8z" fill="#265e43"/><path d="M67-4v11M63.5 0h7" stroke="#F0C783" stroke-width="1.6"/>
<circle cx="51" cy="44" r="0" />
<path d="M18 80V40h14v40Z" fill="#F1EDE3"/><path d="M25 40h7v40h-7Z" fill="#c9c0ab"/><path d="M19 40V28h12v12Z" fill="#E9E4D8"/><rect x="22.5" y="30" width="5" height="7" fill="#3a2c1a" fill-opacity=".75"/><path d="M18 29 25 2 32 29Z" fill="#2f6a4d"/><path d="M25 2 32 29H25Z" fill="#214c37"/><path d="M25-6v9M22 -2.5h6" stroke="#F0C783" stroke-width="1.4"/>
<rect x="50" y="56" width="5" height="10" rx="2.5" fill="#3a2c1a" fill-opacity=".7"/><rect x="76" y="56" width="5" height="10" rx="2.5" fill="#3a2c1a" fill-opacity=".55"/>`,1.4],
 /* the gold washer on the Mamon: a wooden shed on posts, an inclined conveyor of sand up to it, and a sluice down to the water */
 wash:[170,104,`<path d="M96 96 168 70 170 76 98 102Z" fill="#7a5a30"/><path d="M98 102 170 76V80L100 106Z" fill="#4a341a"/><path d="M104 96 164 74" stroke="#c9a368" stroke-opacity=".55" stroke-width="1.2" stroke-dasharray="3 5"/>
<path d="M110 100v-6M128 94v-7M146 87v-7M162 81v-6" stroke="#3b2a14" stroke-width="2.2"/>
<path d="M50 96V58M58 96V58M88 96V58M96 96V58" stroke="#3b2a14" stroke-width="3"/><path d="M50 74h46M50 86h46M50 74l46 12M96 74 50 86" stroke="#4a341a" stroke-width="1.4"/>
<path d="M44 60V30h58v30Z" fill="#8f6c3c"/><path d="M73 30h29v30H73Z" fill="#664a26"/><path d="M44 36h58M44 42h58M44 48h58M44 54h58" stroke="#5a4022" stroke-opacity=".55" stroke-width="1"/>
<path d="M40 31 73 14 106 31Z" fill="#4a3a22"/><path d="M73 14 106 31H73Z" fill="#2f2412"/><rect x="52" y="40" width="9" height="8" fill="#F0C783" fill-opacity=".75"/>
<path d="M2 100 46 40 52 44 8 104Z" fill="#6f5130"/><path d="M5 98 47 42" stroke="#c9a368" stroke-opacity=".6" stroke-width="1.4" stroke-dasharray="2 4"/>
<path d="M10 101V90M20 88V77M30 74V64M40 61V52" stroke="#3b2a14" stroke-width="2"/><path d="M1 100 9 104" stroke="#2b1e0e" stroke-width="3"/>
<circle cx="140" cy="62" r="11" fill="none" stroke="#5a4022" stroke-width="3"/><path d="M140 51v22M129 62h22M132 54l16 16M148 54 132 70" stroke="#5a4022" stroke-width="1.6"/>`,1.4]
};
['#a08a5c','#8c7446','#b39b68','#7a6a48'].forEach((c,i)=>{KINDS['h'+i]=[60,44,`<path d="M4 44V20L30 4 56 20V44Z" fill="${c}"/><path d="M30 4 56 20V44H30Z" fill="#000" fill-opacity=".28"/><path d="M0 22 30 2 60 22" fill="none" stroke="#2B2823" stroke-width="4"/><rect x="12" y="26" width="8" height="9" fill="#F0C783" fill-opacity=".8"/>`,1.5];});
const S_=[];
function st(x,y,w,ht,k,gl,d){if(d==null)d=Math.min(.58,Math.hypot(x-628,y-590)/2200+rnd()*.12);S_.push({x,y,w,h:ht,k,gl,d});}
const things=[];
for(let k=0;k<230;k++){const x=30+rnd()*1540,y=30+rnd()*940; if(dRiv(x,y)<34||inTown(x,y)||!inOval(x,y)) continue; if(x<600&&rnd()<.55) continue; const s=34+rnd()*40;
 things.push([y,()=>{const tv=rnd()>.5; const gl=rnd()<.3?-rnd()*4.5:null; st(x,y,s*.5,s,tv?'t1':'t0',gl);}]);}
[[612,588,56,104],[650,606,44,84],[596,616,40,76],[694,902,50,94],[118,880,44,82]].forEach(c=>things.push([c[1],()=>st(c[0],c[1],c[2],c[3],'church')]));
TOWNS.slice(0,3).forEach((t,ti)=>{for(let k=0;k<(ti?5:10);k++){const x=t[0]-50+rnd()*100,y=t[1]-40+rnd()*80; if(dRiv(x,y)<16) continue; things.push([y,()=>st(x,y,34,26,'h'+(k%3))]);}});
[[975,392],[1015,378],[1050,410],[1000,428]].forEach(c=>things.push([c[1],()=>st(c[0],c[1],42,30,'h3')]));
things.push([445,()=>st(1045,446,96,62,'dredge')]);
things.sort((a,b)=>a[0]-b[0]).forEach(t=>t[1]());
/* the three new landmarks: fixed rise times so the rest keeps its order */
st(648,884,74,89,'chapel',null,.1);
st(578,570,86,66,'mona',null,.06);
st(1112,462,104,64,'wash',null,.3);
/* back to front for the usual tilt */
{const b=-10*Math.PI/180,cb=Math.cos(b),sb=Math.sin(b);S_.forEach(o=>o.z=(o.x-800)*sb+(o.y-500)*cb);S_.sort((a,b)=>a.z-b.z);}

const PL=[
 {x:628,y:590,h:190,nm:'Енисейск',sub:'дом купца Иосифа Шмулевича',to:'yen',img:'img/yen.webp',cap:'Енисейск. Набережная, открытка начала XX века',f:'город на Енисее',d:[['1619','основан как острог на левом берегу Енисея'],['XIX век','столица сибирской золотой лихорадки'],['1880','в списке енисейских купцов — Иосиф Шмулевич Лейбович, до того канский купец']]},
 {x:1010,y:405,h:170,nm:'Прииски',sub:'золото, с 1873 года',to:'gold',img:'img/priisk.webp',cap:'Таёжный прииск, снимок из архива',f:'енисейская тайга, река Мамон',d:[['1873','семья берёт прииски на реке Мамон'],['прииски','Надеждо-Любовинский, Софие-Исаевский, Отцовский'],['1895','на прииске рождается Исай'],['1898','отводы уходят в казну']]},
 {x:700,y:905,h:150,nm:'Красноярск',sub:'вверх по Енисею',to:'ms',img:'img/minei.webp',cap:'Миней, 28 марта 1890 года, ателье Аксельрода, Красноярск',f:'губернский город',d:[['1628','основан как острог Красный Яр'],['1890-е','Миней снимается в фотографии Аксельрода'],['до 1990','здесь живёт младшая дочь, Зинаида']]},
 {x:125,y:882,h:150,nm:'Томск',sub:'университет, 1915',to:'tomsk',img:'img/zina_basya_marusya.webp',cap:'Зина, Бася и Маруся, Томск',f:'университетский город',d:[['1604','основан как острог на Томи'],['1888','открыт первый университет Сибири'],['1915','Исай Лейбович поступает в университет']]}];
const pins=document.getElementById('ypins');
pins.innerHTML=PL.map((p,i)=>`<div class="yp${i?'':' pul'}"><button type="button" data-to="${p.to}" style="--h:${Math.round(p.h*.5)}px"><b>${p.nm}</b><small>${p.sub}</small></button><i style="height:${Math.round(p.h*.5)}px"></i></div>`).join('');
const yps=[...pins.children];
const card=document.getElementById('ycard');let ct;
/* the card: a small view of the place and who lived there; only Yeniseisk leads into the story */
let pinned=false;
function openCard(i,pin){clearTimeout(ct);const p=PL[i];if(pin)pinned=true;
 card.innerHTML=`<figure class="yv"><img src="${p.img}" alt="" loading="lazy" decoding="async"><figcaption>${p.cap}</figcaption></figure><h3>${p.nm}</h3><p class="f">${p.f}</p><dl>${p.d.map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl>${i===0?'<button type="button" data-to="yen">Начать историю</button>':''}<button type="button" class="yx" aria-label="Закрыть">×</button>`;
 card.classList.add('on');card.__i=i;yps.forEach((el,k)=>el.classList.toggle('sel',k===i));}
function hideCard(){pinned=false;card.classList.remove('on');yps.forEach(el=>el.classList.remove('sel'));}
function closeCard(){if(pinned)return;ct=setTimeout(hideCard,350);}
yps.forEach((el,i)=>{const b=el.firstChild;b.addEventListener('pointerenter',()=>{if(HOVER&&!pinned)openCard(i);});b.addEventListener('pointerleave',()=>{if(HOVER)closeCard();});});
card.addEventListener('pointerenter',()=>clearTimeout(ct));card.addEventListener('pointerleave',()=>{if(HOVER)closeCard();});
card.addEventListener('click',e=>{if(e.target.closest('.yx')){hideCard();return;}const b=e.target.closest('button[data-to]');if(b)dissolve('yen',0);});
/* a click on a place opens its card and keeps it; nothing jumps anywhere */
pins.addEventListener('click',e=>{const b=e.target.closest('button[data-to]');if(!b)return;const i=yps.indexOf(b.parentNode);
 if(pinned&&card.__i===i&&card.classList.contains('on'))hideCard();else openCard(i,true);});
document.addEventListener('click',e=>{if(pinned&&!e.target.closest('#ycard,#ypins'))hideCard();});
addEventListener('keydown',e=>{if(e.key==='Escape'&&card.classList.contains('on'))hideCard();});

/* ----- the camera: the same numbers the old 3d plane used ----- */
let W=1,H=1,s=1,p=RM?1:0,mx=0,tx=0,my=0,ty=0,target=0;
const fit=()=>{W=stage.clientWidth||innerWidth;H=stage.clientHeight||innerHeight;s=Math.min(W/2250,H/1250);if(PHONE)s=Math.min(W/1500,H/1500);};fit();
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;}},{passive:true});
const U={a:1,s:1};window.__yG=1;
window.__yUnfold=()=>{target=1;if(RM)return;p=0;gsap.fromTo(U,{a:0,s:.93},{a:1,s:1,duration:1.7,ease:'power3.out'});window.__yG=0;gsap.to(window,{__yG:1,duration:2.2,delay:.7,ease:'power1.out'});};
let cam=null;
function camera(){const e=cl(p/.55),k=1-Math.pow(1-e,3),bz=(-16+mx*5+(1-k)*14)*Math.PI/180,ax=(k*56-my*4*k)*Math.PI/180;
 return {S:s*(.72+k*.38),Cx:W/2,Cy:H*(PHONE?.67:.62)-90*k,ca:Math.cos(ax),sa:Math.sin(ax),d:1500,ox:W/2,oy:H*.38,cz:Math.cos(bz),sz:Math.sin(bz),k};}
/* plane point (x,y) -> stage pixels */
function proj(c,x,y){let qx=x-800,qy=y-500;const rx=qx*c.cz-qy*c.sz,ry=qx*c.sz+qy*c.cz;
 const X=c.Cx+c.S*rx,Y=c.Cy+c.S*ry*c.ca,Z=c.S*ry*c.sa,w=1-Z/c.d;return [c.ox+(X-c.ox)/w,c.oy+(Y-c.oy)/w];}
/* the same thing as a matrix for the card (from rotated plane space to clip space) */
function matrix(c){const A=2*c.ox/W-1,B=1-2*c.oy/H,S=c.S;
 const X=[S,0,0,c.Cx],Y=[0,S*c.ca,-S*c.sa,c.Cy],Wr=[0,-S*c.sa/c.d,-S*c.ca/c.d,1];
 const xr=[0,1,2,3].map(i=>2/W*X[i]+A*Wr[i]+(i===3?-2*c.ox/W:0)), yr=[0,1,2,3].map(i=>-2/H*Y[i]+B*Wr[i]+(i===3?2*c.oy/H:0));
 const m=new Float32Array(16);for(let i=0;i<4;i++){m[i*4]=xr[i];m[i*4+1]=yr[i];m[i*4+2]=0;m[i*4+3]=Wr[i];}return m;}

/* ----- pictures: the ground and the sprite sheet ----- */
const GW=PHONE?1400:2000, GH=GW*.625;
const load=src=>new Promise((ok,no)=>{const im=new Image();im.decoding='async';im.onload=()=>ok(im);im.onerror=no;im.src=src;});
const svgImg=(w,h,vb,body)=>load(URL.createObjectURL(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}" preserveAspectRatio="none">${body}</svg>`],{type:'image/svg+xml'})));
async function bakeGround(){const [map,edge,over]=await Promise.all([load('img/oldmap_x.webp'),load('img/edge.webp'),svgImg(GW,GH,'-200 -125 2000 1250',g)]);
 const c=document.createElement('canvas');c.width=GW;c.height=GH;const x=c.getContext('2d');x.drawImage(map,0,0,GW,GH);x.drawImage(over,0,0,GW,GH);
 const k=GW/2000;x.save();x.scale(k,k);x.translate(200,125);
 x.fillStyle='rgba(60,55,48,.7)';x.textAlign='center';x.font='18px '+DISP;x.fillText('С',1440,880-56);
 x.fillStyle='rgba(40,60,70,.55)';x.font='italic 15px '+DISP;x.save();x.translate(1176,488);x.rotate(.08);x.fillText('р. Мамонъ',0,0);x.restore();
 const ell=(cx,cy,rx,ry,stops)=>{x.save();x.translate(cx,cy);x.scale(1,ry/rx);const gr=x.createRadialGradient(0,0,0,0,0,rx);stops.forEach(s=>gr.addColorStop(s[0],s[1]));x.fillStyle=gr;x.fillRect(-rx,-rx,2*rx,2*rx);x.restore();};
 ell(96,330,496,290,[[0,'rgba(20,15,8,.22)'],[.6,'rgba(20,15,8,.09)'],[1,'rgba(20,15,8,0)']]);
 ell(64,660,624,280,[[0,'rgba(255,249,236,.22)'],[.58,'rgba(255,249,236,.08)'],[1,'rgba(255,249,236,0)']]);
 x.restore();x.globalCompositeOperation='destination-in';x.drawImage(edge,0,0,GW,GH);return c;}
const AT=1024;let SH=null;
async function bakeSheet(){let X=4,Y=4,row=0,body='';const pos={};
 Object.keys(KINDS).forEach(k=>{const [w,h,svg,r]=KINDS[k];const pw=Math.ceil(w*r*(PHONE?.75:1)),ph=Math.ceil(h*r*(PHONE?.75:1));if(X+pw+4>AT){X=4;Y+=row+8;row=0;}
  pos[k]=[X/AT,Y/AT,pw/AT,ph/AT];body+=`<svg x="${X}" y="${Y}" width="${pw}" height="${ph}" viewBox="${k==='mona'?'-2 -8 134 108':`0 0 ${w} ${h}`}" preserveAspectRatio="none" overflow="visible">${svg}</svg>`;X+=pw+8;row=Math.max(row,ph);});
 const im=await svgImg(AT,AT,`0 0 ${AT} ${AT}`,body);const c=document.createElement('canvas');c.width=c.height=AT;c.getContext('2d').drawImage(im,0,0);SH=pos;return c;}

/* ----- drawing ----- */
const cv=document.createElement('canvas');cv.className='ygl';cv.setAttribute('aria-hidden','true');plane.textContent='';plane.appendChild(cv);
let gl=cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true})||cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true});
let ctx2=null, ready=false, groundC=null, sheetC=null, G={};
const VS=`attribute vec2 aB;attribute vec2 aC;attribute vec2 aU;attribute vec2 aP;uniform mat4 uM;uniform vec2 uR;uniform vec3 uS;uniform float uG,uT;varying vec2 vU;varying float vL;
void main(){vec2 b=uS.xy+(aB-uS.xy)*uS.z;vec2 q=b-vec2(800.,500.);q=vec2(q.x*uR.x-q.y*uR.y,q.x*uR.y+q.y*uR.x);float gr=aP.x<0.?1.:clamp((uG-aP.x)*2.6,0.,1.);
gl_Position=uM*vec4(q.x+aC.x,q.y,aC.y*gr,1.);vU=aU;float k=0.;if(aP.y>-50.){float ph=fract((uT-aP.y)/4.5);k=ph<.86?0.:(ph<.92?(ph-.86)/.06:(1.-ph)/.08);}vL=k;}`;
const FS=`precision mediump float;uniform sampler2D uX;uniform float uA;varying vec2 vU;varying float vL;
void main(){vec4 c=texture2D(uX,vU);if(vL>0.){float l=dot(c.rgb,vec3(.3,.59,.11));vec3 t=min(vec3(1.),l*vec3(3.,2.3,1.3)+vec3(.14,.09,0.)*c.a);c.rgb=mix(c.rgb,t,vL);}gl_FragColor=c*uA;}`;
const VF=`attribute vec2 aB;attribute vec4 aF;uniform mat4 uM;uniform vec2 uR;uniform vec3 uS;varying vec4 vF;
void main(){vec2 b=uS.xy+(aB-uS.xy)*uS.z;vec2 q=b-vec2(800.,500.);q=vec2(q.x*uR.x-q.y*uR.y,q.x*uR.y+q.y*uR.x);gl_Position=uM*vec4(q,0.,1.);vF=aF;}`;
const FF=`precision mediump float;uniform float uT,uA;uniform vec3 uK,uH;varying vec4 vF;
void main(){float a;vec3 c;if(vF.x<.5){float ph=fract((uT-vF.y)/9.);float k=ph<.8?0.:(ph<.9?(ph-.8)*10.:(1.-ph)*10.);a=.716*k;c=uK;}
else{float m=mod(vF.y+uT*18.125,vF.z);a=vF.w*smoothstep(0.,.7,m)*(1.-smoothstep(2.6,3.4,m));c=uH;}a*=uA;gl_FragColor=vec4(c*a,a);}`;
function prog(vs,fs){const P=gl.createProgram();[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]].forEach(([t,src])=>{const sh=gl.createShader(t);gl.shaderSource(sh,src);gl.compileShader(sh);gl.attachShader(P,sh);});gl.linkProgram(P);
 if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(P));const u={},a={};
 for(let i=0;i<gl.getProgramParameter(P,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(P,i).name;u[n]=gl.getUniformLocation(P,n);}
 for(let i=0;i<gl.getProgramParameter(P,gl.ACTIVE_ATTRIBUTES);i++){const n=gl.getActiveAttrib(P,i).name;a[n]=gl.getAttribLocation(P,n);}return {P,u,a};}
function tex(c){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
 const pot=v=>(v&(v-1))===0, mip=(typeof WebGL2RenderingContext!=='undefined'&&gl instanceof WebGL2RenderingContext)||(pot(c.width)&&pot(c.height));
 if(mip){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);}else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t;}
function buf(arr){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);return b;}
function setupGL(){
 G.sp=prog(VS,FS);G.fx=prog(VF,FF);G.tg=tex(groundC);G.ts=tex(sheetC);
 /* ground: one quad. aB,aC,aU,aP */
 const q=[[-200,-125,0,0],[1800,-125,1,0],[1800,1125,1,1],[-200,-125,0,0],[1800,1125,1,1],[-200,1125,0,1]];
 G.gb=buf(q.flatMap(v=>[v[0],v[1],0,0,v[2],v[3],-1,-99]));G.gn=6;
 /* sprites */
 const sv=[];S_.forEach(o=>{const r=SH[o.k];
  const cs=[[-.5,0],[.5,0],[.5,1],[-.5,0],[.5,1],[-.5,1]];cs.forEach(([cx,cy])=>{sv.push(o.x,o.y,cx*o.w,cy*o.h,r[0]+(cx+.5)*r[2],r[1]+(1-cy)*r[3],o.d,(o.gl==null||PHONE||RM)?-99:o.gl);});});
 G.sb=buf(sv);G.sn=sv.length/8;
 /* effects: gold flicker triangles and the moving glints on the rivers */
 const fv=[];FL.forEach(([a,b,c,dl])=>{[a,b,c].forEach(v=>fv.push(v[0],v[1],0,dl,0,0));});
 const rib=(L,wd,per,al)=>{let u=0;for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),nx=-dy/len*wd/2,ny=dx/len*wd/2;
  const P=[[a[0]+nx,a[1]+ny,u],[b[0]+nx,b[1]+ny,u+len],[b[0]-nx,b[1]-ny,u+len],[a[0]+nx,a[1]+ny,u],[b[0]-nx,b[1]-ny,u+len],[a[0]-nx,a[1]-ny,u]];
  P.forEach(v=>fv.push(v[0],v[1],1,v[2],per,al));u+=len;}};
 rib(YEN,2.2,29,.85);rib(ANG,1.8,33,.6);rib(MAM,1.4,27,.55);
 G.fb=buf(fv);G.fn=fv.length/6;
 gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);ready=true;}
function attr(P,name,size,stride,off){const l=P.a[name];if(l==null||l<0)return;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,size,gl.FLOAT,false,stride*4,off*4);}
function off(P){Object.values(P.a).forEach(l=>gl.disableVertexAttribArray(l));}
const T0=performance.now();
function draw(c){const dpr=Math.min(devicePixelRatio||1,2),bw=Math.round(W*dpr),bh=Math.round(H*dpr);
 if(cv.width!==bw||cv.height!==bh){cv.width=bw;cv.height=bh;}
 const t=RM?0:(performance.now()-T0)/1000, A=cl(p/.12), grow=RM?1:Math.round(cl((p-.18)/.5)*1.6*(window.__yG==null?1:window.__yG)*80)/80;
 if(!gl){draw2(c,A,grow);return;}
 gl.viewport(0,0,bw,bh);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);if(!ready||A<=0)return;
 const M=matrix(c);
 const P=G.sp;gl.useProgram(P.P);gl.uniformMatrix4fv(P.u.uM,false,M);gl.uniform2f(P.u.uR,c.cz,c.sz);gl.uniform1f(P.u.uT,t);gl.uniform1f(P.u.uG,grow);gl.uniform1i(P.u.uX,0);gl.activeTexture(gl.TEXTURE0);
 gl.uniform3f(P.u.uS,800,562.5,U.s);gl.uniform1f(P.u.uA,A*U.a);gl.bindTexture(gl.TEXTURE_2D,G.tg);gl.bindBuffer(gl.ARRAY_BUFFER,G.gb);
 attr(P,'aB',2,8,0);attr(P,'aC',2,8,2);attr(P,'aU',2,8,4);attr(P,'aP',2,8,6);gl.drawArrays(gl.TRIANGLES,0,G.gn);off(P);
 const F=G.fx;gl.useProgram(F.P);gl.uniformMatrix4fv(F.u.uM,false,M);gl.uniform2f(F.u.uR,c.cz,c.sz);gl.uniform3f(F.u.uS,800,562.5,U.s);gl.uniform1f(F.u.uT,t);gl.uniform1f(F.u.uA,A*U.a);
 const gr=GOLD.split(',').map(v=>+v/255);gl.uniform3f(F.u.uK,gr[0],gr[1],gr[2]);gl.uniform3f(F.u.uH,240/255,199/255,131/255);
 gl.bindBuffer(gl.ARRAY_BUFFER,G.fb);attr(F,'aB',2,6,0);attr(F,'aF',4,6,2);gl.drawArrays(gl.TRIANGLES,0,G.fn);off(F);
 gl.useProgram(P.P);gl.uniform3f(P.u.uS,800,500,1);gl.uniform1f(P.u.uA,A);gl.bindTexture(gl.TEXTURE_2D,G.ts);gl.bindBuffer(gl.ARRAY_BUFFER,G.sb);
 attr(P,'aB',2,8,0);attr(P,'aC',2,8,2);attr(P,'aU',2,8,4);attr(P,'aP',2,8,6);gl.drawArrays(gl.TRIANGLES,0,G.sn);off(P);}
/* without a graphics card: a flat picture of the same map */
function draw2(c,A,grow){if(!ctx2)ctx2=cv.getContext('2d');const x=ctx2,dpr=cv.width/W;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);if(!groundC||A<=0)return;
 x.globalAlpha=A*U.a;x.setTransform(dpr*c.S*c.cz,dpr*c.S*c.sz,-dpr*c.S*c.sz,dpr*c.S*c.cz,dpr*c.Cx,dpr*c.Cy);x.drawImage(groundC,-1000,-625,2000,1250);
 if(!sheetC)return;x.globalAlpha=A;S_.forEach(o=>{const pt=proj({...c,ca:1,sa:0},o.x,o.y),r=SH[o.k],gg=Math.max(0,Math.min(1,(grow-o.d)*2.6));if(gg<=0)return;const w=o.w*c.S,h=o.h*c.S*gg;
  x.setTransform(dpr,0,0,dpr,0,0);x.drawImage(sheetC,r[0]*AT,r[1]*AT,r[2]*AT,r[3]*AT,pt[0]-w/2,pt[1]-h,w,h);});}
if(gl){cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;});cv.addEventListener('webglcontextrestored',()=>{if(groundC&&sheetC)setupGL();});}
Promise.all([bakeGround(),bakeSheet()]).then(([a,b])=>{groundC=a;sheetC=b;if(gl){try{setupGL();}catch(e){console.warn(e);gl=null;}}need=true;}).catch(e=>console.warn('ymap',e));

/* ----- labels ----- */
let pw=null;const pinW=()=>pw||(pw=yps.map(el=>el.firstChild.offsetWidth));
addEventListener('resize',()=>{pw=null;fit();need=true;});new ResizeObserver(()=>{fit();need=true;}).observe(stage);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{pw=null;need=true;});
function labels(c){const gv=cl((p-.5)/.25),w=pinW();PL.forEach((pp,i)=>{const el=yps[i],[x,y]=proj(c,pp.x,pp.y),hw=w[i]/2+10,lx=Math.max(hw,Math.min(W-hw,x))-x,o=cl(gv*1.6-i*.1);
 el.style.transform=`translate(${x.toFixed(1)}px,${Math.max(150,y).toFixed(1)}px)`;el.firstChild.style.marginLeft=lx.toFixed(0)+'px';
 el.style.opacity=o;el.style.pointerEvents=o>.6?'auto':'none';el.style.setProperty('--u',((1-o)*24).toFixed(1)+'px');});}

/* ----- going in: the map melts away and the story is already there underneath ----- */
let busy=false;
function dissolve(to,i){if(busy)return;const t=document.getElementById(to==='yen'?'intro':to)||document.getElementById(to);if(!t)return;busy=true;clearTimeout(ct);card.classList.remove('on');
 const c=cam||camera(),pt=proj(c,PL[i||0].x,PL[i||0].y);
 window.__swStop&&window.__swStop();
 const ss=stage.style;ss.position='fixed';ss.left=ss.top='0';ss.width='100%';ss.height='100vh';ss.height='100svh';ss.zIndex='60';ss.opacity='1';ss.transformOrigin=pt[0].toFixed(0)+'px '+pt[1].toFixed(0)+'px';
 const y=to==='yen'?t.getBoundingClientRect().top+scrollY:t.getBoundingClientRect().top+scrollY+(to==='gold'?innerHeight*.3:innerHeight*.12);
 requestAnimationFrame(()=>{scrollTo(0,y);window.ScrollTrigger&&ScrollTrigger.update();
  if(to==='yen'){if(!RM)gsap.fromTo(t,{opacity:0},{opacity:1,duration:1.9,delay:.2,ease:'power1.inOut',clearProps:'opacity'});if(window.playIntro)setTimeout(window.playIntro,500);}
  gsap.timeline({onComplete:()=>{gsap.set(stage,{clearProps:'all'});busy=false;need=true;}})
   .to(stage,{scale:RM?1:1.35,duration:1.6,ease:'power2.in'},0).to(stage,{opacity:0,duration:1.25,ease:'power1.inOut'},.3);});}
window.__yGo=dissolve;
const atMap=()=>{if(busy||document.body.classList.contains('locked')||!vis)return false;const r=sec.getBoundingClientRect();return r.top>-H*.2&&r.top<H*.2;};
const block=e=>{e.preventDefault();e.stopImmediatePropagation();};
addEventListener('wheel',e=>{if(busy){block(e);return;}if(e.deltaY>4&&atMap()&&!(e.target.closest&&e.target.closest('#ycard'))){block(e);dissolve('yen',0);}},{capture:true,passive:false});
let ty0=null;addEventListener('touchstart',e=>{ty0=e.touches[0].clientY;},{capture:true,passive:true});
addEventListener('touchmove',e=>{if(busy){block(e);return;}if(ty0==null)return;const dy=ty0-e.touches[0].clientY;
 if(dy>14&&atMap()&&!(e.target.closest&&e.target.closest('#ycard'))){block(e);ty0=null;dissolve('yen',0);}},{capture:true,passive:false});
addEventListener('keydown',e=>{if((e.key==='ArrowDown'||e.key==='PageDown'||e.key===' ')&&atMap()&&!(e.target.closest&&e.target.closest('input,textarea,button,[contenteditable]'))){e.preventDefault();dissolve('yen',0);}});

/* ----- the loop: runs only while the map is on screen ----- */
let need=true,last=performance.now(),key='',drawn=0;
const io=new IntersectionObserver(es=>es.forEach(e=>{vis=e.isIntersecting;if(vis){if(!document.body.classList.contains('locked'))target=1;need=true;}}),{rootMargin:'100px'});let vis=false;io.observe(sec);
function frame(now){const dt=Math.min(64,now-last);last=now;
 if((vis||busy)&&!document.hidden){
  const f=r=>1-Math.pow(1-r,dt/16.67);
  if(!busy){const r=sec.getBoundingClientRect();stage.style.opacity=cl((r.bottom-H)/(H*.4)).toFixed(3);}
  if(RM)p=target;else p+=(target-p)*f(.05);mx+=(tx-mx)*f(.06);my+=(ty-my)*f(.06);
  cam=camera();
  const k=p.toFixed(4)+'|'+mx.toFixed(3)+'|'+my.toFixed(3)+'|'+W+'|'+H+'|'+(pw?1:0), mv=k!==key||need||busy||U.a<1||window.__yG<1;
  /* while nothing moves only the glints run: half the frames are enough */
  if(mv||now-drawn>30){drawn=now;draw(cam);}
  if(k!==key||need){key=k;labels(cam);}need=false;}
 requestAnimationFrame(frame);}
requestAnimationFrame(frame);
})();
