// Surfaces made in code: colour, relief and roughness from layered noise. Nothing to download.
import * as T from 'three';
const rnd=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const rng=rnd;
export function noise(N,px,py,oct,seed,gain=.5){           // tileable, 0..1
  const o=new Float32Array(N*N);let a=1,sum=0;
  for(let k=0;k<oct;k++){const X=px<<k,Y=py<<k;if(X>N||Y>N)break;const r=rnd(seed+k*977),L=new Float32Array(X*Y);for(let i=0;i<L.length;i++)L[i]=r();
    const ix=new Int32Array(N),jx=new Int32Array(N),fx=new Float32Array(N);for(let i=0;i<N;i++){const u=i*X/N,b=Math.floor(u),f=u-b;ix[i]=b%X;jx[i]=(b+1)%X;fx[i]=f*f*(3-2*f)}
    for(let j=0;j<N;j++){const w=j*Y/N,b=Math.floor(w),f0=w-b,f=f0*f0*(3-2*f0),A=(b%Y)*X,B=((b+1)%Y)*X;for(let i=0;i<N;i++){const p=ix[i],q=jx[i],t=fx[i];const u=L[A+p]+(L[A+q]-L[A+p])*t,v=L[B+p]+(L[B+q]-L[B+p])*t;o[j*N+i]+=a*(u+(v-u)*f)}}
    sum+=a;a*=gain}
  for(let i=0;i<o.length;i++)o[i]/=sum;return o;
}
export const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
// f(u,v,i,out): out=[r,g,b (0..1 display), height, roughness, metal]
export function surface(N,f,bump=2,o={}){
  const n=N*N,c=new Uint8Array(n*4),m=new Uint8Array(n*4),r=new Uint8Array(n*4),h=new Float32Array(n),q=[0,0,0,0,.5,0],k=v=>Math.max(0,Math.min(255,v*255+.5));
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const p=j*N+i;q[5]=0;f((i+.5)/N,(j+.5)/N,p,q);c[p*4]=k(q[0]);c[p*4+1]=k(q[1]);c[p*4+2]=k(q[2]);c[p*4+3]=255;h[p]=q[3];r[p*4]=255;r[p*4+1]=k(q[4]);r[p*4+2]=k(q[5]);r[p*4+3]=255}
  const s=bump*N/256;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const p=j*N+i,a=(h[j*N+(i+N-1)%N]-h[j*N+(i+1)%N])*s,b=(h[(j+N-1)%N*N+i]-h[(j+1)%N*N+i])*s,l=1/Math.hypot(a,b,1);m[p*4]=k(a*l*.5+.5);m[p*4+1]=k(b*l*.5+.5);m[p*4+2]=k(l*.5+.5);m[p*4+3]=255}
  const t=(d,srgb)=>{const x=new T.DataTexture(d,N,N,T.RGBAFormat);x.wrapS=x.wrapT=T.RepeatWrapping;x.magFilter=T.LinearFilter;x.minFilter=T.LinearMipmapLinearFilter;x.generateMipmaps=true;x.anisotropy=o.aniso||8;if(srgb)x.colorSpace=T.SRGBColorSpace;x.needsUpdate=true;return x};
  const out={map:t(c,true),normalMap:t(m),roughnessMap:t(r)};if(o.metal)out.metalnessMap=out.roughnessMap;return out;
}
export function painted(w,h,draw){const k=document.createElement('canvas');k.width=w;k.height=h;draw(k.getContext('2d'),w,h);const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}

