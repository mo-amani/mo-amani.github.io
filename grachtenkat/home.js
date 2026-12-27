// The ground-floor flat: a sunny canal room with the sofa from the photo, and a kitchen on the garden side.
import * as T from 'three';
import {scene,HOME} from './engine.js?v=12';
import {Batch,M,mtx,rbox,pillow,tube,lathe,bar,label,solid,solidAt,rng} from './kit.js?v=12';
export const home=new T.Group,things=[],spots={};scene.add(home);
const R=rng(11);
export function wall(b,mat,color,pts,t,holes,mx){          // flat outline with real openings
  const s=new T.Shape(pts.map(p=>new T.Vector2(...p)));for(const[x,y,w,h]of holes){const q=new T.Path;q.moveTo(x,y);q.lineTo(x,y+h);q.lineTo(x+w,y+h);q.lineTo(x+w,y);q.closePath();s.holes.push(q)}
  b.add(mat,new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:false}).translate(0,0,-t),color,mx);
}
const rect=(x0,x1,y0,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
// a small thing a paw can push off a table
export function thing(name,g,mat,color,x,y,z,r,h,o={}){const m=new T.Mesh(g,typeof mat==='string'?new T.MeshStandardMaterial({color,roughness:o.rough??.3,metalness:o.metal||0,...(o.map?{map:o.map}:{})}):mat);m.castShadow=m.receiveShadow=true;m.position.set(x,y,z);(o.parent||scene).add(m);const t={name,m,r,h,v:new T.Vector3,w:new T.Vector3,rest:true,y0:y,...o};things.push(t);return t}
export function buildHome(){
  const b=new Batch(100),W='#ebe4d6',{x0,x1,z0,z1}=HOME,TOP=3.15;
  b.add('floor',new T.PlaneGeometry(x1-x0,z1-z0).rotateX(-Math.PI/2),'#fff',mtx(0,.004,(z0+z1)/2));
  b.box('plaster',x1-x0,.1,z1-z0,0,TOP,(z0+z1)/2,'#f4f0e6');for(let i=0;i<8;i++)b.box('wood',x1-x0,.16,.14,0,TOP-.16,z1-.7-i*1.15,'#6d4a30');
  // side walls, then front and back with openings
  b.box('plaster',.1,TOP,z1-z0,x0-.05,0,(z0+z1)/2,'#dfe3da');b.box('plaster',.1,TOP,z1-z0,x1+.05,0,(z0+z1)/2,W);
  wall(b,'plaster',W,rect(x0,x1,0,TOP),.06,[[-3.2,.66,3,1.94],[2.2,0,1,2.25]],mtx(0,0,z1+.03));
  wall(b,'plaster',W,rect(x0,x1,0,TOP),.06,[[-3.3,0,1,2.2],[-.4,1.05,2.6,1.35]],mtx(0,0,z0+.03));
  for(const s of[-1,1]){b.box('plaster',2.45,TOP,.2,s*2.63,0,-5.1,W);b.box('paint',.1,2.5,.26,s*1.37,0,-5.1,'#f6f2e8')}b.box('plaster',2.9,.65,.2,0,2.5,-5.1,W);b.box('paint',2.84,.1,.26,0,2.45,-5.1,'#f6f2e8');
  for(const[a,c,z]of[[x0,2.2,z1],[3.2,x1,z1],[x0,-3.3,z0],[-2.3,x1,z0]])b.box('paint',c-a,.16,.03,(a+c)/2,0,z+(z===z1?-.045:.045),'#f6f2e8');
  for(const x of[x0,x1])b.box('paint',.03,.16,z1-z0,x+(x<0?.015:-.015),0,(z0+z1)/2,'#f6f2e8');
  // big front window
  b.box('paint',3.2,.07,.42,-1.7,.60,z1-.17,'#f3eee2');b.box('clear',3,1.94,.012,-1.7,.66,z1+.16);for(const x of[-3.2,-1.7,-.2])b.box('paint',.07,1.94,.09,x,.66,z1+.16,'#f8f5ec');for(const y of[.66,1.98,2.55])b.box('paint',3.06,.06,.09,-1.7,y,z1+.16,'#f8f5ec');
  b.box('clear',2.6,1.35,.012,.9,1.05,z0-.14);for(const x of[-.4,.9,2.2])b.box('paint',.06,1.35,.08,x,1.05,z0-.14,'#f8f5ec');for(const y of[1.05,2.35])b.box('paint',2.64,.06,.08,.9,y,z0-.14,'#f8f5ec');b.box('paint',2.7,.05,.3,.9,1.0,z0+.08,'#f3eee2');
  // curtains
  for(const[x,w]of[[-3.42,.5],[.02,.42]]){const g=new T.PlaneGeometry(w,2.45,48,6),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),y=p.getY(i);p.setZ(i,Math.sin(u*58)*.032*(1-.15*Math.sin(y*2)));}g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({color:'#c9b48e',roughness:1,side:T.DoubleSide}));m.position.set(x,1.36,z1-.1);m.castShadow=m.receiveShadow=true;home.add(m)}
  bar(b,'metal',[-3.75,2.62,z1-.1],[.4,2.62,z1-.1],.014,'#b99a5a');
  // radiator
  for(let i=0;i<16;i++)b.add('paint',rbox(.07,.42,.09,.025),'#eeeae0',mtx(-2.4+i*.085,.09,z1-.1));
  // ---- the sofa
  const S='#fff';b.add('chenille',rbox(1.0,.26,3.1,.06),S,mtx(-3.28,.07,-2.95));b.add('chenille',rbox(.85,.26,1.0,.06),S,mtx(-2.45,.07,-3.98));
  for(const z of[-1.96,-2.94])b.add('chenille',rbox(.92,.2,.97,.075,7),S,mtx(-3.24,.29,z));b.add('chenille',rbox(1.76,.2,.99,.075,7),S,mtx(-2.82,.29,-3.95));
  b.add('chenille',rbox(.24,.80,3.1,.09,7),S,mtx(-3.70,.07,-2.95));for(const z of[-1.42])b.add('chenille',rbox(1.02,.60,.22,.09,7),S,mtx(-3.28,.07,z+.03));b.add('chenille',rbox(1.02,.6,.22,.09,7),S,mtx(-3.28,.07,-4.52));
  for(const[z,w]of[[-1.98,.93],[-2.95,.95],[-3.94,.95]])b.add('chenille',pillow(w,.52,.26,.1),S,mtx(-3.5,.70,z,1.571,-.16,0));
  b.add('chenille',pillow(.98,.44,.2,.25),'#f3eee4',mtx(-3.29,.655,-2.78,1.571,-.26,.03));                    // the long grey cushion
  b.add('velvet',pillow(.52,.52,.18,.22),'#fff',mtx(-3.27,.72,-3.62,1.571,-.3,0),false);b.add('velvet',pillow(.5,.5,.18,.22),'#fff',mtx(-3.38,.74,-3.98,1.42,-.26,.1),false);
  b.add('tapestry',pillow(.5,.5,.15,.22),'#fff',mtx(-3.02,.60,-1.72,.95,-.85,.35),false);
  for(const[x,z]of[[-3.7,-1.45],[-2.85,-1.45],[-3.7,-4.5],[-2.1,-4.5],[-2.1,-3.5]])b.box('wood',.05,.08,.05,x,0,z,'#5b3b24');
  solid(-3.85,-2.78,0,.48,-4.62,-1.30,{soft:1});solid(-2.78,-1.95,0,.48,-4.46,-3.46,{soft:1});solid(-3.85,-3.56,0,.87,-4.62,-1.3,{soft:1});solid(-3.8,-2.78,0,.67,-1.50,-1.28,{soft:1,scratch:1});solid(-3.8,-2.78,0,.67,-4.62,-4.40,{soft:1});
  spots.sofa={x:-3.10,y:.482,z:-2.70,ry:Math.PI};
  // rug and coffee table
  b.add('rug',new T.BoxGeometry(2.3,.016,3.1),'#fff',mtx(-1.05,.012,-2.55),true);
  b.add('wood',new T.CylinderGeometry(.46,.44,.04,40),'#8a5a36',mtx(-1.2,.40,-2.45));for(let i=0;i<3;i++){const a=i*2.09;bar(b,'wood',[-1.2+Math.cos(a)*.18,.39,-2.45+Math.sin(a)*.18],[-1.2+Math.cos(a)*.36,0,-2.45+Math.sin(a)*.36],.018,'#6b4327')}solidAt(-1.2,.37,-2.45,.78,.78,.05);
  // tv corner and books
  b.add('wood',rbox(.42,.46,1.9,.015),'#7a5233',mtx(3.62,.06,-2.55));for(const z of[-3.1,-2.55,-2.0])b.box('wood',.01,.36,.5,3.405,.11,z,'#8c6140');solidAt(3.62,0,-2.55,.46,1.9,.52);
  b.box('gloss',.04,.72,1.25,3.74,.62,-2.55,'#07080a');solidAt(3.76,.52,-2.55,.12,1.25,.84);
  const BK=['#5e2c28','#2b3d4c','#a08a5a','#3c4a3c','#cfc6b4','#5c3f4c','#2a2a2e','#8a5a40','#5a6c74','#b9a98c','#443830','#71776e'];
  for(let k=0;k<6;k++){const y=.05+k*.42;b.box('paint',2.3,.03,.3,2.66,y,-4.85,'#efe9dc');if(k===5)break;let x=1.56;while(x<3.7){const w=.022+R()*.035,h=.2+R()*.13;if(R()<.09){x+=.12;continue}b.box('matte',w*.94,h,.17+R()*.05,x+w/2,y+.03,-4.86,BK[R()*12|0]);x+=w}}
  for(const x of[1.51,3.81])b.box('paint',.03,2.2,.3,x,0,-4.85,'#efe9dc');solid(1.5,3.85,0,2.2,-5.0,-4.7,{climb:0});
  // armchair for the human
  const A=mtx(1.75,0,-1.75,-1.15);const ac=(g,m,c)=>b.add('chenille',g,c||'#7f9a86',new T.Matrix4().multiplyMatrices(A,m));ac(rbox(.78,.3,.76,.07),mtx(0,.12,0));ac(rbox(.56,.14,.62,.06),mtx(0,.38,.05));ac(rbox(.78,.72,.2,.09),mtx(0,.3,-.32,0,-.12));for(const s of[-1,1])ac(rbox(.15,.42,.72,.07),mtx(s*.33,.2,.02));solidAt(1.72,0,-1.75,.8,.8,.5,{soft:1});solidAt(1.98,.4,-1.9,.3,.7,.62,{soft:1});
  spots.chair={x:1.70,y:.5,z:-1.73,ry:-1.15};
  // cat tree by the window
  const ct=[.95,-.95];b.add('wood',rbox(.6,.05,.55,.02),'#d9c6a4',mtx(ct[0],0,ct[1]));for(const[x,z,h]of[[-.18,-.12,1.5],[.2,.12,.95]])b.add('sisal',new T.CylinderGeometry(.048,.048,h,18),'#fff',mtx(ct[0]+x,h/2+.05,ct[1]+z));
  b.add('chenille',rbox(.42,.06,.36,.025),'#e8dfcf',mtx(ct[0]+.14,.5,ct[1]+.08));b.add('chenille',rbox(.42,.06,.36,.025),'#e8dfcf',mtx(ct[0]+.12,1.0,ct[1]+.06));b.add('chenille',lathe([[0,.02],[.2,.02],[.24,.10],[.22,.11],[.18,.05],[0,.05]],28),'#e8dfcf',mtx(ct[0]-.14,1.5,ct[1]-.08));
  solidAt(ct[0]+.14,.5,ct[1]+.08,.42,.36,.065,{see:1});solidAt(ct[0]+.12,1.0,ct[1]+.06,.42,.36,.065,{see:1});solidAt(ct[0]-.14,1.52,ct[1]-.08,.46,.46,.05,{see:1});solidAt(ct[0]-.18,0,ct[1]-.12,.1,.1,1.5,{scratch:1,climb:1,see:1});
  // cardboard box: if it fits, he sits
  const bx=[.75,-3.9];for(const[x,z,w,d,q]of[[0,.22,.5,.012,0],[0,-.22,.5,.012,0],[.25,0,.012,.44,0],[-.25,0,.012,.44,0]]){b.box('matte',w,.26,d,bx[0]+x,.01,bx[1]+z,'#b58a5a');solidAt(bx[0]+x,0,bx[1]+z,w+.01,d+.01,.27,{see:1})}b.box('matte',.5,.01,.44,bx[0],.012,bx[1],'#a67c4e');b.add('matte',new T.BoxGeometry(.5,.008,.2),'#c1966a',mtx(bx[0],.24,bx[1]+.31,0,.5));b.add('matte',new T.BoxGeometry(.2,.008,.44),'#b98e60',mtx(bx[0]+.33,.22,bx[1],0,0,-.6));spots.box={x:bx[0],y:.03,z:bx[1]};
  // lamps
  const lm=(x,y,z,g)=>{const m=new T.Mesh(g,M.lampIn);m.position.set(x,y,z);home.add(m);const l=new T.PointLight('#ffbf7d',0,7,1.6);l.position.set(x,y-.12,z);home.add(l);return l};
  M.lampIn=new T.MeshStandardMaterial({color:'#f5e3c0',emissive:'#ffb35c',emissiveIntensity:.4,side:T.DoubleSide,roughness:.9});
  b.add('iron',new T.CylinderGeometry(.14,.15,.03,28),'#2b2622',mtx(-3.45,.015,-.85));bar(b,'iron',[-3.45,0,-.85],[-3.45,1.5,-.85],.012,'#2b2622');solidAt(-3.45,0,-.85,.1,.1,1.4,{see:1});
  const l1=lm(-3.45,1.6,-.85,new T.CylinderGeometry(.12,.2,.26,28,1,true));bar(b,'iron',[1.1,2.98,-7.2],[1.1,2.0,-7.2],.006,'#222');const l2=lm(1.1,1.86,-7.2,new T.SphereGeometry(.22,28,14,0,6.284,0,1.571));spots.lights=[l1,l2];
  // pictures
  const pic=(x,y,z,ry,w,h,paint)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),label('',{w:512,h:Math.round(512*h/w),paint,rough:.5}));const X=mtx(x,y,z,ry);m.applyMatrix4(new T.Matrix4().multiplyMatrices(X,mtx(0,0,.022)));m.receiveShadow=true;home.add(m);for(const[a,c,u,v]of[[0,h/2,w+.1,.05],[0,-h/2,w+.1,.05],[w/2,0,.05,h],[-w/2,0,.05,h]])b.add('wood',new T.BoxGeometry(u,v,.04),'#6d4a2a',new T.Matrix4().multiplyMatrices(X,mtx(a,c,.02)))};
  const sky=(x,w,h,a,c)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,c);x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<70;i++){x.fillStyle=`rgba(255,250,235,${.05+R()*.09})`;x.beginPath();x.ellipse(R()*w,h*(.1+R()*.4),40+R()*90,12+R()*24,0,0,7);x.fill()}};
  pic(-3.84,1.75,-2.9,1.571,1.3,.8,(x,w,h)=>{sky(x,w,h,'#7a93a3','#e9d6ae');x.fillStyle='#5d6a3c';x.fillRect(0,h*.66,w,h);x.fillStyle='#8fa3a0';x.beginPath();x.moveTo(w*.3,h);x.quadraticCurveTo(w*.5,h*.8,w*.42,h*.66);x.lineTo(w*.5,h*.66);x.quadraticCurveTo(w*.7,h*.8,w*.75,h);x.fill();for(const[X,s]of[[.72,1],[.2,.55],[.08,.4]]){x.save();x.translate(w*X,h*.67);x.scale(s,s);x.fillStyle='#3b2c22';x.beginPath();x.moveTo(-28,0);x.lineTo(-15,-105);x.lineTo(15,-105);x.lineTo(28,0);x.fill();x.translate(0,-108);x.strokeStyle='#2c211a';x.lineWidth=5;for(let k=0;k<4;k++){x.rotate(1.571);x.beginPath();x.moveTo(0,0);x.lineTo(62,34);x.stroke()}x.restore()}});
  pic(3.84,1.95,-3.2,-1.571,.6,.75,(x,w,h)=>{x.fillStyle='#1b1a17';x.fillRect(0,0,w,h);x.fillStyle='#4c3524';x.fillRect(0,h*.74,w,h);x.fillStyle='#dfe6ec';x.beginPath();x.ellipse(w/2,h*.66,w*.13,h*.13,0,0,7);x.fill();x.strokeStyle='#3e6b3a';x.lineWidth=7;for(let i=0;i<9;i++){const X=w*(.2+i*.075),Y=h*(.2+(i*37%10)*.018);x.beginPath();x.moveTo(w/2,h*.56);x.quadraticCurveTo(w/2,h*.4,X,Y);x.stroke();x.fillStyle=['#c8372f','#e8a13a','#e6d9c0','#8a2c4c'][i%4];x.beginPath();x.ellipse(X,Y,w*.05,h*.055,0,0,7);x.fill()}});
  pic(3.84,1.6,-7.4,-1.571,.9,.6,(x,w,h)=>{sky(x,w,h,'#23345e','#f0a26e');x.fillStyle='#2a2330';for(let i=0;i<13;i++){const X=i*w/13,H=h*(.3+R()*.22);x.fillRect(X,h*.72-H,w/13-2,H);x.beginPath();x.moveTo(X,h*.72-H);x.lineTo(X+w/26,h*.72-H-24);x.lineTo(X+w/13-2,h*.72-H);x.fill();for(let k=0;k<4;k++){x.fillStyle=R()<.6?'#ffcf7a':'#4a3d4a';x.fillRect(X+7+(k%2)*14,h*.72-H+14+(k>>1)*26,8,13)}x.fillStyle='#2a2330'}x.fillStyle='#33466b';x.fillRect(0,h*.72,w,h);for(let i=0;i<60;i++){x.fillStyle=`rgba(255,190,120,${R()*.4})`;x.fillRect(R()*w,h*.74+R()*h*.25,10+R()*30,2)}});
  // ---- kitchen
  b.add('wood',rbox(.62,.86,2.6,.01),'#4a6a62',mtx(-3.54,0,-7.5));b.add('stone',rbox(.68,.045,2.66,.012),'#e9e6df',mtx(-3.52,.865,-7.5));for(let i=0;i<4;i++){b.box('paint',.015,.72,.58,-3.222,.1,-8.48+i*.65,'#56796f');b.box('metal',.03,.02,.16,-3.205,.7,-8.48+i*.65,'#caa765')}solid(-3.85,-3.18,0,.91,-8.84,-6.16);
  b.box('delft',.012,.7,2.66,-3.842,.91,-7.5,'#fff');for(const y of[1.75,2.15])b.box('wood',.24,.03,2.0,-3.72,y,-7.5,'#7a5233');
  b.box('metal',.44,.012,.5,-3.5,.912,-7.9,'#c9ccce');home.add((m=>{m.castShadow=true;return m})(new T.Mesh(tube([[-3.74,.9,-7.9],[-3.74,1.25,-7.9],[-3.62,1.32,-7.9],[-3.52,1.18,-7.9]],.012,24),M.metal2=new T.MeshStandardMaterial({color:'#ccd0d2',metalness:1,roughness:.2}))));
  b.add('paint',rbox(.68,1.85,.66,.05),'#e9e2d0',mtx(-3.5,0,-5.62));b.box('metal',.03,.4,.03,-3.14,1.0,-5.4,'#c9ccce');solidAt(-3.5,0,-5.62,.72,.7,1.86);
  b.add('wood',rbox(1.7,.045,.95,.015),'#a87446',mtx(1.1,.72,-7.2));for(const x of[-.75,.75])for(const z of[-.38,.38])b.box('wood',.06,.72,.06,1.1+x,0,-7.2+z,'#8a5c36');solidAt(1.1,.70,-7.2,1.7,.95,.07);
  for(const[x,z,r]of[[.7,-6.5,3.14],[1.5,-6.5,3.14],[.7,-7.95,0],[1.5,-7.95,0]]){const X=mtx(x,0,z,r);const ad=(g,m)=>b.add('wood',g,'#3f4f46',new T.Matrix4().multiplyMatrices(X,m));ad(rbox(.4,.035,.4,.012),mtx(0,.43,0));for(const a of[-.17,.17]){ad(new T.BoxGeometry(.03,.43,.03),mtx(a,.215,.17));ad(new T.BoxGeometry(.03,.9,.03),mtx(a,.45,-.18));}for(const y of[.6,.74,.87])ad(new T.BoxGeometry(.36,.05,.018),mtx(0,y,-.18));solidAt(x,.42,z,.4,.4,.045,{see:1});solidAt(x,.46,z+(r?.18:-.18),.4,.04,.44,{see:1})}
  b.add('wood',rbox(.5,2.0,1.1,.02),'#6a4a33',mtx(3.58,0,-8.1));for(const z of[-8.36,-7.84])b.box('wood',.012,1.7,.46,3.325,.15,z,'#7f5b40');solidAt(3.58,0,-8.1,.54,1.14,2.02);
  // bowls and litter tray
  const bowl=lathe([[0,.008],[.055,.008],[.075,.045],[.082,.045],[.066,0],[0,0]],28);b.add('gloss',bowl,'#2f55a4',mtx(-1.75,.012,-5.5));b.add('gloss',bowl,'#e9eef2',mtx(-2.1,.012,-5.5));b.add('matte',rbox(.72,.012,.3,.005),'#6e7d72',mtx(-1.92,0,-5.5));
  const kib=new T.Mesh(new T.SphereGeometry(.058,20,8,0,6.284,0,1.571).scale(1,.45,1),new T.MeshStandardMaterial({color:'#7b4a25',roughness:1}));kib.position.set(-1.75,.03,-5.5);home.add(kib);const wat=new T.Mesh(new T.CircleGeometry(.068,24).rotateX(-1.571),new T.MeshStandardMaterial({color:'#9fc3cf',roughness:.03,metalness:.3}));wat.position.set(-2.1,.045,-5.5);home.add(wat);
  {const s=new T.Mesh(new T.PlaneGeometry(.62,.2),label('FLASH',{bg:'#24599a',w:512,h:165,size:112}));s.position.set(-1.92,.6,-5.206);s.rotation.y=Math.PI;s.receiveShadow=true;home.add(s)}
  spots.food={x:-1.75,z:-5.5,m:kib};spots.water={x:-2.1,z:-5.5};
  b.add('paint',rbox(.5,.14,.4,.03),'#8ea3a8',mtx(3.45,0,-9.4));b.box('grass',.44,.01,.34,3.45,.14,-9.4,'#e6dccb');solidAt(3.45,0,-9.4,.5,.4,.13);spots.litter={x:3.45,z:-9.4};
  // doors: the back one stands open, the front one has a flap
  b.add('wood',rbox(.95,2.18,.05,.01),'#eee9dc',mtx(-3.36,0,-10.35,1.75));solid(-3.45,-3.3,0,2.2,-10.8,-9.95);
  const dx=2.7;for(const[a,c,y,h]of[[2.2,2.53,0,2.2],[2.87,3.2,0,2.2],[2.53,2.87,.4,1.8]])b.box('gloss',c-a,h,.06,(a+c)/2,y,-.12,'#123f34');b.box('metal',.03,.16,.05,2.32,1.0,-.17,'#caa765');for(const y of[.62,1.3])b.box('gloss',.62,.5,.02,dx,y,-.155,'#174c3f');
  b.box('metal',.38,.03,.09,dx,.38,-.12,'#d8d8d4');const flap=new T.Mesh(new T.BoxGeometry(.32,.35,.012).translate(0,-.175,0),new T.MeshStandardMaterial({color:'#dfe4e4',roughness:.3,transparent:true,opacity:.75}));flap.position.set(dx,.38,-.12);home.add(flap);spots.flap=flap;
  // walls you can bump into
  solid(-4.1,x0,0,9,-10,0);solid(x1,4.1,0,9,-10,0);solid(-3.85,-3.2,0,3.2,-.36,0);solid(-.2,2.2,0,3.2,-.36,0);solid(-3.2,-.2,0,.67,-.7,0);solid(-3.2,-.2,.67,2.6,-.16,-.08,{see:1});solid(-3.2,-.2,2.6,3.2,-.36,0);
  solid(2.2,2.53,0,2.25,-.2,-.05);solid(2.87,3.2,0,2.25,-.2,-.05);solid(2.53,2.87,.40,2.25,-.2,-.05);solid(2.2,3.2,2.25,3.2,-.36,0);solid(3.2,3.85,0,3.2,-.36,0);
  solid(-3.85,-3.3,0,3.2,-10,-9.7);solid(-2.3,3.85,0,3.2,-10,-9.7);solid(-3.3,-2.3,2.2,3.2,-10,-9.7);
  solid(-3.85,-1.4,0,3.15,-5.2,-5);solid(1.4,3.85,0,3.15,-5.2,-5);solid(-1.4,1.4,2.5,3.15,-5.2,-5);solid(-3.9,3.9,3.15,3.6,-9.8,-.2);
  // plants
  const pot=(x,y,z,s,c='#b5623c')=>{b.add('matte',lathe([[0,0],[.09*s,0],[.12*s,.2*s],[.13*s,.2*s],[.13*s,.23*s],[.105*s,.23*s],[.1*s,.19*s],[0,.19*s]],24),c,mtx(x,y,z))};
  const lf=(x,y,z,n,s,w)=>{for(let i=0;i<n;i++){const a=i*2.4,t=.4+R()*.7,L=s*(.7+R()*.5),g=new T.PlaneGeometry(w*s,L,4,8),p=g.attributes.position;for(let k=0;k<p.count;k++){const u=p.getY(k)/L+.5,q=p.getX(k);p.setXYZ(k,q*Math.sin(Math.min(1,u*.93+.07)*3.1),u*L*Math.cos(t*u),u*L*Math.sin(t*u)+Math.abs(q)*.25)}g.computeVertexNormals();b.add('leafy',g,['#3f6b35','#4d7d3b','#35602f'][i%3],mtx(x,y,z,a))}};
  M.leafy=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.5});
  pot(3.45,0,-.8,1.7,'#e6e1d6');lf(3.45,.34,-.8,20,1.15,.24);solidAt(3.45,0,-.8,.4,.4,.42);pot(-2.9,.67,-.5,.8);lf(-2.9,.82,-.5,13,.3,.28);pot(3.62,.52,-1.72,.75,'#2f55a4');lf(3.62,.66,-1.72,16,.32,.18);
  b.build(home);
  // ---- things for paws
  const mug=lathe([[0,0],[.036,0],[.04,.09],[.036,.09],[.033,.008],[0,.008]],24);
  thing('mug',mug,'','#e8e2d4',-1.0,.421,-2.25,.042,.09,{glass:1});thing('mug',mug,'','#3b6f8f',.75,.766,-7.0,.042,.09,{glass:1});
  thing('book',rbox(.15,.03,.21,.004,3),'','#8f3b2f',-1.35,.421,-2.6,.09,.03,{rough:.8});thing('remote',rbox(.045,.018,.17,.006,3),'','#17181a',-1.05,.421,-2.65,.05,.018,{rough:.5});
  thing('vase',lathe([[0,0],[.05,0],[.075,.06],[.07,.13],[.03,.19],[.042,.23],[.038,.23],[.026,.19],[0,.18]],28),'','#dfe8f2',-1.55,.671,-.52,.07,.23,{glass:1});thing('candle',new T.CylinderGeometry(.03,.03,.1,20).translate(0,.05,0),'','#efe2c4',-.75,.671,-.55,.035,.1,{rough:.6});
  thing('glass',lathe([[0,0],[.028,0],[.035,.12],[.032,.12],[.026,.008],[0,.008]],24),new T.MeshPhysicalMaterial({color:'#dff0f2',transparent:true,opacity:.35,roughness:.03}),'',1.5,.766,-7.45,.036,.12,{glass:1});
  for(const[x,z,c]of[[1.05,-7.2,'#c33b2c'],[1.16,-7.24,'#7ea33a'],[1.1,-7.11,'#c8472f']])thing('apple',new T.SphereGeometry(.038,20,16).translate(0,.036,0),'',c,x,.766,z,.038,.075,{rough:.35,round:1});
  thing('kettle',lathe([[0,0],[.085,0],[.09,.05],[.07,.14],[.03,.18],[.012,.2],[0,.2]],28),'','#b8482f',-3.5,.911,-6.75,.09,.2,{rough:.25});thing('pepper mill',lathe([[0,0],[.028,0],[.02,.09],[.028,.14],[.018,.19],[0,.2]],20),'','#5d3a20',-3.45,.911,-7.2,.03,.2,{rough:.5});
  spots.yarn=thing('ball of wool',new T.SphereGeometry(.052,28,20).translate(0,.052,0),new T.MeshStandardMaterial({color:'#c23a55',roughness:1,normalMap:M.sisal.normalMap}),'',.3,0,-2.2,.052,.104,{round:1,toy:1});
  thing('toy mouse',new T.SphereGeometry(.03,18,12).scale(.8,.7,1.5).translate(0,.022,0),'','#9aa0a8',-.4,0,-1.2,.035,.045,{rough:1,toy:1});
}
