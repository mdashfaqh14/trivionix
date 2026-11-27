/* TRIVIONIX — 07 Liquid pour, 08 Constellation, 09 Camera lens, and the transitions between them */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const T=window.TX,RM=T.reduced;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const MOB=innerWidth<720,DPR=Math.min(devicePixelRatio,MOB?1.5:1.75);
const BLUE='#2B3BFF',RED='#FF2A2A',WHITE='#F5F6FA';
const prog=(sel,a='top top',b='bottom bottom')=>{const o={v:0};ScrollTrigger.create({trigger:sel,start:a,end:b,onUpdate:s=>o.v=s.progress,onLeave:()=>o.v=1,onLeaveBack:()=>o.v=0});return o};
const seen=el=>{const o={v:false};new IntersectionObserver(([e])=>o.v=e.isIntersecting,{rootMargin:'120px'}).observe(el);return o};
function stageCanvas(cv,stage){const o={W:0,H:0,g:cv.getContext('2d')};const rs=()=>{o.W=stage.clientWidth;o.H=stage.clientHeight;cv.width=o.W*DPR;cv.height=o.H*DPR};new ResizeObserver(rs).observe(stage);rs();return o}
const waitArts=()=>new Promise(r=>{const f=()=>T.arts?r(T.arts):setTimeout(f,100);f()});

