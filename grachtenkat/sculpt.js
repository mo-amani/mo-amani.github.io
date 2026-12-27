// Turns soft shapes (capsules, eggs) into one smooth skin with bones. Used for cats and people.
import * as T from 'three';
export const ell=(c,r,o)=>({c,r,...o}),cap=(a,b,ra,rb,o)=>({a,b,ra,rb,...o});
export function dist(q,x,y,z){
  if(q.r){const a=(x-q.c[0])/q.r[0],b=(y-q.c[1])/q.r[1],c=(z-q.c[2])/q.r[2],k=Math.sqrt(a*a+b*b+c*c),d=a/q.r[0],e=b/q.r[1],f=c/q.r[2],m=Math.sqrt(d*d+e*e+f*f);return m<1e-6?-Math.min(...q.r):k*(k-1)/m}
  const ax=q.a[0],ay=q.a[1],az=q.a[2],bx=q.b[0]-ax,by=q.b[1]-ay,bz=q.b[2]-az,px=x-ax,py=y-ay,pz=z-az,t=Math.max(0,Math.min(1,(px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz||1)));
  return Math.hypot(px-bx*t,py-by*t,pz-bz*t)-(q.ra+(q.rb-q.ra)*t);
}
export function field(P){return(x,y,z)=>{let d=9;for(const q of P){const e=dist(q,x,y,z),k=q.k||.015;if(q.cut){const h=Math.max(k-Math.abs(d+e),0)/k;d=Math.max(d,-e)+h*h*k*.25;continue}const h=Math.max(k-Math.abs(d-e),0)/k;d=Math.min(d,e)-h*h*k*.25}return d}}
export const axis=(...s)=>{const o=[];for(let i=0;i<s.length-2;i+=2){const a=s[i],st=s[i+1],b=s[i+2],n=Math.max(1,Math.round((b-a)/st));for(let j=0;j<n;j++)o.push(a+(b-a)*j/n)}o.push(s[s.length-1]);return o};
export function nets(f,X,Y,Z){
  const nx=X.length,ny=Y.length,nz=Z.length,V=new Float32Array(nx*ny*nz),id=(i,j,k)=>i+nx*(j+ny*k),ix=new Int32Array(nx*ny*nz).fill(-1),P=[],I=[];
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)V[id(i,j,k)]=f(X[i],Y[j],Z[k]);
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let n=0,x=0,y=0,z=0,m=0;
    for(let c=0;c<8;c++)if(V[id(i+(c&1),j+(c>>1&1),k+(c>>2))]<0)m++;if(m===0||m===8)continue;
    for(let c=0;c<8;c++)for(let a=0;a<3;a++){if(c>>a&1)continue;const e=c|1<<a,p=[i+(c&1),j+(c>>1&1),k+(c>>2)],q=[i+(e&1),j+(e>>1&1),k+(e>>2)],u=V[id(...p)],v=V[id(...q)];if(u<0===v<0)continue;const t=u/(u-v);x+=X[p[0]]+(X[q[0]]-X[p[0]])*t;y+=Y[p[1]]+(Y[q[1]]-Y[p[1]])*t;z+=Z[p[2]]+(Z[q[2]]-Z[p[2]])*t;n++}
    ix[id(i,j,k)]=P.length/3;P.push(x/n,y/n,z/n)}
  const N=new Float32Array(P.length),e=.0012;
  for(let i=0;i<P.length;i+=3){for(let s=0;s<2;s++){const x=P[i],y=P[i+1],z=P[i+2];let a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),c=f(x,y,z+e)-f(x,y,z-e);const l=Math.hypot(a,b,c)||1;a/=l;b/=l;c/=l;const d=f(x,y,z)*.9;P[i]-=a*d;P[i+1]-=b*d;P[i+2]-=c*d;N[i]=a;N[i+1]=b;N[i+2]=c}}
  const quad=(a,b,c,d)=>{if(a<0||b<0||c<0||d<0)return;const g=(i,m)=>P[i*3+m],u=[0,1,2].map(m=>g(b,m)-g(a,m)),v=[0,1,2].map(m=>g(c,m)-g(a,m)),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],s=n[0]*N[a*3]+n[1]*N[a*3+1]+n[2]*N[a*3+2];s>0?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=V[id(i,j,k)]<0;
    if(s!==V[id(i+1,j,k)]<0)quad(ix[id(i,j-1,k-1)],ix[id(i,j,k-1)],ix[id(i,j,k)],ix[id(i,j-1,k)]);
    if(s!==V[id(i,j+1,k)]<0)quad(ix[id(i-1,j,k-1)],ix[id(i,j,k-1)],ix[id(i,j,k)],ix[id(i-1,j,k)]);
    if(s!==V[id(i,j,k+1)]<0)quad(ix[id(i-1,j-1,k)],ix[id(i,j-1,k)],ix[id(i,j,k)],ix[id(i-1,j,k)])}
  return{P,N,I};
}
// joints: {name:[x,y,z,parent]}; every shape names its bone, or 'spine' to share between the spine joints along z (or y)
export function skin(prims,J,X,Y,Z,paint,o={}){
  const m=nets(field(prims),X,Y,Z),names=Object.keys(J),n=m.P.length/3,C=new Float32Array(n*3),F=new Float32Array(n),si=new Uint16Array(n*4),sw=new Float32Array(n*4),ax=o.axis??2,col=new T.Color,sp=o.spine,fall=o.fall||.008,W=new Float64Array(names.length);
  for(let i=0;i<n;i++){const p=[m.P[i*3],m.P[i*3+1],m.P[i*3+2]];W.fill(0);let bd=9,bp=null;
    for(const q of prims){if(q.cut)continue;const d=dist(q,...p);if(d<bd-(q.pri||0)){bd=d;bp=q}const w=Math.exp(-Math.max(d,0)/fall);if(w<.004)continue;
      if(q.bone==='spine'){let k=0;while(k<sp.length-2&&p[ax]>J[sp[k+1]][ax])k++;const a=J[sp[k]][ax],b=J[sp[k+1]][ax],t=Math.max(0,Math.min(1,(p[ax]-a)/(b-a))),s=t*t*(3-2*t);W[names.indexOf(sp[k])]=Math.max(W[names.indexOf(sp[k])],w*(1-s));W[names.indexOf(sp[k+1])]=Math.max(W[names.indexOf(sp[k+1])],w*s)}
      else{const b=names.indexOf(q.bone);W[b]=Math.max(W[b],w)}}
    const top=[...W.keys()].sort((a,b)=>W[b]-W[a]).slice(0,4),s=top.reduce((a,b)=>a+W[b],0)||1;top.forEach((b,k)=>{si[i*4+k]=b;sw[i*4+k]=W[b]/s});
    F[i]=paint(col,p,bp,[m.N[i*3],m.N[i*3+1],m.N[i*3+2]])||0;C[i*3]=col.r;C[i*3+1]=col.g;C[i*3+2]=col.b}
  return{P:new Float32Array(m.P),N:m.N,I:m.I,C,F,si,sw,names};
}
export function geometry(d){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(d.P,3));g.setAttribute('normal',new T.BufferAttribute(d.N,3));g.setAttribute('color',new T.BufferAttribute(d.C,3));g.setAttribute('fur',new T.BufferAttribute(d.F,1));g.setAttribute('skinIndex',new T.BufferAttribute(d.si,4));g.setAttribute('skinWeight',new T.BufferAttribute(d.sw,4));g.setIndex(d.I);return g}
export function bones(J){const B={};for(const[k,j]of Object.entries(J)){const b=B[k]=new T.Bone;b.name=k;const p=j[3]?J[j[3]]:[0,0,0];b.position.set(j[0]-p[0],j[1]-p[1],j[2]-p[2]);if(j[3])B[j[3]].add(b)}return B}

