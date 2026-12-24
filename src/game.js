// ====================== AUDIO (all synthesised, no samples) ======================
const AU={ctx:null,on:true,hype:false,level:-1,stepN:0,next:0,stepDur:60/164/4,
  init(){if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume();return}
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return;let c;try{c=new C()}catch(e){return}
    this.build(c);setInterval(()=>this.sched(),30)},
  build(c){this.ctx=c;
    this.master=c.createGain();this.master.gain.value=this.on?0.5:0;const comp=c.createDynamicsCompressor();this.master.connect(comp);comp.connect(c.destination);
    this.sfx=c.createGain();this.sfx.gain.value=1.7;this.sfx.connect(this.master);
    this.lp=c.createBiquadFilter();this.lp.type='lowpass';this.lp.frequency.value=18000;this.lp.connect(this.master);
    this.mus=c.createGain();this.mus.gain.value=0.42;this.mus.connect(this.lp);
    this.dl=c.createDelay(1);this.dl.delayTime.value=this.stepDur*3;const fb=c.createGain();fb.gain.value=0.36;this.dl.connect(fb);fb.connect(this.dl);this.dl.connect(this.mus);
    const nb=c.createBuffer(1,c.sampleRate,c.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.nb=nb;
    // two guitar amps, hard left and right: drive, cut the mud, push the bite, roll off the fizz
    const cv=new Float32Array(1025);for(let i=0;i<1025;i++){const x=i/512-1;cv[i]=Math.tanh(x*13+0.25)-Math.tanh(0.25)}
    this.amp=[-0.75,0.75].map(pn=>{const F=(type,f,q,g)=>{const b=c.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;if(g)b.gain.value=g;return b};
      const inp=c.createGain(),ws=c.createWaveShaper(),out=c.createGain();inp.gain.value=0.55;ws.curve=cv;ws.oversample='2x';out.gain.value=0.17;
      const ch=[inp,F('highpass',150,0.7),ws,F('highpass',95,0.7),F('peaking',290,0.7,-9),F('peaking',1500,0.8,4),F('peaking',3200,0.8,9),F('lowpass',5600,0.8),out];ch.reduce((a,b)=>(a.connect(b),b));
      if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=pn;out.connect(p);p.connect(this.mus)}else out.connect(this.mus);return inp});
    this.next=c.currentTime+0.1},
  // power chord, double tracked. mute = short palm-muted chug
  gtr(f,t,d,v,mute){const c=this.ctx;this.amp.forEach((amp,s)=>{const g=c.createGain(),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(mute?4200:7000,t);if(mute)lp.frequency.exponentialRampToValueAtTime(520,t+0.09);
      const e=mute?Math.min(d,0.1):d;g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+0.003);g.gain.setValueAtTime(v,t+Math.max(0.004,e*0.72));g.gain.linearRampToValueAtTime(0.0001,t+e);lp.connect(g);g.connect(amp);
      for(const[m,k]of[[1,0.5],[1.4983,0.36],[2,0.24]]){const o=c.createOscillator(),q=c.createGain();o.type='sawtooth';o.frequency.value=f*m;o.detune.value=(s?7:-6)+m*2;q.gain.value=k;o.connect(q);q.connect(lp);o.start(t);o.stop(t+e+0.02)}})},
  lead(f,t,d,v){const c=this.ctx,g=c.createGain(),lp=c.createBiquadFilter(),vb=c.createOscillator(),vg=c.createGain();lp.type='lowpass';lp.frequency.value=3200;vb.frequency.value=5.6;vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(d>0.25?f*0.009:0,t+Math.min(d,0.3));vb.connect(vg);
    this.env(g,t,0.008,d,v);for(const dt of[-9,8]){const o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=dt;vg.connect(o.frequency);o.connect(lp);o.start(t);o.stop(t+d+0.06)}lp.connect(g);g.connect(this.mus);g.connect(this.dl);vb.start(t);vb.stop(t+d+0.06)},
  kick(t,v){this.osc('sine',170,t,0.001,0.17,v,this.mus,42);this.nz(t,0.0005,0.014,v*0.34,'highpass',2600,0.8,this.mus)},
  snare(t,v){this.nz(t,0.001,0.16,v,'bandpass',2100,0.6,this.mus);this.osc('triangle',245,t,0.001,0.09,v*0.8,this.mus,150);this.nz(t,0.0005,0.03,v*0.5,'highpass',5200,1,this.mus)},
  // opening hit: riser, one held chord with a pinch squeal, then the riff drops as the first wave lands
  intro(){const c=this.ctx;if(!c||c.state!=='running')return;const t=c.currentTime+0.04,b=this.stepDur*4;
    this.nz(t,b*3,b*0.6,0.2,'bandpass',300,1.4,this.mus,6500);this.gtr(82.41,t,b*2.9,1);this.gtr(41.2,t,b*2.9,0.8);this.bass(41.2,t,b*2.9,0.4);this.kick(t,1);this.nz(t,0.002,1.4,0.2,'highpass',4800,0.6,this.mus);this.lead(1318.5,t+b,b*1.6,0.045);
    for(let i=0;i<4;i++)this.snare(t+b*3+i*this.stepDur,0.24+i*0.08);this.stepN=0;this.next=t+b*4},
  env(g,t,a,d,v){g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+d)},
  osc(type,f,t,a,d,v,dest,f2){const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+a+d);
    this.env(g,t,a,d,v);o.connect(g);g.connect(dest||this.sfx);o.start(t);o.stop(t+a+d+0.05)},
  nz(t,a,d,v,type,f,q,dest,f2){const c=this.ctx,s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();s.buffer=this.nb;s.loop=true;fl.type=type;fl.frequency.setValueAtTime(f,t);
    if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+a+d);fl.Q.value=q||1;this.env(g,t,a,d,v);s.connect(fl);fl.connect(g);g.connect(dest||this.sfx);s.start(t,Math.random()*0.5);s.stop(t+a+d+0.05)},
  bass(f,t,d,v){const c=this.ctx,o=c.createOscillator(),fl=c.createBiquadFilter(),g=c.createGain();o.type='sawtooth';o.frequency.value=f;fl.type='lowpass';fl.frequency.setValueAtTime(1100,t);
    fl.frequency.exponentialRampToValueAtTime(170,t+d);fl.Q.value=7;this.env(g,t,0.004,d,v);o.connect(fl);fl.connect(g);g.connect(this.mus);o.start(t);o.stop(t+d+0.05)},
  pad(notes,t,d,v){const c=this.ctx,fl=c.createBiquadFilter(),g=c.createGain();fl.type='lowpass';fl.frequency.value=1300;g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+d*0.3);g.gain.linearRampToValueAtTime(0.0001,t+d);
    fl.connect(g);g.connect(this.mus);for(const n of notes)for(const dt of[-6,7]){const o=c.createOscillator();o.type='sawtooth';o.frequency.value=n;o.detune.value=dt;o.connect(fl);o.start(t);o.stop(t+d+0.05)}},
  sched(){const c=this.ctx;if(!c||c.state!=='running')return;if(this.next<c.currentTime)this.next=c.currentTime+0.05;
    while(this.next<c.currentTime+0.16){if(this.on)this.tick(this.stepN,this.next);this.next+=this.stepDur;this.stepN++}},
  tick(n,t){const s=n%32,b=s%16,L=this.hype?4:this.level,M=this.mus,E=(k)=>41.2*Math.pow(2,k/12);
    if(L<0&&n%64===0)this.pad((n%128?[E(34),E(38),E(41)]:[E(36),E(39),E(43)]),t,this.stepDur*64,L<0?0.05:0.032);
    if(L<0){if(s%16===0)this.osc('sine',120,t,0.004,0.5,0.5,M,38);if(s%8===4)this.nz(t,0.002,0.2,0.05,'highpass',6000,1,M);
      if(s%4===0)this.osc('triangle',E(36+[0,7,3,10,0,7,12,10][(s/4)|0]),t,0.01,0.5,0.05,this.dl);return}
    // original riffs in E, dark phrygian. '.' rest, lower case = palm mute, upper case = open chord held to the next note
    const D=this.stepDur,N={a:0,b:1,c:3,d:5,e:6,f:8,g:10,h:-2},R=[
      'aa.aB..aa.aD.E..aa.aB..aH...A...','a.aaa.aaC...B...a.aaa.aaE...D.B.','aaaaF.E.aaaaD.B.aaaaF.G.F...E...'],
      sec=Math.floor(n/64),r=R[L>=4?(sec%2?1:2):L>=2?sec%3:sec%2],ch=r[s];
    if(ch!=='.'){const k=N[ch.toLowerCase()],op=ch!==ch.toLowerCase();let q=1;if(op)while(s+q<32&&r[s+q]==='.')q++;this.gtr(E(12+k),t,D*q*0.97,op?0.95:0.85,!op);this.bass(E(k),t,D*q*0.95,0.3)}
    if(n%64===0||(L>=3&&n%32===0))this.nz(t,0.002,1.1,0.15,'highpass',5200,0.6,M);
    const fill=n%64>=60;
    if(L>=3?(b%2===0||fill):(b===0||b===3||b===8||b===10||(L>=1&&b===14)))this.kick(t,L>=3&&b%4?0.62:0.88);
    if(b===4||b===12||fill)this.snare(t,fill?0.3:0.42);
    if(b%2===0)this.nz(t,0.001,b%4?0.04:0.07,0.12,'highpass',7600,1,M);else if(L>=2)this.nz(t,0.001,0.025,0.05,'highpass',9000,1,M);
    if(L>=2){const A=L>=4?[24,0,0,25,0,0,28,0,30,0,28,0,25,0,0,0,24,0,0,22,0,0,24,0,28,0,25,0,24,0,0,0]:[36,0,0,0,0,0,37,0,0,0,0,0,40,0,37,0,36,0,0,0,0,0,34,0,0,0,0,0,36,0,0,0],k=(L>=4||sec%2)&&A[s];
      if(k){let q=1;while(s+q<32&&!A[s+q])q++;this.lead(E(k+(L>=4?12:0)),t,D*Math.min(q,5)*0.95,L>=4?0.075:0.045)}}},
  zan(on){if(!this.ctx)return;this.lp.frequency.setTargetAtTime(on?380:18000,this.ctx.currentTime,0.07)},
  toggle(){this.on=!this.on;if(this.ctx)this.master.gain.value=!this.on?0:G.state==='paused'?0.12:0.5;return this.on},
  play(n){if(!this.ctx||!this.on||this.ctx.state!=='running')return;const t=this.ctx.currentTime;
    switch(n){
      case'swing':this.nz(t,0.004,0.13,0.2,'bandpass',900,1.3,null,2800);break;
      case'iai':this.nz(t,0.002,0.22,0.4,'bandpass',600,1.1,null,4200);this.osc('sawtooth',1400,t,0.002,0.3,0.1,null,5200);this.osc('sine',110,t,0.002,0.25,0.5,null,40);break;
      case'hit':this.nz(t,0.001,0.08,0.45,'bandpass',2500,0.8);this.osc('square',190,t,0.001,0.08,0.22,null,60);this.osc('triangle',2000,t,0.001,0.1,0.1);break;
      case'slice':this.osc('sawtooth',900,t,0.002,0.26,0.13,null,5400);this.nz(t,0.002,0.28,0.3,'highpass',3600,1);this.osc('sine',95,t,0.002,0.3,0.5,null,36);break;
      case'parry':[1320,1975,2870,3960].forEach(f=>this.osc('sine',f,t,0.001,0.55,0.13));this.nz(t,0.001,0.06,0.45,'highpass',5200,1);break;
      case'block':this.osc('square',320,t,0.001,0.08,0.18,null,150);this.nz(t,0.001,0.07,0.3,'bandpass',1600,1);break;
      case'hurt':this.osc('sawtooth',170,t,0.002,0.25,0.38,null,50);this.nz(t,0.001,0.12,0.36,'lowpass',900,1);break;
      case'dash':this.nz(t,0.01,0.2,0.24,'bandpass',420,0.8,null,1500);break;
      case'sheath':this.osc('square',2600,t,0.001,0.03,0.07);this.osc('triangle',420,t+0.02,0.001,0.06,0.1,null,260);break;
      case'zin':this.osc('sine',72,t,0.01,0.9,0.7,null,30);this.nz(t,0.15,0.5,0.18,'bandpass',300,2,null,3200);break;
      case'zout':this.nz(t,0.01,0.25,0.18,'bandpass',2600,2,null,320);break;
      case'summon':this.osc('sine',46,t,0.3,1.4,0.9,null,30);this.nz(t,0.7,0.6,0.35,'lowpass',160,1,null,1400);[55,82.4,110].forEach(f=>this.osc('sawtooth',f,t,0.5,1.2,0.12));break;
      case'roar':[[92,38,0.5],[131,52,0.34],[61,30,0.5]].forEach(([f,g,v])=>{this.osc('sawtooth',f*1.5,t,0.06,1.15,v*0.55,null,g);this.gtr(f,t,0.9,0.5)});this.nz(t,0.05,1.2,0.75,'bandpass',900,0.7,null,260);this.nz(t,0.02,0.9,0.4,'lowpass',420,1);break;
      case'fire':this.nz(t,0.12,1.7,0.85,'lowpass',900,0.7,null,2600);this.nz(t,0.05,1.6,0.35,'bandpass',300,0.6);this.osc('sine',58,t,0.05,1.5,0.7,null,34);break;
      case'rip':this.nz(t,0.002,0.22,0.5,'bandpass',1800,0.8,null,420);this.osc('sawtooth',240,t,0.002,0.3,0.3,null,60);for(let i=0;i<5;i++)this.osc('square',rnd(900,3600),t+i*0.045,0.001,0.03,0.09);this.osc('sine',180,t+0.12,0.1,0.42,0.22,null,520);break;
      case'crush':this.osc('sine',120,t,0.001,0.6,0.95,null,30);this.nz(t,0.001,0.16,0.7,'highpass',2400,0.8);this.nz(t+0.02,0.002,0.5,0.4,'bandpass',900,1,null,200);[329.6,493.9,659.3,987.8].forEach((f,i)=>this.osc('triangle',f,t+0.05+i*0.05,0.01,0.7,0.12));break;
      case'shot':this.osc('square',720,t,0.002,0.16,0.12,null,220);break;
      case'spawn':this.osc('sine',210,t,0.05,0.4,0.1,null,820);break;
      case'wave':[110,164.8,220].forEach(f=>this.osc('sawtooth',f,t,0.03,1.1,0.1));break;
      case'ui':this.osc('square',880,t,0.001,0.05,0.06);break;
      case'go':this.osc('square',440,t,0.001,0.08,0.09);this.osc('square',880,t+0.08,0.001,0.16,0.09);break;
      case'slam':this.osc('sine',82,t,0.002,0.5,0.9,null,28);this.nz(t,0.002,0.35,0.45,'lowpass',520,1);break;
      case'ember':this.osc('sine',1200+rnd(700),t,0.001,0.1,0.05);break;
      case'win':[329.6,392,493.9,659.3].forEach((f,i)=>this.osc('sawtooth',f,t+i*0.14,0.01,0.8,0.1));break;
      case'lose':[220,196,164.8,110].forEach((f,i)=>this.osc('sawtooth',f,t+i*0.2,0.01,0.6,0.12));break;
    }}};

// ====================== GAME STATE ======================
const $=id=>document.getElementById(id);
const K={},KP={};
const G={state:'menu',mode:'attack',op:0,ctl:false,t:0,rt:0,ts:1,hitstop:0,slowT:0,shake:0,flash:0,hurt:0,camYaw:0,camBlend:0,camMan:0,camPos:null,
  wave:-1,queue:[],spawnT:0,between:0,over:false,won:false,endT:0,reason:'',kills:0,pieces:0,combo:0,comboT:0,maxCombo:0,parries:0,time:0,tokens:0,maxTok:2,
  camPit:0.25,locked:false,useMouse:false,mx:0,my:0,fovK:0,shk:null,drg:null,ex:null,ready:false,coreWarn:-9,demoT:1.2,demoI:0,cam:{eye:[0,3,-12],tgt:[0,1.4,0],fov:0.95}};
