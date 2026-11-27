/* TRIVIONIX — Step 6: red drains into the timeline thread, the thread becomes the horizon, the dome rises from it */
import * as THREE from 'three';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const T=window.TX,RM=T.reduced;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const MOB=innerWidth<720,DPR=Math.min(devicePixelRatio,MOB?1.5:2);

/* ---------- footer links scroll smoothly ---------- */
$$('.foot a[href^="#"], .foot [data-go]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const h=a.dataset.go||a.getAttribute('href');T.lenis?T.lenis.scrollTo(h==='#hero'?0:h,{duration:2.4}):(h==='#hero'?scrollTo(0,0):$(h).scrollIntoView())}));

/* =============== bridge 12 → 13: the team's red breaks into halftone dots that gather into one thread =============== */
const svg=$('#perf-svg'),tl=$('#perf-tl'),items=$$('.pitem');
const threadX=()=>{const b=svg.getBoundingClientRect();return b.left+b.width/2};
{const cv=$('#halftone'),g=cv.getContext('2d'),NS=6;let q=0;
 const resize=()=>{cv.width=innerWidth*DPR;cv.height=innerHeight*DPR};resize();addEventListener('resize',resize);
 ScrollTrigger.create({trigger:'#perf',start:'top bottom',end:'top 10%',onUpdate:s=>q=s.progress,onLeave:()=>q=1,onLeaveBack:()=>q=0});
 const red=(k)=>`rgb(${Math.round(255*k)},${Math.round(42*k)},${Math.round(42*k)})`;
 gsap.ticker.add(()=>{if(q<=0||q>=1||RM){cv.style.visibility='hidden';return}cv.style.visibility='visible';
  const W=innerWidth,H=innerHeight,tx=threadX(),a=clamp(q/.12,0,1);g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,W,H);g.globalAlpha=a;
  g.fillStyle='#2B3BFF';g.fillRect(0,0,W,H);
  const f=ease(clamp((q-.1)/.5,0,1)),th=f*Math.PI/2*.96,sh=H/NS,cosT=Math.cos(th),sinT=Math.sin(th);
  const turn=ease(clamp((q-.58)/.27,0,1)),fin=clamp((q-.85)/.15,0,1);
  if(turn<=0){ // 1–2: concertina fold toward the middle
   const tot=H*cosT;let y=H/2-tot/2;
   for(let i=0;i<NS;i++){const h=sh*cosT,up=i%2===0;
    const gr=g.createLinearGradient(0,y,0,y+h);const lit=up?1-.12*sinT:1-.55*sinT,dim=up?1-.38*sinT:1-.2*sinT;gr.addColorStop(0,red(lit));gr.addColorStop(1,red(dim));
    g.fillStyle=gr;g.fillRect(0,y,W,h+.5);if(i>0&&sinT>.05){g.fillStyle=`rgba(255,255,255,${.25*sinT})`;g.fillRect(0,y,W,1)}y+=h}
  }else{ // 3: the folded strip turns upright and becomes the thread
   const len=lerp(W,H,turn),thick=lerp(Math.max(2.5,H*cosT),2.5,ease(clamp(turn*1.3,0,1))),cx=lerp(W/2,tx,turn),ang=turn*Math.PI/2;
   g.save();g.translate(cx,H/2);g.rotate(ang);g.shadowColor='rgba(255,42,42,.9)';g.shadowBlur=18*turn;g.fillStyle='#FF2A2A';g.fillRect(-len/2,-thick/2,len,thick);g.restore()}
  g.globalAlpha=1;cv.style.opacity=1-fin})}

/* =============== 13 · the thread draws itself, nodes light up =============== */
let len=1,pp=0;
function build(){const W=svg.clientWidth,cx=W/2,bt=tl.getBoundingClientRect().top,H=tl.clientHeight;
 const ys=items.map(it=>{const n=$('.node',it).getBoundingClientRect();return n.top-bt+n.height/2});
 let d=`M${cx} 0 L${cx} ${ys[0]}`;for(let i=1;i<ys.length;i++){const a=ys[i-1],b=ys[i],dx=(i%2?1:-1)*W*.42;d+=` C${cx+dx} ${a+(b-a)*.3},${cx+dx} ${a+(b-a)*.7},${cx} ${b}`}d+=` L${cx} ${H}`;
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML=`<path d="${d}" stroke="rgba(245,246,250,.1)"/><path id="perf-p" d="${d}" stroke="#FF2A2A" style="filter:drop-shadow(0 0 6px rgba(255,42,42,.8))"/>`;
 const p=$('#perf-p');len=p.getTotalLength();p.style.strokeDasharray=len;p.style.strokeDashoffset=len*(1-pp)}
