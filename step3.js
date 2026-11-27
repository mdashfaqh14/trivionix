/* TRIVIONIX — 04 Print shop, 05 Spatial wheel, 06 Billboard street, and the transitions between them */
import * as THREE from 'three';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const T=window.TX,RM=T.reduced,html=document.documentElement;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const FINE=matchMedia('(hover:hover) and (pointer:fine)').matches,MOB=innerWidth<720;
const DPR=Math.min(devicePixelRatio,MOB?1.5:2);

/* ---------- the twelve chapters, as artworks ---------- */
const CH=[['Ink','Hero · ink smear','01',1],['Flood','Manifesto','02',1],['Stack','Sorting game','03',1],['Print','Print shop','04',1],['Orbit','Spatial wheel','05',1],['Street','Billboard street','06',1],
 ['Pour','Liquid pour','07',4],['Stars','Constellation','08',4],['Lens','Camera lens','09',4],['Desk','Desktop','10',5],['Press','Letterpress','11',5],['Dome','Dome footer','14',6]];
const LINK={0:'#hero',1:'#manifesto',2:'#stack',3:'#media',4:'#spatial',5:'#motion',6:'#chrome',7:'#particles',8:'#post',9:'#routes',10:'#typelab',11:'#contact'};
const PAL=['#2B3BFF','#F5F6FA','#FF2A2A','#2B3BFF'];
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function art(i){const W=800,H=1000,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),R=rng(i*733+11);
 const bg=PAL[i%4],others=PAL.filter(p=>p!==bg),light=bg==='#F5F6FA';
 g.fillStyle=bg;g.fillRect(0,0,W,H);
 for(let k=0;k<4;k++){const x=R()*W,y=R()*H,r=260+R()*480,gr=g.createRadialGradient(x,y,0,x,y,r),col=others[k%others.length];gr.addColorStop(0,col);gr.addColorStop(1,col+'00');g.globalAlpha=.5+R()*.4;g.fillStyle=gr;g.fillRect(0,0,W,H)}
 g.globalAlpha=1;const ink=light?'#07080C':'#F5F6FA';g.strokeStyle=ink;g.fillStyle=ink;
 const m=i%5,cx=W*(.3+R()*.4),cy=H*(.32+R()*.2);
 if(m===0){g.lineWidth=3;for(let k=1;k<10;k++){g.beginPath();g.arc(cx,cy,k*30,0,Math.PI*2);g.stroke()}}
 else if(m===1){for(let k=0;k<12;k++){g.globalAlpha=k%3?.18:.8;g.fillRect(70+k*56,120+R()*160,26,H*.52)}g.globalAlpha=1}
 else if(m===2){for(let y=0;y<11;y++)for(let x=0;x<9;x++){g.beginPath();g.arc(90+x*78,110+y*64,2+((x+y)%4)*1.6,0,Math.PI*2);g.fill()}}
 else if(m===3){g.lineWidth=70;g.lineCap='round';g.strokeStyle=others[1%others.length];g.beginPath();g.arc(cx,cy+90,230,Math.PI*1.05,Math.PI*1.95);g.stroke()}
 else{g.lineWidth=4;g.beginPath();for(let x=0;x<=W;x+=8){const y=cy+Math.sin(x*.018+i)*70+Math.sin(x*.05)*18;x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();g.beginPath();for(let x=0;x<=W;x+=8){const y=cy+90+Math.sin(x*.018+i+1)*70;x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
 g.globalAlpha=.07;for(let k=0;k<5000;k++){g.fillStyle=R()<.5?'#000':'#fff';g.fillRect(R()*W,R()*H,2,2)}g.globalAlpha=1;g.fillStyle=ink;
 g.font='800 250px "Bricolage Grotesque", sans-serif';g.fillText(CH[i][2],44,H-56);
 g.font='600 26px "JetBrains Mono", monospace';g.fillText(CH[i][0].toUpperCase(),52,76);g.globalAlpha=.65;g.font='500 22px "JetBrains Mono", monospace';g.fillText(CH[i][1],52,110);g.globalAlpha=1;
 return{canvas:c,url:c.toDataURL('image/jpeg',.86)}}


/* ---------- arts (after fonts) ---------- */
await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,3000))]);
const ARTS=CH.map((_,i)=>art(i));T.arts=ARTS;T.CH=CH;