let P=null;const EN=[],SHOTS=[],SPK=[],EMB=[],PIL=[],RINGS=[],FLARES=[],SNOW=[],HFL=[];const PAD={x:0,y:0,rx:0,ry:0,b:{}};const CORE={hp:100,max:100,flash:0};
const kd=c=>G.ctl&&!!K[c],kp=c=>G.ctl&&!!KP[c];

// one hero, three ways to fight
const HERO='RONIN',HST={w:1};
const OPS=[
 {name:'BALANCED',sub:'Even power, speed and armour. Start here.',hp:100,spd:7.2,pow:1,fg:1,as:1,stats:[3,3,3],st:HST},
 {name:'SWIFT',sub:'Fast and fragile. Dragon charges quicker.',hp:75,spd:8.8,pow:0.85,fg:1.45,as:1.18,stats:[2,5,1],st:HST},
 {name:'HEAVY',sub:'Hits hard, takes hits. Slower to swing.',hp:140,spd:6.2,pow:1.32,fg:0.9,as:0.86,stats:[5,1,5],st:HST}];
const ET={
 husk:{hp:58,sc:1,spd:3.7,rad:0.5,range:2.0,dmg:13,wind:0.5,rec:0.55,cd:[0.6,1.7],
  st:{armor:[0.30,0.30,0.33,-2],dark:[0.06,0.06,0.07,-3],glow:[1,0.15,0.03,2.1],w:0.95,pad:0.8,aw:0.95,lw:0.95,head:'husk',weapon:'baton'}},
 lancer:{hp:40,sc:1.1,spd:2.9,rad:0.5,range:0,dmg:11,wind:0.8,rec:0.5,cd:[1.5,2.8],
  st:{armor:[0.24,0.25,0.29,-2],dark:[0.05,0.05,0.06,-3],glow:[1,0.12,0.03,2.4],w:0.8,pad:0.6,aw:0.8,lw:0.85,head:'lancer',weapon:'lance'}},
 brute:{hp:560,sc:1.75,spd:2.3,rad:1.0,range:3.3,dmg:28,wind:0.9,rec:1.0,cd:[1.0,2.0],
  st:{armor:[0.26,0.26,0.29,-2],dark:[0.05,0.05,0.06,-3],glow:[1,0.13,0.03,2.4],w:1.5,pad:2.3,aw:1.5,lw:1.4,head:'brute',weapon:'hammer'}}};
const WAVES={attack:[['husk','husk','husk','husk','husk'],['husk','husk','husk','lancer','husk','husk','husk'],['husk','lancer','husk','lancer','husk','husk','lancer','husk','husk'],
  ['husk','husk','lancer','husk','husk','lancer','husk','husk','lancer','husk'],['brute','husk','husk','lancer','husk','lancer','husk','husk','husk']],
 protect:[['husk','husk','husk','husk','husk'],['husk','husk','lancer','husk','husk','husk','husk'],['husk','husk','lancer','husk','lancer','husk','husk','husk','husk'],
  ['husk','husk','husk','lancer','husk','husk','lancer','husk','husk','husk'],['brute','husk','husk','lancer','husk','husk','lancer','husk','husk']]};
// light chain 0-3, quick-draw dash 4.  a = sweep angles, ro = roll of the cut plane
const ATKS=[
 {dur:0.30,a:[-1.9,1.75],ro:0.28,dmg:14,reach:2.8,lunge:1.5,w0:0.12,w1:0.5},
 {dur:0.34,a:[1.9,-1.75],ro:-0.3,dmg:14,reach:2.8,lunge:1.4,w0:0.2,w1:0.52},
 {dur:0.38,a:[-0.7,2.0],ro:1.35,dmg:18,reach:2.8,lunge:1.4,w0:0.22,w1:0.55},
 {dur:0.54,a:[2.5,-2.6],ro:0.05,dmg:30,reach:3.2,lunge:2.4,w0:0.28,w1:0.6,wide:true},
 {dur:0.62,a:[-2.0,1.9],ro:0.1,dmg:36,reach:2.4,lunge:0,w0:0.42,w1:0.6,dash:6.5}];
const SHEA_D=norm([-0.14,-0.3,-0.94]);

// ====================== CHARACTER PUPPET ======================
function ik(A,T,l1,l2,pole){let d=sub(T,A),L=len(d);const mx=l1+l2-1e-3;if(L>mx){d=mul(d,mx/L);L=mx}if(L<0.05){L=0.05;d=[0,-0.05,0]}
  const dn=mul(d,1/L),a=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-a*a));
  let pp=sub(pole,mul(dn,dot(pole,dn)));const pl=len(pp);pp=pl<1e-4?[0,0,1]:mul(pp,1/pl);
  return[add(add(A,mul(dn,a)),mul(pp,h)),add(A,d)]}
function locW(o,q){const cy=Math.cos(o.yaw),sy=Math.sin(o.yaw),s=o.sc;return[o.pos[0]+(-cy*q[0]+sy*q[2])*s,o.pos[1]+q[1]*s,o.pos[2]+(sy*q[0]+cy*q[2])*s]}
function humanoid(o){ROUND=true;try{shell(o)}finally{ROUND=false}}
function shell(o){
  const g=o.grow===undefined?1:o.grow,sc=o.sc,cy=Math.cos(o.yaw),sy=Math.sin(o.yaw),px=o.pos[0],py=o.pos[1],pz=o.pos[2];
  const W=q=>[px+(-cy*q[0]+sy*q[2])*sc,py+q[1]*sc*g,pz+(sy*q[0]+cy*q[2])*sc];
  const D=q=>[-cy*q[0]+sy*q[2],q[1],sy*q[0]+cy*q[2]];
  const S=(a,b,w,d,h,c,tx,tz)=>seg(W(a),W(b),w*sc,d*sc,h,c,tx,tz);
  const O=(c,xd,yd,sx,sy_,sz,col,tx,tz)=>ob(W(c),xd,yd,sx*sc,sy_*sc,sz*sc,col,tx,tz);
  const st=o.st,wd=st.w,fl=o.flash||0,wn=o.warn||0;
  const T=c=>fl<=0&&wn<=0?c:[mix(c[0],1,fl*0.45)+wn*0.35,mix(c[1],0.4,fl*0.45),mix(c[2],0.3,fl*0.45),Math.max(0,c[3])+fl*0.16+wn*0.3];
  const AR=T(st.armor),DK=T(st.dark),BN=T(st.bone||st.armor),GL=[st.glow[0],st.glow[1],st.glow[2],st.glow[3]*(1+wn*1.1+fl*0.5)];
  const mv=o.move||0,ph=o.walk||0,cr=(o.crouch||0)+0.05,ln=(o.lean||0)+mv*0.2,tw=o.twist||0,rl=o.roll||0;
  const hy=0.98-cr+Math.cos(ph*2)*0.035*mv+Math.sin(o.breath||0)*0.012;
  const H=[0,hy,0],td=norm([Math.sin(rl),Math.cos(ln)*Math.cos(rl),Math.sin(ln)]);
  const up=k=>[H[0]+td[0]*k,H[1]+td[1]*k,H[2]+td[2]*k];
  const C=up(0.5),ct=Math.cos(tw),sw=Math.sin(tw),txl=[ct,0,-sw],tfl=[sw,0,ct];
  const TX=D(txl),TY=D(td),TF=D(tfl);
  const off=(b,x,y,z)=>[b[0]+txl[0]*x+td[0]*y+tfl[0]*z,b[1]+txl[1]*x+td[1]*y+tfl[1]*z,b[2]+txl[2]*x+td[2]*y+tfl[2]*z];
  // torso: pelvis, waist, ribcage, chest plates, collar, hip plates
  S([0,hy-0.13,0],[0,hy+0.08,0],0.27*wd,0.2,TF,DK,1.16,1.05);
  S(up(0.04),up(0.32),0.23*wd,0.17,TF,DK,1.2,1.1);
  O(off(C,0,-0.27,0.085),TX,TY,0.15*wd,0.085,0.05,AR,1.12);O(off(C,0,-0.375,0.08),TX,TY,0.13*wd,0.08,0.05,AR,1.12);
  S(up(0.26),up(0.6),0.35*wd,0.23,TF,AR,1.3,1.16);
  for(const s of[1,-1]){O(off(C,s*0.108*wd,0.035,0.135),TX,TY,0.185*wd,0.19,0.07,AR,1.12,0.8);O(off(C,s*0.1*wd,-0.02,-0.13),TX,TY,0.15*wd,0.25,0.06,DK,1.25);
    S([s*0.13*wd,hy+0.03,0.06],[s*0.185*wd,hy-0.25,0.09],0.15*wd,0.045,TF,AR,0.72);S([s*0.17*wd,hy+0.03,-0.03],[s*0.245*wd,hy-0.21,-0.04],0.045,0.18,TF,AR,1,0.75)}
  S(up(0.58),up(0.67),0.33*wd,0.22,TF,DK,0.62,0.72);
  O(off(C,0,0.03,0.17),TX,TY,0.035,0.17,0.03,GL,1.5);
  O(off(C,0,-0.02,-0.165),TX,TY,0.035,0.36,0.03,GL);
  O(off(C,0,-0.325,0.112),TX,TY,0.13*wd,0.016,0.014,GL);
  // head
  const HD=off(C,0,0.42,0.02);
  O(off(HD,0,-0.17,-0.02),TX,TY,0.12,0.12,0.13,DK);
  switch(st.head){
    case'husk':O(off(HD,0,0.02,0),TX,TY,0.21,0.21,0.24,AR,0.78,0.78);O(off(HD,0,-0.1,0.03),TX,TY,0.13,0.08,0.16,DK,1.3);O(off(HD,0,0.02,0.115),TX,TY,0.085,0.085,0.04,GL);O(off(HD,0,0.02,0.105),TX,TY,0.13,0.13,0.04,DK);break;
    case'lancer':O(off(HD,0,0.03,-0.01),TX,TY,0.18,0.32,0.23,AR,0.55,0.6);O(off(HD,0,0.0,0.108),TX,TY,0.03,0.19,0.03,GL);for(const s of[1,-1])O(off(HD,s*0.1,0.02,-0.04),TX,TY,0.025,0.26,0.12,DK,1,0.5);break;
    case'brute':O(off(HD,0,-0.1,0),TX,TY,0.2,0.17,0.24,DK,0.8);O(off(HD,0,-0.09,0.115),TX,TY,0.15,0.035,0.03,GL);O(off(HD,0,0.0,0.0),TX,TY,0.22,0.07,0.26,AR,0.6,0.7);break;
  }
  // arms: layered shoulder plates, tapered gauntlets
  const AL=0.35;
  for(const s of[1,-1]){const S0=off(C,s*0.27*wd,0.1,0),pd=st.pad,p1=Math.min(pd,1.5),p2=Math.min(pd,1.6);
    O(off(S0,s*0.02*wd,0.055,0),TX,TY,0.2*pd,0.12*p1,0.24*p2,AR,0.6,0.66);O(off(S0,s*0.05*wd,-0.045*p1,0),TX,TY,0.15*pd,0.11*p1,0.19*p2,AR,1.15,1.1);O(off(S0,s*(0.02*wd+0.094*pd),0.01,0),TX,TY,0.012,0.016,0.15*p2,GL);
    const[E,HN]=ik(S0,s>0?o.hR:o.hL,AL,AL,[s*0.6,-0.7,-0.5]);
    S(S0,E,0.115*st.aw,0.12*st.aw,TF,DK,0.82,0.82);O(E,TX,TY,0.1*st.aw,0.1*st.aw,0.1*st.aw,AR);S(mix3(E,HN,0.08),mix3(E,HN,0.86),0.13*st.aw,0.13*st.aw,TF,AR,0.68,0.68);O(HN,TX,TY,0.085*st.aw,0.09*st.aw,0.09*st.aw,DK)}
  // legs: thigh, knee, shin plate, boot
  for(const s of[1,-1]){const hip=[s*0.12*wd,hy-0.08,0],pp=ph+(s>0?PI:0);
    const fz=mix(s>0?-0.14:0.16,Math.sin(pp)*0.5,mv),fy=Math.max(0,Math.cos(pp))*0.25*mv,fx=s*0.15*wd;
    const[KN,AN]=ik(hip,[fx,fy+0.1,fz],0.46,0.46,[s*0.12,0,1]);const fw=(q,z)=>[q[0],q[1],q[2]+z];
    S(hip,KN,0.18*st.lw,0.2*st.lw,TF,DK,0.68,0.7);S(fw(mix3(hip,KN,0.12),0.06),fw(mix3(hip,KN,0.82),0.05),0.15*st.lw,0.09*st.lw,TF,AR,0.75);
    S(KN,AN,0.125*st.lw,0.15*st.lw,TF,DK,0.62,0.62);S(fw(mix3(KN,AN,0.06),0.045),fw(mix3(KN,AN,0.92),0.03),0.135*st.lw,0.09*st.lw,TF,AR,0.66,0.8);
    O(fw(KN,0.07),TX,[0,1,0],0.12*st.lw,0.13*st.lw,0.09,AR,0.7,0.8);O(fw(KN,0.118),TX,[0,1,0],0.045,0.02,0.014,GL);
    O([AN[0],AN[1]-0.05,AN[2]+0.06],TX,[0,1,0],0.125*st.lw,0.1,0.29,AR,0.72,0.62)}
  // weapon
  const wl=o.wDir,HN=o.hR,al=k=>[HN[0]+wl[0]*k,HN[1]+wl[1]*k,HN[2]+wl[2]*k],WD=D(wl),PN=D(o.pn||[1,0,0]);
  if(st.weapon==='baton'){S(al(-0.12),al(0.2),0.05,0.05,TF,DK);S(al(0.2),al(0.82),0.055,0.055,TF,GL)}
  else if(st.weapon==='lance'){S(al(-0.55),al(1.15),0.06,0.06,TF,DK);S(al(1.15),al(1.5),0.09,0.09,TF,GL);o.muz=W(al(1.5))}
  else if(st.weapon==='hammer'){S(al(-0.35),al(1.35),0.075,0.075,TF,DK);O(al(1.45),WD,TF,0.34,0.62,0.4,AR);O(al(1.45),WD,TF,0.2,0.74,0.26,DK);O(al(1.45),WD,TF,0.36,0.2,0.42,GL)}
}
function setPose(o,p,rate,dt){if(!o.hR||rate<=0){o.hR=p.hR;o.wDir=p.wDir;o.hL=p.hL;return}const k=1-Math.exp(-rate*dt);
  o.hR=mix3(o.hR,p.hR,k);o.wDir=norm(mix3(o.wDir,p.wDir,k));o.hL=mix3(o.hL,p.hL,k)}
function swingLocal(th,ro,cr){const s=Math.sin(th),d=[s*Math.cos(ro),s*Math.sin(ro),Math.cos(th)];
  const hR=[d[0]*0.46,1.3-cr+d[1]*0.46,0.14+d[2]*0.46],wDir=norm([d[0],d[1],d[2]+0.1]);
  return{hR,wDir,hL:[hR[0]-wDir[0]*0.16,hR[1]-wDir[1]*0.16,hR[2]-wDir[2]*0.16]}}
function sheathLocal(cr,wd){const M=[-0.2*wd,0.89-cr,0.2],d=SHEA_D;
  return{hR:[M[0]-d[0]*0.14,M[1]-d[1]*0.14,M[2]-d[2]*0.14],wDir:d,hL:[M[0]+d[0]*0.1,M[1]+d[1]*0.1,M[2]+d[2]*0.1]}}
function thLimit(th,ro){const s=Math.sin(ro);if(Math.abs(s)<0.05||Math.sin(th)*s>=-0.6)return th;
  const a=Math.asin(Math.min(1,0.6/Math.abs(s))),sg=s>0?-1:1;return Math.abs(th)<=PI/2?sg*a:sg*(PI-a)}
