// ====================== HERO: sculpted from distance fields at load, then skinned on the GPU ======================
// The body is one smooth surface. Armour plates are the same surface pushed outward inside a region, so they fit the muscles under them.
const HARM=[0.33,0.31],HLEG=[0.452,0.43],HS=[0.185,1.50,-0.01],HK=[0.112,0.51,0.02],HA=[0.12,0.085,-0.02];
const APOLE=s=>[s*0.6,-0.7,-0.5],LPOLE=s=>[s*0.12,0,1];
const [HE,HW]=ik(HS,[0.535,0.975,0.05],HARM[0],HARM[1],APOLE(1)),HDU=norm(sub(HE,HS)),HDF=norm(sub(HW,HE));
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*0.25},smax=(a,b,k)=>-smin(-a,-b,k),ss=(a,b,x)=>smooth((x-a)/(b-a));
function el(x,y,z,cx,cy,cz,a,b,c){x=(x-cx)/a;y=(y-cy)/b;z=(z-cz)/c;const k0=Math.sqrt(x*x+y*y+z*z);x/=a;y/=b;z/=c;const k1=Math.sqrt(x*x+y*y+z*z);return k1<1e-6?-Math.min(a,b,c):k0*(k0-1)/k1}
function rc(x,y,z,A,B,ra,rb){const bx=B[0]-A[0],by=B[1]-A[1],bz=B[2]-A[2];x-=A[0];y-=A[1];z-=A[2];let t=(x*bx+y*by+z*bz)/(bx*bx+by*by+bz*bz);t=t<0?0:t>1?1:t;x-=bx*t;y-=by*t;z-=bz*t;return Math.sqrt(x*x+y*y+z*z)-ra-(rb-ra)*t}
const HHZ=norm(sub([0,0,1],mul(HDF,HDF[2]))),HHX=cross(HDF,HHZ),HPC=add(HW,mul(HDF,0.052)); // right fist: grip runs along HHZ
const HAIR=[];for(let b=0;b<7;b++)for(let c=0;c<7;c++){const z=0.058-b*0.022,x=(c-3)*0.0185+(b&1?0.006:-0.003),q=1-(x/0.078)**2-((z+0.014)/0.098)**2;if(q<=0.03)continue;const y=1.768+0.085*Math.sqrt(q),j=Math.sin(x*310+z*170),j2=Math.sin(x*170-z*330),f=sat((z+0.03)/0.08),r=[x,y-0.010,z+0.004],m=[x*1.05+0.003+j*0.004,y+mix(0.004,0.015,f)+j2*0.003,z-0.010-0.010*(1-f)];
  HAIR.push([r,m,0.0125,0.0085],[m,[m[0]+0.012+x*0.14+j*0.006,m[1]+mix(-0.003,0.009,f)+j*0.003,m[2]-0.034-j2*0.006],0.0085,0.0008])} // swept back
