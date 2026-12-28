// Being the cat: moving, seeing, wanting, and getting away with things.
import * as T from 'three';
import * as V from './engine.js?v=13';
import {M,solid,near,ground,ray,dyn,mtx} from './kit.js?v=13';
import {Cat} from './cat.js?v=13';
import {buildHome,home,things,spots,thing} from './home.js?v=13';
import {buildCity,city,anim,lanterns,perch,spotsOut,bridgeY} from './city.js?v=13';
import {buildLife,updateLife,L} from './life.js?v=13';
import * as A from './sound.js?v=13';
const {scene,camera,env,look,Q,calm,touch}=V,$=i=>document.getElementById(i),store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const pause=()=>new Promise(r=>setTimeout(r,20)),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},turn=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
await pause();V.resize();V.setTime(8.7);
const me=new Cat;scene.add(me.group);$('lmsg').textContent='Arranging the cushions…';await pause();buildHome();
$('lmsg').textContent='Building a town…';await pause();buildCity();$('lmsg').textContent='Waking the neighbours…';await pause();buildLife();

// ---------- the player
const P={pos:new T.Vector3(spots.sofa.x,spots.sofa.y,spots.sofa.z),v:new T.Vector3,yaw:spots.sofa.ry,ground:null,air:false,airT:0,mode:'pose',pose:'lounge',poseT:0,poseEnd:0,then:null,sneak:false,fast:false,swiping:0,inside:true,wet:0,swim:false,climb:null,mantle:null,vy:0,hold:0,carry:null,ySmooth:spots.sofa.y};
const need={food:.55,water:.6,sleep:.8,fun:.35},save=store.get('gk1')||{done:{},tiles:[]};save.done||={};save.tiles||=[];
const cam={yaw:Math.PI/2,pitch:-.12,dist:1.25,pov:false,mix:0,p:new T.Vector3,flip:0,to:false,shake:0};
let state='title',time=0,T0=0,knocked=0,bowl=.0,zoom=0,playable=false,muted=false;
const TASK=[['wake','Wake up from the best nap'],['eat','Get your human to fill the bowl'],['drink','Have a drink'],['scratch','Sharpen your claws'],['groom','Wash your face'],['box','Sit in the box'],['knock','Push five things off tables'],['wool','Chase the ball of wool'],['sill','Watch the street from the windowsill'],['litter','Use the litter tray'],['rub','Greet your human properly'],
  ['out','Slip out through the cat flap'],['stroke','Be stroked by a passer-by'],['friends','Touch noses with three cats'],['mouse','Catch a mouse'],['gift','Bring your human a present'],['birds','Scatter the pigeons'],['fly','Bat at a butterfly'],['fish','Steal a herring from the market'],['tree','Climb a tree'],['roof','Stand on a rooftop'],['rail','Walk a bridge along its railing'],['boat','Ride the barge'],['swim','Fall in the canal'],['tulip','Stroll through the tulips'],['zoom','Midnight zoomies: earn the name Flash'],['tiles','Find all ten Delft tiles']];
let sayT=0;function say(t,s='',ms=3200){$('say').innerHTML='';$('say').append(t);if(s){const q=document.createElement('small');q.textContent=s;$('say').append(q)}$('say').classList.add('on');sayT=time+ms/1000}
function done(id){if(save.done[id])return;save.done[id]=1;store.set('gk1',save);const n=Object.keys(save.done).length;say(TASK.find(t=>t[0]===id)[1],`Written in your diary · ${n} of ${TASK.length}`);A.good();need.fun=cl(need.fun+.2);if(!$('book').hidden)book()}

// Delft tiles, tucked away in cat places
const TILE=[[3.3,2.24,-4.85,'on the bookshelf'],[-2.7,2.66,-20.8,'on a garden shed'],[17.9,.40,-6.7,'in the alley'],[13.2,.76,8.9,'on the houseboat'],[-.4,9.10,-7,'on your own roof'],[35,8.90,-6,'on a roof to the east'],[-22,1.12,12,'on the west bridge'],[-58,1.65,20,'on the fountain'],[62,-.2,8.4,'on the park jetty'],[78,4.5,-8.5,'on the mill gallery']];
{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.drawImage(M.delft.map.image,0,0,M.delft.map.image.width/4,M.delft.map.image.height/4,0,0,256,256);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const mt=[0,1,2,3].map(()=>new T.MeshStandardMaterial({color:'#e8e6dc',roughness:.4}));const f=new T.MeshStandardMaterial({map:t,roughness:.12,emissive:'#fff',emissiveMap:t,emissiveIntensity:.25});TILE.forEach((q,i)=>{const m=new T.Mesh(new T.BoxGeometry(.15,.15,.014),[...mt,f,f]);m.position.set(q[0],q[1]+.14,q[2]);m.castShadow=true;m.visible=!save.tiles.includes(i);scene.add(m);q.m=m})}
solid(3.0,3.7,2.2,2.23,-5,-4.7);

// ---------- light that follows the day
const pool=Array.from({length:touch?2:4},()=>{const l=new T.PointLight('#ffb765',0,11,1.7);scene.add(l);return l});
const wind=new T.Mesh();
const rainM=(()=>{const n=touch?500:1400,p=[],s=9;for(let i=0;i<n;i++){const x=(Math.random()-.5)*s*2,y=Math.random()*8,z=(Math.random()-.5)*s*2;p.push(x,y,z,x+.02,y+.34,z)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));const m=new T.LineSegments(g,new T.LineBasicMaterial({color:'#cfdbe4',transparent:true,opacity:.0,depthWrite:false}));m.frustumCulled=false;m.layers.set(1);m.visible=false;scene.add(m);return m})();
const dust=(()=>{const n=170,p=[];for(let i=0;i<n;i++)p.push(-3.2+Math.random()*4.5,Math.random()*2.4,-.5-Math.random()*4);const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),r=x.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'#fff');r.addColorStop(1,'#fff0');x.fillStyle=r;x.fillRect(0,0,32,32);const m=new T.Points(g,new T.PointsMaterial({map:new T.CanvasTexture(c),size:.012,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending,color:'#ffe2b0'}));m.layers.set(1);scene.add(m);return m})();
let rainWant=0,rainT=150,lastHour=8;
function weather(dt){
  const h=env.time,sp=(playable?1:0)*(h>21.4||h<5.4?2.2:1)*(P.pose==='sleep'&&P.mode==='pose'&&P.poseT>1?28:1);V.setTime(h+dt/60*sp);
  rainT-=dt*(sp>5?6:1);if(rainT<0){rainWant=rainWant?0:.6+Math.random()*.4;rainT=rainWant?55+Math.random()*40:170+Math.random()*160}env.rain+=(rainWant-env.rain)*Math.min(1,dt*.12);if(env.rain<.01&&!rainWant)env.rain=0;
  env.wetU.value+=((env.rain>.15?1:0)-env.wetU.value)*Math.min(1,dt*(env.rain>.15?.12:.02));
  rainM.visible=env.rain>.08;if(rainM.visible){rainM.position.set(camera.position.x,Math.floor(0)+(-(time*9)%8)+camera.position.y-2,camera.position.z);rainM.material.opacity=env.rain*(P.inside?0:.34)}
  const N=env.night,H=Math.floor(env.time);if(H!==lastHour){lastHour=H;const d=Math.hypot(P.pos.x+76,P.pos.z),v=cl(1.1-d/130,.12,1)*(P.inside?.4:1),n=((H+11)%12)+1;for(let i=0;i<Math.min(n,6);i++)setTimeout(()=>A.bell(v),i*1500)}
  if(env.dayU)env.dayU.value=(1-N*.97)*(1-env.rain*.4);if(env.nightU)env.nightU.value=N*(env.time>23||env.time<5.5?.55:1);M.lamp.emissiveIntensity=.05+N*5;const lit=ss(18.2,20,env.time)+(1-ss(5.5,7.5,env.time)),I=cl(lit);spots.lights.forEach((l,i)=>l.intensity=.25+I*(i?7.5:6.5));M.lampIn.emissiveIntensity=.35+I*2.4;
  if(N>.02&&!P.inside){lanterns.sort((a,b)=>a.distanceToSquared(P.pos)-b.distanceToSquared(P.pos));pool.forEach((l,i)=>{const q=lanterns[i];l.position.copy(q);l.intensity=N*13*cl(1.6-q.distanceTo(P.pos)/16)})}else pool.forEach(l=>l.intensity=0);
  look.dark.value=N;look.expo.value+=((P.inside?1.42-.42*look.cat.value*(1-N):1)*(1+.45*N)-look.expo.value)*Math.min(1,dt*1.6);
  const el=env.sun.y;dust.visible=P.inside&&N<.4;dust.material.opacity=.55*(1-env.rain)*cl(el*2);dust.position.set(.08*Math.sin(time*.2),.10*Math.sin(time*.13),.1*Math.sin(time*.17));
}

