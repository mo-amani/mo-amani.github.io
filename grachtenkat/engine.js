// Renderer, sky, sun, water and film look.
import * as T from 'three';
const qs=new URLSearchParams(location.search);
export const touch=matchMedia('(pointer:coarse)').matches;
export const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const Q={level:qs.get('q')||(touch?'low':'high')};
Object.assign(Q,{low:{shells:7,shadow:1024,mirror:false,ao:false,dpr:1.3,grass:.3,leaf:.5,msaa:2,tex:512},
  high:{shells:13,shadow:2048,mirror:true,ao:true,dpr:1.5,grass:1,leaf:1,msaa:4,tex:1024}}[Q.level==='low'?'low':'high']);

// The flat: everything inside this box gets less sky light, more so away from the windows.
export const HOME={x0:-3.85,x1:3.85,y0:-.05,y1:3.15,z0:-9.75,z1:-.3};
T.ShaderChunk.aomap_fragment+=`
#ifdef STANDARD
{ vec3 wp=cameraPosition+(-vViewPosition)*mat3(viewMatrix);
  vec3 a=step(vec3(${(HOME.x0-.05).toFixed(2)},${HOME.y0.toFixed(2)},${(HOME.z0-.05).toFixed(2)}),wp)*step(wp,vec3(${(HOME.x1+.05).toFixed(2)},${HOME.y1.toFixed(2)},${(HOME.z1+.05).toFixed(2)}));
  float k=a.x*a.y*a.z, near=max(exp((wp.z-(${HOME.z1.toFixed(2)}))*.34),.75*exp((${HOME.z0.toFixed(2)}-wp.z)*.5));
  vec3 amb=mix(vec3(1.),(.55+.95*near)*vec3(1.14,1.,.82),k);
  reflectedLight.indirectDiffuse*=amb; reflectedLight.indirectSpecular*=mix(vec3(1.),amb*.7,k); }
#endif
`;

export const renderer=new T.WebGLRenderer({canvas:document.getElementById('c'),antialias:false,powerPreference:'high-performance',stencil:false});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.NoToneMapping;renderer.info.autoReset=false;
export const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.03,420);
camera.layers.enable(1);                                  // layer 1: too fine to show in the water mirror
scene.fog=new T.FogExp2('#cfe0ea',.0075);
export const env={time:8.7,sun:new T.Vector3(.3,.6,.6),night:0,rain:0,wet:0,uTime:{value:0}};

// ---------- sky
const skyU={uSun:{value:new T.Vector3(0,1,0)},uTop:{value:new T.Color},uHor:{value:new T.Color},uGlow:{value:new T.Color},uCloud:{value:new T.Color},uShade:{value:new T.Color},uNight:{value:0},uCover:{value:.5},uTime:env.uTime,uDisk:{value:1}};
const skyM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:skyU,
  vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader:`varying vec3 d;uniform vec3 uSun,uTop,uHor,uGlow,uCloud,uShade;uniform float uNight,uCover,uTime,uDisk;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
  void main(){vec3 v=normalize(d);float y=max(v.y,0.),s=max(dot(v,uSun),0.);
    vec3 c=mix(uHor,uTop,pow(smoothstep(0.,.75,y),.55));
    c+=uGlow*(pow(s,7.)*.45+pow(s,60.)*.5)*(1.-.4*y);
    if(v.y>.015){vec2 p=v.xz/(v.y+.12);p=p*.9+vec2(uTime*.006,0.);float a=fbm(p),b=fbm(p+uSun.xz*.22);
      float cov=smoothstep(1.-uCover,1.-uCover+.32,a+.12)*smoothstep(.015,.16,v.y);
      vec3 cl=mix(uCloud,uShade,clamp((a-b)*-2.4+.35+a*.5,0.,1.))+uGlow*pow(s,10.)*.7;c=mix(c,cl,cov*.92);
      c+=(1.-cov)*uNight*step(.9975,h(floor(v.xz/(v.y+.4)*190.)))*vec3(.8,.9,1.)*smoothstep(.05,.3,v.y);}
    c+=uDisk*uGlow*smoothstep(.9994,.9998,dot(v,uSun))*30.*(1.-uNight*.8);
    if(v.y<0.)c=mix(uHor*.8,uHor*.32,smoothstep(0.,-.25,v.y));
    gl_FragColor=vec4(c,1.);}`});