export const TEX={
  floor(N){const a=noise(N,3,3,7,1),b=noise(N,24,24,4,2),c=noise(N,2,30,5,3),d=noise(N,5,5,6,4);          // sealed concrete, worn lane marks, damp patches
    return surface(N,(u,v,i,o)=>{let g=.50+.20*(a[i]-.5)+.10*(b[i]-.5)-.10*sm(.60,.78,c[i]);const wet=sm(.54,.64,d[i]);let r=g*1.01,G=g*1.0,B=g*.965,h=.5+.10*(b[i]-.5),ro=.34+.25*(a[i]-.4)+.16*(c[i]-.5);
      const jx=Math.min(Math.abs(u-0),Math.abs(1-u)),jy=Math.min(v,1-v);const j=Math.max(sm(.0032,.0014,jx),sm(.0032,.0014,jy));                             // expansion joints
      const lx=Math.min(Math.abs(u-1/3),Math.abs(u-2/3)),dv=(v*4)%1,mark=sm(.0125,.0112,lx)*sm(.10,.105,dv)*sm(.60,.595,dv)*sm(.30,.46,b[i]*.6+a[i]*.4+.06);
      if(mark>0){r+=(.80-r)*mark;G+=(.82-G)*mark;B+=(.76-B)*mark;h+=.05*mark;ro+=(.5-ro)*mark}
      const k=1-.22*wet;r*=k;G*=k;B*=k;ro=ro+(.05-ro)*wet*.92;h=h*(1-wet*.9)+.5*wet*.9;
      if(j){r*=1-.72*j;G*=1-.72*j;B*=1-.72*j;h-=.35*j;ro+=(.8-ro)*j}
      o[0]=r;o[1]=G;o[2]=B;o[3]=h;o[4]=Math.max(.04,ro)},1.6,{aniso:16})},
  steel(N){const a=noise(N,6,6,5,11),b=noise(N,40,2,3,12),c=noise(N,14,14,3,13);                         // galvanised, slotted uprights
    return surface(N,(u,v,i,o)=>{const g=.60+.16*(c[i]-.5)+.08*(b[i]-.5)-.12*sm(.6,.8,a[i]);o[0]=g*.98;o[1]=g;o[2]=g*1.02;o[3]=.5+.05*(b[i]-.5);o[4]=.36+.3*(a[i]-.4);o[5]=.92},1.2,{metal:1})},
  pvc(N){const a=noise(N,4,4,6,21),b=noise(N,50,3,4,22),c=noise(N,3,3,4,23);                             // white growing channel with algae traces
    return surface(N,(u,v,i,o)=>{const s=sm(.56,.80,c[i]*.6+b[i]*.4);const g=.86+.06*(a[i]-.5);o[0]=g*(1-.16*s);o[1]=g*(1-.05*s);o[2]=g*(.985-.26*s);o[3]=.5+.05*b[i];o[4]=.30+.25*a[i]},.7)},
  panel(N){const a=noise(N,4,4,6,31),b=noise(N,2,40,4,32);                                              // insulated wall panels
    return surface(N,(u,v,i,o)=>{const e=Math.min(u,1-u),w=(v*16)%1,rib=Math.min(1,sm(0,.12,w)*sm(1,.88,w));const j=sm(.010,.004,e);let g=.72+.05*(a[i]-.5)-.10*sm(.55,.85,b[i])*sm(1,.2,v);g*=1-.55*j;o[0]=g*.98;o[1]=g;o[2]=g*.985;o[3]=.5+.28*rib-.5*j;o[4]=.42+.2*(a[i]-.5)},1.0)},
  wood(N){const a=noise(N,2,3,5,41),b=noise(N,2,64,4,42),w=b,c=noise(N,3,3,5,43);
    return surface(N,(u,v,i,o)=>{const ring=Math.pow(.5+.5*Math.sin((v*5+a[i]*3.2)*6.283),2),g=.16*ring+.52*w[i]+.32*c[i];const k=sm(.25,.85,g);o[0]=.76-.24*k;o[1]=.62-.25*k;o[2]=.45-.22*k;o[3]=.5+.4*(b[i]-.5)-.12*k;o[4]=.72+.2*(b[i]-.5)},2.4)},
  hdpe(N){const a=noise(N,6,6,5,51),b=noise(N,30,4,4,52),c=noise(N,3,3,5,53);                            // scuffed plastic drum, tinted by vertex colour
    return surface(N,(u,v,i,o)=>{const s=sm(.62,.80,b[i]*.5+c[i]*.5);const g=.86+.10*(a[i]-.5)+.14*s;o[0]=o[1]=o[2]=g;o[3]=.5+.10*a[i]-.1*s;o[4]=.30+.35*s+.15*a[i]},.9)},
  leaf(N){const a=noise(N,10,10,5,61),b=noise(N,26,26,3,62);                                             // u across, v from stem to tip
    return surface(N,(u,v,i,o)=>{const s=Math.abs(u-.5)*2,mid=sm(.10*(1-v)+.012,.0,s);let vein=0;const q=v*7-s*2.6+(a[i]-.5)*.5,f=Math.abs(q-Math.round(q));vein=sm(.10,.0,f)*sm(1,.65,s)*sm(0,.06,s);
      const q2=(v*20+s*9)*(1)+(a[i]-.5)*3,f2=Math.abs(q2-Math.round(q2));const fine=sm(.22,0,f2)*.35;const V=Math.max(mid,vein*.75,fine*.6),bl=b[i]*.6+a[i]*.4;
      const g=.86+.36*(bl-.5);o[0]=g*.93+.20*V;o[1]=g+.10*V;o[2]=g*.80+.24*V;o[3]=.5+.55*(bl-.5)-.30*vein-.14*fine+.45*mid;o[4]=.40+.25*bl},2.6)},
  weave(N){const a=noise(N,16,16,3,81);                                                                  // knitted cloth
    return surface(N,(u,v,i,o)=>{const x=u*32,y=v*32+.5*Math.abs(((x%1)+1)%1-.5)*2,k=Math.pow(Math.abs(Math.sin(x*Math.PI)),.6)*Math.pow(Math.abs(Math.sin(y*Math.PI)),.5);o[0]=o[1]=o[2]=.80+.24*k+.1*(a[i]-.5);o[3]=.3+.6*k;o[4]=.9},1.5)},
  skin(N){const a=noise(N,20,20,4,71),b=noise(N,5,5,5,72);                                                // generic fine pores and speckle for fruit
    return surface(N,(u,v,i,o)=>{const g=.94+.12*(b[i]-.5)+.06*(a[i]-.5);o[0]=o[1]=o[2]=g;o[3]=.5+.25*(a[i]-.5);o[4]=.5+.5*(b[i]-.5)},.7)}
};
