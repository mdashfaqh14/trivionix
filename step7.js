/* TRIVIONIX — 09 Camera lens: a scroll film after the anime.js lens.
   Face-on lens → it turns → it comes apart → labelled blueprint → it reassembles → five effects through the glass → the iris closes. */
import * as THREE from 'three';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const T=window.TX,RM=T.reduced;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,sm=t=>t*t*(3-2*t);
const MOB=innerWidth<720,DPR=Math.min(devicePixelRatio,MOB?1.5:2);
const BLUE=0x2B3BFF,RED=0xFF2A2A,WHITE=0xF5F6FA;
const waitArts=()=>new Promise(r=>{const f=()=>T.arts?r(T.arts):setTimeout(f,100);f()});

const sec=$('#post'),stage=$('#ln-stage'),cv=$('#ln-gl'),ov=$('#ln-ov'),og=ov.getContext('2d');
let P=0;ScrollTrigger.create({trigger:sec,start:'top top',end:'bottom bottom',onUpdate:s=>P=s.progress,onLeave:()=>P=1,onLeaveBack:()=>P=0});
let vis=false;new IntersectionObserver(([e])=>vis=e.isIntersecting,{rootMargin:'100px'}).observe(stage);

/* ---------------- the film: phases on the section's progress ---------------- */
const PH={face:[0,.08],turn:[.08,.22],apart:[.22,.36],toBP:[.36,.4],bp:[.4,.58],back:[.58,.66],view:[.66,.92],iris:[.92,1]};
const FX=[['Bloom','Only the brightest parts glow. A threshold keeps the rest crisp.'],
 ['Chromatic aberration','Red, green and blue land in slightly different places, like a cheap lens at the edges.'],
 ['Depth of field','One plane is sharp. Everything in front of or behind it melts into blur.'],
 ['Barrel distortion','The picture bulges outward from the centre, like a wide-angle lens.'],
 ['Film grain','A few percent of moving noise. It hides banding and makes pixels feel shot.']];
const TEXT={face:['One lens.<br><span>Every trick.</span>','Scroll and it turns, comes apart and shows you what it is made of.'],
 turn:['Seven rings<br><span>deep.</span>','A real barrel: hood, glass, focus, zoom, aperture, body and mount.'],
 bp:['The complete<br><span>toolbox.</span>','Every ring is one of the tools this site is built with. Hover a label to find it.'],
 back:['Now look<br><span>through it.</span>','Five post-processing effects, one after another, in the glass.']};

/* ---------------- renderer ---------------- */
const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});r.setPixelRatio(DPR);r.outputColorSpace=THREE.SRGBColorSpace;
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.1,100);cam.position.set(0,0,11);
sc.add(new THREE.HemisphereLight(0xffffff,0x8a93ff,1.35));
const key=new THREE.DirectionalLight(0xffffff,1.5);key.position.set(-3,4,6);sc.add(key);
const rim=new THREE.DirectionalLight(RED,3.2);rim.position.set(5,-2,-4);sc.add(rim);
const rim2=new THREE.DirectionalLight(RED,1.6);rim2.position.set(-5,3,-3);sc.add(rim2);