// signed regions on the head: metal jaw and hairline. the shader paints the same shapes per pixel
const jawR=(X,y,z)=>Math.max(y-1.6635-Math.max(0,X-0.020)*1.16,-0.004-z-Math.max(0,1.70-y)*0.30,1.628+Math.max(0,0.05-z)*0.44-y,Math.min(X-0.0665,y-1.700)),hairR=(y,z)=>1.812-Math.max(0,0.07-z)*0.36-y;
const HG={t:1,a:1,l:1,h:1,ar:0,ac:0,pd:0,ts:0};
function heroSdf(px,y,z){
  const X=px<0?-px:px,left=px<0;let t=1,a=1,l=1,h=1,ar=1,ac=0,pd=0,ts=0;
  const plate=(b,th,r,c)=>{const p=smax(b-th,r,0.009);if(p<ar){ar=p;ac=c||0;pd=0;ts=0;return true}return false},solid=(d,c)=>{if(d<ar){ar=d;ac=c||0;pd=0;ts=0;return true}return false},ab=Math.abs;
  if(y>0.8&&y<1.72&&X<0.34){
    t=el(X,y,z,0,0.985,-0.004,0.137,0.105,0.1);t=smin(t,el(X,y,z,0,1.12,0.002,0.106,0.15,0.08),0.05);t=smin(t,el(X,y,z,0,1.355,-0.012,0.148,0.19,0.108),0.05);
    t=smin(t,el(X,y,z,0.074,1.415,0.058,0.085,0.062,0.043),0.018);                                   // chest
    t=smin(t,rc(X,y,z,[0.142,1.43,-0.05],[0.078,1.17,-0.042],0.052,0.024),0.022);                       // lats, the V of the back
    for(let i=0;i<3;i++)t=smin(t,rc(X,y,z,[0.142-i*0.004,1.335-i*0.042,0.012],[0.108-i*0.004,1.31-i*0.044,0.066],0.015,0.010),0.008); // serratus
    t=smin(t,rc(X,y,z,[0.106,1.19,0.03],[0.078,1.02,0.062],0.032,0.022),0.018);                         // obliques
    t=smin(t,rc(X,y,z,[0,1.61,-0.034],[0.155,1.527,-0.024],0.04,0.038),0.035);t=smin(t,rc(X,y,z,[0.012,1.50,0.062],[0.15,1.525,0.022],0.014,0.013),0.012); // traps, collarbone
    t=smin(t,rc(X,y,z,[0.032,1.45,-0.085],[0.03,1.08,-0.07],0.026,0.022),0.016);                        // spinal muscles
    t=smin(t,rc(X,y,z,[0.085,1.44,-0.085],[0.12,1.36,-0.075],0.03,0.022),0.016);                         // shoulder blade
    t=smin(t,el(X,y,z,0.07,0.945,-0.058,0.076,0.086,0.066),0.022);t=smin(t,rc(X,y,z,[0,1.53,-0.02],[0,1.68,0],0.05,0.047),0.025);t=smin(t,rc(X,y,z,[0.046,1.67,-0.018],[0.012,1.525,0.044],0.014,0.011),0.012); // glutes, neck
    for(let i=0;i<4;i++)t=smin(t,el(X,y,z,0.031-i*0.0015,1.262-i*0.052,0.071-i*0.003,0.029,0.0245,0.019),0.007)}
  if(y>0.76&&y<1.66&&X>0.06){
    const S=HS,E=HE,W=HW,at=(k,x,y_,z_)=>[S[0]+HDU[0]*k+x,S[1]+HDU[1]*k+y_,S[2]+z_],af=(k,x,y_,z_)=>[E[0]+HDF[0]*k+x,E[1]+HDF[1]*k+y_,E[2]+HDF[2]*k+z_];
    a=rc(X,y,z,S,E,0.043,0.034);
    a=smin(a,rc(X,y,z,at(-0.012,0.014,0.006,0.026),at(0.125,0.026,0.018,0.012),0.046,0.018),0.014);a=smin(a,rc(X,y,z,at(-0.012,0.018,0.008,-0.026),at(0.125,0.028,0.02,-0.012),0.046,0.018),0.014); // deltoid heads
    a=smin(a,rc(X,y,z,at(0.12,-0.008,-0.006,0.02),at(0.245,-0.004,-0.003,0.018),0.036,0.03),0.012);a=smin(a,rc(X,y,z,at(0.10,0.012,0.008,-0.03),at(0.225,0.008,0.006,-0.026),0.034,0.028),0.012); // biceps, triceps
    a=smin(a,rc(X,y,z,E,W,0.033,0.024),0.02);a=smin(a,rc(X,y,z,af(0.0,0.014,0.01,0.004),af(0.17,0.006,0.004,0.004),0.035,0.02),0.014);a=smin(a,rc(X,y,z,af(0.02,-0.014,-0.01,-0.004),af(0.18,-0.004,-0.002,0),0.033,0.019),0.014); // forearm
    const qx=X-HPC[0],qy=y-HPC[1],qz=z-HPC[2],hx=qx*HHX[0]+qy*HHX[1]+qz*HHX[2],hy=qx*HDF[0]+qy*HDF[1]+qz*HDF[2],hz=qx*HHZ[0]+qy*HHZ[1]+qz*HHZ[2];
    if(hx*hx+hy*hy+hz*hz<0.02){let f=el(hx,hy,hz,0,-0.012,0,0.034,0.04,0.041);for(let i=0;i<4;i++)f=smin(f,el(hx,hy,hz,0.004,0.008-ab(i-1.5)*0.003,-0.033+i*0.022,0.039,0.034,0.0125),0.005);f=smin(f,rc(hx,hy,hz,[-0.03,-0.012,0.03],[-0.026,0.026,0.012],0.013,0.011),0.006);a=smin(a,f,0.016);
      solid(smax(f-0.007,Math.max(0.012-hx,ab(hz)-0.036,hy-0.014,-0.05-hy),0.006),0)}}
  if(y<1.08&&X<0.3){
    l=rc(X,y,z,[0.092,0.96,0],HK,0.072,0.042);
    l=smin(l,rc(X,y,z,[0.138,0.9,0.02],[0.139,0.62,0.028],0.05,0.028),0.016);l=smin(l,rc(X,y,z,[0.1,0.88,0.045],[0.112,0.62,0.048],0.045,0.026),0.014);l=smin(l,el(X,y,z,0.087,0.605,0.034,0.03,0.055,0.034),0.014); // quads, teardrop above the knee
    l=smin(l,rc(X,y,z,[0.095,0.88,-0.035],[0.108,0.6,-0.026],0.052,0.03),0.016);l=smin(l,el(X,y,z,0.112,0.512,0.022,0.04,0.045,0.04),0.016); // hamstring, knee
    l=smin(l,rc(X,y,z,HK,HA,0.036,0.027),0.02);l=smin(l,el(X,y,z,0.134,0.40,-0.028,0.033,0.09,0.038),0.012);l=smin(l,el(X,y,z,0.099,0.385,-0.03,0.033,0.1,0.039),0.012);l=smin(l,rc(X,y,z,[0.12,0.28,-0.046],[0.12,0.1,-0.05],0.014,0.013),0.014); // calf, achilles
    let f=rc(X,y,z,[0.121,0.052,-0.045],[0.126,0.028,0.105],0.039,0.03);f=smin(f,el(X,y,z,0.127,0.024,0.112,0.04,0.026,0.062),0.02);f=smin(f,rc(X,y,z,[0.121,0.1,-0.018],[0.124,0.05,0.075],0.036,0.026),0.022);f=smax(f,0.003-y,0.005);f=smax(f,-rc(X,y,z,[0.112,0.062,0.105],[0.114,0.016,0.2],0.003,0.005),0.006);l=smin(l,f,0.018)}
  const tb=smin(t,l,0.03);
  if(y>1.45&&X<0.2){
    h=el(X,y,z,0,1.772,-0.014,0.071,0.087,0.091);h=smin(h,el(X,y,z,0,1.714,0.02,0.053,0.075,0.061),0.03);
    h=smin(h,rc(X,y,z,[0.049,1.682,0.008],[0.018,1.648,0.062],0.017,0.018),0.018);h=smin(h,el(X,y,z,0,1.643,0.07,0.024,0.017,0.018),0.014);h=smin(h,rc(X,y,z,[0.054,1.722,0.032],[0.036,1.713,0.064],0.012,0.012),0.014); // jaw, chin, cheekbones
    h=smin(h,rc(X,y,z,[0.008,1.754,0.0795],[0.047,1.757,0.056],0.0068,0.0066),0.014);h=smax(h,-el(X,y,z,0.0305,1.7365,0.0885,0.0185,0.0085,0.0165),0.010);h=smin(h,el(X,y,z,0.0300,1.7370,0.0560,0.0160,0.0105,0.0128),0.004); // brow, sockets, eyes
    h=smin(h,rc(X,y,z,[0,1.752,0.081],[0,1.713,0.101],0.0055,0.0078),0.009);h=smin(h,el(X,y,z,0.0082,1.7088,0.0900,0.0052,0.0042,0.0075),0.006);h=smin(h,rc(X,y,z,[0,1.6808,0.0835],[0.0155,1.6800,0.0760],0.0038,0.0026),0.004);h=smin(h,rc(X,y,z,[0,1.6715,0.0825],[0.0135,1.6745,0.0760],0.0050,0.0030),0.004); // nose, lips
    h=smin(h,smax(el(X,y,z,0.0725,1.730,-0.010,0.0085,0.0235,0.0140),-el(X,y,z,0.0820,1.732,-0.006,0.0072,0.0150,0.0078),0.004),0.006);            // ear
    const hb=h;h=hb-0.0085*ss(0.004,-0.022,hairR(y,z));const h0=h;if(y>1.77)for(let i=0;i<HAIR.length;i++){const q=HAIR[i];h=smin(h,rc(px,y,z,q[0],q[1],q[2],q[3]),0.009)}
    if(h<ar){ar=h;ac=h<h0-0.0015?-2:-3;pd=0;ts=0}
    const jr=jawR(X,y,z),jt=0.0048-0.0022*ss(0.0016,0.0004,ab(jr+0.0085))-0.0020*ss(0.0016,0.0004,ab(X-0.0165-(1.655-y)*0.25))*(z>0.03&&y<1.655?1:0);solid(smax(hb-jt,jr,0.0022),0);h=Math.min(h,ar); // metal jaw, with cut seams
    const rad=Math.sqrt(X*X+(z+0.008)*(z+0.008)),fw=z/(rad+1e-6);
    solid(smax(ab(rad-0.082-(y-1.55)*0.42-Math.max(0,-z)*0.05)-0.0055,Math.max(y-1.628+Math.max(0,z)*0.7,1.515-y,0.046+(1.6-y)*0.1-X-Math.max(0,-z)*4),0.005),-1); // standing collar
    const an=Math.atan2(px,z),yc=1.527-0.052*Math.max(0,fw)**2,rr=0.078+0.028*Math.max(0,fw)**2,bead=0.0016*Math.sin(an*58);solid(Math.sqrt((rad-rr)*(rad-rr)+(y-yc)*(y-yc))-0.0062-bead,3)} // gold chain
  if(t<0.09){
    {const f=smax(smin(t,el(X,y,z,0,1.38,0.03,0.118,0.115,0.082),0.03),z*0.94+X*0.34-0.113,0.03);   // chest plate, one piece with a centre ridge
      plate(f,0.012,Math.max(1.292+X*0.30-y,y-1.496-0.16*X+Math.max(0,0.06-X)*0.5,X-0.15,0.0-z),0);
      for(let i=0;i<3;i++){const yc=1.262-i*0.037+X*0.30;plate(f,0.0125-i*0.0022,Math.max(ab(y-yc)-0.0205,X-0.136+i*0.004,-0.03-z),0)}}
    plate(tb,0.0085,ab(y-1.035)-0.021,4);solid(smax(smax(ab(X)-0.027,ab(y-1.035)-0.021,0.004),ab(z-0.108)-0.012,0.004),0)}
  // trench coat: sleeves, back and open front, cut from the body underneath and pushed out with folds
  if(Math.min(t,a)<0.1&&y>0.86&&y<1.62){const tw=(X-HW[0])*HDF[0]+(y-HW[1])*HDF[1]+(z-HW[2])*HDF[2],te=(X-HE[0])*HDF[0]+(y-HE[1])*HDF[1]+(z-HE[2])*HDF[2],arm=a<t+0.012&&X>0.15;
    const cr=1-ab(Math.sin(te*30+z*26+X*8)),cr2=1-ab(Math.sin(X*17+y*7+z*9)),fold=arm?-0.0034*cr*cr*cr*cr*Math.exp(-te*te*55):-0.0035*cr2**5*ss(1.42,1.10,y),op=0.052+Math.max(0,y-1.06)*0.115;
    const slv=X>0.13?smin(rc(X,y,z,HS,HE,0.069,0.0555),rc(X,y,z,HE,HW,0.0555,0.047),0.02):1,bk=el(X,y,z,0,1.33,-0.018,0.166,0.36,0.119);
    const cb=smin(Math.min(smin(t-0.0145,bk,0.05),0.5),Math.min(a-0.008,slv),0.05)-fold,rg=Math.max(arm?tw-0.012:-1,arm?-1:0.985-y,y-1.585,arm||z<-0.03?-1:op-X);solid(smax(cb,rg,0.006),-1);
    if(!arm)solid(smax(cb-0.0075,Math.max(ab(X-op-0.024-(y-1.3)*0.05)-0.024+Math.max(0,1.30-y)*0.5,y-1.5,1.17-y,-z,0.0045-ab(y-1.445+(X-op)*0.55)),0.004),-1);  // lapels
    if(arm){solid(smax(cb-0.006,ab(tw+0.036)-0.030,0.004),-1);solid(smax(cb-0.0085,ab(tw+0.066)-0.0035,0.003),1)}}                                                                        // cuffs
  if(l<0.1&&y<1.03){const c=X-0.112,ac_=ab(c),c1=1-ab(Math.sin(y*26+X*22-z*16)),fo=0.0045*c1**4*(0.35+Math.exp(-((y-0.60)**2)*60)),lg=smin(smin(tb,l,0.02)-0.0095,rc(X,y,z,[0.105,0.90,0.002],[0.114,0.50,0.012],0.089,0.056),0.03);
    solid(smax(lg+fo,Math.max(y-1.02,0.385-y),0.006),5);                                                                                          // trousers, tucked into the boots
    solid(smax(smax(el(X,y,z,0.1125,0.52,0.044,0.05,0.078,0.046),z*0.8+ac_*0.62-0.083,0.008),Math.max(-z+0.012),0.006),0);                       // knee guard
    solid(smax(rc(X,y,z,[0.115,0.42,-0.006],[0.121,0.14,-0.022],0.066,0.050),Math.max(0.165+ac_*0.6-y,y-0.432+ac_*0.8,0.010-z),0.006),0);                                                                          // shin guard
    solid(smax(smin(l-0.0125,rc(X,y,z,[0.115,0.42,-0.012],[0.121,0.14,-0.03],0.060,0.041),0.02),Math.max(y-0.418,0.0-y),0.007),4);solid(smax(smin(l-0.0165,rc(X,y,z,[0.115,0.42,-0.012],[0.121,0.14,-0.03],0.064,0.045),0.02),ab(y-0.408)-0.010,0.004),4);plate(l,0.0155,Math.max(y-0.022,-0.12-z),4);plate(l,0.0145,Math.max(0.105-z,y-0.07),4);for(const q of[0.115,0.185,0.262])plate(smin(l,rc(X,y,z,[0.115,0.42,-0.012],[0.121,0.14,-0.03],0.0475,0.0285),0.02),0.0165,ab(y-q-z*0.12)-0.009,4)} // boots, sole, toe cap, straps
  const body=Math.min(smin(tb,a,0.032),1);HG.t=t;HG.a=a;HG.l=l;HG.h=h;HG.ar=sat(0.5+(body-ar)/0.006);HG.ac=ac;HG.pd=pd;HG.ts=ts;return smin(body,ar,0.005)}
