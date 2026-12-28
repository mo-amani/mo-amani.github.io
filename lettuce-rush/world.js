// Everything you see except the runner: farm hall, crops, pickups, obstacles, and the light they stand in.
import * as T from 'three';
import {COLOR} from './sim.js?v=4';
import {TEX,painted,rng} from './tex.js?v=3';
import {vegGeo,shelfGeo,SKIN} from './veg.js?v=3';
export const LANE=1.75,DL=23;
export const bend=new T.Vector2(0,-.0022);                 // the far end of the hall curves away, same bend for every material
export const light={led:{value:new T.Color},lamp:{value:new T.Color},flip:{value:1},up:{value:0}};
// Grow lights are real light sources here: each tube is an endless line, shelves block it, and it falls on whatever stands in the aisle.
const TUBES=`
#if defined(STANDARD)&&defined(RE_Direct)
{ vec3 wn=inverseTransformDirection(normal,viewMatrix);wn.y*=uFlip;vec3 E=vec3(0.);
  for(int s=0;s<2;s++){float g=s==0?1.:-1.,px=vW.x*g,nx=wn.x*g;
    for(int j=0;j<2;j++){float ly=j==0?1.97:3.67,sy=j==0?.62:2.15;vec2 d=vec2(4.03-px,ly-vW.y);float r2=dot(d,d)+.10;
      float e=max(dot(vec2(nx,wn.y),d)+THRU*length(d)*.35,0.)/r2;float c=px<3.3?ly+(vW.y-ly)*.73/max(4.03-px,.01):vW.y;
      E+=uLed*e*smoothstep(sy-.10,sy+.22,c)*smoothstep(ly+.02,ly-.10,vW.y+max(px-3.3,0.)*.0);}
    vec2 q=vec2(1.4-px,5.2-vW.y);E+=uLamp*max(dot(vec2(nx,wn.y),q)+THRU*length(q)*.2,0.)/(dot(q,q)+.1)*smoothstep(5.3,5.1,vW.y);}
  reflectedLight.directDiffuse+=E*BRDF_Lambert(material.diffuseColor); }
#endif
`;
export function bent(m,extra){
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{uB:{value:bend},uLed:light.led,uLamp:light.lamp,uFlip:light.flip,uUp:light.up});
    sh.vertexShader='uniform vec2 uB;uniform float uFlip,uUp;varying vec3 vW;\n'+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      vec4 wq=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      wq=instanceMatrix*wq;
      #endif
      vW=(modelMatrix*wq).xyz;vW.y=vW.y*uFlip+uUp;
      float bz=max(0.,-mvPosition.z-5.);mvPosition.xy+=uB*bz*bz;gl_Position=projectionMatrix*mvPosition;`);
    sh.fragmentShader=(extra?.thru?`#define THRU ${extra.thru.toFixed(2)}\n`:'#define THRU 0.\n')+'uniform vec3 uLed,uLamp;uniform float uFlip;varying vec3 vW;\n'+sh.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>'+TUBES);
    extra?.patch?.(sh)};
  m.customProgramCacheKey=()=>'bent3'+(extra?.key||'')+(extra?.thru||0);return m;
}
const std=(o,x)=>bent(new T.MeshStandardMaterial({vertexColors:true,...o}),x),phys=(o,x)=>bent(new T.MeshPhysicalMaterial({vertexColors:true,...o}),x);
const glowTex=painted(128,128,(x)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.42)');g.addColorStop(.55,'rgba(255,255,255,.10)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
const glow=(c,o=.8)=>bent(new T.MeshBasicMaterial({map:glowTex,color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,fog:false}));
// Three moods along the race: morning, night under grow lights, golden harvest.
const MOOD=[{sky:'#a9c3cf',day:'#d5ecff',led:'#ffe2ee',lamp:'#f4faff',amb:'#dbe9f2',gnd:'#8a9088',sun:'#fff0d8',a:.50,s:3.6,l:3.2,c:4.6,d:2.8},
            {sky:'#1d1030',day:'#16183a',led:'#ff79cf',lamp:'#c9b8ff',amb:'#8f86c4',gnd:'#3a2c48',sun:'#b9b0ff',a:.55,s:1.3,l:4.6,c:3.4,d:.8},
            {sky:'#d79a62',day:'#ffd39a',led:'#ffd9b0',lamp:'#ffe2b8',amb:'#f2cfa6',gnd:'#8a6a4c',sun:'#ffb05e',a:.52,s:4.6,l:2.6,c:3.4,d:3.4}]
  .map(m=>Object.fromEntries(Object.entries(m).map(([k,v])=>[k,typeof v==='string'?new T.Color(v):v])));