const sky=new T.Mesh(new T.SphereGeometry(300,48,32),skyM);sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
const envScene=new T.Scene();envScene.add(new T.Mesh(sky.geometry,skyM));
const pm=new T.PMREMGenerator(renderer);let envRT=null,envKey='';
export const sun=new T.DirectionalLight('#fff',3);sun.castShadow=true;sun.shadow.mapSize.set(Q.shadow,Q.shadow);sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;
scene.add(sun,sun.target);
export const hemi=new T.HemisphereLight('#fff','#887',1);scene.add(hemi);
// hour, top, horizon, sun, sun strength, sky light, cloud, cloud shade
const K=[[0,'#050b1c','#0e1a30','#8fb0ff',.32,.2,'#18233a','#0a1020'],[5.2,'#0b1632','#2b3554','#9db4ff',.3,.24,'#2c3650','#151c30'],[6.4,'#3b6197','#f0b08a','#ffb27a',1.7,.62,'#ffd2b8','#8e7f98'],
 [8.5,'#3f7fc0','#c4dcea','#ffe3bd',3.4,.95,'#ffffff','#b4c2d2'],[13,'#2f74bd','#bfdcec','#fff2dc',4.2,1.05,'#ffffff','#b7c5d4'],[17,'#3a78b8','#d6dcd8','#ffdca8',3.9,.98,'#fff6e8','#b3bccb'],
 [19.4,'#3d6296','#f6b98a','#ffa860',2.9,.72,'#ffd0a8','#8d7f9c'],[20.6,'#2a3d70','#e08a72','#ff8450',1.2,.46,'#d99a92','#574f74'],[21.6,'#0c1736','#33375a','#8fa8ff',.3,.26,'#2e3654','#171d34'],[24,'#050b1c','#0e1a30','#8fb0ff',.32,.2,'#18233a','#0a1020']]
 .map(k=>k.map(v=>typeof v==='string'?new T.Color(v):v));
const C=new T.Color,grey=new T.Color('#8b98a4');
export function setTime(h,dt=0){
  env.time=h=(h+24)%24;let i=0;while(K[i+1][0]<h)i++;const a=K[i],b=K[i+1],f=(h-a[0])/(b[0]-a[0]),L=(o,n)=>o.copy(a[n]).lerp(b[n],f);
  const day=h>5.8&&h<21,u=day?(h-5.8)/15.2:((h<6?h+24:h)-21)/8.8,el=Math.sin(u*Math.PI),az=(u-.5)*2.5;
  env.sun.set(-Math.sin(az)*Math.cos(el*.92),Math.max(.06,Math.sin(el*.92)),Math.cos(az)*Math.cos(el*.92)).normalize();
  env.night=T.MathUtils.smoothstep(h,19.9,21.3)+(1-T.MathUtils.smoothstep(h,5.2,6.8));
  const r=env.rain;
  L(skyU.uTop.value,1).lerp(C.copy(grey).multiplyScalar(.55*(1-env.night*.9)),r*.8);L(skyU.uHor.value,2).lerp(C.copy(grey).multiplyScalar(1-env.night*.88),r*.8);
  L(skyU.uGlow.value,3).multiplyScalar((env.night>.6?.12:1)*(1-r*.92));L(skyU.uCloud.value,6).lerp(C.copy(grey).multiplyScalar(1-env.night*.85),r*.7);L(skyU.uShade.value,7).multiplyScalar(1-.35*r);
  skyU.uNight.value=env.night;skyU.uCover.value=.52+.4*r;skyU.uSun.value.copy(env.sun);
  L(sun.color,3);sun.intensity=(a[4]+(b[4]-a[4])*f)*(1-.86*r);
  hemi.intensity=(a[5]+(b[5]-a[5])*f)*.62;hemi.color.copy(skyU.uHor.value).lerp(skyU.uTop.value,.35).lerp(C.set('#fff'),.25*(1-env.night));hemi.groundColor.copy(sun.color).lerp(C.set('#6d6257'),.6).multiplyScalar(.55*(1-env.night*.8));
  scene.fog.color.copy(skyU.uHor.value).multiplyScalar(.95);scene.fog.density=.0062+.009*r;
  const key=Math.round(h*3)+'|'+Math.round(r*4);
  if(key!==envKey){envKey=key;skyU.uDisk.value=0;const n=pm.fromScene(envScene,.02,1,1000);skyU.uDisk.value=1;scene.environment=n.texture;envRT?.dispose();envRT=n}
}
const sc=new T.Vector3;
export function aimSun(p,r){                                // keep the shadow map tight round the player, snapped to texels
  const s=sun.shadow.camera;if(s.right!==r){s.left=s.bottom=-r;s.right=s.top=r;s.near=1;s.far=130;s.updateProjectionMatrix()}
  const t=2*r/Q.shadow*4;sc.set(Math.round(p.x/t)*t,Math.round(p.y/t)*t,Math.round(p.z/t)*t);
  sun.target.position.copy(sc);sun.position.copy(sc).addScaledVector(env.sun,65);
}

