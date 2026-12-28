// Everybody else: your human, people out walking, cyclists, other cats, mice, birds and boats.
import * as T from 'three';
import {scene,WATER,env,Q} from './engine.js?v=13';
import {ell,cap,dist,field,nets,skin,geometry,bones,axis,Rig} from './sculpt.js?v=13';
import {Batch,M,mtx,rbox,lathe,solid,rng} from './kit.js?v=13';
import {bikeGeo} from './city.js?v=13';
import {Cat} from './cat.js?v=13';
const R=rng(99),rr=(a,b)=>a+(b-a)*R(),pick=a=>a[R()*a.length|0];
const J={root:[0,0,0],hips:[0,.95,0,'root'],spine:[0,1.12,0,'hips'],chest:[0,1.30,0,'spine'],neck:[0,1.49,0,'chest'],head:[0,1.57,.01,'neck']};
for(const[s,x]of[['L',1],['R',-1]])Object.assign(J,{['arm'+s]:[.185*x,1.42,0,'chest'],['fore'+s]:[.235*x,1.15,0,'arm'+s],['hand'+s]:[.275*x,.91,.02,'fore'+s],['thigh'+s]:[.088*x,.92,0,'hips'],['shin'+s]:[.095*x,.50,.012,'thigh'+s],['foot'+s]:[.095*x,.085,0,'shin'+s]});
const geos=new Map,PART={skin:1,hair:2,top:3,leg:4,shoe:5,scarf:6,hat:7};
function person(o){const key=JSON.stringify(o);if(geos.has(key))return geos.get(key);const f=o.f,P=[ell([0,.98,0],[.158,.13,.112],{bone:'spine',k:.05,part:o.coat?'top':'leg'}),ell([0,1.13,0],[f?.125:.142,.15,.102],{bone:'spine',k:.06,part:'top'}),ell([0,1.31,.004],[f?.15:.172,.165,.112],{bone:'spine',k:.05,part:'top'}),cap([-.145,1.425,0],[.145,1.425,0],.058,.058,{bone:'chest',k:.05,part:'top'}),
    cap([0,1.45,0],[0,1.57,.012],.05,.048,{bone:'neck',k:.02,part:'skin'}),ell([0,1.665,.012],[.074,.102,.09],{bone:'head',k:.015,part:'skin'}),ell([0,1.60,.03],[.053,.05,.058],{bone:'head',k:.03,part:'skin'}),ell([0,1.640,.106],[.0098,.0165,.0145],{bone:'head',k:.020,part:'skin'}),ell([0,1.578,.066],[.022,.018,.022],{bone:'head',k:.02,part:'skin'}),ell([0,1.603,.090],[.021,.0085,.012],{bone:'head',k:.010,part:'skin'}),
    ell([0,1.702,-.012],[.083,.088,.095],{bone:'head',k:.008,part:'hair'}),ell([0,1.66,-.032],[.082,.09,.078],{bone:'head',k:.02,part:'hair'})];
  for(const s of[1,-1])P.push(ell([.076*s,1.648,.0],[.012,.028,.018],{bone:'head',k:.006,part:'skin'}));
  if(f)P.push(cap([0,1.66,-.07],[0,1.45,-.10],.065,.04,{bone:'neck',k:.03,part:'hair'}));if(o.coat)P.push(cap([0,.95,0],[0,.72,0],.15,.175,{bone:'hips',k:.05,part:'top'}));if(o.scarf)P.push(ell([0,1.49,.005],[.088,.045,.085],{bone:'neck',k:.01,part:'scarf'}));if(o.hat)P.push(ell([0,1.745,-.005],[.09,.062,.1],{bone:'head',k:.008,part:'hat'}));
  for(const[s,x]of[['L',1],['R',-1]])P.push(cap([.175*x,1.41,0],[.235*x,1.15,0],.054,.045,{bone:'arm'+s,k:.03,part:'top'}),cap([.235*x,1.15,0],[.272*x,.94,.016],.043,.036,{bone:'fore'+s,k:.02,part:'top'}),ell([.279*x,.875,.028],[.02,.05,.034],{bone:'hand'+s,k:.012,part:'skin'}),
    cap([.085*x,.93,0],[.095*x,.50,.012],.082,.058,{bone:'thigh'+s,k:.03,part:'leg'}),cap([.095*x,.50,.012],[.095*x,.11,0],.055,.045,{bone:'shin'+s,k:.02,part:'leg'}),ell([.097*x,.048,.048],[.044,.05,.125],{bone:'foot'+s,k:.012,part:'shoe'}));
  const col={skin:o.skin||'#e2ab87',hair:o.hair||'#4a3020',top:o.top||'#35506b',leg:o.leg||'#2b3242',shoe:o.shoe||'#2a201b',scarf:o.scarf||'#b5402f',hat:o.hat||'#333'};
  const d=skin(P,J,axis(-.37,.02,-.10,.010,.10,.02,.37),axis(-.02,.018,.14,.026,.87,.0068,1.03,.026,1.43,.0075,1.54,.0095,1.76,.015,1.83),axis(-.16,.018,-.02,.013,.05,.0095,.13,.018,.20),(c,p,q)=>{c.set(col[q.part]);return PART[q.part]},{spine:['hips','spine','chest'],axis:1,fall:.02});const g=geometry(d);geos.set(key,g);return g}
