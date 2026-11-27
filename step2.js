/* TRIVIONIX — Step 2: smooth scroll, ink flood → manifesto, words fly → stack, stack sorting game */
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const T=window.TX,RM=T.reduced,html=document.documentElement;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
gsap.registerPlugin(ScrollTrigger,Flip);

/* ---------- smooth scroll (starts when the intro unlocks the page) ---------- */
let lenis=null;
if(!RM&&typeof Lenis!=='undefined'){
 lenis=new Lenis({lerp:.09,smoothWheel:true});lenis.stop();
 lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0);
 const go=()=>{if(!html.classList.contains('locked')){lenis.start();ScrollTrigger.refresh();mo.disconnect()}};
 const mo=new MutationObserver(go);mo.observe(html,{attributes:true,attributeFilter:['class']});go();
}
T.lenis=lenis;

/* ---------- data: seven layers, named by the manifesto's seven words ---------- */
const LAYERS=[
 {k:'framework',title:'Framework',sub:'Framework & routing',chips:['Next.js','Astro','Nuxt','TypeScript'],why:'Static or hybrid delivery so pages arrive instantly, with clean bundles and client-side state between routes.'},
 {k:'momentum',title:'Momentum',sub:'Smooth inertia scroll',chips:['Lenis','ScrollSmoother'],why:'Weighted, damped scrolling instead of stepped wheel ticks, synced frame-for-frame with WebGL. On right now.'},
 {k:'motion',title:'Motion',sub:'Motion & timeline engine',chips:['GSAP','ScrollTrigger','Flip','SplitText'],why:'Scroll-scrubbed timelines, layout morphing and physics-grade easing. The words you just watched fly were Flip-style tweens.'},
 {k:'depth',title:'Depth',sub:'3D & WebGL / WebGPU',chips:['Three.js','R3F + Drei','OGL'],why:'Real-time scenes and spatial canvases in the browser, like the ink engine running the hero.'},
 {k:'shaders',title:'Shaders',sub:'Custom GLSL',chips:['GLSL','Postprocessing','FBO ping-pong'],why:'Liquid distortion, light and colour that CSS cannot reach. The hero smear is a displacement field in a fragment shader.'},
 {k:'transitions',title:'Transitions',sub:'Page & section transitions',chips:['Barba.js','View Transitions','Curtains'],why:'No white flashes: elements morph or dissolve between routes, and every section here hands off to the next.'},
 {k:'style',title:'Style',sub:'Styling & layout',chips:['Tailwind','CSS variables','clamp()','Bricolage'],why:'Sub-pixel precision and fluid type from a 13-inch laptop to a 5K screen, in one red, one blue, one white.'}];
const KEY=Object.fromEntries(LAYERS.map((l,i)=>[l.k,i]));
/* manifesto copy: {word} marks a highlighted word that later becomes a stack title */
const COPY="Every site we make starts as wet ink. We pick the {framework} so pages arrive instantly, add {momentum} so scrolling has weight, choreograph {motion} that answers you, give the screen real {depth}, write {shaders} for light CSS can't reach, stitch every page with {transitions}, and finish it in a {style} you can feel. Then we let it dry. Never completely.";

/* ---------- build manifesto ---------- */
const mf=$('#mf-text');
mf.innerHTML=COPY.split(' ').map(tok=>{const m=tok.match(/^\{(\w+)\}(.*)$/);
 if(m){const i=KEY[m[1]];return `<span class="w hl" data-k="${m[1]}"><span class="wi">${esc(m[1])}<sup>0${i+1}</sup></span></span>${esc(m[2])}`}
 return `<span class="w"><span class="wi">${esc(tok)}</span></span>`}).join(' ');
const words=$$('.w',mf);

/* ---------- build stack: flat legend (words land here) + 3D plates ---------- */
$('#legend').innerHTML=LAYERS.map((l,i)=>`<li><button data-k="${l.k}" data-i="${i}" data-tick><span class="ix">0${i+1}</span><span class="tt">${esc(l.title)}</span><span class="sub">${esc(l.sub)}</span></button></li>`).join('');
$('#iso').innerHTML=LAYERS.map((l,i)=>`<div class="plate" data-k="${l.k}" style="--i:${i}"><div class="face"><div class="ph"><span class="pt">${esc(l.title)}</span><span class="pn">0${i+1}</span></div><div class="tech">${l.chips.map(c=>`<span class="chip2" data-k="${l.k}">${esc(c)}</span>`).join('')}</div></div></div>`).join('');