// ---------- canal water with a real mirror image
export const WATER=-1.25;
const mirrorRT=new T.WebGLRenderTarget(Q.mirror?1024:4,Q.mirror?512:4,{type:T.HalfFloatType,samples:Q.mirror?2:0}),mCam=new T.PerspectiveCamera,mMat=new T.Matrix4;
const waterU=T.UniformsUtils.merge([T.UniformsLib.fog,{uTime:{value:0},uMir:{value:null},uM:{value:mMat},uSun:{value:env.sun},uSunC:{value:new T.Color},uSky:{value:new T.Color},uDeep:{value:new T.Color('#16241d')},uHas:{value:Q.mirror?1:0},uRain:{value:0},uL:{value:1}}]);
waterU.uTime=env.uTime;waterU.uMir.value=mirrorRT.texture;waterU.uM.value=mMat;waterU.uSun.value=env.sun;
const waterM=new T.ShaderMaterial({fog:true,uniforms:waterU,
  vertexShader:`#include <fog_pars_vertex>
  uniform mat4 uM;varying vec4 vM;varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vM=uM*w;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
  }`,
  fragmentShader:`#include <fog_pars_fragment>
  uniform sampler2D uMir;uniform vec3 uSun,uSunC,uSky,uDeep;uniform float uTime,uHas,uRain,uL;varying vec4 vM;varying vec3 vW;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float w(vec2 p){float t=uTime;return n(p*vec2(.55,1.1)+vec2(t*.22,t*.11))*.62+n(p*vec2(1.5,2.6)-vec2(t*.3,-t*.2))*.17+n(p*vec2(3.6,5.6)+vec2(-t*.4,t*.5))*.035+uRain*.16*n(p*17.+t*4.);}
  void main(){vec3 V=cameraPosition-vW;float D=length(V);V/=D;vec2 p=vW.xz;float e=.06,a=w(p);
    vec3 N=normalize(vec3((a-w(p+vec2(e,0.)))/e*.15,1.,(a-w(p+vec2(0.,e)))/e*.15));N=normalize(mix(N,vec3(0.,1.,0.),smoothstep(12.,90.,D)*.7));
    float F=.03+.97*pow(1.-max(dot(N,V),0.),4.2);
    vec3 r=uSky;if(uHas>.5){vec2 uv=vM.xy/vM.w+N.xz*vec2(.11,.16);r=texture2D(uMir,clamp(uv,.002,.998)).rgb;}
    vec3 H=normalize(uSun+V);float sp=pow(max(dot(N,H),0.),380.)*9.;
    vec3 c=mix(uDeep*uL*(1.+a*.7),r,clamp(F*1.05+.08,0.,1.))+uSunC*sp;
    gl_FragColor=vec4(c,1.);
    #include <fog_fragment>
  }`});
