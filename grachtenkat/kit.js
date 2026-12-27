// Building blocks: painted textures, materials, merged geometry, colliders.
import * as T from 'three';
import {Q,scene,env} from './engine.js?v=12';
export function rng(s){let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const R=rng(7),rr=(a,b)=>a+(b-a)*R();
const cv=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:true})]};
const g3=v=>{v=Math.max(0,Math.min(255,Math.round(v)));return`rgb(${v},${v},${v})`};
// paint(colour ctx, height ctx, size). The height painting becomes the surface relief.
function surface(paint,bump=2,o={}){
  const N=o.n||Q.tex,[c,x]=cv(N),[k,y]=cv(N);x.fillStyle=y.fillStyle='#888';x.fillRect(0,0,N,N);y.fillRect(0,0,N,N);paint(x,y,N);
  const h=y.getImageData(0,0,N,N).data,[m,z]=cv(N),im=z.createImageData(N,N),d=im.data,H=(i,j)=>h[((j+N)%N*N+(i+N)%N)*4];
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=(H(i-1,j)-H(i+1,j))/255*bump,b=(H(i,j+1)-H(i,j-1))/255*bump,l=1/Math.hypot(a,b,1),p=(j*N+i)*4;d[p]=(a*l*.5+.5)*255;d[p+1]=(b*l*.5+.5)*255;d[p+2]=(l*.5+.5)*255;d[p+3]=255}
  z.putImageData(im,0,0);
  const t=q=>{const t=new T.CanvasTexture(q);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t},map=t(c);map.colorSpace=T.SRGBColorSpace;return{map,normalMap:t(m)};
}
const speck=(x,N,n,a,s=2,l=0,h=255)=>{for(let i=0;i<n;i++){const v=l+(h-l)*R()|0;x.fillStyle=`rgba(${v},${v},${v},${a*R()})`;x.fillRect(R()*N,R()*N,s*R()+1,s*R()+1)}};
const blotch=(x,N,n,a,r=.2)=>{for(let i=0;i<n;i++){const X=R()*N,Y=R()*N,q=N*r*(.3+R()),v=R()<.5?0:255;for(const ox of[-N,0,N])for(const oy of[-N,0,N]){if(X+ox+q<0||X+ox-q>N||Y+oy+q<0||Y+oy-q>N)continue;const g=x.createRadialGradient(X+ox,Y+oy,0,X+ox,Y+oy,q);g.addColorStop(0,`rgba(${v},${v},${v},${a})`);g.addColorStop(1,`rgba(${v},${v},${v},0)`);x.fillStyle=g;x.fillRect(X+ox-q,Y+oy-q,q*2,q*2)}}};
function bricks(x,y,N,cols,rows,gap,mort,tone){
  x.fillStyle=mort;x.fillRect(0,0,N,N);y.fillStyle='#303030';y.fillRect(0,0,N,N);const w=N/cols,h=N/rows;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const X=(i+(j%2?.5:0))*w,[a,b]=tone(i,j);for(const o of[0,-N]){x.fillStyle=a;x.fillRect(X+o+gap/2,j*h+gap/2,w-gap,h-gap);y.fillStyle=g3(b);y.beginPath();y.roundRect(X+o+gap/2,j*h+gap/2,w-gap,h-gap,gap);y.fill()}}
}
function herring(x,y,N,L,n,gap,tone,mort,grain){
  x.fillStyle=mort;x.fillRect(0,0,N,N);y.fillStyle='#202020';y.fillRect(0,0,N,N);const u=N/n;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const m=((i-j)%(2*L)+2*L)%(2*L);let r;if(m===0)r=[i,j,L,1];else if(m===L)r=[i,j-L+1,1,L];else continue;const[a,b]=tone();
    for(const ox of[0,-n])for(const oy of[0,n]){const X=(r[0]+ox)*u+gap/2,Y=(r[1]+oy)*u+gap/2,w=r[2]*u-gap,h=r[3]*u-gap;if(X+w<0||Y+h<0||X>N||Y>N)continue;x.fillStyle=a;x.fillRect(X,Y,w,h);y.fillStyle=g3(b);y.beginPath();y.roundRect(X,Y,w,h,gap*1.2);y.fill();
      if(grain){x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();for(let k=0;k<14;k++){x.strokeStyle=`rgba(${R()<.6?'50,25,8':'255,225,180'},${.05+.14*R()})`;x.lineWidth=.6+R()*2;x.beginPath();const q=R();if(w>h){x.moveTo(X,Y+q*h);x.bezierCurveTo(X+w*.3,Y+(q+rr(-.2,.2))*h,X+w*.6,Y+(q+rr(-.2,.2))*h,X+w,Y+q*h)}else{x.moveTo(X+q*w,Y);x.bezierCurveTo(X+(q+rr(-.2,.2))*w,Y+h*.3,X+(q+rr(-.2,.2))*w,Y+h*.6,X+q*w,Y+h)}x.stroke()}x.restore()}}}
}
const hsl=(h,s,l)=>`hsl(${h},${s}%,${l}%)`;
const S={};
S.brick=surface((x,y,N)=>{bricks(x,y,N,10,34,N/210,'#b9b2a6',()=>{const v=rr(150,235);return[`rgb(${v},${v*rr(.93,.99)},${v*rr(.88,.97)})`,rr(150,240)]});speck(x,N,26000,.16);speck(y,N,30000,.2);blotch(x,N,14,.10)},3.2);
S.klinker=surface((x,y,N)=>{herring(x,y,N,2,20,N/170,()=>{const v=rr(95,165);return[`rgb(${v*1.05},${v*rr(.84,.95)},${v*rr(.74,.9)})`,rr(140,235)]},'#4c463f');speck(x,N,24000,.2);speck(y,N,26000,.25);blotch(x,N,14,.13)},3);
S.slab=surface((x,y,N)=>{bricks(x,y,N,4,4,N/130,'#6b6963',()=>{const v=rr(138,172);return[`rgb(${v},${v},${v*.97})`,rr(180,215)]});speck(x,N,50000,.18);speck(y,N,30000,.16);blotch(x,N,16,.1)},2);
S.floor=surface((x,y,N)=>herring(x,y,N,5,20,N/600,()=>{const l=rr(42,56);return[hsl(rr(27,33),rr(38,48),l),rr(200,225)]},'#3d2412',1),1.1);
S.wood=surface((x,y,N)=>{for(let i=0;i<8;i++){const v=rr(175,225);x.fillStyle=g3(v);x.fillRect(i*N/8,0,N/8-N/300,N);y.fillStyle=g3(rr(180,220));y.fillRect(i*N/8,0,N/8-N/200,N);for(let k=0;k<40;k++){const X=(i+R())*N/8;x.strokeStyle=y.strokeStyle=`rgba(40,25,10,${.05+.16*R()})`;x.lineWidth=y.lineWidth=1+R()*2;for(const z of[x,y]){z.beginPath();z.moveTo(X,0);z.bezierCurveTo(X+rr(-9,9),N*.3,X+rr(-9,9),N*.6,X,N);z.stroke()}}}},2.4);
S.plaster=surface((x,y,N)=>{x.fillStyle='#efefef';x.fillRect(0,0,N,N);speck(x,N,20000,.05);speck(y,N,30000,.10,2)},.7,{n:512});
S.stone=surface((x,y,N)=>{x.fillStyle='#d8d5cd';x.fillRect(0,0,N,N);speck(x,N,40000,.2);speck(y,N,30000,.25,3);blotch(x,N,40,.12,.1)},2,{n:512});
S.tile=surface((x,y,N)=>{const n=8;x.fillStyle='#777';x.fillRect(0,0,N,N);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const X=i*N/n,Y=j*N/n,w=N/n,v=rr(165,235),g=y.createLinearGradient(X,0,X+w,0);[[0,60],[.25,200],[.5,250],[.75,170],[1,60]].forEach(([p,c])=>g.addColorStop(p,g3(c)));y.fillStyle=g;y.fillRect(X,Y,w,w);const e=y.createLinearGradient(0,Y,0,Y+w);e.addColorStop(0,'rgba(0,0,0,.55)');e.addColorStop(.2,'rgba(0,0,0,0)');e.addColorStop(1,'rgba(255,255,255,.2)');y.fillStyle=e;y.fillRect(X,Y,w,w);x.fillStyle=`rgb(${v},${v*.98},${v*.95})`;x.fillRect(X,Y,w,w);x.fillStyle='rgba(20,10,5,.35)';x.fillRect(X,Y,w,w*.08);x.fillRect(X,Y,w*.07,w)}speck(x,N,16000,.2);blotch(x,N,20,.14,.1)},5,{n:512});
// the sofa: nubbly chenille
S.chenille=surface((x,y,N)=>{x.fillStyle='#8f857a';x.fillRect(0,0,N,N);y.fillStyle='#404040';y.fillRect(0,0,N,N);const n=74,u=N/n;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const X=(i+rr(-.25,.25)+(j%2)*.5)*u,Y=(j+rr(-.25,.25))*u,v=rr(.86,1.12);for(const o of[0,-N]){x.fillStyle=`rgba(${205*v},${194*v},${180*v},.9)`;x.beginPath();x.ellipse(X+o,Y,u*.55,u*.34,rr(-.6,.6),0,7);x.fill();y.fillStyle=g3(rr(150,250));y.beginPath();y.ellipse(X+o,Y,u*.5,u*.3,rr(-.6,.6),0,7);y.fill()}}},4);
// burgundy velvet with raised flowers
S.velvet=surface((x,y,N)=>{x.fillStyle='#a5505c';x.fillRect(0,0,N,N);y.fillStyle='#505050';y.fillRect(0,0,N,N);
  const flower=(X,Y,r,p)=>{for(const[z,a,b]of[[x,'#5c0f1d','#7d1c2c'],[y,'#e0e0e0','#ffffff']]){for(let k=0;k<p;k++){const q=k/p*6.283;z.fillStyle=k%2?a:b;z.beginPath();z.ellipse(X+Math.cos(q)*r*.58,Y+Math.sin(q)*r*.58,r*.42,r*.24,q,0,7);z.fill()}z.fillStyle=a;z.beginPath();z.arc(X,Y,r*.26,0,7);z.fill()}};
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){const X=(i+.5+(j%2)*.5)*N/4,Y=(j+.5)*N/4;for(const o of[0,-N]){flower(X+o,Y,N*.115,8);for(let k=0;k<4;k++){const q=k*1.57+.78;for(const[z,c]of[[x,'#6b1524'],[y,'#f0f0f0']]){z.fillStyle=c;z.beginPath();z.ellipse(X+o+Math.cos(q)*N*.135,Y+Math.sin(q)*N*.135,N*.045,N*.017,q+.6,0,7);z.fill()}}}}
  speck(x,N,20000,.1);speck(y,N,30000,.25)},3);
