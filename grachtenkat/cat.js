// The cat: sculpted from the photo of a seal-point with a chocolate saddle, blue eyes and a short, blunt tail.
import * as T from 'three';
import {Q,env} from './engine.js?v=12';
import {ell,cap,skin,geometry,bones,axis,Rig} from './sculpt.js?v=12';
const J={root:[0,0,0],hips:[0,.245,-.17,'root'],spine:[0,.255,-.06,'hips'],chest:[0,.25,.06,'spine'],neck:[0,.272,.125,'chest'],head:[0,.335,.19,'neck'],
  earL:[.026,.372,.186,'head'],earR:[-.026,.372,.186,'head'],
  tail1:[0,.262,-.225,'hips'],tail2:[0,.262,-.275,'tail1'],tail3:[0,.258,-.325,'tail2'],tail4:[0,.252,-.37,'tail3']};
for(const[s,x]of[['L',1],['R',-1]])Object.assign(J,{['arm'+s]:[.038*x,.225,.1,'chest'],['fore'+s]:[.045*x,.145,.07,'arm'+s],['hand'+s]:[.042*x,.055,.095,'fore'+s],
  ['thigh'+s]:[.036*x,.225,-.165,'hips'],['shin'+s]:[.052*x,.135,-.115,'thigh'+s],['foot'+s]:[.046*x,.072,-.205,'shin'+s]});