export const water=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),waterM);water.layers.set(1);scene.add(water);
const v1=new T.Vector3,v2=new T.Vector3,pl=new T.Plane,v4=new T.Vector4,q4=new T.Vector4,rot=new T.Matrix4;
export function mirror(){
  waterU.uSunC.value.copy(sun.color).multiplyScalar(sun.intensity*.5);waterU.uSky.value.copy(skyU.uHor.value).lerp(skyU.uTop.value,.4);waterU.uL.value=.25+hemi.intensity;waterU.uRain.value=env.rain;
  if(!Q.mirror||!water.visible)return;
  camera.updateMatrixWorld();const p=v1.setFromMatrixPosition(camera.matrixWorld);if(p.y<WATER)return;
  rot.extractRotation(camera.matrixWorld);v2.set(0,0,-1).applyMatrix4(rot).add(p);
  mCam.position.set(p.x,2*WATER-p.y,p.z);mCam.up.set(0,1,0).applyMatrix4(rot);mCam.up.y*=-1;mCam.lookAt(v2.x,2*WATER-v2.y,v2.z);
  mCam.far=camera.far;mCam.near=camera.near;mCam.updateMatrixWorld();mCam.projectionMatrix.copy(camera.projectionMatrix);
  mMat.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(mCam.projectionMatrix).multiply(mCam.matrixWorldInverse);
  pl.setFromNormalAndCoplanarPoint(v2.set(0,1,0),v1.set(0,WATER+.02,0)).applyMatrix4(mCam.matrixWorldInverse);
  v4.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const P=mCam.projectionMatrix,e=P.elements;
  q4.set((Math.sign(v4.x)+e[8])/e[0],(Math.sign(v4.y)+e[9])/e[5],-1,(1+e[10])/e[14]);v4.multiplyScalar(2/v4.dot(q4));e[2]=v4.x;e[6]=v4.y;e[10]=v4.z+1;e[14]=v4.w;
  mCam.projectionMatrixInverse.copy(P).invert();
  const nu=renderer.shadowMap.needsUpdate;renderer.shadowMap.needsUpdate=false;renderer.setRenderTarget(mirrorRT);renderer.clear();renderer.render(scene,mCam);renderer.shadowMap.needsUpdate=nu;
}

// ---------- film look: contact shade, bloom, cat eyes, grade
const tri=new T.BufferGeometry();tri.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
const fs=new T.Mesh(tri),fsS=new T.Scene,fsC=new T.Camera;fs.frustumCulled=false;fsS.add(fs);
const pass=(f,u)=>new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position,1.);}',fragmentShader:'varying vec2 v;'+f});
const rt=(o={})=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false,...o});
const main=rt({depthBuffer:true,samples:Q.msaa});main.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType);
const aoRT=rt({type:T.UnsignedByteType}),mips=Array.from({length:6},()=>rt()),ups=Array.from({length:5},()=>rt());
const aoM=pass(`uniform sampler2D tD;uniform mat4 uI,uP;uniform vec2 uR;
  vec3 P(vec2 u){vec4 p=uI*vec4(vec3(u,texture2D(tD,u).x)*2.-1.,1.);return p.xyz/p.w;}
  float h(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  void main(){float d=texture2D(tD,v).x;if(d>.99999){gl_FragColor=vec4(1.);return;}
    vec3 p=P(v);vec2 t=1./uR;vec3 a=P(v+vec2(t.x,0.))-p,b=p-P(v-vec2(t.x,0.)),c=P(v+vec2(0.,t.y))-p,e=p-P(v-vec2(0.,t.y));
    vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));
    float rad=clamp(-p.z*.10,.05,.5),o=0.,ph=h(gl_FragCoord.xy)*6.283;
    for(int i=0;i<12;i++){float f=(float(i)+.5)/12.,g=float(i)*2.39996+ph;vec2 u=v+vec2(cos(g)*uP[0][0],sin(g)*uP[1][1])*rad*sqrt(f)/(-p.z)*.5;
      vec3 q=P(u)-p;float l=dot(q,q);o+=max(0.,dot(q,n)-.012*-p.z*.6-.002)/(l+.0015)*smoothstep(rad*rad*2.2,0.,l);}
    float ao=clamp(1.-o*rad*.23,0.,1.);gl_FragColor=vec4(mix(ao,1.,smoothstep(25.,60.,-p.z)));}`,
  {tD:{value:main.depthTexture},uI:{value:camera.projectionMatrixInverse},uP:{value:camera.projectionMatrix},uR:{value:new T.Vector2}});
