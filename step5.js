/* TRIVIONIX — 10 Desktop, 11 Letterpress, 12 Studio desk, and the transitions between them */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const T=window.TX,RM=T.reduced;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const vis=(el,m='150px')=>{const o={v:false};new IntersectionObserver(([e])=>o.v=e.isIntersecting,{rootMargin:m}).observe(el);return o};
const MOB=innerWidth<720,DPR=Math.min(devicePixelRatio,MOB?1.5:2);
const waitArts=()=>new Promise(r=>{const f=()=>T.arts?r(T.arts):setTimeout(f,100);f()});
const prog=(sel,a='top top',b='bottom bottom')=>{const o={v:0};ScrollTrigger.create({trigger:sel,start:a,end:b,onUpdate:s=>o.v=s.progress,onLeave:()=>o.v=1,onLeaveBack:()=>o.v=0});return o};
const portraitGo={a:null,c:null};
let WORD='trivionix';

/* =========================================================================
   10 · DESKTOP — windows open from the dock, each with a different transition
   ========================================================================= */
{const stage=$('#dk-stage'),wins=$$('.win',stage),dockB=$$('#dock button'),nowEl=$('#dk-now'),P=prog('#routes');
 const FX=['radial','ink','shutter','depth','radial'],RANGE=[[.04,.15],[.19,.3],[.34,.45],[.49,.6],[.64,.74]],MAX=[.8,.95];
 const LABEL=['Radial wipe · index.html grows out of its dock icon','Ink curtain · work.html bleeds in through a noise map','Shutter · about.html arrives behind six blinds','Depth fade · notes.txt rises from 40px below','letterpress.app opens, then fills the screen'];
 const st=wins.map(()=>({man:null,dx:0,dy:0,z:1,max:0,mman:null}));let ztop=10;
 // ink noise
 const NW=120,NH=80,N=new Float32Array(NW*NH);{let s=3;const R=()=>{s=(s*16807)%2147483647;return s/2147483647};const gr=z=>{const w=Math.ceil(NW/z)+2,h=Math.ceil(NH/z)+2,a=[];for(let i=0;i<w*h;i++)a.push(R());return{w,a,z}};const L=[gr(24),gr(12),gr(6)],A=[.55,.3,.15],sm=t=>t*t*(3-2*t);
  for(let y=0;y<NH;y++)for(let x=0;x<NW;x++){let v=0;L.forEach((l,k)=>{const fx=x/l.z,fy=y/l.z,ix=fx|0,iy=fy|0,tx=sm(fx-ix),ty=sm(fy-iy),a=l.a[iy*l.w+ix],b=l.a[iy*l.w+ix+1],c=l.a[(iy+1)*l.w+ix],d=l.a[(iy+1)*l.w+ix+1];v+=A[k]*((a*(1-tx)+b*tx)*(1-ty)+(c*(1-tx)+d*tx)*ty)});N[y*NW+x]=v}}
 const inkCtx=wins.map(w=>{const c=$('.win-ink',w);return{c,g:c.getContext('2d'),im:c.getContext('2d').createImageData(NW,NH)}});
 const drawInk=(i,o)=>{const{c,g,im}=inkCtx[i];c.style.opacity=o>0&&o<1?1:0;if(!(o>0&&o<1))return;for(let k=0;k<N.length;k++){const n=N[k];let a;if(o<.5)a=n<o*2.3?1:0;else a=n>(o-.5)*2.3?1:0;const red=n>.55,j=k*4;im.data[j]=red?255:43;im.data[j+1]=red?42:59;im.data[j+2]=red?42:255;im.data[j+3]=a*255}g.putImageData(im,0,0)};
 const iconXY=(i,w)=>{const a=dockB[i].getBoundingClientRect(),b=w.getBoundingClientRect();return[a.left+a.width/2-b.left,a.top+a.height/2-b.top]};
 // window contents
 waitArts().then(arts=>{
  const TH=[0,6,7,11];$('#thumbs').innerHTML=TH.map(a=>`<button class="thumb" data-a="${a}" data-tick data-cursor="OPEN" aria-label="Open ${esc(T.CH[a][0])}"><img src="${arts[a].url}" alt=""></button>`).join('');
  $('#work-list').innerHTML=[3,5,6].map(a=>`<li><img src="${arts[a].url}" alt="">${esc(T.CH[a][1])}</li>`).join('');
  const det=$('#det'),slot=$('#det-slot');let open=null;
  $$('.thumb').forEach(t=>t.addEventListener('click',()=>{const im=$('img',t),s=Flip.getState(im);open={t,im};det.classList.add('on');slot.appendChild(im);const a=+t.dataset.a;$('#det-title').textContent=T.CH[a][0];$('#det-idx').textContent=`Case ${T.CH[a][2]} · ${T.CH[a][1]}`;Flip.from(s,{duration:RM?0:.85,ease:'expo.inOut',absolute:true})}));
  $('#det-close').addEventListener('click',()=>{if(!open)return;const s=Flip.getState(open.im);open.t.prepend(open.im);det.classList.remove('on');Flip.from(s,{duration:RM?0:.75,ease:'expo.inOut',absolute:true});open=null})});
 $('#mini-case').innerHTML=[...'abcdefghijklmnopqrstuvwxyz!?'].slice(0,27).map(c=>`<b>${c}</b>`).join('');
 // dock toggles, drag, double-click maximise, focus
 dockB.forEach((b,i)=>b.addEventListener('click',()=>{const s=st[i],cur=s.man!==null?s.man.v:sc[i];const o={v:cur};s.man=o;gsap.to(o,{v:cur>.5?0:1,duration:RM?.01:.9,ease:'power2.inOut'});s.z=++ztop}));
 wins.forEach((w,i)=>{const bar=$('.win-bar',w);w.addEventListener('pointerdown',()=>{st[i].z=++ztop});
  let d=null;bar.addEventListener('pointerdown',e=>{d={x:e.clientX,y:e.clientY,dx:st[i].dx,dy:st[i].dy};bar.setPointerCapture(e.pointerId)});
  bar.addEventListener('pointermove',e=>{if(!d)return;st[i].dx=d.dx+e.clientX-d.x;st[i].dy=d.dy+e.clientY-d.y});bar.addEventListener('pointerup',()=>d=null);
  bar.addEventListener('dblclick',()=>{const s=st[i],o={v:s.mman?s.mman.v:s.max};s.mman=o;gsap.to(o,{v:o.v>.5?0:1,duration:RM?.01:.7,ease:'expo.inOut'})})});
 let sc=wins.map(()=>0),lastSeg=-1,lastP=0;
 const clock=$('#dk-clock');setInterval(()=>{const d=new Date();clock.textContent=d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})},1000);
 const V=vis(stage,'50px');
 gsap.ticker.add(()=>{if(!V.v||document.hidden)return;const p=RM?.62:P.v;
  if(Math.abs(p-lastP)>.002){st.forEach(s=>{s.man=null});lastP=p}
  const seg=RANGE.findIndex(([a,b])=>p<b+.03);const k=seg<0?4:seg;if(k!==lastSeg){lastSeg=k;nowEl.textContent=p<RANGE[0][0]?'Scroll to open the first window':LABEL[k]}
  const mx=ease(clamp((p-MAX[0])/(MAX[1]-MAX[0]),0,1));
  wins.forEach((w,i)=>{const s=st[i],[a,b]=RANGE[i];sc[i]=clamp((p-a)/(b-a),0,1);let o=s.man!==null?s.man.v:sc[i];
   const fx=FX[i];dockB[i].classList.toggle('on',o>.5);
   w.style.visibility=o<=0?'hidden':'visible';w.style.zIndex=i===4?50:s.z;
   let tr=`translate(${s.dx}px,${s.dy}px)`,clip='none',op=1;
   if(fx==='radial'){const[x,y]=iconXY(i,w),R=Math.hypot(w.clientWidth,w.clientHeight)*1.3;clip=o<1?`circle(${(ease(o)*R).toFixed(1)}px at ${x.toFixed(0)}px ${y.toFixed(0)}px)`:'none'}
   if(fx==='depth'){tr+=` translateY(${(1-ease(o))*40}px) scale(${lerp(.9,1,ease(o))})`;op=ease(o)}
   const body=$('.win-body',w),bar=$('.win-bar',w);body.style.visibility=(fx==='ink'||fx==='shutter')&&o<.5?'hidden':'visible';bar.style.visibility=body.style.visibility;
   if(fx==='ink')drawInk(i,o);
   if(fx==='shutter'){$$('.win-sh i',w).forEach((bl,j)=>{const d=j*.04;if(o<.5){bl.style.transformOrigin='top';bl.style.transform=`scaleY(${ease(clamp((o/.5-d)/(1-.2),0,1))})`}else{bl.style.transformOrigin='bottom';bl.style.transform=`scaleY(${1-ease(clamp(((o-.5)/.5-d)/(1-.2),0,1))})`}})}
   // maximise (scroll for the letterpress window, double-click for any)
   const m=i===4?Math.max(mx,s.mman?s.mman.v:0):(s.mman?s.mman.v:0);
   if(m>0){const W=stage.clientWidth,H=stage.clientHeight,l=parseFloat(getComputedStyle(w).getPropertyValue('--l'))/100*W,t=parseFloat(getComputedStyle(w).getPropertyValue('--t'))/100*H;
    const sw=parseFloat(getComputedStyle(w).getPropertyValue('--w'))/100*W,sh=parseFloat(getComputedStyle(w).getPropertyValue('--h'))/100*H;
    w.style.left=lerp(l+s.dx,0,m)+'px';w.style.top=lerp(t+s.dy,0,m)+'px';w.style.width=lerp(sw,W,m)+'px';w.style.height=lerp(sh,H,m)+'px';w.style.borderRadius=lerp(14,0,m)+'px';tr='none';w.style.zIndex=60}
   else{w.style.left=w.style.top=w.style.width=w.style.height=w.style.borderRadius=''}
   if(i===4)bar.style.opacity=1-clamp(mx*1.6,0,1);
   w.style.transform=tr;w.style.clipPath=clip;w.style.opacity=op})})}