function atkTheta(a,u){const k=u<a.w0?0:u<a.w1?(u-a.w0)/(a.w1-a.w0):1;return mix(a.a[0],a.a[1],k<0.5?2*k*k:1-Math.pow(-2*k+2,2)/2)}
function trailAt(p,th,ro,cr){const s=swingLocal(th,ro,cr),h=s.hR,w=s.wDir;
  p.trail.push({b:locW(p,[h[0]+w[0]*0.12,h[1]+w[1]*0.12,h[2]+w[2]*0.12]),t:locW(p,[h[0]+w[0]*1.46,h[1]+w[1]*1.46,h[2]+w[2]*1.46]),age:0,brk:p.trailBrk});p.trailBrk=false}
// ====================== PRECISION SLICING ======================
function boxPoly(c,x,y,z,col,tx,tz,ch){const lx=len(x),ly=len(y),lz=len(z),X=mul(x,1/lx),Y=mul(y,1/ly),Z=mul(z,1/lz),h=[lx/2,ly/2,lz/2];
  const at=(k,a)=>{const s=CV[k],q=[0,1,2].map(i=>Math.sign(s[i])*(h[i]-(i===a?0:ch))),t=q[1]/ly+0.5;q[0]*=1+(tx-1)*t;q[2]*=1+(tz-1)*t;return add(c,add(mul(X,q[0]),add(mul(Y,q[1]),mul(Z,q[2]))))};
  if(ch<0.0035){ch=0;return{col,faces:CF.map((f,i)=>({v:f.map(k=>at(k,i>>1)),cap:false}))}}
  const vs=[];for(let k=0;k<8;k++)for(let a=0;a<3;a++)vs.push(at(k,a));
  return{col,faces:BF.map(f=>({v:f.v.map(([k,a])=>vs[k*3+a]),cap:false}))}}
function capture(fn){const out=[],prev=emitFn;emitFn=(c,x,y,z,col,tx,tz,ch)=>out.push(boxPoly(c,x,y,z,col,tx,tz,ch));try{fn()}finally{emitFn=prev}return out}
// split one convex solid by the plane n·x=d. Returns [positive side, negative side]; each new solid gets a cap face on the cut.
function splitPoly(p,n,d){const E=1e-5,A=[],B=[],cap=[];let hp=false,hn=false;
  for(const f of p.faces){const v=f.v,L=v.length,pa=[],pb=[];let prev=v[L-1],dp=dot(n,prev)-d;
    for(let i=0;i<L;i++){const cur=v[i],dc=dot(n,cur)-d;
      if((dp>E&&dc<-E)||(dp<-E&&dc>E)){const q=mix3(prev,cur,dp/(dp-dc));pa.push(q);pb.push(q);cap.push(q)}
      if(dc>=-E)pa.push(cur);if(dc<=E)pb.push(cur);if(dc>E)hp=true;else if(dc<-E)hn=true;else cap.push(cur);
      prev=cur;dp=dc}
    if(pa.length>=3)A.push({v:pa,cap:f.cap});if(pb.length>=3)B.push({v:pb,cap:f.cap})}
  if(!hn)return[p,null];if(!hp)return[null,p];
  const u=[];for(const q of cap){let dup=false;for(const r of u)if(Math.abs(q[0]-r[0])+Math.abs(q[1]-r[1])+Math.abs(q[2]-r[2])<1e-4){dup=true;break}if(!dup)u.push(q)}
  if(u.length>=3){let c=[0,0,0];for(const q of u)c=add(c,q);c=mul(c,1/u.length);
    const ax=norm(cross(n,Math.abs(n[1])<0.9?[0,1,0]:[1,0,0])),ay=cross(n,ax);
    u.sort((a,b)=>Math.atan2(dot(sub(a,c),ay),dot(sub(a,c),ax))-Math.atan2(dot(sub(b,c),ay),dot(sub(b,c),ax)));
    A.push({v:u.slice().reverse(),cap:true});B.push({v:u,cap:true})}
  return[{col:p.col,faces:A},{col:p.col,faces:B}]}
function buildMesh(polys){let nt=0;for(const p of polys)for(const f of p.faces)nt+=f.v.length-2;const d=new Float32Array(nt*30);let o=0;
  for(const p of polys)for(const f of p.faces){const v=f.v;let nx=0,ny=0,nz=0;
    for(let i=0;i<v.length;i++){const a=v[i],b=v[(i+1)%v.length];nx+=(a[1]-b[1])*(a[2]+b[2]);ny+=(a[2]-b[2])*(a[0]+b[0]);nz+=(a[0]-b[0])*(a[1]+b[1])}
    const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;const c=p.col,e=f.cap?-1:c[3];
    for(let i=1;i<v.length-1;i++)for(const q of[v[0],v[i],v[i+1]]){d[o++]=q[0];d[o++]=q[1];d[o++]=q[2];d[o++]=nx;d[o++]=ny;d[o++]=nz;d[o++]=c[0];d[o++]=c[1];d[o++]=c[2];d[o++]=e}}
  return d}
// make a rigid debris body from solids given in a frame (fp,fq)
function spawnGroup(polys,fp,fq,vel,w){let c=[0,0,0],n=0;for(const p of polys)for(const f of p.faces)for(const q of f.v){c[0]+=q[0];c[1]+=q[1];c[2]+=q[2];n++}
  if(!n)return null;c=mul(c,1/n);let rad=0;const seen=new Map(),pts=[];
  for(const p of polys)for(const f of p.faces)f.v=f.v.map(q=>{const r=[q[0]-c[0],q[1]-c[1],q[2]-c[2]];const l=len(r);if(l>rad)rad=l;
    const k=Math.round(r[0]*200)+','+Math.round(r[1]*200)+','+Math.round(r[2]*200);if(!seen.has(k)){seen.set(k,1);pts.push(r)}return r});
  const data=buildMesh(polys),m=meshVAO(data);
  // contact physics only needs the extreme points of the body, not every bevel vertex
  if(pts.length>SUPD.length){const ex=new Set();for(const d of SUPD){let b=null,bs=-1e9;for(const q of pts){const v=dot(q,d);if(v>bs){bs=v;b=q}}ex.add(b)}pts.length=0;pts.push(...ex)}
  const g={polys,pts,pos:add(fp,qrot(fq,c)),q:fq.slice(),vel:vel.slice(),w:w.slice(),age:0,life:11,heat:1,rad,scale:1,sleep:false,still:0,vao:m.vao,vbo:m.vbo,n:data.length/10};
  DEB.push(g);if(DEB.length>95){let o=null;for(const x of DEB)if(x.life-x.age>1&&(!o||x.age>o.age))o=x;if(o)o.life=o.age+0.8}
  if(DEB.length>170){let o=null;for(const x of DEB)if(x!==g&&(!o||x.rad<o.rad))o=x;killGroup(o)} // time can stay frozen, so there is a hard limit too
  return g}
function killGroup(g){const i=DEB.indexOf(g);if(i>=0)DEB.splice(i,1);gl.deleteBuffer(g.vbo);gl.deleteVertexArray(g.vao)}
const SUPD=[];for(const x of[-1,0,1])for(const y of[-1,0,1])for(const z of[-1,0,1])if(x||y||z)SUPD.push(norm([x,y,z]));
function partition(polys,n,d){const A=[],B=[];for(const p of polys){const[a,b]=splitPoly(p,n,d);if(a)A.push(a);if(b)B.push(b)}return[A,B]}
// slice a set of world-space solids. returns number of pieces created (0 = the plane missed)
function sliceWorld(polys,pl,bv,isStatic){const[A,B]=partition(polys,pl.n,pl.d);if(!A.length||!B.length)return 0;
  const I=[0,0,0,1],gA=spawnGroup(A,[0,0,0],I,[0,0,0],[0,0,0]),gB=spawnGroup(B,[0,0,0],I,[0,0,0],[0,0,0]),n=pl.n;
  const upA=gA.pos[1]>gB.pos[1],hi=upA?gA:gB,lo=upA?gB:gA,sg=upA?1:-1;
  let sl=[n[0]*n[1],n[1]*n[1]-1,n[2]*n[1]];const ll=len(sl);sl=ll>0.05?mul(sl,1/ll):[0,0,0];
  hi.vel=add(add(isStatic?[0,0,0]:bv,mul(sl,2.2*ll)),add(mul(n,sg*0.9),[0,isStatic?0.6:1.4,0]));
  hi.w=add(mul(cross(n,sl),1.4*ll),[rnd(-0.6,0.6),rnd(-0.6,0.6),rnd(-0.6,0.6)]);
  if(isStatic){lo.vel=[0,0,0];lo.w=[0,0,0]}else{lo.vel=add(mul(bv,0.45),mul(n,-sg*0.6));lo.w=[rnd(-1.2,1.2),rnd(-0.5,0.5),rnd(-1.2,1.2)]}
  return 2}
function reslice(g,pl){const nl=qrot(qconj(g.q),pl.n),dl=pl.d-dot(pl.n,g.pos);const[A,B]=partition(g.polys,nl,dl);if(!A.length||!B.length)return false;
  killGroup(g);const a=spawnGroup(A,g.pos,g.q,g.vel,g.w),b=spawnGroup(B,g.pos,g.q,g.vel,g.w);
  a.vel=add(a.vel,add(mul(pl.n,0.9),[0,0.7,0]));b.vel=add(b.vel,add(mul(pl.n,-0.9),[0,0.7,0]));
  a.w=add(a.w,[rnd(-1,1),rnd(-1,1),rnd(-1,1)]);b.w=add(b.w,[rnd(-1,1),rnd(-1,1),rnd(-1,1)]);return true}
function updDebris(dt){for(let i=DEB.length-1;i>=0;i--){const g=DEB[i];g.age+=dt;g.heat=Math.max(0,g.heat-dt*0.75);
    if(g.age>g.life){killGroup(g);continue}g.scale=sat((g.life-g.age)/0.8);if(g.sleep||dt<=0)continue;
    g.vel[1]-=(P.blade.on?2.5:18)*dt;g.pos=add(g.pos,mul(g.vel,dt));
    if(len(g.w)>1e-4){const dq=qmul([g.w[0],g.w[1],g.w[2],0],g.q);g.q=qnorm([g.q[0]+dq[0]*0.5*dt,g.q[1]+dq[1]*0.5*dt,g.q[2]+dq[2]*0.5*dt,g.q[3]+dq[3]*0.5*dt])}
    let cnt=0,cx=0,cy=0,cz=0,deep=0;
    for(const p of g.pts){const r=qrot(g.q,p),y=g.pos[1]+r[1];if(y<0){cnt++;cx+=r[0];cy+=r[1];cz+=r[2];if(-y>deep)deep=-y}}
    if(cnt){const r=[cx/cnt,cy/cnt,cz/cnt];g.pos[1]+=deep;const vp=add(g.vel,cross(g.w,r));
      if(vp[1]<0){const I=0.4*g.rad*g.rad+1e-4,rn=cross(r,[0,1,0]),kk=1+dot(rn,rn)/I,j=-1.22*vp[1]/kk;
        g.vel[1]+=j;g.w=add(g.w,mul(rn,j/I));const fr=[-vp[0]*0.3/kk,0,-vp[2]*0.3/kk];g.vel=add(g.vel,fr);g.w=add(g.w,mul(cross(r,fr),1/I))}
      const dm=Math.exp(-2.5*dt);g.w=mul(g.w,dm);g.vel[0]*=dm;g.vel[2]*=dm;
      if(len(g.vel)<0.3&&len(g.w)<0.6){g.still+=dt;if(g.still>0.5)g.sleep=true}else g.still=0}
    const dd=Math.hypot(g.pos[0],g.pos[2]);if(dd>60)g.life=Math.min(g.life,g.age+0.5)}}

// ====================== EFFECTS ======================
function pulse(p,i,r,c,l){if(HFL.length>12)HFL.shift();HFL.push({p:p.slice(),i,r,c,t:0,l})}
function shock(p,a,v){G.shk={p:p.slice(),r:0.02,a,v}}
function sparks(p,n,sp,col,bias){if(n>=10&&!G.ex)pulse(p,3+n*0.3,5.5,[1,0.42,0.2],0.2);for(let i=0,m=n*(G.ex?0.6:P&&P.blade.on?0.45:1.7);i<m;i++){if(SPK.length>900)SPK.shift();const d=norm([rnd(-1,1),rnd(-0.3,1),rnd(-1,1)]),v=mul(d,sp*rnd(0.3,1));
  if(bias){const k=rnd(-1,1)*sp*0.8;v[0]+=bias[0]*k;v[1]+=bias[1]*k;v[2]+=bias[2]*k}const l=rnd(0.25,0.7);SPK.push({p:p.slice(),v,l,m:l,c:col})}}
function ring(x,z,r0,v,a){RINGS.push({x,z,r:r0,v,a});if(RINGS.length>6)RINGS.shift()}
function banner(m,s){$('banM').textContent=m;$('banS').textContent=s||'';const b=$('banner');b.classList.remove('go');void b.offsetWidth;b.classList.add('go')}
function toast(t){const e=$('toast');e.textContent=t;e.classList.remove('go');void e.offsetWidth;e.classList.add('go')}
function addCombo(){G.combo++;G.comboT=2.6;if(G.combo>G.maxCombo)G.maxCombo=G.combo;const c=$('combo');c.classList.remove('pop');void c.offsetWidth;c.classList.add('pop')}
function updFx(dt,rdt){const sd=P.blade.on?rdt:dt; // sparks clear in real time so the frozen pieces stay easy to see
  for(let i=SPK.length-1;i>=0;i--){const s=SPK[i];s.l-=sd;if(s.l<=0){SPK.splice(i,1);continue}s.v[1]-=14*sd;s.p[0]+=s.v[0]*sd;s.p[1]+=s.v[1]*sd;s.p[2]+=s.v[2]*sd;
    if(s.p[1]<0.02){s.p[1]=0.02;s.v[1]*=-0.4;s.v[0]*=0.6;s.v[2]*=0.6}}
  for(let i=RINGS.length-1;i>=0;i--){const r=RINGS[i];r.r+=r.v*dt;r.a-=dt*1.7;if(r.a<=0)RINGS.splice(i,1)}
  for(let i=FLARES.length-1;i>=0;i--){const f=FLARES[i];f.t+=rdt;if(f.t>f.life)FLARES.splice(i,1)}
  for(let i=EMB.length-1;i>=0;i--){const e=EMB[i];e.t+=dt;const tg=[P.pos[0],1.2,P.pos[2]];
    if(e.t>0.35){const d=sub(tg,e.p),l=len(d);if(l<0.5){EMB.splice(i,1);P.hp=Math.min(P.max,P.hp+2);AU.play('ember');continue}e.v=mix3(e.v,mul(d,14/l),sat(dt*9))}else e.v[1]-=9*dt;
    e.p=add(e.p,mul(e.v,dt))}
  for(const s of SNOW){s.p[1]-=s.f*dt;s.p[0]+=Math.sin(G.t*0.7+s.r)*0.25*dt;s.r+=dt*s.f;if(s.p[1]<0){s.p[1]=rnd(12,17);const a=rnd(TAU),r=Math.sqrt(Math.random())*27;s.p[0]=Math.sin(a)*r;s.p[2]=Math.cos(a)*r}}
  for(let i=HFL.length-1;i>=0;i--){const h=HFL[i];h.t+=rdt;if(h.t>h.l)HFL.splice(i,1)}
  if(G.shk){const k=G.shk;k.r+=k.v*rdt;k.a*=Math.exp(-rdt*5.5);if(k.a<0.002||k.r>1.6)G.shk=null}G.fovK*=Math.exp(-rdt*6);
  G.shake*=Math.exp(-rdt*9);G.flash*=Math.exp(-rdt*7);G.hurt*=Math.exp(-rdt*2.4);
  if(G.combo>0){G.comboT-=dt;if(G.comboT<=0)G.combo=0}CORE.flash*=Math.exp(-dt*5)}