const downM=pass(`uniform sampler2D t;uniform vec2 r;uniform float f;void main(){vec3 c=texture2D(t,v).rgb*4.;c+=texture2D(t,v+r).rgb+texture2D(t,v-r).rgb+texture2D(t,v+vec2(r.x,-r.y)).rgb+texture2D(t,v-vec2(r.x,-r.y)).rgb;c/=8.;
  if(f>.5){c=min(c,vec3(14.));float l=max(c.r,max(c.g,c.b));c*=max(l-1.05,0.)/max(l,.001);}gl_FragColor=vec4(c,1.);}`,{t:{value:null},r:{value:new T.Vector2},f:{value:0}});
const upM=pass(`uniform sampler2D t,b;uniform vec2 r;void main(){vec3 c=texture2D(t,v+vec2(r.x*2.,0.)).rgb+texture2D(t,v-vec2(r.x*2.,0.)).rgb+texture2D(t,v+vec2(0.,r.y*2.)).rgb+texture2D(t,v-vec2(0.,r.y*2.)).rgb;
  c+=2.*(texture2D(t,v+r).rgb+texture2D(t,v-r).rgb+texture2D(t,v+vec2(r.x,-r.y)).rgb+texture2D(t,v-vec2(r.x,-r.y)).rgb);gl_FragColor=vec4(c/12.+texture2D(b,v).rgb,1.);}`,{t:{value:null},b:{value:null},r:{value:new T.Vector2}});
export const look={cat:{value:0},lid:{value:0},iris:{value:0},expo:{value:1},focus:{value:0}};
const outM=pass(`uniform sampler2D t,b,a,b2;uniform vec2 r;uniform float cat,lid,iris,expo,ao,time,asp,focus;
  vec3 aces(vec3 c){c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;vec3 x=c*(c+.0245786)-.000090537,y=c*(.983729*c+.432951)+.238081;c=x/y;
    return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec2 u=v-.5;float q=dot(u,u);vec2 w=v+u*q*cat*-.10,s=u*q*(.004+.007*cat);
    vec3 c=vec3(texture2D(t,w-s).r,texture2D(t,w).g,texture2D(t,w+s).b);
    if(ao>.5){vec2 x=r*2.;float o=(texture2D(a,w).r*2.+texture2D(a,w+x).r+texture2D(a,w-x).r+texture2D(a,w+vec2(x.x,-x.y)).r+texture2D(a,w-vec2(x.x,-x.y)).r+texture2D(a,w+vec2(x.x,0.)*1.6).r+texture2D(a,w-vec2(0.,x.y)*1.6).r)/8.;c*=mix(vec3(o),vec3(1.),.12+.25*smoothstep(.6,3.,dot(c,vec3(.33))));}
    c+=texture2D(b,w).rgb*.075;
    float l=dot(c,vec3(.2126,.7152,.0722));
    vec3 k=vec3(dot(c,vec3(.5,.46,.04)),dot(c,vec3(.36,.6,.04)),dot(c,vec3(.04,.16,.84)));
    c=mix(c,k,cat*.62);c*=1.+cat*1.1*exp(-l*9.);                   // two-colour vision, better in the dark
    c=aces(c*expo*1.28);
    c=pow(c,vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.16);
    c*=1.-q*(.55+.75*cat);
    float e=abs(u.x)*2.,open=mix(2.4,-.05,lid)*(1.-e*e*.42);c*=smoothstep(open+.09,open-.12,abs(u.y)*2.);       // eyelids
    if(iris>.001){vec2 z=vec2(u.x*asp,u.y);float R=mix(1.25,.0,iris);float sl=length(z/vec2(mix(.32,1.,1.-iris),1.));float m=smoothstep(R+.02,R-.02,sl),an=atan(z.y,z.x);
      vec3 ir=mix(vec3(.10,.27,.46),vec3(.45,.72,.92),.5+.5*sin(an*34.+sin(an*7.)*3.))*smoothstep(R+.5,R,sl);c=mix(ir,c,m);}
    c+=(h(v*917.+time)-.5)*.018;gl_FragColor=vec4(c,1.);}`,
  {t:{value:main.texture},b:{value:ups[0].texture},b2:{value:null},a:{value:aoRT.texture},r:{value:new T.Vector2},ao:{value:Q.ao?1:0},time:env.uTime,asp:{value:1},...look});