const hm=new T.MeshStandardMaterial({vertexColors:true,roughness:.85});
// cloth, hair and faces are painted in the shader, so they stay sharp up close
hm.onBeforeCompile=s=>{s.vertexShader='attribute float fur;varying float vPt;varying vec3 vB;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPt=fur;vB=position;');
  s.fragmentShader=`varying float vPt;varying vec3 vB;float hh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float hn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float sp(float a,float b,float x){return smoothstep(a,b,x);}
`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    int pt=int(floor(vPt+.5));float hgt=0.,ax=abs(vB.x);
    if(pt==1){float n=hn(vB*60.);diffuseColor.rgb*=.93+.14*n;hgt=n*.0006;
      if(vB.y>1.55){float fr=sp(.045,.075,vB.z);vec2 ck=vec2(ax-.040,vB.y-1.632);diffuseColor.rgb*=mix(vec3(1.),vec3(1.10,.80,.74),fr*exp(-dot(ck,ck)*2600.));
        vec2 e=vec2(ax-.029,(vB.y-1.667)*1.75);float el=length(e);diffuseColor.rgb*=1.-.38*fr*sp(.024,.012,el);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.78,.75),fr*sp(.0122,.0108,el));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.13,.12),fr*sp(.0068,.0058,length(vec2(ax-.029,vB.y-1.667))));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.06,.035,.025),fr*.85*sp(.0036,.0020,abs(vB.y-1.6765+pow((ax-.029)*9.,2.)*.12))*sp(.0145,.012,abs(ax-.029)));
        float br=sp(.0046,.0026,abs(vB.y-1.690+(ax-.028)*(ax-.028)*5.))*sp(.020,.014,abs(ax-.029));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.085,.055),fr*br*.8);
        float ly=vB.y-1.603-ax*ax*2.;float lp=sp(.0085,.0055,abs(ly))*sp(.026,.019,ax);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.86,.50,.48),fr*lp);diffuseColor.rgb*=1.-.55*fr*sp(.0018,.0006,abs(ly))*sp(.027,.022,ax);
        diffuseColor.rgb*=1.-.35*fr*sp(.006,.002,length(vec2(ax-.0075,vB.y-1.6245)));}}
    else if(pt==2){float a=hn(vec3(vB.x*260.,vB.y*9.,vB.z*260.)),b=hn(vec3(vB.x*70.,vB.y*5.,vB.z*70.));diffuseColor.rgb*=.45+.75*a*.6+.65*b;hgt=a*.0022+b*.004;}
    else if(pt==3||pt==6||pt==7){float f=hn(vB*vec3(11.,17.,11.))*.6+hn(vB*vec3(24.,34.,24.)+4.)*.4;float kn=abs(sin(vB.y*620.))*abs(sin((atan(vB.x,vB.z+.0001)*.16+vB.x*.5)*620.));diffuseColor.rgb*=(.80+.34*f)*(.88+.16*kn);hgt=f*.016+kn*.0007;
      if(pt==3){diffuseColor.rgb*=1.-.35*sp(.004,.001,abs(vB.y-1.005));}}
    else if(pt==4){float f=hn(vB*vec3(15.,10.,15.))*.6+hn(vB*vec3(36.,24.,36.))*.4;float tw=.5+.5*sin((vB.x+vB.y+vB.z)*1500.);float w=hn(vB*vec3(9.,5.,9.)+2.);diffuseColor.rgb*=(.72+.36*f)*(.93+.10*tw)*(.86+.42*w*sp(.2,.6,vB.y)*sp(.95,.6,vB.y));hgt=f*.017;
      diffuseColor.rgb*=1.-.4*sp(.0035,.001,abs(ax-.150+vB.y*.045));}
    else if(pt==5){float so=sp(.030,.024,vB.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.60,.56),so*.8);hgt=-sp(.034,.028,vB.y)*.003;for(int i=0;i<4;i++)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.7),.7*sp(.003,.0015,abs(vB.z-.055-float(i)*.016))*sp(.016,.012,abs(ax-.097))*sp(.06,.066,vB.y));}
    `).replace('#include <roughnessmap_fragment>','float roughnessFactor=pt==1?.55:pt==2?.48:pt==5?.5:.92;')
    .replace('#include <normal_fragment_maps>',`{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1)*faceDirection;vec3 gr=sign(dt)*(dFdx(hgt)*r1+dFdy(hgt)*r2);normal=normalize(abs(dt)*normal-gr);}`)
    .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
      #if NUM_DIR_LIGHTS>0
      if(pt==1){float w=dot(normal,directionalLights[0].direction);reflectedLight.directDiffuse+=directionalLights[0].color*diffuseColor.rgb*vec3(.9,.30,.18)*smoothstep(-.35,.05,w)*smoothstep(.35,.05,w)*.035;}
      #endif`)};hm.customProgramCacheKey=()=>'human';const E=new T.Euler,q=new T.Quaternion,t3=new T.Vector3,po=new T.Vector3;