// ---------- controls
const K={},hit=new Set;const mv={x:0,y:0};let lock=false,sens=.0024;
let paused=false,pauseAt=0;
function setPause(on){if(on===paused||on&&(state!=='play'||!$('book').hidden)||performance.now()-pauseAt<250)return;pauseAt=performance.now();paused=on;$('pause').hidden=!on;for(const k in K)K[k]=false;hit.clear();drag=null;edge=0;A.halt(on);if(on){document.exitPointerLock?.();$('bGo').focus({preventScroll:true})}else{document.activeElement?.blur();grab()}}
const press=k=>{if(!K[k])hit.add(k);K[k]=true},free=k=>K[k]=false;
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey&&e.code!=='ControlLeft')return;if(state==='title'&&e.code==='Enter'&&document.activeElement!==$('go'))return begin();if(state!=='play')return;if(paused){if(!e.repeat&&(e.code==='KeyP'||e.code==='Escape'))setPause(false);return}if(e.code==='Escape'&&!$('book').hidden)return toggleBook();if(!e.repeat&&(e.code==='KeyP'||e.code==='Escape'))return setPause(true);if(['Space','Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)&&$('book').hidden)e.preventDefault();if(e.repeat)return;if(e.code==='Tab'||e.code==='KeyJ'){if($('book').hidden||e.code==='KeyJ')toggleBook();return}press(e.code)});
addEventListener('keyup',e=>free(e.code));addEventListener('blur',()=>{for(const k in K)K[k]=false});
const cv=$('c');cv.addEventListener('click',()=>{if((state==='play'||state==='wake')&&$('book').hidden)grab()});document.addEventListener('pointerlockchange',()=>{const had=lock;lock=document.pointerLockElement===cv;if(had&&!lock)setPause(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden)setPause(true)});addEventListener('resize',()=>{if(paused){V.mirror();V.draw()}});
let edge=0;const grab=()=>{if(!touch&&!lock)try{cv.requestPointerLock()?.catch?.(()=>{})}catch{}};
const turnCam=(dx,dy,k=1)=>{dx=cl(dx,-220,220);dy=cl(dy,-220,220);if(state==='wake'){if(T0<2.8||Math.abs(dx)+Math.abs(dy)<2)return;T0=Math.max(T0,5.95)}cam.yaw-=dx*sens*k;cam.pitch=cl(cam.pitch-dy*sens*k,-1.35,1.25);cam.idle=0};
let drag=null;cv.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||!lock)drag={id:e.pointerId,x:e.clientX,y:e.clientY};if(lock&&e.button===0)press('KeyF')});addEventListener('pointerup',e=>{if(drag&&drag.id===e.pointerId)drag=null;free('KeyF')});
addEventListener('pointermove',e=>{if(paused||state!=='play'&&state!=='wake'||!$('book').hidden)return;if(lock)return turnCam(e.movementX,e.movementY);else if(drag&&drag.id===e.pointerId){turnCam(e.clientX-drag.x,e.clientY-drag.y,touch?2.1:1.6);drag.x=e.clientX;drag.y=e.clientY}else if(!drag&&e.pointerType==='mouse'){const x=e.clientX/innerWidth;edge=e.target!==cv?0:x>.93?(x-.93)/.07:x<.07?(x-.07)/.07:0;turnCam(e.movementX,e.movementY,1.3)}});document.addEventListener('mouseleave',()=>edge=0);   // without a captured mouse, simply moving it still turns his head
cv.addEventListener('wheel',e=>{if(state==='play'){e.preventDefault();cam.dist=cl(cam.dist*(1+Math.sign(e.deltaY)*.1),.6,3.4)}},{passive:false});
{const s=$('stick'),n=s.firstElementChild;let id=null;const m=e=>{const r=s.getBoundingClientRect(),R=r.width/2,x=(e.clientX-r.left-R)/R*1.3,y=(e.clientY-r.top-R)/R*1.3,l=Math.max(1,Math.hypot(x,y));mv.x=x/l;mv.y=-y/l;n.style.transform=`translate(${mv.x*R*.55}px,${-mv.y*R*.55}px)`};s.addEventListener('pointerdown',e=>{id=e.pointerId;s.setPointerCapture(id);m(e)});s.addEventListener('pointermove',e=>e.pointerId===id&&m(e));const u=()=>{id=null;mv.x=mv.y=0;n.style.transform=''};s.addEventListener('pointerup',u);s.addEventListener('pointercancel',u);
for(const b of $('acts').children){b.addEventListener('pointerdown',e=>{e.preventDefault();press(b.dataset.k)});for(const q of['pointerup','pointercancel','pointerleave'])b.addEventListener(q,()=>free(b.dataset.k))}}
$('prompt').onclick=()=>press('KeyE');$('bBook').onclick=toggleBook;$('bPause').onclick=()=>setPause(true);$('bGo').onclick=()=>setPause(false);$('bQuit').onclick=quit;$('bSnd').onclick=()=>{muted=!muted;A.mute(muted);$('bSnd').textContent=muted?'Sound off':'Sound on'};
function toggleBook(){const b=$('book');b.hidden=!b.hidden;if(!b.hidden){document.exitPointerLock?.();book();b.scrollTop=0;b.querySelector('button').focus({preventScroll:true})}else document.activeElement?.blur()}
function book(){const b=$('book'),n=Object.keys(save.done).length;b.innerHTML='<h2>Flash’s diary</h2><p></p><ul></ul><p id="tl"></p><div class="row"><button id="x1">Close</button><button id="x2">Start a new diary</button></div>';b.querySelector('p').textContent=n===TASK.length?'Everything done. Time for a nap.':`${n} of ${TASK.length} things worth doing. No hurry.`;
  const u=b.querySelector('ul');for(const[i,t]of TASK){const l=document.createElement('li');l.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 11l5 5L17 4"/></svg>';l.append(t);if(save.done[i])l.className='d';else l.firstChild.innerHTML='<circle cx="10" cy="10" r="7"/>';u.append(l)}
  $('tl').textContent=`Delft tiles found: ${save.tiles.length} of 10.`+(save.tiles.length<10?' Still out there: '+TILE.filter((q,i)=>!save.tiles.includes(i)).slice(0,3).map(q=>q[3]).join(', ')+'.':'');$('x1').onclick=toggleBook;$('x2').onclick=()=>{if(!$('x2').dataset.sure){$('x2').dataset.sure=1;$('x2').textContent='Erase everything? Press again';return}save.done={};save.tiles=[];save.friends={};store.set('gk1',save);TILE.forEach(q=>q.m.visible=true);book()}}

// ---------- needs
const ICON={food:['#e9b765','M8 17c0-5 5-8 9-6 3-2 7 0 7 3 0 5-5 9-8 9s-8-2-8-6zM24 14l5-4v10l-5-3'],water:['#7fb7e0','M20 8c0 0-8 9-8 15a8 8 0 0016 0c0-6-8-15-8-15z'],sleep:['#c3aee6','M13 13h8l-8 9h8M23 20h6l-6 7h6'],fun:['#f09a8a','M20 11a9 9 0 100 18 9 9 0 000-18zM12 17c5 0 11 3 14 9M15 13c6 1 11 5 13 10']};
for(const[k,[c,d]]of Object.entries(ICON)){const e=document.createElement('div');e.className='n';e.id='n-'+k;e.innerHTML=`<svg viewBox="0 0 40 40" aria-hidden="true"><circle class="b" cx="20" cy="20" r="17.5"/><circle class="r" cx="20" cy="20" r="17.5" stroke="${c}" stroke-dasharray="110" stroke-dashoffset="0"/><path class="i" d="${k==='food'?d:d}"/></svg>${{food:'Food',water:'Water',sleep:'Rest',fun:'Fun'}[k]}`;$('needs').append(e)}
let needT=0;function needs(dt){need.food=cl(need.food-dt/620);need.water=cl(need.water-dt/540);need.fun=cl(need.fun-dt/480);need.sleep=cl(need.sleep-dt/760);if(P.mode==='pose'){if(P.pose==='sleep')need.sleep=cl(need.sleep+dt/16);else if(P.pose==='loaf')need.sleep=cl(need.sleep+dt/60)}
  needT-=dt;if(needT<0){needT=.4;for(const k in need){const e=$('n-'+k);e.querySelector('.r').style.strokeDashoffset=110*(1-need[k]);e.classList.toggle('low',need[k]<.2)}const h=Math.floor(env.time),m=Math.floor(env.time%1*6)*10;$('clock').firstChild.textContent=h+':'+String(m).padStart(2,'0');$('clock').lastChild.textContent=place()}}
function place(){const{x,z,y}=P.pos;if(P.inside)return z>-5.1?'Home, the canal room':'Home, the kitchen';if(P.swim)return'In the canal';if(y>5&&z>-10.5&&z<.5)return'On the rooftops';if(x<-47)return'The market square';if(x>49)return'The mill park';if(z<-10)return'The back gardens';if(z<0)return'The alley';if(Math.abs(z-12)<8&&(Math.abs(x+22)<3||Math.abs(x-26)<3))return'On the bridge';if(z>7&&z<17)return'On the water';return z<12?'The north quay':'The south quay'}

// ---------- doing things
function doPose(p,sec=0,then){P.mode='pose';P.pose=p;P.poseT=0;P.poseEnd=sec;P.then=then||null;P.v.set(0,0,0);me.pose(p)}
const up=()=>{P.mode='free';P.pose=null;P.then=null;A.purr(0)};
const face=(x,z)=>P.yaw=Math.atan2(x-P.pos.x,z-P.pos.z);
const d2=(x,z)=>Math.hypot(x-P.pos.x,z-P.pos.z),fwd=new T.Vector3;
function options(){
  const o=[],p=P.pos,add=(t,d,m,f)=>{if(d<m)o.push([d/m,t,f])};if(P.mode==='climb'||P.swim||P.air)return o;
  if(P.inside&&p.y<.3){
    add(bowl>0?'Eat':'Meow for food',d2(spots.food.x,spots.food.z),.62,()=>{face(spots.food.x,spots.food.z);if(bowl>0)doPose('eat',4.5,()=>{need.food=cl(need.food+.6);bowl=Math.max(0,bowl-.5);done('eat')});else callHuman()});
    add('Drink',d2(spots.water.x,spots.water.z),.45,()=>drink(spots.water.x,spots.water.z));add('Use the litter tray',d2(spots.litter.x,spots.litter.z),.85,()=>{p.set(spots.litter.x,.15,spots.litter.z);doPose('sit',3,()=>{A.hiss(1500,.5,.1);done('litter')})});
    add('Sit in the box',d2(spots.box.x,spots.box.z),.75,()=>{p.set(spots.box.x,.03,spots.box.z);doPose('loaf',0);need.fun=cl(need.fun+.15);done('box')});}
  const h=L.owner,hg=h.group.position;if(P.inside&&p.y<.8&&h.st!=='fill'){if(P.carry)add('Present your catch',d2(hg.x,hg.z),1.3,()=>{face(hg.x,hg.z);const m=P.carry;P.carry=null;scene.add(m.g);m.g.position.set(p.x+Math.sin(P.yaw)*.3,0,p.z+Math.cos(P.yaw)*.3);m.held=false;m.on=0;m.back=14;m.g.rotation.set(0,P.yaw,1.4);done('gift');say('“Oh. Flash. Thank you.”','They love it.')});else add('Rub against your human',d2(hg.x,hg.z),1.15,()=>{face(hg.x,hg.z);if(h.st==='sit'&&h.mode==='sit')h.look=.25;doPose('rub',5,()=>{done('rub');need.fun=cl(need.fun+.2)});A.purr(1)})}
  for(const w of L.walkers){const q=w.group.position;if(!P.inside&&p.y<.5)add('Ask for a stroke',d2(q.x,q.z),1.9,()=>{A.meow(1.05,.25);w.st='pet';w.wait=5.5;face(q.x,q.z);doPose(Math.random()<.5?'belly':'rub',5.2,()=>{done('stroke');need.fun=cl(need.fun+.25)});A.purr(1)})}
  for(const c of L.cats){const q=c.c.group.position;if(Math.abs(q.y-p.y)<.5&&c.met<=0)add('Touch noses with '+c.name,d2(q.x,q.z),1.1,()=>{face(q.x,q.z);c.met=60;doPose('sit',2,()=>{save.friends={...(save.friends||{}),[c.name]:1};store.set('gk1',save);need.fun=cl(need.fun+.2);A.meow(1.35,.2,1);say(c.name+' is a friend now.');if(Object.keys(save.friends).length>=3)done('friends')})})}
  const f=spotsOut.fish;add('Steal a herring',Math.hypot(f.x-p.x,f.z-p.z),1.5,()=>{if(p.y<.6){say('Too low.','Jump up onto the counter.');return}doPose('eat',2.2,()=>{need.food=1;done('fish');A.meow(.55,.22);say('“Flash! Dief!”','He knows your name. Run.')})});
  const w=spotsOut.fountain;if(Math.abs(d2(w.x,w.z)-1.95)<.5&&p.y<.8)o.push([.8,'Drink from the fountain',()=>drink(w.x,w.z)]);
  if(P.scratch)o.push([.25,'Scratch',()=>{const s=P.scratch;P.yaw=Math.atan2(s[0],s[1]);doPose('scratch',3.2,()=>{done('scratch');need.fun=cl(need.fun+.1)})}]);
  if(P.inside&&p.z>-.8&&p.x<-.1&&p.y>.6&&p.y<.8)o.push([.7,'Watch the street',()=>{P.yaw=0;doPose('sit',0);done('sill');need.fun=cl(need.fun+.15)}]);
  if(P.ground?.soft&&P.mode==='free')o.push([.95,'Nap here',()=>doPose('sleep')]);
  return o.sort((a,b)=>a[0]-b[0]);
}
function drink(x,z){face(x,z);doPose('eat',4,()=>{need.water=1;done('drink')})}
function callHuman(){P.meowT=P.meowD=A.meow(1,.35);const h=L.owner;if(h.st==='sit'&&bowl<=0&&P.inside){h.st='fill';h.path=[[.55,-2.9],[0,-4.6],[-.6,-5.6],[-1.5,-6.05]];say('“Coming, Flash!”','Good human.')}}
function meow(){if(P.inside&&bowl<=0&&need.food<.75)callHuman();else P.meowT=P.meowD=A.meow(.94+Math.random()*.15,.32,Math.random()<.25?1:0)}
function swipe(){if(P.swiping)return;P.swiping=.001;P.swiped=false}
function strike(){fwd.set(Math.sin(P.yaw),0,Math.cos(P.yaw));const cx=P.pos.x+fwd.x*.3,cz=P.pos.z+fwd.z*.3;let n=0;A.hiss(1800,.09,.05);
  for(const t of things){const p=t.m.position,d=Math.hypot(p.x-cx,p.z-cz);if(d<.34+t.r&&p.y>P.pos.y-.35&&p.y<P.pos.y+.5){t.rest=false;const k=t.round?1.5:1;t.v.set(fwd.x*1.5*k+(Math.random()-.5)*.4,.7,fwd.z*1.5*k+(Math.random()-.5)*.4);t.w.set(fwd.z*6,Math.random()*4-2,-fwd.x*6);t.fell=p.y;n++;if(t.toy)done('wool');need.fun=cl(need.fun+.06)}}
  if(n)A.clink(.5,false)}
function toys(dt){for(const t of things){const p=t.m.position;const near1=Math.hypot(p.x-P.pos.x,p.z-P.pos.z);if(t.toy&&near1<.2&&Math.abs(p.y-P.pos.y)<.2&&P.v.lengthSq()>.3){t.rest=false;t.v.x=P.v.x*1.35;t.v.z=P.v.z*1.35;t.v.y=.5;if(t===spots.yarn)done('wool')}
    if(t.rest)continue;t.v.y-=9.8*dt;const px=p.x,pz=p.z;p.addScaledVector(t.v,dt);
    for(const c of near(p.x-t.r,p.x+t.r,p.z-t.r,p.z+t.r))if(c.y1>p.y+.03&&c.y0<p.y+t.h){const ox=Math.min(p.x+t.r-c.x0,c.x1-p.x+t.r),oz=Math.min(p.z+t.r-c.z0,c.z1-p.z+t.r);if(ox<oz){p.x=px;t.v.x*=-.4}else{p.z=pz;t.v.z*=-.4}break}
    const g=ground(p.x,p.z,p.y+.06,.01).y;if(p.y<=g){const sp=-t.v.y;p.y=g;if(sp>.7){A.clink(cl(sp/5),t.glass);t.v.y=sp*.32}else t.v.y=0;if(t.fell&&t.fell-g>.3){t.fell=0;knocked++;need.fun=cl(need.fun+.1);if(knocked===1)say('Gravity still works.');if(knocked>=5)done('knock')}t.v.x*=t.round?.985:.8;t.v.z*=t.round?.985:.8;t.w.multiplyScalar(.8);if(t.round){t.w.set(t.v.z/t.r,0,-t.v.x/t.r)}if(!t.round&&t.h>.07&&!t.toy){t.tip=1}if(t.v.lengthSq()<.004){t.rest=true}}
    if(p.y<-3){t.rest=true;t.m.visible=false}
    if(t.round){const a=t.w.length();if(a>.01)t.m.rotateOnWorldAxis(fwd.copy(t.w).divideScalar(a),a*dt)}else if(t.tip&&t.rest){t.m.rotation.set(0,t.m.rotation.y,1.5);p.y+=t.r*.9}else{t.m.rotation.x+=t.w.x*dt;t.m.rotation.z+=t.w.z*dt}}}

// ---------- moving
const RAD=.115,STEP=.2,G=11.2,buf=[];
function push(x,z,y,h){let mx=0,mz=0,hitc=null;for(const c of near(x-RAD,x+RAD,z-RAD,z+RAD,buf)){if(c.y1<=y+STEP||c.y0>=y+h)continue;const a=x+RAD-c.x0,b=c.x1-x+RAD,d=z+RAD-c.z0,e=c.z1-z+RAD,m=Math.min(a,b,d,e);if(m<=0)continue;let px=0,pz=0;if(m===a)px=-a;else if(m===b)px=b;else if(m===d)pz=-d;else pz=e;x+=px;z+=pz;mx+=px;mz+=pz;if(!hitc||c.climb)hitc=Object.assign({},{c,nx:-Math.sign(px),nz:-Math.sign(pz)})}return[mx,mz,hitc]}
function physics(dt,wx,wz,want){
  const p=P.pos,h=P.sneak?.2:.3;P.scratch=null;
  if(P.mantle){const m=P.mantle;m.t+=dt/m.d;const k=Math.min(1,m.t),e=k*k*(3-2*k);p.set(m.a.x+(m.b.x-m.a.x)*ss(.35,1,k),m.a.y+(m.b.y-m.a.y)*ss(0,.7,k),m.a.z+(m.b.z-m.a.z)*ss(.35,1,k));if(k>=1){P.mantle=null;P.air=false;P.v.set(m.dx*.6,0,m.dz*.6);me.squash=.5;A.step('soft',1)}return}
  if(P.mode==='climb'){const c=P.climb,f=cl(wx*c.nx+wz*c.nz,-1,1)||0;p.y+=f*1.55*dt;me.phase+=Math.abs(f)*dt*2.4;P.yaw=Math.atan2(c.nx,c.nz);if(Math.abs(f)>.1&&(P.clT=(P.clT||0)-dt)<0){P.clT=.24;A.hiss(2600,.05,.04)}
    if(p.y+.12>c.c.y1){P.mantle={t:0,d:.38,a:p.clone(),b:new T.Vector3(p.x+c.nx*.34,Math.max(c.c.y1,ground(p.x+c.nx*.34,p.z+c.nz*.34,c.c.y1+.5).y),p.z+c.nz*.34),dx:c.nx,dz:c.nz};P.mode='free';if(c.c.y1>2.4&&c.c.y1<5)done('tree')}
    else if(hit.has('Space')){P.mode='free';P.air=true;P.v.set(-c.nx*2.4,3.4,-c.nz*2.4);P.yaw+=Math.PI;P.airT=0}else if(ground(p.x,p.z,p.y+.02).y>=p.y-.01&&f<0){P.mode='free';P.climbWait=.5}return}
  const sp=want*(P.swim?.42:1),k=P.air?2.2:P.swim?3:9;P.v.x+=(wx*sp-P.v.x)*Math.min(1,dt*k);P.v.z+=(wz*sp-P.v.z)*Math.min(1,dt*k);
  p.x+=P.v.x*dt;p.z+=P.v.z*dt;if(P.ground?.dyn&&!P.air){p.x+=P.ground.dx*(dt/P.frame)}
  const s=Math.sin(P.yaw),c=Math.cos(P.yaw);let a=push(p.x,p.z,p.y,h);p.x+=a[0];p.z+=a[1];const b=push(p.x+s*.17,p.z+c*.17,p.y+.02,h);p.x+=b[0];p.z+=b[1];
  const hc=b[2]||a[2];if(hc){const f=wx*hc.nx+wz*hc.nz;if(hc.c.scratch||hc.c.climb)P.scratch=[hc.nx,hc.nz];P.climbWait=(P.climbWait||0)-dt;
    if(f>.5&&want>.3){const top=hc.c.y1-p.y;
      if(hc.c.climb&&top>.75&&(P.air||K.Space)&&!(P.climbWait>0)&&!P.swim){P.mode='climb';P.climb=hc;P.air=false;P.v.set(0,0,0);if(hc.nx)p.z=cl(p.z,hc.c.z0+Math.min(.1,(hc.c.z1-hc.c.z0)/2),hc.c.z1-Math.min(.1,(hc.c.z1-hc.c.z0)/2));else p.x=cl(p.x,hc.c.x0+Math.min(.1,(hc.c.x1-hc.c.x0)/2),hc.c.x1-Math.min(.1,(hc.c.x1-hc.c.x0)/2));me.phase=0;return}
      if((P.air&&P.airT>.12||P.swim)&&top>.02&&top<.72){const tx=p.x+hc.nx*.40,tz=p.z+hc.nz*.40;let ok=true;for(const q of near(tx-.08,tx+.08,tz-.08,tz+.08,buf))if(q.y1>hc.c.y1+.22&&q.y0<hc.c.y1+.24)ok=false;if(ok){P.mantle={t:0,d:.2+top*.28,a:p.clone(),b:new T.Vector3(tx,hc.c.y1,tz),dx:hc.nx,dz:hc.nz};P.swim=false;return}}}}
  if(!P.scratch&&!P.air&&!P.swim){const fx=p.x+s*.36,fz=p.z+c*.36;for(const q of near(fx-.07,fx+.07,fz-.07,fz+.07,buf))if((q.scratch||q.climb)&&q.y0<p.y+.3&&q.y1>p.y+.35){P.scratch=[s,c];break}}
  const g=ground(p.x,p.z,p.y+STEP+.01,.06),wet=p.y<V.WATER+.03&&g.y<V.WATER-.3;
  if(P.swim){p.y+=(V.WATER-.13-p.y)*Math.min(1,dt*6);P.wet=1;if(g.y>V.WATER-.25){P.swim=false;p.y=Math.max(p.y,g.y);P.air=false}return}
  if(P.air){P.airT+=dt;P.v.y-=G*dt*(P.hold>0&&K.Space?.45:1);P.hold-=dt;const oy=p.y;p.y+=P.v.y*dt;
    if(P.v.y>0)for(const q of near(p.x-.06,p.x+.06,p.z-.06,p.z+.06,buf))if(q.y0>=oy+h-.05&&q.y0<p.y+h){p.y=q.y0-h;P.v.y=0}
    if(P.v.y<=0){const q=ground(p.x,p.z,Math.max(oy,p.y)+.05,.07);if(p.y<=q.y){land(q)}else if(p.y<V.WATER-.05&&q.y<V.WATER-.3){P.swim=true;P.air=false;A.splash();done('swim');say('Water. Everywhere.','Look for the stone steps in the quay.');if(P.carry){P.carry.held=false;P.carry.on=0;P.carry.g.visible=false;P.carry.back=9;scene.add(P.carry.g);P.carry=null}}}}
  else if(g.y>p.y-STEP-.02){p.y=g.y;P.ground=g.s}else{P.air=true;P.airT=0;P.v.y=0;P.hold=0}
}
function land(q){const v=-P.v.y;P.pos.y=q.y;P.air=false;P.ground=q.s;P.v.y=0;me.squash=cl(v/6,.1,1);if(v>1.5)A.hiss(300,.09,.05*Math.min(4,v),1,'lowpass');if(q.y>7)done('roof')}
function jump(){if(P.mode==='climb')return;if(P.air||P.mantle||P.swim)return;P.air=true;P.airT=0;P.hold=.2;P.v.y=P.sneak?5.5:4.7;const s=Math.hypot(P.v.x,P.v.z);if(P.sneak){P.v.x+=Math.sin(P.yaw)*2;P.v.z+=Math.cos(P.yaw)*2}A.hiss(700,.06,.03);me.squash=.3}
function event(n,o){if(n==='filled'){bowl=1;if(P.inside)say('“Flash! Dinner!”')}else if(n==='bell')A.bikeBell(cl(1.3-d2(o.x,o.z)/9));else if(n==='fly'){A.hiss(1200,.4,.09,.7);need.fun=cl(need.fun+.03);P.scat=(P.scat||0)+1;if(P.scat>5)done('birds')}
  else if(n==='fly2'){done('fly');need.fun=cl(need.fun+.1)}else if(n==='mouse'&&!P.carry&&P.mode==='free'){P.carry=o;o.held=true;me.B.head.add(o.g);o.g.position.set(.0,-.047,.082);o.g.rotation.set(0,1.57,0);o.g.scale.setScalar(.8);A.tone(3200,.12,.07,'sine',4200);done('mouse');need.fun=1;say('Got one.','Take it home to your human, or press E near them.')}}

const wish=new T.Vector3;let stepD=0,frameN=0,zoomT=0,tulT=0,railT=0;
function player(dt){
  let ix=mv.x,iy=mv.y;if(K.KeyW)iy+=1;if(K.KeyS)iy-=1;if(K.KeyA)ix-=1;if(K.KeyD)ix+=1;
  const tx=(K.ArrowRight?1:0)-(K.ArrowLeft?1:0)+(lock||drag?0:edge),ty=(K.ArrowDown?1:0)-(K.ArrowUp?1:0);cam.idle=(cam.idle||0)+dt;if((tx||ty)&&$('book').hidden){cam.sx=(cam.sx||0)+(tx-(cam.sx||0))*Math.min(1,dt*9);cam.sy=(cam.sy||0)+(ty-(cam.sy||0))*Math.min(1,dt*9);turnCam(cam.sx*2.1*dt/sens,cam.sy*1.5*dt/sens)}else cam.sx=cam.sy=0;
  if(P.mode==='free'&&cam.idle>1.4&&Math.hypot(P.v.x,P.v.z)>.5){const d=Math.atan2(Math.sin(P.yaw-cam.yaw),Math.cos(P.yaw-cam.yaw));if(Math.abs(d)<2.2)cam.yaw+=d*Math.min(1,dt*(cam.pov?1.8:1.3)*(Math.abs(d)>1?.3:1))}/* drift round behind him when the player is not looking about */let l=Math.hypot(ix,iy);if(l>1){ix/=l;iy/=l;l=1}if(!$('book').hidden)ix=iy=l=0;
  const s=Math.sin(cam.yaw),c=Math.cos(cam.yaw);wish.set(s*iy-c*ix,0,c*iy+s*ix);const wl=wish.length();if(wl>.01)wish.divideScalar(wl);
  P.sneak=!!(K.ControlLeft||K.KeyX);const run=K.ShiftLeft||K.ShiftRight||(touch&&l>.95);const tired=need.sleep<.08?.7:1;let want=l<.08?0:(P.sneak?.8:run?5.4:touch?1+l*1.6:2.3)*tired;P.fast=Math.hypot(P.v.x,P.v.z)>3.2;
  if(P.mode==='pose'){P.poseT+=dt;if(P.poseEnd&&P.poseT>P.poseEnd){const f=P.then;up();f&&f()}else if((want>0&&P.poseT>.35||hit.has('Space'))&&(!P.poseEnd||P.pose==='groom')){if(P.pose==='sleep'||P.pose==='lounge'){doPose('stretch',1.25);hit.clear();return}up()}}
  if(hit.has('KeyQ'))meow();if(hit.has('KeyV'))flipView();if(hit.has('KeyM'))$('bSnd').click();
  if(P.mode==='free'&&!P.mantle){if(hit.has('Space'))jump();if(hit.has('KeyF'))swipe();if(!P.air&&!P.swim){if(hit.has('KeyG'))doPose('groom',4.2,()=>{done('groom');P.wet=0});if(hit.has('KeyC'))doPose('sit');if(hit.has('KeyR'))doPose('stretch',2)}}
  else if(P.mode==='pose'&&hit.has('KeyC')&&!P.poseEnd){const o=['sit','loaf','lounge','belly','sleep'];doPose(o[(o.indexOf(P.pose)+1)%5]);if(P.pose==='sleep')say('Sleeping.','Time passes quickly. Move to wake up.')}
  if(P.mode!=='pose'){if(wl>.01&&P.mode==='free'&&!P.mantle)P.yaw=turn(P.yaw,Math.atan2(wish.x,wish.z),Math.min(1,dt*(P.air?4:P.fast?7:11)));else if(cam.pov&&P.mode==='free'&&!P.air)P.yaw=turn(P.yaw,cam.yaw,Math.min(1,dt*5)*(Math.abs(Math.atan2(Math.sin(cam.yaw-P.yaw),Math.cos(cam.yaw-P.yaw)))>.7?1:0));
    P.frame=dt;const n=dt>.02?2:1;for(let i=0;i<n;i++)physics(dt/n,wish.x,wish.z,want)}
  else if(P.ground?.dyn)P.pos.x+=P.ground.dx;
  const p=P.pos;p.x=cl(p.x,-95,98.3);p.z=cl(p.z,-25,43);if(p.x>-48&&p.x<48)p.z=cl(p.z,-22.7,24);if(p.y<-6){p.set(0,0,3);P.v.set(0,0,0)}
  P.inside=p.x>V.HOME.x0&&p.x<V.HOME.x1&&p.z>-9.9&&p.z<-.15&&p.y<3.1&&p.y>-.2;
  const sp=Math.hypot(P.v.x,P.v.z);
  if(P.swiping){P.swiping+=dt/.34;if(P.swiping>.45&&!P.swiped){P.swiped=true;strike()}if(P.swiping>=1)P.swiping=0}
  // choose the pose
  if(P.mode==='climb')me.pose('move',{v:1.1});else if(P.mode==='free'){if(P.mantle)me.pose('up');else if(P.swim)me.pose('move',{v:1.5});else if(P.air)me.pose(P.v.y>-.6?'up':'down');else if(P.swiping)me.pose('swipe',{u:P.swiping});else if(P.shake>0)me.pose('shake');else if(P.sneak)me.pose('crouch',{v:sp});else if(sp>.12)me.pose('move',{v:sp});else{P.idle=(P.idle||0)+dt;me.pose('stand')}if(sp>.12||P.air)P.idle=0;if(P.idle>14&&!P.air&&!P.swim){P.idle=0;doPose(Math.random()<.5?'sit':'groom',0)}}
  if(P.mode==='free'&&!P.air&&!P.mantle&&sp>.05){const g=cl((sp-1)/1.6),r=cl((sp-3.2)/1.6),S=(.21+.12*g+.17*r)*Math.min(1,.45+sp),D=.64-.14*g-.12*r;me.phase+=sp/(S/D)*dt;stepD+=sp*dt;if(stepD>S*(r>.5?1.3:.8)&&!P.swim){stepD=0;A.step(P.ground?.soft?'soft':P.inside?'wood':p.z<-10||p.x>48?'grass':'stone',P.sneak?.3:.6+sp*.16)}if(P.swim)me.phase+=dt*1.2}
  if(P.wasSwim&&!P.swim){P.shake=1.3;say('Undignified.','Wash with G to dry off.')}P.wasSwim=P.swim;P.shake=Math.max(0,(P.shake||0)-dt);
  P.meowT=Math.max(0,(P.meowT||0)-dt);me.meow=P.meowT>0?Math.sin(P.meowT/P.meowD*Math.PI):0;
  // diary moments that just happen
  if(!P.inside&&P.wasIn&&p.z>-.2&&Math.abs(p.x-2.7)<.5)done('out');P.wasIn=P.inside||(P.wasIn&&p.z<.4&&p.z>-.3);if(P.ground===L.barge.col||P.ground===L.barge.box)done('boat');
  if(p.x>50.5&&p.x<75.5&&p.z>22.8&&p.z<36.5&&p.y<.2&&sp>.2){tulT+=dt;if(tulT>3)done('tulip')}
  if(!P.air&&p.z>5&&p.z<19&&(Math.abs(Math.abs(p.x+22)-2.42)<.14||Math.abs(Math.abs(p.x-26)-2.42)<.14)&&p.y>bridgeY(p.z)+.8){railT+=sp*dt;if(railT>6)done('rail')}else railT=Math.max(0,railT-dt);
  if((env.time>22||env.time<5)&&P.fast){zoomT+=dt;if(zoomT>6)done('zoom')}
  if(env.rain>.3&&!P.inside&&!P.rainSaid){P.rainSaid=1;say('Rain.','Your fur objects. Maybe go home.')}
  TILE.forEach((q,i)=>{if(q.m.visible){q.m.rotation.y=time*1.1;if(Math.hypot(q[0]-p.x,q[2]-p.z)<.38&&Math.abs(q[1]-p.y)<.5){q.m.visible=false;save.tiles.push(i);store.set('gk1',save);A.good();if(save.tiles.length===10)done('tiles');else say('A Delft tile',`Found ${q[3]} · ${save.tiles.length} of 10`)}}});
  // prompt
  const o=P.mode==='pose'&&P.poseEnd?[]:options();if(o.length&&!P.mantle){$('prompt').hidden=false;$('prompt').lastChild.textContent=o[0][1];if(hit.has('KeyE'))o[0][2]()}else $('prompt').hidden=true;
  hit.clear();
  const pr=P.mode==='pose'&&(P.pose==='rub'||P.pose==='belly'||P.pose==='loaf'||P.pose==='lounge'||P.pose==='sleep');if(pr!==P.pr){P.pr=pr;A.purr(pr?(P.pose==='rub'||P.pose==='belly'?1:.5):0)}
}
function flipView(){if(cam.flip)return;cam.flip=.0001;cam.to=!cam.pov;$('keys').style.opacity=0}

// ---------- placing cat and camera
const tgt=new T.Vector3,dir=new T.Vector3,eye=new T.Vector3,want=new T.Vector3,qa=new T.Quaternion,ma=new T.Matrix4,UP=new T.Vector3(0,1,0),hq=new T.Quaternion;
function placeCat(dt){const g=me.group,p=P.pos;P.ySmooth+=(p.y-P.ySmooth)*(P.air||P.mantle||P.mode==='climb'||P.ground?.dyn?1:Math.min(1,dt*14));if(Math.abs(P.ySmooth-p.y)>.35)P.ySmooth=p.y;
  if(P.mode==='climb'){const c=P.climb;g.position.set(p.x+c.nx*.115-c.nx*.0,p.y+.05,p.z+c.nz*.115);g.rotation.set(-Math.PI/2,P.yaw,0,'YXZ')}else{g.position.set(p.x,P.ySmooth+(P.swim?-.02:0),p.z);const tx=P.air?0:0;g.rotation.set(tx,P.yaw,0,'YXZ')}
  // look at whatever is interesting
  let bx=0,by=0;const d=(x,z)=>Math.atan2(Math.sin(Math.atan2(x-p.x,z-p.z)-P.yaw),Math.cos(Math.atan2(x-p.x,z-p.z)-P.yaw));if(state==='play'&&P.mode!=='climb'&&!['sleep','eat','groom','belly'].includes(P.pose)){let best=cam.idle>5&&!cam.pov?5:0;const far=best;for(const q of[...L.mice.filter(m=>m.on&&!m.held).map(m=>m.g.position),...L.birds.map(b=>b.g.position),...L.flies.map(f=>f.g.position)]){const r=Math.hypot(q.x-p.x,q.z-p.z);if(r<best&&Math.abs(d(q.x,q.z))<1.5){best=r;bx=d(q.x,q.z);by=-Math.atan2(q.y-p.y-.33,r)}}if(best===far){bx=Math.atan2(Math.sin(cam.yaw-P.yaw-me.cur.py),Math.cos(cam.yaw-P.yaw-me.cur.py));if(Math.abs(bx)>2.5)bx=0;by=-(cam.pitch+(cam.pov?0:.12))*.95}}
  me.lookX=cl(bx,-1.35,1.35);me.lookY=cl(by,-.85,.8);if(state==='title'){me.lookX=.05*Math.sin(time*.5);me.lookY=0}
  me.lid=state==='title'?.12:need.sleep<.15?.35:0;me.update(dt,{pupil:P.inside&&env.night<.5?.36:undefined});g.updateMatrixWorld(true);
  if(perch.catU)perch.catU.value.copy(p);const f=spots.flap;f.rotation.x+=((Math.abs(p.x-2.7)<.3&&Math.abs(p.z+.12)<.42&&p.y<.2?(P.v.z>=0?-1.15:1.15):0)-f.rotation.x)*Math.min(1,dt*9);
}
const wk=(()=>{const P0=[],I=[];let n=0;for(const s of[1,-1])for(let i=0;i<5;i++){for(let k=0;k<=8;k++){const t=k/8,w=.00026*(1-t*.8),x=s*(.030+.052*t),y=-.034+(i-2)*.0045+(i-2)*.011*t-.014*t*t,z=-.062-.004*t+.022*t*t;P0.push(x,y-w,z,x,y+w,z);if(k<8)I.push(n,n+1,n+2,n+1,n+3,n+2);n+=2}}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P0,3));g.setIndex(I);const m=new T.Mesh(g,new T.MeshBasicMaterial({color:'#d9d4ca',side:T.DoubleSide,transparent:true,opacity:.34,depthTest:false}));m.renderOrder=20;m.layers.set(1);camera.add(m);scene.add(camera);m.visible=false;return m})();
function headPos(o){me.B.head.getWorldPosition(o);me.B.head.getWorldQuaternion(hq);return o}
function view(dt){
  const cp=Math.cos(cam.pitch);dir.set(Math.sin(cam.yaw)*cp,Math.sin(cam.pitch),Math.cos(cam.yaw)*cp);
  if(cam.flip){cam.flip+=dt/.62;const f=cam.flip;look.iris.value=calm?0:Math.sin(Math.PI*cl(f))**.8;if(calm)look.lid.value=Math.sin(Math.PI*cl(f));if(f>.5&&cam.pov!==cam.to)setPov(cam.to);if(f>=1){cam.flip=0;look.iris.value=0;look.lid.value=0}}
  if(cam.pov){headPos(eye);eye.addScaledVector(dir,.03);eye.y+=.012;if(!cam.pReady){cam.p.copy(eye);cam.pReady=1}cam.p.lerp(eye,Math.min(1,dt*(P.air||P.fast?28:16)));cam.p.x+=(eye.x-cam.p.x)*.5;cam.p.z+=(eye.z-cam.p.z)*.5;camera.position.copy(cam.p);tgt.copy(cam.p).add(dir);camera.up.copy(UP);camera.lookAt(tgt);const r=calm?0:Math.sin(me.phase*6.283)*.006*Math.min(1,P.v.length());camera.rotateZ(r)}
  else{const h=.24,D=cam.dist*(P.inside?.86:1)*(P.fast?1.15:1);cam.d=(cam.d||D);tgt.set(P.pos.x,P.ySmooth+h,P.pos.z);if(!cam.t)cam.t=tgt.clone();cam.t.lerp(tgt,Math.min(1,dt*13));cam.t.x=tgt.x;cam.t.z=tgt.z;want.copy(dir).negate();if(want.y<-.05&&P.pos.y<.5)want.y=Math.max(want.y,-.05);const r=Math.max(.24,ray(cam.t,want,D+.12)-.12);cam.d+=(Math.min(D,r)-cam.d)*(r<cam.d?1:Math.min(1,dt*3));camera.position.copy(cam.t).addScaledVector(want,cam.d);camera.up.copy(UP);camera.lookAt(cam.t.x+dir.x*.4,cam.t.y+.04+dir.y*.3+Math.max(0,dir.y-.16)*(cam.d+.4)*1.1,cam.t.z+dir.z*.4)}
  const f=(cam.pov?(camera.aspect<1?96:80):(camera.aspect<1?66:50))+(P.fast&&!calm?6:0);if(Math.abs(camera.fov-f)>.05){camera.fov+=(f-camera.fov)*(cam.snap?1:Math.min(1,dt*5));camera.updateProjectionMatrix()}cam.snap=0;
  look.cat.value+=((cam.pov?1:0)-look.cat.value)*Math.min(1,dt*8);
}
function setPov(v){cam.pov=v;cam.pReady=0;cam.t=null;cam.d=0;cam.snap=1;me.headHidden(v);me.whisk.visible=!v;wk.visible=v;look.cat.value=v?1:0;if(v&&P.mode!=='pose')cam.yaw=cam.yaw;$('bBook').blur()}