/* =========================================================================
   07 · LIQUID POUR — a glass jug pours blue liquid until it fills the screen
   ========================================================================= */
{const stage=$('#lp-stage'),cv=$('#pour'),C=stageCanvas(cv,stage),P=prog('#chrome'),V=seen(stage),lvEl=$('#lp-lv');
 let mx=0,tmx=0,tilt=0;const drops=[],bubbles=[];
 cv.addEventListener('pointermove',e=>{const b=cv.getBoundingClientRect();tmx=(e.clientX-b.left)/b.width*2-1});cv.addEventListener('pointerleave',()=>tmx=0);
 const word=document.createElement('canvas'),wg=word.getContext('2d');let wW=0,wH=0;
 const mkWord=()=>{wW=Math.round(C.W);wH=Math.round(C.H);word.width=wW;word.height=wH;wg.clearRect(0,0,wW,wH);wg.fillStyle='#fff';wg.textAlign='center';wg.textBaseline='middle';
  wg.font=`800 ${Math.min(wW*.36,wH*.5)}px "Bricolage Grotesque", sans-serif`;wg.letterSpacing=`${-Math.min(wW*.36,wH*.5)*.05}px`;wg.fillText('FLOW',wW/2,wH*.56)};
 document.fonts.ready.then(mkWord);
 const jugPath=(g,s)=>{g.beginPath();g.moveTo(-.44,-.06);g.quadraticCurveTo(-.36,-.02,-.3,.02);g.bezierCurveTo(-.36,.3,-.4,.62,-.3,.98);g.lineTo(.3,.98);g.bezierCurveTo(.4,.62,.36,.3,.3,.02);g.lineTo(.32,-.02);g.lineTo(-.3,-.02);g.closePath()};
 const local=(x,y,cx,cy,s,a)=>({x:cx+(x*Math.cos(a)-y*Math.sin(a))*s,y:cy+(x*Math.sin(a)+y*Math.cos(a))*s});
 gsap.ticker.add(()=>{if(!V.v||document.hidden)return;const{W,H,g}=C;if(wW!==Math.round(W))mkWord();const t=RM?0:performance.now()/1000,p=RM?.6:P.v;
  g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,W,H);
  mx+=(tmx-mx)*.08;const lv=ease(clamp((p-.06)/.86,0,1)),top=H*(1.01-lv*1.04);lvEl.textContent=Math.round(lv*100)+'%';
  // the word, dry
  g.globalAlpha=.95;g.drawImage(word,0,0,W,H);g.globalAlpha=1;
  // jug geometry
  const s=Math.min(W,H)*(MOB?.34:.36),cx=W*(MOB?.62:.7),cy=H*.16,ang=-(lerp(.1,1.05,ease(clamp(p/.12,0,1)))+mx*.35)*(lv>=.98?0:1);tilt=ang;
  const fill=clamp(1-lv*1.05,0,1),rate=clamp((-ang-.4)/.55,0,1)*(fill>.02?1:0);
  const sp=local(-.46,-.06,cx,cy,s,ang);
  // stream
  if(rate>.01&&top>sp.y){const w=3+rate*24,hx=sp.x-rate*30-(top-sp.y)*.05;g.fillStyle=BLUE;g.beginPath();g.moveTo(sp.x-w*.3,sp.y);g.quadraticCurveTo(sp.x-w,sp.y+(top-sp.y)*.35,hx-w/2,top+6);g.lineTo(hx+w/2,top+6);g.quadraticCurveTo(sp.x+w*.6,sp.y+(top-sp.y)*.35,sp.x+w*.3,sp.y);g.fill();
   g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1.5;g.beginPath();g.moveTo(sp.x,sp.y+4);g.quadraticCurveTo(sp.x-w*.6,sp.y+(top-sp.y)*.35,hx,top);g.stroke();
   if(!RM&&Math.random()<rate*1.2)for(let k=0;k<2;k++)drops.push({x:hx+(Math.random()-.5)*w,y:top,vx:(Math.random()-.5)*6*rate-1,vy:-3-Math.random()*7*rate,r:2+Math.random()*4,w:Math.random()<.4});
   if(!RM&&Math.random()<.5)bubbles.push({x:hx+(Math.random()-.5)*w*2,y:top+20+Math.random()*30,r:1+Math.random()*4,v:.4+Math.random()*1.2})}
  // liquid body
  const impactX=sp.x-rate*30-(top-sp.y)*.05,surf=x=>top+Math.sin(x*.012+t*2)*6+Math.sin(x*.031-t*3.1)*3+Math.sin(x*.005+t*.7)*9-Math.exp(-Math.pow((x-impactX)/(40+rate*40),2))*rate*14+(tmx!==0?Math.exp(-Math.pow((x-(mx*.5+.5)*W)/120,2))*Math.sin(t*6)*5:0);
  g.save();g.beginPath();g.moveTo(0,H);for(let x=0;x<=W+10;x+=10)g.lineTo(x,surf(x));g.lineTo(W,H);g.closePath();g.fillStyle=BLUE;g.fill();g.clip();
  // the word, seen through the liquid
  if(wW){g.globalAlpha=.32;for(let y=0;y<H;y+=4){const off=Math.sin(y*.035+t*2.4)*7+Math.sin(y*.011-t)*4;g.drawImage(word,0,y*DPR*(wH/H)/DPR,wW,4*(wH/H),off,y,W,4)}g.globalAlpha=1}
  for(let i=bubbles.length-1;i>=0;i--){const b=bubbles[i];b.y-=b.v;b.x+=Math.sin(b.y*.05)*.4;g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=1.2;g.beginPath();g.arc(b.x,b.y,b.r,0,Math.PI*2);g.stroke();if(b.y<surf(b.x)+4)bubbles.splice(i,1)}
  g.restore();
  g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();for(let x=0;x<=W+10;x+=10){const y=surf(x);x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();
  // splash droplets
  for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.vy+=.35;d.x+=d.vx;d.y+=d.vy;g.fillStyle=d.w?'#fff':BLUE;g.beginPath();g.arc(d.x,d.y,d.r,0,Math.PI*2);g.fill();if(d.y>surf(d.x)+2&&d.vy>0)drops.splice(i,1)}
  if(drops.length>220)drops.splice(0,drops.length-220);if(bubbles.length>160)bubbles.splice(0,bubbles.length-160);
  // the jug (glass), drawn last so it sits in front
  if(lv<.995){g.save();g.translate(cx,cy);g.rotate(ang);g.scale(s,s);jugPath(g);g.fillStyle='rgba(255,255,255,.14)';g.fill();g.save();g.clip();
   g.setTransform(DPR,0,0,DPR,0,0);const jsurf=cy+s*(lerp(1,-.05,fill))*Math.cos(ang)*.95+s*.05;g.fillStyle=BLUE;g.fillRect(0,jsurf,W,H);g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=2;g.beginPath();g.moveTo(0,jsurf);g.lineTo(W,jsurf);g.stroke();g.restore();
   jugPath(g);g.lineWidth=3/s;g.strokeStyle='#fff';g.stroke();g.beginPath();g.moveTo(.31,.12);g.bezierCurveTo(.62,.12,.62,.62,.34,.7);g.lineWidth=7/s;g.stroke();
   g.globalAlpha=.6;g.beginPath();g.moveTo(-.2,.12);g.bezierCurveTo(-.25,.4,-.25,.6,-.18,.85);g.lineWidth=5/s;g.stroke();g.globalAlpha=1;g.restore()}
 })}