/* =========================================================================
   11 · LETTERPRESS — mirrored metal sorts are set, inked red and printed
   ========================================================================= */
{const stage=$('#lx-stage'),cv=$('#press2'),g=cv.getContext('2d'),P=prog('#typelab'),V=vis(stage,'60px'),stepEl=$('#lx-step');
 const CASE='abcdefghijklmnopqrstuvwxyz'.split('');let W=0,H=0,ov=null;
 const rs=()=>{W=stage.clientWidth;H=stage.clientHeight;cv.width=W*DPR;cv.height=H*DPR};new ResizeObserver(rs).observe(stage);rs();
 const clean=v=>v.toLowerCase().replace(/[^a-z ]/g,'').replace(/\s+/g,' ').trim().slice(0,12);
 $('#lx-form').addEventListener('submit',e=>{e.preventDefault();const w=clean($('#lx-word').value)||'trivionix';WORD=w;T.word2=w;drawSheet();if(!RM){ov={p:.1,at:P.v};gsap.to(ov,{p:.86,duration:4.2,ease:'none'})}});
 const L=()=>{const left=W<820?W*.05:W*.36,right=W*.95,cw=(right-left)/13,top=W<820?H*.38:H*.16;return{left,right,cw,top,ch:Math.min(cw*1.05,H*.09)}};
 const sortBlock=(x,y,s,ch,inked,mirror=true)=>{const r=s*.12;g.fillStyle='rgba(7,8,12,.25)';g.beginPath();g.roundRect(x+s*.07,y+s*.09,s,s,r);g.fill();g.fillStyle='#d9dcf0';g.beginPath();g.roundRect(x+s*.04,y+s*.05,s,s,r);g.fill();
  g.fillStyle='#F5F6FA';g.beginPath();g.roundRect(x,y,s,s,r);g.fill();g.save();g.translate(x+s/2,y+s*.56);if(mirror)g.scale(-1,1);g.fillStyle=inked?'#FF2A2A':'#2B3BFF';g.font=`800 ${s*.78}px "Bricolage Grotesque", sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(ch,0,0);g.restore()};
 function draw(){if(ov&&ov.p>=.86&&Math.abs(P.v-ov.at)>.01)ov=null;const p=ov?ov.p:(RM?.86:P.v),word=WORD.replace(/ /g,' '),n=word.length,lay=L();g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,W,H);
  // type case: two rows of 13 compartments
  const cs=lay.cw*.72;g.strokeStyle='rgba(245,246,250,.35)';g.lineWidth=1;
  for(let r=0;r<2;r++)for(let c=0;c<13;c++){const x=lay.left+c*lay.cw,y=lay.top+r*lay.ch*1.25;g.strokeRect(x,y,lay.cw-3,lay.ch*1.18)}
  const setP=clamp((p-.08)/.36,0,1),inkX=clamp((p-.47)/.12,0,1),press=clamp((p-.62)/.1,0,1),lift=ease(clamp((p-.74)/.1,0,1)),slide=ease(clamp((p-.9)/.1,0,1));
  const used={};
  // chase (where the word is set)
  const S=Math.min((W<820?W*.86:W*.56)/Math.max(n,4),H*.13),cx=(W<820?W/2:W*.64)-S*n/2,cyy=W<820?H*.62:H*.5;
  g.strokeStyle='rgba(245,246,250,.6)';g.lineWidth=2;g.strokeRect(cx-S*.35,cyy-S*.3,S*n+S*.7,S*1.6);
  g.fillStyle='rgba(245,246,250,.6)';g.font='500 11px "JetBrains Mono", monospace';g.fillText('CHASE',cx-S*.35,cyy-S*.3-8);
  for(let i=0;i<n;i++){const ch=word[i];if(ch===' ')continue;used[ch]=(used[ch]||0)+1}
  // sorts left in the case
  CASE.forEach((ch,k)=>{const r=Math.floor(k/13),c=k%13,x=lay.left+c*lay.cw+(lay.cw-3-cs)/2,y=lay.top+r*lay.ch*1.25+(lay.ch*1.18-cs)/2;sortBlock(x,y,cs,ch,false)});
  // flying / set sorts
  let setCount=0;
  for(let i=0;i<n;i++){const ch=word[i];if(ch===' ')continue;const k=CASE.indexOf(ch),r=Math.floor(k/13),c=k%13;const sx=lay.left+c*lay.cw+(lay.cw-3-cs)/2,sy=lay.top+r*lay.ch*1.25+(lay.ch*1.18-cs)/2;
   const f=ease(clamp((setP-i/n*.7)/.3,0,1));if(f>=1)setCount++;const tx=cx+i*S,ty=cyy;const s=lerp(cs,S*.94,f),x=lerp(sx,tx,f),y=lerp(sy,ty,f)-Math.sin(f*Math.PI)*H*.12;
   const inked=f>=1&&(cx+i*S+S/2)<cx+inkX*(S*n)+1&&inkX>0;if(f>0)sortBlock(x,y,s,ch,inked)}
  stepEl.textContent=setP<1?`Setting type · ${setCount} / ${word.replace(/ /g,'').length}`:inkX<1?'Inking · red':lift<1?'Pressing':'Printed';
  // ink roller
  if(inkX>0&&inkX<1){const rx=cx-S*.35+inkX*(S*n+S*.7),rw=S*.45;const gr=g.createLinearGradient(rx-rw/2,0,rx+rw/2,0);gr.addColorStop(0,'#b81414');gr.addColorStop(.45,'#FF2A2A');gr.addColorStop(.6,'#ff9a9a');gr.addColorStop(1,'#b81414');g.fillStyle=gr;g.beginPath();g.roundRect(rx-rw/2,cyy-S*.6,rw,S*2.2,rw/2);g.fill()}
  // paper: comes down, presses, lifts and shows the print, then slides away
  const pw=S*n+S*1.4,ph=S*2.6,px=cx-S*.7;const restY=cyy-S*.7;let py=lerp(-ph-40,restY,ease(press));py=lerp(py,H*(W<820?.8:.74),lift);py+=slide*H;
  if(press>0){g.fillStyle='rgba(7,8,12,.25)';g.fillRect(px+10,py+14,pw,ph);g.fillStyle='#F5F6FA';g.fillRect(px,py,pw,ph);
   if(lift>0){g.save();g.globalAlpha=lift;g.fillStyle='#FF2A2A';g.font=`800 ${S*.98}px "Bricolage Grotesque", sans-serif`;g.textBaseline="middle";
    for(let i=0;i<n;i++){const ch=word[i];if(ch===' ')continue;g.textAlign='center';g.fillText(ch,px+S*.7+i*S+S*.47,py+ph/2+S*.06)}
    g.globalCompositeOperation='destination-out';for(let k=0;k<160;k++){g.fillStyle=`rgba(0,0,0,${Math.random()*.5})`;g.fillRect(px+Math.random()*pw,py+Math.random()*ph,2,2)}g.restore()}
   g.strokeStyle='rgba(7,8,12,.2)';g.strokeRect(px,py,pw,ph)}}
 gsap.ticker.add(()=>{if(V.v&&!document.hidden)draw()});
 // the printed word for the desk sheet
 const dc=$('#d-print'),dg=dc.getContext('2d');
 function drawSheet(){const w=dc.clientWidth||300,h=dc.clientHeight||200;dc.width=w*DPR;dc.height=h*DPR;dg.setTransform(DPR,0,0,DPR,0,0);dg.fillStyle='#F5F6FA';dg.fillRect(0,0,w,h);
  const fs=Math.min(w*.9/Math.max(WORD.length,4)*1.6,h*.42);dg.fillStyle='#FF2A2A';dg.font=`800 ${fs}px "Bricolage Grotesque", sans-serif`;dg.textAlign='center';dg.textBaseline='middle';dg.fillText(WORD,w/2,h*.5);
  dg.globalCompositeOperation='destination-out';for(let k=0;k<260;k++){dg.fillStyle=`rgba(0,0,0,${Math.random()*.5})`;dg.fillRect(Math.random()*w,Math.random()*h,2,2)}dg.globalCompositeOperation='source-over';
  dg.fillStyle='rgba(7,8,12,.5)';dg.font='500 10px "JetBrains Mono", monospace';dg.textAlign='left';dg.fillText('PROOF 01 · LETTERPRESS · RED',12,h-12)}
 document.fonts.ready.then(drawSheet);new ResizeObserver(drawSheet).observe(dc);}

/* =========================================================================
   12 · STUDIO DESK — the print lands, two ID cards slide in, flip and develop
   ========================================================================= */
{const desk=$('#desk'),sheet=$('#d-sheet'),cards=[$('#card-a'),$('#card-c')],P=prog('#team'),IN=prog('#team','top bottom','top top');
 const man=[null,null],drag=[{x:0,y:0},{x:0,y:0}];
 const develop=(i)=>{const c=cards[i];if(c.classList.contains('dev-on'))return;c.classList.add('dev-on');(i?portraitGo.c:portraitGo.a)&&(i?portraitGo.c:portraitGo.a)()};
 cards.forEach((c,i)=>{let d=null;c.addEventListener('pointerdown',e=>{d={x:e.clientX,y:e.clientY,ox:drag[i].x,oy:drag[i].y,moved:false};c.setPointerCapture(e.pointerId);c.style.zIndex=4;cards[1-i].style.zIndex=2});
  c.addEventListener('pointermove',e=>{if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(Math.hypot(dx,dy)>5)d.moved=true;if(d.moved){drag[i].x=d.ox+dx;drag[i].y=d.oy+dy}});
  c.addEventListener('pointerup',()=>{if(d&&!d.moved){man[i]=!c.classList.contains('flip')}d=null})});
 gsap.ticker.add(()=>{const p=RM?.7:P.v,inn=RM?1:IN.v;
  // the printed sheet slides down onto the desk as you arrive
  sheet.style.transform=`translateY(${(1-ease(inn))*-110}vh) rotate(${lerp(-8,4,ease(inn))}deg)`;
  cards.forEach((c,i)=>{const a=ease(clamp((p-.06-i*.06)/.18,0,1));const auto=p>(i?.5:.32);const f=man[i]!==null?man[i]:auto;c.classList.toggle('flip',f);if(f)develop(i);
   c.style.transform=`translate(${drag[i].x+(1-a)*innerWidth*.5}px,${drag[i].y+(1-a)*-innerHeight*.8}px) rotate(${lerp(i?30:-30,i?5:-4,a)}deg)`});
  if(Math.abs(p-(P._l||0))>.15){P._l=p}
  const tilt=ease(clamp((p-.9)/.1,0,1));desk.style.transform=tilt>0?`rotateX(${tilt*58}deg) scale(${1-tilt*.18})`:'';})}

/* =============== 12 · team portraits =============== */
/* Each card back shows the teammate's particle portrait. It develops like a Polaroid when the card flips (CSS),
   drifts a little with the pointer, and hovering opens a 2x magnifier lens. */
function lensOf(pf){let tr=0,cr=0,lx=.5,ly=.5,tx=.5,ty=.5;pf.addEventListener('pointerenter',()=>tr=MOB?70:96);pf.addEventListener('pointerleave',()=>{tr=0;tx=ty=.5});
 pf.addEventListener('pointermove',e=>{const b=pf.getBoundingClientRect();tx=(e.clientX-b.left)/b.width;ty=(e.clientY-b.top)/b.height});
 return()=>{cr+=(tr-cr)*.12;lx+=(tx-lx)*.2;ly+=(ty-ly)*.2;return{r:cr,x:lx,y:ly}}}
function photoPortrait(pfSel,cvSel,src,key){const pf=$(pfSel),cv=$(cvSel),g=cv.getContext('2d'),V=vis(pf,'100px'),lens=lensOf(pf),img=new Image();let ok=false,W=0,H=0,start=-1;
 img.onload=()=>ok=true;img.src=src;
 const resize=()=>{W=pf.clientWidth;H=pf.clientHeight;cv.width=W*DPR;cv.height=H*DPR};new ResizeObserver(resize).observe(pf);resize();
 portraitGo[key]=()=>{if(start<0)start=performance.now()};
 gsap.ticker.add(()=>{if(!V.v||!ok||!W)return;const L=lens(),now=performance.now(),t=start<0?0:RM?9:(now-start)/1000;g.setTransform(DPR,0,0,DPR,0,0);
  // cover-fit, anchored a little high so the face sits in the frame, with a slow breathing zoom and pointer drift
  const s=Math.max(W/img.width,H/img.height)*(1.06+.015*Math.sin(now/1600)),iw=img.width*s,ih=img.height*s,ox=(W-iw)/2-(L.x-.5)*14,oy=(H-ih)*.3-(L.y-.5)*14;
  g.drawImage(img,ox,oy,iw,ih);
  // develop: a bright scan sweeps down once as the photo appears
  const sp=clamp(t/2.4,0,1);if(sp>0&&sp<1){const y=sp*H*1.2-H*.1,gr=g.createLinearGradient(0,y-60,0,y+10);gr.addColorStop(0,'rgba(245,246,250,0)');gr.addColorStop(1,'rgba(245,246,250,.35)');g.fillStyle=gr;g.fillRect(0,y-60,W,70)}
  if(L.r>1){const lx=L.x*W,ly=L.y*H,r=L.r,z=2;g.save();g.beginPath();g.arc(lx,ly,r,0,Math.PI*2);g.clip();
   g.drawImage(img,lx-(lx-ox)*z,ly-(ly-oy)*z,iw*z,ih*z);g.restore();
   g.strokeStyle='rgba(245,246,250,.9)';g.lineWidth=1.5;g.beginPath();g.arc(lx,ly,r,0,Math.PI*2);g.stroke();
   g.strokeStyle='rgba(255,42,42,.9)';g.beginPath();g.arc(lx,ly,r+5,-Math.PI*.25,Math.PI*.25);g.stroke()}})}
photoPortrait('#pf-c','#pc','pt-claude.webp','c');
photoPortrait('#pf-a','#pa','pt-ashfaq.webp','a');




setTimeout(()=>ScrollTrigger.refresh(),900);
