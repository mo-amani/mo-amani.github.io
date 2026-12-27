/* One set of fibres, four forms. Each strand is 20 points; the GPU blends between forms and shades every strand as a round filament. */
const M=20,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
let seed=11;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647};
function resample(P,n){const s=[0];for(let i=1;i<P.length;i++)s.push(s[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const L=s.at(-1),o=[];let j=1;for(let i=0;i<n;i++){const d=L*i/(n-1);while(j<P.length-1&&s[j]<d)j++;const f=clamp((d-s[j-1])/(s[j]-s[j-1]||1));o.push([lerp(P[j-1][0],P[j][0],f),lerp(P[j-1][1],P[j][1],f)])}return o}
/* a trefoil ribbon: 60 tracks that gather into a rope, then open into a sheet, turning as they go */
function ribbon(){const TR=60,SG=16,c=t=>[(Math.sin(t)+2*Math.sin(2*t))*166,(Math.cos(t)-2*Math.cos(2*t))*-150-10,-Math.sin(3*t)*200],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
 return[TR*SG,s=>{const k=s/TR|0,j=s%TR,ly=j%2,u=((j>>1)+.5)/(TR/2)*2-1;return i=>{const t=(k-.03+i/(M-1)*1.06)/SG*Math.PI*2,p=c(t),a=c(t-.01),b=c(t+.01),T=nm(b.map((v,q)=>v-a[q])),n=nm(cross(T,[.15,.1,1])),e=cross(T,n),op=.5-.5*Math.cos(t*3+.6),w=lerp(26,142,op**1.3),tw=t*1.5+.4,g=u*1.15*(1-op)*2.6,uu=u*w*Math.cos(g),vv=u*w*Math.sin(g)*.9+(ly?1:-1)*lerp(13,5,op)+Math.cos(u*Math.PI*.5)*op*26,C=Math.cos(tw),S=Math.sin(tw),x=uu*C-vv*S,y=uu*S+vv*C,dark=Math.abs(u)>.62||Math.abs(u)<.1;return[p[0]+n[0]*x+e[0]*y,p[1]+n[1]*x+e[1]*y,p[2]+n[2]*x+e[2]*y,(dark?1:-1)*lerp(64,84,op)]}}]}
function beam(D,N){const S=5.3,LY=3,want=Math.floor(N/LY),src=D.lines.map(l=>{const P=[];let n=0;for(let i=1;i<l.length;i+=5){P.push([l[i]/50*S-530,(l[i+1]/50-20)*S]);const k=P.length;if(k>1)n+=Math.hypot(P[k-1][0]-P[k-2][0],P[k-1][1]-P[k-2][1])}return{m:l[0],P,n}});
 let t=90,pc;do{pc=[];for(const l of src){const k=Math.max(1,Math.round(l.n/t)),Q=resample(l.P,k*(M-1)+1);for(let i=0;i<k;i++)pc.push({m:l.m,P:Q.slice(i*(M-1),i*(M-1)+M)})}t+=6}while(pc.length>want);pc.sort((a,b)=>b.P[9][1]-a.P[9][1]);
 return s=>{const p=pc[Math.min(pc.length-1,(s/LY|0)*pc.length/want|0)],z=(s%LY-1)*30;return i=>[p.P[i][0],p.P[i][1]*1.12,z,(p.m?-1:1)*56]}}
function lattice(N){const C=8,R=6,th=.52,l=1010/(C*Math.cos(th)),a=l*Math.sin(th),dx=l*Math.cos(th),row=l*1.28-a,B=[],V=(i,r)=>[(i-C/2)*dx,(r-R/2)*row+((i+r)%2?a/2:-a/2)];for(let z=-1;z<2;z++)for(let r=0;r<=R;r++)for(let i=0;i<=C;i++){if(i<C)B.push([V(i,r),V(i+1,r),z,rnd()<.45]);if(r<R&&(i+r)%2==0)B.push([V(i,r),V(i,r+1),z,rnd()<.45])}B.sort((p,q)=>q[0][1]-p[0][1]);
 return s=>{const k=s*B.length/N*4%B.length|0,c=Math.floor(s*4/N),b=B[k],n=Math.hypot(b[1][0]-b[0][0],b[1][1]-b[0][1]),nx=-(b[1][1]-b[0][1])/n,ny=(b[1][0]-b[0][0])/n;return i=>{const t=i/(M-1),g=c*Math.PI/2+t*4.2,o=Math.cos(g)*7;return[lerp(b[0][0],b[1][0],t)+nx*o,lerp(b[0][1],b[1][1],t)+ny*o,b[2]*120+Math.sin(g)*7,(b[3]?1:-1)*92]}}}
function mycelium(N){const T=[];for(let s=0;s<N;s++){let x=0,y=20,z=0,a,e,g=0;if(s<13){a=s/13*Math.PI*2;e=(rnd()-.5)*1.1}else{let p,k=0;do p=T[Math.floor(rnd()**1.35*T.length)];while(++k<20&&(p.out||p.g>8));const j=6+Math.floor(rnd()*14);[x,y,z]=p.P[j];a=p.A[j]+(rnd()<.5?-1:1)*(.35+rnd()*.6);e=p.e*.6+(rnd()-.5)*.8;g=p.g+1}const P=[],A=[],st=(9.5-g*.5)*(.7+rnd()*.6),bend=(rnd()-.5)*.1;for(let i=0;i<M;i++){P.push([x,y,z]);A.push(a);a+=bend+(rnd()-.5)*.2;x+=Math.cos(a)*Math.cos(e)*st;y+=Math.sin(a)*Math.cos(e)*st;z+=Math.sin(e)*st}T.push({P,A,e,g,out:(x/520)**2+(y/440)**2+(z/220)**2>1})}
 return s=>i=>[...T[s].P[i],(s%7==3?1:-1)*Math.max(16,100-T[s].g*17-i*.8)]}
const VS=`#version 300 es
precision highp float;precision highp sampler2D;uniform sampler2D tx;uniform int N,A,B;uniform float K,Q,S,T,R,L,sc;uniform vec2 c,res,rot,m;out float vV,vM,vH,vG,vZ;out vec3 vT,vN;
float h(float n){return fract(sin(n*12.9898)*43758.5453);}
vec4 F(int f,float x){x=clamp(x,0.,19.);int i=int(x),y=f*N+gl_InstanceID;return mix(texelFetch(tx,ivec2(i,y),0),texelFetch(tx,ivec2(min(i+1,19),y),0),fract(x));}
float g_;vec4 P(float x){float s=float(gl_InstanceID),n=float(N),q=clamp((Q-fract(s/n*3.)*.82)/.18,0.,1.);x=min(x,q*19.);float r=h(s),k=smoothstep(0.,1.,clamp(K*1.7-r*.7,0.,1.));vec4 a=F(A,x),b=F(B,x),p=vec4(mix(a.xyz,b.xyz,k),mix(abs(a.w),abs(b.w),k));float w=sin(k*3.1416);
 p.xyz+=w*vec3(sin(r*40.+x*.12)*150.,cos(r*70.+x*.1)*120.,(h(s+3.)-.5)*520.);
 float u=S*(.35+r);p.xyz+=u*vec3(sin(s*.37+x*.16+T*.5)*300.+(r-.5)*500.,cos(s*.21+x*.13+T*.4)*240.-u*160.,(h(s+9.)-.5)*800.);
 p.z+=sin(T*.9+p.x*.006+p.y*.004)*5.;g_=mix(step(a.w,0.),step(b.w,0.),k);return p;}
vec3 V(vec3 p){float a=cos(rot.x),b=sin(rot.x),d=cos(rot.y),e=sin(rot.y);p=vec3(p.x*a+p.z*b,p.y,-p.x*b+p.z*a);return vec3(p.x,p.y*d-p.z*e,p.y*e+p.z*d);}
vec3 G(vec3 p,out float f){float w=2400./(2400.-p.z);vec2 s=c+p.xy*w*sc,d=s-m;float l=length(d)+.01;f=max(0.,1.-l/R)*L;s+=d/l*f*f*R*.34;return vec3(s,w);}
void main(){float i=float(gl_VertexID>>1),sd=(gl_VertexID&1)==1?1.:-1.,f,f1;vec4 p=P(i);vG=g_;vec3 v=V(p.xyz),a=V(P(i-1.).xyz),b=V(P(i+1.).xyz);if(i<.5)a=v;if(i>18.5)b=v;vec3 s=G(v,f),sa=G(a,f1),sb=G(b,f1);vec2 t=sb.xy-sa.xy;float tl=length(t);t=tl>.001?t/tl:vec2(1.,0.);vec2 n=vec2(-t.y,t.x);
 float s0=float(gl_InstanceID)/float(N),q=clamp((Q-fract(s0*3.)*.82)/.18,0.,1.);float w=max(p.w*.05*sc*s.z*(1.+f*.5),.55)*(q<=0.?0.:1.)*((i<.5||i>18.5)?mix(A==0?1.:.55,B==0?1.:.55,K):1.);
 s.xy+=n*sd*w;vV=sd;vZ=v.z;vN=vec3(n,0.);vec3 td=b-a;vT=length(td)>.001?normalize(td):vec3(1.,0.,0.);vH=f;vM=(1.-step(1.,q))*smoothstep(q*19.-5.,q*19.,i);
 gl_Position=vec4(s.x/res.x*2.-1.,1.-s.y/res.y*2.,clamp(-v.z/2400.,-.99,.99),1.);}`;
const FS=`#version 300 es
precision highp float;in float vV,vM,vH,vG,vZ;in vec3 vT,vN;uniform vec2 li;out vec4 o;
vec3 ramp(float v){vec3 a=vec3(.04,.42,.44),b=vec3(.25,.66,.42),c=vec3(.95,.72,.16),d=vec3(.86,.27,.16);v=clamp(v,0.,1.)*3.;return v<1.?mix(a,b,v):v<2.?mix(b,c,v-1.):mix(c,d,v-2.);}
void main(){float z=sqrt(max(0.,1.-vV*vV));vec3 n=normalize(vN*vV+vec3(0.,0.,1.)*z),l=normalize(vec3(li,1.1)),H=normalize(l+vec3(0.,0.,1.));float d=max(dot(n,l),0.),th=dot(normalize(vT),H),sp=pow(max(0.,1.-th*th),38.)*pow(max(dot(n,H),0.),7.);
 vec3 k=mix(vec3(.055,.115,.112),vec3(.75,.5,.12),vG);k=mix(k,ramp(vH*1.25),smoothstep(.02,.4,vH));float ao=smoothstep(-420.,260.,vZ);vec3 c=k*(.62+.5*d)*mix(.62,1.08,ao)+mix(vec3(.3,.42,.42),vec3(.5,.38,.16),vG)*sp;c=mix(c,vec3(1.,.42,.1),vM);o=vec4(c,1.);}`;
export async function hero(still,data){
 const cv=document.querySelector('#heroC'),gl=cv.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true});if(!gl)throw'no webgl2';
 const D=await data,[N,rb]=ribbon(),X=new Float32Array(N*4*M*4);
 [rb,beam(D.c100,N),lattice(N),mycelium(N)].forEach((f,k)=>{for(let s=0;s<N;s++){const g=f(s);for(let i=0;i<M;i++)X.set(g(i),(k*N+s)*M*4+i*4)}});
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o},pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw gl.getProgramInfoLog(pr);gl.useProgram(pr);
 const u=new Proxy({},{get:(o,k)=>o[k]??=gl.getUniformLocation(pr,k)});gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,M,N*4,0,gl.RGBA,gl.FLOAT,X);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);gl.bindVertexArray(gl.createVertexArray());gl.enable(gl.DEPTH_TEST);gl.uniform1i(u.N,N);
 const sec=document.querySelector('#hero'),bs=[...document.querySelectorAll('[data-form]')],st={A:0,B:0,K:1,Q:still?1:0,mx:-1e4,my:-1e4,L:0,on:false,yaw:0,pit:0,t:0,hold:0,user:false};let W,H,d,vis=true,run=false,last=0,drag=null,spin=0,sv=0;
 const size=()=>{const r=cv.getBoundingClientRect();d=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;gl.viewport(0,0,cv.width,cv.height);wake()};
 const go=(f,user)=>{if(user)st.user=true;if(f==st.B)return;if(st.K<1&&st.K>.5||st.K>=1){st.A=st.B}st.B=f;st.K=still?1:0;st.hold=0;bs.forEach((b,i)=>b.setAttribute('aria-pressed',i==f));wake()};bs.forEach((b,i)=>b.onclick=()=>go(i,true));
 const pos=e=>{const r=cv.getBoundingClientRect();st.mx=e.clientX-r.left;st.my=e.clientY-r.top;st.on=true;if(drag!=null){sv=(e.clientX-drag)*.008;spin+=sv;drag=e.clientX}wake()};
 sec.addEventListener('pointermove',pos);cv.addEventListener('pointerdown',e=>{drag=e.clientX;pos(e)});addEventListener('pointerup',e=>{drag=null;if(e.pointerType!='mouse')st.on=false});addEventListener('pointercancel',()=>{drag=null;st.on=false});sec.addEventListener('pointerleave',()=>{st.on=false});
 const wake=()=>{if(!run&&vis){run=true;last=performance.now();requestAnimationFrame(frame)}};
 function frame(n){if(!vis){run=false;return}const raw=Math.min(.25,(n-last)/1000),dt=Math.min(.05,raw);last=n;st.t+=dt;const small=W<821,sc=small?Math.min(W/1060,H*.52/1000)*.94:Math.min(H*.8/1000,W*.56/1060);
  if(st.Q<1.02&&!still)st.Q=Math.min(1.02,st.Q+raw/3.6);if(st.K<1)st.K=Math.min(1,st.K+raw/2.6);else if(st.Q>1&&!st.user&&!still){st.hold+=dt;if(st.hold>(st.B?4.5:7))go((st.B+1)%4)}
  st.L=lerp(st.L,st.on?1:0,Math.min(1,dt*7));const cx=small?W/2:W*.7,cy=small?H*.335:H*.53,face=st.B==0?1:1.5;if(drag==null){spin+=sv+(st.B||still?0:dt*.16);sv*=.94;if(st.B){const q=Math.round(spin/Math.PI/2)*Math.PI*2;spin+=(q-spin)*Math.min(1,dt*1.1)}}
  const ty=(st.on&&!small?clamp((st.mx-cx)/W,-.8,.5)*.8*face:Math.sin(st.t*.5)*.17*face)+spin,tp=st.on&&!small?clamp((st.my-cy)/H,-.5,.5)*-.35*face:(st.B?.12:-.12);st.yaw=lerp(st.yaw,still?spin:ty,Math.min(1,dt*(drag!=null?14:3.4)));st.pit=lerp(st.pit,still?0:tp,Math.min(1,dt*3.4));
  const y=sec.getBoundingClientRect().top,S=still?0:clamp((-y-H*.12)/(H*.8));gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform1i(u.A,st.A);gl.uniform1i(u.B,st.B);gl.uniform1f(u.K,st.K);gl.uniform1f(u.Q,st.Q);gl.uniform1f(u.S,S*S);gl.uniform1f(u.T,still?0:st.t);gl.uniform1f(u.R,(small?74:130)*d);gl.uniform1f(u.L,st.L);gl.uniform1f(u.sc,sc*d);gl.uniform2f(u.c,cx*d,cy*d);gl.uniform2f(u.res,cv.width,cv.height);gl.uniform2f(u.rot,st.yaw,st.pit);gl.uniform2f(u.m,st.mx*d,st.my*d);gl.uniform2f(u.li,st.on?clamp((st.mx-cx)/300,-1,1):-.6,-.7);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,M*2,N);if(still&&st.L<.01&&!st.on&&drag==null&&Math.abs(sv)<.001){run=false;return}requestAnimationFrame(frame)}
 new ResizeObserver(size).observe(cv);new IntersectionObserver(e=>{vis=e.at(-1).isIntersecting;wake()}).observe(cv);size();if(new URLSearchParams(location.search).has('test'))window.HR={st,go,N}
}
