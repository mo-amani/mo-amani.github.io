// The vegetables, sculpted leaf by leaf. Order as VEG in share.js. Each stands on y=0, about 1.2 units across.
import * as T from 'three';
import {rng,sm} from './tex.js';
const C=s=>new T.Color(s),tmp=new T.Color;
class Mesh_{constructor(){this.P=[];this.N=[];this.C=[];this.U=[];this.I=[];this.n=0}
  add(g,col,mx){if(mx)g.applyMatrix4(mx);if(!g.attributes.normal)g.computeVertexNormals();const p=g.attributes.position,q=g.attributes.normal,u=g.attributes.uv,k=g.attributes.color,v=new T.Vector3,n=new T.Vector3;
    for(let i=0;i<p.count;i++){this.P.push(p.getX(i),p.getY(i),p.getZ(i));this.N.push(q.getX(i),q.getY(i),q.getZ(i));if(u&&g.userData.leaf)this.U.push(u.getX(i),u.getY(i));else this.U.push(2.02,.02);
      if(k)this.C.push(k.getX(i),k.getY(i),k.getZ(i));else if(typeof col==='function'){col(tmp,v.fromBufferAttribute(p,i),n.fromBufferAttribute(q,i));this.C.push(tmp.r,tmp.g,tmp.b)}else{tmp.set(col);this.C.push(tmp.r,tmp.g,tmp.b)}}
    if(g.index)for(const i of g.index.array)this.I.push(i+this.n);else for(let i=0;i<p.count;i++)this.I.push(i+this.n);this.n+=p.count;return this}
  done(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.P,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.N,3));g.setAttribute('color',new T.Float32BufferAttribute(this.C,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.U,2));g.setIndex(this.I);g.userData.leaf=1;return g}}
const lathe=(p,n)=>new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),n);
const spline=(p,n)=>new T.SplineCurve(p.map(q=>new T.Vector2(...q))).getPoints(n).map(q=>[Math.max(0,q.x),q.y]);
const warp=(g,f)=>{const p=g.attributes.position,v=new T.Vector3;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);f(v);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();seam(g);return g};
function seam(g){                                            // share normals where a surface closes on itself
  const p=g.attributes.position,n=g.attributes.normal,m=new Map;for(let i=0;i<p.count;i++){const k=p.getX(i).toFixed(4)+p.getY(i).toFixed(4)+p.getZ(i).toFixed(4),a=m.get(k);if(a){a[0]+=n.getX(i);a[1]+=n.getY(i);a[2]+=n.getZ(i);a[3].push(i)}else m.set(k,[n.getX(i),n.getY(i),n.getZ(i),[i]])}
  for(const a of m.values())if(a[3].length>1){const l=Math.hypot(a[0],a[1],a[2])||1;for(const i of a[3])n.setXYZ(i,a[0]/l,a[1]/l,a[2]/l)}}