ScrollTrigger.create({trigger:tl,start:'top 65%',end:'bottom 65%',onUpdate:s=>{pp=s.progress;const p=$('#perf-p');if(p)p.style.strokeDashoffset=len*(1-pp)}});
items.forEach(it=>ScrollTrigger.create({trigger:it,start:'top 66%',end:'max',onToggle:s=>it.classList.toggle('on',s.isActive)}));
new ResizeObserver(build).observe(tl);

/* =============== the thread turns and splits into a horizon =============== */
{const hz=$('#hz-svg'),L=$('#hz-l'),R=$('#hz-r'),box=$('#horizon');let q=0;
 ScrollTrigger.create({trigger:'#horizon',start:'top 75%',end:'bottom 45%',scrub:true,onUpdate:s=>q=s.progress});
 const draw=()=>{const W=box.clientWidth,H=box.clientHeight,x=threadX()-box.getBoundingClientRect().left,y=H*.62;
  hz.setAttribute('viewBox',`0 0 ${W} ${H}`);const dl=`M${x} 0 L${x} ${y-30} Q${x} ${y} ${x-30} ${y} L0 ${y}`,dr=`M${x} ${y-30} Q${x} ${y} ${x+30} ${y} L${W} ${y}`;L.setAttribute('d',dl);R.setAttribute('d',dr);
  [L,R].forEach(p=>{const l=p.getTotalLength();p.style.strokeDasharray=l;p.style.strokeDashoffset=l*(1-ease(q))});L.style.filter=R.style.filter='drop-shadow(0 0 8px rgba(255,42,42,.9))'};
 gsap.ticker.add(()=>{if(q>0&&q<=1)draw();else if(q<=0){L.style.strokeDashoffset=9999;R.style.strokeDashoffset=9999}});addEventListener('resize',draw)}