// ---------- merged geometry with textures laid on in metres
const v3=new T.Vector3,n3=new T.Vector3,nm=new T.Matrix3,cc=new T.Color,ID=new T.Matrix4;
class Parts{
  constructor(){this.m={}}
  add(mat,g,c='#fff',mx=ID,sc=1,own=false){const b=this.m[mat]||={P:[],N:[],C:[],U:[],I:[],n:0},p=g.attributes.position,q=g.attributes.normal,u=g.attributes.uv;nm.getNormalMatrix(mx);cc.set(c);
    for(let i=0;i<p.count;i++){v3.fromBufferAttribute(p,i).applyMatrix4(mx);n3.fromBufferAttribute(q,i).applyMatrix3(nm).normalize();b.P.push(v3.x,v3.y,v3.z);b.N.push(n3.x,n3.y,n3.z);b.C.push(cc.r,cc.g,cc.b);
      if(own)b.U.push(u.getX(i)*(own.x||1)+(own.ox||0),u.getY(i)*(own.y||1));else{const X=Math.abs(n3.x),Y=Math.abs(n3.y),Z=Math.abs(n3.z);Y>=X&&Y>=Z?b.U.push(v3.x/sc,v3.z/sc):X>=Z?b.U.push(v3.z/sc,v3.y/sc):b.U.push(v3.x/sc,v3.y/sc)}}
    if(g.index)for(const i of g.index.array)b.I.push(i+b.n);else for(let i=0;i<p.count;i++)b.I.push(i+b.n);b.n+=p.count;return this}
  box(mat,w,h,d,x,y,z,c,sc,rz=0,ry=0){return this.add(mat,new T.BoxGeometry(w,h,d),c,new T.Matrix4().makeRotationFromEuler(new T.Euler(0,ry,rz)).setPosition(x,y,z),sc)}
  geo(mat){const b=this.m[mat],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.P,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.N,3));g.setAttribute('color',new T.Float32BufferAttribute(b.C,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.U,2));g.setIndex(b.I);return g}
  each(f){for(const k in this.m)f(k,this.geo(k))}
}
const lathe=(p,n=40)=>new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),n),pipeZ=(r,l,n=12)=>new T.CylinderGeometry(r,r,l,n,1,true).rotateX(Math.PI/2),at=(x,y,z,rx=0,ry=0,rz=0)=>new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z);