// one leaf: rises, bows outward, cups along its rib and ruffles at the edge
function leaf(o,nu,nv){
  const P=[],U=[],K=[],I=[],{len,wid,rise,bow,cup,ruf,seed,th}=o,r=rng(seed*7919|0),f1=5+r()*4,f2=9+r()*6,p1=r()*6,p2=r()*6,ct=Math.cos(th),st=Math.sin(th),a=C(o.heart),b=C(o.tip);
  for(let v=0;v<=nv;v++)for(let u=0;u<=nu;u++){const t=v/nv,s=u/nu*2-1,e=Math.abs(s);
    const ang=rise-bow*Math.pow(t,1.25);                    // walk along the bent midrib
    let R=o.r0,Y=o.y0;for(let k=0;k<6;k++){const q=(k+.5)/6*t,an=rise-bow*Math.pow(q,1.25);R+=Math.cos(an)*len*t/6;Y+=Math.sin(an)*len*t/6}
    const w=wid*Math.pow(Math.max(0,Math.sin(Math.min(1,.09+t*.91)*Math.PI*(o.round||.80))),o.blunt||.75)*(1+.07*Math.sin(t*23+p1)*e);
    const edge=Math.pow(Math.max(e,t*t*.9),2.2),wave=ruf*edge*(Math.sin((s*2.2+t*3)*f1*.5+p1)*.65+Math.sin((s*3-t*4)*f2*.42+p2)*.45);
    const nx=-Math.sin(ang),ny=Math.cos(ang),h=cup*w*s*s+wave;const x=s*w*(1-.16*cup*s*s),R2=R+nx*h,Y2=Y+ny*h;
    P.push(ct*R2-st*x,Math.max(.0,Y2),st*R2+ct*x);U.push(u/nu,t);
    tmp.copy(a).lerp(b,sm(o.fade??.05,1,t*.72+e*.30*t));const d=o.dark??.42;tmp.multiplyScalar(d+(1-d)*sm(0,.62,t));K.push(tmp.r,tmp.g,tmp.b)}
  for(let v=0;v<nv;v++)for(let u=0;u<nu;u++){const q=v*(nu+1)+u;I.push(q,q+nu+1,q+1,q+1,q+nu+1,q+nu+2)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setIndex(I);g.computeVertexNormals();g.userData.leaf=1;return g}
const GRID=[[12,12],[6,7],[4,4],[2,3]];                      // in your hands, near, middle, far
function lettuce(q,m=new Mesh_,k=1){
  const [nu,nv]=GRID[q],n=k===1?[32,24,16,10][q]:[10,9,7,6][q],r=rng(5);
  for(let i=0;i<n;i++){const t=k===1?i/(n-1):.75+.25*i/n,th=i*2.39996+r()*.3;                                  // t: 0 heart, 1 outer leaves
    m.add(leaf({th,seed:i+3,len:(.46+.52*t)*(.92+.16*r())*k,wid:(.24+.21*t)*k,r0:.02+.05*t,y0:.03+.03*(1-t),rise:1.50-.62*t-.18*r(),bow:-.55+1.45*t+.2*r(),cup:.75-.55*t,ruf:(.050+.062*t)*k,round:.955,blunt:.62,
      heart:'#d9ea8c',tip:t<.35?'#b4d85a':t<.7?'#7fb636':'#4f8f22',dark:.30+.25*(1-t)},nu,nv))}
  return m;
}
const sepal=(m,n,y,r,len,w,down,c,q)=>{for(let i=0;i<n;i++)m.add(leaf({th:i/n*6.283+.2,seed:i+40,len,wid:w,r0:r,y0:y,rise:.25,bow:down,cup:.5,ruf:.01,round:.98,heart:c,tip:c,dark:.75},[4,3,2,2][q],[8,5,3,2][q]))};
const stem=(m,pts,r,c,q)=>m.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),[10,6,4,2][q],r,[12,8,6,4][q]),c);
const SEG=[[64,44],[22,14],[12,8],[8,5]];
function tomato(q,m=new Mesh_){const[a,b]=SEG[q],red=C('#c81407'),deep=C('#8f0a05'),or=C('#e2581a'),gr=C('#9a8a22');
  const g=warp(new T.SphereGeometry(.60,a,b),v=>{const th=Math.atan2(v.z,v.x),h=Math.hypot(v.x,v.z)/.60,k=1+(.030*Math.cos(th*6+.6)+.018*Math.cos(th*3+2))*sm(.1,.9,h);v.x*=k;v.z*=k;const t=v.y/.6;v.y=v.y*.80+.49;if(t>0)v.y-=.13*Math.exp(-h*h*11);else v.y+=.05*Math.exp(-h*h*14)});
  m.add(g,(c,p)=>{const h=Math.hypot(p.x,p.z),n=.5+.5*Math.sin(p.x*9+Math.sin(p.z*7)*2);c.copy(red).lerp(deep,.45*n*sm(.6,.1,p.y));c.lerp(or,.8*sm(.34,.06,h)*sm(.7,.95,p.y));c.lerp(gr,.7*sm(.17,.03,h)*sm(.7,.9,p.y))});
  sepal(m,6,.865,.03,.40,.055,1.15,'#4a7d28',q);stem(m,[[0,.83,0],[.02,.95,0],[.07,1.07,.02]],.032,'#4f7a2c',q);return m}