/* =========================================================================
   08 · CONSTELLATION — a star chart that draws a knot, then our name
   ========================================================================= */
{const stage=$('#cs-stage'),cv=$('#stars'),C=stageCanvas(cv,stage),P=prog('#particles'),IN=prog('#particles','top bottom','top top'),V=seen(stage),nEl=$('#cs-n'),shEl=$('#cs-shape'),caps=$$('.cs-cap');
 const N=MOB?240:400;const S=Array.from({length:N},(_,i)=>({sx:Math.random(),sy:Math.random(),t:i/N*Math.PI*2,w:null,ph:Math.random()*6,x:0,y:0,d:Math.random()*.25}));
 const user=[];let lastW=0,wordLinks=[],skyLinks=[],mx=-9,my=-9,cap=-1;
 const sample=()=>{const W=C.W,H=C.H,c=document.createElement('canvas'),fs=Math.min(W*.2,H*.34);c.width=Math.round(W);c.height=Math.round(H);const g=c.getContext('2d');g.font=`800 ${fs}px "Bricolage Grotesque", sans-serif`;g.letterSpacing=`${-fs*.04}px`;g.textAlign='center';g.textBaseline='middle';g.fillText('trivionix',W/2,H*.46);
  const d=g.getImageData(0,0,c.width,c.height).data,pts=[];for(let i=0;i<2600&&pts.length<N;i++){}let tries=0;const md=Math.max(6,fs*.055);
  while(pts.length<N&&tries<60000){tries++;const x=Math.random()*c.width|0,y=Math.random()*c.height|0;if(d[(y*c.width+x)*4+3]<128)continue;if(pts.some(p=>Math.abs(p[0]-x)<md&&Math.abs(p[1]-y)<md))continue;pts.push([x,y])}
  while(pts.length<N)pts.push(pts[pts.length%Math.max(1,pts.length)]||[W/2,H/2]);
  S.forEach((s,i)=>s.w=pts[i]);
  const link=(get,k,maxd)=>{const L=[];S.forEach((a,i)=>{const pa=get(a),ds=[];S.forEach((b,j)=>{if(j<=i)return;const pb=get(b),dd=Math.hypot(pa[0]-pb[0],pa[1]-pb[1]);if(dd<maxd)ds.push([dd,j])});ds.sort((x,y)=>x[0]-y[0]).slice(0,k).forEach(([,j])=>L.push([i,j]))});return L};
  wordLinks=link(s=>s.w,2,fs*.16);skyLinks=link(s=>[s.sx*W,s.sy*H],1,Math.min(W,H)*.09);lastW=W};
 document.fonts.ready.then(sample);
 cv.addEventListener('pointermove',e=>{const b=cv.getBoundingClientRect();mx=e.clientX-b.left;my=e.clientY-b.top});cv.addEventListener('pointerleave',()=>{mx=my=-9});
 cv.addEventListener('click',e=>{if(user.length>=60)return;const b=cv.getBoundingClientRect();user.push({x:e.clientX-b.left,y:e.clientY-b.top,born:performance.now()})});
 const knot=(t,rot,W,H)=>{const x=Math.sin(t)+2*Math.sin(2*t),y=Math.cos(t)-2*Math.cos(2*t),z=-Math.sin(3*t);const cx=x*Math.cos(rot)+z*Math.sin(rot),cz=-x*Math.sin(rot)+z*Math.cos(rot),k=Math.min(W,H)*.11,per=4/(4+cz*.5);return[W*(MOB?.5:.58)+cx*k*per,H*.45+y*k*per]};
 gsap.ticker.add(()=>{if(!V.v||document.hidden)return;const{W,H,g}=C;if(!S[0].w||Math.abs(lastW-W)>2)sample();const t=RM?0:performance.now()/1000,p=RM?.35:P.v;
  g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,W,H);
  // chart grid
  const gc=[W*.55,H*.48];g.strokeStyle='rgba(245,246,250,.1)';g.lineWidth=1;for(let r=1;r<=4;r++){g.beginPath();g.arc(gc[0],gc[1],Math.min(W,H)*.14*r,0,Math.PI*2);g.stroke()}
  for(let a=0;a<12;a++){const an=a*Math.PI/6;g.beginPath();g.moveTo(gc[0],gc[1]);g.lineTo(gc[0]+Math.cos(an)*W,gc[1]+Math.sin(an)*W);g.stroke()}
  g.fillStyle='rgba(245,246,250,.4)';g.font='500 10px "JetBrains Mono", monospace';['RA 00h','RA 06h','RA 12h','RA 18h'].forEach((l,k)=>{const an=k*Math.PI/2;g.fillText(l,gc[0]+Math.cos(an)*Math.min(W,H)*.57,gc[1]+Math.sin(an)*Math.min(W,H)*.57)});
  const mK=clamp((p-.12)/.18,0,1),mW=clamp((p-.55)/.17,0,1),mC=clamp((p-.86)/.1,0,1),rot=t*.25,ctr=[W/2,H*.48];
  const k=p<.2?0:p<.55?1:p<.86?2:3;if(k!==cap){cap=k;caps.forEach((c,i)=>c.classList.toggle('on',i===k));shEl.textContent=['Scattered sky','The knot','Our name','One point'][k]}
  S.forEach((s,i)=>{const sky=[s.sx*W+Math.sin(t*.2+s.ph)*4,s.sy*H+Math.cos(t*.17+s.ph)*4],kn=knot(s.t,rot,W,H),wd=s.w||ctr;
   const a1=ease(clamp(mK*1.3-s.d,0,1)),a2=ease(clamp(mW*1.3-s.d,0,1)),a3=ease(clamp(mC*1.2-s.d*.5,0,1));
   let x=lerp(lerp(sky[0],kn[0],a1),wd[0],a2),y=lerp(lerp(sky[1],kn[1],a1),wd[1],a2);
   const dx=mx-x,dy=my-y,dd=Math.hypot(dx,dy);if(mx>0&&dd<140){const f=(1-dd/140)*.32;x+=dx*f;y+=dy*f}
   s.x=lerp(x,ctr[0],a3);s.y=lerp(y,ctr[1],a3)});
  const lineA=(1-mC);g.lineWidth=1;
  // sky links fade out, knot links draw themselves, word links fade in
  g.strokeStyle=`rgba(245,246,250,${(.22*(1-mK)*lineA).toFixed(3)})`;g.beginPath();skyLinks.forEach(([i,j])=>{g.moveTo(S[i].x,S[i].y);g.lineTo(S[j].x,S[j].y)});g.stroke();
  const kd=Math.floor(N*clamp((p-.2)/.2,0,1));g.strokeStyle=`rgba(245,246,250,${(.55*(1-mW)*lineA).toFixed(3)})`;g.beginPath();for(let i=0;i<kd;i++){const a=S[i],b=S[(i+1)%N];g.moveTo(a.x,a.y);g.lineTo(b.x,b.y)}g.stroke();
  g.strokeStyle=`rgba(245,246,250,${(.5*mW*lineA).toFixed(3)})`;g.beginPath();wordLinks.forEach(([i,j])=>{g.moveTo(S[i].x,S[i].y);g.lineTo(S[j].x,S[j].y)});g.stroke();
  // cursor links
  if(mx>0){g.strokeStyle='rgba(255,42,42,.7)';g.beginPath();S.forEach(s=>{if(Math.hypot(s.x-mx,s.y-my)<110){g.moveTo(mx,my);g.lineTo(s.x,s.y)}});g.stroke()}
  // stars
  S.forEach((s,i)=>{const tw=.6+.4*Math.sin(t*2.3+s.ph),r=(1.2+(i%7===0?1.4:0))*(1+mW*.4)*tw;g.fillStyle=i%11===0?RED:WHITE;g.beginPath();g.arc(s.x,s.y,r,0,Math.PI*2);g.fill()});
  user.forEach((u,i)=>{const age=(performance.now()-u.born)/1000,x=lerp(u.x,ctr[0],ease(mC)),y=lerp(u.y,ctr[1],ease(mC));g.fillStyle=RED;g.beginPath();g.arc(x,y,3+Math.max(0,1-age)*6,0,Math.PI*2);g.fill();
   g.strokeStyle='rgba(255,42,42,.6)';g.beginPath();let best=[1e9,null],sec=[1e9,null];S.forEach(s=>{const d=Math.hypot(s.x-x,s.y-y);if(d<best[0]){sec=best;best=[d,s]}else if(d<sec[0])sec=[d,s]});[best,sec].forEach(([,s])=>{if(s){g.moveTo(x,y);g.lineTo(s.x,s.y)}});g.stroke()});
  nEl.textContent=N+user.length;
  // collapse glow, then a white bloom into the next chapter
  if(mC>0){const gr=g.createRadialGradient(ctr[0],ctr[1],0,ctr[0],ctr[1],60+mC*80);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.arc(ctr[0],ctr[1],60+mC*80,0,Math.PI*2);g.fill()}
  const fl=ease(clamp((p-.95)/.05,0,1));$('.cs-caps').style.opacity=1-clamp(fl*3,0,1);if(fl>0){g.fillStyle=WHITE;g.beginPath();g.arc(ctr[0],ctr[1],fl*Math.hypot(W,H),0,Math.PI*2);g.fill()}
  // stars streaming in from the pour: a quick inward rush on entry
  if(IN.v<1&&!RM){g.fillStyle='rgba(43,59,255,'+(1-ease(IN.v)).toFixed(3)+')';g.fillRect(0,0,W,H)}
 })}

