// Everything you see except the runner: farm hall, lettuce, tanks, obstacles.
import * as T from 'three';
import {COLOR} from './sim.js';
export const LANE=1.75,DL=23;
// The far end of the hall curves away: every material gets the same bend in view space.
export const bend=new T.Vector2(0,-.0022);
export function bent(m){
  m.onBeforeCompile=sh=>{sh.uniforms.uB={value:bend};
    sh.vertexShader='uniform vec2 uB;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nfloat bz=max(0.,-mvPosition.z-5.);mvPosition.xy+=uB*bz*bz;gl_Position=projectionMatrix*mvPosition;')};
  m.customProgramCacheKey=()=>'bent';return m;
}
const lam=(c,o={})=>bent(new T.MeshStandardMaterial({color:c,roughness:.55,metalness:0,...o}));
const glowTex=(()=>{const k=document.createElement('canvas');k.width=k.height=64;const x=k.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.35,'#ffffff80');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(k)})();
const glow=(c,o=.8)=>bent(new T.MeshBasicMaterial({map:glowTex,color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,fog:false}));
// Three moods along the race: morning, night under grow lights, golden harvest.
const MOOD=[{sky:'#bfe9dc',lamp:'#ffe9f6',amb:'#ffffff',gnd:'#8fc0a4',sun:'#fff1d6',a:1.25,s:2.3},
            {sky:'#4a2468',lamp:'#ff5fd0',amb:'#d9b8ff',gnd:'#57307a',sun:'#ffb0ec',a:1.25,s:1.9},
            {sky:'#ffc98f',lamp:'#fff0c0',amb:'#ffeedb',gnd:'#c08d62',sun:'#ffd291',a:1.2,s:2.5}]
  .map(m=>Object.fromEntries(Object.entries(m).map(([k,v])=>[k,typeof v==='string'?new T.Color(v):v])));