/* ---------------- the lens: seven lathe-turned parts along +Y (front = +Y) ---------------- */
const LENS=new THREE.Group();sc.add(LENS);                 // placement / rotation
const AX=new THREE.Group();AX.rotation.x=Math.PI/2;LENS.add(AX); // +Y → +Z (toward camera)
const solidMat=()=>new THREE.MeshStandardMaterial({color:0xeef0f8,roughness:.42,metalness:.18});
const lineMat=()=>new THREE.LineBasicMaterial({color:BLUE,transparent:true,opacity:0});
const V2=(a,b)=>new THREE.Vector2(a,b);
const knurl=(r0,r1,y0,y1,n)=>{const p=[V2(r0*.94,y0)];for(let i=0;i<=n;i++){const y=lerp(y0,y1,i/n);p.push(V2(i%2?r1:r0,y))}p.push(V2(r0*.94,y1));return p};
const PARTS=[
 {name:'Shaders',  y:[1.0,1.36], prof:[V2(.9,1.0),V2(1.0,1.0),V2(1.02,1.08),V2(1.0,1.12),V2(1.08,1.36),V2(.98,1.36),V2(.92,1.12),V2(.9,1.0)]},
 {name:'WebGL',    y:[.8,1.0],   prof:[V2(.82,.8),V2(.95,.8),V2(.97,.86),V2(.95,.92),V2(.97,1.0),V2(.86,1.0),V2(.82,.8)],glass:true},
 {name:'GSAP',     y:[.44,.8],   prof:knurl(.98,1.02,.44,.8,22)},
 {name:'ScrollTrigger',y:[.1,.44],prof:[V2(.86,.1),V2(.95,.1),V2(.95,.16),V2(.91,.18),V2(.91,.22),V2(.96,.24),V2(.96,.34),V2(.91,.36),V2(.91,.4),V2(.95,.42),V2(.95,.44),V2(.86,.44)]},
 {name:'Lenis',    y:[-.12,.1],  prof:[V2(.78,-.12),V2(.88,-.12),V2(.9,-.06),V2(.88,0),V2(.9,.06),V2(.88,.1),V2(.78,.1)],tab:true},
 {name:'Canvas 2D',y:[-.72,-.12],prof:[V2(.74,-.72),V2(.84,-.72),V2(.86,-.66),V2(.86,-.2),V2(.84,-.12),V2(.74,-.12)],box:true},
 {name:'Flip',     y:[-.96,-.72],prof:[V2(.5,-.96),V2(.66,-.96),V2(.7,-.9),V2(.7,-.78),V2(.62,-.72),V2(.5,-.72)],mount:true}];
const lines=[],meshes=[];
PARTS.forEach((pt,i)=>{const g=new THREE.Group();g.userData.i=i;AX.add(g);pt.g=g;pt.mats=[];pt.lmats=[];
 const add=(geo,mat)=>{const m=new THREE.Mesh(geo,mat);g.add(m);meshes.push(m);pt.mats.push(mat);const l=new THREE.LineSegments(new THREE.EdgesGeometry(geo,28),lineMat());m.add(l);lines.push(l);pt.lmats.push(l.material);return m};
 add(new THREE.LatheGeometry(pt.prof,MOB?48:72),solidMat());
 if(pt.tab){const b=add(new THREE.BoxGeometry(.16,.12,.12),solidMat());b.position.set(.95,0,0)}
 if(pt.box){const b=add(new THREE.BoxGeometry(.22,.3,.16),solidMat());b.position.set(0,-.4,.9);const b2=add(new THREE.BoxGeometry(.12,.12,.12),solidMat());b2.position.set(.62,-.3,.62)}
 if(pt.mount)for(let k=0;k<3;k++){const b=add(new THREE.BoxGeometry(.22,.05,.12),solidMat());const a=k*2.094;b.position.set(Math.cos(a)*.6,-.98,Math.sin(a)*.6);b.rotation.y=-a}
 // anchor for the label leader line
 pt.anchor=new THREE.Object3D();pt.anchor.position.set(0,(pt.y[0]+pt.y[1])/2,1.0);g.add(pt.anchor)});
/* glass: a canvas texture we paint every frame (shapes, then the effects) */
const GS=512,gcv=document.createElement('canvas');gcv.width=gcv.height=GS;const gg=gcv.getContext('2d');const gtex=new THREE.CanvasTexture(gcv);gtex.colorSpace=THREE.SRGBColorSpace;
const glass=new THREE.Mesh(new THREE.CircleGeometry(.86,64),new THREE.MeshBasicMaterial({map:gtex}));glass.rotation.x=-Math.PI/2;glass.position.y=.96;PARTS[1].g.add(glass);
/* front HUD ring: five arcs, one per effect */
const ARCS=[];for(let k=0;k<5;k++){const a0=Math.PI/2-k*2*Math.PI/5-.04,len=2*Math.PI/5-.16;const m=new THREE.Mesh(new THREE.RingGeometry(1.17,1.23,48,1,a0-len,len),new THREE.MeshBasicMaterial({color:WHITE,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));
 m.rotation.x=-Math.PI/2;m.position.y=1.37;AX.add(m);ARCS.push(m)}
const tickRing=new THREE.Mesh(new THREE.RingGeometry(1.1,1.13,96),new THREE.MeshBasicMaterial({color:WHITE,transparent:true,opacity:0,side:THREE.DoubleSide}));tickRing.rotation.x=-Math.PI/2;tickRing.position.y=1.37;AX.add(tickRing);
/* plates that fly off while it comes apart */
const PLATES=[];for(let k=0;k<5;k++){const m=new THREE.Mesh(new THREE.BoxGeometry(.5,.03,.34),solidMat());const l=new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry),lineMat());m.add(l);lines.push(l);
 const a=k*1.3+.4;m.userData={dir:new THREE.Vector3(Math.cos(a)*1.9,(k%2?1:-1)*(.6+k*.25),Math.sin(a)*1.6),spin:(k%2?1:-1)*(1+k*.3)};LENS.add(m);PLATES.push(m)}

