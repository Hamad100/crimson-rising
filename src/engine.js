/* CRIMSON RISING — VR Blade Trials
   Original fan-made game. One HTML file, no libraries, hand-written WebGL2.
   Open source: read it, remix it, share it. Not affiliated with any studio or publisher.
   Built with Claude (Fable 5.2, then Opus 5.6) · Dec 24 2026 · Instagram @hamad5.0 */
'use strict';
// ====================== MATH ======================
const PI=Math.PI,TAU=PI*2;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const len=a=>Math.hypot(a[0],a[1],a[2]);
const norm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
const mix=(a,b,t)=>a+(b-a)*t;
const mix3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const clamp=(x,a,b)=>x<a?a:x>b?b:x;
const sat=x=>x<0?0:x>1?1:x;
const smooth=t=>{t=sat(t);return t*t*(3-2*t)};
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const angd=(a,b)=>{let d=(b-a)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return d};
const dist2=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]);
const fwd=y=>[Math.sin(y),0,Math.cos(y)];
const rgt=y=>[-Math.cos(y),0,Math.sin(y)];
const qmul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const qrot=(q,v)=>{const u=[q[0],q[1],q[2]],t=mul(cross(u,v),2);return add(add(v,mul(t,q[3])),cross(u,t))};
const qconj=q=>[-q[0],-q[1],-q[2],q[3]];
const qnorm=q=>{const l=Math.hypot(q[0],q[1],q[2],q[3])||1;return[q[0]/l,q[1]/l,q[2]/l,q[3]/l]};
function m4persp(fov,asp,n,f){const t=1/Math.tan(fov/2),o=new Float32Array(16);o[0]=t/asp;o[5]=t;o[10]=(f+n)/(n-f);o[11]=-1;o[14]=2*f*n/(n-f);return o}
function m4look(e,c,u){const z=norm(sub(e,c)),x=norm(cross(u,z)),y=cross(z,x),o=new Float32Array(16);
  o[0]=x[0];o[1]=y[0];o[2]=z[0];o[4]=x[1];o[5]=y[1];o[6]=z[1];o[8]=x[2];o[9]=y[2];o[10]=z[2];
  o[12]=-dot(x,e);o[13]=-dot(y,e);o[14]=-dot(z,e);o[15]=1;return o}
function m4mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
function m4trs(p,q,s){const x=q[0],y=q[1],z=q[2],w=q[3],o=new Float32Array(16);
  o[0]=(1-2*(y*y+z*z))*s;o[1]=2*(x*y+z*w)*s;o[2]=2*(x*z-y*w)*s;
  o[4]=2*(x*y-z*w)*s;o[5]=(1-2*(x*x+z*z))*s;o[6]=2*(y*z+x*w)*s;
  o[8]=2*(x*z+y*w)*s;o[9]=2*(y*z-x*w)*s;o[10]=(1-2*(x*x+y*y))*s;
  o[12]=p[0];o[13]=p[1];o[14]=p[2];o[15]=1;return o}

function m4ortho(h,n,f){const o=new Float32Array(16);o[0]=1/h;o[5]=1/h;o[10]=2/(n-f);o[14]=(f+n)/(n-f);o[15]=1;return o}