/* ---------- shared fly layer ---------- */
const fly=$('#fly');
const mk=(tag,cls)=>{const e=document.createElement(tag);if(cls)e.className=cls;fly.appendChild(e);return e};
const place=(el,a,b,e,arc=0,rot=0)=>{const x=lerp(a.left,b.left,e),y=lerp(a.top,b.top,e)-Math.sin(e*Math.PI)*arc,w=lerp(a.width,b.width,e),h=lerp(a.height,b.height,e);
 el.style.width=w+'px';el.style.height=h+'px';el.style.transform=`translate(${x}px,${y}px) rotate(${Math.sin(e*Math.PI)*rot}deg)`};
let glOK=true;try{if(!document.createElement('canvas').getContext('webgl2'))glOK=false}catch(e){glOK=false}
let ring=null;

/* =========================================================================
   04 · PRINT SHOP — paper feeds in, a blue pass and a red pass print six artworks
   ========================================================================= */
const PR={};
{const stage=$('#pr-stage'),cv=$('#press'),g=cv.getContext('2d'),passEl=$('#pr-pass'),sheetEl=$('#pr-sheet'),lever=$('#lever');
 /* ink separations: subtractive duotone (blue ink absorbs red light, red ink absorbs blue light) */
 const SEP=ARTS.map(a=>{const w=240,h=300,src=document.createElement('canvas');src.width=w;src.height=h;const sg=src.getContext('2d');sg.drawImage(a.canvas,0,0,w,h);const d=sg.getImageData(0,0,w,h).data;
  const mkL=(rgb,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const cg=c.getContext('2d'),im=cg.createImageData(w,h);for(let i=0;i<d.length;i+=4){const k=f(d[i],d[i+1],d[i+2]);im.data[i]=rgb[0];im.data[i+1]=rgb[1];im.data[i+2]=rgb[2];im.data[i+3]=k*255}cg.putImageData(im,0,0);return c};
  return{b:mkL([43,59,255],(r,g2,b)=>clamp(1-r/255,0,1)),r:mkL([255,42,42],(r,g2,b)=>clamp((1-b/255)*1.05,0,1))}});
 let order=[0,1,2,3,4,5],sheetNo=1,W=0,H=0,inQ=0,pP=0,ov=null,hideCell=-1,curl=0;
 const resize=()=>{W=stage.clientWidth;H=stage.clientHeight;cv.width=W*DPR;cv.height=H*DPR};new ResizeObserver(resize).observe(stage);resize();
 ScrollTrigger.create({trigger:'#media',start:'top bottom',end:'top top',onUpdate:s=>inQ=s.progress,onLeave:()=>inQ=1,onLeaveBack:()=>inQ=0});
 ScrollTrigger.create({trigger:'#media',start:'top top',end:'bottom bottom',onUpdate:s=>pP=s.progress});
 const sheet=()=>{const mob=W<720,sw=Math.min(W*(mob?.9:.6),H*.66*1.28),sh=sw/1.28;return{x:(W-sw)/2,y:H*(mob?.5:.54)-sh/2,w:sw,h:sh}};
 const cells=S=>{const pad=S.w*.05,gap=S.w*.03,cw=(S.w-pad*2-gap*2)/3,ch=(S.h-pad*2-gap-S.h*.07)/2;return order.map((a,k)=>({a,x:S.x+pad+(k%3)*(cw+gap),y:S.y+pad+Math.floor(k/3)*(ch+gap),w:cw,h:ch}))};
 PR.cellRect=artIdx=>{const S=sheet(),c=cells(S).find(c=>c.a===artIdx),b=stage.getBoundingClientRect();return c?{left:b.left+c.x,top:b.top+c.y,width:c.w,height:c.h}:null};
 PR.hide=i=>hideCell=i;PR.curl=v=>curl=v;
 const roller=(x,S,col,dark)=>{const rw=Math.max(26,S.w*.045),top=S.y-S.h*.08,h=S.h*1.16;const gr=g.createLinearGradient(x-rw/2,0,x+rw/2,0);gr.addColorStop(0,dark);gr.addColorStop(.35,col);gr.addColorStop(.55,'#fff');gr.addColorStop(.7,col);gr.addColorStop(1,dark);
  g.fillStyle=gr;g.beginPath();g.roundRect(x-rw/2,top,rw,h,rw/2);g.fill();g.fillStyle='rgba(245,246,250,.9)';g.fillRect(x-2,top-26,4,26);g.fillRect(x-2,top+h,4,26)};
 let lp=0;
 function draw(){const t=performance.now()/1000;g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,W,H);const S=sheet();
  // passes from scroll (or the lever's own run)
  let feed=RM?1:ease(clamp(pP/.1,0,1)),pb=RM?1:clamp((pP-.12)/.3,0,1),pr=RM?1:clamp((pP-.46)/.3,0,1),dry=RM?1:clamp((pP-.8)/.14,0,1),slide=0;
  if(ov){const o=ov.t;slide=o<.18?ease(o/.18):1;pb=clamp((o-.2)/.3,0,1);pr=clamp((o-.52)/.3,0,1);dry=clamp((o-.84)/.16,0,1);feed=1}
  passEl.textContent=dry>=1?'Sheet dry · ready':pr>0?'Pass 2 · red':pb>0?'Pass 1 · blue':'Feeding paper';
  // rails
  g.strokeStyle='rgba(245,246,250,.35)';g.lineWidth=1;g.beginPath();g.moveTo(0,S.y-S.h*.08-26);g.lineTo(W,S.y-S.h*.08-26);g.moveTo(0,S.y+S.h*1.08+26);g.lineTo(W,S.y+S.h*1.08+26);g.stroke();
  // paper: grows from the whole screen (the feed) down to the sheet
  const fx=lerp(0,S.x,feed),fy=lerp(0,S.y,feed),fw=lerp(W,S.w,feed),fh=lerp(H,S.h,feed);
  g.save();if(curl>0){g.translate(S.x+S.w/2,S.y);g.rotate(-curl*.5);g.scale(1-curl*.6,1-curl*.8);g.translate(-(S.x+S.w/2),-S.y+(-curl*H*.6))}
  if(ov&&slide<1){g.save();g.translate(-slide*W,0);paper(S,1,1,1,ov.old);g.restore();g.translate((1-slide)*W,0)}
  g.fillStyle='rgba(7,8,12,.25)';g.fillRect(fx+10,fy+14,fw,fh);g.fillStyle='#F5F6FA';g.fillRect(fx,fy,fw,fh);
  if(feed>=1)paper(S,pb,pr,dry,order);
  g.restore();
  // rollers travel left → right during each pass
  if(pb>0&&pb<1)roller(S.x+pb*S.w,S,'#2B3BFF','#1a26b8');
  if(pr>0&&pr<1)roller(S.x+pr*S.w,S,'#FF2A2A','#b81414');
  // wet gloss
  if(dry>0&&dry<1){const gx=S.x+((t*.5)%1)*S.w*1.4-S.w*.2,gr=g.createLinearGradient(gx-80,0,gx+80,0);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,`rgba(255,255,255,${.35*(1-dry)})`);gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(S.x,S.y,S.w,S.h)}
 }
 function paper(S,pb,pr,dry,ord){const cs=cells(S);const keep=order;order=ord;const cc=cells(S);order=keep;
  g.save();g.globalCompositeOperation='multiply';
  cc.forEach(c=>{if(c.a===hideCell)return;const reg=(1-dry)*Math.max(3,S.w*.006);
   if(pb>0){g.save();g.beginPath();g.rect(S.x,S.y,S.w*pb,S.h);g.clip();g.drawImage(SEP[c.a].b,c.x,c.y,c.w,c.h);g.restore()}
   if(pr>0){g.save();g.beginPath();g.rect(S.x,S.y,S.w*pr,S.h);g.clip();g.drawImage(SEP[c.a].r,c.x+reg,c.y+reg*.6,c.w,c.h);g.restore()}});
  g.restore();
  // registration marks + captions
  g.strokeStyle='rgba(7,8,12,.5)';g.lineWidth=1;[[S.x+12,S.y+12],[S.x+S.w-12,S.y+12],[S.x+12,S.y+S.h-12],[S.x+S.w-12,S.y+S.h-12]].forEach(([x,y])=>{g.beginPath();g.arc(x,y,5,0,Math.PI*2);g.moveTo(x-9,y);g.lineTo(x+9,y);g.moveTo(x,y-9);g.lineTo(x,y+9);g.stroke()});
  if(dry>.2){g.globalAlpha=clamp((dry-.2)/.5,0,1);g.fillStyle='#07080C';g.font=`500 ${Math.max(9,S.w*.014)}px "JetBrains Mono", monospace`;cc.forEach(c=>{if(c.a!==hideCell)g.fillText(`${CH[c.a][2]} · ${CH[c.a][0].toUpperCase()}`,c.x,c.y+c.h+S.h*.04)});g.globalAlpha=1}
 }
 let vis=false;new IntersectionObserver(([e])=>vis=e.isIntersecting,{rootMargin:'100px'}).observe(stage);
 gsap.ticker.add(()=>{if(vis&&!document.hidden)draw()});
 // lever: pull to print a fresh sheet in a new order
 const pull=()=>{if(ov||pP<.9)return;lever.classList.add('pulled');setTimeout(()=>lever.classList.remove('pulled'),500);
  ov={t:0,old:order.slice()};order=gsap.utils.shuffle(order.slice());sheetNo++;sheetEl.textContent=String(sheetNo).padStart(4,'0');
  gsap.to(ov,{t:1,duration:RM?.01:4,ease:'none',onComplete:()=>{ov=null}})};
 lever.addEventListener('click',pull);
 gsap.ticker.add(()=>{lever.disabled=pP<.9||!!ov;lever.title=pP<.9?'Finish scrolling the first sheet':'Pull to print a new sheet'});
}