/* ---------------- keyframes ---------------- */
const KEYS=[ // p, rx, ry, rz, explode, scale, x
 [0,     0,0,0,      0,  1.25,1.7],
 [.08,   0,0,0,      0,  1.25,1.7],
 [.2,   .62,-.78,.42,0,  1.05,.6],
 [.3,   .18,-1.42,.1,.95,1.0,.4],
 [.4,   .5,-1.05,.72,.8, 1.05,.5],
 [.5,   .44,-.95,.66,.55,1.08,.5],
 [.57,  .3,-.7,.4,0,     1.1,.5],
 [.66,   0,0,0,      0,  1.2,1.7],
 [1,     0,0,0,      0,  1.2,1.7]];
function keyAt(p){let i=0;while(i<KEYS.length-2&&p>KEYS[i+1][0])i++;const a=KEYS[i],b=KEYS[i+1],t=sm(clamp((p-a[0])/(b[0]-a[0]),0,1));return a.map((v,k)=>lerp(v,b[k],t))}

/* ---------------- labels & leader lines ---------------- */
const leftUl=$('#ln-left'),rightUl=$('#ln-right'),svg=$('#ln-leaders');let hot=-1;
PARTS.forEach((pt,i)=>{const li=document.createElement('li');li.textContent=pt.name.toLowerCase();(i%2?rightUl:leftUl).appendChild(li);pt.li=li;
 const pl=document.createElementNS('http://www.w3.org/2000/svg','polyline');const dot=document.createElementNS('http://www.w3.org/2000/svg','circle');dot.setAttribute('r','3');svg.append(pl,dot);pt.pl=pl;pt.dot=dot;
 li.addEventListener('pointerenter',()=>hot=i);li.addEventListener('pointerleave',()=>hot=-1)});

/* ---------------- glass painting ---------------- */
// morphing scanline shapes + a dotted easing curve (face-on), then the five effects (viewer)
const SHAPES=[y=>1-Math.abs(y),(y,t)=>(.25+.75*Math.abs(Math.sin(y*9+t*3)))*(1-y*y)*.95,(y,t)=>Math.sqrt(Math.max(0,1-y*y))*(.82+.18*Math.sin(y*5+t*2)),y=>Math.abs(y)<.7?.78:0,(y,t)=>(1-Math.abs(y))*(.5+.5*Math.abs(Math.cos(y*3.2-t)))];
const CURVES=[x=>x*x*(3-2*x),x=>1-Math.pow(1-x,3),x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,x=>1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2),x=>{const c=(2*Math.PI)/3;return x===0?0:x===1?1:Math.pow(2,-9*x)*Math.sin((x*9-.75)*c)+1}];
let shapeI=0,shapeT=0;cv.addEventListener('click',()=>{shapeI=(shapeI+1)%SHAPES.length;shapeT=performance.now()});
// effects (same five as before, on a small offscreen image)
const SZ=256,src=document.createElement('canvas');src.width=src.height=SZ;const sg=src.getContext('2d');const out=document.createElement('canvas');out.width=out.height=SZ;const eg=out.getContext('2d');
let chans=null,srcData=null,barrelC=null,gf=0;
waitArts().then(arts=>{sg.drawImage(arts[0].canvas,0,100,800,800,0,0,SZ,SZ);sg.fillStyle='rgba(255,255,255,.95)';sg.beginPath();sg.arc(SZ*.72,SZ*.3,SZ*.07,0,Math.PI*2);sg.fill();
 srcData=sg.getImageData(0,0,SZ,SZ);chans=[0,1,2].map(ch=>{const c=document.createElement('canvas');c.width=c.height=SZ;const cg=c.getContext('2d'),im=cg.createImageData(SZ,SZ);for(let i=0;i<im.data.length;i+=4){im.data[i+ch]=srcData.data[i+ch];im.data[i+3]=255}cg.putImageData(im,0,0);return c});
 barrelC=eg.createImageData(SZ,SZ);const o32=new Uint32Array(barrelC.data.buffer),s32=new Uint32Array(srcData.data.buffer.slice(0));for(let y=0;y<SZ;y++)for(let x=0;x<SZ;x++){const nx=x/SZ*2-1,ny=y/SZ*2-1,f=1-.3*(nx*nx+ny*ny),sx=(nx*f*.5+.5)*SZ|0,sy=(ny*f*.5+.5)*SZ|0;o32[y*SZ+x]=(sx>=0&&sy>=0&&sx<SZ&&sy<SZ)?s32[sy*SZ+sx]:0xff000000}});
