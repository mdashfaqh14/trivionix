/* TRIVIONIX — 03 · Ink Duel vs Claude
   45 seconds on a seven-layer board. You drag to paint red; the Claude cursor paints blue and hunts pickups.
   💧 big brush · 💥 splash bomb · ❄ freeze the other side · ⇄ steal a layer. Own ≥85% of a layer to lock it. */
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t;
const stage=$('.st-stage'),cv=$('#rush-cv'),g=cv.getContext('2d');
const MOB=innerWidth<720,DPR=Math.min(devicePixelRatio,MOB?1.5:2);
const NAMES=['Framework','Momentum','Motion','Depth','Shaders','Transitions','Style'];
const ROWS=7,TIME=45;let COLS=20,st=null,running=false,raf=0,last=0;
const RED='#FF2A2A',BLUE='#2B3BFF',PAPER='#F5F6FA',NEU='#E4E7FA';
const el={time:$('#d-time'),streak:$('#d-streak'),own:$('#d-own'),you:$('#d-you'),cl:$('#d-cl'),r:$('#d-r'),b:$('#d-b'),buffI:$('#d-buff-i'),buffT:$('#d-buff-t'),buff:$('#d-buff'),flash:$('#d-flash'),count:$('#r-count'),card:$('#r-card'),best:$('#r-best'),lv:$('#r-lv'),mute:$('#r-mute'),bar:$('.duel-bar'),hud:$('.rush-hud')};
const store={get(k,d){try{return JSON.parse(localStorage.getItem('tx-duel-'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('tx-duel-'+k,JSON.stringify(v))}catch(e){}}};
let best=store.get('best',0),level=store.get('lv',1);el.best.textContent=best+'%';el.lv.textContent='Lv '+level;
const legend=()=>$$('#legend button');

/* sound */
let AC=null,muted=false;
const tone=(f,d=.08,type='triangle',v=.07)=>{if(muted)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),gn=AC.createGain();o.type=type;o.frequency.value=f;gn.gain.setValueAtTime(v,AC.currentTime);gn.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.connect(gn).connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}};
const buzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
el.mute.addEventListener('click',e=>{e.stopPropagation();muted=!muted;el.mute.textContent=muted?'♪ off':'♪ on'});

/* layout */
let W=0,H=0,B={x:0,y:0,w:0,h:0,cw:0,ch:0,lab:0};
function resize(){W=stage.clientWidth;H=stage.clientHeight;cv.width=W*DPR;cv.height=H*DPR;
 const lab=MOB?0:110,x0=MOB?16:W*.4,x1=MOB?W-16:W-Math.max(W*.04,16),y0=MOB?176:140,yMax=H-(MOB?150:96);
 const ch=Math.min((yMax-y0)/ROWS,MOB?52:56),w=x1-x0-lab;if(!st)COLS=clamp(Math.round(w/(ch*.82)),10,26);
 const h=ch*ROWS,yy=y0+Math.max(0,((yMax-y0)-h)/2);
 B={x:x0+lab,y:yy,w,h,lab,lx:x0};B.cw=B.w/COLS;B.ch=ch;
 el.bar.style.left=(B.x+B.w/2)+'px';el.bar.style.top=(B.y-52)+'px';el.bar.style.width=Math.min(B.w,560)+'px'}
new ResizeObserver(resize).observe(stage);resize();
const cellAt=(px,py)=>{const c=Math.floor((px-B.x)/B.cw),r=Math.floor((py-B.y)/B.ch);return(c<0||r<0||c>=COLS||r>=ROWS)?null:[r,c]};
const cpos=(r,c)=>[B.x+(c+.5)*B.cw,B.y+(r+.5)*B.ch];

