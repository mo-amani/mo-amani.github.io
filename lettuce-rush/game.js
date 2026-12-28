import * as T from 'three';
import * as S from './sim.js?v=4';
import {makeRunner} from './runner.js?v=3';
import {makeWorld,bend,bent,LANE,DL} from './world.js?v=4';
import {TEX} from './tex.js?v=3';
import {makeFilm} from '../assets/games/film.js?v=2';
import * as K from './share.js?v=2';
import * as V from './levels.js?v=4';
const $=i=>document.getElementById(i);
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};

// ---------- view
// quality: phones start lighter, and tune() below steps down further whenever frames run long
const q0=new URLSearchParams(location.search).get('q'),low=q0?q0==='low':matchMedia('(pointer:coarse)').matches;
const Q=low?{low:true,tex:256,shadow:1024,mirror:true,msaa:2,samples:8}:{low:false,tex:512,shadow:2048,mirror:true,msaa:4,samples:13};
const R=new T.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'high-performance',stencil:false});
let dpr=Math.min(devicePixelRatio||1,low?1.5:1.6);R.setPixelRatio(1);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let baseFov=60,kick=0,shake=0;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.1,80);
const film=makeFilm(R,cam,{msaa:Q.msaa,samples:Q.samples,radius:.11,rmax:.75,gi:1.5,bloomAmt:.055,bloomFrom:1.3,sat:1.26,con:1.27,vig:.6,shafts:false});let world=null;
function size(){const w=innerWidth,h=innerHeight,W=Math.round(w*dpr),H=Math.round(h*dpr);R.setSize(W,H,false);film.resize(W,H);world?.size(W,H);cam.aspect=w/h;cam.fov=baseFov=w/h<.75?64:52;cam.updateProjectionMatrix()}
addEventListener('resize',size);size();
try{await Promise.race([Promise.all([document.fonts.load('40px "Lilita One"'),document.fonts.load('800 30px Nunito')]),new Promise(r=>setTimeout(r,2500))])}catch{}
world=makeWorld(scene,R,cam,Q);const hero=await makeRunner(null,(m,part)=>{                       // real knit and denim relief on the clothes, soft skin
  if(part==='body'){const t=TEX.weave(256);for(const k of['normalMap','roughnessMap']){t[k].repeat.set(26,26);t[k].needsUpdate=true}m.normalMap=t.normalMap;m.roughnessMap=t.roughnessMap;m.normalScale.set(.55,.55);m.roughness=1}else m.roughness=.52;
  m.envMapIntensity=.9;return bent(m,part==='head'?{thru:.12}:null)});size();