const plates=$$('.plate'),legBtns=$$('#legend button'),iso=$('#iso'),why=$('#st-why');
let act=-1,manual=-1;
function setAct(i){if(i===act)return;act=i;plates.forEach((p,k)=>{p.classList.toggle('on',k===i);p.classList.toggle('dim',i>=0&&k!==i)});legBtns.forEach((b,k)=>b.classList.toggle('on',k===i));
 why.textContent=i>=0?LAYERS[i].why:'Seven layers pressed into one block. Keep scrolling and they come apart.'}
legBtns.forEach((b,i)=>b.addEventListener('click',()=>{manual=i;setAct(i)}));
setAct(-1);
/* stage: blue→red rise while entering, then explode + walk the layers while pinned */
const stRed=$('#st-red'),stStage=$('.st-stage'),stGrid=$('#st-grid'),stGame=$('#game');
let stIn=0,stP=0,lastAuto=-2;
ScrollTrigger.create({trigger:'#stack',start:'top bottom',end:'top top',onUpdate:s=>stIn=s.progress,onLeave:()=>stIn=1,onLeaveBack:()=>stIn=0});
ScrollTrigger.create({trigger:'#stack',start:'top top',end:'bottom bottom',onUpdate:s=>stP=s.progress});
gsap.ticker.add(()=>{const W=stStage.clientWidth,H=stStage.clientHeight,t=performance.now()/1000;
 const f=RM?1:clamp((stIn-.25)/.7,0,1),fe=1-Math.pow(1-f,2),base=H*(1.04-fe*1.14),amp=Math.sin(f*Math.PI)*H*.06+(f<1?5:0);
 let d=`M0 ${H} L0 ${base}`;for(let x=0;x<=W+20;x+=20){const y=base+Math.sin(x*.01+t*1.5)*amp*.6+Math.sin(x*.023-t*2.1)*amp*.3;d+=` L${x} ${y.toFixed(1)}`}stRed.setAttribute('d',d+` L${W} ${H} Z`);
 const show=RM?1:clamp((stIn-.7)/.3,0,1);stGrid.style.opacity=show;stGame.style.opacity=show;
 const ex=RM?1:ease(clamp(stP/.16,0,1));iso.style.setProperty('--gap',lerp(14,clamp(H*.075,40,72),ex)+'px');
 const auto=stP<.16?-1:Math.min(6,Math.floor((stP-.16)/.84*7));if(auto!==lastAuto){lastAuto=auto;manual=-1;setAct(auto)}});
/* ---------- ink flood (scroll-driven liquid edge) ---------- */
const fp=$('#flood-p'),drops=$('#drops'),stage=$('.mf-stage');
drops.innerHTML=Array.from({length:9},()=>'<circle r="0"/>').join('');const dc=$$('circle',drops);
let mfP=0;
ScrollTrigger.create({trigger:'#manifesto',start:'top bottom',end:'bottom bottom',onUpdate:s=>mfP=s.progress});
// progress inside the pinned part only (section top at viewport top → end)
let pinP=0;ScrollTrigger.create({trigger:'#manifesto',start:'top top',end:'bottom bottom',onUpdate:s=>pinP=s.progress});
gsap.ticker.add(()=>{
 const W=stage.clientWidth,H=stage.clientHeight,t=performance.now()/1000;
 // flood begins while the hero is still leaving (mfP) and is complete early in the pin
 const f=RM?1:clamp((mfP-.08)/.34,0,1),fe=1-Math.pow(1-f,2.2);
 const base=H*(1.02-fe*1.12),amp=(RM?0:1)*Math.sin(Math.min(f,1)*Math.PI)*H*.07+6;
 let d=`M0 ${H} L0 ${base}`;for(let x=0;x<=W+20;x+=20){const y=base+Math.sin(x*.009+t*1.6)*amp*.6+Math.sin(x*.021-t*2.3)*amp*.3+Math.sin(x*.004+t*.7)*amp*.5;d+=` L${x} ${y.toFixed(1)}`}
 d+=` L${W} ${H} Z`;fp.setAttribute('d',d);
 dc.forEach((c,i)=>{const x=W*(.06+i*.11),ph=(t*.9+i*.37)%1,on=f>0&&f<1&&!RM;c.setAttribute('cx',x+Math.sin(i*7)*20);c.setAttribute('cy',base-Math.sin(ph*Math.PI)*(30+i%3*24)-4);c.setAttribute('r',on?(4+i%4*2.5)*(1-ph*.6):0)});
});