S.tapestry=surface((x,y,N)=>{x.fillStyle='#2d5f78';x.fillRect(0,0,N,N);const P=['#d8485c','#e98a9e','#f2c3c8','#3f86a6','#1f4256','#d5643a','#e9b24c','#efe3c8','#5c8f7a'];for(let i=0;i<34;i++){const X=R()*N,Y=R()*N,r=N*rr(.04,.12),c=P[R()*9|0],e=P[R()*9|0],m=9+(R()*7|0);for(const ox of[-N,0,N])for(const oy of[-N,0,N])for(let q=4;q>0;q--)for(let k=0;k<m;k++){const a=k/m*6.283;x.fillStyle=q%2?c:e;x.beginPath();x.ellipse(X+ox+Math.cos(a)*r*q/6,Y+oy+Math.sin(a)*r*q/6,r*q/7,r*q/20+2,a,0,7);x.fill()}}
  for(let i=0;i<N;i+=3){x.fillStyle=i%2?'rgba(255,255,255,.06)':'rgba(0,0,0,.09)';x.fillRect(0,i,N,1.5);y.fillStyle=i%2?'#aaa':'#777';y.fillRect(0,i,N,2)}},2,{n:512});
S.rug=surface((x,y,N)=>{x.fillStyle='#7c2a26';x.fillRect(0,0,N,N);[['#1e3350',.03],['#d9c199',.055],['#7c2a26',.07],['#1e3350',.14],['#d9c199',.155],['#8d332c',.17]].forEach(([c,m])=>{x.fillStyle=c;x.fillRect(m*N,m*N,N*(1-2*m),N*(1-2*m))});const dia=(X,Y,r,c)=>{x.fillStyle=c;x.beginPath();x.moveTo(X,Y-r);x.lineTo(X+r,Y);x.lineTo(X,Y+r);x.lineTo(X-r,Y);x.fill()};
  for(let i=0;i<22;i++)for(const[a,b]of[[(i+.5)/22,.105],[(i+.5)/22,.895],[.105,(i+.5)/22],[.895,(i+.5)/22]]){dia(a*N,b*N,N*.02,'#d9c199');dia(a*N,b*N,N*.01,'#a8433a')}
  [['#1e3350',.30],['#d9c199',.27],['#a8433a',.25],['#1e3350',.15],['#d9c199',.10],['#7c2a26',.07]].forEach(([c,r])=>dia(N/2,N/2,N*r,c));for(let k=0;k<4;k++){const a=k*1.57+.785;[['#1e3350',.09],['#d9c199',.06],['#a8433a',.03]].forEach(([c,r])=>dia(N/2+Math.cos(a)*N*.31,N/2+Math.sin(a)*N*.31,N*r,c))}
  for(let i=0;i<N;i+=3){y.fillStyle=i%2?'#bbb':'#555';y.fillRect(0,i,N,2)}speck(x,N,60000,.13);speck(y,N,60000,.3)},2);