scene.add(hero.group);
const rim=new T.DirectionalLight('#e6f2ff',.9);rim.position.set(-4,3.5,-4);scene.add(rim);
// a friend who challenged you runs beside you as a hologram
const ghost=await makeRunner(bent(new T.MeshBasicMaterial({color:'#38d6ff',transparent:true,opacity:.42,fog:false})));
ghost.group.scale.setScalar(1.12);ghost.group.visible=false;scene.add(ghost.group);
const tagC=document.createElement('canvas');tagC.width=256;tagC.height=64;const tagT=new T.CanvasTexture(tagC);tagT.colorSpace=T.SRGBColorSpace;
const tag=new T.Mesh(new T.PlaneGeometry(1.5,.375),bent(new T.MeshBasicMaterial({map:tagT,transparent:true,fog:false,toneMapped:false,depthWrite:false})));scene.add(tag);
function setTag(n){const x=tagC.getContext('2d');x.clearRect(0,0,256,64);x.fillStyle='#0a6f8d';x.beginPath();x.roundRect(2,4,252,56,28);x.fill();x.fillStyle='#fff';x.font='800 32px Nunito,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(n,128,33,228);tagT.needsUpdate=true}
let gx=2,gz=0,veg=0;
const vname=v=>K.VEG[K.cleanVeg(v)][0],vicon=v=>K.VEG[K.cleanVeg(v)][1];
const blob=world.shade(1.25,1.25,0,0,true);scene.add(blob);
const prize=world.prize();hero.group.add(prize);prize.position.set(0,1.04,.40);prize.castShadow=true;
const HX=1.12;hero.group.scale.setScalar(HX);

// ---------- sound (off until asked for)
let ac=null;
function beep(f,d=.12,type='triangle',v=.12,to){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}
$('snd').onclick=()=>{if(ac){ac.close();ac=null}else{try{ac=new(window.AudioContext||window.webkitAudioContext)();beep(660)}catch{}}$('snd').textContent=ac?'Sound on':'Sound off'};

// ---------- what the lettuce asks for
const ICON=['<path d="M32 5C32 5 12 28 12 41a20 20 0 0 0 40 0C52 28 32 5 32 5Z" fill="#1e9bf0"/><path d="M21 41a11 11 0 0 0 9 11" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>',
 '<rect x="24" y="4" width="16" height="11" rx="3" fill="#0f5a3c"/><path d="M22 14h20l6 10v30a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6V24Z" fill="#2fb344"/><rect x="16" y="29" width="32" height="20" fill="#fff"/><path d="M32 47c-9 0-11-7-11-13 7 0 11 4 11 13Zm0 0c0-9 4-13 11-13 0 6-2 13-11 13Z" fill="#2fb344"/>',
 '<g stroke="#ff9500" stroke-width="6" stroke-linecap="round"><path d="M32 5v6M32 53v6M5 32h6M53 32h6M13 13l4 4M47 47l4 4M51 13l-4 4M17 47l-4 4"/></g><circle cx="32" cy="32" r="15" fill="#ffc400"/>'],WORD=['Water!','Plant food!','Light!'];
const HIDE='<circle cx="32" cy="32" r="25" fill="#0f3d2c"/><path d="M24 26a8 8 0 1 1 11 8c-3 1-3 3-3 5" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="32" cy="47" r="3.4" fill="#fff"/>';
let flipped=false,asked=0;
function ask(dark){const t=T0[s.i];$('want').hidden=!t;if(!t)return;const w=t.fake!=null&&!flipped?t.fake:t.want;if(!dark)asked=lv?.blink||0;$('wi').innerHTML=`<svg viewBox="0 0 64 64" aria-hidden="true">${dark?HIDE:ICON[w]}</svg>`;$('wt').textContent=dark?'Remember?':WORD[w];$('want').classList.remove('new');void $('want').offsetWidth;$('want').classList.add('new')}
let toastT=0;
function pop(m,c=''){if(!m)return;const e=document.createElement('b');e.className='pop '+c;e.textContent=m;e.style.left=(50+x*9)+'%';$('hud').append(e);setTimeout(()=>e.remove(),900)}
function toast(m,ms=900){$('toast').textContent=m;$('toast').classList.add('on');toastT=performance.now()+ms}

// ---------- game state
let cd=0,slow=0,seed=1,lvl=1,lv=V.LEVELS[0],segs=12,rivals=[],mode='home',s=S.newState(),T0=[],dist=0,lane=1,x=0,y=0,vy=0,air=false,airT=0,next=0,passed=new Set,stun=0,phase=0,orbs=0,clock=0,rival=null,star=0;
// a race is either one of the ten levels (seed 1 to 10) or an older challenge link (seed is a date)
const paceOf=p=>Array.from({length:10},(_,i)=>p[Math.round((i+1)*segs/10)]??p[p.length-1]??0);
const paceAt=(r,d)=>{const k=d/(segs/10),i=Math.min(9,Math.floor(k)),a=i?r.pace[i-1]:0,b=r.pace[i];return a+(b-a)*Math.min(1,k-i)};
function useSeed(n,list=[]){
  seed=n;lvl=V.isLevel(n)?n:0;lv=lvl?V.LEVELS[lvl-1]:null;segs=lv?lv.segs:S.SEGS;
  if(list.length)K.merge(seed,list);
  rivals=K.board(seed);levels(list);
}
const goalText=v=>v.goal.replace('{v}','your '+vname(veg));
function levels(list=[]){
  const done=V.LEVELS.filter((_,i)=>V.got(i+1)).length;
  $('vs').textContent=list.length?`Beat ${list[0].name}'s ${S.weight(list[0].score)} ${vname(list[0].veg)}`:done===V.LEVELS.length?'All 10 levels done!':'Choose a level';
  $('lv').replaceChildren(...V.LEVELS.map((v,i)=>{const n=i+1,b=document.createElement('button'),k=V.got(n),ok=V.open(n)||n===lvl;b.type='button';b.disabled=!ok;b.setAttribute('aria-pressed',n===lvl);
    b.setAttribute('aria-label',`Level ${n}, ${v.name}. ${k?`${k} of 3 stars, achievement ${v.ach}`:ok?'Not finished yet':'Locked'}`);
    b.innerHTML=`<b>${k?v.badge:ok?n:'🔒'}</b><small>${k?'★'.repeat(k)+'☆'.repeat(3-k):ok&&n===V.upTo()?'New':'&nbsp;'}</small>`;b.onclick=()=>useSeed(n);return b}));
  $('ln').textContent=lv?`Level ${lvl}: ${lv.name}`:'Challenge race';$('lg').textContent=lv?goalText(lv)+'.':'Grow the heaviest vegetable on your friend’s track.';$('lt').textContent=lv?lv.tip+(V.got(lvl)?` ${lv.badge} ${lv.ach} earned.`:` Achievement: ${lv.badge} ${lv.ach}.`):'';
  $('play').textContent=lv?`Start level ${lvl}`:'Start race';
}
const me=()=>K.cleanName($('name').value)||'Player';
function pick(v){
  veg=K.cleanVeg(v);store.set('lr-veg',veg);world.setVeg(veg);world.dress(prize,veg);
  for(const e of document.querySelectorAll('.vn'))e.textContent=vname(veg);
  [...$('veg').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===veg));if(lv)$('lg').textContent=goalText(lv)+'.';
}
K.VEG.forEach(([n,e],i)=>{const b=document.createElement('button');b.type='button';b.textContent=e;b.setAttribute('aria-label',n);b.onclick=()=>pick(i);$('veg').append(b)});
function show(id){for(const i of['home','over','paused'])$(i).hidden=i!==id;$('title').hidden=$('share').hidden=id!=='home';$('hud').hidden=mode==='home'||mode==='over';$('btns').hidden=mode!=='run'}