// ---------- the opening: we look at the cat, then through his eyes
const c0=new T.Vector3(-1.32,.93,-2.72),c1=new T.Vector3,e0=new T.Vector3,look0=new T.Vector3;
function titleCam(dt){
  headPos(eye);const wide=camera.aspect>1.15;look0.set(-3.05,wide?.58:.52,wide?-2.45:-2.8);want.set(wide?-1.35:-.75,.92+.03*Math.sin(time*.23),(wide?-2.72:-2.72)+.16*Math.sin(time*.17));
  let f=wide?32:46;if(state==='dive'){T0+=dt;const k=cl(T0/3.1),e=k*k*k*(k*(6*k-15)+10);const s=1;e0.set(.0225,(.3452-.335)*1.09,.0325).applyQuaternion(hq).add(eye);c1.set(0,0,1).applyQuaternion(hq);const near1=want.clone().lerp(e0.clone().addScaledVector(c1,.040),e);camera.position.copy(near1);look0.lerp(e0,cl(e*1.8));f=f+(46-f)*e;look.iris.value=ss(.82,1,k);
    if(k>=1){state='wake';T0=0;look.iris.value=0;look.lid.value=1;setPov(true);cam.yaw=Math.PI/2-.1;cam.pitch=-.02}}
  else camera.position.copy(want);
  camera.up.copy(UP);camera.lookAt(look0);if(camera.fov!==f){camera.fov=f;camera.updateProjectionMatrix()}
}
function begin(){if(state!=='title')return;grab();A.start();A.resume();state='dive';T0=0;$('title').hidden=true;A.purr(.6)}
$('go').onclick=begin;
function quit(){                                              // back to the sofa and the title; the diary stays
  paused=false;$('pause').hidden=true;$('hud').hidden=true;$('pad').hidden=true;$('title').hidden=false;$('say').classList.remove('on');$('sniff').innerHTML='';state='title';playable=false;T0=0;P.w1=0;
  if(P.carry){const m=P.carry;P.carry=null;m.held=false;m.on=0;m.back=9;m.g.visible=false;scene.add(m.g)}
  Object.assign(P,{climb:null,mantle:null,swim:false,wasSwim:false,air:false,shake:0,swiping:0,meowT:0,wet:0,inside:true,wasIn:false,ground:null,yaw:spots.sofa.ry,ySmooth:spots.sofa.y,pr:false});P.pos.set(spots.sofa.x,spots.sofa.y,spots.sofa.z);
  Object.assign(need,{food:.55,water:.6,sleep:.8,fun:.35});cam.flip=0;cam.pitch=-.12;setPov(false);look.cat.value=look.lid.value=look.iris.value=0;me.meow=0;
  rainWant=0;rainT=150;env.rain=0;env.wetU.value=0;lastHour=8;V.setTime(8.7);V.freshShadow();A.purr(0);doPose('lounge');for(let i=0;i<240;i++)me.update(.016);$('go').focus({preventScroll:true});
}
function wake(dt){T0+=dt;const t=T0;look.lid.value=t<.5?1:t<1.1?1-.55*ss(.5,1.1,t):t<1.5?.45+.55*ss(1.1,1.5,t):1-ss(1.6,2.7,t);cam.yaw=Math.PI/2-.1+.55*Math.sin(cl((t-2.4)/3.4)*6.283);cam.pitch=-.02+.05*Math.sin(t);view(dt);look.cat.value=1;
  if(t>1.7&&!P.w1){P.w1=1;say('You are Flash.','And this is a very warm sofa.')}if(t>5.9){state='play';playable=true;$('hud').hidden=false;if(touch){$('pad').hidden=false;document.body.classList.add('touch')}done('wake');setTimeout(()=>state==='play'&&say('Where to?',touch?'Left thumb walks. Drag anywhere else to turn your head. Hold Jump to climb.':'Move the mouse to turn your head, or use the arrow keys. V steps outside yourself.',5200),3400);
    $('keys').innerHTML=[['Mouse ← ↑ ↓ →','turn his head'],['W A S D','walk'],['Shift','run'],['Space','jump, hold to climb'],['V','see yourself'],['E','do'],['F','paw'],['Q','meow'],['C','sit, loaf, sleep'],['G','wash'],['X','sneak'],['H','smell'],['P','pause']].map(([a,b])=>a.split(' ').map(k=>`<kbd>${k}</kbd>`).join('')+b).join('<br>');$('keys').style.opacity=1;setTimeout(()=>$('keys').style.opacity=0,26000)}}