const run=(m,o)=>{fs.material=m;renderer.setRenderTarget(o);renderer.render(fsS,fsC)};
let W=4,H=4;export let dpr=Math.min(devicePixelRatio||1,Q.dpr);
export function resize(){
  renderer.setPixelRatio(dpr);renderer.setSize(innerWidth,innerHeight,false);W=Math.floor(innerWidth*dpr);H=Math.floor(innerHeight*dpr);
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();main.setSize(W,H);aoRT.setSize(W>>1,H>>1);
  mips.forEach((m,i)=>m.setSize(Math.max(2,W>>i+1),Math.max(2,H>>i+1)));ups.forEach((m,i)=>m.setSize(mips[i].width,mips[i].height));
  if(Q.mirror)mirrorRT.setSize(W>>1,H>>1);outM.uniforms.asp.value=camera.aspect;
}
addEventListener('resize',resize);
export function slower(){                                   // called when frames run long
  if(dpr>.85){dpr=Math.max(.85,dpr*.82);resize();return true}
  if(Q.mirror){Q.mirror=false;waterU.uHas.value=0;return true}
  if(Q.ao){Q.ao=false;outM.uniforms.ao.value=0;return true}
  if(main.samples){main.samples=0;main.dispose();return true}
  if(every<4){every=4;return true}
  return false;
}
let every=2,tick=0,jump=true;export const freshShadow=()=>{jump=true};
export function draw(){
  renderer.info.reset();
  renderer.shadowMap.autoUpdate=false;if(++tick%every===1||jump){renderer.shadowMap.needsUpdate=true;jump=false}          // shadows at half rate
  renderer.setRenderTarget(main);renderer.clear();renderer.render(scene,camera);
  if(Q.ao){aoM.uniforms.uR.value.set(W>>1,H>>1);run(aoM,aoRT)}
  let src=main.texture,sw=W,sh=H;downM.uniforms.f.value=1;
  for(const m of mips){downM.uniforms.t.value=src;downM.uniforms.r.value.set(1/sw,1/sh);run(downM,m);src=m.texture;sw=m.width;sh=m.height;downM.uniforms.f.value=0}
  let b=mips[5];for(let i=4;i>=0;i--){upM.uniforms.t.value=b.texture;upM.uniforms.b.value=mips[i].texture;upM.uniforms.r.value.set(1/b.width,1/b.height);run(upM,ups[i]);b=ups[i]}
  outM.uniforms.r.value.set(2/W,2/H);run(outM,null);
}