// ====================== PLAYER ======================
function newPlayer(i){const o=OPS[i];const p={op:o,st:o.st,sc:1,pos:[0,0,-7],yaw:0,hp:o.hp,max:o.hp,focus:100,state:'free',t:0,walk:0,move:0,
    atk:null,atkI:0,atkT:0,hitDone:false,hitSet:null,queued:null,chain:0,chainT:0,guardT:0,inv:0,dashCd:0,dashDir:[0,0,1],dashFrom:null,aim:null,
    blade:{on:false,roll:0.35,h:0,slash:-1,dir:1,cd:0,done:false},flash:0,warn:0,breath:0,lean:0,crouch:0,twist:0,roll:0,pn:[1,0,0],sheathed:true,drawn:0,trail:[],trailBrk:true,drag:35};
  Object.assign(p,sheathLocal(0.02,o.st.w));mkCloth(p);return p}
function clampArena(pos,m){const d=Math.hypot(pos[0],pos[2]),R=22-m;if(d>R){pos[0]*=R/d;pos[2]*=R/d}}
function collideStatics(pos,rad){for(const pl of PIL){const dx=pos[0]-pl.pos[0],dz=pos[2]-pl.pos[2],d=Math.hypot(dx,dz),m=0.55+rad;if(d<m&&d>1e-4){pos[0]=pl.pos[0]+dx/d*m;pos[2]=pl.pos[2]+dz/d*m}}
  if(G.mode==='protect'&&G.state!=='menu'){const d=Math.hypot(pos[0],pos[2]),m=1.75+rad;if(d<m){if(d<1e-4){pos[2]=-m}else{pos[0]*=m/d;pos[2]*=m/d}}}}
function nearestEnemy(pos,maxD){let b=null,bd=maxD;for(const e of EN){if(e.state==='spawn')continue;const d=dist2(e.pos,pos);if(d<bd){bd=d;b=e}}return b}
function faceThreat(){const p=P;let b=null,bd=7;for(const e of EN){if(e.state==='spawn')continue;const d=dist2(e.pos,p.pos)-(e.state==='windup'||e.state==='strike'?3:0);if(d<bd){bd=d;b=e}}
  if(!b)for(const s of SHOTS){if(s.from!=='e')continue;const d=dist2(s.p,p.pos);if(d<bd+2){bd=d;b={pos:s.p}}}
  if(b)p.yaw=Math.atan2(b.pos[0]-p.pos[0],b.pos[2]-p.pos[2])}
function startAtk(i,md,ml){const p=P,a=ATKS[i];p.state='atk';p.atk=a;p.atkI=i;p.atkT=0;p.hitDone=false;p.queued=null;p.hitSet=new Set();p.dashFrom=null;p.trailBrk=true;
  p.pn=[-Math.sin(a.ro),Math.cos(a.ro),0];
  const want=ml>0?Math.atan2(md[0],md[2]):p.yaw,R=a.dash?9:5.5;let best=null,bs=1e9;
  const consider=(o,rad)=>{const d=dist2(o.pos,p.pos);if(d>R)return;const b=Math.abs(angd(want,Math.atan2(o.pos[0]-p.pos[0],o.pos[2]-p.pos[2])));if(b>(ml>0?1.0:1.6))return;const s=d+b*2.6;if(s<bs){bs=s;best=o;best.rad=rad}};
  for(const e of EN)if(e.state!=='spawn')consider(e,e.rad);
  if(!best)for(const pl of PIL)if(dist2(pl.pos,p.pos)<3.6)consider(pl,0.45);
  p.aim=best;p.yaw=best?Math.atan2(best.pos[0]-p.pos[0],best.pos[2]-p.pos[2]):want;
  if(!a.dash)AU.play('swing')}
function startDash(md,ml){const p=P;p.state='dash';p.t=0;p.inv=0.26;p.evaded=false;p.dashDir=ml>0?md.slice():fwd(p.yaw);if(ml>0)p.yaw=Math.atan2(md[0],md[2]);AU.play('dash')}
function enterBlade(){const p=P,b=p.blade;b.on=true;b.slash=-1;b.cd=0.12;b.h=0;b.gl=null;G.frz=G.pieces;G.used=true;G.cutT=9;p.state='free';faceThreat();shock([p.pos[0],1.2,p.pos[2]],0.03,1.9);AU.zan(true);AU.play('zin');p.trailBrk=true}
function exitBlade(){const p=P;if(!p.blade.on)return;p.blade.on=false;p.blade.slash=-1;p.drawn=0.8;AU.zan(false);AU.play('zout')}
// while time is frozen: slide to the next machine and keep cutting
function glide(){const p=P;let b=null,bs=1e9;for(const e of EN){if(e.state==='spawn')continue;const d=dist2(e.pos,p.pos),a=Math.abs(angd(p.yaw,Math.atan2(e.pos[0]-p.pos[0],e.pos[2]-p.pos[2])));if(d<2.9+e.rad&&a<0.7)continue;if(d+a*1.5<bs){bs=d+a*1.5;b=e}}
  if(!b){toast(TOUCH?'FIELD CLEAR · TAP FREEZE':'FIELD CLEAR · LET GO OF F');return}
  const d=norm([b.pos[0]-p.pos[0],0,b.pos[2]-p.pos[2]]),l=dist2(b.pos,p.pos),k=Math.max(0,l-b.rad-1.7);p.blade.gl={t:0,a:p.pos.slice(),b:add(p.pos,mul(d,k)),y0:p.yaw,dy:angd(p.yaw,Math.atan2(d[0],d[2]))};p.trailBrk=true;AU.play('dash');G.fovK=0.12}
function updPlayer(dt,rdt){
  const p=P;p.breath+=dt*2.2;p.flash=Math.max(0,p.flash-dt*5);p.inv=Math.max(0,p.inv-dt);p.t+=dt;p.dashCd-=dt;p.chainT-=dt;
  for(const s of p.trail)s.age+=rdt;while(p.trail.length&&p.trail[0].age>0.2)p.trail.shift();
  let pose=null,rate=16,pdt=dt,lean=0,crouch=0,twist=0,warn=0,mvT=0;const wd=p.st.w;
  if(p.state==='dead'){pose={hR:[0.3,0.35,0.3],wDir:norm([0.6,-0.1,0.8]),hL:[-0.3,0.3,0.2]};lean=1.25;crouch=0.62;rate=5;p.sheathed=false}
  else{
    let ix=(kd('KeyD')?1:0)-(kd('KeyA')?1:0),iz=(kd('KeyW')?1:0)-(kd('KeyS')?1:0),cf=fwd(G.camYaw),cr=rgt(G.camYaw);if(G.ctl&&(PAD.x||PAD.y)){ix=PAD.x;iz=-PAD.y}
    let md=[cf[0]*iz+cr[0]*ix,0,cf[2]*iz+cr[2]*ix];const ml=len(md);if(ml>0)md=mul(md,1/ml);
    const pJ=kp('KeyJ')||kp('Mouse0'),pK=kp('KeyK')||kp('Mouse2'),pSp=kp('Space'),hL=kd('KeyL'),hF=kd('KeyF')||kd('ShiftLeft')||kd('ShiftRight'),b=p.blade;
    if(kp('KeyR'))summon();
    if(kp('KeyE')&&!b.on&&(p.state==='free'||p.state==='guard'||(p.state==='atk'&&p.hitDone))){const q=crushTarget();if(q)startCrush(q)}
    if(p.state==='summon'||p.state==='crush'){}
    else if(b.on&&!hF)exitBlade();
    else if(!b.on&&hF&&(p.state==='free'||p.state==='guard'||(p.state==='atk'&&p.hitDone)))enterBlade();
    if(b.on){
      b.cd-=rdt;pdt=rdt;
      b.roll+=((kd('KeyA')?1:0)-(kd('KeyD')?1:0))*2.3*rdt;p.yaw+=((kd('ArrowLeft')?1:0)-(kd('ArrowRight')?1:0))*2.4*rdt;
      if(pSp&&!b.gl)glide();if(b.gl){const g=b.gl,u=smooth(g.t+=rdt/0.24);p.pos=mix3(g.a,g.b,u);p.yaw=g.y0+g.dy*u;if(g.t>=1)b.gl=null}
      b.h=clamp(b.h+(((kd('KeyW')||kd('ArrowUp'))?1:0)-((kd('KeyS')||kd('ArrowDown'))?1:0))*1.5*rdt,-1.0,0.7);
      if(G.ctl){b.roll-=G.mx*0.0065+(PAD.rx||PAD.x)*2.6*rdt;b.h=clamp(b.h-G.my*0.004-(PAD.ry||PAD.y)*1.6*rdt,-1.0,0.7)}
      if((pJ||pK)&&b.cd<=0&&b.slash<0){b.slash=0;b.done=false;b.cd=0.13;p.trailBrk=true;AU.play('swing')}
      let th;
      if(b.slash>=0){const u0=b.slash/0.19;b.slash+=rdt;const u=b.slash/0.19;
        const f=uu=>{const k=sat((uu-0.08)/0.5);return mix(b.dir*1.95,-b.dir*1.95,k<0.5?2*k*k:1-Math.pow(-2*k+2,2)/2)};
        th=f(u);for(let i=1;i<=6;i++){const uu=mix(u0,u,i/6);if(uu>0.06&&uu<0.62)trailAt(p,thLimit(f(uu),b.roll),b.roll,0.12)}
        if(!b.done&&u>=0.34){b.done=true;bladeCut()}
        if(u>=1){b.slash=-1;b.dir=-b.dir}rate=0}
      else{th=b.dir*1.75;rate=22}
      th=thLimit(th,b.roll);pose=swingLocal(th,b.roll,0.12);p.pn=[-Math.sin(b.roll),Math.cos(b.roll),0];
      crouch=0.12;lean=0.1;twist=0.5*Math.sin(th)*Math.cos(b.roll);p.sheathed=false}
    else switch(p.state){
      case'free':{
        if(pJ){startAtk(p.chainT>0?p.chain:0,md,ml);break}
        if(pK){startAtk(4,md,ml);break}
        if(pSp&&p.dashCd<=0){startDash(md,ml);break}
        if(hL){p.state='guard';p.guardT=0;p.t=0;faceThreat();break}
        if(ml>0){p.yaw+=angd(p.yaw,Math.atan2(md[0],md[2]))*(1-Math.exp(-14*dt));const sp=p.op.spd;p.pos[0]+=md[0]*sp*dt;p.pos[2]+=md[2]*sp*dt;p.walk+=sp*dt*1.9;mvT=1}
        p.drawn-=dt;if(p.drawn<=0&&!p.sheathed){p.sheathed=true;AU.play('sheath')}
        if(G.state==='menu'&&G.demoI===0){p.sheathed=false;p.drawn=0.6;p.pn=[0,0.2,1];rate=7;pose={hR:[0.35,1.545,-0.03],wDir:norm([-0.93,0.10,-0.34]),hL:[-0.36,0.92,0.06]}}
        else if(p.sheathed||p.drawn<0.25){pose=sheathLocal(0.02,wd);twist=-0.3;lean=0.1;crouch=0.02}
        else pose={hR:[0.32,0.95,0.0],wDir:norm([0.2,-0.4,-0.9]),hL:[-0.28,1.0,0.16]};
      }break;
      case'guard':{p.guardT+=dt;p.sheathed=false;p.drawn=0.6;
        if(!hL){p.state='free';break}
        if(pJ){startAtk(0,md,ml);break}
        if(pSp&&p.dashCd<=0){startDash(md,ml);break}
        if(ml>0){p.pos[0]+=md[0]*2.2*dt;p.pos[2]+=md[2]*2.2*dt;p.walk+=2.2*dt*1.9;mvT=0.5}
        pose={hR:[0.14,1.2,0.44],wDir:norm([-0.6,0.78,0.1]),hL:[-0.1,1.02,0.42]};crouch=0.1;rate=26;p.pn=[0,0,1];
      }break;
      case'atk':{const a=p.atk,as=p.op.as,u0=p.atkT/a.dur;p.atkT+=dt*as;const u=p.atkT/a.dur,f=fwd(p.yaw);p.sheathed=false;p.drawn=0.95;
        if(a.dash){
          if(u>=a.w0&&u0<a.w1){const k0=sat((Math.max(u0,a.w0)-a.w0)/(a.w1-a.w0)),k1=sat((Math.min(u,a.w1)-a.w0)/(a.w1-a.w0)),dd=a.dash*(k1-k0);
            const from=[p.pos[0],0,p.pos[2]];if(u0<a.w0){p.dashFrom=[from[0],1.15,from[2]];AU.play('iai');G.shake=Math.max(G.shake,0.2);G.fovK=0.16}
            p.pos[0]+=f[0]*dd;p.pos[2]+=f[2]*dd;clampArena(p.pos,0.4);p.inv=Math.max(p.inv,0.14);dashStrike(a,from,[p.pos[0],0,p.pos[2]])}
          if(u0<a.w1&&u>=a.w1&&p.dashFrom){FLARES.push({a:p.dashFrom,b:[p.pos[0],1.15,p.pos[2]],t:0,life:0.32,w:0.07});p.hitDone=true}
        }else if(u<a.w1){let go=a.lunge/(a.w1*a.dur)*as;if(p.aim){const d=dist2(p.aim.pos,p.pos)-(p.aim.rad||0.5);go=d<1.3?0:Math.min(go,(d-1.25)/Math.max(dt,1e-3))}p.pos[0]+=f[0]*go*dt;p.pos[2]+=f[2]*go*dt}
        const th=thLimit(atkTheta(a,u),a.ro);
        for(let i=1;i<=6;i++){const uu=mix(u0,u,i/6);if(uu>=a.w0-0.02&&uu<=a.w1+0.04)trailAt(p,thLimit(atkTheta(a,uu),a.ro),a.ro,0.1)}
        if(!a.dash&&!p.hitDone&&u>=a.w0+(a.w1-a.w0)*0.45){p.hitDone=true;playerStrike(a)}
        if(pJ)p.queued='l';if(pK)p.queued='h';
        if(pSp&&p.hitDone&&p.dashCd<=0){startDash(md,ml);break}
        if(u>=0.66&&p.queued&&p.hitDone){const q=p.queued;startAtk(q==='h'?4:(p.atkI<3?p.atkI+1:0),md,ml);break}
        if(u>=1){p.state='free';p.chain=p.atkI<3?p.atkI+1:0;p.chainT=0.5;break}
        if(a.dash&&u<a.w0){pose=sheathLocal(0.3,wd);crouch=0.3;lean=0.5;twist=-0.45;warn=u/a.w0*0.45;rate=24;p.sheathed=true}
        else{pose=swingLocal(th,a.ro,0.1);rate=(u>=a.w0&&u<=a.w1)?0:24;twist=0.55*Math.sin(th)*Math.cos(a.ro);lean=0.2;crouch=0.1}
      }break;
      case'dash':{const u=p.t/0.3,sp=17*(1-0.75*u);p.pos[0]+=p.dashDir[0]*sp*dt;p.pos[2]+=p.dashDir[2]*sp*dt;p.walk+=sp*dt*1.2;mvT=1;
        if(u>=1){p.state='free';p.dashCd=0.18}
        pose=p.sheathed?sheathLocal(0.2,wd):{hR:[0.36,0.9,-0.2],wDir:norm([0.2,-0.12,-0.97]),hL:[-0.3,0.95,0.2]};lean=0.55;crouch=0.2;rate=20}break;
      case'crush':{const T=G.ex?G.ex.t:9;p.sheathed=false;p.drawn=0.9;p.pn=[0,1,0];pose={hR:[0.44,0.88,-0.16],wDir:norm([0.38,-0.34,-0.86]),hL:[-0.26,1.05,-0.08]};rate=24;lean=0.18;twist=-0.4;crouch=0.12;
        if(T>=0.95){pose.hL=[-0.17,1.34,0.40];rate=30;lean=0;twist=0.05;crouch=0.05}else if(T>=0.60){pose.hL=[-0.13,1.50,0.43];rate=15;lean=-0.08;twist=0.1;crouch=0.02}
        else if(T>=0.42){pose.hL=[-0.32,1.12,0.10];rate=30;lean=0.02;twist=-0.45}else if(T>=0.18){pose.hL=[-0.03,1.30,0.74];rate=34;lean=0.36;twist=0.5;crouch=0.16}}break;
      case'summon':pose={hR:[0.35,1.545,-0.03],wDir:norm([-0.93,0.10,-0.34]),hL:[-0.36,0.92,0.06]};rate=10;p.sheathed=false;p.drawn=0.6;p.pn=[0,0.2,1];break;
      case'hit':{if(p.t>0.32)p.state='free';pose={hR:[0.4,0.85,0.1],wDir:norm([0.5,-0.3,-0.6]),hL:[-0.35,1.1,0.1]};lean=-0.3;crouch=0.12;p.sheathed=false;p.drawn=0.6}break;
    }
  }
  clampArena(p.pos,0.4);collideStatics(p.pos,0.45);
  const k=1-Math.exp(-12*pdt);p.move=mix(p.move,mvT,k);p.lean=mix(p.lean,lean,k);p.crouch=mix(p.crouch,crouch,k);p.twist=mix(p.twist,twist,rate<=0?1:k);p.warn=warn;
  if(pose)setPose(p,pose,rate,pdt);
  if(G.state==='menu'){p.pos[0]=0;p.pos[2]=-7}
  updCloth(p,p.blade.on?rdt*0.5:dt)}