S.grass=surface((x,y,N)=>{x.fillStyle='#5f7f38';x.fillRect(0,0,N,N);for(let i=0;i<30000;i++){x.strokeStyle=`hsla(${rr(72,105)},${rr(30,50)}%,${rr(22,46)}%,.5)`;const X=R()*N,Y=R()*N;x.beginPath();x.moveTo(X,Y);x.lineTo(X+rr(-6,6),Y+rr(-9,9));x.stroke()}speck(y,N,50000,.5,4);blotch(x,N,20,.08)},2.5,{n:512});
S.bark=surface((x,y,N)=>{x.fillStyle='#7d6e5e';x.fillRect(0,0,N,N);for(let i=0;i<900;i++){const X=R()*N,Y=R()*N,h=rr(20,120),v=R()<.6?20:220;for(const z of[x,y]){z.strokeStyle=`rgba(${v},${v},${v},${z===x?.16:.4})`;z.lineWidth=rr(1,6);z.beginPath();z.moveTo(X,Y);z.quadraticCurveTo(X+rr(-12,12),Y+h/2,X+rr(-5,5),Y+h);z.stroke()}}},4,{n:512});
S.sisal=surface((x,y,N)=>{for(let j=0;j<32;j++){const g=y.createLinearGradient(0,j*N/32,0,(j+1)*N/32);g.addColorStop(0,'#222');g.addColorStop(.5,'#fff');g.addColorStop(1,'#222');y.fillStyle=g;y.fillRect(0,j*N/32,N,N/32);const c=x.createLinearGradient(0,j*N/32,0,(j+1)*N/32);c.addColorStop(0,'#7d6443');c.addColorStop(.5,'#d9bf92');c.addColorStop(1,'#7d6443');x.fillStyle=c;x.fillRect(0,j*N/32,N,N/32)}speck(x,N,30000,.25,4);speck(y,N,20000,.3,5)},4,{n:512});
S.delft=surface((x,y,N)=>{const n=4,w=N/n;x.fillStyle='#b9bcb8';x.fillRect(0,0,N,N);y.fillStyle='#444';y.fillRect(0,0,N,N);for(let j=0;j<n;j++)for(let i=0;i<n;i++){x.save();x.translate(i*w,j*w);x.fillStyle=`rgb(${rr(232,246)},${rr(236,246)},${rr(238,248)})`;x.fillRect(2,2,w-4,w-4);y.fillStyle='#ddd';y.beginPath();y.roundRect(i*w+3,j*w+3,w-6,w-6,8);y.fill();x.strokeStyle=x.fillStyle='#2f55a4';x.lineWidth=w/70;for(let k=0;k<4;k++){x.save();x.translate(w/2,w/2);x.rotate(k*1.571);x.beginPath();x.arc(-w*.46,-w*.46,w*.13,0,1.57);x.stroke();x.beginPath();x.arc(-w*.40,-w*.40,w*.03,0,7);x.fill();x.restore()}
  const z=(i*3+j*5)%4;x.translate(w/2,w/2);x.beginPath();if(z===0){x.moveTo(-w*.08,w*.18);x.lineTo(-w*.05,-w*.06);x.lineTo(w*.05,-w*.06);x.lineTo(w*.08,w*.18);x.closePath();x.stroke();for(let k=0;k<4;k++){x.save();x.translate(0,-w*.06);x.rotate(k*1.57+.5);x.strokeRect(-w*.02,0,w*.04,w*.2);x.restore()}}else if(z===1){for(let k=-1;k<2;k++){x.moveTo(0,w*.2);x.quadraticCurveTo(k*w*.1,0,k*w*.13,-w*.05);x.stroke();x.beginPath();x.ellipse(k*w*.13,-w*.1,w*.035,w*.06,0,0,7);x.fill();x.beginPath()}}else if(z===2){x.moveTo(-w*.17,w*.08);x.quadraticCurveTo(0,w*.2,w*.17,w*.08);x.closePath();x.stroke();x.beginPath();x.moveTo(0,w*.08);x.lineTo(0,-w*.2);x.lineTo(w*.13,w*.02);x.closePath();x.fill()}else{x.ellipse(0,w*.05,w*.07,w*.1,0,0,7);x.fill();x.beginPath();x.arc(0,-w*.08,w*.055,0,7);x.fill();x.beginPath();x.moveTo(-w*.05,-w*.1);x.lineTo(-w*.045,-w*.17);x.lineTo(0,-w*.12);x.lineTo(w*.045,-w*.17);x.lineTo(w*.05,-w*.1);x.fill();x.beginPath();x.moveTo(w*.05,w*.13);x.quadraticCurveTo(w*.17,w*.1,w*.12,-w*.03);x.stroke()}x.restore()}},1.6);
{const N=1024,[c,x]=cv(N);x.clearRect(0,0,N,N);                  // a spray of elm leaves, dark ones behind, sunlit ones in front
  x.strokeStyle='#4a3b2a';for(let i=0;i<9;i++){const a=i/9*6.28+.2;x.lineWidth=5;x.beginPath();x.moveTo(N/2,N/2);x.quadraticCurveTo(N/2+Math.cos(a+.3)*N*.2,N/2+Math.sin(a+.3)*N*.2,N/2+Math.cos(a)*N*.42,N/2+Math.sin(a)*N*.42);x.stroke()}
  for(let i=0;i<430;i++){const f=i/430,a=R()*6.28,r=Math.sqrt(R())*N*.455,s=rr(24,40),l=rr(17,27)+17*f,h=rr(76,104)-12*f;x.save();x.translate(N/2+Math.cos(a)*r,N/2+Math.sin(a)*r);x.rotate(a+1.57+rr(-1.1,1.1));x.scale(1,rr(.7,1));
    const g=x.createLinearGradient(-s*.6,0,s*.6,0);g.addColorStop(0,hsl(h,rr(36,50),l*.82));g.addColorStop(.49,hsl(h,44,l));g.addColorStop(.51,hsl(h,44,l*1.16));g.addColorStop(1,hsl(h,40,l*.96));x.fillStyle=g;
    x.beginPath();x.moveTo(0,-s);for(let k=1;k<=7;k++){const t=k/7,w=s*.58*Math.sin(Math.pow(t,.8)*3.0)+(k<7?s*.05:0);x.lineTo(w,-s+2*s*t-s*.05);x.lineTo(w*.92,-s+2*s*t)}for(let k=7;k>=1;k--){const t=k/7,w=s*.58*Math.sin(Math.pow(t,.8)*3.0)+(k<7?s*.05:0);x.lineTo(-w*.92,-s+2*s*t);x.lineTo(-w,-s+2*s*t-s*.05)}x.fill();
    x.strokeStyle=`hsla(${h},45%,${l*1.7}%,.55)`;x.lineWidth=1.6;x.beginPath();x.moveTo(0,-s*.95);x.lineTo(0,s);x.stroke();x.lineWidth=.8;for(let k=1;k<6;k++)for(const e of[-1,1]){x.beginPath();x.moveTo(0,-s+k*s*.34);x.lineTo(e*s*.42,-s+k*s*.34-s*.2);x.stroke()}x.restore()}
  S.leaf={map:new T.CanvasTexture(c)};S.leaf.map.colorSpace=T.SRGBColorSpace;S.leaf.map.anisotropy=8}