// two bones and a blend weight for a point on the surface (bones: see heroFrames)
function heroWeight(px,y,z){const X=Math.abs(px),o=px<0?1:0,g=HG,dq=(a,d)=>(X-a[0])*d[0]+(y-a[1])*d[1]+(z-a[2])*d[2];
  if(y>1.64)return[3,3,0];if(g.pd)return[2,4+o,0.55];
  if(g.a<g.t+0.03&&X>0.13&&g.a<g.l){const w=dq(HW,HDF),e=dq(HE,HDF),s=dq(HS,HDU);if(e>0.15)return[6+o,8+o,ss(-0.012,0.03,w)];if(s>0.17)return[4+o,6+o,ss(-0.045,0.045,e)];return[2,4+o,ss(-0.03,0.022,g.t-g.a)*ss(-0.05,0.06,s)]}
  if(y<1.0){if(y<0.25)return[12+o,14+o,ss(0.13,0.075,y)];if(y<0.7)return[10+o,12+o,ss(HK[1]+0.05,HK[1]-0.045,y)];return[0,10+o,ss(1.0,0.87,y)*ss(0,0.04,X)]}
  if(y<1.18)return[0,1,ss(1.06,1.14,y)];if(y<1.45)return[1,2,ss(1.22,1.33,y)];return[2,3,ss(1.57,1.63,y)]}
const HM={hi:null,lo:null};
const newMesh=()=>({V:[],I:[],P3:[],N3:[],nv:0});
const triIn=({I,P3,N3})=>(a,b,c)=>{const n=cross(sub(P3[b],P3[a]),sub(P3[c],P3[a]));if(dot(n,add(N3[a],add(N3[b],N3[c])))>0)I.push(a,c,b);else I.push(a,b,c)};
function sculpt(M,h,lo,hi,sdf,wt,u=1){
  const[x0,y0,z0]=lo,B=8,bx=Math.ceil((hi[0]-x0)/h/B),by=Math.ceil((hi[1]-y0)/h/B),bz=Math.ceil((hi[2]-z0)/h/B),lim=h*B*0.87+0.03*u,nx=bx*B,ny=by*B,nz=bz*B,F=new Float32Array(nx*ny*nz).fill(1),id=(i,j,k)=>i+nx*(j+ny*k),live=[],heroSdf=sdf;
  for(let c=0;c<bz;c++)for(let b=0;b<by;b++)for(let a=0;a<bx;a++){const m=(B-1)/2,d=heroSdf(x0+(a*B+m)*h,y0+(b*B+m)*h,z0+(c*B+m)*h);if(d>lim||d<-lim){if(d<0)for(let k=0;k<B;k++)for(let j=0;j<B;j++){const s=id(a*B,b*B+j,c*B+k);F.fill(-1,s,s+B)}continue}
    live.push([a,b,c]);for(let k=0;k<B;k++)for(let j=0;j<B;j++)for(let i=0;i<B;i++)F[id(a*B+i,b*B+j,c*B+k)]=heroSdf(x0+(a*B+i)*h,y0+(b*B+j)*h,z0+(c*B+k)*h)}
  const VI=new Int32Array(nx*ny*nz).fill(-1),{V,I,P3,N3}=M,ED=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],v=new Float32Array(8);let nv=M.nv;
  const grad=(x,y,z)=>{const e=Math.min(0.0022*u,h*0.4);return norm([heroSdf(x+e,y,z)-heroSdf(x-e,y,z),heroSdf(x,y+e,z)-heroSdf(x,y-e,z),heroSdf(x,y,z+e)-heroSdf(x,y,z-e)])};
  for(const[a,b,c]of live)for(let k=c*B;k<c*B+B&&k<nz-1;k++)for(let j=b*B;j<b*B+B&&j<ny-1;j++)for(let i=a*B;i<a*B+B&&i<nx-1;i++){
    let m=0;for(let q=0;q<8;q++){v[q]=F[id(i+(q&1),j+(q>>1&1),k+(q>>2))];if(v[q]<0)m|=1<<q}if(m===0||m===255)continue;
    let sx=0,sy=0,sz=0,n=0;for(const[p,q]of ED){if((v[p]<0)===(v[q]<0))continue;const t=v[p]/(v[p]-v[q]);sx+=(p&1)+((q&1)-(p&1))*t;sy+=(p>>1&1)+((q>>1&1)-(p>>1&1))*t;sz+=(p>>2)+((q>>2)-(p>>2))*t;n++}
    let x=x0+(i+sx/n)*h,y=y0+(j+sy/n)*h,z=z0+(k+sz/n)*h;const g=grad(x,y,z),d0=clamp(heroSdf(x,y,z),-0.7*h,0.7*h);x-=g[0]*d0;y-=g[1]*d0;z-=g[2]*d0;
    heroSdf(x,y,z);const w=wt(x,y,z),ar=HG.ar,ac=HG.ac,k1=0.014*u,k2=0.05*u,k3=0.009*u,o1=sat(heroSdf(x+g[0]*k1,y+g[1]*k1,z+g[2]*k1)/k1),o2=sat(heroSdf(x+g[0]*k2,y+g[1]*k2,z+g[2]*k2)/k2),wr=sat((heroSdf(x-g[0]*k3,y-g[1]*k3,z-g[2]*k3)+0.0078*u)/(0.0045*u));
    V.push(x,y,z,g[0],g[1],g[2],ar,ac,0.25+0.75*(0.5*o1+0.5*o2),wr,w[0],w[1],w[2]);P3.push([x,y,z]);N3.push(g);VI[id(i,j,k)]=nv++}
  // local space is mirrored when it goes to world space, so faces are wound the other way round here
  const tri=triIn(M);
  const quad=(a,b,c,d)=>{if(a<0||b<0||c<0||d<0)return;if(dot(sub(P3[a],P3[c]),sub(P3[a],P3[c]))<dot(sub(P3[b],P3[d]),sub(P3[b],P3[d]))){tri(a,b,c);tri(a,c,d)}else{tri(a,b,d);tri(b,c,d)}};
  for(const[a,b,c]of live)for(let k=Math.max(1,c*B);k<c*B+B&&k<nz-1;k++)for(let j=Math.max(1,b*B);j<b*B+B&&j<ny-1;j++)for(let i=Math.max(1,a*B);i<a*B+B&&i<nx-1;i++){const s=F[id(i,j,k)]<0,G=(p,q,r)=>VI[id(p,q,r)];
    if(s!==F[id(i+1,j,k)]<0)quad(G(i,j-1,k-1),G(i,j,k-1),G(i,j,k),G(i,j-1,k));if(s!==F[id(i,j+1,k)]<0)quad(G(i-1,j,k-1),G(i,j,k-1),G(i,j,k),G(i-1,j,k));if(s!==F[id(i,j,k+1)]<0)quad(G(i-1,j-1,k),G(i,j-1,k),G(i,j,k),G(i-1,j,k))}
  M.nv=nv}