export function makeWorld(scene,R,cam,Q){
  const N0=Q.tex,tx={floor:TEX.floor(N0*2),steel:TEX.steel(N0),pvc:TEX.pvc(N0),panel:TEX.panel(N0),wood:TEX.wood(N0),hdpe:TEX.hdpe(N0),leaf:TEX.leaf(N0)};
  const sky=new T.Color('#a9c3cf');scene.background=sky;scene.fog=new T.Fog(sky,12,66);
  const hemi=new T.HemisphereLight('#ffffff','#8fc0a4',1);scene.add(hemi);
  const sun=new T.DirectionalLight('#fff1d6',2.3);sun.position.set(3.4,12,4.2);sun.target.position.set(0,0,-7);scene.add(sun,sun.target);
  sun.castShadow=true;sun.shadow.mapSize.set(Q.shadow,Q.shadow);sun.shadow.bias=-.0005;sun.shadow.normalBias=.025;sun.shadow.radius=3.5;
  Object.assign(sun.shadow.camera,{left:-5.2,right:5.2,top:12,bottom:-11,near:1,far:30});
  const M={steel:std({...tx.steel,metalness:1,roughness:1,envMapIntensity:1.1}),pvc:std({...tx.pvc,roughness:1}),panel:std({...tx.panel,roughness:1,envMapIntensity:.6}),wood:std({...tx.wood,roughness:1}),
    hdpe:phys({...tx.hdpe,roughness:1,clearcoat:.25,clearcoatRoughness:.35}),paint:std({roughness:.42}),rubber:std({roughness:.85}),duct:std({...tx.steel,metalness:1,roughness:.8,color:'#e8ecef'})};
  // ---------- floor: sealed concrete that mirrors the hall
  const PL=130,mir={uMir:{value:null},uRes:{value:new T.Vector2(1,1)},uOn:{value:0}},mrt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});mir.uMir.value=mrt.texture;
  const floorM=bent(new T.MeshStandardMaterial({...tx.floor,roughness:1,normalScale:new T.Vector2(.5,.5)}),{key:'floor',patch(sh){Object.assign(sh.uniforms,mir);sh.fragmentShader='uniform sampler2D uMir;uniform vec2 uRes;uniform float uOn;\n'+sh.fragmentShader
    .replace('#include <opaque_fragment>',`{float nv=max(dot(normal,normalize(vViewPosition)),0.),fr=.045+.955*pow(1.-nv,4.6);vec3 tn=inverseTransformDirection(normal,viewMatrix);
      vec3 mr=textureLod(uMir,clamp(gl_FragCoord.xy/uRes+tn.xz*vec2(.10,-.10),.001,.999),roughnessFactor*7.5).rgb;outgoingLight+=mr*fr*(1.-.62*roughnessFactor)*1.35*uOn;}
      #include <opaque_fragment>`)}});
  const W0=12.4,floor=new T.Mesh(new T.PlaneGeometry(W0,PL,8,130).rotateX(-Math.PI/2).translate(0,0,-44),floorM);floor.receiveShadow=true;
  {const u=floor.geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,(u.getX(i)-.5)*W0/(LANE*3)+.5)}
  const FT=[floorM.map,floorM.normalMap,floorM.roughnessMap];for(const t of FT)t.repeat.set(1,PL/5.25);scene.add(floor);
  const scroll=new T.Group();scene.add(scroll);
  // ---------- one stretch of hall, repeated
  const S=5.5,N=13,B=new Parts,Hh=-S/2;
  const gully=(()=>{const s=new T.Shape();s.moveTo(-.25,0);s.lineTo(-.235,.115);s.quadraticCurveTo(-.23,.135,-.21,.135);s.lineTo(.21,.135);s.quadraticCurveTo(.23,.135,.235,.115);s.lineTo(.25,0);s.lineTo(-.25,0);return new T.ExtrudeGeometry(s,{depth:S-.05,bevelEnabled:false,curveSegments:4}).translate(0,0,-S/2+.025)})();
  const rows=[3.71,4.35],PER=5;
  for(const s of[-1,1]){
    for(const x of[3.33,4.79]){B.box('steel',.07,3.98,.06,s*x,1.99,Hh,'#fff',.5);B.box('steel',.16,.012,.14,s*x,.006,Hh,'#cfd3d6',.5)}
    for(const y of[.35,1.5,2.6])B.box('steel',1.46,.035,.03,s*4.06,y,Hh,'#e4e8ea',.5);
    B.box('steel',.02,1.75,.03,s*4.06,1.0,Hh,'#dfe3e6',.5,s*.98);B.box('steel',.02,1.75,.03,s*4.06,2.7,Hh,'#dfe3e6',.5,-s*.98);
    for(const y of[.50,2.03]){for(const x of[3.33,4.79])B.box('steel',.045,.11,S,s*x,y+.03,0,'#f3f6f8',.5);for(const z of[-1.8,0,1.8])B.box('steel',1.42,.04,.05,s*4.06,y+.055,z,'#d9dde0',.5);
      for(const x of rows){B.add('pvc',gully,'#fff',at(s*x,y+.085,0),.8);for(let j=0;j<PER;j++){B.add('rubber',new T.CylinderGeometry(.135,.12,.03,16),'#12150f',at(s*x,y+.226,(j-2)*S/PER));B.add('pvc',new T.TorusGeometry(.137,.012,6,18).rotateX(Math.PI/2),'#eef0ea',at(s*x,y+.226,(j-2)*S/PER))}
        B.add('rubber',pipeZ(.011,S,6),'#1b1d1c',at(s*(x+.17),y+.232,0))}
      B.box('steel',.012,.055,.20,s*3.300,y+.03,-1.2,'#f7d21c',.5)}
    for(const y of[1.99,3.69])for(const x of rows){B.box('duct',.085,.045,S*.955,s*x,y+.035,0,'#fff',.6);B.box('led',.05,.010,S*.94,s*x,y+.008,0,'#fff');for(const z of[-1.9,1.9])B.box('steel',.02,.07,.03,s*x,y+.075,z,'#ccc',.5)}
    for(const x of[3.33,4.79])B.box('steel',.045,.07,S,s*x,3.79,0,'#fff',.5);B.box('steel',1.46,.045,.05,s*4.06,3.79,Hh,'#fff',.5);
    // water supply, drain and their fittings
    B.add('paint',pipeZ(.052,S,16),'#1d5fae',at(s*3.13,.20,0));B.add('paint',pipeZ(.040,S,14),'#d9dcd8',at(s*3.13,.075,0));for(const z of[-1.9,1.1]){B.add('paint',pipeZ(.066,.13,16),'#174b8a',at(s*3.13,.20,z));B.box('steel',.03,.27,.05,s*3.19,.135,z+.3,'#ddd',.5)}
    B.add('paint',new T.CylinderGeometry(.022,.022,.36,10),'#1d5fae',at(s*3.2,.38,-1.9,0,0,-s*.32));B.add('paint',new T.TorusGeometry(.045,.012,8,16),'#c22a1e',at(s*3.155,.30,-1.9,Math.PI/2));
    // ceiling fittings, cable tray, air duct
    B.box('duct',.20,.055,S*.88,s*1.4,5.32,0,'#f6f8fa',.8);B.box('lamp',.155,.012,S*.86,s*1.4,5.288,0,'#fff');for(const z of[-1.9,1.9])B.box('steel',.012,.55,.012,s*1.4,5.62,z,'#99a',.5);
    B.box('steel',.36,.02,S,s*2.55,4.95,0,'#cfd4d7',.4);for(const x of[2.37,2.73])B.box('steel',.012,.09,S,s*x,4.99,0,'#e0e4e7',.4);for(const[x,c]of[[2.45,'#161719'],[2.51,'#b0531c'],[2.58,'#1b1c1f'],[2.64,'#2a4e8a']])B.add('rubber',pipeZ(.022,S,7),c,at(s*x,4.985,0));B.box('steel',.02,.85,.02,s*2.37,5.35,Hh,'#aab',.5);
    B.add('duct',pipeZ(.34,S,24),'#f2f5f7',at(s*5.15,5.05,0),1,{x:3,y:3});for(const z of[-2.7,-.9,.9])B.add('duct',new T.TorusGeometry(.345,.016,6,28),'#dfe4e8',at(s*5.15,5.05,z));
    B.add('panel',new T.PlaneGeometry(S,6.6),'#f4f6f4',at(s*6.2,3.3,0,0,-s*Math.PI/2),1,{x:2,y:1});B.add('panel',new T.PlaneGeometry(4.9,S).rotateX(Math.PI/2),'#9aa19f',at(s*3.75,6.62,0),1,{x:2,y:1});
    B.add('hdpe',new T.PlaneGeometry(.08,S,1,12).rotateX(-Math.PI/2),'#e3b21a',at(s*2.80,.012,0),.7);
  }
  B.add('day',new T.PlaneGeometry(2.6,S*.93).rotateX(Math.PI/2),'#fff',at(0,6.68,0));for(const x of[-1.3,-.43,.43,1.3])B.box('paint',.05,.08,S,x,6.64,0,'#dfe3e2');B.box('paint',2.6,.09,.07,0,6.63,Hh,'#dfe3e2');
  for(const y of[5.78,6.52])B.box('paint',12.3,.10,.10,0,y,Hh,'#d8dcdb');for(let i=0;i<14;i++)B.box('paint',.045,.98,.045,-5.6+i*.86,6.15,Hh,'#cfd4d3',1,i%2?.72:-.72);
  for(let i=0;i<3;i++)B.add('paint',new T.CylinderGeometry(.028,.028,S,10).rotateX(Math.PI/2),i?'#b9bdbc':'#b3261c',at(-.55+i*.55,5.66,0));
  M.led=bent(new T.MeshBasicMaterial({color:'#fff',fog:false,map:painted(16,256,(x,w,h)=>{x.fillStyle='#8a8a8a';x.fillRect(0,0,w,h);for(let i=0;i<8;i++){const g=x.createRadialGradient(8,i*32+16,0,8,i*32+16,13);g.addColorStop(0,'#fff');g.addColorStop(.45,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,i*32,16,32)}})}));M.led.map.wrapT=M.led.map.wrapS=T.RepeatWrapping;M.led.map.repeat.set(1,2);
  M.lamp=bent(new T.MeshBasicMaterial({color:'#fff',fog:false}));M.day=bent(new T.MeshBasicMaterial({color:'#fff'}));
  const m=new T.Matrix4,q=new T.Quaternion,e=new T.Euler,p=new T.Vector3,z=new T.Vector3,col=new T.Color;
  B.each((k,g)=>{const b=new T.InstancedMesh(g,M[k],N);b.frustumCulled=false;for(let i=0;i<N;i++)b.setMatrixAt(i,m.makeTranslation(0,0,8-i*S));b.receiveShadow=!(k==='led'||k==='lamp'||k==='day');b.castShadow=k==='steel'||k==='pvc';scroll.add(b)});
  // ---------- crops: fine leaves nearby, simpler ones further off
  const plantMat=(v,o={})=>{const u={uR:{value:SKIN[v].r},uC:{value:SKIN[v].coat}},M1=new T.MeshPhysicalMaterial({...tx.leaf,vertexColors:true,side:T.DoubleSide,roughness:1,clearcoat:1,clearcoatRoughness:.16,envMapIntensity:.8,normalScale:new T.Vector2(.9,.9),...o});M1.userData.u=u;
    return bent(M1,{key:'plant',thru:.8,patch(sh){Object.assign(sh.uniforms,u);sh.fragmentShader='uniform float uR,uC;\n'+sh.fragmentShader
      .replace('#include <roughnessmap_fragment>','float fruit=step(1.5,vMapUv.x);float roughnessFactor=mix(texture2D(roughnessMap,vRoughnessMapUv).g*.95,uR*.62,fruit);')
      .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat*=mix(.10,uC,fruit);material.clearcoatRoughness=mix(.35,.12,fruit);')
      .replace('#include <lights_fragment_end>',`#if NUM_DIR_LIGHTS>0
        {float bk=max(-dot(normal,directionalLights[0].direction),0.);reflectedLight.directDiffuse+=(1.-fruit)*diffuseColor.rgb*vec3(1.05,1.15,.45)*directionalLights[0].color*bk*.20;}
        #endif
        #include <lights_fragment_end>`)}})};
  const TIER=Q.low?[[1,3,2],[3,6,3],[6,N,3]]:[[1,4,1],[4,8,2],[8,N,3]];
  const plants=TIER.map(([a,b,l])=>{const im=new T.InstancedMesh(shelfGeo(0,l),plantMat(0),(b-a)*PER*8);im.userData={a,b,l};im.frustumCulled=false;im.castShadow=l<3;im.receiveShadow=true;scroll.add(im);return im});
  function setVeg(v){for(const im of plants){im.geometry=shelfGeo(v,im.userData.l);const u=im.material.userData.u;u.uR.value=SKIN[v].r;u.uC.value=SKIN[v].coat;
    for(let i=0;i<im.count;i++){const k=i+im.userData.a*40,red=v===0&&Math.sin(k*.37)>.93;im.setColorAt(i,red?col.setRGB(1.1,.62,.72):col.setRGB(.96+.12*Math.sin(k*7.7),.96+.10*Math.sin(k*3.1),.92+.14*Math.sin(k*5.3)))}im.instanceColor.needsUpdate=true}}
  setVeg(0);
  function grow(g,health){
    const s=.42+.50*Math.cbrt(Math.min(1.3,Math.max(1,g)/3000));
    for(const im of plants){const{a,b}=im.userData;let k=a*PER*8,n=0;
      for(let i=a;i<b;i++)for(let j=0;j<PER;j++)for(const sd of[-1,1])for(const y of[.735,2.265])for(const x of rows){
        const v=1+.16*Math.sin(k*12.9);p.set(sd*(x+.02*Math.sin(k*5)),y,8-i*S+(j-2)*S/PER+.03*Math.sin(k*9));e.set(.09*Math.sin(k*3.3),k*2.4,.09*Math.sin(k*4.7));q.setFromEuler(e);const u=s*v*.62;z.set(u,u*(.75+.25*health),u);
        im.setMatrixAt(n++,m.compose(p,q,z));k++}
      im.instanceMatrix.needsUpdate=true;im.material.color.set('#d9b23c').lerp(col.set('#ffffff'),health)}
  }
  grow(6,1);
  // ---------- things to grab
  const cap=lathe([[0,.155],[.145,.155],[.158,.14],[.158,.0],[.15,-.01]],32);
  const label=painted(1024,300,(x,w,h)=>{x.fillStyle='#f4f3ec';x.fillRect(0,0,w,h);for(const o of[0,512]){x.fillStyle='#1f6b35';x.fillRect(o,0,512,44);x.fillRect(o,h-34,512,34);x.save();x.translate(o+110,h/2+6);for(const a of[-.75,.75]){x.save();x.rotate(a);x.fillStyle=a<0?'#2c8a45':'#58ae3a';x.beginPath();x.moveTo(0,62);x.bezierCurveTo(-52,20,-34,-52,0,-82);x.bezierCurveTo(34,-52,52,20,0,62);x.fill();x.strokeStyle='#e9f4df';x.lineWidth=4;x.beginPath();x.moveTo(0,58);x.lineTo(0,-62);x.stroke();x.restore()}x.restore();
      x.fillStyle='#17402a';x.font='800 60px Nunito,sans-serif';x.fillText('PLANT',o+205,128);x.fillText('FOOD',o+205,188);x.font='700 27px Nunito,sans-serif';x.fillStyle='#4b5a50';x.fillText('N 5   P 2   K 6',o+207,232)}});
  const dropM=phys({color:'#ffffff',roughness:.02,transparent:true,opacity:.9,clearcoat:1,clearcoatRoughness:.0,envMapIntensity:1.6,vertexColors:false},{key:'drop',patch(sh){sh.fragmentShader=sh.fragmentShader
    .replace('#include <color_fragment>','float nvD=abs(dot(normalize(vNormal),normalize(vViewPosition)));diffuseColor.rgb=mix(vec3(.10,.46,.80),vec3(.012,.14,.42),pow(nvD,1.6));diffuseColor.a=mix(.96,.66,pow(nvD,2.5));')
    .replace('#include <emissivemap_fragment>','vec3 wd=inverseTransformDirection(normalize(vNormal),viewMatrix);totalEmissiveRadiance+=vec3(.16,.62,1.)*(pow(max(-wd.y*.75+wd.x*-.35,0.),3.)*.95+pow(1.-nvD,3.)*.35);')}});
  const dropG=lathe(new T.SplineCurve([[0,-.43],[.16,-.41],[.31,-.31],[.385,-.13],[.355,.06],[.25,.25],[.135,.43],[.05,.60],[0,.72]].map(q=>new T.Vector2(...q))).getPoints(48).map(q=>[Math.max(0,q.x),q.y]),48);
  const bodyG=lathe([[0,-.45],[.29,-.45],[.335,-.43],[.35,-.39],[.35,.22],[.342,.27],[.30,.33],[.20,.385],[.155,.405],[.15,.44]],48);
  const plast=phys({color:'#2f9a48',roughness:.34,clearcoat:.6,clearcoatRoughness:.2,vertexColors:false}),capM=phys({color:'#0d3d28',roughness:.45,vertexColors:false}),labelM=phys({map:label,roughness:.5,clearcoat:.5,clearcoatRoughness:.25,vertexColors:false});
  const time={value:0},sunM=bent(new T.MeshBasicMaterial({color:'#ffffff',fog:false}),{key:'sun',patch(sh){sh.uniforms.uT=time;sh.vertexShader=sh.vertexShader.replace('varying vec3 vW;','varying vec3 vW,vO,vNn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;vNn=normalMatrix*normal;');
    sh.fragmentShader=sh.fragmentShader.replace('varying vec3 vW;',`varying vec3 vW,vO,vNn;uniform float uT;float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <color_fragment>','float a=n3(vO*9.+uT*.5)*.55+n3(vO*21.-uT*.8)*.3+n3(vO*46.)*.15;float lm=max(normalize(vNn).z,0.);diffuseColor.rgb=mix(vec3(1.9,.38,.02),vec3(4.6,2.5,.62),smoothstep(.25,.75,a))*(.45+.75*lm);')}});
  const rayTex=painted(256,256,(x)=>{x.translate(128,128);const g=x.createRadialGradient(0,0,30,0,0,126);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.28,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();for(let i=0;i<48;i++){const a=i/48*6.283,r=i%2?52:i%4?92:126;x[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}x.fill()});
  const rayM=glow('#ff9a2a',.9);rayM.map=rayTex;
  const orbP=new T.PlaneGeometry(1,1),itemGl=[glow('#2f9dff',.30),glow('#54e07a',.26),glow('#ffb040',.95)],starGl=glow('#ff7ab0',.55);
  const face=(o,mat,sz)=>{const h=new T.Mesh(orbP,mat);h.scale.setScalar(sz);h.onBeforeRender=function(r,s,c){this.quaternion.copy(o.getWorldQuaternion(q)).invert().multiply(c.quaternion);this.updateMatrixWorld()};o.add(h);return h};
  const shadeA=painted(128,128,x=>{x.fillStyle='#000';x.fillRect(0,0,128,128);const g=x.createRadialGradient(64,64,0,64,64,63);for(let i=0;i<=10;i++){const t=i/10,k=Math.round(255*Math.pow(1-t,1.7));g.addColorStop(t,`rgb(${k},${k},${k})`)}x.fillStyle=g;x.fillRect(0,0,128,128)});shadeA.colorSpace=T.NoColorSpace;
  const mkShade=()=>bent(new T.MeshBasicMaterial({alphaMap:shadeA,color:'#000000',transparent:true,opacity:.62,depthWrite:false,fog:false})),shadeM=mkShade(),shadeG=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
  const shade=(w,d,x=0,zz=0,own)=>{const o=new T.Mesh(shadeG,own?mkShade():shadeM);o.scale.set(w,1,d);o.position.set(x,.014,zz);o.renderOrder=-1;return o};
  const mesh=(g,mt,y=0)=>{const o=new T.Mesh(g,mt);o.position.y=y;o.castShadow=true;return o};
  const ITEM=[()=>{const g=new T.Group;g.add(mesh(dropG,dropM));return g},
    ()=>{const g=new T.Group;g.add(mesh(bodyG,plast),mesh(new T.CylinderGeometry(.353,.353,.40,48,1,true),labelM,-.08),mesh(cap,capM,.42));return g},
    ()=>{const g=new T.Group;const s=mesh(new T.SphereGeometry(.33,32,24),sunM);s.castShadow=false;g.add(s);return g}];
  const starS=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,k=i%2?.22:.48;starS[i?'lineTo':'moveTo'](Math.cos(a)*k,Math.sin(a)*k)}
  const starG=new T.ExtrudeGeometry(starS,{depth:.10,bevelSize:.06,bevelThickness:.07,bevelSegments:5}).translate(0,0,-.05),starM=phys({color:'#e01f62',emissive:'#ff1a66',emissiveIntensity:.35,roughness:.16,clearcoat:1,clearcoatRoughness:.03,metalness:.35,vertexColors:false});
  const beamM=glow('#ffffff',.34);beamM.side=T.DoubleSide;const beamG=new T.PlaneGeometry(1.7,5).translate(0,2,0);
  const orbG=new T.SphereGeometry(.135,20,14),orbM=phys({color:'#ffb21e',metalness:1,roughness:.18,emissive:'#ff9a00',emissiveIntensity:.35,clearcoat:1,vertexColors:false}),orbGl=glow('#ffb12a',.34);
  // ---------- things to avoid
  const proto=(P,extra)=>{const g=new T.Group;P.each((k,x)=>{const o=new T.Mesh(x,M[k]);o.castShadow=o.receiveShadow=true;g.add(o)});extra?.(g);return g};
  const cr=new Parts,r0=rng(17);for(const sz of[-1,1])for(let i=0;i<3;i++){const t=.78+.25*r0();cr.box('wood',1.36,.135,.022,0,.09+i*.165,sz*.30,new T.Color(t,t*.97,t*.92),1.1,.004*(i-1))}for(const sx of[-1,1])for(let i=0;i<3;i++){const t=.8+.2*r0();cr.box('wood',.022,.135,.58,sx*.67,.09+i*.165,0,new T.Color(t,t*.97,t*.92),1.1)}
  for(const sx of[-1,1])for(const sz of[-1,1])cr.box('wood',.055,.53,.055,sx*.635,.265,sz*.262,'#c9b79c',.8);for(let i=0;i<5;i++)cr.box('wood',1.3,.018,.10,0,.03,-.24+i*.12,'#b5a488',1);for(const sx of[-.45,.45])for(const y of[.09,.255,.42])cr.add('steel',new T.SphereGeometry(.008,6,5),'#888',at(sx,y,.313));
  const inMat=plantMat(0),crate=proto(cr,g=>{for(const[x,zz,k]of[[-.42,0,.40],[0,.02,.43],[.42,-.01,.40]]){const o=new T.Mesh(vegGeo(0,Q.low?2:1),inMat);o.position.set(x,.26,zz);o.rotation.y=x*9;o.scale.setScalar(k);o.castShadow=o.receiveShadow=true;g.add(o)}});
  const dr=new Parts;for(const x of[-.6,0,.6])dr.box('wood',.10,.09,1.3,x,.045,0,'#a8957a',1);for(let i=0;i<7;i++)dr.box('wood',1.42,.022,.13,0,.10,-.57+i*.19,new T.Color(.72+.2*r0(),.70+.16*r0(),.62+.1*r0()),1);
  const drum=[[0,0],[.55,0],[.585,.02],[.60,.06],[.59,.10],[.575,.13],[.585,.34],[.61,.37],[.61,.41],[.585,.44],[.585,.68],[.61,.71],[.61,.75],[.585,.78],[.575,1.02],[.60,1.05],[.60,1.10],[.57,1.125],[.54,1.10],[0,1.09]];
  for(const[y,c]of[[.115,'#1b57a6'],[1.245,'#a8202e']]){dr.add('hdpe',lathe(drum,Q.low?28:48),c,at(0,y,0),1,{x:3,y:1.5});for(const[x,zz]of[[.32,.1],[-.33,-.06]])dr.add('rubber',new T.CylinderGeometry(.065,.07,.05,16),'#1a1b1d',at(x,y+1.115,zz));dr.box('pvc',.34,.24,.006,0,y+.56,.590,'#fff',.8)}
  const haz=painted(256,180,(x,w,h)=>{x.fillStyle='#f6f5ef';x.fillRect(0,0,w,h);x.save();x.translate(62,92);x.rotate(.785);x.strokeStyle='#c9201b';x.lineWidth=9;x.strokeRect(-36,-36,72,72);x.restore();x.fillStyle='#111';x.font='900 56px Nunito,sans-serif';x.fillText('!',52,112);x.font='800 24px Nunito,sans-serif';x.fillText('NUTRIENT',112,58);x.font='700 19px Nunito,sans-serif';x.fillStyle='#444';x.fillText('Tank B  200 L',112,92);for(let i=0;i<3;i++)x.fillRect(112,112+i*15,120-i*22,5)}),hazM=std({map:haz,roughness:.6,vertexColors:false});
  const tall=proto(dr,g=>{for(const y of[.675,1.805]){const o=new T.Mesh(new T.CylinderGeometry(.592,.592,.26,16,1,true,-.33,.66),hazM);o.position.y=y;g.add(o)}});
  // ---------- particles: splashes, dust, sparkles and confetti
  const PN=220,pm=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),bent(new T.MeshStandardMaterial({color:'#fff',roughness:.25,emissive:'#ffffff',emissiveIntensity:.0})),PN),pt=Array.from({length:PN},()=>({l:0}));let pi=0;pm.frustumCulled=false;scene.add(pm);
  for(let i=0;i<PN;i++){pm.setColorAt(i,col.set('#fff'));pm.setMatrixAt(i,m.makeScale(0,0,0))}
  function burst(c,n,x,y,z0,o={}){const cs=[].concat(c);for(let k=0;k<n;k++){const i=pi++%PN,a=Math.random()*6.28,v=(o.v??3.4)*(.4+Math.random()*.6);
    pt[i]={x:x+(Math.random()-.5)*(o.w??.3),y,z:z0,a:Math.cos(a)*v,b:(o.up??3.4)*(.5+Math.random()),c:Math.sin(a)*v+(o.back??0),l:o.life??.75,m:o.life??.75,s:(o.size??.09)*(.45+Math.random()*.6),g:o.g??11};pm.setColorAt(i,col.set(cs[k%cs.length]))}pm.instanceColor.needsUpdate=true}
  function parts(dt){time.value+=dt;for(let i=0;i<PN;i++){const o=pt[i];if(o.l<=0&&!o.on)continue;o.l-=dt;o.on=o.l>0;o.x+=o.a*dt;o.y+=o.b*dt;o.z+=o.c*dt;o.b-=o.g*dt;if(o.y<.03){o.y=.03;o.b*=-.35}
    const k=Math.max(0,o.l/o.m)*o.s;e.set(o.l*9,o.l*7,0);pm.setMatrixAt(i,m.compose(p.set(o.x,o.y,o.z),q.setFromEuler(e),z.set(k,k,k)))}pm.instanceMatrix.needsUpdate=true}
  // fine mist hanging in the light
  const MN=Q.low?70:160,mist=new T.InstancedMesh(new T.PlaneGeometry(1,1),glow('#ffffff',.5),MN),mv=Array.from({length:MN},(_,i)=>[(i*1.618%1-.5)*7,.3+(i*.754%1)*4.2,-(i*2.317%1)*34+4,.012+.016*(i*.37%1),i]);mist.frustumCulled=false;scene.add(mist);
  // speed streaks for long streaks
  const SN=36,smm=new T.InstancedMesh(new T.BoxGeometry(.012,.012,3.4),bent(new T.MeshBasicMaterial({color:'#fff3b0',transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false})),SN);smm.frustumCulled=false;scene.add(smm);
  const sv=Array.from({length:SN},(_,i)=>{const a=i*2.4;return[Math.cos(a)*(2.7+i%3*.5),1.9+Math.sin(a)*2,-(i*7.3%46)]});
  let heat=0;
  function fever(on,dt,t){heat+=((on?1:0)-heat)*Math.min(1,dt*3);smm.visible=heat>.02;smm.material.opacity=heat*.55;if(smm.visible){sv.forEach((v,i)=>smm.setMatrixAt(i,m.makeTranslation(v[0],Math.max(.3,v[1]),(v[2]+t*34)%46-40)));smm.instanceMatrix.needsUpdate=true}}
  // ---------- moods, each with reflections captured from this very hall
  let envs=null,envAt=-1;
  function moodK(k){const i=Math.min(1,Math.floor(k)),f=k-i,a=MOOD[i],b=MOOD[i+1],mix=(o,n)=>o.copy(a[n]).lerp(b[n],f),num=n=>a[n]+(b[n]-a[n])*f;
    mix(sky,'sky');scene.fog.color.copy(sky);mix(hemi.color,'amb');mix(hemi.groundColor,'gnd');mix(sun.color,'sun');hemi.intensity=num('a');sun.intensity=num('s');
    mix(light.led.value,'led').multiplyScalar(num('l'));mix(light.lamp.value,'lamp').multiplyScalar(num('c'));mix(M.led.color,'led').multiplyScalar(5.5);mix(M.lamp.color,'lamp').multiplyScalar(2.2+num('c')*.35);mix(M.day.color,'day').multiplyScalar(num('d'));
    if(envs){const n=Math.round(k);if(n!==envAt)scene.environment=envs[envAt=n]}}
  const mood=d=>moodK(d<12?0:d<15?(d-12)/3:d<26?1:d<29?1+(d-26)/3:2);
  {const g=new T.PMREMGenerator(R),by=bend.y,bx=bend.x;bend.set(0,0);scene.position.y=-1.3;light.up.value=1.3;const got=[0,1,2].map(k=>{moodK(k);scene.environment=null;scene.updateMatrixWorld();return g.fromScene(scene,.02,.1,90).texture});g.dispose();scene.position.y=0;light.up.value=0;bend.set(bx,by);envs=got}
  mood(0);
  const track=new T.Group();scene.add(track);let rowsT=[];
  function build(days){
    track.clear();rowsT=days.map((d,i)=>{
      const g=new T.Group();g.position.z=-(i*DL+DL);
      const items=d.row.map((k,l)=>{const o=ITEM[k]();if(k===2)face(o,rayM,1.75);face(o,itemGl[k],k===2?2.6:1.9);o.position.set((l-1)*LANE,1.0,0);o.scale.setScalar(1.18);
        if((d.hint??i<4)&&k===d.want){const b=new T.Mesh(beamG,beamM);b.position.y=-.9;o.add(b)}          // point out the right one at first
        g.add(o,shade(1.15,1.15,(l-1)*LANE,0));return o});
      const walls=[[d.ob,.5],[d.ob2,.26]].filter(q=>q[0]).map(([ob,f])=>{const w=ob.map((k,l)=>{if(!k)return null;const o=(k==1?crate:tall).clone();o.rotation.y=k==1?.10*Math.sin(i*7+l):i*1.7*0+.25*Math.sin(i*5+l);o.position.set((l-1)*LANE,0,DL*f);g.add(o,shade(k==1?2.0:2.3,k==1?1.35:2.3,(l-1)*LANE,DL*f));return o});return{ob,at:DL*f,w}});
      const orbs=[0,1,2,3].map(k=>{const st=d.star&&k===1,o=st?mesh(starG,starM):mesh(orbG,orbM);face(o,st?starGl:orbGl,st?1.9:.62);
        o.userData.star=st;const z0=DL*.5+2.4-k*1.9,hop=d.ob[d.trail]===1?Math.max(0,1.5-Math.abs(z0-DL*.5)*.55):0;o.position.set((d.trail-1)*LANE,.85+hop,z0);g.add(o);return o});
      track.add(g);return{g,items,orbs,walls};
    });
  }
  // the hall upside down, seen by the same camera: exactly what a polished floor shows
  const FLIP=new T.Matrix4().makeScale(1,-1,1),keep=new T.Matrix4;
  const W={shade,tex:tx,grow,setVeg,build,track,burst,parts,fever,mood,sun,sky,rows:()=>rowsT,clear(){track.clear();rowsT=[]},mirrorOn:Q.mirror,
    size(w,h){const k=Q.low?.34:.5;mrt.setSize(Math.max(8,w*k|0),Math.max(8,h*k|0));mir.uRes.value.set(w,h)},
    mirror(){mir.uOn.value=W.mirrorOn?1:0;floorM.envMapIntensity=W.mirrorOn?.12:1;if(!W.mirrorOn)return;
      const au=R.shadowMap.autoUpdate,mt=sun.shadow.matrix;keep.copy(mt);mt.multiply(FLIP);R.shadowMap.autoUpdate=false;floor.visible=mist.visible=false;if(Q.low)for(const o of plants)o.visible=false;scene.scale.y=-1;light.flip.value=-1;
      R.setRenderTarget(mrt);R.clear();R.render(scene,cam);scene.scale.y=1;light.flip.value=1;floor.visible=mist.visible=true;if(Q.low)for(const o of plants)o.visible=true;R.shadowMap.autoUpdate=au;mt.copy(keep)},
    prize(){const o=new T.Mesh(vegGeo(0,0),plantMat(0));o.receiveShadow=true;return o},
    dress(o,v){o.geometry=vegGeo(v,0);const u=o.material.userData.u;u.uR.value=SKIN[v].r;u.uC.value=SKIN[v].coat},
    move(dist,t){
      scroll.position.z=((dist%S)+S)%S;for(const x of FT)x.offset.y=dist/5.25;track.position.z=dist;
      mv.forEach((v,i)=>{const zz=((v[2]+dist*1)%38+38)%38-33,s=v[3]*(.6+.4*Math.sin(t*1.3+v[4]));mist.setMatrixAt(i,m.compose(p.set(v[0]+.2*Math.sin(t*.3+v[4]),v[1]+.15*Math.sin(t*.4+v[4]*2),zz),cam.quaternion,z.set(s,s,s)))});mist.instanceMatrix.needsUpdate=true;
      for(const r of rowsT){const w=r.g.position.z+dist;r.g.visible=w>-60&&w<6;if(!r.g.visible)continue;
        r.items.forEach((o,l)=>{if(o.userData.got){const u=o.userData.got+=.07;o.position.y+=.07;o.rotation.y+=.4;o.scale.setScalar(Math.max(.001,1.3*(1-u)));if(u>1)o.visible=false}
          else{o.rotation.y=Math.sin(t*2.2+l)*.5;o.position.y=1+.08*Math.sin(t*3.5+l*1.7);if(w>.7)o.visible=false}});
        for(const o of r.orbs)o.rotation.y=t*3;
        for(const q of r.walls)for(const o of q.w)if(o){if(o.userData.hit){const v=o.userData.hit;o.position.x+=v[0]*.02;o.position.y+=v[1]*.02;v[1]-=.4;o.rotation.z+=v[0]*.02;o.rotation.x-=.12}if(w+q.at>1.6)o.visible=false}
      }
    }};
  return W;
}