// ====================== GL ======================
const canvas=document.getElementById('gl');
const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
if(!gl){document.getElementById('nogl').style.display='flex';document.getElementById('menu').classList.remove('on');throw new Error('WebGL2 unavailable')}
const HDR=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));
const TOUCH=matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches;
function shd(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.error(gl.getShaderInfoLog(s));throw new Error('shader compile failed')}return s}
function prog(vs,fs){const p=gl.createProgram();gl.attachShader(p,shd(gl.VERTEX_SHADER,vs));gl.attachShader(p,shd(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
  const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const inf=gl.getActiveUniform(p,i);u[inf.name.replace('[0]','')]=gl.getUniformLocation(p,inf.name)}return{p,u}}

// Every solid is a bevelled, optionally tapered box. The spare w lanes of the instance matrix carry taper x, taper z and bevel size.
const VS_BOX=`#version 300 es
layout(location=0) in vec3 aPos;layout(location=1) in vec3 aNor;layout(location=2) in vec4 iX;layout(location=3) in vec4 iY;layout(location=4) in vec4 iZ;layout(location=5) in vec4 iO;layout(location=6) in vec4 iC;layout(location=7) in vec3 aIn;
uniform mat4 uVP;out vec3 vW;out vec3 vN;out vec4 vC;out vec3 vL;
void main(){
  vec3 sz=max(vec3(length(iX.xyz),length(iY.xyz),length(iZ.xyz)),1e-5);
  vec3 p=aPos*(sz*0.5-aIn*iZ.w);float k=p.y/sz.y+0.5;
  p.x*=mix(1.0,iX.w,k);p.z*=mix(1.0,iY.w,k);
  vec3 n=aNor;n.y-=(abs(n.x)*sz.x*(iX.w-1.0)+abs(n.z)*sz.z*(iY.w-1.0))*0.5/sz.y;
  mat3 R=mat3(iX.xyz/sz.x,iY.xyz/sz.y,iZ.xyz/sz.z);
  vW=iO.xyz+R*p;vN=R*n;vC=iC;vL=p;gl_Position=uVP*vec4(vW,1.0);}`;
const VS_MESH=`#version 300 es
layout(location=0) in vec3 aPos;layout(location=1) in vec3 aNor;layout(location=2) in vec4 aCol;
uniform mat4 uVP;uniform mat4 uM;out vec3 vW;out vec3 vN;out vec4 vC;out vec3 vL;
void main(){vec4 w=uM*vec4(aPos,1.0);vW=w.xyz;vN=mat3(uM)*aNor;vC=aCol;vL=aPos;gl_Position=uVP*w;}`;
const FS_NULL=`#version 300 es
precision mediump float;void main(){}`;
// shared lighting: sun with soft shadow map, up to 8 point lights, analytic environment, GGX specular
const NPL=8;
const LIGHTING=`
precision highp float;precision highp sampler2DShadow;
uniform vec3 uCam;uniform vec3 uFog;uniform float uFogK;uniform mat4 uSM;uniform sampler2DShadow uShT;uniform float uShOn;
uniform vec4 uPL[8];uniform vec3 uPC[8];uniform int uNPL;
const vec3 LK=vec3(0.349,0.848,-0.399);const vec3 SD=vec3(0.0,0.1338,0.991);
float shadow(vec3 w,vec3 N,float soft){
  if(uShOn<0.5)return 1.0;
  vec3 s=(uSM*vec4(w+N*0.04,1.0)).xyz;vec2 e=abs(s.xy);float ed=smoothstep(0.86,0.99,max(e.x,e.y));if(ed>=1.0)return 1.0;
  s=s*0.5+0.5;s.z-=0.0005;float t=soft/2048.0;float a=0.0;
  a+=texture(uShT,s);
  a+=texture(uShT,s+vec3(t,t*0.4,0.0))+texture(uShT,s+vec3(-t,-t*0.4,0.0))+texture(uShT,s+vec3(-t*0.4,t,0.0))+texture(uShT,s+vec3(t*0.4,-t,0.0));
  a+=texture(uShT,s+vec3(t,-t,0.0)*0.7)+texture(uShT,s+vec3(-t,t,0.0)*0.7)+texture(uShT,s+vec3(t,t,0.0)*1.1)+texture(uShT,s+vec3(-t,-t,0.0)*1.1);
  return mix(a/9.0,1.0,ed);
}
float spec(vec3 N,vec3 V,vec3 L,float r){vec3 H=normalize(L+V);float nh=max(dot(N,H),0.0),lh=max(dot(L,H),0.0);float a=r*r;float d=nh*nh*(a*a-1.0)+1.00001;return min(a*a/(d*d*max(0.1,lh*lh)*(r+0.5)*4.0),9.0);}
vec3 env(vec3 d,float r){
  float h=d.y;vec3 c=mix(vec3(0.010,0.008,0.012),vec3(0.075,0.068,0.078),smoothstep(-0.3,1.0,h));
  c+=vec3(0.42,0.02,0.05)*exp(-abs(h)*mix(8.0,2.6,r));
  float m=max(h,0.05);
  float st=smoothstep(0.16+r*0.7,0.02,abs(d.x/m-0.55))+0.7*smoothstep(0.10+r*0.6,0.01,abs(d.x/m+0.9));
  c+=vec3(1.25,1.12,1.12)*st*smoothstep(0.12,0.55,h)*mix(1.0,0.35,r);
  c+=vec3(2.6,0.16,0.27)*pow(max(dot(d,SD),0.0),mix(70.0,6.0,r))*mix(1.0,0.4,r);
  return c;
}
vec3 points(vec3 w,vec3 N,vec3 V,vec3 alb,vec3 F0,float r){
  vec3 c=vec3(0.0);
  for(int i=0;i<8;i++){if(i>=uNPL)break;vec3 l=uPL[i].xyz-w;float d2=dot(l,l),R=uPL[i].w;float k=1.0-d2/(R*R);if(k<=0.0)continue;
    l*=inversesqrt(d2+1e-4);float nl=max(dot(N,l),0.0);c+=(alb+F0*spec(N,V,l,max(r,0.22)))*uPC[i]*(nl*k*k/(d2*0.8+0.35));}
  return c;
}
vec3 fogc(vec3 V){float g=max(-dot(V,SD),0.0);return uFog*0.6+vec3(0.085,0.004,0.010)*g*g*g*g*g*g;}
`;
const FS_LIT=`#version 300 es
${LIGHTING}
in vec3 vW;in vec3 vN;in vec4 vC;in vec3 vL;
uniform float uRefl;uniform float uHeat;
out vec4 o;
void main(){
  if(uRefl>0.5&&vW.y<0.0)discard;
  vec3 N=normalize(vN);vec3 base=vC.rgb;float em=vC.a;vec3 extra=vec3(0.0);
  float metal=0.35,rough=0.5;
  if(em<-3.5){metal=0.0;rough=0.42;}else if(em<-2.5){metal=0.1;rough=0.6;}else if(em<-1.5){metal=0.88;rough=0.3;}
  else if(em<-0.5){
    float s=step(0.5,fract((vL.x*1.1+vL.y*1.7+vL.z*0.9)*13.0));
    base=mix(vec3(0.05,0.006,0.01),vec3(0.34,0.03,0.05),s);
    extra=vec3(6.0,1.5,0.5)*uHeat*(0.55+0.45*s)+vec3(1.3,0.07,0.12)*(0.3+0.5*s);
  }
  em=max(em,0.0);
  vec3 V=normalize(uCam-vW);
  float br=sin(vL.y*190.0+sin(vL.x*37.0)*1.5)*sin(vL.x*61.0+vL.z*83.0);
  rough=clamp(rough+br*0.045*smoothstep(1.2,0.3,fwidth(vL.y)*190.0),0.08,1.0);
  vec3 alb=base*(1.0-metal*0.85);vec3 F0=mix(vec3(0.045),base*1.15+0.03,metal);
  float nv=max(dot(N,V),0.0);vec3 R=reflect(-V,N);
  float ao=mix(0.5,1.0,smoothstep(0.0,0.9,vW.y));
  float sh=uRefl>0.5?1.0:shadow(vW,N,1.6);
  float nl=max(dot(N,LK),0.0);
  vec3 col=(alb+F0*spec(N,V,LK,rough))*vec3(1.0,0.94,0.92)*2.15*nl*sh;
  col+=alb*mix(vec3(0.055,0.018,0.026),vec3(0.24,0.225,0.24),N.y*0.5+0.5)*ao*1.15;
  col+=(alb*0.9+F0*spec(N,V,normalize(vec3(-0.5,0.2,0.85)),rough))*vec3(1.0,0.10,0.18)*max(dot(N,vec3(-0.497,0.199,0.845)),0.0)*1.05;
  vec3 F=F0+(max(vec3(1.0-rough),F0)-F0)*pow(1.0-nv,5.0);
  col+=env(R,rough)*F*ao*1.25;
  col+=pow(1.0-nv,4.0)*vec3(1.0,0.08,0.15)*0.2*ao;
  col+=points(vW,N,V,alb,F0,rough);
  col+=vC.rgb*em*1.5+extra;
  float fog=1.0-exp(-length(uCam-vW)*uFogK);
  col=mix(col,fogc(V),fog);
  if(uRefl>0.5)col*=0.62*exp(-vW.y*0.24);
  o=vec4(col,1.0);
}`;
const VS_FLOOR=`#version 300 es
layout(location=0) in vec3 aPos;uniform mat4 uVP;out vec3 vW;
void main(){vW=aPos;gl_Position=uVP*vec4(aPos,1.0);}`;
const FS_FLOOR=`#version 300 es
${LIGHTING}
in vec3 vW;uniform float uTime;uniform vec4 uSh[20];uniform vec4 uRing[6];
out vec4 o;
float grid(vec2 p,float s){vec2 q=p/s;vec2 g=abs(fract(q-0.5)-0.5)/fwidth(q);return 1.0-min(min(g.x,g.y),1.0);}
float h21(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 p=vW.xz;float d=length(p);float dist=length(uCam-vW);vec3 V=normalize(uCam-vW);
  float inA=smoothstep(23.6,22.4,d);
  vec3 red=vec3(1.0,0.025,0.06);
  float tl=h21(floor(p/2.0+0.5));float wet=vn(p*0.55)*0.6+vn(p*2.3)*0.4;wet=smoothstep(0.35,0.75,wet);
  float rough=mix(0.52,0.2,wet)+tl*0.08;
  vec3 alb=vec3(0.017,0.016,0.019)*(0.7+0.6*tl);
  vec3 N=normalize(vec3((vn(p*3.1)-0.5)*0.035,1.0,(vn(p*3.1+17.0)-0.5)*0.035));
  float sh=shadow(vW,vec3(0.0,1.0,0.0),2.3);
  vec3 col=(alb+vec3(0.013,0.006,0.007)*min(spec(N,V,LK,max(rough,0.34)),2.5))*vec3(1.0,0.93,0.92)*1.9*LK.y*sh+alb*vec3(0.2,0.12,0.14);
  col+=points(vW,N,V,alb*1.5,vec3(0.05),rough);
  float g1=grid(p,1.0)*0.05*smoothstep(26.0,4.0,dist);
  float g2=grid(p,4.0)*0.42;
  float seam=grid(p+1.0,2.0)*smoothstep(24.0,6.0,dist);col*=1.0-0.55*seam;
  col+=red*(g1+g2)*mix(0.22,1.0,inA);
  col+=red*3.2*smoothstep(0.2,0.0,abs(d-22.5));
  col+=red*1.0*smoothstep(0.07,0.0,abs(d-7.0));
  col+=red*0.5*smoothstep(0.05,0.0,abs(d-14.0));
  float a=atan(p.y,p.x);
  float tk=smoothstep(0.9,1.0,abs(sin(a*36.0)))*step(21.5,d)*step(d,22.3);
  col+=red*tk*1.3;
  float pr=mod(uTime*6.0,60.0);
  col+=red*smoothstep(1.4,0.0,abs(d-pr))*smoothstep(60.0,16.0,pr)*(g2*0.9+0.07);
  for(int i=0;i<6;i++){vec4 r=uRing[i];if(r.w>0.0){float dd=length(p-r.xy);col+=vec3(3.4,0.6,0.3)*r.w*smoothstep(0.45,0.0,abs(dd-r.z));}}
  float ao=0.0;
  for(int i=0;i<20;i++){vec4 s=uSh[i];if(s.w>0.0){ao=max(ao,s.w*smoothstep(s.z,s.z*0.1,length(p-s.xy)));}}
  col*=1.0-0.6*ao;
  float fr=pow(1.0-max(V.y,0.0),4.0);
  float alpha=mix(mix(0.9,0.72,wet),0.36,fr);alpha=mix(alpha,0.95,ao*0.7);
  float fog=1.0-exp(-dist*uFogK);col=mix(col,fogc(V),fog);alpha=mix(alpha,1.0,fog);
  o=vec4(col,alpha);
}`;
const VS_FS=`#version 300 es
out vec2 vUV;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));vUV=p;gl_Position=vec4(p*2.0-1.0,0.0,1.0);}`;
const FS_SKY=`#version 300 es
precision highp float;
in vec2 vUV;uniform vec3 uCF;uniform vec3 uCR;uniform vec3 uCU;uniform float uTan;uniform float uAsp;uniform float uTime;
out vec4 o;
void main(){
  vec2 n=vUV*2.0-1.0;vec3 d=normalize(uCF+uCR*n.x*uTan*uAsp+uCU*n.y*uTan);
  float h=d.y;vec3 col=vec3(0.005,0.005,0.008);
  col+=vec3(0.085,0.003,0.009)*exp(-abs(h)*13.0);
  col+=vec3(0.02,0.0,0.003)*exp(-abs(h)*2.5);
  vec3 sd=normalize(vec3(0.0,0.135,1.0));float ang=acos(clamp(dot(d,sd),-1.0,1.0));
  float R=0.095;
  float rim=smoothstep(0.014,0.0,abs(ang-R));
  float halo=exp(-max(ang-R,0.0)*17.0)*step(R,ang);
  col*=mix(0.08,1.0,smoothstep(R-0.004,R,ang));
  col+=vec3(3.0,0.16,0.22)*rim+vec3(0.8,0.028,0.055)*halo*0.36;
  float az=atan(d.x,d.z);float cm=floor(az*70.0);float rn=fract(sin(cm*91.7)*4375.5);
  float y=fract(h*2.5+uTime*0.06*(0.5+rn)+rn*7.0);
  float st=step(0.8,rn)*smoothstep(0.02,0.4,h)*smoothstep(0.95,0.3,h)*pow(1.0-y,8.0);
  col+=vec3(0.7,0.04,0.08)*st;
  o=vec4(col,1.0);
}`;
const VS_TR=`#version 300 es
layout(location=0) in vec3 aPos;layout(location=1) in vec2 aUV;uniform mat4 uVP;out vec2 vUV;
void main(){vUV=aUV;gl_Position=uVP*vec4(aPos,1.0);}`;
const FS_TR=`#version 300 es
precision highp float;
in vec2 vUV;uniform vec3 uCol;uniform float uMode;out vec4 o;
void main(){
  vec3 c;
  if(uMode<0.5){float e=clamp(vUV.y,0.0,1.0),a=clamp(vUV.x,0.0,1.0);float st=fract(sin(floor(e*46.0)*12.99)*43758.5);c=uCol*(0.07+2.6*pow(e,6.0)+0.55*st*st*st*e*smoothstep(0.0,0.5,a))*a*a+vec3(1.6,1.0,1.0)*pow(e,22.0)*a*a*a;}
  else if(uMode>1.5){float k=clamp(floor(vUV.x*0.5)/60.0,0.0,1.0);vec2 q=(vec2(vUV.x-floor(vUV.x*0.5)*2.0,vUV.y)-0.5)*2.0;float a=atan(q.y,q.x),r=length(q)*(1.0+0.16*sin(a*5.0+k*9.0)+0.10*sin(a*9.0-k*14.0));float b=pow(clamp(1.0-r,0.0,1.0),1.5);
    c=mix(mix(vec3(2.6,1.5,0.6),vec3(1.7,0.36,0.05),smoothstep(0.0,0.35,k)),vec3(0.55,0.03,0.02),smoothstep(0.35,0.95,k))*b*(1.0-k)*0.40;}
  else{
    vec2 g=abs(fract(vUV*vec2(8.0,10.0))-0.5);float l=smoothstep(0.45,0.5,max(g.x,g.y));
    float cl=smoothstep(0.012,0.0,abs(vUV.x-0.5));
    float ed=smoothstep(0.03,0.0,min(vUV.x,1.0-vUV.x));
    float fade=pow(clamp(1.0-vUV.y,0.0,1.0),0.6)*smoothstep(0.0,0.06,vUV.y);
    c=uCol*(0.022+0.16*l+1.7*cl+0.6*ed)*fade;
  }
  o=vec4(c,1.0);
}`;
const FS_BRIGHT=`#version 300 es
precision highp float;
in vec2 vUV;uniform sampler2D uTex;uniform vec2 uTx;uniform float uThr;out vec4 o;
void main(){
  vec3 c=texture(uTex,vUV+uTx*vec2(-0.5,-0.5)).rgb+texture(uTex,vUV+uTx*vec2(0.5,-0.5)).rgb+texture(uTex,vUV+uTx*vec2(-0.5,0.5)).rgb+texture(uTex,vUV+uTx*vec2(0.5,0.5)).rgb;
  c=clamp(c*0.25,0.0,40.0);float l=max(c.r,max(c.g,c.b));
  if(!(l>=0.0))c=vec3(0.0);
  o=vec4(c*smoothstep(uThr,uThr*1.9,l),1.0);
}`;
const FS_BLUR=`#version 300 es
precision highp float;
in vec2 vUV;uniform sampler2D uTex;uniform vec2 uDir;out vec4 o;
void main(){
  vec3 c=texture(uTex,vUV).rgb*0.227027;
  c+=(texture(uTex,vUV+uDir*1.384615).rgb+texture(uTex,vUV-uDir*1.384615).rgb)*0.316216;
  c+=(texture(uTex,vUV+uDir*3.230769).rgb+texture(uTex,vUV-uDir*3.230769).rgb)*0.070270;
  o=vec4(c,1.0);
}`;
// light shafts: smear the bright sky away from the eclipse; anything standing in front of it blocks them
const FS_RAY=`#version 300 es
precision highp float;
in vec2 vUV;uniform sampler2D uTex;uniform vec2 uSun;uniform float uAsp;out vec4 o;
void main(){
  vec2 dl=(uSun-vUV)/22.0;vec2 u=vUV+dl*fract(sin(dot(vUV,vec2(127.1,311.7)))*43758.5);vec3 c=vec3(0.0);float w=1.0;
  for(int i=0;i<22;i++){vec2 q=(u-uSun)*vec2(uAsp,1.0);c+=min(texture(uTex,u).rgb,vec3(3.0))*w*exp(-dot(q,q)*26.0);w*=0.965;u+=dl;}
  o=vec4(c/22.0,1.0);
}`;
const FS_COMP=`#version 300 es
precision highp float;
in vec2 vUV;uniform sampler2D uScene;uniform sampler2D uB1;uniform sampler2D uB2;uniform sampler2D uB3;
uniform float uSlow;uniform float uFlash;uniform float uHurt;uniform float uTime;uniform float uLDR;uniform vec2 uRes;uniform sampler2D uRay;uniform float uRayK;uniform vec4 uShk;
out vec4 o;
void main(){
  vec2 c=vUV-0.5;float r2=dot(c,c);vec2 uv=vUV;
  if(uShk.w>0.0){vec2 q=(vUV-uShk.xy)*vec2(uRes.x/uRes.y,1.0);float l=length(q)+1e-4;float b=smoothstep(0.09,0.0,abs(l-uShk.z));uv-=q/l*b*uShk.w*vec2(uRes.y/uRes.x,1.0);}
  float ca=(0.003+0.006*uSlow)*r2*2.0+0.0006;
  vec3 col;
  col.r=texture(uScene,uv+c*ca).r;col.g=texture(uScene,uv).g;col.b=texture(uScene,uv-c*ca).b;
  vec3 bl=texture(uB1,vUV).rgb*0.30+texture(uB2,vUV).rgb*0.32+texture(uB3,vUV).rgb*0.32;
  col+=bl*mix(1.0,1.9,uLDR);col+=texture(uRay,vUV).rgb*uRayK;
  float lum=dot(col,vec3(0.3,0.59,0.11));
  vec3 z=mix(vec3(lum),col,0.72)*vec3(0.86,0.66,0.70);
  z+=vec3(0.07,0.0,0.004)*r2*2.4;
  col=mix(col,z,uSlow*0.35);
  col*=1.0-r2*(1.0+0.9*uSlow);
  col+=vec3(0.9,0.02,0.05)*uHurt*r2*3.2;
  col+=vec3(1.0,0.86,0.86)*uFlash;
  col=max(mix(vec3(dot(col,vec3(0.3,0.59,0.11))),col,1.14),0.0);
  float rd=clamp((col.r-max(col.g,col.b))/(col.r+1e-3),0.0,1.0);col.b=mix(col.b,col.g+(col.b-col.g)*0.3,rd);
  col=(col*(2.51*col+0.03))/(col*(2.43*col+0.59)+0.14);
  col=pow(clamp(col,0.0,1.0),vec3(1.0/2.2));
  float gn=fract(sin(dot(vUV*uRes+uTime*61.0,vec2(12.9898,78.233)))*43758.5453);
  col+=(gn-0.5)*0.018;
  col*=0.988+0.012*sin(vUV.y*uRes.y*1.6);
  o=vec4(col,1.0);
}`;
const PB=prog(VS_BOX,FS_LIT),PM=prog(VS_MESH,FS_LIT),PF=prog(VS_FLOOR,FS_FLOOR),PS=prog(VS_FS,FS_SKY),PT=prog(VS_TR,FS_TR),PBR=prog(VS_FS,FS_BRIGHT),PBL=prog(VS_FS,FS_BLUR),PC=prog(VS_FS,FS_COMP),PR_=prog(VS_FS,FS_RAY),PSB=prog(VS_BOX,FS_NULL),PSM=prog(VS_MESH,FS_NULL);

// ---- unit cube ----
const CF=[[1,2,6,5],[0,4,7,3],[3,7,6,2],[0,1,5,4],[4,5,6,7],[0,3,2,1]];
const CN=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
const CV=[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5],[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]];
// bevelled cube: each corner is split into three vertices, one per face it touches. A face lists [corner, face axis].
const BF=[];
{const at=(k,a,h,c)=>[0,1,2].map(i=>Math.sign(CV[k][i])*(h-(i===a?0:c)));
 const addF=vs=>{const q=vs.map(([k,a])=>at(k,a,0.5,0.1));let n=norm(cross(sub(q[1],q[0]),sub(q[2],q[0])));const m=mul(q.reduce(add),1/q.length);if(dot(n,m)<0){vs=vs.slice().reverse();n=mul(n,-1)}BF.push({v:vs,n:n.map(x=>Math.abs(x)<1e-6?0:x)})};
 CF.forEach((f,i)=>addF(f.map(k=>[k,i>>1])));
 for(let i=0;i<8;i++){for(let j=i+1;j<8;j++){const df=[0,1,2].filter(a=>CV[i][a]!==CV[j][a]);if(df.length!==1)continue;const[a,b]=[0,1,2].filter(x=>x!==df[0]);addF([[i,a],[j,a],[j,b],[i,b]])}addF([[i,0],[i,1],[i,2]])}}