// ---------- core crush: tear out a beaten machine's power cell, crush it, take everything it had left ----------
function canCrush(e){return e.state!=='spawn'&&(e.type==='brute'?e.state==='stag'&&e.hp<e.max*0.4:e.hp<e.max*0.55||(e.state==='stag'&&e.stagDur>1.5&&e.stagDur<9))}
function crushTarget(){if(G.ex||G.drg||G.over||P.blade.on)return null;let b=null,bd=1e9;for(const e of EN){const d=dist2(e.pos,P.pos)-e.rad;if(d<2.7&&d<bd&&canCrush(e)){bd=d;b=e}}return b}
const cellPos=e=>locW(e,[0,1.30,0.20]);
function startCrush(e){const p=P,d=norm([e.pos[0]-p.pos[0],0,e.pos[2]-p.pos[2]]),yaw=Math.atan2(d[0],d[2]),r=rgt(yaw),stop=e.rad*0.75+0.62,to=[e.pos[0]-d[0]*stop,0,e.pos[2]-d[2]*stop];relTok(e);e.state='stag';e.t=0;e.stagDur=9;e.vel=[0,0,0];e.warn=0;e.yaw=yaw+PI;
  p.state='crush';p.t=0;p.yaw=yaw;p.inv=2;p.trailBrk=true;
  const free=s=>{const q=[to[0]+d[0]*0.9+r[0]*s*2.1,0,to[2]+d[2]*0.9+r[2]*s*2.1];let m=G.mode==='protect'?Math.hypot(q[0],q[2])-1.6:9;for(const o of PIL)m=Math.min(m,dist2(o.pos,q)-0.6);for(const o of EN)if(o!==e)m=Math.min(m,dist2(o.pos,q));return m},sd=free(-1)>0.8||free(-1)>=free(1)?-1:1;
  G.ex={e,t:0,from:p.pos.slice(),to,d,r,side:sd,rip:false,done:false,col:e.sc};AU.play('dash')}
function updCrush(rdt){const x=G.ex,p=P,T=x.t+=rdt;p.inv=Math.max(p.inv,0.6);p.state='crush';p.pos=mix3(x.from,x.to,smooth(T/0.24));
  if(!x.rip){x.e.t=0;x.e.pos[0]+=T>0.3?rnd(-0.008,0.008):0;if(T>0.27&&Math.random()<0.6)sparks(cellPos(x.e),3,5,[1,0.55,0.15])}
  if(!x.rip&&T>=0.42){x.rip=true;const e=x.e,{sw,n}=swPlane(p.yaw,rnd(-0.5,0.5)),pt=cellPos(e);addCombo();AU.play('rip');pulse(pt,4,5,[1,0.5,0.12],0.25);G.shake=0.35;if(EN.includes(e)){e.hp=0;killEnemy(e,{n,d:dot(n,pt)},sw,pt,x.d)}sparks(pt,26,7,[1,0.55,0.15])}
  const h=x.cell=locW(p,add(p.hL,[0,0.07,0.05]));if(x.rip&&!x.done&&Math.random()<0.5)sparks(h,1,2.5,[1,0.6,0.2]);
  if(!x.done&&T>=0.95){x.done=true;p.hp=p.max;p.drag=Math.min(100,p.drag+6);AU.play('crush');toast('CORE CRUSHED · FULLY HEALED');G.flash=0.04;G.shake=0.5;shock(h,0.05,1.4);pulse(h,7,7,[1,0.45,0.12],0.45);sparks(h,44,8,[1,0.55,0.15]);ring(p.pos[0],p.pos[2],0.4,9,1.2);for(let k=0;k<7;k++)EMB.push({p:h.slice(),v:[rnd(-3,3),rnd(1,4),rnd(-3,3)],t:0})}
  if(T>=1.32){G.ex=null;if(p.state==='crush'){p.state='free';p.drawn=0.9}p.inv=0.5}}
function crushCam(){const x=G.ex,T=x.t,p=P,w=smooth(T/0.2)*(1-smooth((T-1.08)/0.24)),k=smooth((T-0.50)/0.35),b=p.pos,at=(a,s,y)=>[b[0]+x.d[0]*a+x.r[0]*s*x.side,y,b[2]+x.d[2]*a+x.r[2]*s*x.side];
  let e=mix3(at(0.55,2.35,1.45),at(1.25,1.40,1.46),k);const t=mix3(at(0.5,0,1.2),at(0.12,0.05,1.42),k);if(G.shake>0.002){const s=G.shake*0.12;e=add(e,[rnd(-s,s),rnd(-s,s),rnd(-s,s)])}
  G.cam.eye=mix3(G.cam.eye,e,w);G.cam.tgt=mix3(G.cam.tgt,t,w);G.cam.fov=mix(G.cam.fov,0.82,w)}

// ---------- hits ----------
function swPlane(yaw,ro){const f=fwd(yaw),r=rgt(yaw),c=Math.cos(ro),sw=[r[0]*c,Math.sin(ro),r[2]*c];return{sw,n:norm(cross(f,sw))}}
function inArc(p,pos,rad,reach,arc){const dx=pos[0]-p.pos[0],dz=pos[2]-p.pos[2],d=Math.hypot(dx,dz);if(d>reach+rad)return false;return d<1.1||Math.abs(angd(p.yaw,Math.atan2(dx,dz)))<=arc}
function relTok(e){if(e.tok){e.tok=false;G.tokens=Math.max(0,G.tokens-1)}}
function playerStrike(a){const p=P,{sw,n}=swPlane(p.yaw,a.ro),arc=a.wide?2.9:1.3;let hit=0;
  for(const e of EN.slice()){if(e.state==='spawn'||!inArc(p,e.pos,e.rad,a.reach,arc))continue;const pt=[e.pos[0],e.sc*rnd(0.8,1.3),e.pos[2]];hitEnemy(e,a.dmg*p.op.pow,{n,d:dot(n,pt)},sw,pt,a.wide?1.6:1);hit++}
  for(const pl of PIL.slice()){if(!inArc(p,pl.pos,0.45,a.reach,arc))continue;const pt=[pl.pos[0],rnd(0.9,1.9),pl.pos[2]];if(cutPillar(pl,{n,d:dot(n,pt)},sw,pt))hit++}
  for(const s of SHOTS)if(s.from==='e'&&inArc(p,s.p,0.5,a.reach,arc)){reflectShot(s);hit++}
  if(hit){G.hitstop=Math.max(G.hitstop,a.wide?0.07:0.045);G.shake=Math.max(G.shake,a.wide?0.3:0.15)}}
function dashStrike(a,A,B){const p=P,{sw,n}=swPlane(p.yaw,a.ro);let hit=0;
  const near=q=>{const ax=B[0]-A[0],az=B[2]-A[2],l2=ax*ax+az*az;let t=l2>0?((q[0]-A[0])*ax+(q[2]-A[2])*az)/l2:0;t=sat(t);return Math.hypot(q[0]-A[0]-ax*t,q[2]-A[2]-az*t)};
  for(const e of EN.slice()){if(e.state==='spawn'||p.hitSet.has(e)||near(e.pos)>1.7+e.rad)continue;p.hitSet.add(e);const pt=[e.pos[0],e.sc*rnd(0.9,1.25),e.pos[2]];hitEnemy(e,a.dmg*p.op.pow,{n,d:dot(n,pt)},sw,pt,2);hit++}
  for(const pl of PIL.slice()){if(near(pl.pos)>1.6)continue;const pt=[pl.pos[0],rnd(1.0,1.6),pl.pos[2]];if(cutPillar(pl,{n,d:dot(n,pt)},sw,pt))hit++}
  for(const s of SHOTS)if(s.from==='e'&&near(s.p)<1.6){reflectShot(s);hit++}
  if(hit){G.hitstop=Math.max(G.hitstop,0.06);G.shake=Math.max(G.shake,0.32);G.flash=Math.max(G.flash,0.08)}}
function hitEnemy(e,dmg,pl,sw,pt,pw){const p=P,dir=norm([e.pos[0]-p.pos[0],0,e.pos[2]-p.pos[2]]);
  e.hp-=dmg;e.flash=1;const kb=(e.type==='brute'?1.4:5)*Math.min(pw,1.6);e.vel=[dir[0]*kb,0,dir[2]*kb];
  sparks(pt,10+6*pw,7,[1,0.5,0.25]);addCombo();p.drag=Math.min(100,p.drag+0.9*p.op.fg);if(e.target==='core'&&e.type!=='brute')e.target='player';AU.play('hit');
  if(e.hp<=0)killEnemy(e,pl,sw,pt,dir);
  else if((e.type!=='brute'&&!((e.state==='windup'&&e.warn>0.35)||e.state==='strike'))||pw>1.5){relTok(e);e.state='stag';e.t=0;e.stagDur=e.type==='brute'?0.8:0.42}}
function finishEnemy(e,n,pt,sw,exact){const i=EN.indexOf(e);if(i>=0)EN.splice(i,1);relTok(e);G.pieces+=n;G.kills++;if(!G.drg)P.drag=Math.min(100,P.drag+4.5*P.op.fg);
  FLARES.push({a:sub(pt,mul(sw,2.6)),b:add(pt,mul(sw,2.6)),t:0,life:0.2,w:0.05});sparks(pt,26,9,[1,0.3,0.2],sw);AU.play('slice');
  G.shake=Math.max(G.shake,0.28);if(e.type==='brute'){G.slowT=1.1;G.flash=0.25;toast('COLOSSUS DOWN');shock(pt,0.05,1.2)}
  if(exact)for(let k=0;k<3;k++)EMB.push({p:pt.slice(),v:[rnd(-3,3),rnd(3,6),rnd(-3,3)],t:0});
  if(!EN.length&&!G.queue.length&&G.wave>=4&&!G.over)G.slowT=1.8}
function killEnemy(e,pl,sw,pt,dir){const polys=capture(()=>humanoid(e)),bv=mul(dir,e.type==='brute'?1.4:3);let n=sliceWorld(polys,pl,bv,false);
  if(!n)n=sliceWorld(polys,{n:[0,1,0],d:e.sc},bv,false);
  if(!n){spawnGroup(polys,[0,0,0],[0,0,0,1],bv,[rnd(-2,2),0,rnd(-2,2)]);n=1}
  finishEnemy(e,n,pt,sw,false)}
function cutPillar(pl,plane,sw,pt){const n=sliceWorld(capture(()=>drawPillar(pl)),plane,[0,0,0],true);if(!n)return false;
  PIL.splice(PIL.indexOf(pl),1);G.pieces+=n;FLARES.push({a:sub(pt,mul(sw,2.2)),b:add(pt,mul(sw,2.2)),t:0,life:0.18,w:0.045});sparks(pt,18,8,[1,0.35,0.2],sw);AU.play('slice');return true}
function reflectShot(s){s.from='p';let tg=s.own&&EN.includes(s.own)?s.own:nearestEnemy(s.p,40);const to=tg?[tg.pos[0],1.2*tg.sc,tg.pos[2]]:add(s.p,mul(fwd(P.yaw),10));
  s.v=mul(norm(sub(to,s.p)),26);s.life=3;sparks(s.p,10,6,[1,0.6,0.3]);AU.play('block')}
// Zanshin: the cut plane is exactly where the player aimed it. Anything it passes through is split there.
function bladeCut(){const p=P,b=p.blade,{sw,n}=swPlane(p.yaw,b.roll),c=[p.pos[0],1.25+b.h,p.pos[2]],pl={n,d:dot(n,c)};let cuts=0;
  for(const e of EN.slice()){if(e.state==='spawn'||!inArc(p,e.pos,e.rad,3.9,1.15))continue;
    const dir=norm([e.pos[0]-p.pos[0],0,e.pos[2]-p.pos[2]]),pt=[e.pos[0],clamp(c[1],0.3,e.sc*1.7),e.pos[2]];
    if(e.type!=='brute'||e.state==='stag'||e.hp<e.max*0.4){const nn=sliceWorld(capture(()=>humanoid(e)),pl,mul(dir,1.2),false);if(nn){finishEnemy(e,nn,pt,sw,true);addCombo();cuts++}}
    else{e.hp-=16;e.flash=1;sparks(pt,14,8,[1,0.6,0.3]);AU.play('hit');cuts++;if(e.hp<=0)killEnemy(e,{n,d:dot(n,pt)},sw,pt,dir)}}
  for(const g of DEB.slice()){if(g.rad<0.10||!DEB.includes(g))continue;if(!inArc(p,g.pos,g.rad,4.2,1.25))continue;if(DEB.length>120&&g.rad<0.32)continue;if(reslice(g,pl)){G.pieces++;cuts++}}
  for(const q of PIL.slice()){if(!inArc(p,q.pos,0.45,3.9,1.15))continue;if(cutPillar(q,pl,sw,[q.pos[0],clamp(c[1],0.4,2.7),q.pos[2]]))cuts++}
  for(let i=SHOTS.length-1;i>=0;i--){const s=SHOTS[i];if(s.from==='e'&&inArc(p,s.p,0.5,3.9,1.2)){sparks(s.p,10,6,[1,0.6,0.3]);SHOTS.splice(i,1);cuts++}}
  if(cuts){G.cutT=0;const f=fwd(p.yaw),m=[c[0]+f[0]*2,c[1],c[2]+f[2]*2];FLARES.push({a:sub(m,mul(sw,2.8)),b:add(m,mul(sw,2.8)),t:0,life:0.16,w:0.04});G.shake=Math.max(G.shake,0.18);G.flash=Math.max(G.flash,0.1);AU.play('slice')}}
function hurtPlayer(dmg,from,e){const p=P;if(p.state==='dead'||G.over)return'miss';
  if(p.inv>0){if(p.state==='dash'&&!p.evaded){p.evaded=true;toast('EVADE')}return'miss'}
  const facing=Math.abs(angd(p.yaw,Math.atan2(from[0]-p.pos[0],from[2]-p.pos[2])))<1.9,c=[p.pos[0],1.25,p.pos[2]];
  if(p.state==='guard'&&facing&&!p.blade.on){
    if(p.guardT<0.25){G.parries++;p.drag=Math.min(100,p.drag+5);sparks(c,34,11,[1,0.8,0.6]);G.slowT=Math.max(G.slowT,0.4);G.flash=0.3;G.shake=0.3;AU.play('parry');toast('PERFECT PARRY');shock(c,0.045,1.5);pulse(c,16,9,[1,0.7,0.5],0.35);
      ring(p.pos[0],p.pos[2],0.5,14,1);if(e&&EN.includes(e)){relTok(e);e.state='stag';e.t=0;e.stagDur=e.type==='brute'?3:2.2;e.flash=1}return'parry'}
    p.hp-=dmg*0.15;sparks(c,12,6,[1,0.6,0.4]);AU.play('block');G.shake=Math.max(G.shake,0.12);if(p.hp<=0)playerDead();return'block'}
  if(TOUCH)dmg*=0.6; // no guard button on a phone, so hits are softer there
  p.hp-=dmg;p.flash=1;G.hurt=1;G.shake=Math.max(G.shake,0.35);G.combo=0;AU.play('hurt');sparks(c,10,6,[1,0.1,0.15]);
  if(p.hp<=0){playerDead();return'hit'}
  if(!p.blade.on&&!(p.state==='atk'&&p.atk.dash)){p.state='hit';p.t=0}return'hit'}
