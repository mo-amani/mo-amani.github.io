import*as T from'./three.module.min.js';
const $=q=>document.querySelector(q),clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
export function start(D,still){
 const cv=$('#buildC'),sec=$('#research'),small=innerWidth<821,NL=small?9:14,LH=.62,BW=.86;
 const gl=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});gl.setPixelRatio(Math.min(devicePixelRatio||1,small?1.75:2));gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.25;gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;
 const sc=new T.Scene,cam=new T.PerspectiveCamera(30,1,1,2000);
 sc.add(new T.HemisphereLight('#e8f4f0','#2b5a58',2.1));const sun=new T.DirectionalLight('#fff1d6',4.2);sun.position.set(-70,150,60);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-125,right:125,top:80,bottom:-80,near:20,far:380});sun.shadow.bias=-.0006;sun.shadow.normalBias=.25;sc.add(sun);const rim=new T.DirectionalLight('#bfe9ec',2.4);rim.position.set(90,60,-120);sc.add(rim);
 /* print bed */
 const bc=document.createElement('canvas');bc.width=bc.height=128;const bg=bc.getContext('2d');bg.fillStyle='#3d6f6b';bg.fillRect(0,0,128,128);bg.strokeStyle='#568782';bg.lineWidth=3;bg.strokeRect(0,0,128,128);const bt=new T.CanvasTexture(bc);bt.colorSpace=T.SRGBColorSpace;bt.wrapS=bt.wrapT=T.RepeatWrapping;bt.repeat.set(23,6.4);bt.anisotropy=8;
 const bed=new T.Mesh(new T.BoxGeometry(226,3,64),[0,0,1,0,0,0].map(k=>new T.MeshStandardMaterial(k?{map:bt,roughness:.75}:{color:'#2c5350',roughness:.6})));bed.position.y=-1.55;bed.receiveShadow=true;sc.add(bed);
 /* part frame: x along the beam, y up in the beam plane, z through the thickness */
 const pivot=new T.Group,part=new T.Group;pivot.add(part);sc.add(pivot);
 const U={uP:{value:0},uLoad:{value:0},uStrain:{value:0},uM:{value:new T.Vector3(0,0,-1e3)},uLens:{value:0}};
 const patch=(m,color)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aT,aS,aM,aL;attribute vec2 aU;uniform float uP,uLoad;varying float vV,vS,vM;varying vec2 vQ;').replace('#include <begin_vertex>',`vec3 transformed=position;transformed.z+=aL*${LH.toFixed(3)};transformed.xy+=aU*uLoad;vV=uP-aL-aT;vS=aS;vM=aM;vQ=transformed.xy;`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uStrain,uLens;uniform vec3 uM;varying float vV,vS,vM;varying vec2 vQ;vec3 ramp(float v){v=clamp(v*.8,0.,1.)*3.;vec3 a=vec3(.01,.2,.24),b=vec3(.06,.42,.2),c=vec3(.9,.52,.03),d=vec3(.7,.03,.01);return v<1.?mix(a,b,v):v<2.?mix(b,c,v-1.):mix(c,d,v-2.);}').replace('#include <clipping_planes_fragment>','if(vV<0.)discard;\n#include <clipping_planes_fragment>');
  if(color)s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=mix(vec3(.016,.023,.025),vec3(.7,.43,.13),vM);float ln=uLens*(1.-smoothstep(8.,20.,distance(vQ,uM.xy)));diffuseColor.rgb=mix(diffuseColor.rgb,ramp(vS),max(uStrain,ln));').replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.34,.62,vM);').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(1.,.28,.05)*exp(-vV*90.)*1.6;')};
  m.customProgramCacheKey=()=>'fib'+color;return m};
 const mat=patch(new T.MeshStandardMaterial({color:'#fff'}),1),dep=patch(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}),0);
 const heads=[[],[]];const K=small?4:6,layers={};
 function layer(d){if(layers[d.k])return layers[d.k];const pos=[],nor=[],t=[],s=[],m=[],u=[],ix=[],tot=[0,0],track=[[],[]];
  const L=d.lines.map(l=>{const P=[];for(let i=1;i<l.length;i+=5)P.push([l[i]/50-d.w/2,d.h-l[i+1]/50,l[i+2]/999,-l[i+3]/999,l[i+4]/100]);let n=0;const a=[0];for(let i=1;i<P.length;i++)a.push(n+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const o={m:l[0],P,a,b:tot[l[0]]};tot[l[0]]+=n+3;return o});
  for(const l of L)l.P.forEach((p,i)=>{const A=l.P[Math.max(0,i-1)],B=l.P[Math.min(l.P.length-1,i+1)],q=Math.hypot(B[0]-A[0],B[1]-A[1])||1,nx=-(B[1]-A[1])/q,ny=(B[0]-A[0])/q,tt=(l.b+l.a[i])/tot[l.m],v=pos.length/3;track[l.m].push([tt,p[0],p[1]]);
   for(let k=0;k<K;k++){const g=k/K*Math.PI*2+Math.PI/K,c=Math.cos(g),e=Math.sin(g),r=1.12;pos.push(p[0]+nx*c*BW/2*r,p[1]+ny*c*BW/2*r,LH/2+e*LH*.56*r);nor.push(nx*c,ny*c,e);t.push(tt);s.push(p[4]);m.push(l.m);u.push(p[2],p[3]);if(i){const a=v-K+k,b=v-K+(k+1)%K,f=v+k,h=v+(k+1)%K;ix.push(a,b,f,b,h,f)}}
   if(i==0||i==l.P.length-1)for(let k=1;k<K-1;k++)i?ix.push(v,v+k,v+k+1):ix.push(v,v+k+1,v+k)});
  const g=new T.InstancedBufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));for(const[k,a,n]of[['aT',t,1],['aS',s,1],['aM',m,1],['aU',u,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,n));g.setIndex(ix);g.setAttribute('aL',new T.InstancedBufferAttribute(new Float32Array(NL).map((_,i)=>i),1));g.instanceCount=NL;return layers[d.k]={g,track}}
 for(const k of['c90','c100','c110'])D[k].k=k;let d=D.c100,lay=layer(d);const beam=new T.Mesh(lay.g,mat);beam.customDepthMaterial=dep;beam.castShadow=beam.receiveShadow=true;beam.frustumCulled=false;part.add(beam);
 /* solver cells */
 const CW=d.cw,CN=d.cells.length/3,cells=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({roughness:.6}),CN);cells.castShadow=cells.receiveShadow=true;cells.frustumCulled=false;part.add(cells);const COL=['#0b1213','#d99a35'].map(c=>new T.Color(c)),GREY=new T.Color('#b9c6c0'),tc=new T.Color,M=new T.Matrix4,q=new T.Quaternion,Z=new T.Vector3(0,0,1),vp=new T.Vector3,vs=new T.Vector3;
 cells.setColorAt(0,GREY);
 /* nozzles */
 const brass=new T.MeshStandardMaterial({color:'#e0a63c',metalness:.55,roughness:.3}),steel=new T.MeshStandardMaterial({color:'#b9c4c2',metalness:.5,roughness:.35});
 const noz=[0,1].map(m=>{const g=new T.Group,a=(geo,mt,z)=>{const o=new T.Mesh(geo,mt);o.rotation.x=Math.PI/2;o.position.z=z;o.castShadow=true;g.add(o)};a(new T.CylinderGeometry(3,.55,4.4,24),brass,2.4);a(new T.CylinderGeometry(3.4,3.4,3,6),brass,6);a(new T.CylinderGeometry(2.3,2.3,13,20),steel,14);a(new T.CylinderGeometry(.6,.6,14,10),new T.MeshStandardMaterial({color:m?'#d99a35':'#0b1213'}),27);part.add(g);return g});
 /* supports and load */
 const jig=new T.Group,pin=(x,y,c)=>{const o=new T.Mesh(new T.CylinderGeometry(3,3,16,28),new T.MeshStandardMaterial({color:c,metalness:.4,roughness:.35}));o.rotation.x=Math.PI/2;o.position.set(x,y,0);o.castShadow=true;jig.add(o);return o};pin(-97,-3,'#b9c4c2');pin(97,-3,'#b9c4c2');const press=pin(0,43,'#e6c46f');pivot.add(jig);
 let P=0,tgt=0,yaw=0,yawV=0,drag=null,re=1,vis=false,W=0,H=0,lens=0,hov=false,time=0,last=0,load=0,lv=0;const ray=new T.Raycaster,ptr=new T.Vector2(9,9),plane=new T.Plane,hit=new T.Vector3,nrm=new T.Vector3,o0=new T.Vector3;
 const arts=[...sec.querySelectorAll('article')];
 const scroll=()=>{const r=sec.getBoundingClientRect();tgt=clamp(-r.top/(r.height-innerHeight))*4;$('#tools').classList.toggle('on',tgt>1.6&&r.top<0&&r.bottom>innerHeight*.9)};addEventListener('scroll',scroll,{passive:true});scroll();
 const size=()=>{const r=cv.parentElement.getBoundingClientRect();if(r.width==W&&r.height==H)return;W=r.width;H=r.height;gl.setSize(W,H,false);cam.aspect=W/H;if(W>820)cam.setViewOffset(W,H,-W*.155,-H*.01,W,H);else cam.setViewOffset(W,H,0,H*.2,W,H);cam.updateProjectionMatrix()};new ResizeObserver(size).observe(cv.parentElement);size();
 const info={c90:'The stiffest of the three.',c100:'Bends 10% more than the 66% design.',c110:'Bends 21% more than the 66% design, with far less carbon fibre.'};$('#pickT').textContent=info.c100;
 for(const b of document.querySelectorAll('[data-d]'))b.onclick=()=>{d=D[b.dataset.d];lay=layer(d);beam.geometry=lay.g;re=still?1:0;for(const x of document.querySelectorAll('[data-d]'))x.setAttribute('aria-pressed',x==b);$('#pickT').textContent=info[d.k];cellKey=''};
 cv.addEventListener('pointerdown',e=>{drag={x:e.clientX};try{cv.setPointerCapture(e.pointerId)}catch{}lv+=3});cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();ptr.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);hov=true;if(drag){const dx=e.clientX-drag.x;drag.x=e.clientX;yaw+=dx*.007;yawV=dx*.007}});
 for(const k of['pointerup','pointercancel','pointerleave'])cv.addEventListener(k,e=>{if(k=='pointerleave'&&drag)return;drag=null;if(k!='pointerup'||e.pointerType!='mouse')hov=false});
 let cellKey='';
 function drawCells(){const a=sm(.12,.95,P),b=sm(1.05,1.9,P),out=sm(2.15,2.45,P),key=[a,b,out,lens>.01?time:0].join();if(key==cellKey)return;cellKey=key;cells.visible=out<1;if(!cells.visible)return;const C=d.cells,T0=NL*LH;
  for(let i=0;i<CN;i++){const x=(i%CW+.5)*2-d.w/2,y=((i/CW|0)+.5)*2,ro=C[i*3]/9,m=C[i*3+1],th=C[i*3+2]*Math.PI/180,w=clamp(a*1.7-Math.abs(x)/d.w*1.4*(1-a)),full=lerp(.62,ro>.5?1:0,w);let z=T0*full*lerp(1,.22,b)*(1-out);const dd=Math.hypot(x-U.uM.value.x,y-U.uM.value.y),wave=lens*Math.exp(-dd*dd/160);z*=1+wave*.9;const on=full>.03&&z>.01?1:0;
   vs.set(on*lerp(1.86,2.3,b),on*lerp(1.86,.62,b),Math.max(.01,z)*(on||.01));q.setFromAxisAngle(Z,th*b);vp.set(x,y,vs.z/2+wave*2.5*on);cells.setMatrixAt(i,M.compose(vp,q,vs));tc.copy(GREY).lerp(COL[m],w);cells.setColorAt(i,tc)}
  cells.instanceMatrix.needsUpdate=cells.instanceColor.needsUpdate=true}
 const at=(tr,t)=>{let a=0,b=tr.length-1;while(b-a>1){const m=a+b>>1;tr[m][0]<=t?a=m:b=m}const A=tr[a],B=tr[b],f=clamp((t-A[0])/(B[0]-A[0]||1));return[lerp(A[1],B[1],f),lerp(A[2],B[2],f)]};
 function frame(n){if(!vis)return;requestAnimationFrame(frame);const dt=Math.min(.05,(n-last)/1000);last=n;time+=dt;P=still?Math.round(tgt):P+(tgt-P)*Math.min(1,dt*4.2);re=Math.min(1,re+dt/3.2);
  if(!drag){yaw+=yawV;yawV*=.93;yaw*=1-Math.min(1,dt*.25)}
  const print=sm(2.2,3.08,P)*re,up=sm(3.2,3.65,P),test=sm(3.5,3.85,P);U.uP.value=print*(NL+.02);beam.visible=print>0;
  part.position.set(0,-20*(1-up),0);pivot.rotation.x=-Math.PI/2*(1-up);pivot.position.y=up*8;part.position.z=-NL*LH/2*up;bed.position.y=-1.55-up*4;
  const want=test*(still?.8:.5+.5*Math.sin(time*1.7))*(hov?1.25:1);lv+=((want-load)*50-lv*8)*dt;load+=lv*dt;U.uLoad.value=load*6.5*test;U.uStrain.value=test*.92;jig.visible=up>.6;jig.scale.setScalar(sm(.6,1,up)||.001);jig.position.z=0;press.position.y=43-U.uLoad.value+(1-test)*14;
  const busy=print>0&&print<.999;noz.forEach((g,m)=>{g.visible=busy;if(busy){const v=print*NL,l=Math.min(NL-1,v|0),p=at(lay.track[m],v-l);g.position.set(p[0],p[1],(l+1)*LH)}});
  const dist=(W>820?Math.max(330,730/cam.aspect):Math.max(430,425/cam.aspect)),el=lerp(lerp(.98,.72,sm(1.9,2.4,P)),.16,up),az=lerp(lerp(-.28,.34,sm(0,2.6,P)),-.3,up)+yaw+(still?0:Math.sin(time*.22)*.06);cam.position.set(Math.sin(az)*Math.cos(el)*dist,Math.sin(el)*dist+up*20,Math.cos(az)*Math.cos(el)*dist);cam.lookAt(0,up*24,0);
  /* pointer on the part plane */
  part.updateWorldMatrix(true,false);cam.updateMatrixWorld();nrm.set(0,0,1).transformDirection(part.matrixWorld);o0.set(0,0,NL*LH*.5).applyMatrix4(part.matrixWorld);plane.setFromNormalAndCoplanarPoint(nrm,o0);ray.setFromCamera(ptr,cam);let ok=false;if(hov&&ray.ray.intersectPlane(plane,hit)){part.worldToLocal(hit);ok=Math.abs(hit.x)<112&&hit.y>-12&&hit.y<54;if(ok)U.uM.value.lerp(hit,Math.min(1,dt*14))}lens+=((ok?1:0)-lens)*Math.min(1,dt*7);U.uLens.value=lens;
  drawCells();gl.render(sc,cam)}
 new IntersectionObserver(e=>{const v=e.at(-1).isIntersecting;if(v&&!vis){vis=true;last=performance.now();requestAnimationFrame(frame)}vis=v}).observe(cv);
 if(new URLSearchParams(location.search).has('test'))window.B3={set(p){P=p},get P(){return P},info:gl.info}
}