function merge(list){                       // [geometry, colour]
  const P=[],N=[],C=[],I=[];let n=0;const c=new T.Color;
  for(const [g,col] of list){
    const p=g.attributes.position,q=g.attributes.normal,k=g.attributes.color;
    if(!k)c.set(col);
    for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(q.getX(i),q.getY(i),q.getZ(i));k?C.push(k.getX(i),k.getY(i),k.getZ(i)):C.push(c.r,c.g,c.b)}
    for(const i of g.index.array)I.push(i+n);n+=p.count;
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);return g;
}
function mergeUV(list){
  const P=[],U=[],N=[],I=[];let n=0;
  for(const g of list){P.push(...g.attributes.position.array);U.push(...g.attributes.uv.array);N.push(...g.attributes.normal.array);for(const i of g.index.array)I.push(i+n);n+=g.attributes.position.count}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);return g;
}
export function lettuceGeo(rings=[[5,.42,1.35],[7,.68,.95],[9,.95,.5]]){
  const P=[],C=[],I=[],a=new T.Color('#3f9322'),b=new T.Color('#bfe86a'),c=new T.Color;let n=0;
  rings.forEach(([k,len,up],r)=>{
    for(let j=0;j<k;j++){
      const th=j/k*6.283+r*.5,ct=Math.cos(th),st=Math.sin(th);
      for(let v=0;v<=4;v++)for(let u=0;u<=4;u++){
        const t=v/4,s=u/2-1,w=len*.62*Math.sin(Math.min(1,t*1.15+.12)*2.3),ruf=Math.sin(u*2.6+j)*.07*t;
        const rad=.05+len*t*(1-.35*up*t*.6),y=up*len*(t*1.05-.42*t*t)+Math.abs(s)*.16*len+ruf+.03,x=s*w*.6;
        P.push(ct*rad-st*x,y,st*rad+ct*x);c.copy(b).lerp(a,Math.min(1,t*.75+r*.16));C.push(c.r,c.g,c.b);
      }
      for(let v=0;v<4;v++)for(let u=0;u<4;u++){const q=n+v*5+u;I.push(q,q+5,q+1,q+1,q+5,q+6)}
      n+=25;
    }
  });
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g;
}
// The other vegetables, same order as VEG in share.js. Each stands on y=0 and is about as big as the lettuce.
const lathe=(pts,n=18)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),n);
const warp=(g,f)=>{const p=g.attributes.position,v=new T.Vector3;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);f(v);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g};
// n pointed leaves fanning out from height y; tilt 0 is straight up, 1.57 is flat
const fan=(n,len,w,tilt,y,c,r0=0)=>Array.from({length:n},(_,i)=>[new T.ConeGeometry(w,len,5).scale(1,1,.3).translate(0,len/2,0).rotateX(tilt).translate(0,y,r0).rotateY(i/n*6.283+tilt),c]);
const stalk=(r,h,y,c='#3f8f2a')=>[new T.CylinderGeometry(r*.8,r,h,8).translate(0,y+h/2,0),c];
function tomatoGeo(){
  const body=warp(new T.SphereGeometry(.74,24,14),v=>{const a=Math.atan2(v.z,v.x),r=Math.hypot(v.x,v.z)/.74,k=1+.035*Math.cos(a*5)*r;v.x*=k;v.z*=k;v.y=v.y*.84+.62-(v.y>0?.16*Math.exp(-r*r*9):0)});
  return merge([[body,'#e8301c'],...fan(6,.46,.1,1.35,1.12,'#3f9a2c'),stalk(.06,.28,1.06)]);
}
function carrotGeo(){
  const pts=[[0,0]];for(let i=1;i<=12;i++){const t=i/12;pts.push([.40*Math.pow(t,.62)+(i%3===0?.018:0),t*1.0])}pts.push([.3,1.08],[0,1.09]);
  return merge([[lathe(pts),'#ff7a14'],...fan(5,.5,.09,.25,1.04,'#58b530'),...fan(7,.46,.09,.7,1.04,'#3f9a2c')]);
}
function aubergineGeo(){
  return merge([[lathe([[0,0],[.22,.03],[.39,.13],[.48,.3],[.49,.46],[.42,.68],[.32,.88],[.25,1.04],[.16,1.13],[0,1.15]],20),'#5a2090'],
    [lathe([[.31,.93],[.28,1.06],[.18,1.17],[0,1.2]],14),'#4a9a34'],...fan(5,.3,.1,2.75,1.12,'#4a9a34',.17),stalk(.07,.24,1.16)]);
}
function chilliGeo(){
  const one=(turn,h,c)=>{
    const bendIt=v=>{const t=1-v.y/1.1;v.x+=.34*t*t;v.y*=h;v.x+=.17};
    return[[warp(lathe([[0,0],[.05,.08],[.11,.28],[.17,.55],[.21,.82],[.2,1],[.12,1.08],[0,1.1]],12),bendIt).rotateY(turn),c],
      [warp(lathe([[.17,1.02],[.15,1.1],[.06,1.15],[0,1.16]],10),bendIt).rotateY(turn),'#3f9a2c'],
      [warp(new T.CylinderGeometry(.03,.045,.26,7).translate(0,1.25,0),bendIt).rotateY(turn),'#3f9a2c']]};
  return merge([...one(.2,1,'#e01f26'),...one(2.3,.92,'#f03a20'),...one(4.4,.96,'#d3161f')]);
}
function broccoliGeo(){
  const lump=(r,x,y,z,c)=>[warp(new T.SphereGeometry(r,12,8),v=>{const k=1+.09*Math.sin(v.x*23+x*9)*Math.sin(v.y*21)*Math.sin(v.z*22+z*7);v.multiplyScalar(k);v.x+=x;v.y+=y;v.z+=z}),c];
  const l=[[lathe([[0,0],[.24,.01],[.21,.25],[.24,.45],[.42,.68],[0,.72]],12),'#a8d07a'],lump(.42,0,.98,0,'#3f9a3a')];
  for(let i=0;i<7;i++){const a=i/7*6.283;l.push(lump(.3,Math.cos(a)*.46,.78+.06*(i%2),Math.sin(a)*.46,i%2?'#2f8433':'#38913a'))}
  for(let i=0;i<4;i++){const a=i/4*6.283+.4;l.push(lump(.24,Math.cos(a)*.27,1.16,Math.sin(a)*.27,'#4aa843'))}
  return merge(l);
}
const VEGGEO=[lettuceGeo,tomatoGeo,carrotGeo,aubergineGeo,chilliGeo,broccoliGeo],SHINE=[.8,.3,.6,.25,.28,.8],made=[];
// plain: in the runner's hands; shelf: growing out of a ring of leaves
const vegGeo=i=>made[i]||=(()=>{const plain=VEGGEO[i]();return{plain,shelf:i?merge([[lettuceGeo([[6,.95,.35]])],[plain.clone().translate(0,.12,0)]]):plain}})();
function floorTex(){
  const k=document.createElement('canvas');k.width=512;k.height=512;const x=k.getContext('2d');
  x.fillStyle='#e9f3e4';x.fillRect(0,0,512,512);
  for(let i=0;i<2600;i++){x.fillStyle=`rgba(40,90,70,${Math.random()*.05})`;x.fillRect(Math.random()*512,Math.random()*512,3,3)}
  x.strokeStyle='#b7d3c0';x.lineWidth=4;for(let i=0;i<=3;i++){x.strokeRect(i*170.7,-9,170.7,265);x.strokeRect(i*170.7,256,170.7,265)}
  x.fillStyle='#57b98a';for(const i of[1,2])for(let j=0;j<4;j++)x.fillRect(i*170.7-5,j*128+20,10,64);
  const t=new T.CanvasTexture(k);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;
}
export function makeWorld(scene,R){
  const sky=new T.Color('#bfe9dc');scene.background=sky;scene.fog=new T.Fog(sky,22,60);
  const hemi=new T.HemisphereLight('#ffffff','#8fc0a4',1.25);scene.add(hemi);
  const sun=new T.DirectionalLight('#fff1d6',2.3);sun.position.set(4,11,3);sun.target.position.set(0,0,-7);scene.add(sun,sun.target);
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;
  Object.assign(sun.shadow.camera,{left:-6,right:6,top:13,bottom:-13,near:1,far:30});
  { // reflections: a tiny studio with light strips
    const e=new T.Scene(),b=(c,w,h,d,x,y,z,k=1)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);e.add(m)};
    b('#a8cdbb',20,10,20,0,3,0,.55);b('#ffffff',1,.1,16,-3,6,0,9);b('#ffffff',1,.1,16,3,6,0,9);b('#ffd3ea',.1,2,14,-8,3,0,3);b('#d3f0ff',.1,2,14,8,3,0,3);
    const g=new T.PMREMGenerator(R);scene.environment=g.fromScene(e,.03).texture;g.dispose();
  }
  const box=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y,z);
  const vc=lam('#fff',{vertexColors:true});
  const floor=new T.Mesh(new T.PlaneGeometry(44,130,1,40).rotateX(-Math.PI/2).translate(0,-.01,-44),lam('#9cc9ae'));scene.add(floor);
  const ft=floorTex(),PL=130,path=new T.Mesh(new T.PlaneGeometry(LANE*3,PL,1,60).rotateX(-Math.PI/2).translate(0,.01,-44),lam('#fff',{map:ft,roughness:.22}));ft.repeat.set(1,PL/5.25);path.receiveShadow=true;scene.add(path);
  const scroll=new T.Group();scene.add(scroll);
  const S=5.5,N=13,bay=[],tubes=[];
  for(const s of[-1,1]){
    for(const y of[.62,2.15])bay.push([box(1.5,.16,S,s*4.05,y,0),'#ffffff'],[box(1.54,.05,S,s*4.05,y-.09,0),'#9ac4d6']);
    bay.push([box(.1,3.9,.1,s*3.34,1.95,-S/2),'#0f5a3c'],[box(.1,3.9,.1,s*4.8,1.95,-S/2),'#0f5a3c']);
    for(const y of[2.0,3.72])tubes.push([box(.9,.05,S*.8,s*4.05,y-.02,0),'#fff']);
    tubes.push([box(.3,.08,S*.86,s*1.4,5.3,0),'#fff']);
    bay.push([box(.14,.14,S,s*3.1,.12,0),'#19a7d8']);
  }
  bay.push([box(12,.16,.16,0,5.5,-S/2),'#7fb893']);
  const bg=merge(bay),bays=new T.InstancedMesh(bg,vc,N);bays.frustumCulled=false;scroll.add(bays);
  const m=new T.Matrix4,q=new T.Quaternion,e=new T.Euler,p=new T.Vector3,z=new T.Vector3;
  const lampM=bent(new T.MeshBasicMaterial({color:'#ffe9f6'})),lamps=new T.InstancedMesh(merge(tubes),lampM,N);lamps.frustumCulled=false;scroll.add(lamps);
  const haloG=[];for(const s of[-1,1]){haloG.push([new T.PlaneGeometry(2.6,S*1.5).rotateX(Math.PI/2).translate(s*1.4,5.2,0),'#fff']);for(const y of[1.9,3.62])haloG.push([new T.PlaneGeometry(1.5,S*1.4).rotateY(-s*Math.PI/2).rotateX(0).scale(1,.35,1).translate(s*3.32,y-.2,0),'#fff'])}
  const hg=mergeUV(haloG.map(g=>g[0])),haloM=glow('#ffc2ea',.34);haloM.side=T.DoubleSide;const halos=new T.InstancedMesh(hg,haloM,N);halos.frustumCulled=false;scroll.add(halos);
  for(let i=0;i<N;i++){lamps.setMatrixAt(i,m.makeTranslation(0,0,8-i*S));halos.setMatrixAt(i,m)}
  for(let i=0;i<N;i++)bays.setMatrixAt(i,m.makeTranslation(0,0,8-i*S));
  // lettuce
  const lg=vegGeo(0).plain,PER=4,LN=N*PER*4,let_=new T.InstancedMesh(lg,lam('#fff',{vertexColors:true,side:T.DoubleSide,roughness:.8,envMapIntensity:.45}),LN);let_.frustumCulled=false;scroll.add(let_);
  const col=new T.Color;
  function setVeg(v){let_.geometry=vegGeo(v).shelf;let_.material.roughness=SHINE[v];
    for(let i=0;i<LN;i++)let_.setColorAt(i,v?col.setScalar(.9+.1*Math.sin(i*3.1)):col.setHSL(.25+.05*Math.sin(i*7.7),.45,.66+.1*Math.sin(i*3.1)));let_.instanceColor.needsUpdate=true}
  setVeg(0);
  function grow(g,health){
    const s=.24+.8*Math.cbrt(Math.min(1.3,Math.max(1,g)/3000));let k=0;
    for(let i=0;i<N;i++)for(let j=0;j<PER;j++)for(const sd of[-1,1])for(const y of[.7,2.23]){
      const v=1+.12*Math.sin(k*12.9);p.set(sd*(3.72+(j%2)*.62),y,8-i*S+(j-1.5)*S/PER);e.set(0,k*2.4,0);q.setFromEuler(e);const u=s*v*.72;z.set(u,u*(.75+.25*health),u);
      let_.setMatrixAt(k++,m.compose(p,q,z));
    }
    let_.instanceMatrix.needsUpdate=true;
    let_.material.color.copy(col.set('#d9b23c')).lerp(new T.Color('#ffffff'),health);
  }
  grow(6,1);
  const shiny=lam('#fff',{vertexColors:true,roughness:.28});
  const drop=new T.LatheGeometry([[0,-.42],[.2,-.39],[.35,-.26],[.4,-.08],[.35,.12],[.22,.34],[.09,.56],[0,.7]].map(q=>new T.Vector2(...q)),24);
  const leaf=new T.SphereGeometry(.2,14,10).scale(1,.32,.55),rays=Array.from({length:8},(_,i)=>[new T.ConeGeometry(.1,.26,10).translate(0,.55,0).rotateZ(i*Math.PI/4),'#ff9500']);
  const item=[merge([[drop,COLOR[0]],[new T.SphereGeometry(.09,12,8).scale(1,1.5,.6).translate(-.15,-.02,.33),'#ffffff']]),
    merge([[new T.CylinderGeometry(.33,.35,.72,22).translate(0,-.08,0),COLOR[1]],[new T.CylinderGeometry(.35,.35,.34,22).translate(0,-.1,0),'#ffffff'],[new T.CylinderGeometry(.14,.3,.16,20).translate(0,.36,0),COLOR[1]],[new T.CylinderGeometry(.15,.15,.16,16).translate(0,.5,0),'#0f5a3c'],[leaf.clone().rotateZ(.6).translate(.1,-.06,.33),'#2fb344'],[leaf.clone().rotateZ(2.5).translate(-.12,-.1,.33),'#58c93f']]),
    merge([[new T.SphereGeometry(.36,24,16),'#ffc400'],...rays])];
  const starS=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,q=i%2?.22:.48;starS[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}
  const starG=new T.ExtrudeGeometry(starS,{depth:.12,bevelSize:.05,bevelThickness:.05,bevelSegments:2}).translate(0,0,-.06),starM=lam('#ff4f8b',{emissive:'#ff2a75',emissiveIntensity:.5,roughness:.2});
  const itemGl=COLOR.map(c=>glow(c,.6)),starGl=glow('#ff7ab0',.8);
  const halo=(o,mat,sz)=>{const h=new T.Mesh(orbP,mat);h.scale.setScalar(sz);h.onBeforeRender=function(r,s,c){this.quaternion.copy(o.getWorldQuaternion(q)).invert().multiply(c.quaternion);this.updateMatrixWorld()};o.add(h)};
  const beamM=glow('#ffffff',.5);beamM.side=T.DoubleSide;const beamG=new T.PlaneGeometry(1.7,5).translate(0,2,0);
  const glossy=lam('#fff',{vertexColors:true,roughness:.16});
  const crate=merge([[box(1.35,.5,.6,0,.25,0),'#d8743a'],[box(1.42,.09,.66,0,.5,0),'#8a3f17'],[box(1.42,.09,.66,0,.06,0),'#8a3f17'],[box(.7,.2,.02,0,.27,.31),'#ffe9c9']]);
  const tall=merge([[new T.CylinderGeometry(.62,.62,1.15,20).translate(0,.7,0),'#2466a8'],[new T.CylinderGeometry(.62,.62,1.15,20).translate(0,1.92,0),'#e2447c'],[box(1.45,.14,1.3,0,.08,0),'#7a5230'],[new T.CylinderGeometry(.65,.65,.09,20).translate(0,1.3,0),'#ffffff'],[new T.CylinderGeometry(.65,.65,.09,20).translate(0,2.5,0),'#ffffff']]);
  const orbG=new T.IcosahedronGeometry(.17,0),orbM=bent(new T.MeshBasicMaterial({color:'#ffd23d',fog:false})),orbGl=glow('#ffb400',.75),orbP=new T.PlaneGeometry(1,1);
  // particles: one pool for splashes, dust, sparkles and confetti
  const PN=220,pm=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),bent(new T.MeshBasicMaterial({color:'#fff',toneMapped:false})),PN),pt=Array.from({length:PN},()=>({l:0}));let pi=0;pm.frustumCulled=false;scene.add(pm);
  for(let i=0;i<PN;i++){pm.setColorAt(i,col.set('#fff'));pm.setMatrixAt(i,m.makeScale(0,0,0))}
  function burst(c,n,x,y,z0,o={}){const cs=[].concat(c);for(let k=0;k<n;k++){const i=pi++%PN,a=Math.random()*6.28,v=(o.v??3.4)*(.4+Math.random()*.6);
    pt[i]={x:x+(Math.random()-.5)*(o.w??.3),y,z:z0,a:Math.cos(a)*v,b:(o.up??3.4)*(.5+Math.random()),c:Math.sin(a)*v+(o.back??0),l:o.life??.75,m:o.life??.75,s:(o.size??.09)*(.6+Math.random()*.8),g:o.g??11};pm.setColorAt(i,col.set(cs[k%cs.length]))}pm.instanceColor.needsUpdate=true}
  function parts(dt){for(let i=0;i<PN;i++){const o=pt[i];if(o.l<=0&&!o.on)continue;o.l-=dt;o.on=o.l>0;o.x+=o.a*dt;o.y+=o.b*dt;o.z+=o.c*dt;o.b-=o.g*dt;if(o.y<.03){o.y=.03;o.b*=-.35}
    const k=Math.max(0,o.l/o.m)*o.s;e.set(o.l*9,o.l*7,0);pm.setMatrixAt(i,m.compose(p.set(o.x,o.y,o.z),q.setFromEuler(e),z.set(k,k,k)))}pm.instanceMatrix.needsUpdate=true}
  // speed streaks for long streaks
  const SN=36,sm=new T.InstancedMesh(new T.BoxGeometry(.025,.025,3.4),bent(new T.MeshBasicMaterial({color:'#fff3b0',transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false})),SN);sm.frustumCulled=false;scene.add(sm);
  const sv=Array.from({length:SN},(_,i)=>{const a=i*2.4;return[Math.cos(a)*(2.7+i%3*.5),1.9+Math.sin(a)*2,-(i*7.3%46)]});
  let heat=0;
  function fever(on,dt,t){heat+=((on?1:0)-heat)*Math.min(1,dt*3);sm.visible=heat>.02;sm.material.opacity=heat*.55;if(sm.visible){sv.forEach((v,i)=>sm.setMatrixAt(i,m.makeTranslation(v[0],Math.max(.3,v[1]),(v[2]+t*34)%46-40)));sm.instanceMatrix.needsUpdate=true}}
  const A=new T.Color;
  function mood(d){const k=d<12?0:d<15?(d-12)/3:d<26?1:d<29?1+(d-26)/3:2,i=Math.min(1,Math.floor(k)),f=k-i,a=MOOD[i],b=MOOD[i+1],mix=(o,n)=>o.copy(a[n]).lerp(b[n],f);
    mix(sky,'sky');scene.fog.color.copy(sky);mix(hemi.color,'amb');mix(hemi.groundColor,'gnd');mix(sun.color,'sun');mix(lampM.color,'lamp').multiplyScalar(1.5);mix(haloM.color,'lamp');
    const n=Math.max(0,1-Math.abs(k-1));haloM.opacity=.3+.35*n;hemi.intensity=a.a+(b.a-a.a)*f;sun.intensity=a.s+(b.s-a.s)*f}
  mood(0);
  const track=new T.Group();scene.add(track);let rows=[];
  function build(days){
    track.clear();rows=days.map((d,i)=>{
      const g=new T.Group();g.position.z=-(i*DL+DL);
      const items=d.row.map((k,l)=>{const o=new T.Group(),q=new T.Mesh(item[k],glossy);q.castShadow=true;o.add(q);halo(o,itemGl[k],2.1);o.position.set((l-1)*LANE,1.0,0);o.scale.setScalar(1.18);
        if(i<4&&k===d.want){const b=new T.Mesh(beamG,beamM);b.position.y=-.9;o.add(b)}          // point out the right one at first
        g.add(o);return o});
      const walls=[[d.ob,.5],[d.ob2,.26]].filter(q=>q[0]).map(([ob,f])=>{const w=ob.map((k,l)=>{if(!k)return null;const o=new T.Mesh(k==1?crate:tall,shiny);o.castShadow=true;o.position.set((l-1)*LANE,0,DL*f);g.add(o);return o});return{ob,at:DL*f,w}});
      const orbs=[0,1,2,3].map(k=>{const st=d.star&&k===1,o=st?new T.Mesh(starG,starM):new T.Mesh(orbG,orbM);halo(o,st?starGl:orbGl,st?2.2:1);
        o.userData.star=st;const z0=DL*.5+2.4-k*1.9,hop=d.ob[d.trail]===1?Math.max(0,1.5-Math.abs(z0-DL*.5)*.55):0;o.position.set((d.trail-1)*LANE,.85+hop,z0);g.add(o);return o});
      track.add(g);return{g,items,orbs,walls};
    });
  }
  return{grow,setVeg,build,track,burst,parts,fever,mood,sun,sky,rows:()=>rows,clear(){track.clear();rows=[]},
    prize(){return new T.Mesh(lg,lam('#fff',{vertexColors:true,side:T.DoubleSide,roughness:.7,envMapIntensity:.5}))},
    dress(o,v){o.geometry=vegGeo(v).plain;o.material.roughness=SHINE[v]},
    move(dist,t){
      scroll.position.z=((dist%S)+S)%S;ft.offset.y=dist/5.25;track.position.z=dist;
      for(const r of rows){const w=r.g.position.z+dist;r.g.visible=w>-60&&w<6;if(!r.g.visible)continue;
        r.items.forEach((o,l)=>{if(o.userData.got){const u=o.userData.got+=.07;o.position.y+=.07;o.rotation.y+=.4;o.scale.setScalar(Math.max(.001,1.3*(1-u)));if(u>1)o.visible=false}
          else{o.rotation.y=Math.sin(t*2.2+l)*.5;o.position.y=1+.08*Math.sin(t*3.5+l*1.7);if(w>.7)o.visible=false}});
        for(const o of r.orbs)o.rotation.y=t*3;
        for(const q of r.walls)for(const o of q.w)if(o){if(o.userData.hit){const v=o.userData.hit;o.position.x+=v[0]*.02;o.position.y+=v[1]*.02;v[1]-=.4;o.rotation.z+=v[0]*.02;o.rotation.x-=.12}if(w+q.at>1.6)o.visible=false}
      }
    }};
}
