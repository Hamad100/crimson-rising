// ====================== DRAGON: same sculptor, bigger beast. Rises, breathes, burns away ======================
const DR={on:false,mesh:null,B:new Float32Array(19*16),hot:0,dis:1,S:4.7},DTEETH=[0,1,2,3,4].map(i=>0.19+i*0.042);
function dragonSdf(px,y,z){const X=px<0?-px:px,ab=Math.abs;let b=1,h=1,jw=1,a=1,k=0,jt=0,hard=1;
  if(y<1.95&&y>-0.7){b=rc(X,y,z,[0,0.35,-0.03],[0,-0.7,-0.14],0.235,0.25);b=smin(b,el(X,y,z,0,0.56,0.035,0.25,0.3,0.215),0.08);b=smin(b,el(X,y,z,0.2,0.74,-0.03,0.13,0.14,0.13),0.07);b=smin(b,el(X,y,z,0.1,0.62,0.16,0.11,0.13,0.08),0.04);
    b=smin(b,rc(X,y,z,[0,0.78,0.02],[0,1.75,0.04],0.148,0.078),0.06);b=smin(b,rc(X,y,z,[0.055,0.85,0.05],[0.035,1.68,0.06],0.06,0.035),0.03);
    if(z>0.02){const u=y/0.062,f=ab(u-Math.floor(u)-0.5)*0.062,w=0.075+0.05*sat((1.1-y)/0.7);const pl=smax(b-0.013,Math.max(X-w,f-0.0255),0.008);if(pl<b){b=pl;if(X<w)k=2}}
    for(let i=0;i<11;i++){const sy=0.32+i*0.13,zb=sy<0.8?-0.17:mix(-0.125,-0.035,sat((sy-0.8)/0.95)),L=0.17-ab(i-4)*0.008;const sp=rc(X,y,z,[0,sy,zb],[0,sy+0.07,zb-L],0.026,0.003);if(sp<hard)hard=sp;const s2=rc(X,y,z,[0.065,sy+0.05,zb+0.02],[0.095,sy+0.10,zb-L*0.45],0.016,0.002);if(s2<hard)hard=s2}}
  if(y>1.5){h=el(X,y,z,0,1.805,0.07,0.092,0.072,0.12);h=smin(h,el(X,y,z,0,1.785,0.24,0.056,0.044,0.17),0.05);h=smin(h,rc(X,y,z,[0.052,1.852,0.06],[0.036,1.815,0.27],0.022,0.011),0.016);h=smin(h,el(X,y,z,0.024,1.805,0.375,0.017,0.015,0.024),0.014);h=smin(h,el(X,y,z,0.07,1.775,0.05,0.035,0.045,0.07),0.03);h=smax(h,1.742-y-X*0.12+Math.max(0,0.12-z)*0.6,0.012);h=smax(h,-el(X,y,z,0.066,1.822,0.165,0.02,0.012,0.028),0.006);
    for(const[A,B,q,w]of[[[0.058,1.86,0.03],[0.125,1.965,-0.17],0.032,0.021],[[0.125,1.965,-0.17],[0.15,2.005,-0.46],0.021,0.002],[[0.088,1.80,0.0],[0.16,1.80,-0.17],0.022,0.013],[[0.16,1.80,-0.17],[0.19,1.85,-0.32],0.013,0.002],[[0.082,1.755,0.03],[0.145,1.70,-0.11],0.019,0.002],[[0.03,1.862,0.1],[0.036,1.915,0.0],0.013,0.002],[[0.0,1.835,0.33],[0,1.875,0.29],0.013,0.002]]){const d=rc(X,y,z,A,B,q,w);if(d<hard)hard=d}
    for(const tz of DTEETH){const d=rc(X,y,z,[0.045-(tz-0.19)*0.09,1.752,tz],[0.043-(tz-0.19)*0.09,1.752-(tz>0.3?0.045:0.03),tz+0.004],0.008,0.001);if(d<hard)hard=d}
    jw=el(X,y,z,0,1.688,0.2,0.05,0.026,0.17);jw=smin(jw,el(X,y,z,0.045,1.705,0.05,0.032,0.035,0.06),0.025);jw=smax(jw,y-1.704,0.008);for(const tz of DTEETH){const d=rc(X,y,z,[0.038-(tz-0.19)*0.08,1.698,tz-0.01],[0.036-(tz-0.19)*0.08,1.73,tz-0.008],0.007,0.001);if(d<jw){jw=d;jt=1}}}
  if(X>0.2&&y<0.9){a=rc(X,y,z,[0.26,0.70,0.03],[0.44,0.46,0.16],0.088,0.058);a=smin(a,rc(X,y,z,[0.44,0.46,0.16],[0.40,0.12,0.42],0.055,0.036),0.03);a=smin(a,el(X,y,z,0.40,0.09,0.45,0.055,0.038,0.06),0.02);
    for(let i=0;i<4;i++){const fx=0.345+i*0.037,d=rc(X,y,z,[fx,0.085,0.48],[fx+(i-1.5)*0.012,0.075,0.575],0.0195,0.015);a=smin(a,d,0.01);const c=rc(X,y,z,[fx+(i-1.5)*0.012,0.08,0.575],[fx+(i-1.5)*0.016,0.015,0.665],0.015,0.001);if(c<hard)hard=c}const e=rc(X,y,z,[0.46,0.46,0.13],[0.52,0.50,0.0],0.024,0.002);if(e<hard)hard=e}
  const nk=Math.min(smin(b,a,0.05),h);let d=Math.min(nk,jw);if(jw<nk)k=jt;else if(h<b)k=0;if(hard<d){d=hard;k=1}HG.ar=1;HG.ac=k;HG.dj=jw<=Math.min(nk,hard)+1e-6?1:0;HG.da=a<Math.min(b,h)+0.01&&X>0.22;HG.dh=h;HG.db=b;return d}