/* =============== 14 · the dome =============== */
let glOK=true;try{if(!document.createElement('canvas').getContext('webgl2'))glOK=false}catch(e){glOK=false}
if(glOK){
 const foot=$('#contact'),cv=$('#dome-gl'),r=new THREE.WebGLRenderer({canvas:cv,antialias:true});r.setPixelRatio(DPR);
 const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(36,1,.1,300);
 const U={uT:{value:0},uH:{value:0},uRise:{value:0},uBr:{value:0}};
 const RED='vec3(1.,.165,.165)',BLUE='vec3(.169,.231,1.)';
 /* sky: brand blue, a little lighter toward the horizon haze; a breathing red aura behind the dome that floods the whole footer on hover */
 const sky=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{...U,uDome:{value:new THREE.Vector2(.33,.3)},uBase:{value:new THREE.Vector2(.33,0.)},uAsp:{value:1.6}},depthWrite:false,depthTest:false,
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,.9999,1.);}',
  fragmentShader:`uniform float uH,uRise,uT,uBr,uAsp;uniform vec2 uDome,uBase;varying vec2 vUv;
void main(){float y=vUv.y;vec3 c=${BLUE};
float d=distance(vUv*vec2(uAsp,1.),uDome*vec2(uAsp,1.));
float k=mix(7.-uBr*2.5,.15,uH);float aura=exp(-d*d*k)*(mix(.5+.35*uBr,1.,uH))+uH*.45;
c=mix(c,${RED},clamp(aura,0.,1.)*uRise);
/* energy: the dome keeps releasing waves that roll out along the floor and fill the bottom quarter of the footer */
float floorM=smoothstep(.27,.1,y);vec2 q=(vUv-uBase)*vec2(uAsp,uAsp*2.4);float dd=length(q);float waves=0.;
float fill=(.3+.2*uBr)*exp(-dd*.5);float energy=(waves*1.1+fill)*floorM*uRise*(1.+uH*.6);
c=mix(c,${RED},clamp(energy,0.,1.));c+=vec3(1.,.6,.55)*clamp(waves,0.,1.)*floorM*.35*uRise;gl_FragColor=vec4(c,1.);}`}));
 sky.frustumCulled=false;sky.renderOrder=-10;sc.add(sky);
 /* dome: white hexagon panels; the lower rows burn red from inside, with red sparks climbing the shell */
 const R=4.6,DOME=new THREE.Group();sc.add(DOME);
 const Nh=MOB?650:1100,pts=[];for(let i=0;i<Nh*2;i++){const y=1-(i+.5)/(Nh*2)*2;if(y<-.02)continue;const rr=Math.sqrt(1-y*y),ph=i*2.399963;pts.push(new THREE.Vector3(Math.cos(ph)*rr,y,Math.sin(ph)*rr))}
 const hexR=Math.sqrt(2*Math.PI*R*R/pts.length)*.6;
 const hg=new THREE.CylinderGeometry(1,1,.12,6,1);hg.rotateX(Math.PI/2);
 const rnd=new Float32Array(pts.length);pts.forEach((_,i)=>rnd[i]=Math.random());hg.setAttribute('aRand',new THREE.InstancedBufferAttribute(rnd,1));
 const hm=new THREE.ShaderMaterial({uniforms:U,
  vertexShader:`attribute float aRand;uniform float uT,uH,uBr;varying vec3 vN,vW;varying float vH,vEdge,vR,vFace;
void main(){vec3 c=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz;vec3 n=normalize(c);float h=n.y;
/* opening: panels lift off along their normal, the crown most of all, and drift upward like a blooming shell */
float open=uH*(.25+smoothstep(.15,1.,h)*3.2+aRand*.7)*(.92+.08*sin(uT*1.4+aRand*30.))+(1.-uH)*uBr*(.1+.12*h+.05*aRand);
vec4 w=modelMatrix*(instanceMatrix*vec4(position,1.)+vec4(n*open+vec3(0.,uH*h*h*1.6,0.),0.));
vW=w.xyz;vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);vH=h;vR=aRand;vEdge=length(position.xy);vFace=step(.05,abs(position.z));
gl_Position=projectionMatrix*viewMatrix*w;}`,
  transparent:true,
  fragmentShader:`uniform float uT,uH,uBr,uRise;varying vec3 vN,vW;varying float vH,vEdge,vR,vFace;
float sw(vec2 p,float t){return sin(p.x*.32+t*.7)*.32+sin(p.x*.13-p.y*.41+t*.45)*.42+sin(p.y*.6+p.x*.07+t*1.1)*.16+sin((p.x+p.y)*.9-t*1.6)*.06;}
float hsh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
/* the shell dissolves into the sea: below the swell it is gone, just above it panels crumble away */
float sy=-6.6+sw(vW.xz,uT)*(1.+uH*.8)*uRise;float f=smoothstep(sy,sy+1.1,vW.y);
float nz=0.;
vec3 n=normalize(vN);vec3 v=normalize(cameraPosition-vW);vec3 L=normalize(vec3(-.4,.9,.5));
float dif=max(dot(n,L),0.),spec=pow(max(dot(reflect(-L,n),v),0.),24.);
vec3 base=vec3(.96,.965,.98)*(.74+.26*dif)+vec3(1.)*spec*.2;base-=vec3(.08,.07,.03)*(1.-vFace);
float band=max(smoothstep(.42,.05,vH)*.5,1.-smoothstep(.1,.75,smoothstep(sy,sy+4.,vW.y)));float edge=smoothstep(.7,1.,vEdge)*vFace;
float spark=step(.86-band*.5,fract(vR*7.31+floor(uT*.6+vR*5.)*.17))*smoothstep(.62,.05,vH);
float br=.75+.25*uBr;
base=mix(base,${RED}*1.15,clamp(band*band*1.3*br+spark*.85*br+edge*band*.8,0.,1.));
/* opened: every panel is lit red from the core */
base=mix(base,mix(${RED},vec3(1.,.6,.55),edge)*(1.+edge*.5),uH*(.55+.45*smoothstep(.6,0.,vH)));
gl_FragColor=vec4(base,1.);}`});
 const hex=new THREE.InstancedMesh(hg,hm,pts.length);const m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),Z=new THREE.Vector3(0,0,1),S=new THREE.Vector3();
 pts.forEach((p,i)=>{q4.setFromUnitVectors(Z,p);S.set(hexR*(.92+Math.random()*.1),hexR*(.92+Math.random()*.1),1);m4.compose(p.clone().multiplyScalar(R),q4,S);hex.setMatrixAt(i,m4)});DOME.add(hex);
 /* the core: white inside, red hot at the floor; blazes when the dome opens */
 const inner=new THREE.Mesh(new THREE.SphereGeometry(R*.96,64,32,0,Math.PI*2,0,Math.PI/2),new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,transparent:true,
  vertexShader:'varying float vY;varying vec3 vW;void main(){vY=normalize(position).y;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform float uT,uH,uBr,uRise;varying float vY;varying vec3 vW;
float sw(vec2 p,float t){return sin(p.x*.32+t*.7)*.32+sin(p.x*.13-p.y*.41+t*.45)*.42+sin(p.y*.6+p.x*.07+t*1.1)*.16+sin((p.x+p.y)*.9-t*1.6)*.06;}
float hsh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){float sy=-6.6+sw(vW.xz,uT)*(1.+uH*.8)*uRise;float f=smoothstep(sy,sy+2.2,vW.y);vec3 c=mix(${RED},vec3(.93,.94,.97),smoothstep(0.,.35,vY));
vec3 hot=mix(vec3(1.,.75,.7),${RED},smoothstep(0.,.9,vY));c=mix(c,hot*(1.1+.15*sin(uT*2.)),uH);gl_FragColor=vec4(c,1.);}`}));DOME.add(inner);hex.renderOrder=10;inner.renderOrder=9;
 /* red underglow: a soft disc at the dome's foot, breathing */
 const glowTex=(rgb)=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),gr=g.createRadialGradient(128,128,0,128,128,127);gr.addColorStop(0,`rgba(${rgb},1)`);gr.addColorStop(.4,`rgba(${rgb},.55)`);gr.addColorStop(.8,`rgba(${rgb},.1)`);gr.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=gr;g.fillRect(0,0,256,256);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
 const halo=new THREE.Mesh(new THREE.PlaneGeometry(R*3.4,R*1.0),new THREE.MeshBasicMaterial({map:glowTex('255,42,42'),transparent:true,depthWrite:false,depthTest:false}));halo.position.set(0,R*.02,R*1.1);halo.renderOrder=1;DOME.add(halo);
 /* clouds in front of the dome's base: blue puffs with white tops, lit red from below where they touch the glow */
 const cloudTex=(seed)=>{const c=document.createElement('canvas');c.width=1024;c.height=256;const g=c.getContext('2d');let s=seed;const R_=()=>{s=(s*16807)%2147483647;return s/2147483647};
  // dark body first, then lighter tops: reads as a bank of cumulus seen from above
  for(let pass=0;pass<2;pass++)for(let i=0;i<(pass?150:260);i++){const x=R_()*1024,rad=(pass?10:16)+R_()*(pass?26:40),y=(pass?150:175)-rad*.2+R_()*(pass?50:60);
   for(const ox of [-1024,0,1024]){const gr=g.createRadialGradient(x+ox,y-rad*.3,0,x+ox,y,rad);
    if(pass){gr.addColorStop(0,'rgba(255,255,255,.95)');gr.addColorStop(.6,'rgba(200,200,200,.5)');gr.addColorStop(1,'rgba(150,150,150,0)')}
    else{gr.addColorStop(0,'rgba(120,120,120,.95)');gr.addColorStop(.7,'rgba(70,70,70,.8)');gr.addColorStop(1,'rgba(40,40,40,0)')}
    g.fillStyle=gr;g.beginPath();g.arc(x+ox,y,rad,0,Math.PI*2);g.fill()}}
  const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;return t};
 const cloudMat=(tex,depth)=>new THREE.ShaderMaterial({uniforms:{...U,map:{value:tex},uDx:{value:0},uDepth:{value:depth}},transparent:true,depthWrite:false,
  vertexShader:'varying vec2 vUv;varying vec3 vW;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform sampler2D map;uniform float uDx,uDepth,uH,uBr,uRise;varying vec2 vUv;varying vec3 vW;
void main(){vec4 t=texture2D(map,vUv);if(t.a<.01)discard;float lum=t.r;
vec3 deep=${BLUE}*mix(.32,.55,uDepth),lite=mix(${BLUE},vec3(1.),.7);vec3 c=mix(deep,lite,smoothstep(.35,.95,lum));
float near=exp(-pow((vW.x-uDx)/8.,2.))*(1.-uDepth*.45);float g=near*(.5+.35*uBr)*uRise*smoothstep(.3,1.,lum)+uH*near*.55+uH*.2;
c=mix(c,${RED},clamp(g*(.4+.6*lum),0.,.92));gl_FragColor=vec4(c,t.a*.97);}`});
 const clouds=[];[[0,-3.3,-.8,0,11],[1,-3.6,.4,.5,23],[2,-3.9,1.6,1,37]].forEach(([i,y,z,d,seed])=>{const tex=cloudTex(seed);for(let k=0;k<2;k++){const m=new THREE.Mesh(new THREE.PlaneGeometry(34,3.2),cloudMat(tex,d));m.position.set(k*34-17,y,z);m.renderOrder=2+i;m.userData={v:(.12+i*.05)*(i%2?1:-1),base:y};clouds.push(m)}});
 /* the city below: a dark-blue plain covered in red and white lights */
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(600,600),new THREE.ShaderMaterial({uniforms:U,vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  transparent:true,depthWrite:false,fragmentShader:`uniform float uH;varying vec3 vW;void main(){vec3 c=${BLUE}*.3;float far=smoothstep(2.,-1.,vW.z);c=mix(c,${RED}*.5,uH*.45);gl_FragColor=vec4(c,1.-far);}`}));ground.renderOrder=0;
 ground.rotation.x=-Math.PI/2;ground.position.set(0,-4.9,0);
 const CN=MOB?3500:7000,cp=new Float32Array(CN*3),cc=new Float32Array(CN*3),cr=new Float32Array(CN);
 for(let i=0;i<CN;i++){const z=1.5+Math.pow(Math.random(),.9)*6.5,cl=Math.random()<.6;const x=cl?(Math.round((Math.random()-.5)*40)+(Math.random()-.5)*.5)*1.6:(Math.random()-.5)*70;
  cp.set([x,-4.85+Math.random()*.2*(Math.random()<.1?4:1),z],i*3);const k=Math.random();cc.set(k<.62?[1,.2,.18]:k<.9?[1,.93,.88]:[.5,.6,1],i*3);cr[i]=Math.random()}
 const cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.BufferAttribute(cp,3));cg.setAttribute('color',new THREE.BufferAttribute(cc,3));cg.setAttribute('aR',new THREE.BufferAttribute(cr,1));
 const city=new THREE.Points(cg,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:'attribute float aR;attribute vec3 color;uniform float uT,uH;varying vec3 vC;varying float vA;void main(){vC=color;vA=(.5+.5*sin(uT*1.3+aR*60.))*(1.+uH*.8);vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=(1.8+aR*2.6)*'+DPR.toFixed(1)+'*18./-mv.z;}',
  fragmentShader:'varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(vC,(1.-d)*vA);}'}));city.renderOrder=1;
 /* a ridge on the right, rim-lit red */
 const ridgeShape=new THREE.Shape();ridgeShape.moveTo(0,0);for(let i=0;i<=40;i++){const x=i/40*14;ridgeShape.lineTo(x,Math.pow(i/40,1.6)*3.2+Math.sin(i*1.7)*.08)}ridgeShape.lineTo(14,-3);ridgeShape.lineTo(0,-3);
 const ridge=new THREE.Mesh(new THREE.ShapeGeometry(ridgeShape),new THREE.ShaderMaterial({uniforms:U,vertexShader:'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float uH,uBr;varying vec2 vP;void main(){float top=pow(vP.x/14.,1.6)*3.2;float rim=smoothstep(.35,0.,top-vP.y);vec3 c=${BLUE}*.22;c=mix(c,${RED},rim*(.45+.25*uBr+uH*.3));gl_FragColor=vec4(c,1.);}`}));
 ridge.renderOrder=6;

 /* ---- the energy sea (after the reference video): a field of dots rolling in slow swells; every breath of the dome sends a ripple through it ---- */
 const SU={...U,uC:{value:new THREE.Vector2(-4.2,-9)},uPh:{value:0}};
 const GX=MOB?200:420,GZ=MOB?110:210,seaN=GX*GZ,sp=new Float32Array(seaN*3);
 for(let j=0;j<GZ;j++)for(let i=0;i<GX;i++){const k=(j*GX+i)*3;sp[k]=(i/(GX-1)-.5)*64;sp[k+1]=0;sp[k+2]=-16+j/(GZ-1)*33}
 const seaG=new THREE.BufferGeometry();seaG.setAttribute('position',new THREE.BufferAttribute(sp,3));
 const sea=new THREE.Points(seaG,new THREE.ShaderMaterial({uniforms:SU,transparent:true,depthWrite:false,depthTest:false,
  vertexShader:`uniform float uT,uH,uPh,uRise;uniform vec2 uC;varying float vB,vA;
float sw(vec2 p,float t){return sin(p.x*.32+t*.7)*.32+sin(p.x*.13-p.y*.41+t*.45)*.42+sin(p.y*.6+p.x*.07+t*1.1)*.16+sin((p.x+p.y)*.9-t*1.6)*.06;}
void main(){vec3 p=position;float t=uT;float h=sw(p.xz,t)*(1.+uH*.8);
float d=length((p.xz-uC)*vec2(1.,1.6));
/* two ripples in flight: one leaving the dome now, one already far out */
float rip=0.;for(int i=0;i<2;i++){float ph=fract(uPh+float(i)*.5);float r=4.5+ph*34.;rip+=exp(-pow((d-r)/(1.2+ph*2.5),2.))*(1.-ph)*(1.-ph);}
h+=rip*(.9+uH*.6);
p.y=-6.6+h*uRise-(1.-uRise)*2.;
vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
float edge=smoothstep(32.,24.,abs(p.x))*smoothstep(-16.,-11.,p.z)*smoothstep(18.,14.,p.z);
vB=clamp(.35+h*.55+rip*.9,0.,1.6);vA=edge*uRise;
gl_PointSize=min((2.2+vB*2.2)*22./-mv.z,5.5)*${DPR.toFixed(1)};}`,
  fragmentShader:`varying float vB,vA;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;
vec3 c=mix(vec3(.85,.1,.16),vec3(1.,.2,.2),clamp(vB*1.2,0.,1.));c=mix(c,vec3(1.,.86,.82),smoothstep(.85,1.5,vB));
gl_FragColor=vec4(c,(1.-d*d)*vA*clamp(.7+vB*.8,0.,1.));}`}));
 sea.renderOrder=30;sea.material.depthTest=true;sc.add(sea);
 /* bright horizon line where the sea meets the sky */
 const flare=new THREE.Mesh(new THREE.PlaneGeometry(70,3.2),new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float uBr,uRise,uH;varying vec2 vUv;void main(){float y=abs(vUv.y-.5)*2.,x=abs(vUv.x-.5)*2.;
float core=exp(-y*y*140.)*(1.-x*x),soft=exp(-y*y*6.)*(1.-x)*.4;vec3 c=vec3(1.,.165,.165)*soft*.8+vec3(1.,.6,.55)*core*.55;
gl_FragColor=vec4(c*(.7+.3*uBr+uH*.5)*uRise,1.);}`}));
 flare.position.set(0,-6.45,-15.5);flare.renderOrder=2;sc.add(flare);
 /* light streaks rising out of the sea, plus a few floating motes */
 const SN=MOB?110:220,stP=new Float32Array(SN*2*3),stS=new Float32Array(SN*2*2);
 for(let i=0;i<SN;i++){const x=(Math.random()-.5)*50,z=-14+Math.random()*8,sd=Math.random(),len=.3+Math.random()*1.4;for(let e=0;e<2;e++){stP.set([x,e,z],(i*2+e)*3);stS.set([sd,len],(i*2+e)*2)}}
 const stG=new THREE.BufferGeometry();stG.setAttribute('position',new THREE.BufferAttribute(stP,3));stG.setAttribute('aS',new THREE.BufferAttribute(stS,2));
 const streaks=new THREE.LineSegments(stG,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:`attribute vec2 aS;uniform float uT,uH,uRise;varying float vA,vE;
void main(){vec3 p=position;float sp=.12+aS.x*.18;float life=fract(uT*sp*(1.+uH*.8)+aS.x*17.);float y0=-6.5+life*3.6;
p.y=y0+p.y*aS.y*(.4+life);vE=position.y;vA=sin(life*3.1416)*uRise*(1.-smoothstep(1.5,3.6,y0+6.5));
gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying float vA,vE;void main(){vec3 c=mix(vec3(1.,.9,.85),vec3(1.,.2,.2),vE);gl_FragColor=vec4(c*vA*(1.-vE*.7),1.);}`}));
 streaks.renderOrder=4;sc.add(streaks);
 const MN=MOB?40:80,mP=new Float32Array(MN*3),mR=new Float32Array(MN);for(let i=0;i<MN;i++){mP.set([(Math.random()-.5)*44,0,-13+Math.random()*13],i*3);mR[i]=Math.random()}
 const mG=new THREE.BufferGeometry();mG.setAttribute('position',new THREE.BufferAttribute(mP,3));mG.setAttribute('aR',new THREE.BufferAttribute(mR,1));
 const motes=new THREE.Points(mG,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:`attribute float aR;uniform float uT,uRise;varying float vA;void main(){vec3 p=position;float life=fract(uT*(.03+aR*.05)+aR*9.);p.y=-6.3+life*3.5;p.x+=sin(uT*.4+aR*20.)*.6;
vA=sin(life*3.1416)*uRise*.8;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=(3.+aR*7.)*${DPR.toFixed(1)}*14./-mv.z;}`,
  fragmentShader:'varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(vec3(1.,.55,.5)*(1.-d*d)*vA,1.);}'}));
 motes.renderOrder=4;sc.add(motes);

 /* fog rolling over the dome's foot, hiding where it meets the wave */
 const fog=[];[[0,-5.2,-3.,1.],[1,-5.75,1.5,1.]].forEach(([i,top,z,a])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(80,9),new THREE.ShaderMaterial({uniforms:{...U,uS:{value:i*7.3},uA:{value:a},uDx:{value:-3.8}},transparent:true,depthWrite:false,depthTest:false,
  vertexShader:'varying vec2 vUv;varying vec3 vW;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform float uT,uS,uA,uBr,uH,uRise,uDx;varying vec2 vUv;varying vec3 vW;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int k=0;k<5;k++){v+=a*vn(p);p*=2.03;a*=.5;}return v;}
void main(){float t=uT*.05;vec2 p=vec2(vW.x*.18+uS+t,vW.y*.35);
/* billowing top edge: rounded cloud lumps that drift slowly */
float lump=fbm(vec2(vW.x*.12+uS-t*.6,t*.3))*1.6+fbm(vec2(vW.x*.35-t,uS))*.5;float edge=8.2-lump*1.1;float y=vUv.y*9.;
float body=smoothstep(edge,edge-1.4,y);float n=fbm(p*1.6+vec2(-t*.8,0.));
float topLit=smoothstep(edge-2.2,edge-.2,y)*body;
vec3 deep=vec3(.169,.231,1.)*mix(.34,.5,n),lit=mix(vec3(.169,.231,1.),vec3(1.),.35);
vec3 c=mix(deep,lit,topLit*smoothstep(.35,.75,n)*.8);
float glow=exp(-pow((vW.x-uDx)/9.,2.));
c=mix(c,vec3(1.,.165,.165),clamp((topLit*.9+.25)*glow*(.55+.35*uBr)+uH*.35*(.4+glow),0.,.95));
gl_FragColor=vec4(c,body*uA*uRise);}`}));m.position.set(0,top-3.2,z);m.renderOrder=20+i;sc.add(m);fog.push(m)});

 /* camera + layout */
 let ASP=1.6;
 const resize=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w)return;r.setSize(w,h,false);ASP=w/h;cam.aspect=ASP;const mob=ASP<.9;cam.fov=mob?58:34;if(mob)cam.setViewOffset(w,h,0,-h*.2,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix();
  DOME.position.set(mob?-1.2:-3.8,mob?-7.6:-8.1,-9);DOME.scale.x=DOME.scale.z=mob?1.45:2.1;DOME.userData.sy=mob?1.4:1.95;fog.forEach(f=>{f.material.uniforms.uDx.value=DOME.position.x});ridge.position.set(mob?1.2:5.2,-4.9,7);ridge.scale.setScalar(mob?.45:.62);sky.material.uniforms.uAsp.value=ASP;
  clouds.forEach(c=>c.material.uniforms.uDx.value=DOME.position.x);SU.uC.value.set(DOME.position.x,DOME.position.z)};
 new ResizeObserver(resize).observe(cv);resize();
 cam.position.set(1,-5,21);cam.lookAt(0,-.92,0);
 /* project the dome's foot to screen for the sky aura */
 const footV=new THREE.Vector3();
 let rise=0;ScrollTrigger.create({trigger:'#contact',start:'top 95%',end:'top 25%',onUpdate:s=>rise=s.progress,onLeave:()=>rise=1,onLeaveBack:()=>rise=0});
 /* hover: raycast the dome */
 const ray=new THREE.Raycaster(),v2=new THREE.Vector2(),sph=new THREE.Sphere(),hint=$('#ft-hint');let mx=9,my=9,hv=0;
 const mv=e=>{const b=cv.getBoundingClientRect();mx=(e.clientX-b.left)/b.width*2-1;my=-((e.clientY-b.top)/b.height*2-1)};
 foot.addEventListener('pointermove',mv);foot.addEventListener('pointerleave',()=>{mx=my=9});
 foot.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'){mv(e)}});
 let vis=false;new IntersectionObserver(([e])=>vis=e.isIntersecting,{rootMargin:'200px'}).observe(foot);
 r.compile(sc,cam);
 gsap.ticker.add(()=>{if(!vis||document.hidden)return;const t=RM?2:performance.now()/1000;U.uT.value=t;const br=RM?.5:.5+.5*Math.sin(t*1.25);U.uBr.value=br;
  const e=RM?1:ease(rise);U.uRise.value=e;
  sph.set(DOME.position.clone().add(new THREE.Vector3(0,R*.45,0)),R*.95);v2.set(mx,my);ray.setFromCamera(v2,cam);const over=Math.abs(mx)<1.2&&ray.ray.intersectsSphere(sph)&&e>.8;
  hv+=((over?1:0)-hv)*(over?.05:.035);U.uH.value=RM?(over?1:0):hv;foot.classList.toggle('dark',hv>.45);hint.style.opacity=1-hv;
  hex.rotation.y=t*.025;SU.uPh.value=((t*1.25-Math.PI/2)/(Math.PI*2)%1+1)%1;DOME.scale.y=lerp(.02,1,e)*DOME.userData.sy*(1+.012*br);
  halo.material.opacity=e*(.55+.35*br+hv*.4);halo.scale.set(1+br*.18+hv*.6,1+br*.12+hv*.5,1);
  clouds.forEach(c=>{c.position.x+=c.userData.v*.012;if(c.position.x>34)c.position.x-=68;if(c.position.x<-34)c.position.x+=68});
  footV.copy(DOME.position).add(new THREE.Vector3(0,R*.35,0)).project(cam);sky.material.uniforms.uDome.value.set(footV.x*.5+.5,footV.y*.5+.5);footV.copy(DOME.position).add(new THREE.Vector3(0,R*.55,0)).project(cam);sky.material.uniforms.uBase.value.set(footV.x*.5+.5,footV.y*.5+.5);
  cam.position.x=1+(mx<5?mx*.35:0);cam.lookAt(0,-.92,0);r.render(sc,cam)});
}
setTimeout(()=>ScrollTrigger.refresh(),1000);