export class Human{
  constructor(o={}){this.group=new T.Group;this.B=bones(J);this.group.add(this.B.root);this.rig=new Rig(J,this.B);this.group.updateMatrixWorld(true);const sk=new T.Skeleton(Object.keys(J).map(k=>this.B[k]));const m=new T.SkinnedMesh(person(o),hm);m.bind(sk,new T.Matrix4);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;this.group.add(m);this.t=R()*9;this.phase=R();this.mode='stand';this.k={hy:.95,hz:0,lean:0,nod:0};
    scene.add(this.group);this.feet=[[.1,0,0,0],[-.1,0,0,0]];this.h=[[.29,.88,.05],[-.29,.88,.05]]}
  update(dt,v=0){this.t+=dt;const g=this.rig,m=this.mode,t=this.t;let hy=.945,hz=0,lean=.02,nod=.05;const F=[[.095,.085,0,0],[-.095,.085,0,0]],H=[[.30,.90,.04],[-.30,.90,.04]];
    if(m==='walk'){this.phase+=dt*v/1.42;const a=this.phase;hy=.93+.018*Math.cos(a*12.566);lean=.05;for(const i of[0,1]){const u=((a+i*.5)%1+1)%1,S=.72;if(u<.6)F[i][2]=S*(.5-u/.6);else{const w=(u-.6)/.4;F[i][2]=S*(-.5+w*w*(3-2*w));F[i][1]+=.10*Math.sin(w*Math.PI);F[i][3]=.7*Math.sin(Math.PI*Math.min(1,w*1.3))}F[i][3]+=u>.45&&u<.6?(u-.45)*2.6:0;H[i][2]=.03-.30*Math.sin((a+i*.5)*6.283+1.4);H[i][1]+=Math.abs(H[i][2])*.12}}
    else if(m==='sit'){hy=.565;hz=-.12;lean=-.12;nod=.28;F[0]=[.12,.085,.42,0];F[1]=[-.12,.085,.36,0];H[0]=[.10,.80,.24];H[1]=[-.10,.80,.24]}
    else if(m==='cycle'){this.phase+=dt*v*.32;const a=this.phase*6.283;hy=1.06;hz=-.24;lean=.12;for(const i of[0,1]){const b=a+i*Math.PI;F[i]=[(i?-1:1)*.10,.385+Math.sin(b)*.155,-.10+Math.cos(b)*.155,.25+.2*Math.sin(b)];H[i]=[(i?-1:1)*.245,1.12,.05]}}
    else if(m==='pet'){hy=.42;hz=-.1;lean=.55;nod=.15;F[0]=[.13,.085,.16,0];F[1]=[-.12,.11,-.32,.9];H[0]=[.12,.36+.02*Math.sin(t*5),.62+.09*Math.sin(t*2.5)];H[1]=[-.18,.42,.18]}
    else if(m==='steer'){H[0]=[.24,1.05,-.28]}
    else{hy+=.003*Math.sin(t*1.6)}
    const s=1-Math.exp(-dt*(m==='walk'||m==='cycle'?20:5)),K=this.k;K.hy+=(hy-K.hy)*s;K.hz+=(hz-K.hz)*s;K.lean+=(lean-K.lean)*s;K.nod+=(nod-K.nod)*s;for(const i of[0,1]){for(let j=0;j<4;j++)this.feet[i][j]+=(F[i][j]-this.feet[i][j])*s;for(let j=0;j<3;j++)this.h[i][j]+=(H[i][j]-this.h[i][j])*s}
    g.p.root.set(0,0,0);g.q.root.identity();this.B.hips.position.set(0,K.hy,K.hz);g.p.hips.copy(this.B.hips.position);g.q.hips.setFromEuler(E.set(K.lean*.4,0,0));this.B.hips.quaternion.copy(g.q.hips);g.rel('spine',K.lean*.5,0,0);g.rel('chest',K.lean*.5,0,0);g.rel('neck',-K.lean*.4,0,0);g.abs('head',q.setFromEuler(E.set(K.nod+(this.look||0),this.turn||0,0,'YXZ')));
    for(const[i,d]of[[0,'L'],[1,'R']]){const f=this.feet[i];q.setFromEuler(E.set(f[3],0,0));g.limb('thigh'+d,'shin'+d,'foot'+d,t3.set(f[0],f[1],f[2]),q.clone(),po.set(i?-.12:.12,0,1));g.limb('arm'+d,'fore'+d,'hand'+d,t3.set(...this.h[i]),q.setFromEuler(E.set(-.5-(1.05-this.h[i][1]),0,0)).clone(),po.set(i?-.5:.5,-.3,-1))}}
}
// ---------- small animals, built from eggs
const egg=(r,c,x=0,y=0,z=0,seg=14)=>{const g=new T.SphereGeometry(1,seg,Math.ceil(seg*.7)).scale(...r).translate(x,y,z);return[g,c]};
function lump(list,rough=.8){const b=new Batch(1e6);for(const[g,c]of list)b.add('matte',g,c);const G=new T.Group;b.build(G);return G}
const mouse=()=>{const g=lump([egg([.022,.02,.036],'#8a7563',0,.022,0),egg([.014,.014,.02],'#927d6a',0,.026,.038),egg([.011,.011,.004],'#c79a8b',.011,.043,.03,10),egg([.011,.011,.004],'#c79a8b',-.011,.043,.03,10),egg([.003,.003,.003],'#c47a78',0,.024,.058,8),egg([.0028,.0028,.0028],'#080606',.009,.031,.047,8),egg([.0028,.0028,.0028],'#080606',-.009,.031,.047,8),[new T.TubeGeometry(new T.CatmullRomCurve3([[0,.018,-.03],[.012,.012,-.06],[-.006,.008,-.09],[.01,.006,-.12]].map(p=>new T.Vector3(...p))),12,.0022,5),'#b98d80']]);return g};
// birds: one sculpted body per kind, painted feather by feather; open wings only show in flight
const wingG=(l,w)=>{const s=new T.Shape;s.moveTo(0,w*.42);s.quadraticCurveTo(l*.45,w*.62,l*.75,w*.34);s.quadraticCurveTo(l*.95,w*.22,l,-w*.12);for(let i=0;i<5;i++){const x=l*(.93-i*.085),y=-w*(.30+i*.05);s.lineTo(x+l*.03,y);s.lineTo(x-l*.02,y+w*.13)}s.quadraticCurveTo(l*.3,-w*.66,0,-w*.55);return new T.ShapeGeometry(s,10).rotateX(-1.571)};
const fm=new T.MeshStandardMaterial({vertexColors:true,roughness:.72});
fm.onBeforeCompile=s=>{s.vertexShader='varying vec3 vB;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;');
  s.fragmentShader='varying vec3 vB;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    {vec2 u=vec2(vB.y*1.1+abs(vB.x)*.5,vB.z)*vec2(105.,62.);float r=floor(u.y);u.x+=.5*mod(r,2.);vec2 f=vec2(fract(u.x)-.5,fract(u.y));float e=length(vec2(f.x*1.1,f.y-.62));float bd=smoothstep(.075,.03,vB.z)*smoothstep(1.2,.4,fwidth(u.x)+fwidth(u.y));
     diffuseColor.rgb*=mix(1.,.80+.34*smoothstep(.62,.30,e)-.10*smoothstep(.03,.0,abs(f.x)),bd);}`)};fm.customProgramCacheKey=()=>'feather';
const BODY={};
function birdBody(duck){
  const k=duck?'d':'p';if(BODY[k])return BODY[k];const P=duck?[
    ell([0,.096,-.012],[.058,.048,.100],{k:.03,part:'body'}),ell([0,.104,.050],[.044,.046,.048],{k:.03,part:'breast'}),cap([0,.125,.068],[0,.168,.082],.023,.0175,{k:.022,part:'neck'}),ell([0,.184,.092],[.0195,.0205,.0265],{k:.012,part:'head'}),
    ell([0,.176,.126],[.0115,.0048,.021],{k:.006,part:'bill'}),ell([0,.112,-.118],[.026,.009,.040],{k:.025,part:'tail'})]:[
    ell([0,.104,-.004],[.047,.045,.082],{k:.03,part:'body'}),ell([0,.113,.044],[.040,.044,.044],{k:.03,part:'breast'}),cap([0,.130,.058],[0,.176,.078],.0255,.0165,{k:.022,part:'neck'}),ell([0,.190,.086],[.0165,.0178,.0215],{k:.011,part:'head'}),
    cap([0,.187,.104],[0,.181,.123],.0056,.0022,{k:.004,part:'bill'}),ell([0,.187,.1075],[.0055,.0042,.0050],{k:.003,part:'cere'}),ell([0,.094,-.122],[.024,.0075,.056],{k:.02,part:'tail'})];
  const wx=duck?.050:.041;for(const x of[1,-1])P.push(ell([wx*x,.116,-.010],[.013,.031,.074],{k:.007,part:'wing'}),cap([(wx-.006)*x,.114,-.055],[.013*x,.112,-.128],.0165,.0055,{k:.008,part:'wing'}));
  const m=nets(field(P),axis(-.074,.0048,.074),axis(.036,.0046,.216),axis(-.186,.0060,.055,.0040,.154)),part=[];
  for(let i=0;i<m.P.length;i+=3){let b=9,q=null;for(const p of P){const d=dist(p,m.P[i],m.P[i+1],m.P[i+2]);if(d<b){b=d;q=p}}part.push(q.part)}
  return BODY[k]={m,part};
}
const FE=(h)=>new T.Color(h),mixC=(a,b,t)=>a.lerp(b,Math.max(0,Math.min(1,t)));
function bird(kind,v=0,s=1){
  const duck=kind==='duck',{m,part}=birdBody(duck),n=part.length,C=new Float32Array(n*3),c=new T.Color,key=kind+v;let G=BODY[key];
  if(!G){const tone=duck?1:[1,.86,.70,1.18][v],drake=duck&&v===0;
    for(let i=0;i<n;i++){const x=m.P[i*3],y=m.P[i*3+1],z=m.P[i*3+2],ny=m.N[i*3+1],nx=Math.abs(m.N[i*3]),q=part[i],r=R();
      if(!duck){c.set('#6d7681').multiplyScalar(tone);if(q==='wing'){c.set(v===2?'#5b636d':'#8b949d').multiplyScalar(.95+.1*r);if(Math.abs(z+.052)<.0065||Math.abs(z+.082)<.0065)c.set('#24272c');if(z<-.105)c.set('#30343a')}
        if(q==='neck'||q==='breast'){const t=Math.min(1,Math.max(0,(y-.112)/.03));mixC(c,FE('#2f5a4c'),t*(.35+.6*ny+.3*nx));mixC(c,FE('#5d3f63'),t*.75*Math.max(0,.75-ny*1.2)*Math.max(0,1-(y-.12)/.04))}
        if(q==='head')c.set('#454d57').multiplyScalar(tone);if(q==='bill')c.set('#2b2a2c');if(q==='cere')c.set('#cfcbc4');if(q==='tail'){c.set('#7c858f').multiplyScalar(tone);if(z<-.155)c.set('#25282d')}}
      else if(drake){c.set('#a29f99').multiplyScalar(.92+.14*r);if(q==='breast')c.set('#4a2c1e').multiplyScalar(.9+.2*r);if(q==='wing')c.set(z<-.06?'#4d4640':'#867d72').multiplyScalar(.92+.16*r);if(q==='wing'&&Math.abs(z+.035)<.012&&y<.108)c.set('#2a4a92');
        if(q==='neck'||q==='head')c.set(ny>.2?'#1d5a40':'#123c2f');if(q==='neck'&&y<.143)c.set(y>.135?'#e8e6df':'#4a2c1e');if(q==='bill')c.set('#c2a53a');if(q==='tail')c.set(z<-.135?'#dcd8cf':'#1c1b1a')}
      else{c.set(r<.38?'#4a3626':r<.7?'#86684a':'#a88a66');if(q==='head'||q==='neck')c.set(r<.4?'#6b5138':'#94785a');if(q==='head'&&Math.abs(y-.188)<.004)c.set('#3b2b1f');if(q==='bill')c.set('#a8703a')}
      C[i*3]=c.r;C[i*3+1]=c.g;C[i*3+2]=c.b}
    G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(new Float32Array(m.P),3));G.setAttribute('normal',new T.BufferAttribute(m.N,3));G.setAttribute('color',new T.BufferAttribute(C,3));G.setIndex(m.I);BODY[key]=G}
  const ex=duck?.0178:.0150,ey=duck?.189:.193,ez=duck?.099:.094,L2=[egg([.0034,.0040,.0040],duck?'#15100c':'#c8622a',ex,ey,ez,10),egg([.0034,.0040,.0040],duck?'#15100c':'#c8622a',-ex,ey,ez,10),egg([.0022,.0024,.0024],'#070606',ex+.0018,ey,ez+.0004,8),egg([.0022,.0024,.0024],'#070606',-ex-.0018,ey,ez+.0004,8)];
  if(!duck)for(const x of[.018,-.018]){L2.push([new T.CylinderGeometry(.0030,.0026,.062,7).translate(x,.034,0),'#a8503f']);for(const[a,l]of[[-.45,.026],[0,.030],[.45,.026],[3.14,.015]])L2.push([new T.CylinderGeometry(.0013,.0024,l,6).rotateX(1.571).translate(0,.0028,l/2).rotateY(a).translate(x,0,0),'#a8503f'])}
  const g=lump(L2),b=new T.Mesh(G,fm);b.castShadow=b.receiveShadow=true;g.add(b);
  const wm=new T.MeshStandardMaterial({color:duck?'#6b5a48':['#8b949d','#7c858f','#5b636d','#a2a8ae'][v],side:T.DoubleSide,roughness:.85}),w=[1,-1].map(k=>{const p=new T.Group;p.position.set(k*.036,.132,.012);const q=new T.Mesh(wingG(.25,.125),wm);q.scale.x=k;q.castShadow=true;p.add(q);p.visible=false;g.add(p);return p});g.userData.w=w;g.scale.setScalar(s);return g}
export const L={mice:[],birds:[],cats:[],walkers:[],bikes:[],ducks:[],flies:[],humans:[]};
export function buildLife(){
  const own=L.owner=new Human({f:1,top:'#c9a25e',leg:'#3a4a5c',hair:'#6b4426',skin:'#e6b292',shoe:'#d9cfc0'});own.mode='sit';own.group.position.set(1.72,0,-1.72);own.group.rotation.y=-1.15;own.home={x:1.72,z:-1.72,ry:-1.15};own.st='sit';
  const V=[{f:1,top:'#a63a34',leg:'#2c3347',hair:'#c79a55',coat:1},{top:'#2f4a3e',leg:'#3a332c',hair:'#5a4a40',scarf:'#c98a2f'},{top:'#58606b',leg:'#20252e',hair:'#1c1614',skin:'#8a5a3c'},{f:1,top:'#5d7f94',leg:'#d2c6b0',hair:'#2a1c16',skin:'#c98f68'},{top:'#c7b698',leg:'#4a5568',hair:'#b9b4ac',hat:'#5a4a38',coat:1},{f:1,top:'#e0a92e',leg:'#25304a',hair:'#8a3f22',coat:1},{top:'#7a2f3a',leg:'#2b2b30',hair:'#3a2a1c',hat:'#23262b'}];
  [[1.75,-40,1],[2.9,-14,-1],[1.75,20,-1],[2.9,38,1],[21.4,-30,1],[21.1,4,-1],[21.4,30,1],[-1,-58,1],[5.2,-62,-1]].forEach(([z,x,d],i)=>{const h=new Human(V[i%7]);h.mode='walk';h.group.position.set(x,0,z);const mk=i>6;Object.assign(h,{z,d,v:rr(1.05,1.4),x0:mk?-70:-47,x1:mk?-50:47,st:'walk'});L.walkers.push(h)});
  const fm=L.fishman=new Human({top:'#e8ecef',leg:'#24435c',hair:'#9a8f86',hat:'#24435c'});fm.group.position.set(-61,0,-7.2);
  for(const[x,z,ry]of[[-1.12,20.2,-1.571],[.98,20.2,1.571+3.1416]]){const h=new Human(pick(V));h.mode='sit';h.group.position.set(x,-.03,z);h.group.rotation.y=ry;L.humans.push(h)}
  [[4.55,-30,1],[4.55,16,1],[19.15,10,-1],[19.15,-20,-1],[4.55,-70,1]].forEach(([z,x,d],i)=>{const b=new Batch(1e6),g=new T.Group;bikeGeo(b,mtx(),['#17181b','#24435c','#5b1a1f','#2f5a3a','#c4912f'][i]);b.build(g);const h=new Human(V[(i*2+1)%7]);h.mode='cycle';g.add(h.group);scene.add(g);g.position.set(x,0,z);g.rotation.y=d*Math.PI/2;L.bikes.push({g,h,z,d,v:0,v0:rr(3.6,4.8),bell:0})});
  for(const[coat,x,y,z,ry,pose,name]of[['orange',-6.4,0,-15.2,1.2,'loaf','Pinda'],['tuxedo',-53.6,0,2.2,-.8,'sit','Drop'],['grey',12.4,.73,8.9,2.2,'loaf','Mist'],['orange',66,0,2.6,.4,'sit','Stroop']]){const c=new Cat({coat,fine:false,shells:Q.level==='low'?4:9});c.group.position.set(x,y,z);c.group.rotation.y=ry;c.pose(pose);scene.add(c.group);L.cats.push({c,pose,name,ry,met:0})}
  for(const[x,z]of[[-18,-15],[1,-17],[22,-14],[38,-19],[17.3,-8],[60,-12],[84,22]]){const g=mouse();scene.add(g);g.position.set(x,0,z);L.mice.push({g,hx:x,hz:z,a:R()*6,t:0,v:0,on:1})}
  for(let i=0;i<20;i++){const h=i<12?[-55,8]:i<16?[-14,3.6]:[70,3],s=i%4,g=bird('pigeon',s);scene.add(g);g.position.set(h[0]+rr(-3,3),0,h[1]+rr(-2,2));L.birds.push({g,h,st:'peck',a:R()*6,t:R()*3,r0:R(),v:0})}
  for(let i=0;i<7;i++){const m=i%3===0,g=bird('duck',m?0:1,1.55);scene.add(g);L.ducks.push({g,x:-30+i*5.4+(i>3?40:0),z:12,a:i*.9,p:i})}
  for(const[x,z]of[[-5,-13],[8,-16],[62,26],[66,30],[58,24],[-28,-14]]){const g=new T.Group,c=pick(['#f2f2e6','#f0a033','#7db0d8','#f3d94a']),w=[1,-1].map(s=>{const q=new T.Mesh(new T.CircleGeometry(.028,10).scale(1,1.3,1).translate(s*.026,0,0).rotateX(-1.571),new T.MeshStandardMaterial({color:c,side:T.DoubleSide,roughness:.9}));const p=new T.Group;p.add(q);g.add(p);return p});scene.add(g);L.flies.push({g,w,x,z,t:R()*20,y:.7})}
  // the barge you can ride
  const b=new Batch(1e6),g=new T.Group;b.add('paint',rbox(5.6,.8,1.9,.3),'#2a3a34',mtx(0,-.35,0));b.add('paint',rbox(5.7,.1,2.0,.04),'#d8cdb6',mtx(0,.32,0));b.box('wood',5.1,.04,1.7,0,.40,0,'#a5835a');for(const[x,z,c]of[[1.4,.35,'#b08a5a'],[1.4,-.35,'#9d7748'],[.7,.35,'#c09a68']])b.box('wood',.55,.32,.5,x,.43,z,c);for(let i=0;i<20;i++)b.add('matte',new T.SphereGeometry(.07,8,6),pick(['#e2433f','#f5c02c','#e77fa6','#fff','#4d7a3b','#4d7a3b']),mtx(1.18+rr(0,.45),.80+rr(0,.05),-.35+rr(-.18,.9)));b.add('iron',new T.CylinderGeometry(.02,.02,.9,8),'#222',mtx(-2.1,.8,0));b.build(g);const sk=new Human(V[4]);sk.mode='steer';sk.group.position.set(-1.75,.43,0);sk.group.rotation.y=1.571;g.add(sk.group);g.position.set(-40,WATER,12);scene.add(g);
  L.barge={g,sk,d:1,v:1.15,col:solid(0,1,WATER-1,WATER+.44,11.05,12.95,{dyn:1}),box:solid(0,1,WATER+.4,WATER+.76,11.4,12.6,{dyn:1}),dx:0};
}
const lerpA=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
export function updateLife(dt,t,P,ev){
  const cx=P.pos.x,cz=P.pos.z,D=(x,z)=>Math.hypot(x-cx,z-cz),sneak=P.sneak;
  // your human
  const o=L.owner,g=o.group,go=(x,z,v)=>{const dx=x-g.position.x,dz=z-g.position.z,d=Math.hypot(dx,dz);if(d<.12)return true;g.rotation.y=lerpA(g.rotation.y,Math.atan2(dx,dz),Math.min(1,dt*6));g.position.x+=dx/d*Math.min(d,v*dt);g.position.z+=dz/d*Math.min(d,v*dt);o.mode='walk';return false};
  if(o.st==='sit'){o.mode='sit'}else if(o.st==='pet'){o.mode='pet';g.rotation.y=lerpA(g.rotation.y,Math.atan2(cx-g.position.x,cz-g.position.z),dt*5);o.wait-=dt;if(o.wait<0){o.st='back';o.path=[[o.home.x,o.home.z]]}}
  else if(o.path){const p=o.path[0];if(!p){o.path=null;if(o.st==='fill'){o.wait=2.2;o.mode='pet'}else{o.st='sit';g.rotation.y=o.home.ry;g.position.set(o.home.x,0,o.home.z)}}else if(go(p[0],p[1],1.15))o.path.shift()}
  else if(o.st==='fill'){o.mode='pet';o.wait-=dt;if(o.wait<0){ev('filled');o.st='back';o.path=[[-.6,-5.6],[0,-4.6],[.55,-2.9],[o.home.x,o.home.z]]}}
  if(D(g.position.x,g.position.z)<14)o.update(dt,1.15);
  for(const w of L.walkers){const p=w.group.position,d=D(p.x,p.z);w.group.visible=d<85;if(w.st==='pet'){w.mode='pet';w.wait-=dt;w.group.rotation.y=lerpA(w.group.rotation.y,Math.atan2(cx-p.x,cz-p.z),dt*5);if(w.wait<0||d>2.4)w.st='walk'}
    else{w.mode='walk';p.x+=w.d*w.v*dt;if(p.x>w.x1)w.d=-1;if(p.x<w.x0)w.d=1;w.group.rotation.y=lerpA(w.group.rotation.y,w.d*Math.PI/2,dt*3);const near=d<1.6&&!P.inside;w.look=near?.35:0}
    if(d<40||(d<85&&Math.random()<.3))w.update(d<40?dt:dt*3.3,w.v)}
  if(D(-61,-7.2)<40)L.fishman.update(dt);for(const h of L.humans)if(D(h.group.position.x,h.group.position.z)<40)h.update(dt);
  for(const b of L.bikes){const p=b.g.position,ahead=(cx-p.x)*b.d,block=!P.inside&&P.pos.y<1&&ahead>-.2&&ahead<4.2&&Math.abs(cz-p.z)<.75;b.v+=((block?0:b.v0)-b.v)*Math.min(1,dt*(block?4:.8));p.x+=b.v*b.d*dt;b.bell-=dt;if(block&&b.bell<0){b.bell=2.2;ev('bell',p)}if(p.x>52)p.x=-74;if(p.x<-74)p.x=52;const d=D(p.x,p.z);b.g.visible=d<90&&p.x<48.5;if(d<45)b.h.update(dt,b.v)}
  for(const q of L.cats){const p=q.c.group.position,d=D(p.x,p.z);q.c.group.visible=d<45;if(d>25)continue;const dy=Math.abs(p.y-P.pos.y);if(d<2.2&&dy<1){q.c.pose(q.met>0?'rub':q.pose==='loaf'?'loaf':'sit');q.c.lookX=Math.max(-1.1,Math.min(1.1,Math.atan2(Math.sin(Math.atan2(cx-p.x,cz-p.z)-q.c.group.rotation.y),Math.cos(Math.atan2(cx-p.x,cz-p.z)-q.c.group.rotation.y))))}else{q.c.lookX=0;q.c.pose(env.night>.6?'sleep':q.pose)}q.met-=dt;q.c.fur(d<14);q.c.update(dt,{shine:1})}
  for(const m of L.mice){if(!m.on){m.back-=dt;if(m.back<0){m.on=1;m.g.visible=true;m.g.position.set(m.hx,0,m.hz)}continue}if(m.held)continue;const p=m.g.position,d=D(p.x,p.z);if(d>30)continue;m.t-=dt;
    if(d<(sneak?.75:2.4)&&P.pos.y<.8){m.a=lerpA(m.a,Math.atan2(p.x-cx,p.z-cz)+Math.sin(t*3+m.hx)*.9,dt*9);m.v=3.1;m.t=.8}else if(m.t<0){m.t=rr(.4,2.4);m.v=R()<.5?0:rr(.3,.9);m.a+=rr(-1.4,1.4);if(Math.hypot(p.x-m.hx,p.z-m.hz)>4)m.a=Math.atan2(m.hx-p.x,m.hz-p.z)}
    p.x+=Math.sin(m.a)*m.v*dt;p.z+=Math.cos(m.a)*m.v*dt;if(Math.hypot(p.x-m.hx,p.z-m.hz)>5.5){p.x+=(m.hx-p.x)*.02;p.z+=(m.hz-p.z)*.02;m.a+=dt*5}m.g.rotation.y=m.a;p.y=Math.abs(Math.sin(t*22))*.006*Math.min(1,m.v);if(d<.30&&P.pos.y<.5&&(P.fast||P.air))ev('mouse',m)}
  for(const b of L.birds){const p=b.g.position,d=D(p.x,p.z);b.g.visible=d<70;if(d>70)continue;const w=b.g.userData.w;b.t-=dt;
    w[0].visible=w[1].visible=b.st!=='peck';if(b.st==='peck'){if(d<(sneak?1.0:P.fast?3.4:2.2)&&P.pos.y<2){b.st='fly';b.t=rr(6,11);b.a=Math.atan2(p.x-cx,p.z-cz)+rr(-.6,.6);b.vy=rr(2.6,3.8);b.r=rr(5,10);ev('fly',b)}
      else{if(b.t<0){b.t=rr(.5,2.5);b.a+=rr(-1.6,1.6);b.v=R()<.55?.35:0;if(Math.hypot(p.x-b.h[0],p.z-b.h[1])>4)b.a=Math.atan2(b.h[0]-p.x,b.h[1]-p.z)}p.x+=Math.sin(b.a)*b.v*dt||0;p.z+=Math.cos(b.a)*b.v*dt||0;p.y=0;b.g.rotation.set(b.v?.05*Math.sin(t*16):Math.max(0,Math.sin(t*5+b.h[0]+b.r0*7||t*5))*.75,b.a,0)}}
    else{const f=Math.sin(t*26+b.a*9);w.forEach((q,k)=>q.rotation.z=(k?-1:1)*f*.95);if(b.t>2.2){b.a+=dt*.75;p.x+=Math.sin(b.a)*5*dt;p.z+=Math.cos(b.a)*5*dt;p.y+=(Math.min(9,b.r)-p.y)*dt*.9+dt*b.vy*.4;b.g.rotation.set(-.2,b.a,.3)}
      else{const k=Math.min(1,dt/Math.max(.05,b.t));if(!b.land){b.land=[b.h[0]+rr(-3,3),b.h[1]+rr(-2,2)]}b.a=lerpA(b.a,Math.atan2(b.land[0]-p.x,b.land[1]-p.z),dt*4);p.x+=(b.land[0]-p.x)*k;p.z+=(b.land[1]-p.z)*k;p.y-=p.y*k;b.g.rotation.set(-.3,b.a,0);if(b.t<=0){b.st='peck';b.land=null;p.y=0;b.t=1}}}}
  for(const d of L.ducks){d.a+=dt*.05;const x=d.x+Math.sin(d.a*3+d.p)*7,z=12+Math.sin(d.a*4.3+d.p*2)*2.6,p=d.g.position,vx=x-p.x,vz=z-p.z;if(Math.hypot(vx,vz)>.0005)d.g.rotation.y=lerpA(d.g.rotation.y,Math.atan2(vx,vz),dt*3);p.set(x,WATER-.085+.012*Math.sin(t*2+d.p),z)}
  for(const f of L.flies){f.t+=dt;const d=D(f.x,f.z);if(d>30){f.g.visible=false;continue}f.g.visible=env.night<.5&&env.rain<.4;const s=f.t*.5;f.g.position.set(f.x+Math.sin(s)*2+Math.sin(s*3.1)*.5,f.y+.3*Math.sin(s*2.3)+.05*Math.sin(f.t*14),f.z+Math.cos(s*.8)*2);f.g.rotation.y=s*1.7;const k=Math.sin(f.t*24)*1.1;f.w[0].rotation.z=k;f.w[1].rotation.z=-k;const p=f.g.position;if(f.g.visible&&Math.hypot(p.x-cx,p.y-cy(P),p.z-cz)<.42&&(P.air||P.swiping)){ev('fly2',f);f.x+=rr(-3,3);f.t+=4}}
  const b=L.barge,p=b.g.position,x0=p.x;p.x+=b.d*b.v*dt;if(p.x>92){b.d=-1}if(p.x<-43){b.d=1}b.g.rotation.y=lerpA(b.g.rotation.y,b.d>0?0:Math.PI,dt*.6);p.y=WATER+.012*Math.sin(t*1.3);b.dx=p.x-x0;b.col.dx=b.box.dx=b.dx;b.col.x0=p.x-2.8;b.col.x1=p.x+2.8;const bx=p.x+b.d*1.1;b.box.x0=bx-.65;b.box.x1=bx+.6;if(D(p.x,12)<60)b.sk.update(dt);
}
const cy=P=>P.pos.y+.3;
