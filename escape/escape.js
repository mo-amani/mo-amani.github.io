/* Locked in the lab: a one-room escape game built from the research on this site. */
import * as T from '/assets/home/three.module.min.js';
const $=s=>document.getElementById(s),cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,lp=(a,b,t)=>a+(b-a)*t,PI=Math.PI,R=Math.random,ri=(a,b)=>a+Math.floor(R()*(b-a+1));
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,phone=matchMedia('(pointer:coarse)').matches;
const cv=$('c');let r;
try{r=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})}catch(e){$('go').textContent='This browser can’t show 3D';throw e}
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.ACESFilmicToneMapping;
const S=new T.Scene,cam=new T.PerspectiveCamera(62,1,.05,40);S.background=new T.Color('#05090a');
await document.fonts.load('700 40px Archivo').catch(()=>{});

/* ---------- textures and materials ---------- */
function tex(w,h,f,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');f(g,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rx!=1||ry!=1){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry)}t.redraw=f2=>{g.clearRect(0,0,w,h);f2(g,w,h);t.needsUpdate=true};return t}
const std=(color,rough=.8,metal=0,o={})=>new T.MeshStandardMaterial({color,roughness:rough,metalness:metal,...o});
const grain=(g,w,h,base,dark,n)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){g.strokeStyle=dark;g.globalAlpha=.04+R()*.13;g.lineWidth=.6+R()*2;const y=R()*h;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w*.3,y+R()*14-7,w*.6,y+R()*14-7,w,y+R()*8-4);g.stroke()}g.globalAlpha=1};
const wood=tex(1024,256,(g,w,h)=>grain(g,w,h,'#b98a4e','#4d2c0c',150)),floorT=tex(1024,1024,(g,w,h)=>{for(let y=0;y<8;y++)for(let k=0;k<4;k++){const x=k*400+(y*173)%400-400;g.save();g.beginPath();g.rect(x,y*128,398,126);g.clip();g.translate(x,y*128);grain(g,400,128,['#6d4f31','#7a5937','#624529','#74563a'][(y*3+k)%4],'#24150a',46);g.restore()}},3,2.6);
const plaster=tex(512,512,(g,w,h)=>{g.fillStyle='#8fa19b';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){g.fillStyle=R()<.5?'#ffffff':'#1c2b29';g.globalAlpha=.035;g.fillRect(R()*w,R()*h,1+R()*3,1+R()*3)}},3,1.5);
const WOOD=new T.MeshStandardMaterial({map:wood,roughness:.62}),STEEL=std('#aeb9ba',.32,.9),DARK=std('#1c2829',.5,.35),TEAL=std('#1d5a5b',.6),CARB=std('#141a1b',.38,.3),BAM=std('#c98f2a',.55),CREAM=std('#e7e4d6',.75);
{const e=new T.Scene;e.add(new T.Mesh(new T.BoxGeometry(8,4,8),new T.MeshBasicMaterial({color:'#24383a',side:T.BackSide})));for(const[x,z]of[[-2,0],[2,0]]){const m=new T.Mesh(new T.PlaneGeometry(1.2,2.6),new T.MeshBasicMaterial({color:new T.Color(5,4.6,3.8)}));m.position.set(x,1.9,z);m.rotation.x=PI/2;e.add(m)}const p=new T.PMREMGenerator(r);S.environment=p.fromScene(e,.04).texture}
let envK=.16;const allM=new Set;
const mesh=(geo,mat,x=0,y=0,z=0,p=S,o={})=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=o.cast!==false;m.receiveShadow=true;p.add(m);allM.add(mat);return m},box=(w,h,d,mat,x,y,z,p,o)=>mesh(new T.BoxGeometry(w,h,d),mat,x,y,z,p,o),cyl=(a,b,h,mat,x,y,z,p,n=28)=>mesh(new T.CylinderGeometry(a,b,h,n),mat,x,y,z,p);
const plate=(w,h,t,x,y,z,p,glow=0)=>{const m=glow?new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false}):new T.MeshStandardMaterial({map:t,roughness:.85});return mesh(new T.PlaneGeometry(w,h),m,x,y,z,p,{cast:false})};
const F=(g,s,x,y,col,a='center',w=750)=>{g.font=`${w} ${s}px Archivo,sans-serif`;g.fillStyle=col;g.textAlign=a;g.textBaseline='middle';g.fillText(...x)};
const grp=(x,y,z,ry=0,p=S)=>{const g=new T.Group;g.position.set(x,y,z);g.rotation.y=ry;p.add(g);return g};