/* ===== 05 spatial wheel ===== */
const N=12,R=4.3,PW=1.85,PH=2.35,FRONT0=5;
let ringP=0,formP=0;
ScrollTrigger.create({trigger:'#spatial',start:'top top',end:'bottom bottom',onUpdate:s=>{ringP=s.progress}});
if(glOK){
 const cv=$('#ring-gl'),r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});r.setPixelRatio(DPR);
 const sc=new THREE.Scene();sc.fog=new THREE.Fog(0xf5f6fa,9,19);const cam=new THREE.PerspectiveCamera(34,1,.1,100);cam.position.set(0,.5,12.5);
 const geo=new THREE.PlaneGeometry(PW,PH,24,1);{const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),a=x/R;p.setX(i,Math.sin(a)*R);p.setZ(i,Math.cos(a)*R-R)}geo.computeVertexNormals()}
 const meshes=ARTS.map((a,i)=>{const t=new THREE.CanvasTexture(a.canvas);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide,transparent:true}));m.userData={i,h:0};sc.add(m);return m});
 const halo=new THREE.Mesh(new THREE.TorusGeometry(R+.9,.008,8,220),new THREE.MeshBasicMaterial({color:0xff2a2a,transparent:true,opacity:.7}));halo.rotation.x=Math.PI/2;halo.position.y=-PH/2-.75;sc.add(halo);
 const halo2=new THREE.Mesh(new THREE.TorusGeometry(R+1.6,.006,8,220),new THREE.MeshBasicMaterial({color:0x2b3bff,transparent:true,opacity:.7}));halo2.rotation.x=Math.PI/2;halo2.position.y=-PH/2-.95;sc.add(halo2);
 const STEP=Math.PI*2/N;let drag=false,lx=0,rv=0,dragRot=0,spinRot=0,spinning=false,hov=-1,mx=9,my=9,vis=false,front=FRONT0,hideFront=-1,hideMesh5=true;
 const base=()=>-FRONT0*STEP;
 const total=t=>base()+dragRot+spinRot+Math.max(0,ringP-.14)/.86*Math.PI*2.4+(RM||spinning?0:t*.02*(formP>=1?1:0));
 cv.addEventListener('pointerdown',e=>{if(spinning)return;drag=true;lx=e.clientX;cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointermove',e=>{const b=cv.getBoundingClientRect();mx=(e.clientX-b.left)/b.width*2-1;my=-((e.clientY-b.top)/b.height*2-1);if(drag){rv+=(e.clientX-lx)*.0011;lx=e.clientX}});
 cv.addEventListener('pointerup',()=>drag=false);cv.addEventListener('pointerleave',()=>{mx=my=9});
 cv.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY))rv-=e.deltaX*.0005},{passive:true});
 const v2=new THREE.Vector2(),ray=new THREE.Raycaster(),tmp=new THREE.Vector3();
 const card=i=>{$('#r-idx').textContent=`Chapter ${CH[i][2]} / 14`;$('#r-title').textContent=CH[i][0];$('#r-sub').textContent=CH[i][1];const go=$('#r-go');
  if(LINK[i]){go.href=LINK[i];go.textContent='Go there →';go.classList.remove('soon')}else{go.removeAttribute('href');go.textContent=`Arrives in Step ${CH[i][3]}`;go.classList.add('soon')}};
 $('#r-go').addEventListener('click',e=>{const h=$('#r-go').getAttribute('href');if(!h)return e.preventDefault();e.preventDefault();T.lenis?T.lenis.scrollTo(h,{duration:1.8}):$(h).scrollIntoView()});
 let tNow=0;
 $('#spin').addEventListener('click',()=>{if(spinning)return;spinning=true;$('#spin').disabled=true;rv=0;const target=Math.floor(Math.random()*N);
  const cur=total(tNow);let want=-target*STEP;while(want>cur-Math.PI*2*3)want-=Math.PI*2;const o={v:0},d=want-cur;let prev=0;$('#spin i').style.transform=`rotate(${720}deg)`;
  gsap.to(o,{v:1,duration:RM?.01:3.4,ease:'power4.out',onUpdate:()=>{spinRot+=(o.v-prev)*d;prev=o.v},onComplete:()=>{spinning=false;$('#spin').disabled=false;$('#spin i').style.transform='';card(target);const rc=$('#rcard');rc.classList.remove('hit');void rc.offsetWidth;rc.classList.add('hit')}})});
 const corners=[[-PW/2,PH/2],[PW/2,PH/2],[-PW/2,-PH/2],[PW/2,-PH/2]].map(([x,y])=>{const a=x/R;return new THREE.Vector3(Math.sin(a)*R,y,Math.cos(a)*R-R)});
 function rectOf(i){const b=cv.getBoundingClientRect(),m=meshes[i];m.updateMatrixWorld();let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  corners.forEach(c=>{tmp.copy(c).applyMatrix4(m.matrixWorld).project(cam);const sx=b.left+(tmp.x*.5+.5)*b.width,sy=b.top+(-tmp.y*.5+.5)*b.height;x0=Math.min(x0,sx);x1=Math.max(x1,sx);y0=Math.min(y0,sy);y1=Math.max(y1,sy)});
  return{left:x0,top:y0,width:x1-x0,height:y1-y0}}
 const resize=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w)return;r.setSize(w,h,false);cam.aspect=w/h;cam.fov=w/h<.8?56:34;cam.updateProjectionMatrix()};new ResizeObserver(resize).observe(cv);resize();
 new IntersectionObserver(([e])=>vis=e.isIntersecting,{rootMargin:'300px'}).observe(cv);
 function layout(t){formP=RM?1:clamp(ringP/.14,0,1);const a=total(t);
  meshes.forEach((m,i)=>{let k=i-FRONT0;k=((k%N)+N)%N;if(k>N/2)k-=N;const fi=i===FRONT0?1:ease(clamp(formP*1.6-Math.abs(k)*.1,0,1));
   const ang=i*STEP+a,rad=R*(i===FRONT0?1:lerp(.15,1,fi));m.position.set(Math.sin(ang)*rad,-.35,Math.cos(ang)*rad-(R-rad)*0);m.rotation.y=ang;
   const hv=m.userData.h+=((i===hov?1:0)-m.userData.h)*.12;m.scale.setScalar((i===FRONT0?1:fi)*(1+hv*.07));
   m.material.opacity=i===FRONT0?1:fi;m.material.color.setScalar(.62+hv*.38+(i===front?.25:0));
   m.visible=!(i===FRONT0&&hideMesh5)&&i!==hideFront&&m.scale.x>.01})}
 ring={rectOf,frontIdx:()=>front,setHide5:v=>hideMesh5=v,setHideFront:i=>hideFront=i,layout};
 gsap.ticker.add(()=>{const t=performance.now()/1000;tNow=t;rv*=.94;dragRot+=rv;layout(t);
  let best=-1,bz=-99;meshes.forEach((m,i)=>{if(i===FRONT0&&hideMesh5)return;m.getWorldPosition(tmp);const z=tmp.z-Math.abs(tmp.x)*.3;if(z>bz){bz=z;best=i}});
  if(hideMesh5)best=FRONT0;if(best!==front){front=best;if(!spinning)card(front)}
  if(!vis||document.hidden)return;
  v2.set(mx,my);ray.setFromCamera(v2,cam);const hs=ray.intersectObjects(meshes.filter(m=>m.visible),false);hov=hs.length&&mx<5?hs[0].object.userData.i:-1;
  halo.material.opacity=.7*formP;halo2.material.opacity=.7*formP;halo.rotation.z=t*.05;
  cam.position.x+=((mx<5?mx*.7:0)-cam.position.x)*.03;cam.lookAt(0,-.2,0);r.render(sc,cam)});
 card(FRONT0);
}