/* ---------- words dry in (scrubbed), hover re-wets ---------- */
gsap.set(words,{opacity:0,filter:'blur(12px)',yPercent:40,scaleY:1.5,color:'#9AA4FF',transformOrigin:'50% 100%'});
const dryTl=gsap.timeline({paused:true});
words.forEach((w,i)=>dryTl.to(w,{opacity:1,filter:'blur(0px)',yPercent:0,scaleY:1,color:'#F5F6FA',duration:.6,ease:'power2.out'},i*.06));
gsap.ticker.add(()=>{const p=RM?1:clamp((pinP-.06)/.6,0,1);dryTl.progress(p);$('#dry-bar').style.transform=`scaleX(${p})`;$('#dry-n').textContent=Math.round(p*100)+'%'});
words.forEach(w=>{const wi=$('.wi',w);w.addEventListener('pointerenter',()=>{if(RM||pinP<.6)return;
 gsap.fromTo(wi,{filter:'blur(5px)',yPercent:-12,skewX:gsap.utils.random(-14,14),color:'#FF2A2A'},{filter:'blur(0px)',yPercent:0,skewX:0,color:'inherit',duration:1.1,ease:'elastic.out(1,.35)',overwrite:true})})});

/* ---------- bridge: the seven highlighted words fly down into the stack titles ---------- */
const fly=$('#fly'),hls=$$('.hl',mf),titles=LAYERS.map(l=>$(`#legend [data-k="${l.k}"] .tt`));
const clones=hls.map(h=>{const c=document.createElement('span');c.textContent=h.dataset.k;fly.appendChild(c);return c});
let bq=0;ScrollTrigger.create({trigger:'#stack',start:'top 70%',end:'top top',onUpdate:s=>bq=s.progress,onLeave:()=>bq=1,onLeaveBack:()=>bq=0});
const C0=[245,246,250],C1=[245,246,250];
gsap.ticker.add(()=>{
 const n=hls.length;mf.style.opacity=RM?1:1-clamp(bq*2.2,0,1);
 hls.forEach((h,i)=>{const q=clamp((bq-i*.045)/(1-.045*(n-1)),0,1),e=ease(q),wi=$('.wi',h),tt=titles[i],c=clones[i];
  if(q<=0){h.style.visibility='';tt.style.visibility='hidden';c.style.visibility='hidden';return}
  if(q>=1){h.style.visibility='hidden';tt.style.visibility='';c.style.visibility='hidden';return}
  h.style.visibility='hidden';tt.style.visibility='hidden';c.style.visibility='visible';
  const a=wi.getBoundingClientRect(),b=tt.getBoundingClientRect(),fa=parseFloat(getComputedStyle(mf).fontSize),fb=parseFloat(getComputedStyle(tt).fontSize);
  const fs=lerp(fa,fb,e),x=lerp(a.left,b.left,e),y=lerp(a.top+(a.height-fa)/2,b.top+(b.height-fb)/2,e)-Math.sin(e*Math.PI)*90,rot=Math.sin(e*Math.PI)*(i%2?-8:8);
  const col=C0.map((v,k)=>Math.round(lerp(v,C1[k],clamp(e*1.4-.2,0,1))));
  c.style.fontSize=fs+'px';c.style.color=`rgb(${col})`;c.style.transform=`translate(${x}px,${y}px) rotate(${rot}deg)`;
  c.textContent=e>.55?LAYERS[i].title:h.dataset.k;});
});

addEventListener('load',()=>ScrollTrigger.refresh());
}