const wetU={value:0};env.wetU=wetU;
const wetPatch=m=>{m.onBeforeCompile=s=>{s.uniforms.uWet=wetU;s.fragmentShader='uniform float uWet;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.22+.3*dot(diffuseColor.rgb,vec3(.6)),uWet);diffuseColor.rgb*=mix(1.,.55,uWet);')};m.customProgramCacheKey=()=>'wet';return m};
const NOISE=`float kh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float kn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(kh(i),kh(i+vec3(1,0,0)),f.x),mix(kh(i+vec3(0,1,0)),kh(i+vec3(1,1,0)),f.x),f.y),mix(mix(kh(i+vec3(0,0,1)),kh(i+vec3(1,0,1)),f.x),mix(kh(i+vec3(0,1,1)),kh(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
// years of weather: no two metres of wall or street are the same colour
const AGE={wall:`float a1=kn(kw*vec3(.42,.36,.42)),a2=kn(kw*vec3(1.7,.55,1.7)+9.),a3=kn(kw*vec3(5.5,.8,5.5)+3.);float kl=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(vec3(kl),diffuseColor.rgb,.80+.12*a2);
    diffuseColor.rgb*=.70+.52*a1;diffuseColor.rgb*=1.-.26*smoothstep(.50,.85,a3*.6+a2*.4);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(kl*1.25+.05)*vec3(1.,.97,.91),.30*smoothstep(.60,.86,a2));
    float low=smoothstep(1.3,0.,kw.y+a2*.5)*step(-3.,kw.y);diffuseColor.rgb*=1.-.42*low;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.085,.10,.045),.34*smoothstep(.42,-.05,kw.y)*smoothstep(.45,.75,a2));`,
  ground:`float a1=kn(kw*vec3(.30,1.,.30)),a2=kn(kw*vec3(1.3,1.,1.3)+5.),a3=kn(kw*vec3(6.,1.,6.));diffuseColor.rgb*=(.72+.50*a1)*(.90+.20*a3);diffuseColor.rgb*=1.-.28*smoothstep(.52,.80,a2);
    float kl=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.115,.05)*(.5+a3),.40*smoothstep(.64,.86,a1*.5+a2*.5)*smoothstep(.20,.05,kl));`,
  soft:`float a1=kn(kw*vec3(.7)),a2=kn(kw*vec3(2.6)+4.);diffuseColor.rgb*=.90+.20*a1*(.6+.4*a2);`};
const aged=(m,k)=>{const f=m.onBeforeCompile,o=m.customProgramCacheKey?.()||'';m.onBeforeCompile=s=>{f?.call(m,s);s.fragmentShader=NOISE+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nvec3 kw=cameraPosition+(-vViewPosition)*mat3(viewMatrix);').replace('#include <color_fragment>','#include <color_fragment>\n{'+AGE[k]+'}')};m.customProgramCacheKey=()=>'age'+k+(m.userData.wet?'w':'');return m};
const std=(o)=>new T.MeshStandardMaterial({vertexColors:true,roughness:.8,...o});
export const M={
  brick:aged(std({...S.brick,roughness:.9}),'wall'),klinker:aged(wetPatch(std({...S.klinker,roughness:.82,userData:{wet:1}})),'ground'),slab:aged(wetPatch(std({...S.slab,roughness:.80,userData:{wet:1}})),'ground'),floor:std({...S.floor,roughness:.42}),wood:std({...S.wood,roughness:.62}),
  plaster:aged(std({...S.plaster,roughness:.95}),'soft'),stone:aged(std({...S.stone,roughness:.8}),'wall'),tile:aged(std({...S.tile,roughness:.7}),'wall'),chenille:std({...S.chenille,roughness:1}),velvet:new T.MeshPhysicalMaterial({...S.velvet,vertexColors:true,roughness:.8,sheen:1,sheenRoughness:.35,sheenColor:new T.Color('#c4455a')}),
  tapestry:std({...S.tapestry,roughness:.85}),rug:std({...S.rug,roughness:1}),grass:aged(std({...S.grass,roughness:1}),'soft'),bark:aged(std({...S.bark,roughness:.95}),'soft'),sisal:std({...S.sisal,roughness:1}),delft:std({...S.delft,roughness:.15}),
  paint:std({roughness:.45}),matte:std({roughness:.9}),gloss:std({roughness:.15}),metal:std({roughness:.32,metalness:.9}),iron:std({roughness:.5,metalness:.4}),
  glass:new T.MeshPhysicalMaterial({color:'#0a0d0f',roughness:.03,metalness:0,ior:2.1,envMapIntensity:1.15,vertexColors:true,emissive:'#ffb866',emissiveIntensity:0,defines:{USE_UV:''}}),
  clear:new T.MeshPhysicalMaterial({color:'#dfeef0',roughness:.02,transparent:true,opacity:.13,envMapIntensity:1.4,vertexColors:true,depthWrite:false}),
  lamp:new T.MeshStandardMaterial({color:'#fff3d8',emissive:'#ffc77a',emissiveIntensity:.05,vertexColors:true}),
  leaf:std({map:S.leaf.map,alphaTest:.42,side:T.DoubleSide,roughness:.75,transparent:false}),
};
// house windows light up one by one at night: vertex colour carries each window's bedtime
M.glass.onBeforeCompile=s=>{s.uniforms.uN=env.nightU={value:0};s.uniforms.uDay=env.dayU={value:1};s.fragmentShader=`uniform float uN,uDay;
  float rh(float n){return fract(sin(n*127.1)*43758.5453);}
  // a furnished room traced behind each pane: walls, floor, ceiling, picture, shelves, lamp and curtains
  vec3 room(vec2 uv,vec3 d,float W,float H,float id,float lit){vec3 o=vec3((uv.x-.5)*W,uv.y*H,0.);float X=W*.5+.5+rh(id)*.8,Y0=-.75,Y1=H+.38,D=2.6+rh(id+1.)*1.6;d.z=min(d.z,-.02);d.x=d.x<0.?min(d.x,-.001):max(d.x,.001);d.y=d.y<0.?min(d.y,-.001):max(d.y,.001);
    float tx=((d.x>0.?X:-X)-o.x)/(abs(d.x)<1e-4?1e-4:d.x),ty=((d.y>0.?Y1:Y0)-o.y)/(abs(d.y)<1e-4?1e-4:d.y),tz=-D/d.z,t=min(tx,min(ty,tz));vec3 p=o+d*t;float z=-p.z;
    float q=rh(id+2.);vec3 wall=q<.3?vec3(.78,.74,.66):q<.5?vec3(.42,.50,.46):q<.7?vec3(.70,.62,.50):q<.85?vec3(.36,.42,.52):vec3(.60,.36,.28),c=wall;
    if(t==ty){c=d.y>0.?vec3(.84,.82,.78)*(mod(p.z+9.,.9)<.13?.55:1.):vec3(.36,.22,.12)*(.8+.35*rh(floor(p.x*7.)+id));}
    else if(t==tz){vec2 a=vec2(p.x-(rh(id+3.)-.5)*X,p.y-1.05);if(abs(a.x)<.42&&abs(a.y)<.30)c=abs(a.x)>.37||abs(a.y)>.25?vec3(.10,.07,.05):mix(vec3(.24,.38,.42),vec3(.72,.55,.32),smoothstep(-.2,.2,a.y+.1*sin(a.x*9.+id)));
      float sx=p.x+(rh(id+4.)>.5?1.:-1.)*X*.62;if(rh(id+5.)>.35&&abs(sx)<.45&&p.y<1.9){float r=fract(p.y*2.6);c=r<.09?vec3(.30,.20,.12):hblock(floor(sx*22.),floor(p.y*2.6)+id)*(.35+.6*step(r,.62+.3*rh(floor(sx*22.)+id)));}
      if(p.y<.25)c=mix(c,vec3(.20,.22,.24)+.12*rh(id+7.),step(abs(p.x+.3),X*.55));}
    else if(p.y<-.62)c=vec3(.8);
    float day=.035+.55*exp(-z*.85)*(.6+.4*smoothstep(Y1,Y0,p.y));vec3 L=vec3(.92,.98,1.05)*day*uDay;
    vec3 lp=vec3((rh(id+8.)-.5)*X,H*.80,-D*.55);float ld=length(p-lp);L+=lit*vec3(1.,.62,.30)*(1.5/(.5+ld*ld));c*=L;
    float tl=lp.z/d.z;if(tl<t&&length((o+d*tl).xy-lp.xy)<.15)c=vec3(.62,.55,.45)*uDay*.25+lit*vec3(3.4,2.0,.95);
    float cu=rh(id+6.),e=W*.5-abs(o.x);float cw=cu<.45?.17:cu<.7?.10:.0;if(W<2.&&e<cw+.02*sin(o.y*5.)){float f=.62+.38*sin(o.x*95.+sin(o.y*3.)*1.5);vec3 cc=cu<.2?vec3(.80,.78,.72):cu<.45?vec3(.52,.20,.16):vec3(.28,.36,.42);c=cc*f*(vec3(.42,.45,.50)*uDay+lit*vec3(.9,.52,.25));}
    if(W<2.&&cu>.72&&uv.y<.42){float f=.7+.3*sin(o.x*70.);c=mix(c,vec3(.86,.85,.80)*f*(.45*uDay+lit*.8*vec3(1.,.66,.36)),.80);}
    return c;}