let reached=false;
const sky=f=>!lv?f:lv.sky<0?f*40/segs:lv.sky;
function start(){
  store.set('lr-name',me());
  s=S.newState();T0=lvl?V.makeLevel(lvl):S.makeTrack(seed);segs=T0.length;reached=false;flipped=false;rivals=K.board(seed);world.build(T0);world.grow(1,1);
  dist=-14;cd=3;gz=0;lane=1;x=0;y=0;vy=0;air=false;passed=new Set;stun=0;orbs=0;star=0;mode='run';prize.visible=false;
  // race the friend just ahead of your own best, or the leader; alone, you simply go for the goal
  const mine=K.board(seed).find(q=>q.name===me()),up=rivals.filter(r=>r.name!==me()&&(!mine||r.score>mine.score));
  rival=(up.length?up[up.length-1]:rivals.find(r=>r.name!==me()))||null;
  hud();ask();if(rival)setTag(rival.name);world.mood(sky(0));show('');
}
function hud(){
  $('hearts').textContent='♥'.repeat(Math.max(0,s.hearts))+'♡'.repeat(3-Math.max(0,s.hearts));$('hearts').setAttribute('aria-label',s.hearts+' hearts left');
  $('gram').textContent=S.weight(s.g);$('mul').textContent='×'+S.mult(s);$('bar').firstElementChild.style.width=s.i/segs*100+'%';
  $('goal').hidden=!lv;if(lv){const n=V.value(s,lv),ok=n>=lv.need,w=lv.k==='g'?S.weight:q=>q;$('goal').textContent=`Level ${lvl}  ·  `+(ok?'Goal reached, now finish!':lv.k==='diet'?`💧${Math.min(5,s.cnt[0])}  🌿${Math.min(5,s.cnt[1])}  ☀️${Math.min(5,s.cnt[2])}  of 5`:`${lv.short} ${w(n)} / ${w(lv.need)}`);$('goal').classList.toggle('ok',ok);
    if(ok&&!reached&&mode==='run'){reached=true;toast('Goal reached!',1500);beep(784,.3,'triangle',.14,1568);world.burst(['#ffd23d','#8fd63f','#ffffff'],calm?6:26,x,1.6,-.4,{size:.07})}}
  $('rv').hidden=!rival;
  if(rival){const d=Math.round(s.g-paceAt(rival,s.i));$('rv').textContent=(d>=0?'+':'−')+S.weight(Math.abs(d))+' vs '+rival.name;$('rv').style.color=d>=0?'#12633f':'#b41d57'}
}
function crossRow(){
  const L=Math.max(0,Math.min(2,Math.round(x/LANE)+1)),row=world.rows()[s.i],t=T0[s.i],k=t.row[L];
  if(y<1.25){
    const m0=S.mult(s),n=S.give(s,k,t.want),good=k===t.want;row.items[L].userData.got=.01;
    world.burst([S.COLOR[k],'#ffffff'],calm?6:good?24:8,x,1.1,-.4,{size:.06});
    pop('+'+n+' g',good?'':'bad');
    if(good){kick=1;beep(520+60*Math.min(8,s.combo),.14,'triangle',.12,900+60*Math.min(8,s.combo));const m=S.mult(s);if(m>m0)toast(m===5?'Mega growth ×5!':`Growing ×${m}`,1100)}
    else{beep(200,.2,'sawtooth',.06,120);toast('Not that one!',700)}
  }else s.combo=0;
  S.next(s);flipped=false;world.grow(s.g,1);hud();ask();
  if(s.i>=segs)finish();
}
function crash(){const n=S.bump(s);stun=1;shake=1;slow=.22;toast(s.hearts?'Ouch!':'Out of hearts');pop('−'+n+' g','bad');world.burst(['#d8743a','#8a3f17','#ffffff'],calm?6:20,x,.7,-.4,{v:4,size:.07});beep(140,.3,'square',.09,60);try{navigator.vibrate?.(60)}catch{}hud();if(s.hearts<=0)finish()}
let last=null;
function finish(){
  const dead=s.hearts<=0,first=lvl&&!V.got(lvl),stars=lv?V.starsOf(s,lv):0,win=lv?stars>0:!dead;
  mode='over';won=win;world.clear();prize.visible=true;clock=0;win?beep(660,.4,'sine',.12,1320):beep(330,.4,'sine',.1,220);
  last={name:me(),score:s.g,pace:paceOf(s.pace),veg};if(lvl)V.save(lvl,stars);
  const prev=K.board(seed).find(q=>q.name===last.name),list=K.merge(seed,[last]);rivals=list;
  const place=list.findIndex(r=>r.name===last.name)+1,ahead=[...list].reverse().find(r=>r.score>s.g&&r.name!==last.name),n=lv?V.value(s,lv):0,w=lv?.k==='g'?S.weight:q=>q;
  if(lv){
    $('r1').textContent=win?(lvl===10?'You finished the farm!':`Level ${lvl} complete!`):dead?'Out of hearts':n>=lv.need*.7?'So close!':'Not yet!';
    $('r2').textContent=win?(stars===3?'Three stars. Perfect run.':`${goalText(lv)}: done. `+(s.hearts<3?'Keep all your hearts for another star.':'Get nine out of ten right for another star.')):`${goalText(lv)}. You got to ${w(Math.min(n,lv.need))}${dead&&n>=lv.need?', but you have to reach the end':''}.`;
  }else{$('r1').textContent=place===1&&list.length>1?'You lead the race':`${S.weight(s.g)} ${vname(veg)}`;$('r2').textContent=(dead?'You ran out of hearts. ':'')+(ahead?`${S.weight(ahead.score-s.g+1)} more beats ${ahead.name}.`:'Nobody has grown a heavier one yet.')}
  if(ahead&&lv)$('r2').textContent+=` ${S.weight(ahead.score-s.g+1)} more beats ${ahead.name}.`;
  $('stars').hidden=!lv;$('stars').innerHTML=[1,2,3].map(i=>`<span class="${i<=stars?'on':''}">★</span>`).join('');$('stars').setAttribute('aria-label',stars+' of 3 stars');
  $('ach').hidden=!(lv&&win);if(lv&&win){$('ab').textContent=lv.badge;$('an').textContent=lv.ach;$('al').textContent=first?'New achievement':'Achievement'}
  $('s1').textContent=S.weight(s.g);$('s2').textContent=s.right+' / '+segs;$('s3').textContent=s.best;
  $('rank').hidden=list.length<2;
  $('rank').replaceChildren(...list.slice(0,7).map((r,i)=>{const l=document.createElement('li');if(r.name===last.name)l.className='me';for(const v of[i+1,vicon(r.veg)+' '+r.name,S.weight(r.score)]){const q=document.createElement('span');q.textContent=v;l.append(q)}return l}));
  const best=list.find(q=>q.name===last.name),msg=`I grew a ${S.weight(best.score)} ${vname(best.veg)} ${lv?`on level ${lvl} of`:'in'} Lettuce Rush ${vicon(best.veg)} Can you beat me? \n${K.base()}#${K.encode(seed,list)}`;
  $('wa').href='https://wa.me/?text='+encodeURIComponent(msg);$('ctext').value=msg;$('ctext').hidden=true;$('cmsg').textContent='';
  const go=win&&lvl&&lvl<10;$('next').textContent=go?`Next: level ${lvl+1}`:win&&lvl===10?'See all levels':'Try again';$('again').hidden=!win;$('next').onclick=()=>{if(go){useSeed(lvl+1);start()}else if(win&&lvl===10)home();else start()};
  show('over');$('over').scrollTop=0;
}
let won=false;
function home(){useSeed(seed);mode='home';world.clear();prize.visible=true;show('home');$('home').scrollTop=0}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('ctext').value);$('cmsg').textContent='Copied. Paste it in your group chat.'}catch{$('ctext').hidden=false;$('ctext').select();$('cmsg').textContent='Select the text below and copy it.'}};
$('play').onclick=()=>{if(!K.cleanName($('name').value)){$('name').focus();$('name').placeholder='Type a name first';return}start()};
$('name').onkeydown=e=>{if(e.key==='Enter')$('play').click()};
$('again').onclick=start;
$('swap').onclick=home;
$('pz').onclick=pause;$('res').onclick=()=>{mode='run';show('')};
$('quit').onclick=home;
function pause(){if(mode==='run'){mode='pause';show('paused')}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
function take(t){const c=K.decode(t);if(c)useSeed(c.seed,c.list);return c}
$('paste').oninput=e=>{const c=take(e.target.value);$('pmsg').textContent=c?`Loaded. You are racing ${c.list.map(q=>q.name).join(', ')}.`:e.target.value?'No challenge found in that text. Paste the whole message.':''};
addEventListener('hashchange',()=>{if(mode==='home'||mode==='over'){if(take(location.hash)){mode='home';prize.visible=true;show('home')}}});

// ---------- controls
const side=d=>{if(mode==='run'){const n=Math.max(0,Math.min(2,lane+d));if(n!==lane){lane=n;beep(300,.06,'sine',.05,420)}}};
const jump=()=>{if(mode==='run'&&!air){air=true;vy=8.2;airT=0;beep(260,.2,'sine',.08,620)}};
const down=()=>{if(air)vy=-12};
let px=0,py=0,held=false;
$('c').addEventListener('pointerdown',e=>{px=e.clientX;py=e.clientY;held=true});
$('c').addEventListener('pointermove',e=>{if(!held)return;const a=e.clientX-px,b=e.clientY-py;if(Math.max(Math.abs(a),Math.abs(b))<26)return;held=false;Math.abs(a)>Math.abs(b)?side(Math.sign(a)):b<0?jump():down()});
addEventListener('pointerup',()=>held=false);addEventListener('pointercancel',()=>held=false);
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const k=e.key.toLowerCase();if(k==='arrowleft'||k==='a')side(-1);else if(k==='arrowright'||k==='d')side(1);else if(k==='arrowup'||k==='w'||(k===' '&&mode==='run')){jump();e.preventDefault()}else if(k==='arrowdown'||k==='s')down();else if(k==='escape')pause()});