// smell: names of interesting things, through walls
const SMELL=()=>[...(P.inside?[['food bowl',spots.food.x,.2,spots.food.z],['water',spots.water.x,.2,spots.water.z],['cat flap',2.7,.3,-.1],['garden door',-2.8,.5,-9.8],['box',spots.box.x,.3,spots.box.z],['wool',spots.yarn.m.position.x,.2,spots.yarn.m.position.z]]:[['home',2.7,.6,0],['herring',-61,1.3,-6],['mill',78,6,-12],['tulips',63,.6,30]]),...L.mice.filter(m=>m.on&&!m.held).map(m=>['mouse',m.g.position.x,.15,m.g.position.z]),...L.cats.map(c=>[c.name,c.c.group.position.x,c.c.group.position.y+.5,c.c.group.position.z]),['barge',L.barge.g.position.x,0,12],['your human',L.owner.group.position.x,1.3,L.owner.group.position.z],...TILE.filter((q,i)=>!save.tiles.includes(i)).map(q=>['Delft tile',q[0],q[1]+.2,q[2]])];
function sniff(){const b=$('sniff');if(!K.KeyH){if(b.firstChild)b.innerHTML='';return}if(!b.firstChild)A.hiss(2400,.3,.05);b.innerHTML='';for(const[n,x,y,z]of SMELL()){const d=Math.hypot(x-P.pos.x,z-P.pos.z);if(d>(n==='mouse'?28:90))continue;tgt.set(x,y,z).project(camera);if(tgt.z>1||Math.abs(tgt.x)>.95||Math.abs(tgt.y)>.93)continue;const e=document.createElement('i');e.textContent=`${n} ${Math.round(d)} m`;e.style.left=(tgt.x*.5+.5)*100+'%';e.style.top=(.5-tgt.y*.5)*100+'%';b.append(e)}}