function uploadMesh(M){const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(M.V),gl.STATIC_DRAW);skinAttribs();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(M.I),gl.STATIC_DRAW);gl.bindVertexArray(null);return{vao,n:M.I.length,verts:M.nv}}
function skinAttribs(){[[0,3,0],[1,3,12],[2,4,24],[3,3,40]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,52,o)})}
function buildHero(hb,hh){const M=newMesh();sculpt(M,hb,[-0.7,-0.02,-0.2],[0.7,1.632,0.27],heroSdf,heroWeight);sculpt(M,hh,[-0.115,1.585,-0.135],[0.115,1.925,0.135],heroSdf,heroWeight);
  const{V,I,P3,N3}=M,tri=triIn(M);let nv=M.nv;
  // lofted parts: katana and scabbard. rows of rings; every facet keeps its own normals so edges stay crisp
  const loft=(rings,kind,bone,flat)=>{const m=rings[0].length;for(let r=0;r<rings.length-1;r++)for(let i=0;i<m;i++){const i2=(i+1)%m,q=[rings[r][i],rings[r][i2],rings[r+1][i2],rings[r+1][i]];const cen=mul(rings[r].reduce(add),1/m),cen2=mul(rings[r+1].reduce(add),1/m);
      let fn=cross(sub(q[2],q[0]),sub(q[3],q[1]));if(len(fn)<1e-10)continue;fn=norm(fn);if(dot(fn,sub(mul(add(q[0],q[2]),0.5),mul(add(cen,cen2),0.5)))<0)fn=mul(fn,-1);const b0=nv;
      q.forEach((p,t)=>{const n=flat?fn:norm(add(mul(norm(sub(p,t<2?cen:cen2)),1),mul(fn,0.4)));V.push(p[0],p[1],p[2],n[0],n[1],n[2],1,typeof kind==='function'?kind(i,r):kind,1,flat?0.15:0,bone,bone,0);P3.push(p);N3.push(n);nv++});tri(b0,b0+1,b0+2);tri(b0,b0+2,b0+3)}};
  const cv=t=>0.055*4*t*(1-t),ring=(y,rx,rz,ox,n=14)=>Array.from({length:n},(_,i)=>[ox+Math.cos(i/n*TAU)*rx,y,Math.sin(i/n*TAU)*rz]);
  const bl=[];for(let i=0;i<=26;i++){const t=i/26,tp=t>0.9?Math.sqrt(Math.max(0,1-(t-0.9)/0.1)):1,w=mix(0.036,0.027,t)*Math.max(tp,0.02),th=mix(0.0078,0.0058,t)*Math.max(tp,0.05),o=cv(t)-(1-tp)*0.012;bl.push([[o+w*0.5,0.12+1.34*t,0],[o+w*0.16,0.12+1.34*t,th*0.36],[o-w*0.18,0.12+1.34*t,th*0.5],[o-w*0.5,0.12+1.34*t,th*0.28],[o-w*0.5,0.12+1.34*t,-th*0.28],[o-w*0.18,0.12+1.34*t,-th*0.5],[o+w*0.16,0.12+1.34*t,-th*0.36]])}
  loft(bl,i=>i===0||i===6?3:2,17,true);
  loft([ring(0.1,0.001,0.001,0,18),ring(0.1,0.04,0.034,0,18),ring(0.103,0.043,0.037,0,18),ring(0.108,0.043,0.037,0,18),ring(0.111,0.04,0.034,0,18),ring(0.111,0.001,0.001,0,18)],0,16,true);loft([ring(0.108,0.02,0.012,0),ring(0.142,0.019,0.0095,0)],0,17);
  const hd=[];for(let i=0;i<=12;i++){const t=i/12;hd.push(ring(mix(-0.225,0.1,t),0.0175-0.003*Math.sin(t*PI),0.0135-0.002*Math.sin(t*PI),0))}loft(hd,4,16);loft([ring(-0.248,0.001,0.001,0),ring(-0.246,0.014,0.011,0),ring(-0.225,0.0195,0.0155,0),ring(-0.215,0.0195,0.0155,0)],0,16);
  const sc=[];for(let i=0;i<=22;i++){const t=i/22;sc.push(ring(1.36*t,mix(0.0245,0.02,t),mix(0.0155,0.013,t),cv(t)*0.9))}loft(sc,0,18);loft([ring(1.36,0.021,0.014,0),ring(1.385,0.017,0.011,0),ring(1.388,0.001,0.001,0)],0,18);
  for(const[a,b]of[[0,0.07],[0.2,0.225],[0.4,0.425],[1.22,1.36]])loft([a,a+0.004,b-0.004,b].map((y,i)=>ring(y,mix(0.0245,0.02,y/1.36)+(i%3?0.0045:0.001),mix(0.0155,0.013,y/1.36)+(i%3?0.0045:0.001),cv(y/1.36)*0.9)),a===0?1:0,18,true);
  M.nv=nv;return uploadMesh(M)}