/* state */
const PICK={ink:['💧','Big brush','Your brush is three times wider for 5 s'],bomb:['💥','Splash','Blasts your colour over a wide circle'],freeze:['❄','Freeze','Stops the other painter for 3 s'],steal:['⇄','Steal','Flips most of that layer to your colour']};
function fresh(){return{grid:Array.from({length:ROWS},()=>new Int8Array(COLS)),age:Array.from({length:ROWS},()=>new Float32Array(COLS).fill(9)),
 t:TIME,live:false,over:false,me:{x:0,y:0,down:false,big:0,frozen:0,streak:0,lastCell:''},ai:{x:0,y:0,tx:0,ty:0,big:0,frozen:0,think:0,say:'',sayT:0,speed:(MOB?3.8:5.2)+level*.9},
 picks:[],nextPick:2.5,parts:[],rings:[],pops:[],shake:0,locked:new Int8Array(ROWS),owned:[0,0],frenzy:false}}

/* painting */
function paint(who,px,py,rad){const v=who==='me'?1:-1;let n=0;const r0=Math.floor((py-B.y)/B.ch),c0=Math.floor((px-B.x)/B.cw),R=Math.ceil(rad);
 for(let r=r0-R;r<=r0+R;r++)for(let c=c0-R;c<=c0+R;c++){if(r<0||c<0||r>=ROWS||c>=COLS)continue;if(st.locked[r]&&st.locked[r]!==v)continue;
  const[x,y]=cpos(r,c);if(Math.hypot((x-px)/B.cw,(y-py)/B.ch)>rad+.35)continue;if(st.grid[r][c]!==v){st.grid[r][c]=v;st.age[r][c]=0;n++;
   if(Math.random()<.35)st.parts.push({x,y,vx:(Math.random()-.5)*160,vy:(Math.random()-.5)*160,t:0,c:v>0?RED:BLUE,s:3+Math.random()*4})}}
 // pickups under the brush
 const hit=[];st.picks=st.picks.filter(p=>{const[x,y]=cpos(p.r,p.c);if(Math.hypot((x-px)/B.cw,(y-py)/B.ch)<rad+.6){hit.push(p);return false}return true});hit.forEach(p=>grab(who,p));
 return n}
function grab(who,p){const v=who==='me'?1:-1,[x,y]=cpos(p.r,p.c);st.rings.push({x,y,t:0,c:v>0?RED:BLUE});
 const name=PICK[p.k][1];
 if(p.k==='ink'){st[who].big=5}
 if(p.k==='bomb'){for(let k=0;k<3;k++)paint(who,x,y,3.2);st.shake=12;tone(90,.35,'sawtooth',.09);buzz(30)}
 if(p.k==='freeze'){(who==='me'?st.ai:st.me).frozen=3}
 if(p.k==='steal'){const r=p.r;if(!st.locked[r])for(let c=0;c<COLS;c++)if(st.grid[r][c]!==v&&Math.random()<.8){st.grid[r][c]=v;st.age[r][c]=0}}
 if(who==='me'){tone(880,.18,'sine',.1);flash(`${PICK[p.k][0]} ${name}!`);buzz(15)}
 else{tone(220,.2,'square',.05);flash(`Claude grabbed ${PICK[p.k][0]} ${name}`);say(['Mine!','Thanks 😄','Too slow','Yoink'][Math.random()*4|0])}
 pop(PICK[p.k][0],x,y,true)}
function flash(t){el.flash.textContent=t;el.flash.classList.add('on');clearTimeout(flash.tm);flash.tm=setTimeout(()=>el.flash.classList.remove('on'),1400)}
function pop(text,x,y,big=false,col='#fff'){st.pops.push({text,x,y,t:0,big,col})}
function say(t){st.ai.say=t;st.ai.sayT=1.8}

/* counting + locking layers */
function tally(){let me=0,cl=0;const own=[0,0];for(let r=0;r<ROWS;r++){let a=0,b=0;for(let c=0;c<COLS;c++){const v=st.grid[r][c];if(v>0)a++;else if(v<0)b++}me+=a;cl+=b;
  if(!st.locked[r]&&st.t<TIME-6){if(a/COLS>=.85)lock(r,1);else if(b/COLS>=.85)lock(r,-1)}if(st.locked[r]>0)own[0]++;else if(st.locked[r]<0)own[1]++}
 st.owned=own;const tot=ROWS*COLS;return[me/tot*100,cl/tot*100]}