function dragonWeight(px,y,z){const o=px<0?1:0,X=Math.abs(px);if(HG.dj)return[8,8,0];if(HG.da&&y<0.85){const t=ss(0.52,0.40,y-(z-0.16)*0.4);return X<0.30&&y>0.6?[0,9+o,ss(0.22,0.32,X)]:[9+o,11+o,t]}
  if(HG.dh<HG.db&&y>1.7||(y>1.72&&(z>0.1||X>0.06))||y>1.86)return[7,7,0];if(y<0.8)return[0,0,0];const u=(y-0.8)/0.155,i=Math.min(6,Math.floor(u)),f=u-Math.floor(u),w=ss(0.72,1.28,f);if(f<0.28&&i>0)return[i,i+1,ss(-0.28,0.28,f)];return i+1>6?[6,7,w*0.5]:[i+1,i+2>6?7:i+2,f>0.72?w:0]}
function buildDragon(){const M=newMesh();sculpt(M,TOUCH?0.02:0.0135,[-0.62,-0.6,-0.62],[0.62,2.06,0.76],dragonSdf,dragonWeight,2.6);DR.mesh=uploadMesh(M)}
// wings are rebuilt every frame: finger bones as tapered tubes, membrane sheets hung between them
const WBD=new Float32Array(16000*13);let WBN=0;const WVB=gl.createBuffer(),WVA=gl.createVertexArray();gl.bindVertexArray(WVA);gl.bindBuffer(gl.ARRAY_BUFFER,WVB);gl.bufferData(gl.ARRAY_BUFFER,WBD.byteLength,gl.DYNAMIC_DRAW);skinAttribs();gl.bindVertexArray(null);
function wingV(q,n,k,u,v){if(WBN>=16000)return;WBD.set([q[0],q[1],q[2],n[0],n[1],n[2],1,k,u,v,13,13,0],WBN*13);WBN++}
function tube(A,B,ra,rb,k){const y=norm(sub(B,A)),x=norm(cross(y,Math.abs(y[1])<0.9?[0,1,0]:[1,0,0])),z=cross(x,y),n=7,p=(i,e)=>{const a=i/n*TAU,d=add(mul(x,Math.cos(a)),mul(z,Math.sin(a)));return[add(e?B:A,mul(d,e?rb:ra)),d]};
  for(let i=0;i<n;i++){const a=p(i,0),b=p(i+1,0),c=p(i+1,1),d=p(i,1);for(const q of[a,c,b,a,d,c])wingV(q[0],q[1],k,1,-5)}}