function playerDead(){const p=P;p.hp=0;exitBlade();p.state='dead';endGame(false,'OPERATOR DOWN')}
function coreDmg(d){if(G.over)return;CORE.hp-=d;CORE.flash=1;G.shake=Math.max(G.shake,0.12);ring(0,0,1.8,9,0.8);
  if(G.rt-G.coreWarn>3.5){toast('CORE UNDER ATTACK');G.coreWarn=G.rt}if(CORE.hp<=0){CORE.hp=0;endGame(false,'DATA CORE DESTROYED')}}

// ====================== ENEMIES ======================
function spawnEnemy(type){const T=ET[type];let pos,tries=0;do{const a=rnd(TAU),r=rnd(13,19.5);pos=[Math.sin(a)*r,0,Math.cos(a)*r]}while(dist2(pos,P.pos)<7&&++tries<12);
  const e={type,T,st:T.st,sc:T.sc,pos,yaw:Math.atan2(-pos[0],-pos[2]),hp:T.hp,max:T.hp,rad:T.rad,state:'spawn',t:0,walk:rnd(6),move:0,flash:0,warn:0,vel:[0,0,0],cd:rnd(0.4,1.8),
    breath:rnd(6),lean:0,crouch:0,twist:0,roll:0,grow:0.02,tok:false,hitDone:false,atk:'slam',stagDur:0.4,strafe:Math.random()<0.5?1:-1,
    target:G.mode==='protect'&&Math.random()<(type==='brute'?0.5:0.55)?'core':'player'};
  poseEnemy(e,0);EN.push(e);AU.play('spawn');ring(pos[0],pos[2],0.3,5,0.8)}
function poseEnemy(e,dt){let pose,lean=0,crouch=0,twist=0,rate=12;const s=e.state;
  if(e.type==='husk'){
    if(s==='windup'){pose={hR:[0.36,1.85,-0.12],wDir:norm([0.1,0.75,-0.65]),hL:[-0.3,1.15,0.3]};crouch=0.12;lean=-0.08;twist=0.4;rate=9}
    else if(s==='strike'){pose={hR:[0.12,0.95,0.72],wDir:norm([-0.1,-0.45,0.88]),hL:[-0.3,0.9,0.1]};lean=0.5;crouch=0.1;twist=-0.4;rate=30}
    else if(s==='stag'){pose={hR:[0.42,0.7,-0.05],wDir:norm([0.4,-0.6,0.3]),hL:[-0.42,0.75,-0.05]};lean=-0.35;crouch=0.18;rate=14}
    else pose={hR:[0.3,1.05,0.28],wDir:norm([0.05,0.55,0.83]),hL:[-0.3,1.0,0.22]}}
  else if(e.type==='lancer'){
    if(s==='stag'){pose={hR:[0.4,0.75,0],wDir:norm([0.3,-0.5,0.6]),hL:[-0.4,0.8,0]};lean=-0.35;crouch=0.18}
    else{pose={hR:[0.24,1.24,0.3],wDir:norm([0,s==='windup'||s==='strike'?-0.02:-0.2,1]),hL:[-0.02,1.2,0.72]};twist=0.25;crouch=s==='windup'?0.1:0}}
  else{const sw=e.atk==='sweep';
    if(s==='windup'){pose=sw?{hR:[0.75,1.2,-0.4],wDir:norm([0.8,0.25,-0.5]),hL:[0.3,1.1,0.2]}:{hR:[0.15,1.95,-0.25],wDir:norm([0,0.72,-0.7]),hL:[-0.1,1.8,-0.1]};crouch=0.12;twist=sw?0.6:0;lean=-0.1;rate=6}
    else if(s==='strike'){pose=sw?{hR:[-0.45,1.0,0.55],wDir:norm([-0.7,-0.1,0.7]),hL:[-0.3,1.0,0.3]}:{hR:[0.1,0.85,0.8],wDir:norm([0,-0.72,0.69]),hL:[-0.1,0.9,0.6]};lean=0.5;crouch=0.2;twist=sw?-0.6:0;rate=26}
    else if(s==='stag'){pose={hR:[0.5,0.7,0.2],wDir:norm([0.3,-0.75,0.5]),hL:[-0.5,0.75,0.1]};lean=0.45;crouch=0.35;rate=8}
    else pose={hR:[0.42,1.15,0.25],wDir:norm([0.25,0.9,0.2]),hL:[-0.4,0.95,0.2]}}
  const k=dt<=0?1:1-Math.exp(-10*dt);e.lean=mix(e.lean,lean,k);e.crouch=mix(e.crouch,crouch,k);e.twist=mix(e.twist,twist,k);setPose(e,pose,dt<=0?0:rate,dt)}
function enemyHit(e,dmg,range,arc){if(e.target==='core'){if(Math.hypot(e.pos[0],e.pos[2])-1.7<range)coreDmg(e.type==='brute'?10:3);return}
  const p=P,dx=p.pos[0]-e.pos[0],dz=p.pos[2]-e.pos[2];if(Math.hypot(dx,dz)<range&&Math.abs(angd(e.yaw,Math.atan2(dx,dz)))<arc)hurtPlayer(dmg,e.pos,e)}
function fire(e){const tc=e.target==='core',p=P,m=e.muz||locW(e,[0.24,1.24,1.6]),to=tc?[0,1.9,0]:[p.pos[0],1.15,p.pos[2]];
  SHOTS.push({p:m.slice(),v:mul(norm(sub(to,m)),13),life:4,from:'e',own:e,r:0});AU.play('shot')}
function updEnemies(dt){const p=P;
  for(const e of EN.slice()){e.t+=dt;e.flash=Math.max(0,e.flash-dt*5);e.breath+=dt*2;e.cd-=dt;
    e.pos[0]+=e.vel[0]*dt;e.pos[2]+=e.vel[2]*dt;const dk=Math.exp(-7*dt);e.vel[0]*=dk;e.vel[2]*=dk;
    const T=e.T,tc=e.target==='core',tp=tc?[0,0,0]:p.pos,tr=tc?1.7:0.45,dx=tp[0]-e.pos[0],dz=tp[2]-e.pos[2],dr=Math.hypot(dx,dz),d=dr-tr,want=Math.atan2(dx,dz);
    const turn=r=>{e.yaw+=clamp(angd(e.yaw,want),-r*dt,r*dt)},rec=()=>{e.state='recover';e.t=0;relTok(e)};
    let mvT=0;const go=(ux,uz,sp)=>{e.pos[0]+=ux*sp*dt;e.pos[2]+=uz*sp*dt;e.walk+=sp*dt*2.2;mvT=Math.max(mvT,sp/T.spd)};
    const ux=dr>1e-3?dx/dr:0,uz=dr>1e-3?dz/dr:1,idle=G.over||(!tc&&p.state==='dead');
    switch(e.state){
      case'spawn':e.grow=Math.max(0.02,smooth(e.t/0.7));if(e.t>0.8){e.state='chase';e.grow=1}break;
      case'stag':e.warn=0;if(e.t>e.stagDur){e.state='chase';e.cd=Math.max(e.cd,0.5)}break;
      case'chase':{turn(5.5);e.warn=0;if(idle)break;
        if(e.type==='lancer'){if(d<7)go(-ux,-uz,T.spd);else if(d>13.5)go(ux,uz,T.spd);go(-uz*e.strafe,ux*e.strafe,T.spd*0.55);
          if(e.cd<=0&&d<21){e.state='windup';e.t=0}if(Math.random()<dt*0.2)e.strafe=-e.strafe}
        else{if(d>T.range*0.78)go(ux,uz,T.spd);
          else if(e.cd<=0&&(tc||G.tokens<G.maxTok)){e.state='windup';e.t=0;if(!tc){G.tokens++;e.tok=true}e.atk=e.type==='brute'&&Math.random()<0.45?'sweep':'slam'}
          else if(!tc)go(-uz*e.strafe,ux*e.strafe,T.spd*0.35)}
      }break;
      case'windup':turn(e.type==='brute'?2.4:4);e.warn=sat(e.t/T.wind);
        if(e.t>=T.wind){e.state='strike';e.t=0;e.hitDone=false;if(e.type==='husk'){const f=fwd(e.yaw);e.vel=[f[0]*7,0,f[2]*7]}if(e.type==='lancer'){fire(e);rec()}}break;
      case'strike':e.warn=1;
        if(e.type==='husk'){if(!e.hitDone&&e.t>=0.1){e.hitDone=true;enemyHit(e,T.dmg,T.range+0.5,1.0)}if(e.t>0.3)rec()}
        else{if(!e.hitDone&&e.t>=0.16){e.hitDone=true;const f=fwd(e.yaw);
            if(e.atk==='sweep'){enemyHit(e,20,T.range+0.7,1.5);sparks([e.pos[0]+f[0]*2.4,1,e.pos[2]+f[2]*2.4],12,7,[1,0.5,0.2])}
            else{const c=[e.pos[0]+f[0]*2.5,0,e.pos[2]+f[2]*2.5];ring(c[0],c[2],0.4,11,1.2);G.shake=Math.max(G.shake,0.4);AU.play('slam');shock([c[0],0.2,c[2]],0.035,1.3);sparks([c[0],0.1,c[2]],24,9,[1,0.5,0.2]);
              if(tc){if(d<3.6)coreDmg(10)}else if(dist2(c,p.pos)<3.3)hurtPlayer(T.dmg,e.pos,e)}}
          if(e.t>0.5)rec()}break;
      case'recover':e.warn=0;if(e.t>T.rec){e.state='chase';e.cd=rnd(T.cd[0],T.cd[1])}break;
    }
    e.move=mix(e.move,mvT,1-Math.exp(-8*dt));clampArena(e.pos,0.6);collideStatics(e.pos,e.rad);poseEnemy(e,dt)}
  for(let i=0;i<EN.length;i++)for(let j=i+1;j<EN.length;j++){const a=EN[i],b=EN[j],dx=b.pos[0]-a.pos[0],dz=b.pos[2]-a.pos[2],d=Math.hypot(dx,dz),m=a.rad+b.rad+0.25;
    if(d<m&&d>1e-4){const k=(m-d)/d*0.5;a.pos[0]-=dx*k;a.pos[2]-=dz*k;b.pos[0]+=dx*k;b.pos[2]+=dz*k}}
  for(const e of EN){const dx=e.pos[0]-p.pos[0],dz=e.pos[2]-p.pos[2],d=Math.hypot(dx,dz),m=e.rad+0.45;if(d<m&&d>1e-4&&p.inv<=0&&p.state!=='dead'){const k=(m-d)/d;e.pos[0]+=dx*k*0.7;e.pos[2]+=dz*k*0.7;p.pos[0]-=dx*k*0.3;p.pos[2]-=dz*k*0.3}}}
function updShots(dt){const p=P;for(let i=SHOTS.length-1;i>=0;i--){const s=SHOTS[i];s.life-=dt;s.r+=dt*9;s.p=add(s.p,mul(s.v,dt));let dead=s.life<=0||Math.hypot(s.p[0],s.p[2])>45;
    if(!dead&&s.from==='e'){
      if(Math.hypot(s.p[0]-p.pos[0],s.p[1]-1.15,s.p[2]-p.pos[2])<0.85){const r=hurtPlayer(10,sub(s.p,mul(s.v,0.1)),null);if(r==='parry'){reflectShot(s);continue}if(r!=='miss')dead=true}
      else if(G.mode==='protect'&&Math.hypot(s.p[0],s.p[2])<1.7&&s.p[1]<3.4){coreDmg(3);dead=true}}
    else if(!dead)for(const e of EN.slice()){if(e.state==='spawn')continue;if(Math.hypot(s.p[0]-e.pos[0],s.p[2]-e.pos[2])<e.rad+0.5&&s.p[1]<2.2*e.sc){const {sw,n}=swPlane(Math.atan2(s.v[0],s.v[2]),rnd(-0.6,0.6)),pt=[e.pos[0],1.15*e.sc,e.pos[2]];
        e.hp-=48;e.flash=1;sparks(pt,16,8,[1,0.6,0.3]);AU.play('hit');addCombo();if(e.hp<=0)killEnemy(e,{n,d:dot(n,pt)},sw,pt,norm([s.v[0],0,s.v[2]]));else{relTok(e);e.state='stag';e.t=0;e.stagDur=0.6}dead=true;break}}
    if(dead){sparks(s.p,6,4,[1,0.5,0.2]);SHOTS.splice(i,1)}}}
function updWaves(dt){if(G.over)return;
  if(G.between>0){G.between-=dt;if(G.between<=0){G.wave++;G.queue=WAVES[G.mode][G.wave].slice();G.spawnT=0.7;G.maxTok=G.wave>=3?4:G.wave>=1?3:2;AU.level=G.wave;
      banner('WAVE 0'+(G.wave+1),G.wave===4?'FINAL WAVE · COLOSSUS INBOUND':G.queue.length+' HOSTILES');AU.play('wave')}return}
  G.spawnT-=dt;if(G.queue.length&&EN.length<(G.wave>=3?6:5)&&G.spawnT<=0){spawnEnemy(G.queue.shift());G.spawnT=0.55}
  if(!G.queue.length&&!EN.length&&G.wave>=0){if(G.wave>=4)endGame(true,'');else{G.between=2.6;P.hp=Math.min(P.max,P.hp+15);banner('WAVE CLEARED','+15 INTEGRITY')}}}
function endGame(won,reason){if(G.over)return;G.over=true;G.won=won;G.reason=reason;G.endT=won?2.6:1.9;G.ctl=false;if(won){G.slowT=1.6;AU.play('win')}else AU.play('lose');AU.zan(false)}

// ====================== WORLD ======================
function buildStatics(){const out=[],prev=emitFn;emitFn=(c,x,y,z,col,tx,tz,ch)=>{out.push(x[0],x[1],x[2],tx,y[0],y[1],y[2],tz,z[0],z[1],z[2],ch,c[0],c[1],c[2],1,col[0],col[1],col[2],col[3])};
  const dk=[0.02,0.02,0.026,-3],dk2=[0.06,0.057,0.066,-2];
  for(let i=0;i<24;i++){const a=i/24*TAU,x=Math.sin(a)*24.2,z=Math.cos(a)*24.2,h=i%2?3.2:5.4;
    abox([x,h/2,z],0.7,h,0.7,dk2,a);abox([x,h+0.07,z],0.82,0.14,0.82,[1,0.06,0.12,2.2],a);abox([x-Math.sin(a)*0.37,h*0.5,z-Math.cos(a)*0.37],0.09,h*0.8,0.04,[1,0.06,0.12,1.4],a)}
  for(let i=0;i<4;i++){const a=i/4*TAU+PI/4,x=Math.sin(a)*29,z=Math.cos(a)*29,rx=Math.cos(a),rz=-Math.sin(a);
    for(const s of[-1,1])abox([x+rx*s*3.2,4.5,z+rz*s*3.2],0.9,9,0.9,dk2,a);
    abox([x,9.3,z],9.4,0.7,1.1,dk2,a);abox([x,8.2,z],7.6,0.4,0.8,dk2,a);abox([x,8.9,z],9.5,0.08,1.16,[1,0.05,0.1,2.4],a)}
  let s=11;const rr=()=>{s=(s*16807)%2147483647;return s/2147483647};
  for(let i=0;i<80;i++){const a=rr()*TAU,r=40+rr()*120,h=6+rr()*rr()*95,w=3+rr()*10,dp=w*(0.6+rr()*0.8),yw=a+rr(),x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(Math.cos(a)>0.9){for(let k=0;k<8;k++)rr();continue}abox([x,h/2,z],w,h,dp,dk,yw);const n=1+Math.floor(rr()*3);for(let k=0;k<n;k++)abox([x,h*(0.2+rr()*0.75),z],w*1.02,0.14+rr()*0.3,dp*1.02,[1,0.05,0.1,0.7+rr()*1.5],yw)}
  emitFn=prev;setStatics(new Float32Array(out))}