`.replace('vec3 room(','vec3 hblock(float a,float b){float k=fract(sin(a*12.9+b*78.2)*43758.5);return k<.25?vec3(.42,.12,.09):k<.5?vec3(.12,.20,.30):k<.7?vec3(.66,.58,.42):k<.85?vec3(.14,.26,.17):vec3(.50,.32,.12);}\n  vec3 room(')+s.fragmentShader.replace('#include <color_fragment>','').replace('#include <emissivemap_fragment>',`{vec3 wn=inverseTransformDirection(normalize(vNormal),viewMatrix),wt=normalize(cross(vec3(0.,1.,0.),wn)),wd=inverseTransformDirection(normalize(-vViewPosition),viewMatrix);
    vec3 dd=vec3(dot(wd,wt),wd.y,dot(wd,wn));float W=vColor.b>.01?vColor.b*8.:1.05,H=W>2.?2.2:1.8,lit=step(vColor.r,uN*.72)*step(.01,uN);totalEmissiveRadiance=room(vUv,dd,W,H,floor(vColor.g*997.)+floor(vColor.r*313.),lit*(.55+.6*vColor.g));}`)};
export const SC={brick:2.1,klinker:2,slab:2.4,floor:2.4,wood:1.1,plaster:2,stone:1.4,tile:2,chenille:.42,velvet:.5,tapestry:.5,grass:2.4,bark:.8,sisal:.4,delft:.6};
for(const[k,v]of Object.entries(M))v.name=k;

// ---------- merged geometry
const v=new T.Vector3,n=new T.Vector3,nm=new T.Matrix3,I=new T.Matrix4,cc=new T.Color;
export class Batch{
  constructor(chunk=36){this.m=new Map;this.chunk=chunk}
  add(mat,g,color='#fff',mx=I,ownUV=false){
    nm.getNormalMatrix(mx);cc.set(color);const p=g.attributes.position,q=g.attributes.normal,u=g.attributes.uv,s=SC[mat];
    if(!g.boundingBox)g.computeBoundingBox();g.boundingBox.getCenter(v).applyMatrix4(mx);const key=mat+'|'+Math.round(v.x/this.chunk);
    let b=this.m.get(key);if(!b)this.m.set(key,b={mat,P:[],N:[],C:[],U:[],I:[],n:0});
    const id=g.index?g.index.array:Array.from({length:p.count},(_,i)=>i),face=s&&!ownUV,seen=new Map,ax=[0,0,0];        // project each triangle along one axis, so no texture smears round corners
    if(face){const N=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){n.fromBufferAttribute(q,i).applyMatrix3(nm).normalize().toArray(N,i*3)}
      for(let i=0;i<id.length;i+=3){for(let k=0;k<3;k++)ax[k]=Math.abs(N[id[i]*3+k]+N[id[i+1]*3+k]+N[id[i+2]*3+k]);const w=ax[1]>=ax[0]-1e-4&&ax[1]>=ax[2]-1e-4?1:ax[0]>ax[2]?0:2;
        for(let k=0;k<3;k++){const j=id[i+k],key=j*3+w;let t=seen.get(key);if(t===undefined){t=b.n++;seen.set(key,t);v.fromBufferAttribute(p,j).applyMatrix4(mx);const nx=N[j*3];b.P.push(v.x,v.y,v.z);b.N.push(nx,N[j*3+1],N[j*3+2]);b.C.push(cc.r,cc.g,cc.b);w===1?b.U.push(v.x/s,-v.z/s):w===0?b.U.push(v.z/s*(N[id[i]*3]<0?-1:1),v.y/s):b.U.push(v.x/s,v.y/s)}b.I.push(t)}}return this}
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(mx);n.fromBufferAttribute(q,i).applyMatrix3(nm).normalize();b.P.push(v.x,v.y,v.z);b.N.push(n.x,n.y,n.z);b.C.push(cc.r,cc.g,cc.b);
      u?b.U.push(u.getX(i),u.getY(i)):b.U.push(0,0)}
    if(g.index)for(const i of g.index.array)b.I.push(i+b.n);else for(let i=0;i<p.count;i++)b.I.push(i+b.n);b.n+=p.count;return this;
  }
  box(mat,w,h,d,x,y,z,color,ry=0){                          // x,y,z: centre of the base
    return this.add(mat,new T.BoxGeometry(w,h,d),color,mtx(x,y+h/2,z,ry));
  }
  build(parent=scene,o={}){const out=[];for(const b of this.m.values()){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.P,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.N,3));g.setAttribute('color',new T.Float32BufferAttribute(b.C,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.U,2));g.setIndex(b.I);
    const m=new T.Mesh(g,M[b.mat]);m.castShadow=o.cast!==false&&b.mat!=='clear';m.receiveShadow=true;if(b.mat==='clear')m.renderOrder=5;parent.add(m);out.push(m)}this.m.clear();return out}
}
const e=new T.Euler,qq=new T.Quaternion,one=new T.Vector3(1,1,1),t3=new T.Vector3;
export const mtx=(x=0,y=0,z=0,ry=0,rx=0,rz=0,s=1)=>new T.Matrix4().compose(t3.set(x,y,z),qq.setFromEuler(e.set(rx,ry,rz,'YXZ')),typeof s==='number'?new T.Vector3(s,s,s):s);
export function rbox(w,h,d,r=.05,k=5){                       // rounded box, standing on y=0
  const g=new T.BoxGeometry(1,1,1,k,k,k),p=g.attributes.position,q=g.attributes.normal,m=new T.Vector3,hs=.5/k,S=Math.sign;r=Math.min(r,w/2,h/2,d/2);
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);m.set(x-S(x)*hs,y-S(y)*hs,z-S(z)*hs).normalize();q.setXYZ(i,m.x,m.y,m.z);
    p.setXYZ(i,S(x)*(w/2-r)+m.x*r,S(y)*(h/2-r)+m.y*r+h/2,S(z)*(d/2-r)+m.z*r)}
  return g;
}
export function pillow(w,h,d,sag=.15){                       // cushion, centred
  const g=new T.SphereGeometry(1,36,24),p=g.attributes.position;const P=(x,k)=>Math.sign(x)*Math.pow(Math.abs(x),k);
  for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const X=P(x,.42),Y=P(y,.42),e=Math.max(Math.abs(X),Math.abs(Y));p.setXYZ(i,X*w/2*(1-sag*.35*(1-Y*Y)),Y*h/2*(1-sag*.35*(1-X*X)),z*d/2*(1-.25*Math.pow(e,6)))}
  g.computeVertexNormals();return g;
}
export function tube(pts,r,seg=20,rad=6){return new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),seg,r,rad,false)}
export const lathe=(p,n=20)=>new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),n);
export function bar(b,mat,a,c,r,color){const A=new T.Vector3(...a),B=new T.Vector3(...c),l=A.distanceTo(B);b.add(mat,new T.CylinderGeometry(r,r,l,8),color,new T.Matrix4().compose(A.clone().lerp(B,.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize()),one))}
export function label(text,o={}){                            // painted sign or picture
  const[c,x]=cv(o.w||512,o.h||128);x.fillStyle=o.bg||'#14352b';x.fillRect(0,0,c.width,c.height);if(o.paint)o.paint(x,c.width,c.height);else{x.strokeStyle=o.fg||'#f0dfb0';x.lineWidth=5;x.strokeRect(9,9,c.width-18,c.height-18);x.fillStyle=o.fg||'#f0dfb0';x.font=`${o.size||66}px Georgia,serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(text,c.width/2,c.height/2+4,c.width-50)}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return new T.MeshStandardMaterial({map:t,roughness:o.rough??.6});
}