function sheet(fn,nu,nv){const P=[];for(let i=0;i<=nu;i++){P.push([]);for(let j=0;j<=nv;j++)P[i].push(fn(i/nu,j/nv))}
  const N=P.map((c,i)=>c.map((q,j)=>norm(cross(sub(P[Math.min(nu,i+1)][j],P[Math.max(0,i-1)][j]),sub(P[i][Math.min(nv,j+1)],P[i][Math.max(0,j-1)])))));
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const Q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>[P[a][b],N[a][b],a/nu,b/nv]);for(const t of[0,1,2,0,2,3]){const q=Q[t];wingV(q[0],q[1],3,q[2],q[3])}for(const t of[0,2,1,0,3,2]){const q=Q[t];wingV(q[0],mul(q[1],-1),3,q[2],q[3])}}}
function poseDragon(d){const S=DR.S,cy=Math.cos(d.yaw),sy=Math.sin(d.yaw),W=q=>[d.pos[0]+(-cy*q[0]+sy*q[2])*S,d.pos[1]+q[1]*S,d.pos[2]+(sy*q[0]+cy*q[2])*S],T=d.t,br=Math.sin(T*2.2)*0.03;
  const set=(b,o,x,y,z,ob)=>{const e=b*16,t=[0,1,2].map(i=>o[i]-x[i]*ob[0]-y[i]*ob[1]-z[i]*ob[2]);[x,y,z].forEach((c,j)=>{DR.B[e+j*4]=(-cy*c[0]+sy*c[2])*S;DR.B[e+j*4+1]=c[1]*S;DR.B[e+j*4+2]=(sy*c[0]+cy*c[2])*S;DR.B[e+j*4+3]=0});const w=W(t);DR.B[e+12]=w[0];DR.B[e+13]=w[1];DR.B[e+14]=w[2];DR.B[e+15]=1};
  const F=(th,ph,rl=0)=>{const y=[Math.sin(th)*Math.sin(ph),Math.cos(th),Math.sin(th)*Math.cos(ph)],x=[Math.cos(ph),0,-Math.sin(ph)];return[x,y,cross(x,y)]};
  set(0,[0,br*0.5,0],...F(0.04+br*0.4,0),[0,0,0]);
  let o=[0,0.8+br*0.5,0.03+0.8*0.04];const C=d.neck;for(let i=0;i<6;i++){const f=F(mix(C.a,C.b,i/5)+Math.sin(T*2.6-i*0.7)*0.05,C.yaw*(i+1)/7);set(1+i,o,...f,[0,0.8+i*0.155,0.03]);o=add(o,mul(f[1],0.155))}
  const H=F(C.head,C.yaw);set(7,o,...H,[0,1.73,0.03]);const at=q=>add(o,add(mul(H[0],q[0]),add(mul(H[1],q[1]-1.73),mul(H[2],q[2]-0.03)))),J=F(C.head+C.jaw,C.yaw);set(8,at([0,1.725,0.04]),...J,[0,1.725,0.04]);
  for(const s of[1,-1]){const i=s>0?0:1,u=F(d.arm*0.5+br,s*0.05),sh=[s*0.26,0.70,0.03],el_=[s*0.44,0.46,0.16];set(9+i,sh,...u,sh);const eo=add(sh,add(mul(u[0],el_[0]-sh[0]),add(mul(u[1],el_[1]-sh[1]),mul(u[2],el_[2]-sh[2]))));set(11+i,eo,...F(d.arm*0.9,s*0.1),el_)}
  DR.B.set(ID4,13*16);d.mouth=W(at([0,1.715,0.36]));d.dir=norm(sub(W(at([0,1.70,1.3])),W(at([0,1.715,0.3]))));
  // wings
  WBN=0;const u=d.wing,fl=Math.sin(T*3.4)*0.10*u+d.flap;
  for(const s of[1,-1]){const P=(x,y,z)=>{const ax=x*mix(0.18,1,u);return W([s*(0.17+ax*Math.cos(fl*0.7)),y*mix(0.55,1,u)+0.82*(1-mix(0.55,1,u))+ax*Math.sin(fl)*0.75,z-(1-u)*0.12-ax*0.10])};
    const sh=P(0,0.86,-0.10),eb=P(0.42,1.22,-0.24),wr=P(0.80,1.72,-0.16),tips=[P(1.55,2.42,-0.2),P(2.02,1.62,-0.34),P(1.86,0.72,-0.46),P(1.24,0.04,-0.50)],bd=P(0.02,0.12,-0.2),kn=(a,b,l)=>add(mix3(a,b,0.5),mul([0,1,0],l*S));
    tube(sh,eb,0.085*S,0.055*S,0);tube(eb,wr,0.055*S,0.034*S,0);tube(wr,add(wr,mul(norm(sub(wr,eb)),0.17*S)),0.022*S,0.002*S,1);
    const fing=tips.map((t,i)=>{const m=kn(wr,t,0.07-i*0.012);tube(wr,m,0.026*S,0.017*S,0);tube(m,t,0.017*S,0.004*S,0);return v=>{const a=mix3(wr,m,v),b=mix3(m,t,v);return mix3(a,b,v)}});
    const back=v=>mix3(mix3(eb,sh,sat(v*1.2)),bd,v*v);const EDG=[...fing];for(let i=0;i<3;i++)sheet((a,v)=>{const q=mix3(EDG[i](a),EDG[i+1](a),v),k=Math.sin(v*PI);return add(mix3(q,wr,0.20*k*a*a),mul(d.back,0.10*S*k*a))},12,7);
    sheet((a,v)=>{const p0=mix3(wr,eb,v),q=mix3(tips[3],bd,v),k=Math.sin(v*PI);return add(mix3(p0,mix3(q,p0,0.24*k),a),mul(d.back,0.09*S*k*a))},12,8)}
  gl.bindBuffer(gl.ARRAY_BUFFER,WVB);gl.bufferSubData(gl.ARRAY_BUFFER,0,WBD,0,WBN*13)}