function lock(r,v){st.locked[r]=v;for(let c=0;c<COLS;c++)st.grid[r][c]=v;const[x,y]=cpos(r,COLS/2);
 st.rings.push({x,y,t:0,c:v>0?RED:BLUE,row:r});pop(v>0?`${NAMES[r]} locked!`:`Claude locked ${NAMES[r]}`,x,y,true,v>0?'#fff':BLUE);
 tone(v>0?660:200,.3,v>0?'triangle':'square',.1);st.shake=8;legend()[r]&&legend()[r].classList.add(v>0?'built':'target');if(v<0)say('Locked it 🔒')}

/* Claude's brain: look for the juiciest spot nearby, go for pickups, contest your strokes */
function aiThink(){const a=st.ai;let bestS=-1e9,bx=a.x,by=a.y;
 for(let k=0;k<26;k++){const r=Math.random()*ROWS|0,c=Math.random()*COLS|0;if(st.locked[r])continue;let s=0;
  for(let dr=-1;dr<=1;dr++)for(let dc=-2;dc<=2;dc++){const rr=r+dr,cc=c+dc;if(rr<0||cc<0||rr>=ROWS||cc>=COLS||st.locked[rr])continue;const v=st.grid[rr][cc];s+=v>0?1.6:v===0?1:0}
  const[x,y]=cpos(r,c),d=Math.hypot(x-a.x,y-a.y)/B.cw;s-=d*.12;
  if(st.picks.some(p=>p.r===r&&Math.abs(p.c-c)<=1))s+=7+level;
  if(st.me.down&&Math.hypot(x-st.me.x,y-st.me.y)<B.cw*4)s+=2.5; // chase the player
  if(s>bestS){bestS=s;bx=x;by=y}}
 // guard a layer that is close to locking for Claude, or block yours
 for(let r=0;r<ROWS;r++){if(st.locked[r])continue;let a1=0,b1=0;for(let c=0;c<COLS;c++){if(st.grid[r][c]>0)a1++;else if(st.grid[r][c]<0)b1++}
  if(a1/COLS>.55&&Math.random()<.5){const c=st.grid[r].findIndex(v=>v>0);if(c>=0){[bx,by]=cpos(r,c);if(Math.random()<.3)say('Not that layer!')}}}
 a.tx=bx;a.ty=by}