// ---------- solid things
const CELL=4,grid=new Map;export const dyn=[];
export function solid(x0,x1,y0,y1,z0,z1,o={}){const c={x0,x1,y0,y1,z0,z1,...o};if(o.dyn){dyn.push(c);return c}
  for(let i=Math.floor(x0/CELL);i<=Math.floor(x1/CELL);i++)for(let j=Math.floor(z0/CELL);j<=Math.floor(z1/CELL);j++){const k=i*4096+j;(grid.get(k)||grid.set(k,[]).get(k)).push(c)}return c}
export const solidAt=(x,y,z,w,d,h,o)=>solid(x-w/2,x+w/2,y,y+h,z-d/2,z+d/2,o);
const seen=new Set;
export function near(x0,x1,z0,z1,out=[]){out.length=0;seen.clear();for(let i=Math.floor(x0/CELL);i<=Math.floor(x1/CELL);i++)for(let j=Math.floor(z0/CELL);j<=Math.floor(z1/CELL);j++)for(const c of grid.get(i*4096+j)||[])if(!c.off&&!seen.has(c)&&c.x1>x0&&c.x0<x1&&c.z1>z0&&c.z0<z1){seen.add(c);out.push(c)}for(const c of dyn)if(!c.off&&c.x1>x0&&c.x0<x1&&c.z1>z0&&c.z0<z1)out.push(c);return out}
const tmp=[];
export function ground(x,z,top,r=.05){let y=-9,s=null;for(const c of near(x-r,x+r,z-r,z+r,tmp))if(c.y1<=top&&c.y1>y&&!c.air){y=c.y1;s=c}return{y,s}}
export function ray(o,d,max){                                // first solid along a line, for the camera
  let best=max;const a=near(Math.min(o.x,o.x+d.x*max)-.1,Math.max(o.x,o.x+d.x*max)+.1,Math.min(o.z,o.z+d.z*max)-.1,Math.max(o.z,o.z+d.z*max)+.1,tmp);
  for(const c of a){if(c.see)continue;let t0=0,t1=best;for(const[p,q,l,h]of[[o.x,d.x,c.x0,c.x1],[o.y,d.y,c.y0,c.y1],[o.z,d.z,c.z0,c.z1]]){if(Math.abs(q)<1e-6){if(p<l||p>h){t0=9e9;break}}else{let a=(l-p)/q,b=(h-p)/q;if(a>b)[a,b]=[b,a];t0=Math.max(t0,a);t1=Math.min(t1,b);if(t0>t1){t0=9e9;break}}}if(t0<best&&t0>0)best=t0}
  return best;
}