const REST={hand:new T.Vector3(0,-.043,.016),foot:new T.Vector3(0,-.060,.022)};
function shapes(tail){
  const P=[cap([0,.243,-.17],[0,.25,-.05],.056,.054,{bone:'spine',k:.03}),cap([0,.25,-.05],[0,.243,.075],.054,.058,{bone:'spine',k:.03}),
    ell([0,.222,.062],[.053,.074,.085],{bone:'spine',k:.03}),ell([0,.214,-.060],[.054,.061,.125],{bone:'spine',k:.035}),ell([0,.236,-.178],[.054,.062,.062],{bone:'spine',k:.03}),
    cap([0,.255,.095],[0,.325,.178],.05,.037,{bone:'neck',k:.035}),
    ell([0,.340,.192],[.0405,.0385,.044],{bone:'head',k:.02}),ell([.019,.328,.204],[.025,.024,.027],{bone:'head',k:.014}),ell([-.019,.328,.204],[.025,.024,.027],{bone:'head',k:.014}),
    cap([0,.349,.214],[0,.330,.246],.0165,.0085,{bone:'head',k:.014}),ell([0,.3195,.236],[.0185,.0135,.019],{bone:'head',k:.012}),
    ell([.0085,.3205,.249],[.0105,.009,.0095],{bone:'head',k:.005}),ell([-.0085,.3205,.249],[.0105,.009,.0095],{bone:'head',k:.005}),ell([0,.3095,.240],[.0105,.0075,.0105],{bone:'head',k:.005}),
    ell([0,.3295,.2535],[.0058,.0042,.0045],{bone:'head',k:.003,nose:1,pri:.002}),
    ell([.021,.3455,.2275],[.0118,.0092,.012],{cut:1,k:.007}),ell([-.021,.3455,.2275],[.0118,.0092,.012],{cut:1,k:.007})];
  for(const[s,x]of[['L',1],['R',-1]]){const o=(b,k)=>({bone:b+s,k});
    P.push(cap([.034*x,.23,.095],[.045*x,.145,.07],.038,.0245,o('arm',.034)),cap([.045*x,.145,.07],[.042*x,.055,.095],.0215,.0145,o('fore',.018)),cap([.042*x,.055,.095],[.042*x,.018,.106],.0142,.0135,o('hand',.014)),
      ell([.042*x,.0138,.116],[.0172,.0128,.0225],o('hand',.012)),
      cap([.032*x,.22,-.165],[.05*x,.14,-.118],.052,.031,o('thigh',.034)),cap([.05*x,.14,-.118],[.046*x,.072,-.205],.028,.0145,o('shin',.022)),cap([.046*x,.072,-.205],[.045*x,.017,-.188],.0135,.0130,o('foot',.014)),
      ell([.045*x,.0138,-.176],[.0168,.0128,.0245],o('foot',.012)));
    for(let t=0;t<4;t++){const a=(t-1.5)*.0082,z=t===1||t===2?.0035:-.001;P.push(ell([(.042*x)+a,.0112,.131+z],[.0056,.0088,.0105],o('hand',.006)),ell([(.045*x)+a,.0112,-.160+z],[.0056,.0088,.0105],o('foot',.006)))}}
  const L=tail,z=q=>-.215-(q)*L;P.push(cap([0,.262,z(0)],[0,.262,-.275],.026,.0215,{bone:'tail1',k:.02}),cap([0,.262,-.275],[0,.258,-.325],.0215,.02,{bone:'tail2',k:.01}),cap([0,.258,-.325],[0,.252,-.372],.02,.0185,{bone:'tail3',k:.01}),cap([0,.252,-.372],[0,.249,-.392],.0185,.017,{bone:'tail4',k:.01}));
  return P;
}
const hx=s=>new T.Color(s),ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const c={cream:hx('#cba57b'),gold:hx('#a8763f'),choc:hx('#33211a'),seal:hx('#211814'),brown:hx('#5d3c22'),white:hx('#eee3d3')};
const COAT={
  siamese(o,p,q){const[x,y,z]=p,b=q.bone;
    o.copy(c.gold).lerp(c.cream,ss(.03,.13,z));o.lerp(c.white,ss(.255,.2,y)*ss(.09,.15,z)*.85);
    o.lerp(c.choc,ss(.19,.252,y)*ss(.10,.03,z)*.97);o.lerp(c.choc,ss(.24,.2,y)*ss(.05,0,z)*ss(-.16,-.09,z)*.5);
    if(/thigh/.test(b))o.lerp(c.gold,.55*ss(.27,.22,y));
    if(/fore|hand|shin|foot|arm/.test(b))o.lerp(c.seal,ss(.165,.085,y));
    if(/tail/.test(b))o.lerp(c.seal,ss(-.205,-.24,z));
    if(b==='head'||(b==='neck'&&z>.16)){o.copy(c.cream).lerp(c.white,.25);const d=Math.hypot(x*.95,(y-.327)*.92,(z-.246)*.8);o.lerp(c.brown,ss(.072,.05,d));o.lerp(c.seal,ss(.057,.036,d));o.lerp(c.brown,ss(.018,.03,Math.abs(x))*ss(.355,.375,y)*.55)}
    if(b==='head'){o.lerp(c.brown,.38*ss(.018,.006,Math.hypot(Math.abs(x)-.0085,(y-.3205)*1.2))*ss(.246,.252,z));o.multiplyScalar(1-.75*ss(.0022,.0007,Math.abs(x))*ss(.327,.323,y)*ss(.247,.251,z))}
    if(q.nose)o.set('#4a3330')},
  orange(o,p,q){const[x,y,z]=p,s=Math.sin(z*105+Math.sin(y*60+Math.abs(x)*30)*1.6);o.set('#cf8138').lerp(hx('#9a4c16'),ss(.2,.8,s)*.8);o.lerp(hx('#f5e2c8'),ss(.2,.165,y)*ss(-.2,-.1,z)*.8);if(q.bone==='head')o.lerp(hx('#f7ead6'),ss(.335,.318,y)*ss(.2,.235,z));if(/hand|foot/.test(q.bone))o.set('#f3e4cc');if(q.nose)o.set('#d98a80')},
  tuxedo(o,p,q){const[x,y,z]=p;o.set('#131316');const w=ss(.25,.205,y)*ss(.05,.12,z);o.lerp(hx('#f3f1ea'),Math.max(w,/hand|foot/.test(q.bone)?1:0));if(q.bone==='head')o.lerp(hx('#f3f1ea'),ss(.013,.006,Math.abs(x)-(.334-y)*.75)*ss(.225,.24,z));if(q.nose)o.set('#c98d88')},
  grey(o,p,q){const[x,y,z]=p;o.set('#737b86').lerp(hx('#4d545f'),ss(.21,.27,y));if(q.nose)o.set('#2b2c31')}
};
const furLen=(p,q)=>{const b=q.bone;if(q.nose)return 0;if(b==='head'){return .0012+.0045*ss(.25,.2,p[2])}if(/hand|foot/.test(b))return .0014+.0018*ss(.03,.07,p[1]);if(/fore|shin/.test(b))return .0042;if(/tail/.test(b))return .0095;return .0072+.004*ss(.08,.14,p[2])*ss(.27,.22,p[1])};
const cache={};
function body(coat,fine){const key=coat+fine;if(cache[key])return cache[key];
  const k=fine?1:1.7,X=axis(-.09,.0058*k,-.052,.0036*k,.052,.0058*k,.09),Y=axis(-.006,.0035*k,.03,.007*k,.29,.0034*k,.392),Z=axis(-.425,.008*k,-.21,.0055*k,-.145,.008*k,.08,.006*k,.15,.0034*k,.27);
  const d=skin(shapes(.06),J,X,Y,Z,(o,p,q)=>{COAT[coat](o,p,q);return furLen(p,q)},{spine:['hips','spine','chest'],fall:.007});
  // ears: big, thin, cupped shells
  const P=[...d.P],N=[...d.N],C=[...d.C],F=[...d.F],si=[...d.si],sw=[...d.sw],I=[...d.I],o=new T.Color,nU=12,nV=12;
  for(const s of[1,-1]){const bi=d.names.indexOf(s>0?'earL':'earR'),hi=d.names.indexOf('head');for(const side of[0,1]){const base=P.length/3,tmp=[];
    for(let v=0;v<=nV;v++)for(let u=0;u<=nU;u++){const a=u/nU*2-1,t=v/nV,w=.0265*(1-Math.pow(t,1.7))+.0025*(1-t*t),cupd=(1-a*a)*(.013*(1-t*.65)),th=side?-.0011*(1-a*a):0;
      let x=a*w,y=t*.056-.010+(a*a)*-.006*(1-t),z=-cupd+th*2;const r=.24*s,cr=Math.cos(r),sr=Math.sin(r);let X1=x*cr+z*sr,Z1=-x*sr+z*cr;const l=-.36*s;const X2=X1*Math.cos(l)-y*Math.sin(l),Y2=X1*Math.sin(l)+y*Math.cos(l);tmp.push([J.earL[0]*s+X2-.002*s,J.earL[1]+Y2-.005,J.earL[2]+Z1+.004-t*.006])}
    const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(tmp.flat(),3));const id=[];for(let v=0;v<nV;v++)for(let u=0;u<nU;u++){const e=v*(nU+1)+u;side?id.push(e,e+nU+1,e+1,e+1,e+nU+1,e+nU+2):id.push(e,e+1,e+nU+1,e+1,e+nU+2,e+nU+1)}g.setIndex(id);g.computeVertexNormals();const nn=g.attributes.normal;
    tmp.forEach((q,i)=>{const t=Math.floor(i/(nU+1))/nV;P.push(...q);N.push(nn.getX(i),nn.getY(i),nn.getZ(i));COAT[coat](o,[q[0],.352+.03*t,.2],{bone:'head'});if(coat==='siamese')o.copy(c.seal).lerp(c.brown,.25*(1-t));if(!side)o.lerp(hx(coat==='siamese'?'#7a5650':'#c99a90'),.60*(1-Math.abs(i%(nU+1)/nU*2-1)));C.push(o.r,o.g,o.b);F.push(side?.0024:.0012);const w=ss(0,.22,t);si.push(bi,hi,0,0);sw.push(w,1-w,0,0)});for(const i of id)I.push(i+base)}}
  Object.assign(d,{P:new Float32Array(P),N:new Float32Array(N),C:new Float32Array(C),F:new Float32Array(F),si:new Uint16Array(si),sw:new Float32Array(sw),I});
  return cache[key]=geometry(d);
}
const furKey='fur';
function furMat(h,shell){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,alphaToCoverage:shell,side:shell?T.FrontSide:T.DoubleSide});
  m.onBeforeCompile=s=>{s.uniforms.uH={value:h};
    s.vertexShader='attribute float fur;uniform float uH;varying vec3 vR;varying float vF;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvR=position;vF=fur;transformed+=normalize(normal)*fur*uH+vec3(0.,-.5,-.85)*fur*uH*uH*.95;');
    s.fragmentShader='uniform float uH;varying vec3 vR;varying float vF;\nfloat fh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\nfloat fn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(fh(i),fh(i+vec3(1,0,0)),f.x),mix(fh(i+vec3(0,1,0)),fh(i+vec3(1,1,0)),f.x),f.y),mix(mix(fh(i+vec3(0,0,1)),fh(i+vec3(1,0,1)),f.x),mix(fh(i+vec3(0,1,1)),fh(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'
      +s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 fp=vR*vec3(980.,980.,400.);float st=fn(fp)*.65+fn(fp*2.1+7.)*.35,cl=fn(vR*vec3(150.,150.,62.));
      diffuseColor.rgb*=(.66+.66*st)*(.80+.38*cl)*mix(.42,1.22,pow(uH,.8));diffuseColor.rgb+=.012*st*uH;
      ${shell?'if(vF<.0004)discard;float th=st*.8+cl*.28-uH*.82;float w=fwidth(th)+.02;diffuseColor.a=smoothstep(-w,w,th-.03);if(diffuseColor.a<.05)discard;':''}`).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
      #if NUM_DIR_LIGHTS>0
      {vec3 L=directionalLights[0].direction,V=geometryViewDir,H=normalize(L+V),Tn=normalize(normal*.55+(viewMatrix*vec4(0.,-.75,0.,0.)).xyz);float th2=dot(Tn,H),nl=smoothstep(-.25,.6,dot(normal,L));
        reflectedLight.directSpecular+=directionalLights[0].color*pow(sqrt(max(1.-th2*th2,0.)),70.)*nl*.0075*(.3+uH)*(.5+st);
        reflectedLight.directDiffuse+=directionalLights[0].color*(diffuseColor.rgb+.004)*pow(1.-max(dot(normal,V),0.),2.5)*max(dot(-V,L),0.)*.45*uH;}
      #endif`)};
  m.customProgramCacheKey=()=>furKey+shell;return m}