/* loop */
function frame(now){if(!running)return;const dt=Math.min(.05,(now-last)/1000);last=now;raf=requestAnimationFrame(frame);update(dt,now/1000);draw(now/1000)}
let tallyT=0,lastPct=[0,0];
function update(dt,t){if(!st)return;
 for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)st.age[r][c]+=dt;
 st.parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.92;p.vy*=.92;p.t+=dt});st.parts=st.parts.filter(p=>p.t<.6);
 st.rings.forEach(r=>r.t+=dt);st.rings=st.rings.filter(r=>r.t<.8);st.pops.forEach(p=>p.t+=dt);st.pops=st.pops.filter(p=>p.t<1.2);
 st.shake*=Math.pow(.02,dt);
 if(!st.live)return;
 st.t-=dt;const frenzy=st.t<10;if(frenzy&&!st.frenzy){st.frenzy=true;flash('⚡ Frenzy! Brushes double for the last 10 s');tone(523,.2);say('Bring it.')}
 if(Math.ceil(st.t)!==Math.ceil(st.t+dt)&&st.t<=5&&st.t>0)tone(1000,.06,'square',.05);
 el.time.textContent=Math.max(0,Math.ceil(st.t));
 if(st.t<=0){st.live=false;return end()}
 // me
 const me=st.me;me.big=Math.max(0,me.big-dt);me.frozen=Math.max(0,me.frozen-dt);
 if(me.down&&!me.frozen){const n=paint('me',me.x,me.y,(me.big>0?2.8:1.3)*(frenzy?1.6:1));if(n){me.streak+=n;if(me.streak%12<n)tone(300+Math.min(me.streak,120)*6,.05,'triangle',.05)}}
 // claude
 const a=st.ai;a.big=Math.max(0,a.big-dt);a.frozen=Math.max(0,a.frozen-dt);a.sayT=Math.max(0,a.sayT-dt);a.think-=dt;
 if(a.think<=0){aiThink();a.think=.35+Math.random()*.4}
 if(!a.frozen){const dx=a.tx-a.x,dy=a.ty-a.y,d=Math.hypot(dx,dy),sp=a.speed*B.cw*(frenzy?1.25:1);if(d>1){a.x+=dx/d*Math.min(d,sp*dt)+Math.sin(t*7)*.6;a.y+=dy/d*Math.min(d,sp*dt)+Math.cos(t*5)*.6}
  paint('ai',a.x,a.y,(a.big>0?2.2:.85)*(frenzy?1.3:1))}
 // pickups
 st.nextPick-=dt;if(st.nextPick<=0&&st.picks.length<3){const ks=Object.keys(PICK);let r,c,k=0;do{r=Math.random()*ROWS|0;c=Math.random()*COLS|0}while(st.locked[r]&&k++<20);st.picks.push({k:ks[Math.random()*ks.length|0],r,c,t:0});st.nextPick=2.2+Math.random()*2.2}
 st.picks.forEach(p=>p.t+=dt);st.picks=st.picks.filter(p=>p.t<7);
 // score
 tallyT-=dt;if(tallyT<=0){tallyT=.15;const[pm,pc]=tally();lastPct=[pm,pc];el.you.textContent=`YOU ${Math.round(pm)}%`;el.cl.textContent=`${Math.round(pc)}% CLAUDE`;el.r.style.width=pm+'%';el.b.style.width=pc+'%';
  el.own.textContent=`${st.owned[0]} – ${st.owned[1]}`;el.streak.textContent='×'+Math.floor(me.streak/10);
  if(pc-pm>15&&a.sayT<=0&&Math.random()<.04)say(['Ink is cheap 😏','You okay?','Blue suits it'][Math.random()*3|0]);
  if(pm-pc>15&&a.sayT<=0&&Math.random()<.04)say(['Okay, okay…','Hold on!','😤'][Math.random()*3|0])}
 const bf=me.frozen>0?['❄','Frozen!']:me.big>0?['💧','Big brush '+me.big.toFixed(1)+'s']:st.frenzy?['⚡','Frenzy']:['·','No pickup'];el.buffI.textContent=bf[0];el.buffT.textContent=bf[1];el.buff.classList.toggle('ready',bf[0]!=='·')}
