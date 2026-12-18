(function(){
const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const $ = (s,r)=>[...(r||document).querySelectorAll(s)];
const story = document.getElementById('story');
gsap.registerPlugin(ScrollTrigger);

/* ---------- text: split into words ---------- */
$('.rv').forEach(el=>{
  const walk = n=>{
    [...n.childNodes].forEach(c=>{
      if(c.nodeType===3){
        const f=document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(t=>{
          if(!t) return;
          if(/^\s+$/.test(t)){f.appendChild(document.createTextNode(' '));return;}
          const w=document.createElement('span');w.className='w';
          const i=document.createElement('span');i.textContent=t;w.appendChild(i);f.appendChild(w);
        });
        n.replaceChild(f,c);
      } else if(c.nodeType===1) walk(c);
    });
  };
  walk(el);
  // gradient text inside clipped words: move gradient to inner spans
  $('em .w>span',el).forEach(s=>{s.style.cssText+='background:inherit;-webkit-background-clip:text;background-clip:text;color:transparent';});
  $('em',el).forEach(e=>{$('.w',e).forEach(w=>w.style.background='inherit');});
  {const H=/^H/.test(el.tagName),ws=$('.w>span',el);const BL=H&&innerWidth>760;gsap.fromTo(ws,BL?{opacity:0,filter:'blur(10px)'}:{opacity:0},Object.assign({y:0,opacity:1,duration:H?1.35:1.1,ease:'power4.out',stagger:H?.05:Math.min(.035,.9/Math.max(1,ws.length)),scrollTrigger:{trigger:el,start:'top 82%',toggleActions:'play none none none'}},BL?{filter:'blur(0px)',clearProps:'filter'}:{}));}
});
if(RM) $('.w>span').forEach(s=>s.style.transform='none');

/* ---------- intro ---------- */
(function(){
  const em=document.querySelector('#intro h1 em'); const t=em.textContent; em.textContent='';
  [...t].forEach(c=>{const s=document.createElement('span');s.className='ch';s.textContent=c;
    em.appendChild(s);});
  const tl=gsap.timeline({delay:.3});
  tl.to('#intro h1 .ch',{opacity:1,y:0,rotate:0,filter:'blur(0px)',duration:1.6,ease:'expo.out',stagger:.07})
    .to('#intro .sub',{opacity:1,duration:1.2},'-=.8').to('#hint',{opacity:1,duration:1},'-=.5');
  window.playIntro=()=>gsap.fromTo('#intro h1 .ch',{opacity:0,y:'60%',rotate:8,filter:'blur(18px)'},{opacity:1,y:0,rotate:0,filter:'blur(0px)',duration:1.6,ease:'expo.out',stagger:.07});
  gsap.to('#intro h1',{yPercent:-40,scale:.86,opacity:0,ease:'none',scrollTrigger:{trigger:'#intro',start:'top top',end:'bottom 30%',scrub:.6}});
  gsap.to('#intro .sub,#hint',{opacity:0,ease:'none',immediateRender:false,scrollTrigger:{trigger:'#intro',start:'10% top',end:'40% top',scrub:true}});
})();

/* ---------- photos: develop + parallax + tilt ---------- */
$('.ph').forEach(ph=>{
  const fr=ph.querySelector('.fr'), img=ph.querySelector('img'), cap=ph.querySelector('figcaption');
  const rot=parseFloat(ph.dataset.rot||0);
  gsap.set(ph,{rotate:rot*2.2});
  const tl=gsap.timeline({scrollTrigger:{trigger:ph,start:'top 80%',toggleActions:'play none none none'}});
  tl.to(fr,{clipPath:'inset(0% 0 0 0)',duration:1.5,ease:'power3.inOut'})
    .to(img,{scale:1,filter:'blur(0px) brightness(1) sepia(.25)',duration:2.4,ease:'power2.out'},0)
    .to(ph,{rotate:rot,duration:2.2,ease:'power3.out'},0)
    .to(cap,{opacity:1,duration:1},1.1);
  ph.addEventListener('pointermove',e=>{const r=ph.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    gsap.to(fr,{rotateY:x*10,rotateX:-y*10,transformPerspective:700,duration:.5});});
  ph.addEventListener('pointerleave',()=>gsap.to(fr,{rotateY:0,rotateX:0,duration:.9}));
});

/* ---------- giant words drift sideways, backgrounds drift ---------- */
$('.yr').forEach(y=>{const x=parseFloat(y.dataset.x||15);
  gsap.from(y,{xPercent:x*.6,duration:2.6,ease:'power3.out',scrollTrigger:{trigger:y.parentNode,start:'top 85%',toggleActions:'play none none none'}});});
$('.bgimg[data-par]').forEach(b=>gsap.set(b,{scale:1.12}));
$('.sc[data-bg]').forEach(s=>ScrollTrigger.create({trigger:s,start:'top 55%',end:'bottom 55%',
  onToggle:self=>{if(self.isActive) gsap.to(document.documentElement,{'--bg':s.dataset.bg,duration:1.4});}}));
gsap.to('#bar',{scaleX:1,ease:'none',scrollTrigger:{trigger:story,start:'top top',end:'bottom bottom',scrub:.3}});

/* ---------- gold: pinned, moves sideways ---------- */
(function(){
  const sec=document.getElementById('gold'), track=sec.querySelector('.track');
  const tw=gsap.to(track,{x:()=>-(track.scrollWidth-innerWidth),ease:'none',
    scrollTrigger:{trigger:sec,start:'top top',end:'bottom bottom',scrub:.7,invalidateOnRefresh:true}});
  $('.prk',sec).forEach(el=>gsap.from(el,{opacity:0,y:22,duration:.8,ease:'power2.out',scrollTrigger:{trigger:el,containerAnimation:tw,start:'left 82%',toggleActions:'play none none none'}}));
  $('.river .rl,.river .rw,.river .rt',sec).forEach(pth=>{const L=pth.getTotalLength();pth.style.strokeDasharray=L;pth.style.strokeDashoffset=L;
    gsap.to(pth,{strokeDashoffset:0,duration:3.2,ease:'power1.inOut',scrollTrigger:{trigger:pth.closest('.river'),containerAnimation:tw,start:'left 95%',toggleActions:'play none none none'}});});
  $('.pic img',sec).forEach(i=>gsap.fromTo(i,{xPercent:-12},{xPercent:0,ease:'none',scrollTrigger:{trigger:sec,start:'top top',end:'bottom bottom',scrub:true}}));
  // hand-drawn taiga
  const svg=document.getElementById('trees'); const W=1600,H=400; svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.setAttribute('preserveAspectRatio','xMidYMax slice');
  let rnd=(a=>()=>(a=(a*16807)%2147483647)/2147483647)(77), d=[];
  for(let x=10;x<W;x+=18+rnd()*46){
    const h=90+rnd()*230, b=H, w=h*.2; let p=`M${x} ${b} L${x+rnd()*4-2} ${b-h}`;
    for(let k=1;k<7;k++){const yy=b-h+k*h/7, ww=w*k/7*(.7+rnd()*.6);
      p+=` M${x-ww} ${yy+6+rnd()*6} L${x} ${yy-4} L${x+ww} ${yy+6+rnd()*6}`;}
    d.push(p);
  }
  d.forEach(p=>{const e=document.createElementNS('http://www.w3.org/2000/svg','path');
    e.setAttribute('d',p);e.setAttribute('fill','none');e.setAttribute('stroke','#6B6255');e.setAttribute('stroke-width','1.3');e.setAttribute('stroke-linecap','round');
    svg.appendChild(e);const L=e.getTotalLength();e.style.strokeDasharray=L;e.style.strokeDashoffset=L;});
  gsap.to($('path',svg),{strokeDashoffset:0,duration:1.4,ease:'power2.out',stagger:{each:.012},
    scrollTrigger:{trigger:sec,start:'top 60%',toggleActions:'play none none none'}});
  gsap.to(svg,{xPercent:-6,ease:'none',scrollTrigger:{trigger:sec,start:'top top',end:'bottom bottom',scrub:true}});
})();

/* ---------- voice: five staff lines sing, then go silent ---------- */
(function(){
  const svg=document.getElementById('staff'); const N=5, paths=[]; let amp={v:0}, W=1000,H=300;
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  for(let i=0;i<N;i++){const e=document.createElementNS('http://www.w3.org/2000/svg','path');
    e.setAttribute('fill','none');e.setAttribute('stroke','#E9B464');e.setAttribute('stroke-width','1');e.setAttribute('opacity',.55);e.setAttribute('vector-effect','non-scaling-stroke');svg.appendChild(e);paths.push(e);}
  const sec=document.getElementById('voice');
  const NB=document.createElement('div');NB.className='vnotes';NB.setAttribute('aria-hidden','true');svg.after(NB);
  const NT=[[1,1,120],[2,0,205],[0,1,290],[3,0,372],[1,0,452],[2,1,540],[4,0,622],[2,0,700],[1,1,784],[3,1,866]].map(([i,h,x],k)=>{const e=document.createElement('i');e.style.animationDelay=(-k*.41).toFixed(2)+'s';NB.appendChild(e);return {e,i,h,x};});
  let nw=0,nh=0;const nfit=()=>{nw=NB.clientWidth;nh=NB.clientHeight;};new ResizeObserver(nfit).observe(NB);
  ScrollTrigger.create({trigger:sec,start:'top bottom',end:'bottom top',scrub:true,
    onUpdate:s=>{const p=s.progress; amp.v = p<.5 ? Math.sin(Math.min(1,p/.4)*Math.PI/2) : Math.max(0,1-(p-.5)/.18);}});
  let on=false; new IntersectionObserver(e=>on=e[0].isIntersecting).observe(sec);
  function draw(t){
    if(on){ for(let i=0;i<N;i++){ let d=''; const y0=H/2+(i-2)*22;
      for(let x=0;x<=W;x+=20){ const env=Math.sin(Math.PI*x/W);
        const y=y0+amp.v*env*(Math.sin(x*.012+t*.0016+i*.5)*34+Math.sin(x*.031-t*.0023+i)*14);
        d+=(x?'L':'M')+x+' '+y.toFixed(1);} paths[i].setAttribute('d',d);}
      if(!nw)nfit(); NT.forEach(n=>{const x=n.x, env=Math.sin(Math.PI*x/W), y=H/2+(n.i-2)*22-n.h*11+amp.v*env*(Math.sin(x*.012+t*.0016+n.i*.5)*34+Math.sin(x*.031-t*.0023+n.i)*14);n.e.style.transform=`translate(${(x/W*nw).toFixed(1)}px,${(y/H*nh).toFixed(1)}px)`;}); }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();

/* ---------- the line: one continuous thread through the whole story ---------- */
const NS='http://www.w3.org/2000/svg';
const svg=document.getElementById('line'), gPaths=document.getElementById('paths'), gDots=document.getElementById('dots');
const clipr=document.getElementById('clipr'), tip=document.getElementById('tip'), tipg=document.getElementById('tipg');
gPaths.removeAttribute('filter');
tipg.style.fill='var(--gold2)'; tip.style.fill='var(--gold3)';
let lut=[], marks=[], maxY=0, firstY=0, sTop=0;
function pos(el){const r=el.getBoundingClientRect(), s=story.getBoundingClientRect();return {x:r.left-s.left+r.width/2,y:r.top-s.top};}
function mk(d,cls){const p=document.createElementNS(NS,'path');p.setAttribute('d',d);p.setAttribute('fill','none');p.setAttribute('stroke-linecap','round');p.setAttribute('stroke-linejoin','round');
  const st=p.style;
  if(cls==='glow'){st.stroke='var(--gold)';st.strokeWidth='8';st.opacity='.1';}
  if(cls==='main'){st.stroke='var(--gold)';st.strokeWidth='2.2';}
  if(cls==='dash'){st.stroke='var(--gold)';st.strokeWidth='2';st.strokeDasharray='2 10';st.opacity='.85';}
  if(cls==='br'){st.stroke='var(--gold)';st.strokeWidth='1.6';st.opacity='.9';}
  if(cls==='fade'){st.stroke='var(--gold2)';st.strokeWidth='1.4';st.strokeDasharray='1 7';}
  gPaths.appendChild(p);return p;}
function curve(a,b){const dy=(b.y-a.y)*.5;return `M${a.x} ${a.y} C${a.x} ${a.y+dy} ${b.x} ${b.y-dy} ${b.x} ${b.y}`;}
/* smooth curve through points (Catmull-Rom as cubic Bezier) */
function smooth(P,acc){const f=v=>v.toFixed(1);let d=`M${f(P[0].x)} ${f(P[0].y)}`;
  for(let i=0;i<P.length-1;i++){const p0=P[i-1]||P[i],p1=P[i],p2=P[i+1],p3=P[i+2]||p2;
    const c1x=p1.x+(p2.x-p0.x)/6,c1y=p1.y+(p2.y-p0.y)/6,c2x=p2.x-(p3.x-p1.x)/6,c2y=p2.y-(p3.y-p1.y)/6;
    d+=` C${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(p2.x)} ${f(p2.y)}`;
    if(acc){const n=Math.max(6,Math.min(40,Math.ceil((p2.y-p1.y)/14)));
      for(let k=0;k<=n;k++){const t=k/n,u=1-t,a=u*u*u,b=3*u*u*t,c=3*u*t*t,e=t*t*t;
        acc.push([a*p1.y+b*c1y+c*c2y+e*p2.y, a*p1.x+b*c1x+c*c2x+e*p2.x]);}}}
  return d;}
let builtKey='';
function build(force){
  /* drawn once, then only revealed: rebuild only when the page geometry really changed */
  const key=story.offsetWidth+'x'+story.offsetHeight+'x'+innerHeight+'x'+(document.body.classList.contains('locked')?1:0);
  if(force!==true&&key===builtKey) {sTop=story.getBoundingClientRect().top+scrollY; return;} builtKey=key;
  gPaths.innerHTML='';gDots.innerHTML='';if(typeof hiY!=='undefined')hiY=0;window.__sL=null;$('.lab').forEach(l=>l.remove());lut=[];marks=[];
  sTop=story.getBoundingClientRect().top+scrollY;
  const W=story.offsetWidth,H=story.offsetHeight,ih=innerHeight,wide=innerWidth>760;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  let nodes=$('.node.main').filter(n=>!n.closest('#gold')).map(n=>({el:n,...pos(n),dash:!!n.dataset.dash}));
  /* the thread ends where it splits into the last generation */
  const sonsFrom=$('.lf2.son').map(l=>l.dataset.from), lastSplit=sonsFrom.length?sonsFrom[sonsFrom.length-1]:null;
  const cut=nodes.findIndex(n=>n.el.id===lastSplit); if(cut>0) nodes=nodes.slice(0,cut+1);
  /* a person the thread passes through (our ancestor): insert his card into the main path */
  const vias=[];
  $('.lf2[data-via]').forEach(lf=>{const k=nodes.findIndex(n=>n.el.id===lf.dataset.from); if(k<0) return;
    const r=lf.getBoundingClientRect(), s=story.getBoundingClientRect(), im=lf.querySelector('img,.mono'), ir=(im||lf).getBoundingClientRect();
    const x=ir.left-s.left+ir.width/2, top={el:lf,x,y:ir.top-s.top-6,via:1}, bot={el:lf,x,y:r.bottom-s.top+18,via:1};
    vias.push({lf,y:top.y}); nodes.splice(k+1,0,top,bot);});
  /* the two brothers: one fork just above their portraits, the thread comes straight down into it (a clean V) */
  let fork=null; const vl=$('.lf2[data-via]')[0];
  if(vl){const v=vias.find(q=>q.lf===vl), n=nodes.find(q=>q.el.id===vl.dataset.from), sb=$('.lf2.son',vl.parentElement).find(e=>e!==vl);
    if(v&&n&&sb){const im=sb.querySelector('img,.mono')||sb, gr=im.getBoundingClientRect(), s=story.getBoundingClientRect(), fh=wide?170:130;
      const vx=nodes[nodes.indexOf(n)+1].x, gx=gr.left-s.left+gr.width/2, gy=gr.top-s.top-6, fy=v.y-fh;
      fork={x:(vx+gx)/2,y:fy-n.y<60?n.y:fy,atNode:fy-n.y<60,gx,gy,vy:v.y,lf:sb};}}
  firstY=nodes[0].y; maxY=nodes[nodes.length-1].y;
  const lastDash=0; /* one solid thread from the very start: no dotted prelude */
  /* gold mines: the page thread stops at the chapter top and resumes at its bottom;
     in between the thread lives inside the moving track (see buildGold) */
  const gs=document.getElementById('gold'), g0=gs?gs.offsetTop:1e9, gh=gs?gs.offsetHeight:0, g1=g0+gh;
  /* "Линия ветвится": go round the text, swinging wider on the right, then come into the split */
  const kt=document.querySelector('#kids .txt'), nk=nodes.find(n=>n.el.id==='nKids'); let kz=null;
  if(kt&&nk){const r=kt.getBoundingClientRect(), s=story.getBoundingClientRect(), L=r.left-s.left, R=r.right-s.right+W, T=r.top-s.top, B=r.bottom-s.top;
    const left=nk.x<W*.3, edge=v=>left?Math.max(9,L-v):Math.min(W-9,R+v);
    const xr=wide?Math.min(W-40,R+80):edge(14), xr2=wide?Math.min(W-30,R+120):edge(16);
    kz={a:T-(wide?420:260), b:nk.y, pts:[{x:W/2+(xr-W/2)*.55,y:T-(wide?250:160),keep:1},{x:xr,y:T+(B-T)*.08,keep:1},{x:xr2,y:T+(B-T)*.55,keep:1},{x:xr2+(nk.x-xr2)*.5,y:B+(nk.y-B)*.5,keep:1}]};}
  const busy=y=>(gs&&y>g0-300&&y<g1+300)||(kz&&y>kz.a&&y<kz.b)||(fork&&y>fork.y-(wide?320:240)&&y<fork.vy+4);
  /* points: every node, plus gentle swings left and right between far-apart nodes */
  const rnd=(a=>()=>(a=(a*16807)%2147483647)/2147483647)(11); let side=1; const pts=[];
  nodes.forEach((n,i)=>{
    if(i){const a=nodes[i-1],gap=n.y-a.y,k=(n.via&&a.via)?0:Math.floor(gap/(wide?560:460));
      for(let j=1;j<=k;j++){const y=a.y+gap*j/(k+1); side=-side; if(busy(y)) continue;
        pts.push(wide?{x:W/2+side*W*(.09+rnd()*.12),y}:{x:Math.max(9,a.x+(side>0?W*(.03+rnd()*.03):-W*(.02+rnd()*.02))),y});}}
    pts.push({x:n.x,y:n.y,node:i});
  });
  if(gs&&gh) pts.push({x:W/2,y:g0-170,keep:1},{x:W/2,y:g0,keep:1},{x:W/2,y:g1,keep:1},{x:W/2,y:g1+120,keep:1});
  if(kz) pts.push(...kz.pts);
  if(fork){pts.push({x:fork.x,y:fork.y-(wide?120:90),keep:1}); if(!fork.atNode) pts.push({x:fork.x,y:fork.y,keep:1,fork:1});}
  pts.sort((p,q)=>p.y-q.y);
  /* keep points from bunching up */
  const P=[];pts.forEach(p=>{const l=P[P.length-1]; if(l&&p.y-l.y<18&&!p.node&&p.node!==0&&!p.keep) return; P.push(p);});
  if(fork&&fork.atNode){const q=P.find(p=>p.node!==undefined&&Math.abs(p.y-fork.y)<1); if(q){q.fork=1; fork.x=q.x;}}
  const j=P.findIndex(p=>p.node===lastDash);
  if(j>0){mk(smooth(P.slice(0,j+1),lut),'dash');}
  const mainP=P.slice(Math.max(0,j)), mA=mainP.filter(p=>p.y<=g0), mB=mainP.filter(p=>p.y>=g1);
  const dMain=(gs&&gh&&mA.length>1&&mB.length>1)?smooth(mA,lut)+' '+smooth(mB,lut):smooth(mainP,lut);
  gActive=gs&&gh?[g0,g1]:null; buildGold(W,ih,wide);
  mk(dMain,'glow'); mk(dMain,'main');
  if(fork){const i=P.findIndex(p=>p.fork); if(i>0&&P[i+1]){const p0=P[i-1],p1=P[i],p2=P[i+1],p3=P[i+2]||p2, X=v=>2*p1.x-v, fx=fork.gx-X(p2.x), fy=fork.gy-p2.y;
    const c1x=p1.x+(p2.x-p0.x)/6,c1y=p1.y+(p2.y-p0.y)/6,c2x=p2.x-(p3.x-p1.x)/6,c2y=p2.y-(p3.y-p1.y)/6, f=v=>v.toFixed(1);
    mk(`M${f(p1.x)} ${f(p1.y)} C${f(X(c1x))} ${f(c1y)} ${f(X(c2x)+fx)} ${f(c2y+fy)} ${f(fork.gx)} ${f(fork.gy)}`,'br');
    const lf=fork.lf; marks.push({y:fork.gy,on:false,show(v){lf.classList.toggle('on',v);}}); lf.dataset.done=1;}}
  nodes.forEach(n=>{ if(!n.el.dataset.name) return;
    const c=document.createElementNS(NS,'circle');c.setAttribute('cx',n.x);c.setAttribute('cy',n.y);c.setAttribute('r',0);c.style.fill='var(--ink)';c.style.stroke='var(--gold2)';c.setAttribute('stroke-width',1.5);gDots.appendChild(c);
    const l=document.createElement('div');l.className='lab';l.textContent=n.el.dataset.name;l.style.left=n.x+'px';l.style.top=n.y+'px';story.appendChild(l);
    marks.push({y:n.y,on:false,show(v){gsap.to(c,{attr:{r:v?6:0},duration:v?.6:.3,ease:v?'back.out(3)':'power2.in'});l.classList.toggle('on',v);}});
  });
  /* branches: four children beside Isai, two brothers, three sons at the end */
  let sp=null; /* phones: the last generation sits in one row, the thread comes down the margin and splits above it */
  $('.leaf,.lf2').forEach(lf=>{const a=pos(document.getElementById(lf.dataset.from)), r=lf.getBoundingClientRect(), s=story.getBoundingClientRect(), son=lf.classList.contains('son');
    const b=son?{x:r.left-s.left+r.width/2,y:r.top-s.top-(lf.querySelector('img,.mono')?74:10)}:{x:r.left-s.left+(wide?r.width*.3:-14),y:r.top-s.top-12};
    const last=lf.dataset.from===lastSplit;
    if(lf.dataset.via){marks.push({y:b.y,on:false,show(v){lf.classList.toggle('on',v);}});return;}
    if(lf.dataset.done){delete lf.dataset.done;return;}
    if(last&&!wide){if(!sp){const top=lf.parentElement.getBoundingClientRect().top-s.top; sp={x:W/2,y:top-120};
        mk(`M${a.x} ${a.y} C${a.x} ${sp.y-160} ${sp.x} ${sp.y-120} ${sp.x} ${sp.y}`,'main');}
      mk(curve(sp,b),'main'); const yb=r.bottom-s.top+16; mk(`M${b.x} ${yb} L${b.x} ${yb+ih*.16}`,'fade');}
    else{mk(curve(a,b),last?'main':'br');
      if(last){mk(`M${b.x} ${b.y+150} L${b.x} ${b.y+150+ih*.22}`,'fade');}}
    marks.push({y:b.y,on:false,show(v){lf.classList.toggle('on',v);}});});
  lut.sort((p,q)=>p[0]-q[0]);
  const bottom=Math.max(maxY,...marks.map(m=>m.y))+ih*.4; maxY=Math.max(maxY,bottom);
}
/* ---- gold chapter: the thread turns right, joins the river through the mines, leaves it and goes down ---- */
let gActive=null, G=null, gRev=0, gHi=0;
function buildGold(W,ih,wide){
  const sec=document.getElementById('gold'); if(!sec) return; const track=sec.querySelector('.track'), pin=sec.querySelector('.pin');
  if(G&&G.svg) G.svg.remove(); G=null; gHi=0; if(!track||!track.offsetWidth) return;
  const tl=track.getBoundingClientRect(), rel=el=>{const r=el.getBoundingClientRect();return {l:r.left-tl.left,t:r.top-tl.top,r:r.right-tl.left,b:r.bottom-tl.top};};
  const sw=track.scrollWidth, H=pin.offsetHeight, rsvg=sec.querySelector('.river svg'); if(!rsvg) return;
  const rv=rel(rsvg), sx=(rv.r-rv.l)/1600, sy=(rv.b-rv.t)/260, M=(x,y)=>({x:rv.l+x*sx,y:rv.t+y*sy});
  const before=[...track.children].slice(0,[...track.children].findIndex(c=>c.classList.contains('river')));
  const tops=before.filter(c=>!c.classList.contains('pic')).map(c=>{const e=c.querySelector('em,p')||c;return rel(e).t;});
  const laneY=Math.max(ih*.08,Math.min(ih*.4,Math.min(...tops)-(wide?70:50)));
  const after=[...sec.querySelectorAll('.yrdocs,.river~.txt')].map(rel);
  const lowY=Math.max(ih*.62,Math.min(ih*.92,Math.max(...after.map(r=>r.b))+(wide?50:36)));
  const yd=sec.querySelector('.yrdocs'), ydl=yd?rel(yd).l:rv.r+120;
  const Xe=W/2+(sw-innerWidth);   /* lands under the page thread when the pin lets go */
  const segs=[], A=(p0,c1,c2,p3,ph)=>segs.push({p0,c1,c2,p3,ph});
  const r0={x:W/2,y:0}, turn=Math.min(240,W*.2);
  const tA={x:W/2+turn,y:laneY};
  A(r0,{x:W/2,y:laneY*.8},{x:W/2+turn*.25,y:laneY},tA,'y');             /* the sharp turn to the right */
  const R=[[0,150],[180,70],[320,215],[520,150],[720,85],[850,60],[1040,150],[1230,240],[1380,215],[1600,110]].map(q=>M(q[0],q[1]));
  const jd=Math.min(260,(R[0].x-tA.x)*.4), B={x:R[0].x-jd,y:laneY};
  A(tA,{x:tA.x+(B.x-tA.x)/3,y:laneY-(wide?26:14)},{x:tA.x+(B.x-tA.x)*2/3,y:laneY+(wide?26:14)},B,'x');
  const t0={x:R[1].x-R[0].x,y:R[1].y-R[0].y}, n0=Math.hypot(t0.x,t0.y)||1;
  A(B,{x:B.x+jd*.55,y:laneY},{x:R[0].x-t0.x/n0*jd*.5,y:R[0].y-t0.y/n0*jd*.5},R[0],'x');  /* joins the river */
  for(let i=0;i<9;i+=3) A(R[i],R[i+1],R[i+2],R[i+3],'x');                          /* runs along it through the mines */
  const R1=R[9], t1={x:R1.x-R[8].x,y:R1.y-R[8].y}, n1=Math.hypot(t1.x,t1.y)||1;
  const gx=Math.min(ydl-30,R1.x+Math.max(60,(ydl-R1.x)*.6)), D={x:gx+40,y:lowY};
  A(R1,{x:R1.x+t1.x/n1*90,y:R1.y+t1.y/n1*90},{x:gx,y:lowY-(lowY-R1.y)*.45},D,'x');  /* leaves it and dives */
  const E={x:Math.max(D.x+80,Xe-140),y:lowY};
  A(D,{x:D.x+(E.x-D.x)/3,y:lowY+8},{x:D.x+(E.x-D.x)*2/3,y:lowY-8},E,'x');
  A(E,{x:E.x+100,y:lowY},{x:Xe,y:lowY+(H-lowY)*.35},{x:Xe,y:H},'y');                 /* and goes down into the page */
  const f=v=>v.toFixed(1); let d=`M${f(r0.x)} ${f(r0.y)}`; const L=[]; let len=0, prev=r0;
  segs.forEach(sg=>{d+=` C${f(sg.c1.x)} ${f(sg.c1.y)} ${f(sg.c2.x)} ${f(sg.c2.y)} ${f(sg.p3.x)} ${f(sg.p3.y)}`;
    const n=Math.max(8,Math.ceil(Math.hypot(sg.p3.x-sg.p0.x,sg.p3.y-sg.p0.y)/24));
    for(let k=1;k<=n;k++){const t=k/n,u=1-t,a=u*u*u,b=3*u*u*t,c=3*u*t*t,e=t*t*t;
      const p={x:a*sg.p0.x+b*sg.c1.x+c*sg.c2.x+e*sg.p3.x,y:a*sg.p0.y+b*sg.c1.y+c*sg.c2.y+e*sg.p3.y};
      len+=Math.hypot(p.x-prev.x,p.y-prev.y); prev=p; L.push({x:p.x,y:p.y,l:len,ph:sg.ph});}});
  const g=document.createElementNS(NS,'svg'); g.setAttribute('class','gthr'); g.setAttribute('aria-hidden','true');
  g.setAttribute('width',sw); g.setAttribute('height',H); g.setAttribute('viewBox',`0 0 ${sw} ${H}`);
  g.style.cssText='position:absolute;left:0;top:0;overflow:visible;pointer-events:none;z-index:3';
  const mkp=(w,o)=>{const p=document.createElementNS(NS,'path');p.setAttribute('d',d);p.setAttribute('fill','none');p.setAttribute('stroke-linecap','round');
    p.style.stroke='var(--gold)';p.style.strokeWidth=w;p.style.opacity=o;p.style.strokeDasharray=len;p.style.strokeDashoffset=len;g.appendChild(p);return p;};
  const glow=mkp(8,.1), line=mkp(2.2,1);
  const tg=document.createElementNS(NS,'circle'); tg.setAttribute('r',9); tg.style.fill='var(--gold2)'; tg.style.opacity=0; g.appendChild(tg);
  const tc=document.createElementNS(NS,'circle'); tc.setAttribute('r',3); tc.style.fill='var(--gold3)'; tc.style.opacity=0; g.appendChild(tc);
  track.insertBefore(g,track.firstChild);
  G={svg:g,L,len,glow,line,tg,tc,track,pin,F:W*.55};
}
function goldFrame(){
  if(!G) return null;
  const pr=G.pin.getBoundingClientRect(), tx=gsap.getProperty(G.track,'x')||0, fy=innerHeight*.56-pr.top, L=G.L;
  let i=0; for(;i<L.length;i++){const p=L[i]; if(p.ph==='y'?p.y>fy:p.x+tx>G.F) break;}
  const want=gHi=Math.max(gHi,i?L[i-1].l:(fy>0?Math.min(fy,L[0].l):0)), was=gRev;
  {const sp=Math.abs(tx-(G.ptx??tx))+Math.abs(fy-(G.pfy??fy));G.ptx=tx;G.pfy=fy;G.v=(G.v||0)*.8+sp*.2;const cap=Math.max(7,G.v*1.7),st=(want-gRev)*(RM?1:.2);gRev+=RM?st:Math.max(-cap,Math.min(cap,st));} if(Math.abs(want-gRev)<.5) gRev=want;
  G.line.style.strokeDashoffset=G.glow.style.strokeDashoffset=G.len-gRev;
  let k=0; while(k<L.length-1&&L[k].l<gRev) k++; const p=L[k];
  const on=gRev>1&&gRev<G.len-2&&pr.top<innerHeight&&pr.bottom>0;
  G.tc.setAttribute('cx',p.x);G.tc.setAttribute('cy',p.y);G.tg.setAttribute('cx',p.x);G.tg.setAttribute('cy',p.y);
  G.tc.style.opacity=on?1:0; G.tg.style.opacity=on?.35:0;
  return on?{x:pr.left+p.x+tx,y:pr.top+p.y,sp:Math.abs(gRev-was)/2.5}:null;
}
function xAt(y){ if(y<=lut[0][0]) return lut[0][1]; let lo=0,hi=lut.length-1; if(y>=lut[hi][0]) return lut[hi][1];
  while(hi-lo>1){const m=(lo+hi)>>1; if(lut[m][0]<y) lo=m; else hi=m;} const a=lut[lo],b=lut[hi],t=(y-a[0])/((b[0]-a[0])||1); return a[1]+(b[1]-a[1])*t; }
let cur=0, tipV={x:0,y:0,sp:0}, endTip=0, hiY=0;
function frame(){
  const target=hiY=Math.max(firstY, hiY, Math.min(scrollY-sTop+innerHeight*.56, maxY));
  const prev=cur; cur += (target-cur)*(RM?1:.12);
  /* nothing moves: skip the writes (they repaint the long svg) and the layout reads */
  if(Math.abs(cur-prev)<.05&&Math.abs(target-cur)<.05&&!(gActive&&cur>gActive[0]-innerHeight&&cur<gActive[1]+innerHeight)){tipV.sp=0;requestAnimationFrame(frame);return;}
  clipr.setAttribute('height',cur+3);
  const ty=Math.min(cur,lut[lut.length-1][0]), x=xAt(ty);
  tip.setAttribute('cx',x);tip.setAttribute('cy',ty);tipg.setAttribute('cx',x);tipg.setAttribute('cy',ty);
  tipV={x:x+(window.__sL==null?(window.__sL=story.getBoundingClientRect().left):window.__sL),y:ty+sTop-scrollY,sp:Math.abs(cur-prev)};
  const inG=gActive&&cur>gActive[0]+2&&cur<gActive[1]-2; tip.style.opacity=tipg.style.opacity=inG?0:'';
  const gt=(gActive&&cur>gActive[0]-innerHeight&&cur<gActive[1]+innerHeight)?goldFrame():null; if(gt) tipV=gt; else if(inG) tipV={x:-99,y:-99,sp:0};
  marks.forEach(m=>{const v=cur>=m.y-4; if(v!==m.on){m.on=v;m.show(v);}});
  requestAnimationFrame(frame);
}
build(); cur=firstY; requestAnimationFrame(frame);
let rt; addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{build();ScrollTrigger.refresh();},200);});
addEventListener('load',()=>{build();ScrollTrigger.refresh();});
if(document.fonts&&document.fonts.ready) document.fonts.ready.then(()=>{build();ScrollTrigger.refresh();});
ScrollTrigger.addEventListener('refresh',build);
if(window.ResizeObserver){let ro,lh=0;new ResizeObserver(()=>{const hh=story.offsetHeight;if(Math.abs(hh-lh)<4)return;lh=hh;clearTimeout(ro);ro=setTimeout(()=>ScrollTrigger.refresh(),250);}).observe(story);}

/* ---------- gold dust ---------- */
(function(){
  if(RM) return;
  const c=document.getElementById('dust'),x=c.getContext('2d');let W,H,D=innerWidth<760?1:Math.min(devicePixelRatio||1,2);
  const fit=()=>{W=c.width=innerWidth*D;H=c.height=innerHeight*D;};fit();addEventListener('resize',fit);
  const P=[];for(let i=0;i<(innerWidth<760?30:70);i++)P.push({x:Math.random(),y:Math.random(),z:.3+Math.random(),a:Math.random()*6.28,amb:true});
  let ly=scrollY;const AMB=P.length;let fr=0,lf=0;
  function tick(){
    fr++;if(scrollY===ly&&tipV.sp<3&&P.length<=AMB&&fr%3){requestAnimationFrame(tick);return;}
    const st=fr-lf;lf=fr;x.clearRect(0,0,W,H);const dy=scrollY-ly;ly=scrollY;
    const n=Math.min(6,Math.floor(tipV.sp/3));
    for(let i=0;i<n;i++)P.push({px:tipV.x*D,py:tipV.y*D,vx:(Math.random()-.5)*2.4*D,vy:(Math.random()-1)*1.6*D,life:1,r:(.6+Math.random()*1.8)*D});
    for(let i=P.length-1;i>=0;i--){const p=P[i];
      if(p.amb){p.a+=.004*st;p.y-=(.00035*p.z)*st+dy*.00018*p.z;p.x+=Math.sin(p.a)*.0003*st;if(p.y<-.02)p.y=1.02;if(p.y>1.02)p.y=-.02;
        x.globalAlpha=.16+.3*Math.abs(Math.sin(p.a*3));x.fillStyle='#EFCB90';x.beginPath();x.arc(p.x*W,p.y*H,p.z*1.3*D,0,6.28);x.fill();}
      else{p.life-=.016;p.px+=p.vx;p.py+=p.vy-dy*D*.5;p.vy+=.03*D;if(p.life<=0){P.splice(i,1);continue;}
        x.globalAlpha=p.life;x.fillStyle=p.life>.6?'#FFF1DA':'#E9B464';x.beginPath();x.arc(p.px,p.py,p.r*p.life,0,6.28);x.fill();}
    }
    requestAnimationFrame(tick);
  }
  tick();
})();

document.getElementById('again').addEventListener('click',()=>scrollTo({top:0,behavior:'smooth'}));
})();