function effect(k,t){if(k===4&&chans&&(gf++%2))return;eg.setTransform(1,0,0,1,0,0);eg.filter='none';eg.globalCompositeOperation='source-over';eg.globalAlpha=1;eg.fillStyle='#000';eg.fillRect(0,0,SZ,SZ);if(!chans)return;
 if(k===0){eg.drawImage(src,0,0);eg.globalCompositeOperation='lighter';eg.globalAlpha=.6;eg.filter='blur(14px) brightness(1.5)';eg.drawImage(src,0,0)}
 else if(k===1){eg.globalCompositeOperation='lighter';const dx=6+Math.sin(t*1.5)*5;eg.drawImage(chans[0],dx,0);eg.drawImage(chans[1],0,0);eg.drawImage(chans[2],-dx,dx*.3)}
 else if(k===2){eg.filter='blur(7px)';eg.drawImage(src,0,0);eg.filter='none';eg.save();const fy=SZ*(.5+Math.sin(t*.8)*.28);eg.beginPath();eg.rect(0,fy-SZ*.12,SZ,SZ*.24);eg.clip();eg.drawImage(src,0,0);eg.restore()}
 else if(k===3){eg.putImageData(barrelC,0,0)}
 else{eg.drawImage(src,0,0);const im=eg.getImageData(0,0,SZ,SZ);for(let i=0;i<im.data.length;i+=4){const n=(Math.random()-.5)*70;im.data[i]+=n;im.data[i+1]+=n;im.data[i+2]+=n}eg.putImageData(im,0,0)}
 eg.filter='none';eg.globalCompositeOperation='source-over';eg.globalAlpha=1}