// ---------- loop
const eye=new T.Vector3(0,1.6,4),look=new T.Vector3(0,1,0),e2=new T.Vector3,l2=new T.Vector3;
const tall=()=>innerWidth/innerHeight<1;
let t0=performance.now();
function step(dt){
  if(cd>0&&dist>-14+(3-cd)*4.4){toast(cd===3?(lv?lv.name:'Ready'):cd===2?'Set':'Grow!',520);beep(cd===1?880:440,.15);cd--}
  const k=Math.max(0,dist)/(DL*segs),sp=(lv?lv.sp[0]+lv.sp[1]*k:10+7*k)*(star>0?1.25:1)*(stun>.5?.6:1);stun=Math.max(0,stun-dt);
  if(star>0){star-=dt;if(star<=0)stun=Math.max(stun,.45)}
  if(asked>0&&dist>-4){asked-=dt;if(asked<=0)ask(true)}
  dist+=sp*dt;phase+=dt*(9.5+3*k);
  x+=((lane-1)*LANE-x)*Math.min(1,dt*14);
  if(air){airT+=dt;y+=vy*dt;vy-=22*dt;if(y<=0){y=0;air=false;if(!calm)world.burst(['#ffffff','#cfe6d6'],8,x,.05,.1,{up:1,v:1.8,size:.05,life:.4,back:2})}}
  const w=world.rows(),tk=T0[s.i];if(tk?.fake!=null&&!flipped&&w[s.i]&&w[s.i].g.position.z+dist>-10.8){flipped=true;ask();toast('Changed my mind!',800);beep(880,.12,'square',.07,440)}
  const L=Math.max(0,Math.min(2,Math.round(x/LANE)+1));
  for(let i=s.i;i<Math.min(s.i+2,segs)&&mode==='run';i++){
    const z=w[i].g.position.z+dist;                                  // row position, runner is at z=0
    for(const o of w[i].orbs)if(o.visible&&Math.abs(z+o.position.z)<.6&&(star>0||Math.abs(o.position.x-x)<.8)&&(star>0||Math.abs(o.position.y-.85-y)<1.15)){
      o.visible=false;orbs++;if(o.userData.star){star=5;toast('Smash time!',1200);beep(700,.4,'square',.07,1600);kick=1}
      s.orb++;S.drop(s);if(lv?.k==='orb')hud();world.burst('#ffd23d',calm?2:6,o.position.x,o.position.y,-.2,{size:.045,v:2,life:.45});beep(1200+30*(orbs%8),.06,'sine',.05);$('gram').textContent=S.weight(s.g)}
    w[i].walls.forEach((q,j)=>{const id=i+'-'+j;if(mode!=='run'||passed.has(id))return;const dz=z+q.at;if(dz>.5&&dz<3&&q.hop){q.hop=0;passed.add(id);s.jump++;hud();return}if(Math.abs(dz)>.5)return;const b=q.ob[L];if(b===1&&y>=.48&&star<=0)q.hop=1;
      if(b&&Math.abs(x-(L-1)*LANE)<.78&&(b===2||y<.48)){passed.add(id);
        if(star>0){q.w[L].userData.hit=[x>0?-6:6,7];shake=.5;s.smash++;s.g+=10;pop('Smash +10 g');world.burst(['#d8743a','#e2447c','#ffffff'],calm?6:18,x,.9,-.5,{v:5,size:.07});beep(110,.2,'square',.09,50);hud()}
        else if(stun<=0){q.w[L].userData.hit=[x>0?-4:4,5];crash()}}});
  }
  if(mode==='run'&&w[s.i]&&w[s.i].g.position.z+dist>=0)crossRow();
}
let slowN=0,frames=0,dust=0;
function slower(){
  if(dpr>1.05){dpr=Math.max(1,dpr-.3);size()}
  else if(film.Q.ao){film.Q.ao=false}
  else if(world.mirrorOn){world.mirrorOn=false}
  else if(film.main.samples){film.msaa(0)}
  else if(dpr>.8){dpr=.8;size()}
  else if(world.sun.castShadow){world.sun.castShadow=false}
}
function tune(raw){                       // keep it smooth: drop resolution, then shadows, on slow phones
  if(mode!=='run'||raw>.25)return;frames++;if(raw>.024)slowN++;
  if(frames>=70){if(slowN>38)slower();frames=slowN=0}
}
function frame(t){
  requestAnimationFrame(frame);const raw=(t-t0)/1000,real=Math.min(.05,raw);t0=t;tune(raw);
  let dt=window.lettuceRush?.hold?0:real;if(slow>0){slow-=real;dt*=.3}
  if(mode==='run'){step(dt/2);if(mode==='run')step(dt/2)}
  if(mode!=='pause'){clock+=dt;world.parts(dt)}
  world.move(dist,clock);
  const G=hero.group,running=mode==='run'||mode==='pause',rush=running&&(star>0||s.combo>=12);
  world.fever(rush&&!calm,real,clock);
  world.mood(running?sky(s.i+Math.max(0,Math.min(1,(dist-s.i*DL)/DL))):0);
  bend.x+=((running&&!calm?.0034*Math.sin(dist/85):0)-bend.x)*Math.min(1,real*2);bend.y=running?-.0022:-.0008;
  if(running){
    const lean=((lane-1)*LANE-x)*.12;
    G.position.set(x,y,0);G.rotation.y=Math.PI-lean*1.6;
    air?hero.jump(Math.min(1,airT/.74)):hero.run(phase,lean);
    G.visible=!(stun>0&&Math.floor(clock*14)%2===0);
    dust+=dt;if(!air&&dust>.09&&mode==='run'&&!calm){dust=0;world.burst(rush?['#ffe36b','#b8ff5a']:'#ffffff',rush?2:1,x,.06,.25,{up:rush?2:.8,v:.7,back:3,size:rush?.05:.035,life:.45,g:3})}
    // rival
    if(rival&&mode==='run'){const f=s.i+Math.max(0,Math.min(1,(dist-s.i*DL)/DL)),lead=(paceAt(rival,f)-s.g)/22;gz+=(Math.max(-3,Math.min(11,lead))-gz)*Math.min(1,dt*1.6);const sd=x>.4?-1:x<-.4?1:Math.sign(gx)||1;gx+=(sd*2.35-gx)*Math.min(1,dt*2)}
    const v=rival&&gz>-1.2;ghost.group.visible=tag.visible=!!v;if(v){ghost.group.position.set(gx,0,-gz);ghost.group.rotation.y=Math.PI;ghost.run(phase*.97+1);tag.position.set(gx,2.45,-gz)}
    e2.set(x*.62,3.3+y*.25,5.0);l2.set(x*.72,1.2+y*.2,-4.5);
  }else{
    ghost.group.visible=tag.visible=false;
    G.visible=true;G.position.set(0,0,0);G.rotation.y=.12*Math.sin(clock*.8);x=0;y=0;
    const win=mode==='over'&&won;hero.hold(clock,win);
    if(win&&!calm&&clock<5&&Math.random()<dt*14)world.burst(['#ff4f8b','#ffd23d','#8fd63f','#38d6ff','#ffffff'],7,(Math.random()-.5)*3,3.3,.3,{up:.6,v:1.1,g:2.2,life:2.6,size:.055});
    const g=mode==='over'?s.g:900,u=(.13+.2*Math.cbrt(Math.min(1.6,g/3000)))*(mode==='over'?Math.min(1,clock*1.6):1);prize.scale.setScalar(u);prize.rotation.y=clock*.5;
    if(tall()){const h=innerHeight,f=Math.min(.75,($(mode==='over'?'over':'home').offsetHeight||h*.5)/h);e2.set(0,1.75,4.3+f*1.2);l2.set(0,1.42-f*1.75,0)}else{e2.set(.9,1.6,3.6);l2.set(.9,1.05,0)}
  }
  const a=mode==='run'?Math.min(1,real*(dist<0?3:7)):Math.min(1,real*4);eye.lerp(e2,a);look.lerp(l2,a);
  kick=Math.max(0,kick-real*3);shake=Math.max(0,shake-real*2.6);
  cam.position.copy(eye);if(!calm&&shake>0){cam.position.x+=Math.sin(clock*90)*.13*shake;cam.position.y+=Math.cos(clock*77)*.1*shake}
  cam.lookAt(look);
  const fv=running?baseFov+(calm?0:(rush?7:0)+3*kick*kick):baseFov-14;
  if(Math.abs(cam.fov-fv)>.02){cam.fov+=(fv-cam.fov)*Math.min(1,real*5);cam.updateProjectionMatrix()}
  blob.position.x=G.position.x;blob.scale.setScalar(1.35*(1+y*.35));blob.material.opacity=(world.sun.castShadow?.8:.9)/(1+y*1.6);
  if(toastT&&t>toastT){$('toast').classList.remove('on');toastT=0}
  document.body.classList.toggle('rush',rush);
  const V=window.lettuceRush?.view;if(V){cam.position.set(V[0],V[1],V[2]);cam.lookAt(V[3],V[4],V[5]);cam.fov=V[6]||45;cam.updateProjectionMatrix();if(V[7]!=null)world.mood(V[7])}   // for testing
  film.focus(running?6.5:cam.position.distanceTo(G.position)-.2,running?.10:.34,running?.05:.03);film.U.time.value=clock%10;
  R.info.reset();world.mirror();film.draw(scene);
}
$('name').value=store.get('lr-name')||'';pick(store.get('lr-veg')||0);
if(!take(location.hash))useSeed(V.upTo());
$('load').remove();show('home');requestAnimationFrame(frame);
window.lettuceRush={get state(){return{mode,s,dist,lane,next,T0,x,y,star,lvl,seed,segs}},useSeed,levels:V,value:V.value,side,jump,start,finish,step,world,film,slower,cam,R,hold:0};   // for testing