const FS_DRG=`#version 300 es
${LIGHTING}
in vec3 vW;in vec3 vN;in vec4 vM;in vec3 vL;flat in int vK;uniform float uRefl;uniform float uHot;uniform float uDis;uniform float uTime;out vec4 o;
float h31(vec3 p){p=fract(p*0.3183+0.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
vec3 h33(vec3 p){return vec3(h31(p),h31(p+19.1),h31(p+47.7));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){
  if(uRefl>0.5&&vW.y<0.0)discard;
  float dn=n3(vW*1.7)*0.65+n3(vW*5.1)*0.35,de=dn-uDis*1.15+0.02;if(de<0.0)discard;
  vec3 N=normalize(vN),V=normalize(uCam-vW),p=vL;float k=vM.y,ao=1.0,metal=0.15,rough=0.46,em=0.0,hgt=0.0;vec3 base=vec3(0.026,0.021,0.024),gl=vec3(1.0,0.085,0.03);
  float tb=step(vM.w,-4.0)*step(k,2.5);p=mix(p,p*0.213,tb);float hot=0.28+uHot*0.85+0.10*sin(uTime*5.0);
  if(k>2.5){float u=vM.z,v=vM.w;float vein=n3(vec3(u*9.0,v*13.0,1.0))*0.6+n3(vec3(u*22.0,v*34.0,4.0))*0.4;base=mix(vec3(0.10,0.004,0.008),vec3(0.24,0.010,0.014),vein);base*=0.20+0.34*smoothstep(0.0,0.35,u);rough=0.6;metal=0.0;
    float ribs=smoothstep(0.10,0.0,abs(fract(v*3.0+0.5)-0.5))*0.35;base*=1.0-ribs;em=smoothstep(0.95,1.0,u)*0.40+0.035*vein*hot;}
  else{ao=vM.z;
    if(k<0.5||k>1.5){vec3 q=p*vec3(17.0,13.0,17.0)*(p.y>1.71&&tb<0.5?1.25:1.0);vec3 ip=floor(q),fp=fract(q);float f1=9.0,f2=9.0;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(x,y,z);vec3 r=g+h33(ip+g)*0.8-fp;float d=dot(r,r);if(d<f1){f2=f1;f1=d;}else if(d<f2)f2=d;}
      f1=sqrt(f1);f2=sqrt(f2);float cr=smoothstep(0.085,0.015,f2-f1);if(k>1.5){cr*=0.35;base=vec3(0.055,0.035,0.036);}
      hgt=-f1*0.05-cr*0.02;base*=0.7+0.7*h31(floor(q+f1));float reg=smoothstep(0.40,0.80,n3(p*3.1+vec3(0,-uTime*0.25,0)))*1.1+0.10;
      em=cr*reg*hot;if(k>1.5){float u=p.y/0.062,s=abs(fract(u)-0.5);em+=smoothstep(0.455,0.5,s)*hot*0.9;}}
    else{base=mix(vec3(0.05,0.032,0.03),vec3(0.22,0.17,0.14),n3(p*vec3(30.0,60.0,30.0)));rough=0.35;}
    if(p.y>1.7&&int(vK)==1){float X=abs(p.x);float e=length(vec3(X-0.066,(p.y-1.8205)*1.7,(p.z-0.168)*0.62));em+=smoothstep(0.019,0.009,e)*5.0;em+=smoothstep(0.05,0.0,length(vec2(p.x,(p.y-1.72)*2.0)))*step(p.z,0.33)*smoothstep(0.05,0.2,p.z)*uHot*3.0*step(0.0,-abs(N.y)+1.0);}
  }
  vec3 dx=dFdx(vW),dy=dFdy(vW);float hx=dFdx(hgt),hy=dFdy(hgt);vec3 r1=cross(dy,N),r2=cross(N,dx);float det=dot(dx,r1);N=normalize(abs(det)*N-sign(det)*(hx*r1+hy*r2)*2.2+1e-12);if(dot(N,V)<0.0)N=normalize(N-V*dot(N,V)*1.02);
  vec3 alb=base*(1.0-metal*0.8),F0=mix(vec3(0.045),base+0.05,metal);float nv=max(dot(N,V),0.0);
  float nl=max(dot(N,LK),0.0);nl=mix(nl,smoothstep(0.10,0.2,nl)*0.5+smoothstep(0.48,0.58,nl)*0.5,0.6);
  vec3 col=(alb+F0*spec(N,V,LK,rough))*vec3(1.0,0.9,0.86)*2.2*nl*ao+alb*vec3(0.26,0.19,0.2)*ao;
  col+=(alb+F0*spec(N,V,normalize(vec3(-0.5,0.2,0.85)),rough))*vec3(1.0,0.09,0.12)*max(dot(N,vec3(-0.497,0.199,0.845)),0.0)*1.3;
  col+=env(reflect(-V,N),rough)*(F0+0.35*pow(1.0-nv,5.0))*ao;
  col+=(alb*2.5+0.02)*vec3(1.0,0.16,0.05)*max(0.0,0.35-N.y*0.65)*smoothstep(12.0,0.0,vW.y)*0.9;
  col+=smoothstep(0.62,0.80,1.0-nv)*vec3(1.0,0.07,0.05)*0.34*(k>2.5?0.3:1.0);
  col+=points(vW,N,V,alb,F0,rough)*0.7+gl*em*2.4;
  col+=vec3(1.0,0.28,0.06)*smoothstep(0.09,0.0,de)*5.0*step(0.01,uDis);
  float fog=1.0-exp(-length(uCam-vW)*uFogK*0.6);col=mix(col,fogc(V),fog);if(uRefl>0.5)col*=0.6*exp(-vW.y*0.16);
  o=vec4(max(col,0.0),1.0);
}`;
const PDR=prog(VS_SKIN,FS_DRG);
function dragonGeo(){gl.bindVertexArray(DR.mesh.vao);gl.drawElements(gl.TRIANGLES,DR.mesh.n,gl.UNSIGNED_INT,0);gl.bindVertexArray(WVA);gl.drawArrays(gl.TRIANGLES,0,WBN)}
function drawDragon(VP,refl,cam){gl.useProgram(PDR.p);gl.uniformMatrix4fv(PDR.u.uVP,false,VP);setLit(PDR,cam,refl);gl.uniformMatrix4fv(PDR.u.uB,false,DR.B);gl.uniform1f(PDR.u.uHot,DR.hot);gl.uniform1f(PDR.u.uDis,DR.dis);gl.uniform1f(PDR.u.uTime,G.rt);dragonGeo()}
function shadowDragon(){if(DR.dis>0.5)return;gl.useProgram(PSK.p);gl.uniformMatrix4fv(PSK.u.uVP,false,SMAT);gl.uniformMatrix4fv(PSK.u.uB,false,DR.B);dragonGeo()}