/* ---------- bridge 04 → 05: the sheet curls away and one print flies onto the wheel ---------- */
{const c=mk('img');c.src=ARTS[5].url;c.alt='';let q=0;
 ScrollTrigger.create({trigger:'#spatial',start:'top 80%',end:'top top',onUpdate:s=>q=s.progress,onLeave:()=>q=1,onLeaveBack:()=>q=0});
 gsap.ticker.add(()=>{if(!ring)return;
  if(q<=0||q>=1){c.style.visibility='hidden';PR.hide(-1);PR.curl(0);ring.setHide5(q<=0);return}
  ring.setHide5(true);ring.layout(performance.now()/1000);const a=PR.cellRect(5);if(!a)return;PR.hide(5);PR.curl(ease(clamp(q*1.4,0,1)));
  c.style.visibility='visible';const b=ring.rectOf(5),e=ease(q);place(c,a,b,e,120,-6);c.style.borderRadius='2px'})}

/* =========================================================================
   06 · BILLBOARD STREET — a camera drives past seven billboards
   ========================================================================= */
const HC=[['Inertia scrolling','Lenis','One weighted, damped scroll loop drives this whole page, in sync with every WebGL scene.',5],
 ['Scroll-driven camera','scrub: true','You are driving it: the camera position on this street is your scroll position, smoothed.',6],
 ['Parallax depth','z-distance','Near billboards rush past, far ones barely move. Depth alone creates the speed difference.',7],
 ['Hover flip','raycasting','The cursor is traced into the 3D scene to find the billboard under it, which turns to show its back.',8],
 ['Fog & atmosphere','THREE.Fog','Blue fog swallows the far end of the street, so the scene fades instead of ending.',9],
 ['Canvas textures','CanvasTexture','Every billboard is drawn in 2D canvas, then mapped onto a plane. No images were downloaded.',10],
 ['Clip-path flood','inset()','Look at the red centre line. At the end of the street it widens until it fills the screen.',11]];