const PAR=[0.42,0.42,0.45,-4],PDK=[0.07,0.07,0.085,-2],PGL=[1,0.07,0.12,1.6];
function drawPillar(pl){const x=pl.pos[0],z=pl.pos[2],h=pl.h;
  abox([x,0.12,z],1.25,0.24,1.25,PDK,pl.yaw);abox([x,0.24+h/2,z],0.8,h,0.8,PAR,pl.yaw);abox([x,0.24+h*0.33,z],0.84,0.06,0.84,PGL,pl.yaw);abox([x,0.24+h*0.66,z],0.84,0.06,0.84,PGL,pl.yaw);abox([x,0.29+h,z],0.9,0.1,0.9,PDK,pl.yaw)}
function drawCore(){const t=G.t,f=CORE.flash,hp=CORE.hp/CORE.max,y=2.05+Math.sin(t*1.5)*0.12;
  abox([0,0.3,0],2.5,0.6,2.5,[0.06,0.058,0.07,-2],0);abox([0,0.3,0],2.5,0.6,2.5,[0.06,0.058,0.07,-2],PI/4);abox([0,0.62,0],2.1,0.05,2.1,[1,0.05,0.1,0.55],PI/4);
  rbox([0,y,0],0.85,0.85,0.85,t*0.9,0.9553,[1,0.06+f*0.5,0.1+f*0.5,1.1+f*2.5+Math.sin(t*4)*0.2]);rbox([0,y,0],0.42,1.7,0.42,-t*0.6,0,[1,0.12,0.14,1.5+f*2]);
  for(let i=0;i<24;i++){const a=i/24*TAU+t*0.3,on=i<Math.ceil(hp*24);abox([Math.sin(a)*1.95,1.0,Math.cos(a)*1.95],0.36,0.1,0.08,on?[1,0.06,0.1,1.5]:[0.09,0.02,0.03,0],a)}}
function buildScene(){
  ni=0;trN=0;TRS.length=0;LTS.length=0;SHD.fill(0);RNG.fill(0);let ns=0;const U=[0,1,0];
  const shadow=(x,z,r,s)=>{if(ns<20){SHD[ns*4]=x;SHD[ns*4+1]=z;SHD[ns*4+2]=r;SHD[ns*4+3]=s;ns++}};
  if(G.mode==='protect'&&G.state!=='menu'){drawCore();shadow(0,0,2.7,0.8);light([0,2.1,0],10,[1,0.07,0.13],5+CORE.flash*8)}
  for(const pl of PIL){drawPillar(pl);shadow(pl.pos[0],pl.pos[2],1.15,0.7)}
  if(P){heroPose(P);drawCloth(P);shadow(P.pos[0],P.pos[2],0.95,0.85)}
  for(const e of EN){humanoid(e);shadow(e.pos[0],e.pos[2],0.95*e.sc,0.8*Math.min(1,e.grow));if(e.warn>0.05)light([e.pos[0],1.5*e.sc,e.pos[2]],4.5*e.sc,[1,0.3,0.08],e.warn*3.2)}
  nCast=ni;
  for(let i=0;i<18;i++){const a=i*2.39996+G.t*0.02,r=30+((i*37)%19),h=9+((i*53)%17),sz=1.6+(i%3);
    rbox([Math.sin(a)*r,h+Math.sin(G.t*0.4+i)*0.8,Math.cos(a)*r],sz,sz,sz,G.t*0.15+i,G.t*0.11+i*2,i%4===0?[1,0.05,0.1,1.3]:[0.04,0.04,0.05,-2])}
  for(const s of SNOW){const q=sub(s.p,G.cam.eye),d=dot(q,q);if(d>16)abox(s.p,s.s,s.s,s.s,[s.c[0],s.c[1],s.c[2],s.c[3]*sat((d-16)/60)],s.r)}
  for(const e of EN){
    if(e.state==='spawn')light([e.pos[0],1.6,e.pos[2]],6,[1,0.1,0.12],5*(1-e.t/0.8));if(e.state==='spawn')abox([e.pos[0],7,e.pos[2]],0.14,14,0.14,[1,0.12,0.12,3.5*(1-e.t/0.8)],0);
    if(e.type==='lancer'&&e.state==='windup'&&e.muz){const to=e.target==='core'?[0,1.9,0]:[P.pos[0],1.15,P.pos[2]];seg(e.muz,to,0.022,0.022,U,[1,0.12,0.05,0.6+3*e.warn])}}
  for(const g of DEB){if(ns>=20)break;if(g.rad>0.45&&g.pos[1]<2.5)shadow(g.pos[0],g.pos[2],g.rad*0.9,0.5*g.scale)}
  for(const s of SHOTS){rbox(s.p,0.3,0.3,0.3,s.r,s.r*0.7,s.from==='e'?[1,0.3,0.06,4]:[1,0.9,0.85,4]);rbox(s.p,0.5,0.08,0.08,-s.r,s.r,[1,0.15,0.1,2]);light(s.p,5,[1,0.3,0.12],4)}
  {const z=G.ex?0.36:1,L=0.045*(G.ex?0.4:1);for(const s of SPK){const k=s.l/s.m,w=(0.017*k+0.005)*z;seg(s.p,[s.p[0]-s.v[0]*L,s.p[1]-s.v[1]*L,s.p[2]-s.v[2]*L],w,w,U,[s.c[0],s.c[1],s.c[2],(G.ex?2.6:5)*k])}}
  for(const e of EMB)rbox(e.p,0.11,0.11,0.11,e.t*9,e.t*7,[1,0.75,0.7,5]);
  if(!G.drg)for(const e of EN)if(canCrush(e)&&!(G.ex&&G.ex.rip)){const c=cellPos(e),q=0.10*e.sc*(1+0.18*Math.sin(G.rt*14));rbox(c,q,q,q,G.rt*4,G.rt*3,[1,0.36,0.04,2.6]);light(c,3,[1,0.42,0.1],1.4)}
  if(G.ex&&G.ex.rip&&!G.ex.done&&G.ex.cell){const c=G.ex.cell,q=0.085,s=1+0.1*Math.sin(G.rt*40);rbox(c,q*s,q*1.5,q*s,G.rt*3,0.4,[1,0.34,0.04,2.3]);for(const y of[-1,1])rbox(add(c,[0,y*0.075,0]),0.10,0.022,0.10,G.rt*3,0,[0.25,0.24,0.25,-2]);light(c,4,[1,0.42,0.1],2.6)}
  for(const f of FLARES){const k=1-f.t/f.life;seg(f.a,f.b,f.w*k*(G.ex?0.3:1),f.w*k*(G.ex?0.3:1),U,[1,0.3,0.34,9*k]);light(mix3(f.a,f.b,0.5),7,[1,0.12,0.18],11*k)}
  for(const h of HFL)light(h.p,h.r,h.c,h.i*(1-h.t/h.l));
  if(P&&!P.sheathed&&P.sb&&P.stip)light(mix3(P.sb,P.stip,0.6),6,[1,0.06,0.12],P.state==='atk'||P.blade.slash>=0?6.5:3.2);
  RINGS.forEach((r,i)=>{RNG[i*4]=r.x;RNG[i*4+1]=r.z;RNG[i*4+2]=r.r;RNG[i*4+3]=r.a});
  if(G.drg)light([G.drg.pos[0],1.5,G.drg.pos[2]],22,[1,0.16,0.05],26*(1-DR.dis));drawFire();
  if(P&&P.trail.length>1){let cur=[];const flush=()=>{if(cur.length>=4)strip(cur,0,[3.8,0.2,0.34]);cur=[]};
    for(const s of P.trail){if(s.brk)flush();const a=1-s.age/0.2;cur.push([s.b[0],s.b[1],s.b[2],a,0],[s.t[0],s.t[1],s.t[2],a,1])}flush()}
  if(P&&P.blade.on){const p=P,{sw}=swPlane(p.yaw,p.blade.roll),f=fwd(p.yaw),c=[p.pos[0],1.25+p.blade.h,p.pos[2]];
    const q=(a,b,u,v)=>[c[0]+f[0]*a+sw[0]*b,c[1]+sw[1]*b,c[2]+f[2]*a+sw[2]*b,u,v];strip([q(0.5,-2.3,0,0),q(0.5,2.3,1,0),q(4.4,-2.3,0,1),q(4.4,2.3,1,1)],1,[2.4,0.12,0.2])}
}

// ====================== CAMERA ======================
function updCam(rdt){const p=P,b=G.camBlend=mix(G.camBlend,p.blade.on?1:0,1-Math.exp(-rdt*9));
  if(G.state==='ended'||G.over)G.camYaw+=rdt*0.22;
  else if(p.blade.on)G.camYaw+=angd(G.camYaw,p.yaw)*(1-Math.exp(-rdt*7));
  else{if(G.ctl&&(G.mx||G.my||PAD.rx||PAD.ry)){G.camYaw-=G.mx*0.0026+PAD.rx*2.8*rdt;G.camPit=clamp(G.camPit+G.my*0.0018+PAD.ry*1.3*rdt,-0.12,0.75);G.camMan=2.2}
    const rot=(kd('ArrowLeft')?1:0)-(kd('ArrowRight')?1:0);
    if(rot){G.camYaw+=rot*2.5*rdt;G.camMan=1.5}else{G.camMan-=rdt;
      if(G.camMan<=0){const t=nearestEnemy(p.pos,60);if(t){const d=angd(G.camYaw,Math.atan2(t.pos[0]-p.pos[0],t.pos[2]-p.pos[2])),ex=Math.abs(d)-0.5;if(ex>0)G.camYaw+=Math.sign(d)*Math.min(ex*1.5,2.2)*rdt}}}}
  const cf=fwd(G.camYaw),base=[p.pos[0],0,p.pos[2]];if(!G.camPos)G.camPos=base.slice();G.camPos=mix3(G.camPos,base,1-Math.exp(-rdt*12));const c=G.camPos;
  const tN=[c[0],1.45,c[2]],cp=Math.cos(G.camPit)*5.35,eN=[c[0]-cf[0]*cp,1.45+Math.sin(G.camPit)*5.35,c[2]-cf[2]*cp],f=fwd(p.yaw),r=rgt(p.yaw);
  const tB=[p.pos[0]+f[0]*3,1.1+p.blade.h*0.5,p.pos[2]+f[2]*3],eB=[p.pos[0]-f[0]*2.9+r[0]*1.1,2.35,p.pos[2]-f[2]*2.9+r[2]*1.1];
  let eye=mix3(eN,eB,b);const tgt=mix3(tN,tB,b);
  if(G.shake>0.002){const s=G.shake*0.4;eye=add(eye,[rnd(-s,s),rnd(-s,s),rnd(-s,s)])}
  G.cam.eye=eye;G.cam.tgt=tgt;G.cam.fov=mix(0.98,0.8,b)+G.fovK;G.cam.focus=[c[0]+cf[0]*5,0,c[2]+cf[2]*5]}
function menuCam(){const p=P,a=PI+Math.sin(G.rt*0.3)*0.2,dc=[Math.sin(a),0,Math.cos(a)],narrow=innerWidth<900;
  const eye=[p.pos[0]+dc[0]*(narrow?5.7:4.5),1.3,p.pos[2]+dc[2]*(narrow?5.7:4.5)],tgt=[p.pos[0],narrow?0.75:0.98,p.pos[2]],sr=norm(cross(norm(sub(tgt,eye)),[0,1,0])),o=narrow?0:0.2;
  G.cam.eye=add(eye,mul(sr,o));G.cam.tgt=add(tgt,mul(sr,o));G.cam.fov=0.74;G.cam.focus=[p.pos[0],0,p.pos[2]]}

// ====================== UI / FLOW ======================
const HC={};
function setT(id,v){if(HC[id]!==v){HC[id]=v;$(id).textContent=v}}
function setW(id,f){const v=Math.round(sat(f)*250)/250;if(HC[id]!==v){HC[id]=v;$(id).style.transform='scaleX('+v+')'}}
function setC(id,cls,on){const k=id+'.'+cls;if(HC[k]!==on){HC[k]=on;$(id).classList.toggle(cls,on)}}
const fmtT=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const scoreNow=()=>G.kills*100+Math.min(G.pieces,G.kills*5)*15+G.parries*75+G.maxCombo*25;
function hud(){const p=P;prompt_();setC('tip','on',!G.used&&!G.over&&G.wave<2&&!G.ex&&!G.drg&&!!nearestEnemy(p.pos,6.5));if(TOUCH)touchHud();setW('hpF',p.hp/p.max);setW('dgF',p.drag/100);setC('dgB','rdy',p.drag>=100);setC('hud','cine',!!G.drg);setC('hud','exec',!!G.ex);setC('dgL','hot',p.drag>=100);setT('dgL',p.drag>=100?'DRAGON READY'+(TOUCH?'':' · PRESS R'):'DRAGON '+Math.floor(p.drag)+'%');
  setT('fcL',p.blade.on?'TIME FROZEN · '+(G.pieces-G.frz)+' PIECES':'ZANSHIN · '+(TOUCH?'TAP FREEZE':'HOLD F'));
  setT('wv',Math.max(1,G.wave+1)+'/5');setT('tm',fmtT(G.time));setT('pc',''+G.pieces);setT('sc',''+scoreNow());
  setC('combo','on',G.combo>1);setT('comboN',''+G.combo);setC('angle','on',p.blade.on);setC('zl','on',p.blade.on);setC('hint','off',p.blade.on);
  if(p.blade.on){let d=Math.round(((p.blade.roll*180/PI)%180+180)%180);setT('angN',d+'°')}
  const bz=EN.find(e=>e.type==='brute');setC('boss','on',!!bz);if(bz){const op=bz.state==='stag'||bz.hp<bz.max*0.4;setW('bossF',bz.hp/bz.max);setC('boss','open',op);setT('bossS',op?'ARMOUR OPEN · '+(TOUCH?'FREEZE, THEN SLASH':'HOLD F AND CUT'):'STAGGER IT OR BREAK IT BELOW 40%')}
  if(G.mode==='protect'){setW('coreF',CORE.hp/CORE.max);setC('coreBox','low',CORE.hp<35)}}
// the crush prompt sits on the machine it belongs to
function prompt_(){const e=crushTarget();setC('xp','on',!!e);if(!e)return;const c=G.cam,v=sub(add(cellPos(e),[0,0.55*e.sc,0]),c.eye),f=norm(sub(c.tgt,c.eye)),r=norm(cross(f,[0,1,0])),u=cross(r,f),z=dot(v,f),h=Math.tan(wideFov(c.fov)/2);if(z<0.2){setC('xp','on',false);return}
  $('xp').style.transform='translate(-50%,-100%) translate('+Math.round(clamp(innerWidth/2+dot(v,r)/z/h*innerHeight/2,90,innerWidth-90))+'px,'+Math.round(clamp(innerHeight/2-dot(v,u)/z/h*innerHeight/2,90,innerHeight-120))+'px)'}
function mute(){const on=AU.toggle();$('snd').classList.toggle('off',!on);$('snd').setAttribute('aria-pressed',String(!on));toast(on?'SOUND ON':'SOUND OFF')}
function show(id,on){$(id).classList.toggle('on',on)}
function resetWorld(){for(const g of DEB.slice())killGroup(g);EN.length=0;SHOTS.length=0;SPK.length=0;EMB.length=0;RINGS.length=0;FLARES.length=0;PIL.length=0;
  for(let i=0;i<6;i++){const a=i/6*TAU+PI/6;PIL.push({pos:[Math.sin(a)*13,0,Math.cos(a)*13],yaw:a,h:2.6})}
  P=newPlayer(G.op);CORE.hp=CORE.max;CORE.flash=0;AU.zan(false);
  Object.assign(G,{wave:-1,queue:[],spawnT:0,between:0,over:false,won:false,endT:0,kills:0,pieces:0,combo:0,comboT:0,maxCombo:0,parries:0,time:0,tokens:0,maxTok:2,ts:1,hitstop:0,slowT:0,shake:0,flash:0,hurt:0,camYaw:0,camBlend:0,camMan:0,camPos:null,camPit:0.25,fovK:0,cutT:9,frz:0,used:false,shk:null,drg:null,ex:null});AU.hype=false;HFL.length=0;FIRE.length=0;DR.on=false;HM.rage=0}