// ---------- posing helpers, all in the creature's own space
const a=new T.Vector3,b=new T.Vector3,c=new T.Vector3,q=new T.Quaternion,qi=new T.Quaternion;
export class Rig{
  constructor(J,B){this.J=J;this.B=B;this.p={};this.q={};for(const k in J){this.p[k]=new T.Vector3;this.q[k]=new T.Quaternion}this.par=k=>J[k][3];this.off={};for(const k in J){const p=J[k][3]?J[J[k][3]]:[0,0,0];this.off[k]=new T.Vector3(J[k][0]-p[0],J[k][1]-p[1],J[k][2]-p[2])}}
  rel(k,x,y,z){const P=this.par(k);this.B[k].quaternion.setFromEuler(E.set(x,y,z,'YXZ'));this.q[k].copy(this.q[P]).multiply(this.B[k].quaternion);this.p[k].copy(this.off[k]).applyQuaternion(this.q[P]).add(this.p[P])}
  abs(k,Q){const P=this.par(k);this.q[k].copy(Q);this.B[k].quaternion.copy(qi.copy(this.q[P]).invert()).multiply(Q);this.p[k].copy(this.off[k]).applyQuaternion(this.q[P]).add(this.p[P])}
  aim(k,child,dir){const P=this.par(k);a.copy(this.off[child]).normalize().applyQuaternion(this.q[P]);q.setFromUnitVectors(a,dir).multiply(this.q[P]);this.abs(k,q)}
  // upper, lower, end: end is placed at `to` with orientation Q; pole says which way the joint bends
  limb(u,l,e,to,Q,pole){const P=this.par(u),S=b.copy(this.off[u]).applyQuaternion(this.q[P]).add(this.p[P]);const A=this.off[l].length(),L=this.off[e].length();let d=c.copy(to).sub(S);let r=d.length();const m=(A+L)*.995;if(r>m){d.multiplyScalar(m/r);r=m}r=Math.max(r,Math.abs(A-L)+.004);d.normalize();
    const cs=Math.max(-1,Math.min(1,(A*A+r*r-L*L)/(2*A*r))),sn=Math.sqrt(1-cs*cs),pp=v1.copy(pole).addScaledVector(d,-pole.dot(d)).normalize();
    const k=v2.copy(S).addScaledVector(d,A*cs).addScaledVector(pp,A*sn),end=v3.copy(S).addScaledVector(d,r);
    const d1=v4.copy(k).sub(S).normalize().clone(),d2=v5.copy(end).sub(k).normalize().clone();this.aim(u,l,d1);this.aim(l,e,d2);this.abs(e,Q)}
}
const E=new T.Euler,v1=new T.Vector3,v2=new T.Vector3,v3=new T.Vector3,v4=new T.Vector3,v5=new T.Vector3;