let stP=0,stIn=0;
ScrollTrigger.create({trigger:'#motion',start:'top top',end:'bottom bottom',onUpdate:s=>stP=s.progress});
ScrollTrigger.create({trigger:'#motion',start:'top bottom',end:'top top',onUpdate:s=>stIn=s.progress,onLeave:()=>stIn=1,onLeaveBack:()=>stIn=0});
const ST={first:5};
if(glOK){
 const cv=$('#street-gl'),r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});r.setPixelRatio(DPR);r.setClearColor(0x2b3bff,0);
 const sc=new THREE.Scene();sc.fog=new THREE.Fog(0x2b3bff,26,90);const cam=new THREE.PerspectiveCamera(52,1,.1,200);
 const LEN=HC.length*14+30;
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(200,LEN+80),new THREE.MeshBasicMaterial({color:0x2434e6}));ground.rotation.x=-Math.PI/2;ground.position.z=-LEN/2;sc.add(ground);
 const road=new THREE.Mesh(new THREE.PlaneGeometry(7,LEN+80),new THREE.MeshBasicMaterial({color:0xf5f6fa}));road.rotation.x=-Math.PI/2;road.position.set(0,.01,-LEN/2);sc.add(road);
 const dashG=new THREE.PlaneGeometry(.22,2.2),dashM=new THREE.MeshBasicMaterial({color:0xff2a2a});for(let z=4;z>-LEN-40;z-=4.5){const d=new THREE.Mesh(dashG,dashM);d.rotation.x=-Math.PI/2;d.position.set(0,.02,z);sc.add(d)}
 [-3.9,3.9].forEach(x=>{const k=new THREE.Mesh(new THREE.PlaneGeometry(.12,LEN+80),new THREE.MeshBasicMaterial({color:0xff2a2a}));k.rotation.x=-Math.PI/2;k.position.set(x,.02,-LEN/2);sc.add(k)});
 // billboards
 const face=(i,back)=>{const c=document.createElement('canvas');c.width=1024;c.height=640;const g=c.getContext('2d'),h=HC[i];
  if(!back){g.fillStyle='#F5F6FA';g.fillRect(0,0,1024,640);g.drawImage(ARTS[i===0?ST.first:h[3]].canvas,0,90,800,820,36,36,440,568);
   g.fillStyle='#FF2A2A';g.font='600 30px "JetBrains Mono", monospace';g.fillText(`0${i+1} / 0${HC.length}`,520,96);
   g.fillStyle='#07080C';g.font='800 78px "Bricolage Grotesque", sans-serif';const words=h[0].split(' ');let y=220;let line='';words.forEach(w=>{const t=line?line+' '+w:w;if(g.measureText(t).width>470){g.fillText(line,520,y);y+=78;line=w}else line=t});g.fillText(line,520,y);
   g.fillStyle='#2B3BFF';const tw=g.measureText('x').width;g.font='600 30px "JetBrains Mono", monospace';const pw=g.measureText(h[1]).width+44;g.beginPath();g.roundRect(520,540,pw,58,29);g.fill();g.fillStyle='#fff';g.fillText(h[1],542,580)}
  else{g.fillStyle='#FF2A2A';g.fillRect(0,0,1024,640);g.fillStyle='#fff';g.font='600 30px "JetBrains Mono", monospace';g.fillText(h[0].toUpperCase(),60,100);
   g.font='700 54px "Bricolage Grotesque", sans-serif';const words=h[2].split(' ');let y=210,line='';words.forEach(w=>{const t=line?line+' '+w:w;if(g.measureText(t).width>900){g.fillText(line,60,y);y+=68;line=w}else line=t});g.fillText(line,60,y)}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
 const boards=[];const poleM=new THREE.MeshBasicMaterial({color:0xf5f6fa});
 const build=()=>{HC.forEach((h,i)=>{const side=i%2?1:-1,z=-12-i*14,grp=new THREE.Group();grp.position.set(side*6.4,0,z);grp.rotation.y=-side*.5;
  [-2.4,2.4].forEach(px=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,2.6,8),poleM);p.position.set(px,1.3,0);grp.add(p)});
  const pivot=new THREE.Group();pivot.position.y=5.1;grp.add(pivot);
  const f=new THREE.Mesh(new THREE.PlaneGeometry(8.2,5.12),new THREE.MeshBasicMaterial({map:face(i,false)}));const b=new THREE.Mesh(new THREE.PlaneGeometry(8.2,5.12),new THREE.MeshBasicMaterial({map:face(i,true)}));b.rotation.y=Math.PI;b.position.z=-.02;
  pivot.add(f);pivot.add(b);f.userData.i=i;b.userData.i=i;sc.add(grp);boards.push({grp,pivot,f,b,flip:0,t:0})})};
 const rebuild=()=>{boards.forEach(o=>sc.remove(o.grp));boards.length=0;build()};build();
 ST.setFirst=i=>{if(ST.first!==i){ST.first=i;rebuild()}};
 // interaction
 const ray=new THREE.Raycaster(),v2=new THREE.Vector2();let mx=9,my=9;
 cv.addEventListener('pointermove',e=>{const b=cv.getBoundingClientRect();mx=(e.clientX-b.left)/b.width*2-1;my=-((e.clientY-b.top)/b.height*2-1)});cv.addEventListener('pointerleave',()=>{mx=my=9});
 {let d=null;cv.addEventListener('pointerdown',e=>{d={x:e.clientX,y0:scrollY,lx:e.clientX,v:0};cv.setPointerCapture(e.pointerId)});
  cv.addEventListener('pointermove',e=>{if(!d)return;d.v=e.clientX-d.lx;d.lx=e.clientX;const y=d.y0+(d.x-e.clientX)*2.2;T.lenis?T.lenis.scrollTo(y,{immediate:true}):scrollTo(0,y)});
  const up=()=>{if(!d)return;const y=scrollY-d.v*18;T.lenis?T.lenis.scrollTo(y,{duration:1.4}):scrollTo(0,y);d=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up)}
 const resize=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w)return;r.setSize(w,h,false);cam.aspect=w/h;cam.fov=w/h<.8?72:48;cam.updateProjectionMatrix()};new ResizeObserver(resize).observe(cv);resize();
 let vis=false;new IntersectionObserver(([e])=>vis=e.isIntersecting,{rootMargin:'200px'}).observe(cv);
 let pp=0;const kmEl=$('#st-km'),bdEl=$('#st-bd'),red=$('#sb-flood');
 r.compile(sc,cam);
 gsap.ticker.add(()=>{if(!vis||document.hidden)return;const t=RM?0:performance.now()/1000;pp+=(stP-pp)*.08;const p=RM?stP:pp;
  const drive=clamp(p/.86,0,1),end=ease(clamp((p-.86)/.14,0,1)),z=4-drive*(LEN-18);
  cam.position.set(Math.sin(t*.6)*.12,lerp(2.2,6,end)+Math.sin(t*1.4)*.03,z-end*4);cam.lookAt(Math.sin(t*.3)*.3,lerp(3.4,0,end),z-14+end*8);
  kmEl.textContent=(drive*0.84).toFixed(2);const near=clamp(Math.round(drive*(HC.length-1)),0,HC.length-1);bdEl.textContent=`0${near+1} / 0${HC.length}`;
  v2.set(mx,my);ray.setFromCamera(v2,cam);const hit=mx<5?ray.intersectObjects(boards.flatMap(o=>[o.f,o.b]),false)[0]:null;const hi=hit?hit.object.userData.i:-1;
  boards.forEach((o,i)=>{o.t+=((i===hi?1:0)-o.t)*.08;o.pivot.rotation.y=ease(clamp(o.t,0,1))*Math.PI});
  // the red centre line widens into a flood
  red.style.clipPath=end>0?`inset(0 ${(50-end*50).toFixed(2)}% 0 ${(50-end*50).toFixed(2)}%)`:'inset(0 50% 0 50%)';red.style.opacity=end>0?1:0;
  r.render(sc,cam)});
}