let last=performance.now(),slow=0,cnt=0,chT=4;
function frame(now){
  requestAnimationFrame(frame);if(GK.freeze)return;if(paused){last=now;return}const raw=(now-last)/1000,dt=Math.min(.05,raw);last=now;if(dt<=0)return;time+=dt;env.uTime.value=time;tickAll(dt);
  if(raw<.25&&state!=='dive'){cnt++;if(raw>.0245)slow++;if(cnt>=90){if(slow>55)V.slower();cnt=slow=0}}
}
function tickAll(dt){
  updateLife(dt,time,P,event);
  if(state==='play')player(dt);
  placeCat(dt);toys(dt);
  if(state==='title'||state==='dive')titleCam(dt);else if(state==='wake')wake(dt);else view(dt);
  weather(dt);if(state==='play'){needs(dt);sniff()}
  for(const f of anim)f(time,dt);spots.food.m.scale.y=.3+bowl*.7;spots.food.m.visible=bowl>0;
  if($('say').classList.contains('on')&&time>sayT)$('say').classList.remove('on');
  chT-=dt;if(chT<0&&A.on){chT=1.5+Math.random()*7;if(env.night<.3&&env.rain<.3)A.chirp(P.inside?.35:1)}A.tick({rain:env.rain,inside:P.inside,music:true,night:env.night>.5});
  // draw only what matters
  const far=camera.position.distanceTo(P.pos);home.visible=Math.abs(P.pos.x)<42&&P.pos.z>-24;if(perch.grass)for(const g of perch.grass){const b=g.boundingSphere;g.visible=Math.hypot(b.center.x-camera.position.x,b.center.z-camera.position.z)<g.userData.far+b.radius}
  V.water.visible=!P.inside||P.pos.z>-5.5;V.aimSun(P.pos,P.inside?6.5:P.pos.y>5?26:17);
  V.mirror();V.draw();
}
const GK={P,cam,env,need,save,me,L,V,spots,things,TILE,step:(n=1,dt=1/60)=>{for(let i=0;i<n;i++){time+=dt;env.uTime.value=time;tickAll(dt)}},press,free,K,done,setPov,setPause,get paused(){return paused},get state(){return state},set state(s){state=s},play(){state='play';playable=true;$('title').hidden=true;$('hud').hidden=false;look.lid.value=look.iris.value=0},begin,ground,event,shot(x,y,z,a,b,c,f=55,e=1){GK.freeze=1;camera.position.set(x,y,z);camera.up.set(0,1,0);camera.lookAt(a,b,c);camera.fov=f;camera.updateProjectionMatrix();look.cat.value=0;look.lid.value=0;look.iris.value=0;look.expo.value=e;V.water.visible=true;home.visible=true;city.visible=true;if(perch.grass)for(const g of perch.grass)g.visible=true;camera.updateMatrixWorld();V.aimSun(new T.Vector3(a,b,c),GK.sr||22);V.freshShadow();V.mirror();V.draw();return V.renderer.info.render.triangles+' tris '+V.renderer.info.render.calls+' calls'}};   if(new URLSearchParams(location.search).has('test'))window.GK=GK;   // for testing
doPose('lounge');for(let i=0;i<240;i++)me.update(.016);tickAll(.016);state='title';$('title').hidden=false;$('load').style.opacity=0;setTimeout(()=>$('load').remove(),950);requestAnimationFrame(t=>{last=t;requestAnimationFrame(frame)});