/* ---------- room ---------- */
const X=3.2,Z=2.8,H=3;
const floor=mesh(new T.PlaneGeometry(X*2,Z*2),new T.MeshStandardMaterial({map:floorT,roughness:.55}),0,0,0);floor.rotation.x=-PI/2;
const wallM=new T.MeshStandardMaterial({map:plaster,roughness:.95});
mesh(new T.PlaneGeometry(X*2,Z*2),std('#7d8b87',1),0,H,0,S,{cast:false}).rotation.x=PI/2;
{const s=new T.Shape;s.moveTo(-X,0);s.lineTo(X,0);s.lineTo(X,H);s.lineTo(-X,H);const h=new T.Path;h.moveTo(-.95,0);h.lineTo(-.95,2.2);h.lineTo(.15,2.2);h.lineTo(.15,0);s.holes.push(h);const g=new T.ShapeGeometry(s),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/6,u.getY(i)/3);mesh(g,wallM,0,0,-Z,S,{cast:false})}
for(const[x,z,ry,w]of[[0,Z,PI,X*2],[X,0,-PI/2,Z*2],[-X,0,PI/2,Z*2]]){const m=mesh(new T.PlaneGeometry(w,H),wallM,x,H/2,z,S,{cast:false});m.rotation.y=ry}
for(const[x,z,w,d]of[[0,Z-.015,X*2,.03],[X-.015,0,.03,Z*2],[-X+.015,0,.03,Z*2],[1.68,-Z+.015,3.04,.03],[-2.08,-Z+.015,2.24,.03]])box(w,.14,d,DARK,x,.07,z);
/* window over a Dutch canal at night */
{const g=grp(-X+.02,1.75,1.55,PI/2),t=tex(768,640,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#0d2238');q.addColorStop(.62,'#3f6684');q.addColorStop(1,'#16303f');g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle='#eef3e4';g.beginPath();g.arc(570,130,40,0,7);g.fill();let x=-20;for(const[W,k,d]of[[110,250,0],[90,300,1],[120,230,2],[84,320,1],[130,260,0],[100,290,2],[120,240,1]]){g.fillStyle='#0a171f';const y=480-k;g.beginPath();g.moveTo(x,490);g.lineTo(x,y+60);if(d==0)for(let i=0;i<4;i++){g.lineTo(x+i*W/8,y+60-i*18);g.lineTo(x+(i+1)*W/8,y+60-i*18)}else if(d==1){g.quadraticCurveTo(x+W*.12,y+20,x+W*.34,y+16);g.lineTo(x+W*.5,y-14)}else g.lineTo(x+W/2,y-10);if(d==0){for(let i=3;i>=0;i--){g.lineTo(x+W-(i+1)*W/8,y+60-i*18);g.lineTo(x+W-i*W/8,y+60-i*18)}}else if(d==1){g.lineTo(x+W*.66,y+16);g.quadraticCurveTo(x+W*.88,y+20,x+W,y+60)}else g.lineTo(x+W,y+60);g.lineTo(x+W,490);g.fill();for(let a=0;a<3;a++)for(let b=0;b<4;b++)if(R()<.42){g.fillStyle=R()<.7?'#f2c261':'#d99b3a';g.fillRect(x+14+a*(W-28)/3,y+84+b*42,12,22)}x+=W}g.fillStyle='#0b1c26';g.fillRect(0,490,w,150);for(let i=0;i<120;i++){g.fillStyle=R()<.25?'#f2c26155':'#7fa5bd2e';g.fillRect(R()*w,495+R()*140,10+R()*60,2)}});
 plate(1.3,1.1,t,0,0,.005,g,1);g.children[0].material.toneMapped=true;for(const[x,y,w,h]of[[0,.58,1.46,.08],[0,-.58,1.56,.08],[-.69,0,.08,1.2],[.69,0,.08,1.2],[0,0,.04,1.1],[0,.12,1.3,.04]])box(w,h,y==-.58?.2:.09,CREAM,x,y,.04,g)}

/* ---------- lights: moon, torch, and the lab lamps once the power is back ---------- */
const hemi=new T.HemisphereLight('#9fc4e0','#2b2015',.34);S.add(hemi);
const moon=new T.SpotLight('#8fbbe6',26,9,.5,.8,1.6);moon.position.set(-X+.1,2.3,1.55);moon.target.position.set(1,0,-.3);S.add(moon,moon.target);
const torch=new T.SpotLight('#ffe9c4',46,12,.5,.85,1.4);torch.castShadow=true;torch.shadow.mapSize.set(1024,1024);torch.shadow.bias=-.0006;torch.shadow.normalBias=.02;torch.shadow.camera.near=.2;S.add(torch,torch.target);
const lamp=new T.SpotLight('#ffe2b4',0,9,1.25,.9,1.2);lamp.position.set(0,2.8,0);lamp.target.position.set(0,0,0);lamp.castShadow=true;lamp.shadow.mapSize.set(phone?1024:2048,phone?1024:2048);lamp.shadow.bias=-.0006;lamp.shadow.normalBias=.03;S.add(lamp,lamp.target);
const fill=new T.PointLight('#ffe9cf',0,9,1.1);fill.position.set(0,2.05,0);S.add(fill);
const tubeM=new T.MeshStandardMaterial({color:'#dfe5dc',emissive:'#ffe2ad',emissiveIntensity:0,roughness:.4});for(const x of[-1.5,1.5]){box(.16,.05,1.9,DARK,x,2.93,0,S,{cast:false});box(.09,.04,1.8,tubeM,x,2.89,0,S,{cast:false})}

/* ---------- the optimised beam hangs from the ceiling ---------- */
fetch('/assets/home/data.json').then(q=>q.json()).then(D=>{const g=grp(-1.1,2.42,0,.0),s=.0112;for(const mat of[0,1]){const pos=[],nor=[],idx=[];for(const l of D.c100.lines){if(l[0]!=mat)continue;for(const z of[-.03,.03]){const P=[];for(let i=1;i<l.length;i+=5)P.push(new T.Vector3((l[i]/50-100)*s,(20-l[i+1]/50)*s,z));if(P.length<2)continue;const t=new T.TubeGeometry(new T.CatmullRomCurve3(P),Math.min(40,P.length*2),.0085,5),o=pos.length/3;pos.push(...t.attributes.position.array);nor.push(...t.attributes.normal.array);for(const i of t.index.array)idx.push(i+o)}}const b=new T.BufferGeometry;b.setAttribute('position',new T.Float32BufferAttribute(pos,3));b.setAttribute('normal',new T.Float32BufferAttribute(nor,3));b.setIndex(idx);mesh(b,mat?BAM:CARB,0,0,0,g)}for(const x of[-.75,.75])cyl(.004,.004,.4,STEEL,x,.38,0,g,6);g.rotation.y=PI/2}).catch(()=>{});

/* ---------- puzzle state ---------- */
const G={on:false,power:false,lat:false,fun:false,pr:false,out:false,t0:0,dl:ri(1,9),df:ri(1,9),pd:[ri(1,9),ri(0,9)],code:'',tries:0};
const foc={},set=(o,k,v)=>{o.userData[k]=v;return o};
const station=(id,name,g,c,n,w,h)=>{foc[id]={id,name,g,c:new T.Vector3(...c),n:new T.Vector3(...n),w,h,acts:[]};set(g,'focus',id)};
const act=(o,id,label,fn,up)=>{o.userData.act={fn,up,id,label,o};foc[id].acts.push(o.userData.act);return o};
let ac=null,mute=false;const tone=(f,d=.16,type='sine',v=.12,to)=>{if(mute||!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)};
const win=()=>[523,659,784].forEach((f,i)=>setTimeout(()=>tone(f,.35),i*110));
let sayT=0;const say=(s,d=5)=>{$('say').textContent=s;$('say').classList.add('on');sayT=performance.now()+d*1000};
const dead=()=>{if(G.power)return false;tone(120,.12,'square',.05);say('Nothing happens. This needs power.');return true};

/* ---------- door and keypad ---------- */
const hinge=grp(-.95,0,-Z-.04),dm=std('#2d5f60',.55,.1);box(1.1,2.2,.07,dm,.55,1.1,0,hinge);for(const y of[.62,1.62])box(.78,.78,.02,std('#24504f',.6),.55,y,.042,hinge);cyl(.022,.022,.16,STEEL,.98,1.06,.09,hinge).rotation.z=PI/2;
for(const[x,y,w,h]of[[-1,1.1,.1,2.3],[.2,1.1,.1,2.3],[-.4,2.25,1.3,.1]])box(w,h,.12,CREAM,x,y,-Z+.02);
const out=mesh(new T.PlaneGeometry(4,3.4),new T.MeshBasicMaterial({color:new T.Color(3.2,2.7,1.8)}),-.4,1.3,-Z-1.2,S,{cast:false});mesh(new T.PlaneGeometry(4,1.4),floor.material,-.4,0,-Z-.6).rotation.x=-PI/2;const glow=new T.PointLight('#ffdf9e',0,9,1.2);glow.position.set(-.4,1.5,-Z-.45);S.add(glow);
const kp=grp(.8,1.42,-Z+.02);station('door','Door keypad',kp,[.8,1.42,-Z],[0,0,1],.62,1.02);set(hinge,'focus','door');
box(.44,.86,.05,DARK,0,0,.02,kp);
const icon=(g,k,x,y,s,c)=>{g.save();g.translate(x,y);g.scale(s,s);g.strokeStyle=g.fillStyle=c;g.lineWidth=.09;g.lineJoin=g.lineCap='round';g.beginPath();if(k==0){for(const a of[-.45,0,.45]){g.moveTo(-.55,a-.12);g.lineTo(-.18,a+.12);g.lineTo(.18,a-.12);g.lineTo(.55,a+.12)}g.moveTo(-.18,-.33);g.lineTo(-.18,.57);g.moveTo(.18,-.57);g.lineTo(.18,.33);g.stroke()}else if(k==1){g.arc(0,-.05,.52,PI,0);g.closePath();g.fill();g.fillRect(-.13,-.05,.26,.6)}else{g.strokeRect(-.55,-.55,1.1,1.1);g.moveTo(-.14,-.5);g.lineTo(-.14,-.2);g.lineTo(0,0);g.lineTo(.14,-.2);g.lineTo(.14,-.5);g.moveTo(-.35,.32);g.lineTo(.35,.32);g.stroke()}g.restore()};
const disp=tex(512,220,()=>{}),drawDisp=(m)=>disp.redraw((g,w,h)=>{g.fillStyle=G.power?'#0b2a22':'#0a1010';g.fillRect(0,0,w,h);if(!G.power)return;const c=m=='no'?'#ff7a5c':m=='ok'?'#8dffb8':'#8fe6c0';icon(g,0,70,54,58,c);icon(g,1,190,54,58,c);icon(g,2,380,54,58,c);g.strokeStyle=c;g.lineWidth=4;g.beginPath();g.moveTo(290,96);g.lineTo(470,96);g.stroke();for(let i=0;i<4;i++){const x=70+i*122;F(g,92,[G.code[i]||'',x,152],0,c);g.fillRect(x-38,202,76,6)}});
plate(.38,.163,disp,0,.31,.047,kp,1);drawDisp();
const keyM=std('#e7e4d6',.5),keyT=k=>tex(128,128,g=>{g.fillStyle='#e7e4d6';g.fillRect(0,0,128,128);F(g,k.length>1?38:74,[k,64,68],0,'#10201f')});
'123456789'.split('').concat('Clear','0').forEach((k,i)=>{const cx=(i<9?i%3:i-9)-1,cy=i<9?Math.floor(i/3):3,b=grp(cx*.125,.14-cy*.125,.06,0,kp);box(.105,.105,.035,keyM,0,0,0,b);plate(.098,.098,keyT(k),0,0,.0185,b);act(b,'door',k=='Clear'?'Clear the code':'Key '+k,()=>{if(G.out)return;push(b);if(dead())return;tone(k=='Clear'?300:480+i*18,.09,'triangle');if(k=='Clear'){G.code='';drawDisp();return}if(G.code.length>3)return;G.code+=k;drawDisp();if(G.code.length==4)setTimeout(check,350)})});
function check(){if(G.code==`${G.dl}${G.df}${G.pd.join('')}`){G.out=true;drawDisp('ok');win();setTimeout(escape,500)}else{drawDisp('no');tone(150,.35,'sawtooth',.07);G.tries++;say('Wrong code. The pictures on the display tell you where each number comes from.',6);setTimeout(()=>{G.code='';drawDisp()},900)}}

/* ---------- pattern poster ---------- */
const pat=[];do{pat.length=0;for(let i=0;i<9;i++)pat.push(R()<.5?1:0)}while(pat.reduce((a,b)=>a+b)<3||pat.reduce((a,b)=>a+b)>6);
const SOFT='#ee7a4a',HARD='#183f41',po=grp(-2.05,1.62,-Z+.012);station('poster','Poster by the door',po,[-2.05,1.62,-Z],[0,0,1],.95,1.25);
box(.86,1.14,.02,DARK,0,0,0,po);plate(.8,1.08,tex(800,1080,(g,w,h)=>{g.fillStyle='#efece0';g.fillRect(0,0,w,h);F(g,78,['Pull it, and it',60,100],0,'#10201f','left',800);F(g,78,['gets wider.',60,184],0,'#10201f','left',800);for(let i=0;i<9;i++){const x=190+i%3*210,y=370+Math.floor(i/3)*210;g.fillStyle=pat[i]?SOFT:HARD;g.beginPath();g.arc(x,y,82,0,7);g.fill()}F(g,40,['Orange stretches. Green holds.',60,972],0,'#10201f','left',600)}),0,0,.0115,po);

/* ---------- lattice panel ---------- */
const la=grp(-X+.03,1.5,-.75,PI/2);station('lattice','Lattice panel',la,[-X,1.5,-.75],[1,0,0],1.85,1.05);
box(1.76,.96,.04,DARK,0,0,0,la);const digL=tex(256,256,()=>{}),dgl=plate(.36,.36,digL,-.42,0,.0225,la,1);dgl.material.opacity=0;
const barG=new T.CylinderGeometry(.011,.011,1,10),bars=[],NC=6,NR=4,hs=std(HARD,.5),so=std(SOFT,.55);let openL=0;
{let k=0;for(let j=0;j<=NR;j++)for(let i=0;i<=NC;i++){if(i<NC)bars.push([i,j,i+1,j]);if(j<NR&&(i+j)%2==0)bars.push([i,j,i,j+1])}for(const b of bars){b.m=mesh(barG,(k++*7)%5<2?so:hs,0,0,.055,la)}}
function layLat(o){const th=lp(1.02,.38,o),l=.105,dx=l*Math.cos(th),a=l*Math.sin(th),row=.19-a*.62,P=(i,j)=>[-.42+(i-NC/2)*dx,(j-NR/2)*row+((i+j)%2?a/2:-a/2)];for(const b of bars){const p=P(b[0],b[1]),q=P(b[2],b[3]),x=q[0]-p[0],y=q[1]-p[1];b.m.position.set((p[0]+q[0])/2,(p[1]+q[1])/2,.055);b.m.scale.y=Math.hypot(x,y);b.m.rotation.z=Math.atan2(y,x)-PI/2}}layLat(0);
const nodes=[...Array(9)].map((_,i)=>{const m=std(HARD,.45,0,{emissive:HARD,emissiveIntensity:0}),b=grp(.42+(i%3-1)*.255,(1-Math.floor(i/3))*.255,.035,0,la);cyl(.098,.098,.02,STEEL,0,0,0,b).rotation.x=PI/2;cyl(.082,.086,.05,m,0,0,.02,b).rotation.x=PI/2;const n={v:0,m,b};act(b,'lattice',`Lattice button ${i+1}`,()=>{if(G.lat)return;push(b);if(dead())return;n.v^=1;m.color.set(n.v?SOFT:HARD);m.emissive.set(n.v?SOFT:HARD);tone(n.v?620:420,.1,'triangle');if(nodes.every((q,j)=>q.v==pat[j])){G.lat=true;win();digL.redraw((g)=>{F(g,250,[''+G.dl,128,140],0,'#ffd77a','center',800)});say('The lattice stretches open. There’s a number behind it.')}});return n});

/* ---------- welding bench ---------- */
const be=grp(X-.42,0,0,-PI/2);box(2.7,.06,.82,WOOD,0,.9,0,be);for(const x of[-1.25,1.25])for(const z of[-.32,.32])box(.07,.87,.07,DARK,x,.435,z,be);box(2.4,.03,.6,WOOD,0,.25,0,be);
for(let i=0;i<5;i++){const s=grp(-.95+i*.42,.37,0,0,be);const k=cyl(.1,.1,.13,i%2?BAM:CARB,0,0,0,s);for(const y of[-.075,.075])cyl(.135,.135,.012,CREAM,0,y,0,s)}
const we=grp(X-.42,.93,0,-PI/2);station('weld','Welding bench',we,[X-.45,1.24,0],[-.97,.24,0],1.75,1.0);
box(1.02,.05,.34,STEEL,0,.025,0,we);for(const s of[-1,1])box(.42,.035,.15,WOOD,s*.245,.068,.02,we);
const seam=std('#4a2710',.6,0,{emissive:'#ff6a1a',emissiveIntensity:0}),ridge=mesh(new T.BoxGeometry(.07,.03,.14),seam,0,.066,.02,we);
box(.12,.86,.1,DARK,0,.45,-.2,we);box(.12,.1,.3,DARK,0,.83,-.06,we);const horn=grp(0,.5,.02,0,we);mesh(new T.LatheGeometry([[.001,-.2],[.036,-.2],[.036,-.06],[.052,-.02],[.085,.06],[.085,.2],[.05,.22],[.05,.36],[.001,.36]].map(p=>new T.Vector2(...p)),40),STEEL,0,0,0,horn);
const cab=(pts,m)=>mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),50,.014,8),m,0,0,0,we),cabM=std('#e0a93a',.5);cab([[-.44,.075,.02],[-.6,.03,.06],[-.8,.03,-.05],[-1,.05,-.3],[-1.02,.5,-.4],[-1.02,2.1,-.4]],cabM);cab([[.44,.075,.02],[.6,.03,.08],[.78,.03,-.08],[.95,.06,-.3],[.95,.42,-.385]],cabM);
box(.3,.36,.09,CREAM,.95,.6,-.36,we);const ledM=new T.MeshStandardMaterial({color:'#401510',emissive:'#ff3a20',emissiveIntensity:1.6});mesh(new T.SphereGeometry(.022,16,12),ledM,.95,.72,-.31,we);
plate(.22,.12,tex(440,240,g=>{g.fillStyle='#e7e4d6';g.fillRect(0,0,440,240);F(g,70,['Lab power',220,120],0,'#10201f')}),.95,.58,-.313,we);
plate(.62,.24,tex(1240,480,(g,w,h)=>{g.fillStyle='#efece0';g.fillRect(0,0,w,h);F(g,112,['Lignin welder',60,120],0,'#10201f','left',800);F(g,72,['Hold the button to weld.',60,262],0,'#10201f','left',550);F(g,72,['Good joints take just under 2 s.',60,366],0,'#8a3a14','left',700)}),-.52,.52,-.39,we);
const gau=tex(256,256,()=>{}),drawG=t=>gau.redraw(g=>{g.lineWidth=26;g.strokeStyle='#1c2829';g.beginPath();g.arc(128,128,96,0,7);g.stroke();g.strokeStyle=t>2?'#ff6a4a':'#ffd77a';g.beginPath();g.arc(128,128,96,-PI/2,-PI/2+cl(t/3)*PI*2);g.stroke();F(g,72,[t.toFixed(1),128,134],0,'#fff')});plate(.17,.17,gau,.42,.42,-.1,we,1);drawG(0);box(.02,.4,.02,DARK,.42,.2,-.115,we);
const btn=grp(.3,.07,.27,0,we);cyl(.085,.1,.05,DARK,0,-.03,0,btn);const btnM=std('#d5482c',.4,0,{emissive:'#d5482c',emissiveIntensity:.35}),cap=cyl(.066,.066,.05,btnM,0,.02,0,btn);
let hold=-1,weldY=0,heat=0;const down=()=>{if(G.power)return;hold=performance.now();tone(90,.3,'sawtooth',.05)},up=()=>{if(hold<0)return;const t=(performance.now()-hold)/1000;hold=-1;if(t<1.4)say(`${t.toFixed(1)} seconds. The lignin hasn’t melted yet. Hold a little longer.`);else if(t>2.05)say(`${t.toFixed(1)} seconds. Too long, it burnt. Let go just before 2.`);else power()};
act(btn,'weld','Hold to weld',down,up);act(horn,'weld','Welding horn',down,up);
function power(){G.power=true;seam.emissiveIntensity=2.4;ledM.emissive.set('#48ff8d');drawDisp();drawScr();win();setTimeout(()=>tone(60,.9,'sawtooth',.05,110),120);say('The joint holds and the power is back. Now for the door.',6);later(()=>{if(cur=='weld')go(null)},1700)}
const sparkL=new T.PointLight('#8fd0ff',0,3,1.5);sparkL.position.set(0,.14,.1);we.add(sparkL);const sg=new T.BufferGeometry,SN=36,sp=new Float32Array(SN*3),sv=[...Array(SN)].map(()=>[0,0,0,0]);sg.setAttribute('position',new T.BufferAttribute(sp,3));const sparks=new T.Points(sg,new T.PointsMaterial({color:'#ffd9a0',size:.014,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));sparks.frustumCulled=false;we.add(sparks);
const burst=n=>{let c=0;for(let i=0;i<SN&&c<n;i++)if(sv[i][3]<=0){c++;sp.set([0,.08,.03],i*3);sv[i]=[(R()-.5)*1.3,.5+R()*1.3,R()*.9,.3+R()*.5]}};

/* ---------- fungus and printer ---------- */
box(4.5,.06,.78,WOOD,0,.92,Z-.4);for(const x of[-2.1,0,2.1])box(.07,.9,.6,DARK,x,.45,Z-.4);box(4.2,.03,.6,WOOD,0,.35,Z-.4);
for(let i=0;i<7;i++){const h=.16+R()*.22;box(.05+R()*.05,h,.2,std(['#b98a4e','#1d5a5b','#e0654a','#efece0','#6f5aa0'][i%5],.8),-1.75+i*.12,.365+h/2,Z-.4)}for(let i=0;i<3;i++)cyl(.13,.13,.3,i%2?BAM:CARB,.7+i*.36,.52,Z-.4);
const fu=grp(-1.02,.95,Z-.42,PI);station('fungus','Mushrooms under glass',fu,[-1.02,1.34,Z-.42],[0,.16,-.98],1.36,.98);
cyl(.46,.49,.07,WOOD,0,.035,0,fu,56);{const g=new T.SphereGeometry(.42,48,24,0,PI*2,0,PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),k=1+Math.sin(x*23)*.1+Math.sin(z*31+x*9)*.1;p.setY(i,p.getY(i)*.2*k)}g.computeVertexNormals();mesh(g,std('#3f5a2c',1),0,.065,0,fu)}
for(let i=0;i<70;i++){const a=R()*7,q=.1+R()*.3,b=mesh(new T.ConeGeometry(.005,.05+R()*.05,4),std('#5f7f3a',1),Math.cos(a)*q,.14,Math.sin(a)*q,fu);b.rotation.set(R()*.6-.3,0,R()*.6-.3)}
const COL=['#48d6c2','#ffd05c','#ff7450','#a98cff'],NOTE=[392,494,587,740];const mush=COL.map((c,i)=>{const h=[.3,.42,.33,.23][i],b=grp([-.29,-.09,.13,.31][i],.1,[.06,-.04,.05,.09][i],0,fu),m=std(new T.Color('#e4dcc8').lerp(new T.Color(c),.55),.45,0,{emissive:c,emissiveIntensity:.05});b.rotation.z=[.12,.04,-.05,-.16][i];mesh(new T.LatheGeometry([[.03,0],[.021,h*.4],[.019,h*.8],[.024,h]].map(p=>new T.Vector2(...p)),20),CREAM,0,0,0,b);const q=.1+.02*(i%2);mesh(new T.LatheGeometry([[.02,-.005],[q*.7,-.002],[q,-.012],[q*1.02,.004],[q*.93,.036],[q*.68,.066],[q*.35,.083],[.001,.088]].map(p=>new T.Vector2(...p)),36),m,0,h,0,b);mesh(new T.CylinderGeometry(.12,.12,h+.12,8),new T.MeshBasicMaterial({visible:false}),0,h/2,0,b,{cast:false});const o={b,m,g:0};act(b,'fungus',['Teal','Yellow','Orange','Purple'][i]+' mushroom',()=>{if(G.fun)return;if(dead())return;if(play>=0){play=-1;inp=[]}pulse(i);idle=0;inp.push(i);const k=inp.length-1;if(inp[k]!=seq[k]){inp=[];tone(140,.35,'sawtooth',.06);say('The glow dies down. Watch the order again.');idle=-1;return}if(inp.length==seq.length){G.fun=true;win();digF.redraw(g=>{g.shadowColor='#7fe8d8';g.shadowBlur=26;F(g,240,[''+G.df,128,140],0,'#bffff2','center',800)});say('They answer. Threads light up on the wall and draw a number.')}});return o});
const digF=tex(256,256,()=>{}),dgf=plate(.4,.4,digF,.46,.66,-.36,fu,1);dgf.material.opacity=0;
const glass=mesh(new T.LatheGeometry([[.45,0],[.45,.42],[.42,.54],[.33,.64],[.18,.71],[.001,.73]].map(p=>new T.Vector2(...p)),56),new T.MeshStandardMaterial({color:'#dff5f2',transparent:true,opacity:.1,roughness:.04,metalness:.1,side:T.DoubleSide,depthWrite:false}),0,.07,0,fu,{cast:false});glass.raycast=()=>{};mesh(new T.SphereGeometry(.028,20,14),STEEL,0,.82,0,fu);
const seq=[ri(0,3)];while(seq.length<5){const n=ri(0,3);if(n!=seq.at(-1))seq.push(n)}let inp=[],play=-1,playT=0,idle=2;const pulse=i=>{mush[i].g=1;tone(NOTE[i],.45,'sine',.14)};
const pr=grp(1.12,.95,Z-.42,PI);station('printer','3D printer',pr,[1.12,1.36,Z-.5],[0,.06,-.99],1.05,1.05);
box(.72,.09,.56,DARK,0,.045,0,pr);for(const x of[-.32,.32])box(.045,.62,.045,STEEL,x,.4,-.18,pr);box(.7,.05,.05,STEEL,0,.7,-.18,pr);const bed=box(.5,.02,.4,TEAL,0,.12,.02,pr),gan=box(.66,.03,.03,STEEL,0,.4,-.13,pr),noz=grp(0,.4,0,0,pr);box(.08,.11,.09,DARK,0,.03,-.06,noz);cyl(.016,.004,.045,BAM,0,-.045,-.03,noz);
const part=[];for(let i=0;i<14;i++){const t=mesh(new T.TorusGeometry(.105+Math.sin(i*.45)*.022,.0075,8,40),BAM,0,.137+i*.0135,.0,pr);t.rotation.x=PI/2;part.push(t)}
/* the printer's camera shows six prints; mark every failed one. Two batches, one digit each, the second has smaller faults */
const FAULT={shift:'upper layers sit to the side',gap:'material is missing',warp:'corners curl up',blob:'a lump on the side',hair:'loose threads hang off it'},mixUp=a=>{for(let i=a.length-1;i>0;i--){const j=ri(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
const prt={n:0,tiles:[],mark:[],acts:[]},batch=()=>{const bad=mixUp(Object.keys(FAULT)).slice(0,prt.n?4:3);prt.tiles=mixUp([...bad,...Array(6-bad.length).fill('')]);prt.mark=Array(6).fill(false);prt.acts.forEach((a,i)=>a.label=`Print ${i+1}, ${FAULT[prt.tiles[i]]||'even layers'}`)};
const scr=tex(1000,800,()=>{}),drawPrint=(g,x,y,f,on)=>{const s=prt.n?.5:1;g.fillStyle=on?'#5a2a20':'#174a4f';g.beginPath();g.roundRect(x,y,290,280,18);g.fill();if(on){g.strokeStyle='#ff7450';g.lineWidth=12;g.stroke()}
 g.fillStyle='#8fa9a6';g.fillRect(x+35,y+247,220,8);g.lineCap='round';g.lineWidth=16;for(let k=0;k<10;k++){const o=f=='shift'&&k>4?44*s:0,c=f=='warp'?44*s*(1-k/10):0,l=x+65+o,e=x+225+o,Y=y+236-k*19;g.strokeStyle=k%2?'#c98f2a':'#f0bd4e';g.beginPath();if(f=='gap'&&(k==5||k==4&&s==1)){g.moveTo(l,Y);g.lineTo(l+(s==1?14:52),Y);g.moveTo(e-(s==1?14:52),Y);g.lineTo(e,Y)}else{g.moveTo(l,Y-c);g.quadraticCurveTo(x+145+o,Y+c*.6*(k?1:.3),e,Y-c)}g.stroke()}
 if(f=='blob'){g.fillStyle='#f0bd4e';g.beginPath();g.arc(x+230,y+150,s==1?30:19,0,7);g.fill()}if(f=='hair'){g.strokeStyle='#f0bd4e';g.lineWidth=s==1?5:4;for(let i=0;i<(s==1?5:3);i++){const Y=y+90+i*30;g.beginPath();g.moveTo(x+228,Y);g.bezierCurveTo(x+245,Y+26,x+256,Y-6,x+(s==1?272:262),Y+24);g.stroke()}}};
const drawScr=()=>scr.redraw((g,w,h)=>{g.fillStyle=G.power?'#0d2f33':'#0a1010';g.fillRect(0,0,w,h);if(!G.power)return;icon(g,2,95,92,100,'#8fe6c0');
 if(G.pr){F(g,64,['All bad prints found',190,96],0,'#fff','left',750);F(g,430,[G.pd.join(''),500,470],0,'#ffd77a','center',800);return}
 F(g,64,['Tap every bad print',190,68],0,'#fff','left',750);F(g,46,[prt.n?`Batch 2 of 2. First digit: ${G.pd[0]}`:'Batch 1 of 2',190,136],0,'#ffd77a','left',650);prt.tiles.forEach((f,i)=>drawPrint(g,45+i%3*310,195+Math.floor(i/3)*297,f,prt.mark[i]))});
const sc=grp(-.76,.3,.05,.22,pr);box(.66,.536,.04,DARK,0,.1,-.022,sc);plate(.62,.496,scr,0,.1,.001,sc,1);box(.05,.2,.04,DARK,0,-.2,-.03,sc);
Object.assign(foc.printer,{c:new T.Vector3(1.85,1.34,Z-.47),n:new T.Vector3(-.218,.02,-.976),w:.8,h:.72});
for(let i=0;i<6;i++){const m=mesh(new T.PlaneGeometry(.186,.18),new T.MeshBasicMaterial({visible:false}),(45+i%3*310+145-500)*.00062,.1+(400-(195+Math.floor(i/3)*297+140))*.00062,.006,sc,{cast:false});
 act(m,'printer','Print',()=>{if(G.pr||dead())return;prt.mark[i]=!prt.mark[i];tone(prt.mark[i]?620:420,.1,'triangle');
  if(prt.tiles.every((f,j)=>!!f==prt.mark[j])){const inKeys=$('keys').contains(document.activeElement);win();if(prt.n){G.pr=true;say(`That’s all of them. The printer shows ${G.pd.join('')}.`)}else{prt.n=1;batch();say(`Good eye. The first digit is ${G.pd[0]}. The next batch is harder to judge.`)}if(inKeys){list();$('keys').children[i]?.focus()}else list()}drawScr()});prt.acts.push(m.userData.act)}
batch();drawScr();

/* ---------- looking and moving ---------- */
let cur=null,yaw=.35,pit=-.06,ty=.35,tp=-.06,W=1,Hh=1,mx=innerWidth/2,my=innerHeight/2;const pos=new T.Vector3(0,1.58,0),q0=new T.Quaternion,qT=new T.Quaternion,pT=new T.Vector3(0,1.58,0),lk=new T.Matrix4,U=new T.Vector3(0,1,0),E=new T.Euler(0,0,0,'YXZ'),ray=new T.Raycaster,V2=new T.Vector2,timers=[];
const later=(f,ms)=>timers.push(setTimeout(f,ms));
const size=()=>{W=innerWidth;Hh=innerHeight;r.setPixelRatio(Math.min(devicePixelRatio||1,phone?1.6:1.8));r.setSize(W,Hh,false);cam.aspect=W/Hh;cam.fov=W<Hh?74:60;cam.updateProjectionMatrix()};addEventListener('resize',size);size();
function go(id){cur=id;$('bk').hidden=!id;$('lf').hidden=$('rt').hidden=!!id;if(id){const f=foc[id];ty=Math.atan2(f.n.x,f.n.z);tp=0;idle=1.2;inp=[];play=-1}list()}
const turn=d=>{ty=Math.round(ty/(PI/2)+d*.51)*PI/2;tp=-.05};
function list(){const k=$('keys');k.textContent='';if(!G.on||G.out)return;const add=(label,dn,upf,o)=>{const b=document.createElement('button');b.textContent=label;if(upf){b.onkeydown=e=>{if((e.key==' '||e.key=='Enter')&&!e.repeat){e.preventDefault();dn()}};b.onkeyup=e=>{if(e.key==' '||e.key=='Enter')upf()}}else b.onclick=dn;b.onfocus=()=>{hot=o};b.onblur=()=>{hot=null};k.append(b)};if(cur){for(const a of foc[cur].acts)add(a.label,a.fn,a.up,a.o)}else for(const f of Object.values(foc))add('Go to: '+f.name,()=>go(f.id),0,f.g)}
let hot=null;const pushes=new Map,push=o=>pushes.set(o,1);
function pick(){V2.set(mx/W*2-1,1-my/Hh*2);ray.setFromCamera(V2,cam);for(const h of ray.intersectObjects(S.children,true)){let o=h.object,a=null,f=null;if(o.isPoints)continue;while(o){a=a||o.userData.act;f=f||o.userData.focus;o=o.parent}if(a||f)return{a:a&&a.id==cur?a:null,f:f||a.id};return null}return null}
let dn=null,held=null;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);mx=e.clientX;my=e.clientY;dn={x:mx,y:my,ty,tp,m:0};if(!G.on||G.out)return;const p=pick();if(p?.a?.up){held=p.a;held.fn()}});
cv.addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;if(dn){const x=mx-dn.x,y=my-dn.y;dn.m=Math.max(dn.m,Math.hypot(x,y));if(!cur&&!held&&dn.m>6){ty=dn.ty+x*.0042*(W<Hh?1.4:1);tp=cl(dn.tp+y*.003,-.7,.6)}}});
const lift=()=>{if(held){held.up();held=null;dn=null;return}if(!dn)return;const m=dn.m;dn=null;if(m>9||!G.on||G.out)return;const p=pick();if(p?.a)p.a.fn();else if(p&&p.f!=cur)go(p.f);else if(!p&&cur)go(null)};cv.addEventListener('pointerup',lift);cv.addEventListener('pointercancel',()=>{if(held){held.up();held=null}dn=null});
$('lf').onclick=()=>turn(1);$('rt').onclick=()=>turn(-1);$('bk').onclick=()=>go(null);
addEventListener('keydown',e=>{if(!G.on||G.out)return;if(e.key=='Escape')go(null);else if(!cur&&e.key=='ArrowLeft')turn(1);else if(!cur&&e.key=='ArrowRight')turn(-1);else if(cur=='door'&&/^\d$/.test(e.key))foc.door.acts.find(a=>a.label=='Key '+e.key).fn()});
$('snd').onclick=()=>{mute=!mute;$('snd').textContent=mute?'Sound off':'Sound on';$('snd').setAttribute('aria-pressed',!mute)};
let hn=0,hk='';$('hint').onclick=()=>{const k=!G.power?'p':!G.lat?'l':!G.fun?'f':!G.pr?'r'+prt.n:'d';if(k!=hk){hk=k;hn=0}const L={p:['Something keeps sparking on the workbench. Go and look.','Hold the red button on the welder and let go just before 2 seconds.'],l:['The poster next to the door shows a pattern of orange and green.','Set the nine buttons beside the lattice to the same pattern as the poster.'],f:['The mushrooms glow in a certain order. Watch, then touch them in that order.',`The order is: ${seq.map(i=>['teal','yellow','orange','purple'][i]).join(', ')}.`],r:['The screen beside the 3D printer shows six prints. Some of them went wrong.','A good print has straight, even layers. Tap every print that looks different, and leave the good ones alone.',`Bad prints in this batch: ${prt.tiles.map((f,i)=>f?i+1:0).filter(Boolean).join(', ')}, counting from the top left.`],d:['The door display shows a lattice, a mushroom and a printer. Enter their numbers in that order.',`The code is ${G.dl}${G.df}${G.pd.join('')}.`]}[k[0]];say(L[Math.min(hn,L.length-1)],9);hn++};
const fmt=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
$('go').onclick=()=>{ac=new(window.AudioContext||window.webkitAudioContext||function(){return null});G.on=true;G.t0=performance.now();$('intro').hidden=true;$('hud').hidden=$('mv').hidden=false;ty=-.75;tp=-.06;list();tone(200,.08,'square',.05);say(phone?'Drag to look around. Tap things to step closer.':'Drag to look around. Click things to step closer.',7)};
$('again').onclick=()=>location.reload();
let leave=0;function escape(){go(null);$('mv').hidden=$('hud').hidden=true;$('say').classList.remove('on');leave=performance.now();const t=(leave-G.t0)/1000;let b=t;try{b=Math.min(t,+localStorage.getItem('lab-best')||1e9);localStorage.setItem('lab-best',b)}catch(e){}$('res').textContent=`It took you ${fmt(t)}${b<t-1?`. Your best is ${fmt(b)}`:''}. Behind the door are the projects I don’t show on the front page.`;setTimeout(()=>{$('end').hidden=false;$('end').querySelector('h1').focus()},still?600:3000)}