/* ---------- bridge 05 → 06: the front slab grows into the street's first billboard ---------- */
{const c=mk('img');c.alt='';let q=0,from=FRONT0;
 ScrollTrigger.create({trigger:'#motion',start:'top bottom',end:'top top',onUpdate:s=>q=s.progress,onLeave:()=>q=1,onLeaveBack:()=>q=0});
 gsap.ticker.add(()=>{if(!ring)return;
  if(q<=0){c.style.visibility='hidden';ring.setHideFront(-1);from=ring.frontIdx();return}
  if(q>=1){c.style.visibility='hidden';ring.setHideFront(from);return}
  if(c.dataset.i!==String(from)){c.src=ARTS[from].url;c.dataset.i=from;ST.setFirst&&ST.setFirst(from)}
  ring.setHideFront(-1);ring.layout(performance.now()/1000);const a=ring.rectOf(from);ring.setHideFront(from);
  const e=ease(q);c.style.visibility='visible';place(c,a,{left:innerWidth*.08,top:innerHeight*.08,width:innerWidth*.84,height:innerHeight*.84},e,0,0);c.style.borderRadius=lerp(2,18,e)+'px';c.style.opacity=1-clamp((q-.75)/.25,0,1)})}

addEventListener('load',()=>ScrollTrigger.refresh());
setTimeout(()=>ScrollTrigger.refresh(),600);