// ---- skeleton ----
const NB=19,HB=new Float32Array(NB*16);
function axes(tw,ln,rl){const y=norm([Math.sin(rl),Math.cos(ln)*Math.cos(rl),Math.sin(ln)]),x=norm(cross(y,[Math.sin(tw),0,Math.cos(tw)]));return[x,y,cross(x,y)]}
const frm=(o,y,hint)=>{const x=norm(cross(y,hint));return[o,x,y,cross(x,y)]};
// 0 pelvis 1 waist 2 chest 3 head | 4,5 upper arm 6,7 forearm 8,9 hand | 10,11 thigh 12,13 shin 14,15 foot | 16 hilt 17 blade 18 scabbard. even = right
function heroFrames(j){const fr=[],at=(o,A,x,y,z)=>add(o,add(mul(A[0],x),add(mul(A[1],y),mul(A[2],z)))),B=(o,A)=>[o,A[0],A[1],A[2]];
  const Ap=axes(j.tw*0.25,j.ln*0.3,j.rl*0.3),Aw=axes(j.tw*0.6,j.ln*0.7,j.rl*0.7),Ac=axes(j.tw,j.ln,j.rl),Ah=axes(j.tw*0.45+(j.hy||0),j.ln*0.3+(j.hn||0),j.rl*0.4);
  const H=[0,j.y,0],w=at(H,Ap,0,0.1,0),c=at(w,Aw,0,0.17,0),n=at(c,Ac,0,0.33,0);fr[0]=B(H,Ap);fr[1]=B(w,Aw);fr[2]=B(c,Ac);fr[3]=B(n,Ah);
  for(const s of[1,-1]){const o=s>0?0:1,T=j.h[o];let S=at(c,Ac,s*HS[0],0.23,HS[2]);const d=sub(T,S),L=len(d),ex=Math.min(Math.max(0,L-0.56),0.075);S=add(S,mul(d,ex/(L||1)));
    const pl=APOLE(s),[E,W]=ik(S,T,HARM[0],HARM[1],pl),u=norm(sub(E,S)),f=norm(sub(W,E)),dn=norm(sub(W,S)),pp=norm(sub(pl,mul(dn,dot(pl,dn))));fr[4+o]=frm(S,u,pp);fr[6+o]=frm(E,f,pp);
    const g=j.g[o];let y=sub(f,mul(g,dot(f,g)));if(len(y)<0.35)y=add(y,mul(sub([0,-1,0],mul(g,-g[1])),0.35-len(y)));y=norm(y);const x=cross(y,g);fr[8+o]=[W,x,y,g];
    const hip=at(H,Ap,s*0.095,-0.04,0),lp=LPOLE(s),[K,A]=ik(hip,j.f[o],HLEG[0],HLEG[1],lp),ld=norm(sub(A,hip)),kp=norm(sub(lp,mul(ld,dot(lp,ld))));fr[10+o]=frm(hip,norm(sub(K,hip)),kp);fr[12+o]=frm(K,norm(sub(A,K)),kp);
    const p=j.p[o],yw=s*0.12;fr[14+o]=[A,[Math.cos(yw),0,-Math.sin(yw)],[Math.sin(yw)*Math.sin(p),Math.cos(p),Math.cos(yw)*Math.sin(p)],[Math.sin(yw)*Math.cos(p),-Math.sin(p),Math.cos(yw)*Math.cos(p)]]}
  return fr}
let HBIND=null;
function heroPose(o){
  if(!HBIND){const m=q=>[-q[0],q[1],q[2]];HBIND=heroFrames({y:1,tw:0,ln:0,rl:0,h:[HW,m(HW)],g:[HHZ,m(HHZ)],f:[HA,m(HA)],p:[0,0]});for(const i of[14,15])HBIND[i]=[HBIND[i][0],[1,0,0],[0,1,0],[0,0,1]]}
  const mv=o.move||0,ph=o.walk||0,ln=(o.lean||0)+mv*0.22,wl=o.wDir,pn=o.pn||[1,0,0],wy=1-(o.crouch||0)-0.035+Math.cos(ph*2)*0.03*mv+Math.sin(o.breath||0)*0.004;
  const f=[],p=[];for(const s of[1,-1]){const pp=ph+(s>0?PI:0),lf=Math.max(0,Math.cos(pp)),z=mix(s>0?-0.15:0.17,Math.sin(pp)*0.46,mv);f.push([s*mix(0.155,0.1,mv),HA[1]+lf*0.22*mv,z-0.02]);p.push((lf*0.7-Math.max(0,-Math.sin(pp))*0.45*(1-lf))*-mv+(mv<0.5?0:0))}
  const M=[-0.2,0.89-(o.crouch||0),0.2],rel=sub(o.hL,o.hR),off=len(sub(rel,mul(wl,dot(rel,wl))));const gl_=off<0.07?wl:o.sheathed?SHEA_D:norm([0.25,-0.35,0.9]);
  const br=Math.sin(o.breath||0)*0.012,fr=heroFrames({y:wy,tw:o.twist||0,ln:ln+br,rl:o.roll||0,h:[o.hR,o.hL].map((q,i)=>{const g=i?gl_:wl;return add(q,[0,0.012,-0.045])}),g:[wl,gl_],f,p,hn:0.05,hy:0});
  const ed=norm(cross(wl,pn)),hp=add(fr[8][0],mul(fr[8][2],0.052));fr[16]=fr[17]=[hp,ed,wl,cross(ed,wl)];fr[18]=frm(M,SHEA_D,[1,0,0]);
  const cy=Math.cos(o.yaw),sy=Math.sin(o.yaw),s=o.sc,I3=[[0,0,0],[1,0,0],[0,1,0],[0,0,1]];
  for(let b=0;b<NB;b++){const c=fr[b],q=b<16?HBIND[b]:I3,k=b===17&&o.sheathed?0:s,R=[0,1,2].map(j=>[0,1,2].map(i=>c[1][i]*q[1][j]+c[2][i]*q[2][j]+c[3][i]*q[3][j])),t=[0,1,2].map(i=>c[0][i]-R[0][i]*q[0][0]-R[1][i]*q[0][1]-R[2][i]*q[0][2]),e=b*16;
    if(k===0){const tt=c[0];t[0]=tt[0];t[1]=tt[1];t[2]=tt[2]}
    for(let j=0;j<3;j++){const r=R[j];HB[e+j*4]=(-cy*r[0]+sy*r[2])*k;HB[e+j*4+1]=r[1]*k;HB[e+j*4+2]=(sy*r[0]+cy*r[2])*k;HB[e+j*4+3]=0}
    HB[e+12]=o.pos[0]+(-cy*t[0]+sy*t[2])*s;HB[e+13]=o.pos[1]+t[1]*s;HB[e+14]=o.pos[2]+(sy*t[0]+cy*t[2])*s;HB[e+15]=1}
  const lw=q=>[o.pos[0]+(-cy*q[0]+sy*q[2])*s,o.pos[1]+q[1]*s,o.pos[2]+(sy*q[0]+cy*q[2])*s];o.legs=[];for(const i of[0,1]){const a=lw(fr[10+i][0]),b=lw(fr[12+i][0]),c=lw(fr[14+i][0]);o.legs.push([a,b,0.115],[b,c,0.085])}
  const W=q=>locW(o,q),cp=k=>add(hp,mul(wl,k));o.sb=W(cp(0.12));o.stip=W(cp(1.46));HM.on=true;HM.fl=(o.flash||0)*0.5+(o.warn||0)*0.35}

// ---- cloth and hair: chains of points become ribbons and one long split coat ----
const COATN=13,COATA=i=>(26+i*(308/(COATN-1)))*PI/180,coatRoot=(p,i)=>{const a=COATA(i);return locW(p,[Math.sin(a)*0.158,1.035-p.crouch,Math.cos(a)*(Math.cos(a)<0?0.150:0.124)+p.lean*0.03])};
const chain=(a,n,l)=>Array.from({length:n},(_,i)=>({p:[a[0],a[1]-i*l,a[2]],v:[0,0,0]}));
function mkCloth(p){p.coat=Array.from({length:COATN},(_,i)=>chain(coatRoot(p,i),8,0.106))}
function stepChain(ch,root,l,gr,wind,stiff,col,dt){ch[0].p=root;for(let i=1;i<ch.length;i++){const n=ch[i],pr=ch[i-1].p,o=n.p,dm=Math.exp(-stiff*dt),w=wind(i);n.v[0]+=w[0]*dt;n.v[1]+=(w[1]-gr)*dt;n.v[2]+=w[2]*dt;
    let q=[o[0]+n.v[0]*dm*dt,o[1]+n.v[1]*dm*dt,o[2]+n.v[2]*dm*dt];if(col)q=col(q);const d=sub(q,pr),L=len(d)||1;q=add(pr,mul(d,l/L));if(q[1]<0.03)q[1]=0.03;n.v=mul(sub(q,o),1/dt);const s=len(n.v);if(s>7.5)n.v=mul(n.v,7.5/s);if(n.v[1]>2.4)n.v[1]=2.4;n.p=q}}