const cubeVBO=gl.createBuffer(),cubeIBO=gl.createBuffer();let CUBEN=0;
{const v=[],ix=[];let b=0;for(const f of BF){for(const[k,a]of f.v)v.push(...CV[k].map(x=>Math.sign(x)),...f.n,...[0,1,2].map(i=>i===a?0:1));for(let i=1;i<f.v.length-1;i++)ix.push(b,b+i,b+i+1);b+=f.v.length}CUBEN=ix.length;
 gl.bindBuffer(gl.ARRAY_BUFFER,cubeVBO);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,cubeIBO);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW)}
function instVAO(buf){const v=gl.createVertexArray();gl.bindVertexArray(v);
  gl.bindBuffer(gl.ARRAY_BUFFER,cubeVBO);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,36,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,36,12);gl.enableVertexAttribArray(7);gl.vertexAttribPointer(7,3,gl.FLOAT,false,36,24);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,cubeIBO);
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  for(let i=0;i<4;i++){gl.enableVertexAttribArray(2+i);gl.vertexAttribPointer(2+i,4,gl.FLOAT,false,80,i*16);gl.vertexAttribDivisor(2+i,1)}
  gl.enableVertexAttribArray(6);gl.vertexAttribPointer(6,4,gl.FLOAT,false,80,64);gl.vertexAttribDivisor(6,1);
  gl.bindVertexArray(null);return v}