function rr(x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r)}
function draw(t){g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,W,H);if(!st)return;const sh=st.shake;g.setTransform(DPR,0,0,DPR,(Math.random()-.5)*sh*DPR,(Math.random()-.5)*sh*DPR);
 // board card
 g.fillStyle=PAPER;rr(B.x-10,B.y-10,B.w+20,B.h+20,18);g.fill();
 const pad=Math.max(1.5,B.cw*.08);
 for(let r=0;r<ROWS;r++){const lk=st.locked[r];
  for(let c=0;c<COLS;c++){const v=st.grid[r][c],ag=st.age[r][c],k=ag<.25?1+.25*Math.sin(ag/.25*Math.PI):1;const x=B.x+c*B.cw,y=B.y+r*B.ch,w=(B.cw-pad*2)*k,h=(B.ch-pad*2)*k;
   g.fillStyle=v>0?RED:v<0?BLUE:NEU;rr(x+B.cw/2-w/2,y+B.ch/2-h/2,w,h,Math.min(w,h)*.22);g.fill();
   if(v!==0&&ag<.12){g.fillStyle='rgba(255,255,255,.55)';g.fill()}}
  if(lk){g.strokeStyle=lk>0?RED:BLUE;g.lineWidth=3;rr(B.x-3,B.y+r*B.ch+1,B.w+6,B.ch-2,10);g.stroke();
   g.fillStyle='#fff';g.font=`700 ${Math.min(13,B.ch*.32)}px "JetBrains Mono", monospace`;g.textAlign='center';g.textBaseline='middle';g.fillText('🔒 LOCKED',B.x+B.w/2,B.y+(r+.5)*B.ch)}
  // layer labels
  if(B.lab){g.fillStyle=lk>0?'#fff':lk<0?BLUE:'rgba(245,246,250,.85)';g.font=`700 ${Math.min(16,B.ch*.36)}px "Bricolage Grotesque", sans-serif`;g.textAlign='right';g.textBaseline='middle';g.fillText(NAMES[r],B.x-18,B.y+(r+.5)*B.ch)}}
 // pickups
 for(const p of st.picks){const[x,y]=cpos(p.r,p.c),s=Math.min(B.cw,B.ch)*.9,bob=Math.sin(t*5+p.c)*2,a=p.t>6?(7-p.t):Math.min(1,p.t*4);g.globalAlpha=a;
  g.fillStyle='#fff';g.beginPath();g.arc(x,y+bob,s*.62,0,Math.PI*2);g.fill();g.strokeStyle='#07080C';g.lineWidth=2;g.stroke();
  g.font=`${s*.7}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#07080C';g.fillText(PICK[p.k][0],x,y+bob+1);g.globalAlpha=1}
 // particles, rings
 for(const p of st.parts){g.globalAlpha=1-p.t/.6;g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,p.s*(1-p.t/.6),0,Math.PI*2);g.fill()}g.globalAlpha=1;
 for(const r of st.rings){const k=r.t/.8;g.strokeStyle=r.c;g.globalAlpha=1-k;g.lineWidth=4;if(r.row!==undefined){rr(B.x-6-k*14,B.y+r.row*B.ch-k*10,B.w+12+k*28,B.ch+k*20,12);g.stroke()}else{g.beginPath();g.arc(r.x,r.y,10+k*70,0,Math.PI*2);g.stroke()}g.globalAlpha=1}
 // Claude cursor
 const a=st.ai;g.save();g.translate(a.x,a.y);if(a.frozen){g.fillStyle='rgba(180,220,255,.6)';g.beginPath();g.arc(0,0,22,0,Math.PI*2);g.fill()}
 g.fillStyle=BLUE;g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(0,0);g.lineTo(0,20);g.lineTo(5,15);g.lineTo(9,24);g.lineTo(12,22);g.lineTo(8,14);g.lineTo(15,14);g.closePath();g.fill();g.stroke();
 g.font='700 12px "Bricolage Grotesque", sans-serif';const lab=a.frozen?'Claude ❄':'Claude',lw=g.measureText(lab).width+16;g.fillStyle=BLUE;rr(14,22,lw,22,11);g.fill();g.fillStyle='#fff';g.textAlign='left';g.textBaseline='middle';g.fillText(lab,22,33);
 if(a.sayT>0){g.globalAlpha=Math.min(1,a.sayT*2);g.font='600 13px "Bricolage Grotesque", sans-serif';const sw=g.measureText(a.say).width+20;g.fillStyle='#fff';rr(14,-34,sw,26,13);g.fill();g.fillStyle='#07080C';g.fillText(a.say,24,-21);g.globalAlpha=1}
 g.restore();
 // my brush ring
 const me=st.me;if(me.x){const rad=(me.big>0?2.8:1.3)*(st.frenzy?1.6:1)*B.cw;g.strokeStyle=me.frozen?'#9ad':'#07080C';g.lineWidth=2;g.setLineDash(me.down?[]:[4,4]);g.beginPath();g.arc(me.x,me.y,rad,0,Math.PI*2);g.stroke();g.setLineDash([]);
  if(me.frozen){g.font='22px sans-serif';g.textAlign='center';g.fillText('❄',me.x,me.y-rad-8)}}
 // pops
 for(const p of st.pops){const k=p.t/1.2;g.globalAlpha=1-k*k;g.fillStyle=p.col;g.font=`800 ${p.big?26:18}px "Bricolage Grotesque", sans-serif`;g.textAlign='center';g.textBaseline='middle';g.strokeStyle='rgba(7,8,12,.25)';g.lineWidth=4;g.strokeText(p.text,p.x,p.y-p.t*50);g.fillText(p.text,p.x,p.y-p.t*50)}g.globalAlpha=1}

/* input */
const pt=e=>{const b=cv.getBoundingClientRect();st.me.x=e.clientX-b.left;st.me.y=e.clientY-b.top};
cv.addEventListener('pointerdown',e=>{if(!st)return;cv.setPointerCapture(e.pointerId);pt(e);st.me.down=true});
cv.addEventListener('pointermove',e=>{if(!st)return;pt(e)});
const up=()=>{if(st){st.me.down=false;st.me.streak=0}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);

/* flow */
const T=()=>window.TX||{};
function start(){st=null;resize();st=fresh();const[cx,cy]=cpos(3,COLS-2);st.ai.x=st.ai.tx=cx;st.ai.y=st.ai.ty=cy;tally();
 legend().forEach(b=>b.classList.remove('built','target'));stage.classList.add('rushing');T().lenis&&T().lenis.stop();el.card.classList.remove('on');resize();
 el.time.textContent=TIME;el.you.textContent='YOU 0%';el.cl.textContent='0% CLAUDE';el.r.style.width=el.b.style.width='0%';
 if(!running){running=true;last=performance.now();raf=requestAnimationFrame(frame)}
 say(level>1?`Level ${level}. Ready?`:'Hi! Let’s paint.');
 let c=3;el.count.textContent=c;tone(392,.15);const iv=setInterval(()=>{c--;if(c>0){el.count.textContent=c;tone(392,.15)}else{clearInterval(iv);el.count.textContent='Paint!';tone(784,.25);setTimeout(()=>el.count.textContent='',500);st.live=true}},650)}
function exit(){running=false;cancelAnimationFrame(raf);stage.classList.remove('rushing');el.card.classList.remove('on');el.flash.classList.remove('on');el.count.textContent='';T().lenis&&T().lenis.start();legend().forEach(b=>b.classList.remove('built','target'));st=null}
function end(){const[pm,pc]=tally(),win=pm>pc+.5,draw=Math.abs(pm-pc)<=.5,me=Math.round(pm),nb=me>best;if(nb){best=me;store.set('best',best);el.best.textContent=best+'%'}
 if(win){level=Math.min(9,level+1);store.set('lv',level);el.lv.textContent='Lv '+level;for(let k=0;k<80;k++)st.parts.push({x:B.x+Math.random()*B.w,y:B.y+Math.random()*B.h,vx:(Math.random()-.5)*400,vy:(Math.random()-.5)*400,t:0,c:k%2?RED:'#fff',s:4+Math.random()*5});tone(523,.15);setTimeout(()=>tone(659,.15),140);setTimeout(()=>tone(784,.3),280);say('GG! Again?')}
 else{tone(160,.4,'sawtooth',.06);say(draw?'Tie?!':'Blue wins 💙')}
 el.card.innerHTML=`<div class="k">${win?`You beat Claude · now Lv ${level}`:draw?'Dead heat':'Claude wins this one'}</div><h3>${win?'Painted red.':draw?'Draw!':'Out-inked.'}</h3>${nb?'<div class="new">New best!</div>':''}
  <div class="grid"><div><span>You</span><b>${me}%</b></div><div><span>Claude</span><b>${Math.round(pc)}%</b></div><div><span>Layers locked</span><b>${st.owned[0]} – ${st.owned[1]}</b></div><div><span>Best ever</span><b>${best}%</b></div></div>
  <div class="row"><button data-a="again" class="r">${win?'Next level ↑':'Rematch'}</button><button data-a="exit" class="g">Exit</button></div>`;
 setTimeout(()=>el.card.classList.add('on'),600)}
el.card.addEventListener('click',e=>{const a=e.target.closest('button')?.dataset.a;e.stopPropagation();if(a==='again')start();if(a==='exit')exit()});
$('#r-play').addEventListener('click',()=>start());$('#play-badge').addEventListener('click',()=>start());$('#r-exit').addEventListener('click',e=>{e.stopPropagation();exit()});
addEventListener('keydown',e=>{if(st&&e.key==='Escape')exit()});
window.__duel={get st(){return st}};
})();