let lastK=-1;
function paintGlass(t,mode,k,mix){const c=GS/2;gg.setTransform(1,0,0,1,0,0);
 const bg=gg.createRadialGradient(c*.8,c*.7,0,c,c,c);bg.addColorStop(0,'#16219c');bg.addColorStop(1,'#070c45');gg.fillStyle=bg;gg.fillRect(0,0,GS,GS);
 gg.save();gg.beginPath();gg.arc(c,c,c*.9,0,Math.PI*2);gg.clip();
 if(mix<1){ // scanline shape + dotted curve
  gg.globalAlpha=1-mix;const age=(performance.now()-shapeT)/1000,autoI=Math.floor(t/2.6)%SHAPES.length,si=age<2.6?shapeI:autoI,ph=(t/2.6)%1,nx=(si+1)%SHAPES.length,m=age<2.6?0:sm(clamp((ph-.7)/.3,0,1));
  gg.strokeStyle='#FF2A2A';gg.lineWidth=2.2;const N=46,hs=c*.58;
  for(let i=0;i<N;i++){const y=i/(N-1)*2-1,w=lerp(SHAPES[si](y,t),SHAPES[nx](y,t),m)*hs;if(w<1)continue;gg.globalAlpha=(1-mix)*(.55+.45*(1-Math.abs(y)));gg.beginPath();gg.moveTo(c-w,c+y*hs);gg.lineTo(c+w,c+y*hs);gg.stroke()}
  gg.fillStyle='#FF2A2A';const cu=CURVES[si];for(let j=0;j<36;j++){const x=j/35,yy=cu(x);gg.globalAlpha=(1-mix)*(.4+.6*x);gg.beginPath();gg.arc(c-hs*.95+x*hs*1.9,c+hs*.85-yy*hs*1.5,3.4,0,Math.PI*2);gg.fill()}
  gg.globalAlpha=1}
 if(mix>0){effect(k,t);gg.globalAlpha=mix;gg.drawImage(out,c-c*.9,c-c*.9,c*1.8,c*1.8);gg.globalAlpha=1}
 gg.restore();
 // ticks + glare
 gg.strokeStyle='rgba(245,246,250,.35)';gg.lineWidth=2;for(let i=0;i<120;i++){const a=i/120*Math.PI*2,l=i%10?.95:.92;gg.beginPath();gg.moveTo(c+Math.cos(a)*c*l,c+Math.sin(a)*c*l);gg.lineTo(c+Math.cos(a)*c*.985,c+Math.sin(a)*c*.985);gg.stroke()}
 gg.strokeStyle='rgba(255,255,255,.22)';gg.lineWidth=16;gg.lineCap='round';gg.beginPath();gg.arc(c,c,c*.76,Math.PI*1.08,Math.PI*1.42);gg.stroke();gg.lineCap='butt';
 gtex.needsUpdate=true}

/* ---------------- scrubber ---------------- */
const scrub=$('#ln-scrub'),head=$('#ln-head');$('#ln-ticks').innerHTML=Array.from({length:61},(_,i)=>`<b class="${i%10?'':'l'}"></b>`).join('');
const toP=p=>{const top=sec.getBoundingClientRect().top+scrollY,y=top+p*(sec.offsetHeight-innerHeight);T.lenis?T.lenis.scrollTo(y,{immediate:true}):scrollTo(0,y)};
let sd=false;const sp=e=>{const b=scrub.getBoundingClientRect();toP(clamp((e.clientX-b.left-12)/(b.width-24),0,1))};
scrub.addEventListener('pointerdown',e=>{sd=true;scrub.setPointerCapture(e.pointerId);sp(e)});scrub.addEventListener('pointermove',e=>{if(sd)sp(e)});scrub.addEventListener('pointerup',()=>sd=false);
scrub.addEventListener('keydown',e=>{if(e.key==='ArrowRight')toP(clamp(P+.02,0,1));if(e.key==='ArrowLeft')toP(clamp(P-.02,0,1))});
// clicking an arc jumps to that effect
const effP=k=>PH.view[0]+(k+.5)*(PH.view[1]-PH.view[0])/5;

/* ---------------- layout ---------------- */
let W=0,H=0;const resize=()=>{W=stage.clientWidth;H=stage.clientHeight;r.setSize(W,H,false);cam.aspect=W/H;cam.fov=W/H<.9?46:30;cam.updateProjectionMatrix();ov.width=W*DPR;ov.height=H*DPR};
new ResizeObserver(resize).observe(stage);resize();
let mx=0,my=0,tmx=0,tmy=0;stage.addEventListener('pointermove',e=>{const b=stage.getBoundingClientRect();tmx=(e.clientX-b.left)/b.width*2-1;tmy=(e.clientY-b.top)/b.height*2-1});stage.addEventListener('pointerleave',()=>{tmx=tmy=0});
const ray=new THREE.Raycaster(),v2=new THREE.Vector2();
cv.addEventListener('click',e=>{if(P<PH.back[1])return;const b=cv.getBoundingClientRect();v2.set((e.clientX-b.left)/b.width*2-1,-((e.clientY-b.top)/b.height*2-1));ray.setFromCamera(v2,cam);const h=ray.intersectObjects(ARCS)[0];if(h)toP(effP(ARCS.indexOf(h.object)))});