// ---- instance emitters ----
const MAXI=7000,inst=new Float32Array(MAXI*20);let ni=0;
let ROUND=false; // characters get deep bevels, so limbs read as rounded instead of square
const bevel=(a,b,c)=>{const m=Math.min(a,b,c);return ROUND?m*0.33:Math.min(m*0.24,0.022+m*0.035)};
function pushI(c,x,y,z,col,tx,tz,ch){if(ni>=MAXI)return;const o=ni*20;
  inst[o]=x[0];inst[o+1]=x[1];inst[o+2]=x[2];inst[o+3]=tx;inst[o+4]=y[0];inst[o+5]=y[1];inst[o+6]=y[2];inst[o+7]=tz;
  inst[o+8]=z[0];inst[o+9]=z[1];inst[o+10]=z[2];inst[o+11]=ch;inst[o+12]=c[0];inst[o+13]=c[1];inst[o+14]=c[2];inst[o+15]=1;
  inst[o+16]=col[0];inst[o+17]=col[1];inst[o+18]=col[2];inst[o+19]=col[3];ni++}
let emitFn=pushI;
// tx,tz: size of the +y end relative to the -y end (1 = straight box)
// oriented box: centre, x-dir, y-dir (orthogonalised), sizes
function ob(c,xd,yd,sx,sy,sz,col,tx=1,tz=1){const x=norm(xd);let y=sub(yd,mul(x,dot(yd,x)));y=norm(y);const z=cross(x,y);emitFn(c,mul(x,sx),mul(y,sy),mul(z,sz),col,tx,tz,bevel(sx,sy,sz))}
// box spanning A→B with width w, depth d (depth axis follows hint)
function seg(A,B,w,d,hint,col,tx=1,tz=1){const yv=sub(B,A),L=len(yv);if(L<1e-5)return;const yn=mul(yv,1/L);let x=cross(yn,hint),xl=len(x);
  if(xl<1e-4){x=cross(yn,[0.31,0.9,0.13]);xl=len(x)}x=mul(x,1/xl);const z=cross(x,yn);
  emitFn([(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2],mul(x,w),yv,mul(z,d),col,tx,tz,bevel(w,L,d))}
// axis box with yaw
function abox(c,sx,sy,sz,col,yaw,tx=1,tz=1){const cy=Math.cos(yaw||0),s=Math.sin(yaw||0);emitFn(c,[cy*sx,0,-s*sx],[0,sy,0],[s*sz,0,cy*sz],col,tx,tz,bevel(sx,sy,sz))}
// free rotated box (euler y then x)
function rbox(c,sx,sy,sz,ry,rx,col){const cy=Math.cos(ry),sy_=Math.sin(ry),cx=Math.cos(rx),sx_=Math.sin(rx);
  emitFn(c,[cy*sx,0,-sy_*sx],[sy_*sx_*sy,cx*sy,cy*sx_*sy],[sy_*cx*sz,-sx_*sz,cy*cx*sz],col,1,1,bevel(sx,sy,sz))}

const staticBuf=gl.createBuffer(),dynBuf=gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER,dynBuf);gl.bufferData(gl.ARRAY_BUFFER,inst.byteLength,gl.DYNAMIC_DRAW);
const staticVAO=instVAO(staticBuf),dynVAO=instVAO(dynBuf);let nStatic=0;
function setStatics(arr){nStatic=arr.length/20;gl.bindBuffer(gl.ARRAY_BUFFER,staticBuf);gl.bufferData(gl.ARRAY_BUFFER,arr,gl.STATIC_DRAW)}