function updCloth(p,dt){if(!p.coat)return;const c0=p.coat0||p.pos,jump=sub(p.pos,c0);p.coat0=p.pos.slice();if(len(jump)>0.9)for(const ch of p.coat)for(const n of ch)n.p=add(n.p,jump);if(dt<1e-4)return;const f=fwd(p.yaw),r=rgt(p.yaw),L=p.legs||[];
  // every strip stays on its own side of the body, and is pushed out along that side by the legs
  p.coat.forEach((ch,i)=>{const a=COATA(i),o=add(mul(r,Math.sin(a)),mul(f,Math.cos(a))),mn=Math.cos(a)<0?0.148:0.105+0.035*Math.abs(Math.sin(a)),pl=i%2?0.9:-0.6;
    const col=q=>{const s=dot(sub(q,p.pos),o)-(q[1]-p.pos[1])*0;if(s<mn)q=add(q,mul(o,mn-s));for(let z=0;z<2;z++)for(const[A,b,ra]of L){const ba=sub(b,A),t=sat(dot(sub(q,A),ba)/(dot(ba,ba)||1)),l=len(sub(q,add(A,mul(ba,t))));if(l<ra)q=add(q,mul(o,ra-l+0.004))}return q};
    stepChain(ch,coatRoot(p,i),0.106,12.5,k=>{const g=Math.sin(G.t*2.1+i*0.55+k*0.5)*0.9;return[o[0]*(1.5+g+pl)-f[0]*0.9,0,o[2]*(1.5+g+pl)-f[2]*0.9]},3.4,col,dt)});
  for(let z=0;z<2;z++)for(let i=0;i<COATN-1;i++)for(let k=1;k<8;k++){const A=p.coat[i][k],B=p.coat[i+1][k],d=sub(B.p,A.p),l=len(d),m=0.084+k*0.013;if(l>m){const c=mul(d,(l-m)/l*0.5);A.p=add(A.p,c);B.p=sub(B.p,c)}}}
const CLD=new Float32Array(12000*10);let CLN=0;const CLM=meshVAO(CLD);
function smoothPts(Q,sub_){const R=[];for(let i=0;i<Q.length-1;i++){const a=Q[Math.max(0,i-1)],b=Q[i],c=Q[i+1],d=Q[Math.min(Q.length-1,i+2)];for(let k=0;k<sub_;k++){const t=k/sub_,t2=t*t,t3=t2*t;R.push([0,1,2].map(j=>0.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3)))}}R.push(Q[Q.length-1]);return R}
function drawCloth(p){CLN=0;const put=(q,n,c,m)=>{if(CLN>=12000)return;CLD.set([q[0],q[1],q[2],n[0],n[1],n[2],c[0],c[1],c[2],m],CLN*10);CLN++},neg=v=>[-v[0],-v[1],-v[2]];
  if(!p.coat)return;
  // coat: a sheet across all chains, dark outside, crimson lining, trimmed hem; split at the back
  const S0=p.coat.map(ch=>smoothPts(ch.map(c=>c.p),2)),S1=S0[0].map((_,j)=>smoothPts(S0.map(c=>c[j]),2)),nc=S1[0].length,nr=S1.length,lp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
  const cs=[0,0.16,0.18],rs=[];for(let i=1;i<nc-1;i++)cs.push(i);cs.push(nc-1.18,nc-1.16,nc-1);for(let j=0;j<nr-1;j++)rs.push(j);rs.push(nr-1.16,nr-1.14,nr-1);
  const S=cs.map(c=>rs.map(r=>{const i=Math.min(nc-2,Math.floor(c)),j=Math.min(nr-2,Math.floor(r));return lp(lp(S1[j][i],S1[j][i+1],c-i),lp(S1[j+1][i],S1[j+1][i+1],c-i),r-j)})),n_=S.length,m=rs.length;
  const N=S.map((c,i)=>c.map((q,j)=>{const a=S[Math.max(0,i-2)][j],b=S[Math.min(n_-1,i+2)][j],u=c[Math.max(0,j-2)],d=c[Math.min(m-1,j+2)];let n=norm(cross(sub(b,a),sub(d,u)));const o=sub(q,[p.pos[0],q[1],p.pos[2]]);return dot(n,o)<0?neg(n):n}));
  const edge=(i,j)=>i<2||i>n_-3||j>m-3,OUT=[0.013,0.012,0.015],LIN=[0.050,0.002,0.005],TRM=[0.60,0.010,0.022];
  for(let i=0;i<n_-1;i++)for(let j=0;j<m-1;j++){const v=(a,b)=>[S[a][b],N[a][b],edge(a,b)?TRM:OUT,edge(a,b)?TRM:LIN],A=v(i,j),B=v(i+1,j),C=v(i+1,j+1),D=v(i,j+1);
    const fl=dot(cross(sub(B[0],A[0]),sub(D[0],A[0])),A[1])>0,q1=fl?[A,B,C,A,C,D]:[A,C,B,A,D,C],q2=fl?[A,C,B,A,D,C]:[A,B,C,A,C,D];for(const q of q1)put(q[0],q[1],q[2],-3);for(const q of q2)put(q[0],neg(q[1]),q[3],-3)}
  gl.bindBuffer(gl.ARRAY_BUFFER,CLM.vbo);gl.bufferSubData(gl.ARRAY_BUFFER,0,CLD,0,CLN*10)}