// ---- the summon: 1.5 s hero shot, 1.5 s of fire, then gone ----
const FIRE=[],DT={rise:1.15,fire:1.6,end:3.0,gone:3.9};
function summon(){const p=P;if(G.drg||p.drag<100||G.over||G.ex||p.state==='dead'||!DR.mesh)return;exitBlade();let c=[0,0,0],n=0;for(const e of EN){c=add(c,e.pos);n++}
  const f=n?norm(sub([c[0]/n,0,c[2]/n],[p.pos[0],0,p.pos[2]])):fwd(G.camYaw),yaw=Math.atan2(f[0],f[2]);p.drag=0;p.yaw=yaw;p.state='summon';p.t=0;p.trailBrk=true;G.ctl=false;G.tokens=0;for(const e of EN){relTok(e);e.warn=0}SHOTS.length=0;
  G.drg={t:0,yaw,f,pos:[p.pos[0]-f[0]*8.2,-10,p.pos[2]-f[2]*8.2],back:mul(f,-1),neck:{a:0,b:0,yaw:0,head:0,jaw:0},wing:0,flap:0,arm:0,lit:false,roar:false,hit:new Set()};DR.on=true;DR.dis=0;DR.hot=0.2;
  G.flash=0.1;G.shake=0.5;banner('RISE','THE DRAGON ANSWERS');AU.play('summon');AU.hype=true;for(let i=0;i<3;i++)ring(G.drg.pos[0],G.drg.pos[2],1+i*2,7,1.6)}