function startGame(){if(!G.ready)return;if(G.state==='playing'&&G.time<0.4)return;AU.init();resetWorld();if(G.mode==='protect')P.pos=[0,0,-5.5];mkCloth(P);
  G.state='playing';G.ctl=true;show('menu',false);show('end',false);show('pause',false);show('hud',true);
  setT('opN',HERO);setT('opS',OPS[G.op].name);$('coreBox').style.display=G.mode==='protect'?'block':'none';G.between=1.7;
  banner(G.mode==='attack'?'PURGE':'BASTION',G.mode==='attack'?'CUT DOWN EVERY TRAINING SHELL':'KEEP THE DATA CORE ALIVE');AU.level=0;AU.play('go');AU.intro();if(document.activeElement&&document.activeElement.blur)document.activeElement.blur()}
function toMenu(){ungrab();resetWorld();P.yaw=PI+0.35;mkCloth(P);G.state='menu';G.ctl=false;G.demoT=1;G.demoI=0;show('menu',true);show('end',false);show('pause',false);show('hud',false);AU.level=-1}
// mouse look is optional: click the arena to capture the mouse. If the browser or an embed refuses, keys still do everything.
function grab(){if(TOUCH||G.locked||!canvas.requestPointerLock)return;G.useMouse=true;try{const r=canvas.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(e){}}
function ungrab(){if(document.pointerLockElement)document.exitPointerLock()}
document.addEventListener('pointerlockchange',()=>{G.locked=document.pointerLockElement===canvas;G.mx=G.my=0;if(!G.locked&&G.state==='playing'&&!G.over)setPause(true)});
function setPause(on){if(on&&(G.state!=='playing'||window.__crNoPause))return;G.state=on?'paused':'playing';if(on)ungrab();else if(G.useMouse)grab();show('pause',on);if(AU.ctx)AU.master.gain.value=!AU.on?0:on?0.12:0.5;for(const k in K)K[k]=false;TS.slow=false}
function showEnd(){G.state='ended';ungrab();show('hud',false);show('end',true);let s=scoreNow();
  if(G.won){s+=Math.max(0,Math.round((300-G.time)*8))+Math.round(P.hp/P.max*500);if(G.mode==='protect')s+=Math.round(CORE.hp/CORE.max*600)}
  const r=s-(G.mode==='protect'?700:0);$('rank').textContent=!G.won?'D':r>=8600?'S':r>=7200?'A':r>=5800?'B':'C';
  $('endT').textContent=G.won?'MISSION COMPLETE':G.reason;$('endK').textContent=(G.mode==='attack'?'PURGE':'BASTION')+' · '+HERO+' · '+OPS[G.op].name+' STYLE';
  $('eS').textContent=s;$('eP').textContent=G.pieces;$('eC').textContent=G.maxCombo;$('eT').textContent=fmtT(G.time)}
function setOp(i){if(!SNOW.length)return;G.op=i;[...$('ops').children].forEach((c,k)=>c.classList.toggle('sel',k===i));if(G.state==='menu'){P=newPlayer(i);P.yaw=PI+0.35;mkCloth(P);G.demoT=0.5;G.demoI=0}AU.play('ui')}
function setMode(m){G.mode=m;[...$('modes').children].forEach(c=>c.classList.toggle('sel',c.dataset.m===m));AU.play('ui')}
function buildMenu(){const pip=n=>'<span class="pips">'+[1,2,3,4,5].map(i=>'<i'+(i<=n?' class="f"':'')+'></i>').join('')+'</span>';
  $('ops').innerHTML=OPS.map((o,i)=>'<button class="card" data-i="'+i+'"><div class="nm">'+o.name+'</div><div class="sb">'+o.sub+'</div><div class="st">PWR'+pip(o.stats[0])+'</div><div class="st">SPD'+pip(o.stats[1])+'</div><div class="st">ARM'+pip(o.stats[2])+'</div></button>').join('');
  $('modes').innerHTML='<button class="card" data-m="attack"><div class="nm">ATTACK</div><div class="sb">PURGE. Cut down five waves of training shells.</div></button><button class="card" data-m="protect"><div class="nm">DEFEND</div><div class="sb">BASTION. Keep the data core alive for five waves.</div></button>';
  [...$('ops').children].forEach(c=>c.onclick=()=>{AU.init();setOp(+c.dataset.i);c.blur()});[...$('modes').children].forEach(c=>c.onclick=()=>{AU.init();setMode(c.dataset.m);c.blur()});
  $('go').onclick=e=>{startGame();if(e.detail)grab()};$('bResume').onclick=()=>setPause(false);$('bQuit').onclick=()=>toMenu();$('bRetry').onclick=e=>{startGame();if(e.detail||G.useMouse)grab()};$('bMenu').onclick=()=>toMenu();$('snd').onclick=e=>{AU.init();mute();e.currentTarget.blur()};
  $('hint').innerHTML=[['hold F','freeze time, cut freely'],['W A S D','move'],['J / click','slash ×4'],['K / right click','quick-draw dash'],['L','guard · tap to parry'],['SPACE','dash'],['E','crush a glowing core · full heal'],['R','summon dragon'],['mouse / ← →','camera']].map(h=>'<span><kbd>'+h[0]+'</kbd> '+h[1]+'</span>').join('');
  if(TOUCH)touchUI()}
function onKey(c){if(!G.ready)return;
  if(c==='KeyM'){mute();return}
  if(G.state==='menu'){
    if(c==='ArrowLeft'||c==='KeyA')setOp((G.op+2)%3);else if(c==='ArrowRight'||c==='KeyD')setOp((G.op+1)%3);
    else if(c==='ArrowUp'||c==='ArrowDown'||c==='KeyW'||c==='KeyS')setMode(G.mode==='attack'?'protect':'attack');
    else if(c==='Digit1'||c==='Digit2'||c==='Digit3')setOp(+c.slice(5)-1);
    else if(c==='Enter'||c==='Space')startGame()}
  else if(G.state==='playing'){if(c==='KeyP'||c==='Escape')setPause(true)}
  else if(G.state==='paused'){if(c==='KeyP'||c==='Escape'||c==='Enter')setPause(false);else if(c==='KeyQ')toMenu()}
  else if(G.state==='ended'){if(c==='Enter'||c==='KeyR')startGame();else if(c==='Escape')toMenu()}}
addEventListener('keydown',e=>{const c=e.code;if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(/^(Key|Arrow|Space|Enter|Shift|Digit|Tab)/.test(c)&&!(e.target&&e.target.tagName==='A'))e.preventDefault();
  if(e.repeat)return;K[c]=true;KP[c]=true;AU.init();onKey(c)});
addEventListener('keyup',e=>{K[e.code]=false});
addEventListener('blur',()=>{for(const k in K)K[k]=false;if(G.state==='playing')setPause(true)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.state==='playing')setPause(true)});
canvas.addEventListener('mousedown',e=>{AU.init();if(TOUCH||G.state!=='playing')return;if(!G.locked)grab();K['Mouse'+e.button]=true;KP['Mouse'+e.button]=true;e.preventDefault()});
addEventListener('mousemove',e=>{if(G.locked&&G.state==='playing'){G.mx+=clamp(e.movementX,-160,160);G.my+=clamp(e.movementY,-160,160)}});
addEventListener('mouseup',e=>{K['Mouse'+e.button]=false});
canvas.addEventListener('contextmenu',e=>e.preventDefault());

// ---- phones: one stick, a few buttons. everything feeds the same key codes and stick the desktop uses ----
const wideFov=f=>{const a=innerWidth/innerHeight;return a>=1.15?f:2*Math.atan(Math.tan(f/2)*Math.min(1.75,1.15/a))}; // upright phones see more of the arena
const TS={stick:null,look:null,ox:0,oy:0,lx:0,ly:0,slow:false};
function touchUI(){document.body.classList.add('touch');const st=$('stk'),nub=$('nub'),tc=$('tc'),end=()=>{TS.stick=null;PAD.x=PAD.y=0;st.style.opacity=0};
  tc.addEventListener('pointerdown',e=>{if(G.state!=='playing')return;e.preventDefault();AU.init();
    if(e.clientX<innerWidth*0.5&&TS.stick===null){TS.stick=e.pointerId;TS.ox=e.clientX;TS.oy=e.clientY;st.style.left=e.clientX+'px';st.style.top=e.clientY+'px';st.style.opacity=1;nub.style.transform='none'}
    else if(TS.look===null){TS.look=e.pointerId;TS.lx=e.clientX;TS.ly=e.clientY}});
  addEventListener('pointermove',e=>{if(e.pointerId===TS.stick){let x=(e.clientX-TS.ox)/48,y=(e.clientY-TS.oy)/48;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}PAD.x=l<0.2?0:x;PAD.y=l<0.2?0:y;nub.style.transform='translate('+x*34+'px,'+y*34+'px)'}
    else if(e.pointerId===TS.look&&G.state==='playing'){G.mx+=(e.clientX-TS.lx)*2.2;G.my+=(e.clientY-TS.ly)*1.4;TS.lx=e.clientX;TS.ly=e.clientY}});
  for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(e.pointerId===TS.stick)end();else if(e.pointerId===TS.look)TS.look=null});
  for(const b of tc.querySelectorAll('button'))b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();AU.init();if(G.state!=='playing')return;const k=b.dataset.k;if(k==='KeyF'){TS.slow=!TS.slow;K.KeyF=TS.slow}else KP[k]=true;b.classList.add('dn');setTimeout(()=>b.classList.remove('dn'),110)});
  $('tp').onclick=()=>setPause(true);document.addEventListener('contextmenu',e=>e.preventDefault())}
function touchHud(){const p=P;if(TS.slow&&(G.over||G.ex||G.drg))TS.slow=false;K.KeyF=TS.slow;setC('tF','rdy',true);setC('tF','hold',TS.slow);setT('tSl',p.blade.on?'NEXT':'DODGE');setC('tR','on',p.drag>=100&&!G.drg);setC('tE','on',!!crushTarget())}

// gamepad, standard mapping. Buttons are fed through the same key codes the keyboard uses.
const PMAP={0:'Space',1:'KeyR',2:'KeyJ',3:'KeyK',4:'KeyL',5:'KeyF',6:'KeyE',7:'KeyF',9:'KeyP',12:'ArrowUp',13:'ArrowDown',14:'ArrowLeft',15:'ArrowRight'};
function pollPad(){let g=null;try{const l=navigator.getGamepads?navigator.getGamepads():[];for(const q of l)if(q&&q.connected&&q.mapping==='standard'){g=q;break}}catch(e){}
  if(!g){if(PAD.on){PAD.on=false;PAD.x=PAD.y=PAD.rx=PAD.ry=0;for(const i in PAD.b)if(PAD.b[i]){K[PMAP[i]]=false;PAD.b[i]=false}}return}
  PAD.on=true;const dz=v=>Math.abs(v||0)<0.22?0:v;PAD.x=dz(g.axes[0]);PAD.y=dz(g.axes[1]);PAD.rx=dz(g.axes[2]);PAD.ry=dz(g.axes[3]);
  for(const i in PMAP){const d=!!(g.buttons[i]&&g.buttons[i].pressed);if(d===!!PAD.b[i])continue;PAD.b[i]=d;const c=PMAP[i];K[c]=d;if(d){KP[c]=true;AU.init();onKey(i==='0'&&G.state!=='playing'?'Enter':c)}}}

// ====================== MAIN LOOP ======================
function step(rdt){G.rt+=rdt;
  if(G.state==='menu'){G.t+=rdt;const fix=()=>{P.pos[0]=0;P.pos[2]=-7;P.yaw=PI+0.35};fix();
    if(P.state==='free'){G.demoT-=rdt;if(G.demoT<=0){startAtk(G.demoI,[0,0,0],0);G.demoI=(G.demoI+1)%5;G.demoT=G.demoI===0?5:G.demoI===4?0.7:0}}
    updPlayer(rdt,rdt);fix();updDebris(rdt);updFx(rdt,rdt);menuCam();return}
  let tsT=1;if(G.ex){tsT=0.16;G.ts=Math.min(G.ts,0.4)}else if(P.blade.on){G.cutT+=rdt;tsT=0.002+0.26*Math.exp(-G.cutT*5)} // frozen, apart from the push of each cutelse if(G.slowT>0){tsT=0.22;G.slowT-=rdt}
  G.ts=mix(G.ts,tsT,1-Math.exp(-rdt*14));let dt=rdt*G.ts;if(G.hitstop>0){G.hitstop-=rdt;dt=0}
  G.t+=dt;if(!G.over&&!P.blade.on)G.time+=dt;
  if(G.drg){updPlayer(rdt,rdt);updDragon(rdt);updDebris(dt);updFx(dt,rdt);updFire(rdt);if(G.drg)dragonCam(rdt);else updCam(rdt)}
  else{if(G.ex){updCrush(rdt);dt=G.ex?rdt*G.ts:dt}updPlayer(G.ex?rdt:dt,rdt);if(!P.blade.on){updEnemies(dt);updShots(dt);updWaves(dt)}updDebris(dt);updFx(dt,rdt);updCam(rdt);if(G.ex)crushCam()}
  if(G.over&&G.state==='playing'){G.endT-=rdt;if(G.endT<=0)showEnd()}
  if(G.state==='playing')hud()}
let last=performance.now(),slowF=0;
function frame(now){requestAnimationFrame(frame);const raw=(now-last)/1000;last=now;const rdt=Math.min(0.05,Math.max(0,raw));
  pollPad();if(raw>0.026&&raw<0.25)slowF++;else slowF=Math.max(0,slowF-0.5);if(slowF>70&&QUAL>0.55){QUAL*=0.82;slowF=0;resize()}
  if(G.state!=='paused'){step(rdt);if(G.state!=='menu')G.cam.fov=wideFov(G.cam.fov)}
  buildScene();
  render(G.cam,{shock:G.shk,time:G.rt,slow:G.camBlend,flash:G.flash,hurt:Math.min(1,G.hurt+(P&&P.hp/P.max<0.3&&G.state==='playing'?0.25+0.15*Math.sin(G.rt*6):0))});
  for(const k in KP)KP[k]=false;G.mx=G.my=0}
function boot(){buildMenu();setTimeout(boot2,40)} // let the menu paint first, then sculpt
function boot2(){buildStatics();HM.lo=buildHero(0.0135,0.0075);HM.hi=TOUCH?buildHero(0.0078,0.0042):buildHero(0.0054,0.0031);buildDragon();
  for(let i=0;i<240;i++){const a=rnd(TAU),r=Math.sqrt(Math.random())*27,cr=Math.random()<0.3;SNOW.push({p:[Math.sin(a)*r,rnd(0,17),Math.cos(a)*r],s:rnd(0.03,0.06),f:rnd(0.5,1.3),r:rnd(6),c:cr?[1,0.08,0.14,1.8]:[0.9,0.9,0.95,0.45]})}
  resize();resetWorld();P.yaw=PI+0.35;mkCloth(P);setOp(0);setMode('attack');
  // draw one hidden piece of debris now so the first real cut never waits on a shader
  const w=spawnGroup(capture(()=>abox([0,-9,0],0.1,0.1,0.1,[0,0,0,-3],0)),[0,0,0],[0,0,0,1],[0,0,0],[0,0,0]);if(w){w.life=0.4;w.sleep=true}
  G.ready=true;$('go').classList.remove('wait');$('goT').textContent='DEPLOY';last=performance.now();requestAnimationFrame(frame)}
window.__CR={G,EN,DEB,PIL,get P(){return P},K,KP,startGame,toMenu,setOp,setMode,spawnEnemy};
boot();