// ---- shaders ----
const VS_SKIN=`#version 300 es
layout(location=0) in vec3 aPos;layout(location=1) in vec3 aNor;layout(location=2) in vec4 aM;layout(location=3) in vec3 aB;
uniform mat4 uVP;uniform mat4 uB[19];uniform float uOut;out vec3 vW;out vec3 vN;out vec4 vM;out vec3 vL;flat out int vK;flat out float vF;
void main(){mat4 M=uB[int(aB.x)]*(1.0-aB.z)+uB[int(aB.y)]*aB.z;vec4 w=M*vec4(aPos,1.0);vW=w.xyz;vN=mat3(M)*aNor;w.xyz+=vN*uOut;vM=aM;vF=aM.y;vL=aPos;vK=int(aB.x)>15?2:1;gl_Position=uVP*w;}`;
const v3=q=>'vec3('+q.map(x=>x.toFixed(4)).join(',')+')';
const FS_HERO=`#version 300 es
${LIGHTING}
in vec3 vW;in vec3 vN;in vec4 vM;in vec3 vL;flat in int vK;flat in float vF;uniform float uRefl;uniform float uFl;uniform float uRage;out vec4 o;
float h31(vec3 p){p=fract(p*0.3183+0.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float brd(vec3 p,float X){return max(max(0.05-X,max(abs(p.z-0.012)-0.0125,max(p.y-1.795,1.742-p.y))),X-0.0700);}
float jaw(vec3 p,float X){return max(p.y-1.6635-max(0.0,X-0.020)*1.16,max(max(-0.004-p.z-max(0.0,1.70-p.y)*0.30,1.628+max(0.0,0.05-p.z)*0.44-p.y),min(X-0.0665,p.y-1.700)));}
float is(float k,float v){return 1.0-smoothstep(0.35,0.6,abs(k-v));}
float ln(float d,float w,float px){return smoothstep(w+px,w-px*0.3,abs(d));}
void main(){
  if(uRefl>0.5&&vW.y<0.0)discard;
  vec3 N=normalize(vN),V=normalize(uCam-vW),p=vL;float X=abs(p.x),px=length(fwidth(p))*0.6,ao=vM.z,arm=smoothstep(0.35,0.65,vM.x),k=vF;
  float metal,rough,em=0.0,hgt=0.0,coat=0.0;vec3 base,gl=vec3(1.0,0.024,0.05);
  float nz=n3(p*60.0),n2=n3(p*230.0);
  // muscle suit: bundled fibres over a fine weave
  float fade=smoothstep(0.006,0.0015,px);vec3 suit=vec3(0.021,0.019,0.023)*(0.8+0.4*nz);
  float fib=n3(p*vec3(330.0,26.0,330.0))+0.5*n3(p*vec3(620.0,60.0,620.0));hgt+=(1.0-arm)*fib*0.0009*fade*step(p.y,1.498);
  // armour: dark gunmetal, crimson lacquer accents, bright worn edges
  float bt=float(vK==1),acc=vK==2?(k>0.5&&k<1.5?1.0:0.0):is(k,1.0),bone=is(k,2.0)*bt,gold=is(k,3.0)*bt,lth=is(k,4.0)*bt,pant=is(k,5.0)*bt,cl=max(is(k,-1.0)*bt,pant),hair=is(k,-2.0)*bt,skin=smoothstep(-2.6,-2.8,k)*bt,nk=bt*(1.0-arm)*smoothstep(1.498,1.503,p.y)*max(step(length(vec2(X,p.z+0.008)),0.083+(p.y-1.55)*0.42),step(X,0.068)*step(0.0,p.z)),stub=0.0;
  if(skin>0.0){float jg=n3(p*vec3(520.0,150.0,330.0))-0.5,b1=brd(p,X)+jg*0.0016,b2=1.812-max(0.0,0.07-p.z)*0.36-p.y+jg*0.011*smoothstep(0.02,0.05,p.z);float hm=max(smoothstep(0.0012+px,-0.0012-px,b1),smoothstep(0.0012+px,-0.0012-px,b2));stub=max(smoothstep(0.009,0.0,b1),smoothstep(0.045,0.0,b2)*smoothstep(0.045,0.015,p.z))*(0.55+jg*0.5);hair=max(hair,hm*skin);skin*=1.0-hm;}
  skin=max(skin,nk);arm=max(arm,nk);cl*=1.0-nk;lth*=1.0-nk;pant*=1.0-nk;gold*=1.0-nk;acc*=1.0-nk;
  float wear=smoothstep(0.55,1.25,vM.w+(nz-0.5)*1.1)*arm*(1.0-min(1.0,cl+hair+skin+gold+lth*0.6));
  vec3 am=mix(vec3(0.034,0.034,0.041),vec3(0.30,0.005,0.014),acc);am=mix(am,vec3(0.42,0.40,0.40),wear*0.24);
  float jm=bt*step(1.605,p.y)*step(X,0.1)*is(k,0.0)*step(0.5,vM.x);am=mix(am,vec3(0.060,0.060,0.070)*(0.85+0.3*nz),jm);
  float scr=smoothstep(0.72,0.9,n3(p*vec3(420.0,60.0,300.0)))*0.5;
  base=mix(suit,am,arm);metal=mix(0.0,mix(0.92,0.45,acc),arm);rough=mix(0.62,mix(0.27,0.24,acc)+n2*0.1+scr*0.12+wear*0.1,arm);coat=arm*(1.0-wear);
  metal*=1.0-0.55*jm;rough=mix(rough,0.46+n2*0.10,jm);coat*=1.0-jm;hgt+=arm*(n2-0.5)*0.00008*fade;
  if(bt>0.5&&arm>0.5){
    float st=n3(vec3(p.x*260.0,p.y*70.0,p.z*70.0));
    base=mix(base,vec3(0.56,0.53,0.50)*(0.9+0.15*nz),bone);metal*=1.0-bone;rough=mix(rough,0.34,bone);
    base=mix(base,mix(vec3(0.0125,0.0115,0.0145),vec3(0.019,0.018,0.021),pant)*(0.8+0.4*nz),cl);metal*=1.0-cl;rough=mix(rough,0.74,cl);hgt+=cl*(n3(p*vec3(26.0,9.0,26.0))*0.0020+n3(p*vec3(420.0))*0.00014*fade);
    base=mix(base,vec3(0.34,0.19,0.045),gold);metal=mix(metal,1.0,gold);rough=mix(rough,0.40,gold);base=mix(base,vec3(0.020,0.016,0.016)*(0.8+0.5*n2),lth);metal*=1.0-lth;rough=mix(rough,0.42,lth);
    base=mix(base,mix(vec3(0.010,0.008,0.011),vec3(0.034,0.026,0.031),st*st),hair);metal*=1.0-hair;rough=mix(rough,0.46,hair);hgt+=hair*st*0.0011*fade;
    base=mix(base,vec3(0.44,0.245,0.160)*(0.95+0.08*nz),skin);base=mix(base,vec3(0.035,0.026,0.028),stub*skin*0.8);metal*=1.0-skin;rough=mix(rough,0.55,skin);coat*=1.0-min(1.0,cl+hair+skin+gold+lth);
  }
  if(vK==2){
    if(k>3.5){float a=atan(p.z,p.x)*3.0,b=p.y*62.0;float d=min(abs(sin(a*0.5+b)),abs(sin(a*0.5-b)));float wr=smoothstep(0.25,0.45,d);base=mix(vec3(0.22,0.012,0.02),vec3(0.02),wr);metal=0.0;rough=0.75;hgt-=wr*0.0012;coat=0.0;}
    else if(k>1.5){base=vec3(0.32,0.3,0.31);metal=1.0;rough=0.16;coat=0.0;em=k>2.5?0.8:0.035;if(k>2.5)gl=vec3(1.0,0.10,0.12);}
    else{base=mix(vec3(0.03,0.004,0.007),am,max(step(0.02,acc),step(0.1,vM.w)));rough=0.16;metal=0.3;coat=1.0;}
  }else{
    float f=0.0,g=0.0;
    // engraved seams: helmet panels, mask vents, breastplate, thigh and shin
    float fz=step(0.02,p.z)*step(1.6,p.y);
    g=max(g,ln(X-0.128,0.0009,px)*step(0.0,p.z)*step(0.66,p.y)*step(p.y,0.765));
    g*=arm;base*=1.0-0.75*g;rough=mix(rough,0.7,g);coat*=1.0-g;hgt-=g*0.0007;
    float aa=px*0.5+0.0004,vy=p.y-1.7372-0.12*(X-0.03);vec2 eq=vec2((X-0.0305)*0.34,vy*(vy>0.0?1.25:1.0));float ey=smoothstep(0.0048+aa,0.0048-aa,length(eq))*fz;
    f=max(f,ln(p.x,0.0022,px)*step(0.0,p.z)*step(1.36,p.y)*step(p.y,1.455)*0.8);
    f=max(f,ln(p.x,0.003,px)*step(p.z,-0.02)*step(1.32,p.y)*step(p.y,1.52));
    f=max(f,ln(X-0.1165+(p.y-0.3)*0.018,0.0014,px)*step(0.02,p.z)*step(0.22,p.y)*step(p.y,0.42)*0.8);
    f=max(f,ln(p.x,0.0022,px)*step(abs(p.y-1.022),0.016)*step(0.09,p.z));
    vec3 q=vec3(X,p.y,p.z)-${v3(HE)};float tf=dot(q,${v3(HDF)});if(X>0.3)f=max(f,ln(tf-0.258,0.0016,px)*0.75);
    // painted anime face: eyes with a hard upper lid, angled brows, faded sides, crease shadows
    float sk=skin*fz;base=mix(base,vec3(0.56,0.51,0.49),ey*sk);float ir=length(vec2(X-0.0290,vy+0.0002));base=mix(base,mix(vec3(0.075,0.030,0.016),vec3(0.9,0.02,0.02),uRage)*mix(1.0,0.15,smoothstep(0.0024,0.0016,ir)),smoothstep(0.0052+aa,0.0052-aa,ir)*ey*sk);base=mix(base,vec3(0.9),smoothstep(0.0011+aa*0.5,0.0008,length(vec2(X-0.0275,vy-0.0016)))*ey*sk);
    base=mix(base,vec3(0.01,0.006,0.006),max(smoothstep(0.0017+aa,0.0010-aa*0.4,abs(length(eq)-0.0054))*step(0.0,vy),0.55*smoothstep(0.0007+aa,0.0002,abs(length(eq)-0.0051))*step(vy,0.0))*sk*step(abs(X-0.0305),0.0175));
    base=mix(base,vec3(0.012,0.009,0.010),ln(p.y-1.7512-(X-0.010)*0.15+max(0.0,X-0.038)*0.62,0.0026-X*0.018,aa*2.0)*step(0.0095,X)*step(X,0.0565)*step(1.744,p.y)*sk);
    base=mix(base,vec3(0.33,0.155,0.110),ln(p.y-1.6774-X*X*5.0,0.0056-X*0.20,aa*2.5)*step(X,0.0170)*step(0.07,p.z)*sk*0.75);base=mix(base,vec3(0.05,0.015,0.012),ln(p.y-1.6774-X*X*6.0,0.0006,aa)*step(X,0.0175)*step(0.07,p.z)*sk);
    // red channels in the chest armour and down the trousers
    float ch=step(0.02,p.z)*arm*(1.0-min(1.0,cl+hair+skin+gold+lth));f*=0.0;
    f=max(f,ch*ln(p.y-1.392-X*0.42,0.0024,px)*step(X,0.088));f=max(f,ch*ln(p.y-1.352-X*0.62,0.0016,px)*step(X,0.055));f=max(f,ch*ln(X-0.0665-(p.y-1.25)*0.12,0.0017,px)*step(1.17,p.y)*step(p.y,1.405));
    for(int i=0;i<3;i++)f=max(f,0.7*ch*ln(p.y-1.292+float(i)*0.040-X*0.42,0.0013,px)*step(X,0.040));
    f=max(f,pant*0.55*ln(p.z-0.012-(p.y-0.7)*0.05,0.0016,px)*step(0.10,X)*step(0.60,p.y)*step(p.y,0.97));f=max(f,pant*0.5*ln(p.y-0.80+(X-0.1)*0.9,0.0014,px)*step(0.03,p.z)*step(0.06,X));
    float jr=jaw(p,X);f=max(f,jm*ln(jr+0.0085,0.0006,px*0.7)*0.55*smoothstep(0.012,0.022,X));float sm=jm*ln(X-0.0165-(1.655-p.y)*0.25,0.0009,px)*step(p.y,1.6545)*step(0.03,p.z);base*=1.0-0.85*sm;base=mix(base,vec3(0.008,0.007,0.008),smoothstep(0.0026+aa,0.0016,abs(jr-0.0008))*step(1.62,p.y)*step(-0.01,p.z)*max(skin,jm));rough=mix(rough,0.8,smoothstep(0.0030,0.0016,abs(jr-0.0008))*max(skin,jm));
    em=f*(1.0+uRage*0.7)+smoothstep(0.0062,0.0030,ir)*ey*sk*uRage*2.6;if(p.y<0.1)rough=max(rough,0.42);
  }
  // bump from the height field
  vec3 dx=dFdx(vW),dy=dFdy(vW);float hx=dFdx(hgt),hy=dFdy(hgt);vec3 r1=cross(dy,N),r2=cross(N,dx);float det=dot(dx,r1);N=normalize(abs(det)*N-sign(det)*(hx*r1+hy*r2)*1.0+1e-12);
  if(dot(N,V)<0.0)N=normalize(N-V*dot(N,V)*1.02);
  vec3 alb=base*(1.0-metal*0.9),F0=mix(vec3(mix(0.022,0.045,arm)),base*1.1+0.02,metal)*(1.0-0.72*hair)*(1.0-0.35*jm);float nv=max(dot(N,V),0.0);vec3 R=reflect(-V,N);
  float ga=ao*mix(0.55,1.0,smoothstep(0.0,0.9,vW.y)),sh=uRefl>0.5?1.0:shadow(vW,N,1.4),nl=max(dot(N,LK),0.0);
  nl=mix(nl,smoothstep(0.10,0.20,nl)*0.5+smoothstep(0.48,0.58,nl)*0.5,0.7*(1.0-metal*0.6)*(1.0-0.75*skin)); // light falls in bands, like cel shading
  vec3 col=(alb+F0*spec(N,V,LK,rough)+coat*0.05*spec(N,V,LK,0.12))*vec3(1.0,0.95,0.93)*2.3*nl*sh*mix(ao,1.0,0.5);
  col+=alb*mix(vec3(0.06,0.018,0.026),vec3(0.3,0.285,0.3),N.y*0.5+0.5)*ga*(1.3+0.9*skin);
  vec3 L2=vec3(-0.497,0.199,0.845);col+=(alb*0.9+F0*spec(N,V,L2,rough))*vec3(1.0,0.09,0.16)*max(dot(N,L2),0.0)*1.15*ao;
  vec3 L3=normalize(uCam+vec3(0.0,2.2,0.0)-vW);col+=(alb+F0*spec(N,V,L3,max(rough,0.3)))*vec3(0.95,0.93,1.0)*max(dot(N,L3),0.0)*0.5*ao;
  float fr=pow(1.0-nv,5.0);col+=env(R,rough)*(F0+(max(vec3(1.0-rough),F0)-F0)*fr)*ga*1.45;col+=env(R,0.08)*coat*(0.04+0.5*fr)*ga;
  if(arm<0.5)col+=pow(1.0-nv,3.0)*vec3(0.16,0.06,0.075)*ga;
  col+=pow(1.0-nv,4.0)*vec3(1.0,0.07,0.13)*0.16*ga;
  col+=points(vW,N,V,alb,F0,rough)*mix(ao,1.0,0.4);
  float rim=smoothstep(0.60,0.74,1.0-nv)*smoothstep(-0.35,0.25,dot(N,normalize(vec3(SD.x,0.5,SD.z))));col+=rim*mix(vec3(1.0,0.075,0.09),vec3(1.0,0.50,0.40),skin)*mix(0.36,0.62,cl)*mix(0.5,1.0,ao)*(uRefl>0.5?0.0:1.0);
  col+=gl*em*3.3+vec3(1.0,0.25,0.16)*uFl*(0.35+fr);
  float fog=1.0-exp(-length(uCam-vW)*uFogK);col=mix(col,fogc(V),fog);
  if(uRefl>0.5)col*=0.62*exp(-vW.y*0.24);
  o=vec4(max(col,0.0),1.0);
}`;
const PINK=prog(VS_SKIN,`#version 300 es
precision mediump float;out vec4 o;void main(){o=vec4(0.0015,0.0008,0.001,1.0);}`);
const PK=prog(VS_SKIN,FS_HERO),PSK=prog(VS_SKIN,FS_NULL),ID4=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
function drawHero(VP,refl,cam){if(!HM.on)return;
  gl.useProgram(PK.p);gl.uniformMatrix4fv(PK.u.uVP,false,VP);setLit(PK,cam,refl);gl.uniformMatrix4fv(PK.u.uB,false,HB);gl.uniform1f(PK.u.uFl,HM.fl);gl.uniform1f(PK.u.uRage,HM.rage||0);{const m=refl?HM.lo:HM.hi;gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0);
    if(!refl){gl.useProgram(PINK.p);gl.uniformMatrix4fv(PINK.u.uVP,false,VP);gl.uniformMatrix4fv(PINK.u.uB,false,HB);gl.uniform1f(PINK.u.uOut,clamp(len(sub(cam.eye,cam.tgt))*0.00085,0.0012,0.006));gl.cullFace(gl.FRONT);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0);gl.cullFace(gl.BACK)}}
  if(DR.on)drawDragon(VP,refl,cam);
  if(CLN){gl.useProgram(PM.p);gl.uniformMatrix4fv(PM.u.uVP,false,VP);setLit(PM,cam,refl);gl.uniformMatrix4fv(PM.u.uM,false,ID4);gl.uniform1f(PM.u.uHeat,0);gl.bindVertexArray(CLM.vao);gl.drawArrays(gl.TRIANGLES,0,CLN)}}
function shadowHero(){if(!HM.on)return;if(DR.on)shadowDragon();gl.useProgram(PSK.p);gl.uniformMatrix4fv(PSK.u.uVP,false,SMAT);gl.uniformMatrix4fv(PSK.u.uB,false,HB);gl.bindVertexArray(HM.lo.vao);gl.drawElements(gl.TRIANGLES,HM.lo.n,gl.UNSIGNED_INT,0);
  if(CLN){gl.useProgram(PSM.p);gl.uniformMatrix4fv(PSM.u.uVP,false,SMAT);gl.uniformMatrix4fv(PSM.u.uM,false,ID4);gl.bindVertexArray(CLM.vao);gl.drawArrays(gl.TRIANGLES,0,CLN)}}