// ---- floor / trails / fullscreen ----
const floorVAO=gl.createVertexArray();{const S=420;gl.bindVertexArray(floorVAO);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-S,0,-S,-S,0,S,S,0,S,-S,0,-S,S,0,S,S,0,-S]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindVertexArray(null)}
const TRMAX=6000,TRD=new Float32Array(TRMAX*5);let trN=0;const TRS=[];
const trVAO=gl.createVertexArray(),trBuf=gl.createBuffer();{gl.bindVertexArray(trVAO);gl.bindBuffer(gl.ARRAY_BUFFER,trBuf);gl.bufferData(gl.ARRAY_BUFFER,TRD.byteLength,gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,20,12);gl.bindVertexArray(null)}
function strip(pts,mode,col){const s=trN;for(const q of pts){if(trN>=TRMAX)break;TRD.set(q,trN*5);trN++}if(trN-s>=3)TRS.push({s,n:trN-s,mode,col})}
const emptyVAO=gl.createVertexArray();

// ---- debris meshes (sliced geometry) ----
const DEB=[];
function meshVAO(data){const vao=gl.createVertexArray(),vbo=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,40,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,40,12);
  gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.FLOAT,false,40,24);gl.bindVertexArray(null);return{vao,vbo}}

// ---- render targets ----
let RW=2,RH=2;const T={};let QUAL=TOUCH?0.8:1;
function mkTex(w,h){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texImage2D(gl.TEXTURE_2D,0,HDR?gl.RGBA16F:gl.RGBA8,w,h,0,gl.RGBA,HDR?gl.HALF_FLOAT:gl.UNSIGNED_BYTE,null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{tex:t,fbo:f,w,h}}
function freeT(){for(const k in T){const t=T[k];if(!t)continue;if(t.tex)gl.deleteTexture(t.tex);if(t.fbo)gl.deleteFramebuffer(t.fbo);if(t.rbs)t.rbs.forEach(r=>gl.deleteRenderbuffer(r));T[k]=null}}
function resize(){
  const dpr=Math.min(window.devicePixelRatio||1,1.5)*QUAL;
  const w=Math.max(320,Math.floor(innerWidth*dpr)),h=Math.max(200,Math.floor(innerHeight*dpr));
  if(w===RW&&h===RH&&T.scene)return;RW=w;RH=h;canvas.width=w;canvas.height=h;freeT();
  T.scene=mkTex(w,h);
  const samples=Math.min(TOUCH?2:4,gl.getParameter(gl.MAX_SAMPLES));let ok=false;
  if(samples>1){const f=gl.createFramebuffer(),c=gl.createRenderbuffer(),d=gl.createRenderbuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);
    gl.bindRenderbuffer(gl.RENDERBUFFER,c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,samples,HDR?gl.RGBA16F:gl.RGBA8,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,c);
    gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,samples,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);
    ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
    if(ok)T.ms={fbo:f,rbs:[c,d]};else{gl.deleteFramebuffer(f);gl.deleteRenderbuffer(c);gl.deleteRenderbuffer(d)}}
  if(!ok){const d=gl.createRenderbuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,T.scene.fbo);gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);T.scene.rbs=[d]}
  const h2=n=>[Math.max(2,w>>n),Math.max(2,h>>n)];
  T.a1=mkTex(...h2(1));T.b1=mkTex(...h2(1));T.a2=mkTex(...h2(2));T.b2=mkTex(...h2(2));T.a3=mkTex(...h2(3));T.b3=mkTex(...h2(3));
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
}
addEventListener('resize',resize);
// sun shadow map: depth only, hardware-filtered compares
const SHN=2048,shTex=gl.createTexture(),shFbo=gl.createFramebuffer();
gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,shTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,SHN,SHN,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
gl.activeTexture(gl.TEXTURE0);gl.bindFramebuffer(gl.FRAMEBUFFER,shFbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shTex,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
const SHOK=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);
const SUN=norm([0.35,0.85,-0.4]),SHV=m4look([0,0,0],mul(SUN,-1),[0,1,0]),SHH=19;let SMAT=new Float32Array(16),nCast=0;
// follows the action, snapped to whole texels so shadow edges never shimmer
function shadowMat(f){const V=new Float32Array(SHV),t=2*SHH/SHN,x=V[0]*f[0]+V[4]*f[1]+V[8]*f[2],y=V[1]*f[0]+V[5]*f[1]+V[9]*f[2],z=V[2]*f[0]+V[6]*f[1]+V[10]*f[2];
  V[12]=-Math.round(x/t)*t;V[13]=-Math.round(y/t)*t;V[14]=-z-45;return m4mul(m4ortho(SHH,5,85),V)}