/* =========================================================================
   09 · CAMERA LENS — a lens turns to face you; its aperture ring switches the effect in the glass
   ========================================================================= */
function iris(g,W,H,cx,cy,a,tw=0){const n=7,BIG=Math.hypot(W,H)*2;g.save();g.lineWidth=1.5;g.strokeStyle='rgba(255,255,255,.55)';for(let k=0;k<n;k++){const ph=k*2*Math.PI/n+tw*.9,ux=Math.cos(ph),uy=Math.sin(ph),dx=-uy,dy=ux,p0x=cx+ux*a,p0y=cy+uy*a;
 g.beginPath();g.moveTo(p0x-dx*BIG*.02,p0y-dy*BIG*.02);g.lineTo(p0x+dx*BIG,p0y+dy*BIG);g.lineTo(p0x+dx*BIG+ux*BIG,p0y+dy*BIG+uy*BIG);g.lineTo(p0x+ux*BIG-dx*BIG*.02,p0y+uy*BIG-dy*BIG*.02);g.closePath();g.fillStyle=RED;g.fill();g.stroke()}g.restore()}

/* ---------- bridge 09 → 10: the iris reopens onto the next chapter ---------- */
{const cv=$('#iris'),g=cv.getContext('2d'),Q=prog('#routes','top bottom','top 25%');
 const rs=()=>{cv.width=innerWidth*DPR;cv.height=innerHeight*DPR};rs();addEventListener('resize',rs);
 gsap.ticker.add(()=>{const q=Q.v;if(q<=0||q>=1||RM){cv.style.visibility='hidden';return}cv.style.visibility='visible';const W=innerWidth,H=innerHeight;g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,W,H);
  const o=ease(clamp(q/.85,0,1));iris(g,W,H,W/2,H/2,o*Math.hypot(W,H)*.6,1-o)})}

setTimeout(()=>ScrollTrigger.refresh(),800);