/* ---------- frame ---------- */
let last=performance.now(),nx=0,pw=0,fr=0;const v=new T.Vector3,aim=new T.Vector3(0,1.3,-3),damp=(a,b,k,dt)=>lp(a,b,1-Math.exp(-k*dt));
function frame(n){requestAnimationFrame(frame);const dt=Math.min(.05,(n-last)/1000),t=n/1000;last=n;fr++;
 if(G.on&&!G.out)$('time').textContent=fmt((n-G.t0)/1000);if(sayT&&n>sayT){$('say').classList.remove('on');sayT=0}
 // camera
 if(!G.on){ty=.35+Math.sin(t*.16)*.3;tp=-.05}
 if(leave){const k=cl((n-leave)/3200);pT.set(-.4,1.58,lp(0,-2.9,k*k*(3-2*k)));ty=Math.round(ty/(PI*2))*PI*2;tp=0;E.set(0,ty,0);qT.setFromEuler(E);hinge.rotation.y=damp(hinge.rotation.y,1.75,2.2,dt);glow.intensity=damp(glow.intensity,16,2,dt)}
 else if(cur){const f=foc[cur],tv=Math.tan(cam.fov*PI/360),d=Math.min(4.7,Math.max(f.h/2/tv*1.16,f.w/2/(tv*cam.aspect)*1.04));pT.copy(f.c).addScaledVector(f.n,d);pT.x=cl(pT.x,-X+.15,X-.15);pT.z=cl(pT.z,-Z+.15,Z-.15);if(!phone&&!still){v.copy(f.n).cross(U);pT.addScaledVector(v,-(mx/W-.5)*.16);pT.y-=(my/Hh-.5)*.1}lk.lookAt(pT,f.c,U);qT.setFromRotationMatrix(lk)}
 else{pT.set(0,1.58,0);E.set(tp,ty,0);qT.setFromEuler(E)}
 const k=still?1:1-Math.exp(-(dn&&!cur?16:4.2)*dt);cam.position.lerp(pT,k);cam.quaternion.slerp(qT,k);cam.updateMatrixWorld();
 // torch follows the pointer
 if(phone&&!dn||!G.on)V2.set(Math.sin(t*.7)*(G.on?.05:.3),(G.on?0:.1)+Math.cos(t*.5)*.05);else V2.set(mx/W*2-1,1-my/Hh*2);v.set(V2.x,V2.y,.5).unproject(cam).sub(cam.position).normalize();aim.lerp(v,1-Math.exp(-9*dt));torch.position.copy(cam.position).add(v.set(.12,-.12,0).applyQuaternion(cam.quaternion));torch.target.position.copy(cam.position).addScaledVector(aim,3);torch.intensity=lp(46,5,pw);
 // power
 const want=G.power?1:0;pw=damp(pw,want,1.6,dt);let fl=pw;if(want&&pw<.93&&!still)fl*=R()<.3?.35:1;lamp.intensity=30*fl;fill.intensity=4.5*fl;tubeM.emissiveIntensity=3*fl;hemi.intensity=.34+.2*fl;r.toneMappingExposure=lp(1.15,1.0,pw);const ek=.1+.5*fl;if(Math.abs(ek-envK)>.01){envK=ek;for(const m of allM)if(m.isMeshStandardMaterial)m.envMapIntensity=ek}
 // welding
 const h=hold<0?0:(n-hold)/1000;if(hold>=0||fr%20==0)drawG(G.power?0:h);weldY=damp(weldY,hold>=0?1:0,12,dt);horn.position.y=lp(.5,.284,weldY)+(hold>=0&&!still?Math.sin(t*300)*.0015:0);cap.position.y=lp(.02,.002,weldY);heat=damp(heat,hold>=0?cl(h/1.8)*3.5:G.power?.35:0,hold>=0?9:1.4,dt);seam.emissiveIntensity=heat;ridge.scale.y=G.power?.55:1;if(hold>=0&&h>.3)burst(1);
 nx-=dt;if(!G.power&&nx<0){nx=.8+R()*2.2;burst(12);sparkL.intensity=4;if(G.on)tone(1800+R()*1500,.05,'square',.012)}sparkL.intensity*=Math.exp(-9*dt);if(hold>=0){sparkL.color.set('#ff9a4a');sparkL.intensity=heat}for(let i=0;i<SN;i++){const s=sv[i];if(s[3]>0){s[3]-=dt;s[1]-=4*dt;for(let a=0;a<3;a++)sp[i*3+a]+=s[a]*dt;if(sp[i*3+1]<.03){sp[i*3+1]=.03;s[1]*=-.35}}else sp[i*3+1]=-9}sg.attributes.position.needsUpdate=true;
 // lattice, fungus, printer
 openL=damp(openL,G.lat?1:0,2,dt);if(G.lat&&openL<.995)layLat(openL);dgl.material.opacity=openL;for(const q of nodes)q.m.emissiveIntensity=q.v?.55*pw:.12*pw;
 dgf.material.opacity=damp(dgf.material.opacity,G.fun?1:0,2,dt);if(G.power&&!G.fun&&cur=='fungus'){if(play>=0){playT-=dt;if(playT<0){if(play<seq.length){pulse(seq[play++]);playT=.62}else{play=-1;idle=0}}}else{idle+=dt;if(!inp.length&&idle>(3)||idle>7){inp=[];play=0;playT=.1}}}
 mush.forEach((m,i)=>{m.g*=Math.exp(-3.2*dt);m.m.emissiveIntensity=.05+(G.fun?.7+.3*Math.sin(t*2+i):0)+m.g*2.6;const s=1+m.g*.07;m.b.scale.set(s,s,s)});
 if(G.power&&!still){const c=t*.35%1*14,i=Math.floor(c),a=(c-i)*PI*2;part.forEach((p,j)=>p.visible=j<=i);noz.position.set(Math.cos(a)*.1,.2+i*.0135,Math.sin(a)*.1+.03);gan.position.y=.225+i*.0135}
 for(const[o,p]of pushes){const q=p-dt*6;o.children.forEach(c=>{c.userData.z??=c.position.z;c.position.z=c.userData.z-Math.max(0,Math.sin(Math.max(0,q)*PI))*.012});q<=0?pushes.delete(o):pushes.set(o,q)}
 if(fr%4==0&&G.on&&!G.out&&!phone){const p=pick();cv.classList.toggle('hot',!!(p&&(p.a||p.f!=cur)))}
 r.render(S,cam)}
cam.position.copy(pT);requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Switch on the torch';
if(new URLSearchParams(location.search).has('test'))window.ER={prt,G,go,foc,seq,pat,nodes,mush,cam,down,up,W:()=>[W,Hh],at(o){const p=new T.Vector3;o.getWorldPosition(p);p.project(cam);return[(p.x+1)/2*W,(1-p.y)/2*Hh]}};
