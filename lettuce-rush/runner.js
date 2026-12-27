// Builds the skinned runner from hero.js and poses him.
import * as T from 'three';
import D from './hero.js';
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
function smooth(g,p){
  g.computeVertexNormals();const n=g.attributes.normal,m=new Map();
  const key=i=>p[i*3].toFixed(3)+p[i*3+1].toFixed(3)+p[i*3+2].toFixed(3);
  for(let i=0;i<n.count;i++){const k=key(i),a=m.get(k)||[0,0,0];a[0]+=n.getX(i);a[1]+=n.getY(i);a[2]+=n.getZ(i);m.set(k,a)}
  for(let i=0;i<n.count;i++){const a=m.get(key(i)),l=Math.hypot(...a)||1;n.setXYZ(i,a[0]/l,a[1]/l,a[2]/l)}
}
// One textured mesh from packed arrays; normals are averaged across texture seams.
async function part(d,skinned,mat0){
  const g=new T.BufferGeometry();
  const p=Float32Array.from(new Int16Array(bytes(d.p)),v=>v/10000);
  const uv=Float32Array.from(new Uint16Array(bytes(d.uv)),v=>v/65535);
  g.setAttribute('position',new T.BufferAttribute(p,3));
  g.setAttribute('uv',new T.BufferAttribute(uv,2));
  if(skinned){
    g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(bytes(d.si)),4));
    g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(bytes(d.sw)),4,true));
  }
  g.setIndex(new T.BufferAttribute(new Uint16Array(bytes(d.f)),1));
  if(d.c){
    const lin=v=>{v/=255;return v<.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)};
    g.setAttribute('color',new T.BufferAttribute(Float32Array.from(new Uint8Array(bytes(d.c)),lin),3));
  }
  if(d.n)g.setAttribute('normal',new T.BufferAttribute(new Int8Array(bytes(d.n)),3,true));
  else smooth(g,p);
  if(mat0)return skinned?new T.SkinnedMesh(g,mat0):new T.Mesh(g,mat0);
  const tex=await new T.TextureLoader().loadAsync(d.tex);
  tex.flipY=false;tex.colorSpace=d.c?T.NoColorSpace:T.SRGBColorSpace;tex.anisotropy=4;
  const mat=new T.MeshStandardMaterial({map:tex,vertexColors:!!d.c,roughness:d.c?.86:.62,metalness:0});
  return skinned?new T.SkinnedMesh(g,mat):new T.Mesh(g,mat);
}
// ghost: pass a material to get a plain silhouette of the same runner
export async function makeRunner(ghost,prep=m=>m){
  const mesh=await part(D,true,ghost),head=await part(D.head,false,ghost);
  if(!ghost){prep(mesh.material,'body');prep(head.material,'head')}
  const bones=D.bones.map(([name])=>{const b=new T.Bone();b.name=name;return b}),B={};
  D.bones.forEach(([name,par,at],i)=>{
    const b=bones[i],q=par<0?[0,0,0]:D.bones[par][2];
    b.position.set(at[0]-q[0],at[1]-q[1],at[2]-q[2]);
    (par<0?mesh:bones[par]).add(b);B[name]=b;
  });
  mesh.updateMatrixWorld(true);
  mesh.bind(new T.Skeleton(bones));mesh.frustumCulled=false;mesh.castShadow=!ghost;
  const hb=D.bones.find(b=>b[0]=='head')[2];head.position.set(-hb[0],-hb[1],-hb[2]);head.castShadow=!ghost;B.head.add(head);
  const hipY=B.pel.position.y,o=new T.Group();o.add(mesh);
  const rest=()=>{for(const b of bones)b.rotation.set(0,0,0);B.pel.position.y=hipY};
  return {group:o,B,
    idle(t){rest();const s=Math.sin(t*2);B.chest.rotation.x=.03*s;B.head.rotation.set(.02*s,.12*Math.sin(t*.7),0);
      B.uaL.rotation.set(-.1,0,-.05);B.uaR.rotation.set(-.1,0,.05);B.faL.rotation.x=B.faR.rotation.x=-.25},
    run(ph,lean=0){rest();
      const s=Math.sin(ph),c=Math.cos(ph);
      const leg=(a,th,sh,ft)=>{const u=Math.sin(a);B[th].rotation.x=-.25-u*.75;B[sh].rotation.x=.35+.95*Math.max(0,Math.sin(a-1.75+Math.PI/2+.35));B[ft].rotation.x=-.1+.35*Math.max(0,-u)};
      leg(ph,'thL','shiL','ftL');leg(ph+Math.PI,'thR','shiR','ftR');
      B.pel.position.y=hipY-.05+.05*Math.abs(c);B.pel.rotation.set(.12,.12*s,lean);
      B.spine.rotation.set(.06,-.1*s,0);B.chest.rotation.set(.04,-.16*s,0);B.head.rotation.set(-.16,.14*s,0);
      B.uaL.rotation.set(.15+s*.8,0,-.14);B.uaR.rotation.set(.15-s*.8,0,.14);
      B.faL.rotation.x=-1.25+.3*s;B.faR.rotation.x=-1.25-.3*s},
    jump(k){rest();const u=Math.sin(k*Math.PI);
      B.thL.rotation.x=-.4-u*.9;B.shiL.rotation.x=.5+u*.9;B.thR.rotation.x=.1-u*.2;B.shiR.rotation.x=.4+u*.7;
      B.uaL.rotation.set(-.6-u,0,.5*u);B.uaR.rotation.set(-.6-u,0,-.5*u);B.faL.rotation.x=B.faR.rotation.x=-.7;B.spine.rotation.x=.12;B.head.rotation.x=-.1},
    // stands holding a lettuce in both hands; happy adds a bounce
    hold(t,happy){rest();const h=happy?Math.abs(Math.sin(t*5)):0,q=Math.sin(t*2);B.pel.position.y=hipY-.05+.05*h;
      B.thL.rotation.x=B.thR.rotation.x=-.2*(1-h);B.shiL.rotation.x=B.shiR.rotation.x=.4*(1-h);B.ftL.rotation.x=B.ftR.rotation.x=-.2*(1-h);
      B.chest.rotation.x=.02*q;B.head.rotation.set(.03*q,.14*Math.sin(t*.9),0);
      B.uaL.rotation.set(-.35,0,-.18);B.uaR.rotation.set(-.35,0,.18);B.faL.rotation.set(-1.15,0,-.3);B.faR.rotation.set(-1.15,0,.3)}
  };
}