function updDragon(rdt){const d=G.drg,T=d.t+=rdt,p=P,N=d.neck,rs=smooth(T/DT.rise),ro=smooth((T-0.75)/0.3)*(1-smooth((T-1.35)/0.25)),fi=smooth((T-DT.fire+0.12)/0.15)*(1-smooth((T-DT.end+0.15)/0.2)),out=sat((T-DT.end)/(DT.gone-DT.end-0.1));
  d.pos[1]=mix(-10,-0.2,1-Math.pow(1-rs,2.2));d.wing=smooth((T-0.35)/0.65)*(1-0.35*smooth(out*1.2));d.flap=mix(-0.35,0.12,smooth((T-0.5)/0.5))+0.18*ro;d.arm=-0.5*ro+0.15*fi;
  const sw=mix(-1.05,1.05,smooth((T-DT.fire)/(DT.end-DT.fire-0.15)));N.a=mix(-0.42,0.10,fi)-0.12*ro;N.b=mix(0.95,0.95,fi)-0.75*ro;N.yaw=sw*fi*0.95+(1-fi)*0.12*Math.sin(T*2);N.head=mix(0.25,0.50,fi)-0.75*ro;N.jaw=0.50*Math.max(ro,fi)+0.05;
  DR.hot=Math.max(ro*1.1,fi*1.3,0.25);DR.dis=out;HM.rage=1-out;if(p.state==='summon')p.inv=1;
  if(!d.roar&&T>0.85){d.roar=true;AU.play('roar');G.shake=1.1;G.flash=0.06;shock(d.mouth||[0,8,0],0.06,1.1);for(const e of EN){e.state='stag';e.t=0;e.stagDur=9}}
  if(ro>0.3)G.shake=Math.max(G.shake,0.35);
  if(!d.lit&&T>DT.fire){d.lit=true;AU.play('fire')}
  if(fi>0.4&&d.mouth){G.shake=Math.max(G.shake,0.3);for(let i=0;i<7;i++){if(FIRE.length>330)FIRE.shift();const v=add(mul(d.dir,rnd(21,30)),[rnd(-2.2,2.2),rnd(-2.2,1.4),rnd(-2.2,2.2)]);FIRE.push({p:add(d.mouth,mul(d.dir,rnd(0,1.5))),v,t:0,l:rnd(0.55,1.05),s:rnd(0.5,0.9),r:rnd(TAU)})}
    for(const e of EN.slice()){const a=angd(d.yaw,Math.atan2(e.pos[0]-d.pos[0],e.pos[2]-d.pos[2]));if(sw>=a-0.12)burn(e)}
    for(const q of PIL.slice()){const a=angd(d.yaw,Math.atan2(q.pos[0]-d.pos[0],q.pos[2]-d.pos[2]));if(Math.abs(a)<1.05&&sw>=a){const ro_=rnd(-0.7,0.7),{sw:w,n}=swPlane(d.yaw+a,ro_),pt=[q.pos[0],rnd(0.8,1.9),q.pos[2]];cutPillar(q,{n,d:dot(n,pt)},w,pt)}}}
  if(T>DT.end-0.1)for(const e of EN.slice())burn(e);
  if(out>0&&out<0.9)for(let i=0;i<4;i++){const q=[d.pos[0]+rnd(-6,6),rnd(1,11),d.pos[2]+rnd(-3,3)];SPK.push({p:q,v:[rnd(-1,1),rnd(2,6),rnd(-1,1)],l:1,m:1,c:[1,0.3,0.08]});if(SPK.length>900)SPK.shift()}
  poseDragon(d);
  if(T>=DT.gone){G.drg=null;DR.on=false;AU.hype=false;HM.rage=0;FIRE.length=0;if(p.state==='summon'){p.state='free';p.drawn=0.3}if(!G.over)G.ctl=true;G.camYaw=d.yaw;G.camPos=null;G.camMan=1;for(const k in K)K[k]=false}}