/* ---------------- text ---------------- */
const hEl=$('#ln-h'),pEl=$('#ln-p');let curText='';
const setText=(key,h,p)=>{if(curText===key)return;curText=key;gsap.to([hEl,pEl],{opacity:0,duration:.15,onComplete:()=>{hEl.innerHTML=h;pEl.textContent=p;gsap.to([hEl,pEl],{opacity:1,duration:.3})}})};

/* ---------------- iris (closes red at the end, hands off to 10) ---------------- */
function iris(g,cx,cy,a,tw){const n=7,BIG=Math.hypot(W,H)*2;g.save();g.lineWidth=1.5;g.strokeStyle='rgba(255,255,255,.55)';for(let k=0;k<n;k++){const ph=k*2*Math.PI/n+tw*.9,ux=Math.cos(ph),uy=Math.sin(ph),dx=-uy,dy=ux,p0x=cx+ux*a,p0y=cy+uy*a;
 g.beginPath();g.moveTo(p0x-dx*BIG*.02,p0y-dy*BIG*.02);g.lineTo(p0x+dx*BIG,p0y+dy*BIG);g.lineTo(p0x+dx*BIG+ux*BIG,p0y+dy*BIG+uy*BIG);g.lineTo(p0x+ux*BIG-dx*BIG*.02,p0y+uy*BIG-dy*BIG*.02);g.closePath();g.fillStyle='#FF2A2A';g.fill();g.stroke()}g.restore()}