function carrot(q,m=new Mesh_){const p=[[0,0]];for(let i=1;i<=30;i++){const t=i/30;p.push([.345*Math.pow(t,.55)*(1-.10*sm(.9,1,t))+.010*Math.sin(i*2.3)*Math.sin(i*.9+1),t*1.0])}p.push([.22,1.045],[.10,1.05],[0,1.03]);
  const o=C('#e0640e'),d=C('#a83e08'),l=C('#f08a2c');m.add(warp(lathe(p,SEG[q][0]),v=>{const a=Math.atan2(v.z,v.x),k=1+.018*Math.sin(a*3+v.y*9)+.012*Math.sin(a*7-v.y*17);v.x*=k;v.z*=k;const b=(1-v.y)*(1-v.y);v.x+=.06*b}),
    (c,v)=>{const ring=Math.pow(.5+.5*Math.sin(v.y*62+Math.sin(Math.atan2(v.z,v.x)*2+v.y*20)*1.4),6);c.copy(o).lerp(l,.35+.35*Math.sin(v.y*11));c.lerp(d,ring*.55);c.lerp(C('#6f7a1e'),sm(.965,1.03,v.y)*.75)});
  const r=rng(8),n=[10,6,5,3][q];for(let i=0;i<n;i++){const th=i*2.4,tilt=.12+.42*(i/n),L=.62+.25*r(),pt=t=>[Math.cos(th)*(.05+Math.sin(tilt)*L*t*(1+.6*t)),1.02+Math.cos(tilt)*L*t-.12*t*t,Math.sin(th)*(.05+Math.sin(tilt)*L*t*(1+.6*t))];stem(m,[pt(0),pt(.5),pt(1)],.014,'#6d9a3a',q);
    const k=[13,4,2,1][q];for(let j=0;j<k;j++)for(const s of[-1,1]){const t=.32+.68*j/k,b=pt(t),l=.20*(1.15-t*.75);const g=leaf({th:0,seed:i*9+j,len:l*(q>1?1.7:1),wid:l*(q>1?.7:.34),r0:0,y0:0,rise:.5,bow:.6,cup:.3,ruf:.02,round:.95,heart:'#5c9630',tip:'#3d7a22',dark:.8},2,3);g.applyMatrix4(new T.Matrix4().makeRotationY(-th+s*1.05+.2*r()).setPosition(b[0],b[1],b[2]));m.add(g)}}
  return m}
function aubergine(q,m=new Mesh_){const pr=spline([[0,0],[.20,.02],[.37,.13],[.445,.32],[.43,.52],[.345,.74],[.255,.92],[.19,1.05],[.09,1.12],[0,1.13]],[44,16,9,6][q]),a=C('#1a0626'),b=C('#3b0f4e'),g=C('#5a7a3a');
  m.add(warp(lathe(pr,SEG[q][0]),v=>{v.x+=.05*Math.sin(v.y*2.6);v.z+=.012*Math.sin(v.y*6)}),(c,v)=>{c.copy(a).lerp(b,sm(.75,1.05,v.y)*.9+.15*Math.sin(v.x*8+v.y*5));c.lerp(g,.35*sm(1.0,1.08,v.y))});
  const ox=.05*Math.sin(1.08*2.6);const mm=new Mesh_;sepal(mm,6,1.115,.02,.34,.13,1.9,'#55803a',q);const G=mm.done();G.translate(ox,0,0);m.add(G);stem(m,[[ox,1.08,0],[ox+.01,1.22,0],[ox+.07,1.36,.02]],.052,'#5f8a3f',q);return m}