function burn(e){const a=Math.atan2(e.pos[0]-G.drg.pos[0],e.pos[2]-G.drg.pos[2]),{sw,n}=swPlane(a,rnd(-0.9,0.9)),pt=[e.pos[0],e.sc*rnd(0.7,1.3),e.pos[2]];pulse(pt,14,9,[1,0.4,0.1],0.4);addCombo();e.hp=0;killEnemy(e,{n,d:dot(n,pt)},sw,pt,[Math.sin(a),0,Math.cos(a)])}
function updFire(dt){for(let i=FIRE.length-1;i>=0;i--){const f=FIRE[i];f.t+=dt;if(f.t>f.l){FIRE.splice(i,1);continue}const k=Math.exp(-1.1*dt);f.v=mul(f.v,k);f.v[1]+=2.2*dt;f.p=add(f.p,mul(f.v,dt));if(f.p[1]<0.25){f.p[1]=0.25;f.v[1]=Math.abs(f.v[1])*0.25+0.8;f.v[0]*=0.9;f.v[2]*=0.9}}}
// camera-facing flame quads, one batch. age rides along in the integer part of u
function drawFire(){if(!FIRE.length)return;const e=G.cam.eye,f=norm(sub(G.cam.tgt,e)),r=norm(cross(f,[0,1,0])),u=cross(r,f),s0=trN;
  for(const q of FIRE){if(trN+6>TRMAX)break;const k=q.t/q.l,z=q.s*(0.5+k*3.1),a=q.r+q.t*2,c=Math.cos(a)*z,s=Math.sin(a)*z,X=add(mul(r,c),mul(u,s)),Y=add(mul(r,-s),mul(u,c)),kk=Math.floor(k*60)*2,V=(x,y)=>[q.p[0]+X[0]*x+Y[0]*y,q.p[1]+X[1]*x+Y[1]*y,q.p[2]+X[2]*x+Y[2]*y,kk+0.5+x*0.49,0.5+y*0.49];
    for(const w of[V(-1,-1),V(1,-1),V(1,1),V(-1,-1),V(1,1),V(-1,1)]){TRD.set(w,trN*5);trN++}}
  TRS.push({s:s0,n:trN-s0,mode:2,col:[1,1,1],tri:true});for(let i=0;i<FIRE.length;i+=60)light(FIRE[i].p,14,[1,0.35,0.08],16)}
function dragonCam(rdt){const d=G.drg,T=d.t,p=P,f=d.f,r=rgt(d.yaw),b=[p.pos[0],0,p.pos[2]],at=(a,s,y)=>[b[0]+f[0]*a+r[0]*s,y,b[2]+f[2]*a+r[2]*s];
  const k1=smooth(T/1.5),k3=smooth((T-DT.end+0.1)/0.7),A={e:at(mix(3.6,5.6,k1),mix(1.5,0.9,k1),mix(1.0,0.7,k1)),t:at(-1.6,0,mix(1.5,3.9,smooth((T-0.2)/0.7))),f:1.08},B={e:at(mix(-1.5,0.5,sat((T-1.5)/1.5)),mix(12.5,11.5,sat((T-1.5)/1.5)),5.4),t:at(3.2,-1.5,2.6),f:1.12},C={e:at(-5.18,0,2.77),t:at(0,0,1.45),f:0.98};
  let q=T<DT.fire-0.12?A:{e:mix3(B.e,C.e,k3),t:mix3(B.t,C.t,k3),f:mix(B.f,C.f,k3)};let e=q.e;if(G.shake>0.002){const s=G.shake*0.22;e=add(e,[rnd(-s,s),rnd(-s,s),rnd(-s,s)])}G.cam.eye=e;G.cam.tgt=q.t;G.cam.fov=q.f;G.cam.focus=T<DT.fire-0.12?at(-3,0,0):at(3,0,0);G.camBlend=0}