const baseM=furMat(0,false),shellM={};
const shellSet=n=>shellM[n]||=Array.from({length:n},(_,i)=>furMat((i+1)/n,true));
function eyeMat(iris,rim){const u={uPup:{value:.4},uA:{value:hx(iris)},uB:{value:hx(rim)},uShine:{value:0}};const m=new T.MeshPhysicalMaterial({roughness:.08,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:.55});m.userData=u;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=normalize(position);');
    s.fragmentShader='varying vec3 vO;uniform float uPup,uShine;uniform vec3 uA,uB;\n'+s.fragmentShader.replace('#include <color_fragment>',`float r=length(vO.xy),an=atan(vO.y,vO.x);vec3 ic=mix(uB,uA,smoothstep(.25,.75,r)+.18*sin(an*40.+sin(an*9.)*2.));ic*=1.-.80*smoothstep(.70,.88,r);ic*=mix(1.,.30,smoothstep(.05,.62,vO.y));
      float pw=mix(.07,.62,uPup),ph=mix(.60,.66,uPup),pu=smoothstep(1.06,.94,length(vec2(vO.x/pw,vO.y/ph)));diffuseColor.rgb=mix(ic,vec3(.004),pu)*step(0.,vO.z);`)
      .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=ic*.10*(1.-pu)+vec3(.55,.9,1.)*uShine*pu*.8+vec3(.85,.93,1.)*(smoothstep(.15,.08,length((vO.xy-vec2(.22,.30))*vec2(1.,.8)))*.85+smoothstep(.09,.04,length(vO.xy-vec2(-.24,-.22)))*.22)*(1.-uShine*.6);')};return m}
const eyeG=new T.SphereGeometry(.0112,28,20),lidG=new T.SphereGeometry(.0117,24,12,0,6.2832,0,1.571);
const whiskG=(()=>{const P=[],I=[];let n=0;for(const s of[1,-1])for(let i=0;i<9;i++){const row=i%3,a=(i/8-.5)*1.1,L=.052+.02*((i*7)%5)/5,o=[.0135*s,.3185+row*.0032,.247-row*.003];for(let k=0;k<=6;k++){const t=k/6,w=.00042*(1-t*.85);const x=o[0]+s*L*t*Math.cos(a*.4),y=o[1]+L*Math.sin(a)*.5*t-.013*t*t,z=o[2]+.004*t-.020*t*t+a*.008*t;P.push(x,y-w,z,x,y+w,z+w);if(k<6)I.push(n,n+1,n+2,n+1,n+3,n+2);n+=2}}
  for(const s of[1,-1])for(let i=0;i<3;i++){for(let k=0;k<=4;k++){const t=k/4,w=.00035*(1-t*.8);P.push(s*(.017+.003*i+.012*t),.358+.032*t*(1-.2*t),.222-.004*t-w,s*(.017+.003*i+.012*t),.358+.032*t*(1-.2*t),.222-.004*t+w);if(k<4)I.push(n,n+1,n+2,n+1,n+3,n+2);n+=2}}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();g.translate(-J.head[0],-J.head[1],-J.head[2]);return g})();

// ---------- poses: numbers that blend into each other
const F=(x,z,y=0,p=0)=>[x,y,z,p];
const base=()=>({hx:0,hy:.245,hz:-.17,hp:0,hw:0,hr:0,sx:0,sy:0,sr:0,cx:0,cy:0,cr:0,nx:0,ny:0,px:.02,py:0,pr:0,limp:0,ta:-.25,tb:.12,ts:0,ear:0,lid:0,mouth:0,FL:F(.042,.108),FR:F(-.042,.108),HL:F(.045,-.183),HR:F(-.045,-.183)});
const POSE={
  stand(t){const p=base();p.hy+=.0018*Math.sin(t*2.1);p.ts=.25*Math.sin(t*.9);p.tb=.1+.08*Math.sin(t*.7);p.py=.25*Math.sin(t*.35)*Math.sin(t*.13);return p},
  move(t,o){const p=base(),v=o.v,g=Math.min(1,Math.max(0,(v-1)/1.6)),r=Math.min(1,Math.max(0,(v-3.2)/1.6)),S=(.21+.12*g+.17*r)*Math.min(1,.45+v),D=.64-.14*g-.12*r,ph=o.phase;
    const off={HL:0,FL:.25+.25*g-(.03*r),HR:.5-.38*r,FR:.75+.25*g-.35*r};
    for(const k in off){const u=((ph+off[k])%1+1)%1,f=p[k];if(u<D)f[2]+=S*(.5-u/D);else{const w=(u-D)/(1-D),e=w*w*(3-2*w);f[2]+=S*(e-.5);f[1]=(.028+.03*g+.03*r)*Math.sin(Math.PI*w);f[3]=(k[0]==='F'?1.35:.95)*Math.sin(Math.PI*Math.min(1,w*1.25))}f[0]*=1-.25*g}
    const a=ph*6.283;p.hy+=-.008-.012*g+.005*Math.sin(a*2)*(1+g)+.02*r*Math.sin(a+1);p.hw=.05*Math.sin(a)*(1-r);p.hr=.045*Math.sin(a)*(1-r);p.cr=-.09*Math.sin(a)*(1-r);p.sy=-.06*Math.sin(a);p.hp=.03*g+.20*r*Math.sin(a+.4);p.sx=.30*r*Math.sin(a+2.2);p.cx=-.30*r*Math.sin(a+2.4);
    p.nx=.20*g+.35*r;p.px=.05;p.ta=.45*(1-g)-.1*r;p.tb=.16*(1-g);p.ts=.16*Math.sin(a);p.ear=.25*r;return p},
  crouch(t,o){const p=o&&o.v>.15?POSE.move(t,{v:Math.min(o.v,.9),phase:o.phase}):base();p.hy-=.075;p.nx+=.45;p.px=.02;p.ta=-.35;p.tb=.08;p.ts=.5*Math.sin(t*5)*Math.max(0,Math.sin(t*1.1));p.ear=-.15;if(!(o&&o.v>.15)){p.hw=.05*Math.sin(t*13)*Math.max(0,Math.sin(t*1.7));p.hr=p.hw}return p},
  sit(t){const p=base();Object.assign(p,{hy:.078,hz:-.1,hp:-.92,sx:-.06,cx:.10,nx:.45,px:.03,ta:.85,tb:.12,ts:.42+.1*Math.sin(t*.8),FL:F(.03,.062),FR:F(-.03,.062),HL:F(.066,.005,0,-1.22),HR:F(-.066,.005,0,-1.22)});p.hy+=.0015*Math.sin(t*2);p.py=.45*Math.sin(t*.31)*Math.sin(t*.17+1);return p},
  loaf(t){const p=base();Object.assign(p,{hy:.098,hp:.0,nx:-.12,px:.06,ta:-.35,tb:-.02,ts:.5,FL:F(.026,.10,.012,1.75),FR:F(-.026,.10,.012,1.75),HL:F(.062,-.075,0,-1.22),HR:F(-.062,-.075,0,-1.22),lid:.45});p.hy+=.0025*Math.sin(t*1.7);p.lid=.35+.3*ss(.2,.9,Math.sin(t*.4));return p},
  lounge(t){return flip(POSE.side(t))},
  side(t){const p=base();Object.assign(p,{limp:1,hx:-.03,hy:.068,hr:1.18,sr:-.12,cr:-.52,sx:-.05,sy:.1,cy:.12,nx:-.25,ny:.35,px:.10,py:1.22,pr:-.05,ta:-.2,tb:.03,ts:.12+.1*Math.sin(t*.9),FL:F(.305,.245,.014,-1.0),FR:F(.285,.135,.004,-1.0),HL:F(.215,-.26,.045,-.5),HR:F(.205,-.12,.008,-.7)});p.hy+=.0018*Math.sin(t*1.8);p.py+=.10*Math.sin(t*.4);return p},
  sleep(t){const p=base();Object.assign(p,{limp:1,hy:.07,hz:-.08,hr:.75,sx:.15,sy:.75,cx:.1,cy:.85,cr:-.45,nx:.35,ny:.7,px:.42,py:2.75,pr:-.35,ta:-.1,tb:.02,ts:-.62,FL:F(.13,.05,.01,1),FR:F(.10,.03,.0,1),HL:F(.13,-.03,.02,-1.2),HR:F(.11,-.07,.0,-1.2),lid:1});p.hy+=.004*Math.sin(t*1.25);return p},
  groom(t){const p=POSE.sit(t),s=Math.sin(t*6.5);p.FL=[.012,.215+.012*s,.115,.9];p.nx=.75;p.px=.72+.16*s;p.py=.12;p.lid=.7;p.pr=.1;return p},
  stretch(t){const p=base();Object.assign(p,{hy:.262,hp:.58,sx:.12,cx:-.1,nx:-.45,px:-.25,ta:.85,tb:.22,FL:F(.045,.225,0,-.7),FR:F(-.045,.215,0,-.7),lid:.85,mouth:.9*ss(.3,1,Math.sin(t*1.6))});return p},
  scratch(t){const p=base(),a=Math.sin(t*9);Object.assign(p,{hy:.2,hz:-.13,hp:-1.12,cx:.0,nx:.5,px:-.25,ta:.95,tb:.1,FL:F(.04,.105,.44+.05*a,-.9),FR:F(-.04,.105,.44-.05*a,-.9),HL:F(.055,-.10,0,-.4),HR:F(-.055,-.10,0,-.4),ear:.5});return p},
  swipe(t,o){const p=base(),u=o.u??0,k=Math.sin(Math.min(1,u)*Math.PI);p.FR=F(-.03+.10*Math.sin(u*6.28)*k,.13+.12*k,.15*k,-1.1*k);p.hp=-.12*k;p.cr=.12*k;p.px=.12;p.ear=.2;p.hz-=.015*k;return p},
  up(){const p=base();Object.assign(p,{hy:.25,hp:-.5,nx:.5,px:-.15,ta:-.5,tb:.05,FL:F(.036,.20,.24,.9),FR:F(-.036,.17,.22,.9),HL:F(.042,-.37,.02,1.3),HR:F(-.042,-.35,.0,1.3)});return p},
  down(){const p=base();Object.assign(p,{hy:.27,hp:.34,cx:-.1,nx:-.2,px:.1,ta:.85,tb:.18,FL:F(.045,.17,.02,-.2),FR:F(-.045,.155,.0,-.2),HL:F(.045,-.16,.16,.5),HR:F(-.045,-.18,.15,.5)});return p},
  eat(t){const p=base();Object.assign(p,{hy:.232,hp:.42,sx:.1,cx:.12,nx:.62,px:.98+.07*Math.sin(t*9),ta:-.35,FL:F(.052,.115),FR:F(-.052,.10),ear:.1});return p},
  belly(t){const p=base();Object.assign(p,{limp:.7,hy:.066,hr:2.55,cr:.1,sy:.15,nx:-.1,ny:.2,px:-.1,py:.75,pr:1.5,ta:.1,tb:.1,ts:.5*Math.sin(t*2.5),FL:F(.09,.10+.02*Math.sin(t*3),.17,2.2),FR:F(.02,.11,.19+.02*Math.sin(t*3.4),2.2),HL:F(.10,-.15,.17,.6),HR:F(.03,-.17,.2+.015*Math.sin(t*2.7),.6),lid:.75});return p},
  shake(t){const p=base(),s=Math.sin(t*32);p.hr=.16*s;p.cr=-.32*s;p.pr=.5*Math.sin(t*32+1);p.lid=1;p.ear=.6;p.hy-=.015;return p},
  rub(t){const p=base(),s=Math.sin(t*2.4);p.hy+=.012;p.cr=.14;p.ny=.28*s;p.py=.4*s;p.pr=.35;p.ta=1.15;p.tb=.22;p.ts=.2*Math.sin(t*3);p.lid=.8;return p}
};
const flip=p=>{for(const k of['hx','hw','hr','sy','sr','cy','cr','ny','py','pr','ts'])p[k]=-p[k];for(const[a,b]of[['FL','FR'],['HL','HR']]){const t=p[a];p[a]=p[b];p[b]=t;p[a][0]*=-1;p[b][0]*=-1}return p};
const keys=Object.keys(base()),E=new T.Euler,q=new T.Quaternion,to=new T.Vector3,off=new T.Vector3,pole=new T.Vector3,lq=new T.Quaternion;
const HEAD=1.09;
export class Cat{
  constructor(o={}){
    const coat=o.coat||'siamese';this.group=new T.Group;this.B=bones(J);this.group.add(this.B.root);this.rig=new Rig(J,this.B);
    const g=body(coat,o.fine!==false),sk=new T.Skeleton(Object.keys(J).map(k=>this.B[k]));this.group.updateMatrixWorld(true);sk.calculateInverses();this.meshes=[];
    const gs=body(coat,false),mk=(m,G=g)=>{const s=new T.SkinnedMesh(G,m);s.bind(sk,new T.Matrix4);s.bindMode='attached';s.frustumCulled=false;this.group.add(s);this.meshes.push(s);return s};
    const b=mk(baseM);b.castShadow=b.receiveShadow=true;this.shells=shellSet(o.shells||Q.shells).map((m,i,a)=>{const s=mk(m,gs);s.renderOrder=i-a.length;s.receiveShadow=true;s.layers.set(1);return s});
    this.eye=eyeMat(...({siamese:['#1f62b0','#5aa2de'],orange:['#c98a1c','#e8c65a'],tuxedo:['#7f9f2c','#cfd86a'],grey:['#c77f22','#f0b64a']})[coat]);
    const lidM=new T.MeshStandardMaterial({color:{siamese:'#1d1411',orange:'#a9632a',tuxedo:'#101012',grey:'#4d545f'}[coat],roughness:.8,side:T.DoubleSide});this.lids=[];
    for(const s of[1,-1]){const e=new T.Mesh(eyeG,this.eye),h=new T.Group;h.position.set(.0206*s,.3452-J.head[1],.2215-J.head[2]);h.rotation.set(.05,.36*s,0);h.add(e);const u=new T.Mesh(lidG,lidM),l=new T.Mesh(lidG,lidM);const tilt=new T.Group;tilt.rotation.z=.30*s;tilt.add(u,l);h.add(tilt);this.B.head.add(h);this.lids.push([u,l])}
    const w=new T.Mesh(whiskG,new T.MeshBasicMaterial({color:'#e8e4dc',side:T.DoubleSide,transparent:true,opacity:.8}));w.layers.set(1);this.B.head.add(w);this.whisk=w;
    this.mouth=new T.Mesh(new T.SphereGeometry(.0085,14,10),new T.MeshStandardMaterial({color:'#8d3a3f',roughness:.4}));this.mouth.position.set(0,.3125-J.head[1],.2455-J.head[2]);this.B.head.add(this.mouth);
    this.B.head.scale.setScalar(HEAD);this.cur=POSE.stand(0);this.name='stand';this.t=Math.random()*20;this.blink=2;this.lookX=this.lookY=0;this.lx=this.ly=0;this.phase=0;this.meow=0;this.lid=0;this.squash=0;
  }
  pose(n,o){this.name=n;this.o=o}
  update(dt,o={}){
    this.t+=dt;const f=POSE[this.name],n=f(this.t,{...o,phase:this.phase,...this.o}),k=1-Math.exp(-dt*(o.rate||({move:16,swipe:22,up:14,down:9,crouch:12,shake:20}[this.name]||6.5))),p=this.cur;
    for(const a of keys)if(Array.isArray(p[a]))for(let i=0;i<4;i++)p[a][i]+=(n[a][i]-p[a][i])*k;else p[a]+=(n[a]-p[a])*k;
    this.lx+=(this.lookX-this.lx)*Math.min(1,dt*7);this.ly+=(this.lookY-this.ly)*Math.min(1,dt*7);
    const R=this.rig,s=this.squash;this.squash*=Math.exp(-dt*9);
    this.B.root.position.set(0,0,0);R.p.root.set(0,0,0);R.q.root.identity();
    this.B.hips.position.set(p.hx,p.hy-s*.07,p.hz);R.p.hips.copy(this.B.hips.position);R.q.hips.setFromEuler(E.set(p.hp,p.hw,p.hr,'YXZ'));this.B.hips.quaternion.copy(R.q.hips);
    R.rel('spine',p.sx,p.sy,p.sr);R.rel('chest',p.cx+s*.2,p.cy,p.cr);R.rel('neck',p.nx+this.ly*.35,p.ny+this.lx*.4,0);
    R.abs('head',q.setFromEuler(E.set(p.px+this.ly,p.py+this.lx,p.pr,'YXZ')));
    const tw=Math.sin(this.t*7)*Math.max(0,Math.sin(this.t*.9)-.93)*4;R.rel('earL',-p.ear*.9,tw-p.ear*.5,-p.ear*.6);R.rel('earR',-p.ear*.9,p.ear*.5,p.ear*.6);
    R.rel('tail1',p.ta,p.ts*.6,0);for(let i=2;i<5;i++)R.rel('tail'+i,p.tb*(1+.3*i),p.ts*.9,0);
    for(const d of['L','R'])for(const[key,u,l,e]of[['F'+d,'arm'+d,'fore'+d,'hand'+d],['H'+d,'thigh'+d,'shin'+d,'foot'+d]]){const a=p[key],h=key[0]==='F';
      q.setFromEuler(E.set(a[3],0,0));off.copy(h?REST.hand:REST.foot).applyQuaternion(q);to.set(a[0],a[1]+.0135,a[2]).sub(off);const Qf=q.clone();
      pole.set(0,h?-.15:.25,h?-1:1).applyQuaternion(R.q[h?'chest':'hips']);R.limb(u,l,e,to,Qf,pole);
      if(p.limp>.02){lq.copy(R.q[l]).multiply(q.setFromEuler(E.set(h?1.28:.62,0,0)));Qf.slerp(lq,p.limp);off.copy(h?REST.hand:REST.foot).applyQuaternion(Qf);to.set(a[0],a[1]+.0135,a[2]).sub(off);R.limb(u,l,e,to,Qf,pole)}}
    this.blink-=dt;if(this.blink<-.16)this.blink=1.5+Math.random()*5;const L=Math.max(p.lid,this.lid,this.blink<0?1-Math.abs(this.blink+.08)/.08:0);
    for(const[u,l]of this.lids){u.rotation.x=-.62+L*.98;l.rotation.x=Math.PI+.72-L*.52}
    const m=Math.max(this.meow,p.mouth);this.mouth.scale.set(.75+.15*m,.05+.95*m,.6);this.mouth.position.y=.3135-J.head[1]-.006*m;
    const pu=this.eye.userData;pu.uPup.value+=((o.pupil??(.18+.8*env.night))-pu.uPup.value)*Math.min(1,dt*2);pu.uShine.value=env.night*.5*(o.shine??0);
  }
  headHidden(h){this.B.head.scale.setScalar(h?.001:HEAD)}
  fur(on){this.shells.forEach(s=>s.visible=on)}
}