function chilli(q,m=new Mesh_){for(const[turn,h,c1,c2]of[[.2,1,'#c40d0b','#7e0606'],[2.3,.92,'#d4200c','#8a0b06'],[4.4,.96,'#b60a10','#700409']]){const A=C(c1),B=C(c2),pr=spline([[0,0],[.022,.05],[.07,.25],[.115,.5],[.15,.78],[.158,.95],[.13,1.03],[.05,1.06],[0,1.06]],[36,14,8,5][q]);
    const f=v=>{const t=1-v.y/1.1,a=Math.atan2(v.z,v.x),k=1+.05*Math.sin(a*3+v.y*8)+.03*Math.sin(v.y*26+a);v.x*=k;v.z*=k;v.x+=.36*t*t;v.z+=.05*Math.sin(v.y*5);v.y*=h;v.x+=.14};
    m.add(warp(lathe(pr,Math.round(SEG[q][0]*.7)),f).rotateY(turn),(c,v)=>c.copy(A).lerp(B,.6*sm(.5,0,v.y)+.2*Math.sin(v.y*14)));const cap=lathe([[.150,.97],[.135,1.05],[.05,1.10],[0,1.10]],Math.round(SEG[q][0]*.6));m.add(warp(cap,f).rotateY(turn),'#4d7c2a');
    const g=new T.TubeGeometry(new T.CatmullRomCurve3([[0,1.07,0],[.01,1.2,0],[.06,1.34,.02]].map(p=>new T.Vector3(...p))),6,.026,8);m.add(warp(g,f).rotateY(turn),'#5a8a34')}return m}
function broccoli(q,m=new Mesh_){const r=rng(4),pale=C('#9dba6a'),d=C('#1f4d20'),e=C('#4c8a34');stem(m,[[0,0,0],[.01,.3,0],[0,.66,0]],.17,'#a3bd74',q);
  const F=[[0,1.02,0,.34]];const st=q<2;for(let i=0;i<6;i++){const a=i/6*6.283;F.push([Math.cos(a)*.31,.93+.03*(i%2),Math.sin(a)*.31,.25])}for(let i=0;i<9;i++){const a=i/9*6.283+.3;F.push([Math.cos(a)*.50,.74+.05*(i%2),Math.sin(a)*.50,.20])}
  for(const[x,y,z,R]of F){if(st)stem(m,[[x*.12,.38,z*.12],[x*.55,.56,z*.55],[x,y-R*.3,z]],.062,'#9dba6a',Math.min(3,q+1));
    m.add(warp(new T.SphereGeometry(R,[28,12,7,5][q],[20,8,5,3][q]),v=>{const k=1+.10*Math.sin(v.x*31+x*9)*Math.sin(v.y*29+y*5)*Math.sin(v.z*33+z*7)+.05*Math.sin(v.x*63)*Math.sin(v.z*59)*Math.sin(v.y*61);v.multiplyScalar(k);v.y*=.80;v.x+=x;v.y+=y;v.z+=z}),(c,v)=>{const g=.5+.5*Math.sin(v.x*70)*Math.sin(v.y*66)*Math.sin(v.z*72);c.copy(d).lerp(e,.25+.55*g*sm(y-R*.5,y+R*.8,v.y))});
    const nb=[120,0,0,0][q];for(let i=0;i<nb;i++){const a=i*2.39996,h=1-1.25*(i+.5)/nb,s=Math.sqrt(Math.max(0,1-h*h)),b=R*.075*(q?1.7:1);const g=new T.IcosahedronGeometry(b,q?0:1).translate(x+Math.cos(a)*s*R*1.02,y+h*R*.82,z+Math.sin(a)*s*R*1.02);const k=r();m.add(g,(c)=>c.copy(d).lerp(e,.35+.65*k*sm(-.4,.9,h)))}}
  return m}
const MAKE=[lettuce,tomato,carrot,aubergine,chilli,broccoli],made={};
export const vegGeo=(i,q)=>made[i+'p'+q]||=MAKE[i](q).done();                                     // on its own
export const shelfGeo=(i,q)=>i===0?vegGeo(0,q):made[i+'s'+q]||=(()=>{const m=new Mesh_;lettuce(Math.min(3,q+1),m,.98);const g=MAKE[i](q).done().clone();g.translate(0,.10,0);m.add(g);return m.done()})();
// how each one takes the light: roughness, clear skin, light shining through
export const SKIN=[{r:1,coat:.12,thru:1},{r:.42,coat:.9,thru:.12},{r:.9,coat:.1,thru:.1},{r:.35,coat:1,thru:0},{r:.4,coat:.9,thru:.1},{r:1.2,coat:0,thru:.25}];