function drawShadow(f){SMAT=shadowMat(f);gl.bindFramebuffer(gl.FRAMEBUFFER,shFbo);gl.viewport(0,0,SHN,SHN);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);
  gl.useProgram(PSB.p);gl.uniformMatrix4fv(PSB.u.uVP,false,SMAT);
  gl.bindVertexArray(staticVAO);gl.drawElementsInstanced(gl.TRIANGLES,CUBEN,gl.UNSIGNED_SHORT,0,nStatic);
  gl.bindVertexArray(dynVAO);gl.drawElementsInstanced(gl.TRIANGLES,CUBEN,gl.UNSIGNED_SHORT,0,nCast);
  if(DEB.length){gl.useProgram(PSM.p);gl.uniformMatrix4fv(PSM.u.uVP,false,SMAT);for(const g of DEB){gl.uniformMatrix4fv(PSM.u.uM,false,g.m);gl.bindVertexArray(g.vao);gl.drawArrays(gl.TRIANGLES,0,g.n)}}
  shadowHero();gl.disable(gl.POLYGON_OFFSET_FILL)}
// point lights for this frame: blade, sparks, shots, the core. The strongest NPL near the camera are used.
let LTS=[];const PLD=new Float32Array(NPL*4),PCD=new Float32Array(NPL*3);let nPL=0;
function light(p,r,c,i){if(i>0.02)LTS.push({p,r,c,i})}
function packLights(eye){if(LTS.length>NPL){for(const l of LTS)l.w=l.i/(1+0.012*dot(sub(l.p,eye),sub(l.p,eye)));LTS.sort((a,b)=>b.w-a.w)}nPL=Math.min(LTS.length,QUAL<0.7?4:NPL);
  for(let i=0;i<nPL;i++){const l=LTS[i];PLD.set(l.p,i*4);PLD[i*4+3]=l.r;PCD[i*3]=l.c[0]*l.i;PCD[i*3+1]=l.c[1]*l.i;PCD[i*3+2]=l.c[2]*l.i}}
