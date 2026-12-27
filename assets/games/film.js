// The rendering engine shared by the 3D games: high-dynamic-range frame, bounced light and contact shade,
// sun shafts, lens blur, bloom and a photographic (AgX) grade. Every step can be switched off on slow phones.
import * as T from 'three';
const tri=new T.BufferGeometry();tri.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
const VS='varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position,1.);}';
export const pass=(f,u)=>new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:VS,fragmentShader:'varying vec2 v;'+f});
const POS=`uniform sampler2D tD;uniform mat4 uI;float Z(vec2 u){vec4 p=uI*vec4(0.,0.,texture2D(tD,u).x*2.-1.,1.);return p.z/p.w;}
  vec3 P(vec2 u){vec4 p=uI*vec4(vec3(u,texture2D(tD,u).x)*2.-1.,1.);return p.xyz/p.w;}
  float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`;
export function makeFilm(R,cam,o={}){
  const Q={ao:true,dof:true,shafts:true,bloom:true,msaa:4,radius:.10,rmin:.05,rmax:.6,samples:12,...o};
  R.toneMapping=T.NoToneMapping;R.info.autoReset=false;
  const fs=new T.Mesh(tri),S=new T.Scene,C=new T.Camera;fs.frustumCulled=false;S.add(fs);
  const rt=(q={})=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false,...q});
  const main=rt({depthBuffer:true,samples:Q.msaa});main.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType);
  const aoA=rt(),aoB=rt(),lit=rt(),half=rt(),ray=rt(),mips=Array.from({length:6},()=>rt()),ups=Array.from({length:5},()=>rt());
  const D={value:main.depthTexture},I={value:cam.projectionMatrixInverse},PM={value:cam.projectionMatrix},t2=()=>({value:null}),v2=()=>({value:new T.Vector2});
  // contact shade (a) and one bounce of light picked up from nearby surfaces (rgb)
  const aoM=pass(POS+`uniform sampler2D t;uniform mat4 uP;uniform vec2 uR,uK;uniform float uRad;
  void main(){float d=texture2D(tD,v).x;if(d>.99999){gl_FragColor=vec4(0.,0.,0.,1.);return;}
    vec3 p=P(v);vec2 e=(p.z<-2.5?2.:1.)/uR;vec3 a=P(v+vec2(e.x,0.))-p,b=p-P(v-vec2(e.x,0.)),c=P(v+vec2(0.,e.y))-p,g=p-P(v-vec2(0.,e.y));
    vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(g.z)?c:g));
    float rad=clamp(-p.z*uRad,uK.x,uK.y),occ=0.,W=0.,ph=ign(gl_FragCoord.xy)*6.2832,j=fract(ph*3.7);vec3 B=vec3(0.);
    for(int i=0;i<SAMPLES;i++){float f=(float(i)+j)/float(SAMPLES),h=float(i)*2.39996+ph;
      vec2 u=v+vec2(cos(h)*uP[0][0],sin(h)*uP[1][1])*rad*mix(.04,1.,f*f*.5+f*.5)/(-p.z)*.5;
      if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)continue;
      vec3 q=P(u)-p;float l=length(q)+1e-4,co=max(dot(q/l,n)-.06-.006*(-p.z)-.0012*p.z*p.z,0.),w=smoothstep(rad*1.6,rad*.2,l);
      occ+=co*w;W+=1.;B+=min(texture2D(t,u).rgb,vec3(3.))*co*w;}
    W=max(W,1.);float far=smoothstep(30.,70.,-p.z);gl_FragColor=vec4(B/W*(1.-far),mix(clamp(1.-occ/W*1.9,0.,1.),1.,far));}`.replace(/SAMPLES/g,Q.samples),
    {tD:D,uI:I,uP:PM,uR:v2(),t:{value:main.texture},uRad:{value:Q.radius},uK:{value:new T.Vector2(Q.rmin,Q.rmax)}});
  const blurM=pass(POS+`uniform sampler2D t;uniform vec2 r;void main(){float z=Z(v);vec4 s=texture2D(t,v);float w=1.;
    for(int i=-3;i<=3;i++){if(i==0)continue;vec2 u=v+r*float(i);float k=exp(-float(i*i)*.12)*exp(-abs(Z(u)-z)/(.02+.012*-z));s+=texture2D(t,u)*k;w+=k;}gl_FragColor=s/w;}`,{tD:D,uI:I,t:t2(),r:v2()});
  // light streaming past things that stand in front of the sun
  const rayM=pass(`uniform sampler2D t,tD;uniform vec3 uSun;float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  void main(){vec3 s=vec3(0.);vec2 d=(uSun.xy-v)/28.*.8,u=v+d*ign(gl_FragCoord.xy);float k=1.;for(int i=0;i<28;i++){if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.&&texture2D(tD,u).x>.99999)s+=min(texture2D(t,u).rgb,vec3(4.))*k*exp(-dot(u-uSun.xy,u-uSun.xy)*7.);u+=d;k*=.965;}gl_FragColor=vec4(s/28.*uSun.z,1.);}`,{t:{value:main.texture},tD:D,uSun:{value:new T.Vector3}});
  const litM=pass(`uniform sampler2D t,a,s;uniform vec4 on;uniform float uAO,uGI;void main(){vec3 c=texture2D(t,v).rgb;
    if(on.x>.5){vec4 q=texture2D(a,v);float l=max(c.r,max(c.g,c.b));float o=pow(q.a,uAO);o=mix(o,1.,smoothstep(1.4,5.,l));vec3 al=c/(l+.35);
      c=c*mix(vec3(o),pow(vec3(o),vec3(1.)-al*.55),.8)+q.rgb*al*uGI;}
    if(on.y>.5)c+=texture2D(s,v).rgb;gl_FragColor=vec4(c,1.);}`,{t:{value:main.texture},a:{value:aoA.texture},s:{value:ray.texture},on:{value:new T.Vector4},uAO:{value:o.aoPower??1.25},uGI:{value:o.gi??1.6}});
  const COC=`uniform vec3 uF;float coc(float z){return clamp(abs(-z-uF.x)/max(-z,.05)*uF.y-uF.z,0.,1.);}`;
  const dofM=pass(POS+COC+`uniform sampler2D t;uniform vec2 r;void main(){float z=Z(v),k=coc(z);vec3 s=texture2D(t,v).rgb;float w=1.,ph=ign(gl_FragCoord.xy)*6.2832;
    for(int i=0;i<26;i++){float f=sqrt((float(i)+.5)/26.),h=float(i)*2.39996+ph;vec2 u=v+vec2(cos(h),sin(h))*f*r*11.;float y=Z(u),q=coc(y);float m=y<z-.1?min(q,k):q;float x=smoothstep(f-.15,f+.05,m);vec3 c=min(texture2D(t,u).rgb,vec3(9.));s+=c*x;w+=x;}gl_FragColor=vec4(s/w,1.);}`,{tD:D,uI:I,uF:{value:new T.Vector3(3,0,0)},t:{value:lit.texture},r:v2()});
  const downM=pass(`uniform sampler2D t;uniform vec2 r;uniform float f;void main(){vec3 c=texture2D(t,v).rgb*4.;c+=texture2D(t,v+r).rgb+texture2D(t,v-r).rgb+texture2D(t,v+vec2(r.x,-r.y)).rgb+texture2D(t,v-vec2(r.x,-r.y)).rgb;c/=8.;
    if(f>0.){c=min(c,vec3(16.));float l=max(c.r,max(c.g,c.b));c*=max(l-f,0.)/max(l,.001);}gl_FragColor=vec4(c,1.);}`,{t:t2(),r:v2(),f:{value:0}});
  const upM=pass(`uniform sampler2D t,b;uniform vec2 r;void main(){vec3 c=texture2D(t,v+vec2(r.x*2.,0.)).rgb+texture2D(t,v-vec2(r.x*2.,0.)).rgb+texture2D(t,v+vec2(0.,r.y*2.)).rgb+texture2D(t,v-vec2(0.,r.y*2.)).rgb;
    c+=2.*(texture2D(t,v+r).rgb+texture2D(t,v-r).rgb+texture2D(t,v+vec2(r.x,-r.y)).rgb+texture2D(t,v-vec2(r.x,-r.y)).rgb);gl_FragColor=vec4(c/12.+texture2D(b,v).rgb,1.);}`,{t:t2(),b:t2(),r:v2()});
  const G={decl:'',uv:'',hdr:'',ldr:'',...(o.glsl||{})};
  const U={expo:{value:1},bloom:{value:o.bloomAmt??.05},sat:{value:o.sat??1.18},con:{value:o.con??1.18},vig:{value:o.vig??.5},tint:{value:new T.Vector3(1,1,1)},time:{value:0},asp:{value:1},...(o.uniforms||{})};
  const outM=pass(POS+COC+`uniform sampler2D t,b,h;uniform vec2 r;uniform vec4 on;uniform vec3 tint;uniform float expo,bloom,sat,con,vig,time,asp;${G.decl}
  vec3 agx(vec3 c){c=mat3(.842479,.0423282,.0423757,.0784336,.8784686,.0784336,.0792237,.0791661,.879143)*max(c,vec3(1e-6));c=clamp((log2(c)+12.47393)/16.5,0.,1.);vec3 x=c*c,y=x*x;
    c=15.5*y*x-40.14*y*c+31.96*y-6.868*x*c+.4298*x+.1191*c-.00232;float l=dot(c,vec3(.2126,.7152,.0722));c=pow(max(c,0.),vec3(con));c=mix(vec3(pow(l,con)),c,sat);
    return clamp(mat3(1.196879,-.0528969,-.0529716,-.0980209,1.1519031,-.0980435,-.0990297,-.0989612,1.1510737)*c,0.,1.);}
  float gr(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec2 u=v-.5;float q=dot(u,u);vec2 w=v,s=u*q*.0035;${G.uv}
    vec3 c=vec3(texture2D(t,w-s).r,texture2D(t,w).g,texture2D(t,w+s).b);
    if(on.z>.5)c=mix(c,texture2D(h,w).rgb,smoothstep(.02,.22,coc(Z(w))));
    if(on.w>.5)c+=texture2D(b,w).rgb*bloom;
    ${G.hdr}
    c*=tint*expo*(1.-q*vig);c=agx(c);
    ${G.ldr}
    c+=(gr(v*917.+time)-.5)*.02;gl_FragColor=vec4(c,1.);}`,{t:{value:lit.texture},b:{value:ups[0].texture},h:{value:half.texture},tD:D,uI:I,uF:dofM.uniforms.uF,r:v2(),on:litM.uniforms.on,...U});
  const run=(m,q)=>{fs.material=m;R.setRenderTarget(q);R.render(S,C)};
  let W=4,H=4,dof=false;
  const F={Q,main,U,ao:litM.uniforms.uAO,gi:litM.uniforms.uGI,sun:rayM.uniforms.uSun.value,get size(){return[W,H]},
    focus(d,a,dead=.02){dof=a>0;dofM.uniforms.uF.value.set(d,a,dead)},
    resize(w,h){W=Math.max(4,Math.floor(w));H=Math.max(4,Math.floor(h));main.setSize(W,H);lit.setSize(W,H);for(const m of[aoA,aoB,half])m.setSize(W>>1,H>>1);ray.setSize(W>>2,H>>2);
      mips.forEach((m,i)=>m.setSize(Math.max(2,W>>i+1),Math.max(2,H>>i+1)));ups.forEach((m,i)=>m.setSize(mips[i].width,mips[i].height));U.asp.value=W/H},
    msaa(n){main.samples=n;main.dispose()},
    draw(scene){
      const au=R.autoClear;R.autoClear=true;R.setRenderTarget(main);R.render(scene,cam);const on=litM.uniforms.on.value;on.set(Q.ao?1:0,Q.shafts&&F.sun.z>.001?1:0,Q.dof&&dof?1:0,Q.bloom?1:0);
      if(on.x){aoM.uniforms.uR.value.set(W>>1,H>>1);run(aoM,aoA);blurM.uniforms.t.value=aoA.texture;blurM.uniforms.r.value.set(2/W,0);run(blurM,aoB);blurM.uniforms.t.value=aoB.texture;blurM.uniforms.r.value.set(0,2/H);run(blurM,aoA)}
      if(on.y)run(rayM,ray);
      run(litM,lit);
      if(on.z){dofM.uniforms.r.value.set(H/W/540,1/540);run(dofM,half)}
      if(on.w){let src=lit.texture,sw=W,sh=H;downM.uniforms.f.value=o.bloomFrom??1.1;for(const m of mips){downM.uniforms.t.value=src;downM.uniforms.r.value.set(1/sw,1/sh);run(downM,m);src=m.texture;sw=m.width;sh=m.height;downM.uniforms.f.value=0}
        let b=mips[5];for(let i=4;i>=0;i--){upM.uniforms.t.value=b.texture;upM.uniforms.b.value=mips[i].texture;upM.uniforms.r.value.set(1/b.width,1/b.height);run(upM,ups[i]);b=ups[i]}}
      run(outM,null);R.autoClear=au;
    }};
  return F;
}