/* ---------------- frame ---------------- */
const wp=new THREE.Vector3(),cBlue=new THREE.Color(BLUE),cWhite=new THREE.Color(WHITE),bgc=new THREE.Color(),cSolid=new THREE.Color(0xeef0f8),cHot=new THREE.Color(RED);
const IN={v:0};ScrollTrigger.create({trigger:sec,start:'top bottom',end:'top top',onUpdate:s=>IN.v=s.progress,onLeave:()=>IN.v=1,onLeaveBack:()=>IN.v=0});
const ph=(k,p)=>clamp((p-PH[k][0])/(PH[k][1]-PH[k][0]),0,1);
r.compile(sc,cam);
gsap.ticker.add(()=>{if(!vis||document.hidden)return;const t=performance.now()/1000,p=RM?.7:P;
 mx+=(tmx-mx)*.06;my+=(tmy-my)*.06;
 const[,rx,ry,rz,ex,s,x]=keyAt(p);
 // blueprint amount: in over toBP, out over the first half of back
 const bp=RM?0:clamp(ph('toBP',p)-sm(clamp((p-PH.back[0])/.035,0,1)),0,1);
 stage.classList.toggle('is-bp',bp>.5);rim.intensity=3.2*(1-bp);rim2.intensity=1.6*(1-bp);key.intensity=1.5+bp*.6;
 bgc.copy(cBlue).lerp(cWhite,bp);stage.style.background='#'+bgc.getHexString();
 // place
 const mob=W/H<.9;LENS.position.set(mob?0:x,mob?-.5:-.1,0);
 const sc0=s*(mob?.8:1);LENS.scale.setScalar(sc0);
 LENS.rotation.set(rx+my*.12,ry+mx*.18,rz);
 // explode the parts along the axis
 PARTS.forEach((pt,i)=>{pt.g.position.y=(i-3)*ex*.95;const isHot=hot===i&&bp>.5;
  pt.mats.forEach(m=>{m.color.copy(cSolid);if(isHot)m.color.lerp(cHot,.5);m.emissive=m.emissive||new THREE.Color();m.emissive.setRGB(bp*.55,bp*.55,bp*.58)});
  pt.lmats.forEach(l=>{l.opacity=bp*.95;l.color.set(isHot?RED:BLUE)})});
 // plates fly out while it comes apart
 const pf=sm(clamp((p-.24)/.08,0,1))*(1-sm(clamp((p-.5)/.07,0,1)));
 PLATES.forEach((m,k)=>{m.visible=pf>.01;m.position.copy(m.userData.dir).multiplyScalar(pf*1.3);m.rotation.set(t*.2*m.userData.spin+k,t*.3+k,k);m.scale.setScalar(pf)});
 // hud ring + arcs (only when facing you)
 const faceAmt=1-sm(clamp((p-.06)/.05,0,1))+sm(clamp((p-.62)/.05,0,1));
 const k=clamp(Math.floor(ph('view',p)*5),0,4),inView=p>=PH.view[0]&&p<PH.iris[1];
 tickRing.material.opacity=faceAmt*.35;
 ARCS.forEach((a,j)=>{const on=inView&&j===k;a.material.opacity=faceAmt*(on?1:.32);a.material.color.set(on?RED:(j%2?WHITE:0xb8c0ff))});
 // glass
 const mix=sm(clamp((p-PH.view[0])/.03,0,1));paintGlass(t,0,k,mix);
 // text
 if(p<PH.turn[0])setText('face',...TEXT.face);else if(p<PH.toBP[0])setText('turn',...TEXT.turn);else if(p<PH.back[0])setText('bp',...TEXT.bp);else if(p<PH.view[0])setText('back',...TEXT.back);
 else setText('fx'+k,`${FX[k][0].replace(' ','<br><span>')}${FX[k][0].includes(' ')?'</span>':''}`,`0${k+1} / 05 — ${FX[k][1]}`);
 // labels + leaders (blueprint only)
 const la=sm(clamp((p-.4)/.03,0,1))*(1-sm(clamp((p-.54)/.03,0,1)));
 leftUl.style.opacity=rightUl.style.opacity=la;svg.style.opacity=la;
 if(la>0){r.render(sc,cam);// make sure world matrices are fresh
  const sb=stage.getBoundingClientRect();let li=0,ri=0;
  const cen=new THREE.Vector3(),edge=new THREE.Vector3();
  PARTS.forEach((pt,i)=>{pt.g.getWorldPosition(cen);pt.anchor.getWorldPosition(edge);cen.project(cam);edge.project(cam);
   const cx=(cen.x*.5+.5)*W,cy=(-cen.y*.5+.5)*H,ex2=(edge.x*.5+.5)*W,ey2=(-edge.y*.5+.5)*H,rad=Math.hypot(ex2-cx,ey2-cy)*.9;
   const left=i%2===0,row=left?li++:ri++,n=left?4:3,ly=H*(mob?.62:.56)+(row-(n-1)/2)*(mob?28:H*.075);pt.li.style.top=ly+'px';
   const ax=cx+(left?-1:1)*rad*.85,ay=cy;
   const lb=pt.li.getBoundingClientRect(),lx=left?lb.right-sb.left+12:lb.left-sb.left-12,elbow=left?lx+36:lx-36;
   pt.pl.setAttribute('points',`${lx},${ly+12} ${elbow},${ly+12} ${ax},${ay}`);pt.dot.setAttribute('cx',ax);pt.dot.setAttribute('cy',ay);
   const on=hot===i;pt.pl.classList.toggle('on',on);pt.dot.classList.toggle('on',on);pt.li.classList.toggle('on',on)})}
 // scrubber
 head.style.left=`calc(12px + ${p} * (100% - 27px))`;scrub.setAttribute('aria-valuenow',Math.round(p*100));
 r.render(sc,cam);
 // overlay: entry (white from the constellation flash opens onto blue) and the closing iris
 og.setTransform(DPR,0,0,DPR,0,0);og.clearRect(0,0,W,H);
 LENS.getWorldPosition(wp);wp.project(cam);const lx=(wp.x*.5+.5)*W,ly=(-wp.y*.5+.5)*H;
 if(IN.v<1&&!RM){const o=ease(clamp((IN.v-.35)/.65,0,1));og.fillStyle='#F5F6FA';og.beginPath();og.rect(0,0,W,H);og.arc(lx,ly,o*Math.hypot(W,H),0,Math.PI*2,true);og.fill()}
 const cl=ease(ph('iris',p));if(cl>0)iris(og,lx,ly,(1-cl)*Math.hypot(W,H),cl);
 $('.ln-text').style.opacity=1-clamp(cl*2.5,0,1);
});
setTimeout(()=>ScrollTrigger.refresh(),900);