function setLit(P,cam,refl){const u=P.u;gl.uniform3fv(u.uCam,cam.eye);gl.uniform3fv(u.uFog,FOG);gl.uniform1f(u.uFogK,0.011);gl.uniformMatrix4fv(u.uSM,false,SMAT);gl.uniform1i(u.uShT,7);gl.uniform1f(u.uShOn,SHOK?1:0);
  gl.uniform4fv(u.uPL,PLD);gl.uniform3fv(u.uPC,PCD);gl.uniform1i(u.uNPL,refl?Math.min(nPL,3):nPL);if(u.uRefl)gl.uniform1f(u.uRefl,refl)}

// ---- frame render ----
const SHD=new Float32Array(80),RNG=new Float32Array(24);
const FOG=[0.03,0.004,0.008];
function drawLit(VP,refl,cam){
  gl.useProgram(PB.p);gl.uniformMatrix4fv(PB.u.uVP,false,VP);setLit(PB,cam,refl);gl.uniform1f(PB.u.uHeat,0);
  gl.bindVertexArray(staticVAO);gl.drawElementsInstanced(gl.TRIANGLES,CUBEN,gl.UNSIGNED_SHORT,0,nStatic);
  gl.bindVertexArray(dynVAO);gl.drawElementsInstanced(gl.TRIANGLES,CUBEN,gl.UNSIGNED_SHORT,0,ni);
  if(DEB.length){gl.useProgram(PM.p);gl.uniformMatrix4fv(PM.u.uVP,false,VP);setLit(PM,cam,refl);
    for(const g of DEB){gl.uniformMatrix4fv(PM.u.uM,false,g.m);gl.uniform1f(PM.u.uHeat,g.heat);gl.bindVertexArray(g.vao);gl.drawArrays(gl.TRIANGLES,0,g.n)}}
  drawHero(VP,refl,cam);
}
function pass(p,dst,src,set){gl.bindFramebuffer(gl.FRAMEBUFFER,dst?dst.fbo:null);gl.viewport(0,0,dst?dst.w:RW,dst?dst.h:RH);gl.useProgram(p.p);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,src.tex);gl.uniform1i(p.u.uTex,0);if(set)set();gl.drawArrays(gl.TRIANGLES,0,3)}
function render(cam,fx){
  gl.bindBuffer(gl.ARRAY_BUFFER,dynBuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,inst,0,ni*20);
  const PR=m4persp(cam.fov,RW/RH,0.1,600),VM=m4look(cam.eye,cam.tgt,[0,1,0]),VP=m4mul(PR,VM);
  const VPm=new Float32Array(VP);VPm[4]*=-1;VPm[5]*=-1;VPm[6]*=-1;VPm[7]*=-1;
  for(const g of DEB)g.m=m4trs(g.pos,g.q,g.scale);packLights(cam.eye);if(SHOK)drawShadow(cam.focus||[0,0,0]);
  gl.bindFramebuffer(gl.FRAMEBUFFER,T.ms?T.ms.fbo:T.scene.fbo);gl.viewport(0,0,RW,RH);
  gl.depthMask(true);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  // sky
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.depthMask(false);
  const cf=norm(sub(cam.tgt,cam.eye)),crr=norm(cross(cf,[0,1,0])),cu=cross(crr,cf);
  gl.useProgram(PS.p);gl.uniform3fv(PS.u.uCF,cf);gl.uniform3fv(PS.u.uCR,crr);gl.uniform3fv(PS.u.uCU,cu);gl.uniform1f(PS.u.uTan,Math.tan(cam.fov/2));gl.uniform1f(PS.u.uAsp,RW/RH);gl.uniform1f(PS.u.uTime,fx.time);
  gl.bindVertexArray(emptyVAO);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);
  // mirrored world for the glossy floor
  gl.frontFace(gl.CW);drawLit(VPm,1,cam);gl.frontFace(gl.CCW);
  // floor
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  gl.useProgram(PF.p);gl.uniformMatrix4fv(PF.u.uVP,false,VP);setLit(PF,cam,0);gl.uniform1f(PF.u.uTime,fx.time);
  gl.uniform4fv(PF.u.uSh,SHD);gl.uniform4fv(PF.u.uRing,RNG);
  gl.bindVertexArray(floorVAO);gl.drawArrays(gl.TRIANGLES,0,6);gl.disable(gl.BLEND);
  // world
  drawLit(VP,0,cam);
  // additive: blade trails, cut plane
  if(TRS.length){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);gl.disable(gl.CULL_FACE);
    gl.bindBuffer(gl.ARRAY_BUFFER,trBuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,TRD,0,trN*5);
    gl.useProgram(PT.p);gl.uniformMatrix4fv(PT.u.uVP,false,VP);gl.bindVertexArray(trVAO);
    for(const s of TRS){gl.uniform3fv(PT.u.uCol,s.col);gl.uniform1f(PT.u.uMode,s.mode);gl.drawArrays(s.tri?gl.TRIANGLES:gl.TRIANGLE_STRIP,s.s,s.n)}
    gl.depthMask(true);gl.disable(gl.BLEND)}
  if(T.ms){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,T.ms.fbo);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,T.scene.fbo);gl.blitFramebuffer(0,0,RW,RH,0,0,RW,RH,gl.COLOR_BUFFER_BIT,gl.NEAREST)}
  // post
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.bindVertexArray(emptyVAO);
  pass(PBR,T.a1,T.scene,()=>{gl.uniform2f(PBR.u.uTx,1/RW,1/RH);gl.uniform1f(PBR.u.uThr,HDR?1.0:0.72)});
  pass(PBL,T.b1,T.a1,()=>gl.uniform2f(PBL.u.uDir,1/T.a1.w,0));pass(PBL,T.a1,T.b1,()=>gl.uniform2f(PBL.u.uDir,0,1/T.a1.h));
  pass(PBL,T.b2,T.a1,()=>gl.uniform2f(PBL.u.uDir,1/T.a2.w,0));pass(PBL,T.a2,T.b2,()=>gl.uniform2f(PBL.u.uDir,0,1/T.a2.h));
  pass(PBL,T.b3,T.a2,()=>gl.uniform2f(PBL.u.uDir,1/T.a3.w,0));pass(PBL,T.a3,T.b3,()=>gl.uniform2f(PBL.u.uDir,0,1/T.a3.h));
  const prj=(q,w)=>{const x=VP[0]*q[0]+VP[4]*q[1]+VP[8]*q[2]+VP[12]*w,y=VP[1]*q[0]+VP[5]*q[1]+VP[9]*q[2]+VP[13]*w,k=VP[3]*q[0]+VP[7]*q[1]+VP[11]*q[2]+VP[15]*w;return[x/k*0.5+0.5,y/k*0.5+0.5,k]};
  const sn=prj([0,0.1338,0.991],0),off=Math.max(Math.abs(sn[0]-0.5),Math.abs(sn[1]-0.5)),rk=sn[2]>0.05?sat((1.15-off)/0.6):0;
  if(rk>0)pass(PR_,T.b2,T.a2,()=>{gl.uniform2f(PR_.u.uSun,sn[0],sn[1]);gl.uniform1f(PR_.u.uAsp,RW/RH)});
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,RW,RH);gl.useProgram(PC.p);
  gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,T.b2.tex);gl.uniform1i(PC.u.uRay,4);gl.uniform1f(PC.u.uRayK,rk*0.34);
  {const k=fx.shock;let v=[0,0,0,0];if(k){const q=prj(k.p,1);if(q[2]>0.1)v=[q[0],q[1],k.r,k.a]}gl.uniform4fv(PC.u.uShk,v)}
  [T.scene,T.a1,T.a2,T.a3].forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t.tex)});
  gl.uniform1i(PC.u.uScene,0);gl.uniform1i(PC.u.uB1,1);gl.uniform1i(PC.u.uB2,2);gl.uniform1i(PC.u.uB3,3);
  gl.uniform1f(PC.u.uSlow,fx.slow);gl.uniform1f(PC.u.uFlash,fx.flash);gl.uniform1f(PC.u.uHurt,fx.hurt);gl.uniform1f(PC.u.uTime,fx.time);gl.uniform1f(PC.u.uLDR,HDR?0:1);gl.uniform2f(PC.u.uRes,RW,RH);
  gl.drawArrays(gl.TRIANGLES,0,3);gl.activeTexture(gl.TEXTURE0);
}
