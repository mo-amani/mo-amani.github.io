const $=q=>document.querySelector(q),TAU=Math.PI*2,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?2*t*t:1-(2-2*t)**2/2;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,INK='#10201f',BAM='#b67c17',STRAW='#e6c46f';
let seed=7;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647};
const strain=v=>{v=clamp(v)*3;const c=[[20,120,128],[70,170,120],[240,190,50],[214,60,40]],i=Math.min(2,v|0),f=v-i;return`rgb(${c[i].map((a,k)=>lerp(a,c[i+1][k],f)|0)})`};
const RAMP=[...Array(24)].map((_,i)=>strain(i/23));

/* a canvas that runs only while it is on screen; draw returns false when nothing moves any more */
function stage(cv,init,draw){
 const g=cv.getContext('2d'),S={g,w:0,h:0,t:0,mx:-1e4,my:-1e4,on:false,down:false,k:0};let vis=false,run=false,last=0,dirty=true;
 const size=()=>{const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);if(!r.width)return;S.w=r.width;S.h=r.height;cv.width=r.width*d;cv.height=r.height*d;S.d=d;init(S);wake()};
 const loop=n=>{if(!vis){run=false;return}const dt=Math.min(.05,(n-last)/1000);S.raw=Math.min(.3,(n-last)/1000);last=n;S.t+=dt;S.k+=((S.on?1:0)-S.k)*Math.min(1,dt*7);g.setTransform(S.d,0,0,S.d,0,0);const go=draw(S,dt);if(go===false&&S.k<.004&&!S.on){run=false;return}requestAnimationFrame(loop)};
 const wake=S.wake=()=>{if(!run&&vis&&S.w){run=true;last=performance.now();requestAnimationFrame(loop)}};
 const pos=e=>{const r=cv.getBoundingClientRect();S.mx=e.clientX-r.left;S.my=e.clientY-r.top;S.on=true;wake()};
 cv.addEventListener('pointermove',pos);cv.addEventListener('pointerdown',e=>{pos(e);S.down=true;S.hit?.()});
 for(const k of['pointerup','pointercancel','pointerleave'])cv.addEventListener(k,e=>{S.down=false;if(k!='pointerup'||e.pointerType!='mouse')S.on=false;wake()});
 new ResizeObserver(size).observe(cv);new IntersectionObserver(e=>{vis=e.at(-1).isIntersecting;wake()},{rootMargin:'60px'}).observe(cv);return S}

const data=fetch('/assets/home/data.json').then(r=>r.json());
if($('#hero'))import('./hero.js?v=4').then(m=>m.hero(still,data)).catch(e=>{console.warn('Fibre view unavailable',e);$('#hero').classList.add('plain')});
function nozzle(g,x,y,s,m){g.save();g.translate(x,y);g.scale(s,s);g.fillStyle='#d9a441';g.beginPath();g.moveTo(-3,0);g.lineTo(3,0);g.lineTo(11,-13);g.lineTo(11,-22);g.lineTo(-11,-22);g.lineTo(-11,-13);g.fill();g.fillStyle='#8d9793';g.fillRect(-7,-40,14,18);g.fillStyle=m?BAM:INK;g.fillRect(-2.5,-54,5,14);g.restore()}

/* ---------- paper figures ---------- */
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
const FIG={
/* an optimised beam prints itself; the pointer loads it and shows the strain */
beam(cv){let L=null,sc=1,x0,y0,T=0,amp=0,vel=0;const S=stage(cv,S=>{data.then(D=>{L=D.c100.lines.map(l=>{const P=[];let n=0;const s=[0];for(let i=1;i<l.length;i+=5){P.push([l[i]/50,l[i+1]/50,l[i+2]/999,l[i+3]/999,l[i+4]/100]);const k=P.length;if(k>1)s.push(n+=Math.hypot(P[k-1][0]-P[k-2][0],P[k-1][1]-P[k-2][1]))}return{m:l[0],P,s,n}});S.wake()})},(S,dt)=>{const{g,w,h,k,mx}=S;g.fillStyle='#1d5a5b';g.fillRect(0,0,w,h);if(!L)return true;sc=Math.min(w*.9/200,h*.72/40);x0=(w-200*sc)/2;y0=(h-40*sc)/2;T=still?9:T+dt;const t=T%11,q=ease(clamp(t/4.5))*(t>10.4?clamp((11-t)/.6):1),tg=(S.on?(S.down?1.4:1):0)+(still?0:.12*Math.sin(S.t*1.6));vel+=((tg-amp)*80-vel*7)*dt;amp+=vel*dt;const A=amp*5;
 g.lineCap=g.lineJoin='round';g.lineWidth=.72*sc;const hd=[null,null];for(const l of L){const xm=l.P[l.P.length>>1][0]/200,p=clamp(q*2-xm)*l.n;if(p<=0)continue;let px,py;g.strokeStyle=l.m?STRAW:'#0b1414';if(k<.02)g.beginPath();for(let i=0;i<l.P.length;i++){if(l.s[i]>p){hd[l.m]=[px,py];break}const a=l.P[i],x=x0+(a[0]+a[2]*A)*sc,y=y0+(a[1]+a[3]*A)*sc;if(k<.02)i?g.lineTo(x,y):g.moveTo(x,y);else if(i){const c=k*Math.exp(-(((x-mx)/(w*.17))**2)-(((y-S.my)/(w*.17))**2));g.strokeStyle=c>.12?RAMP[clamp(a[4]*18|0,0,23)]:l.m?STRAW:'#0b1414';g.beginPath();g.moveTo(px,py);g.lineTo(x,y);g.stroke()}px=x;py=y}if(k<.02)g.stroke()}
 hd.forEach((p,m)=>p&&t<4.5&&nozzle(g,p[0],p[1],.9,m));return !still});return S},
/* flax weave: loose until the horn passes, then bonded at every crossing */
weave(cv){let n,mm,bond,auto=0;return stage(cv,S=>{const p=clamp(S.w/30,24,44);n=Math.ceil(S.w/p)+1;mm=Math.ceil(S.h/p)+1;S.p=p;bond=new Float32Array(n*mm);if(still)bond.fill(1)},(S,dt)=>{const{g,w,h,t,p}=S;let hx,hy;if(S.on){hx=S.mx;hy=S.my;auto=0}else{auto+=dt;hx=w*(.5+.46*Math.sin(t*.62));hy=h*(.5+.36*Math.sin(t*1.27+1))}const R=Math.max(80,w*.085);
 g.fillStyle='#f1f4ee';g.fillRect(0,0,w,h);for(let j=0;j<mm;j++)for(let i=0;i<n;i++){const d=Math.hypot(i*p-hx,j*p-hy),k=j*n+i;if(!still)bond[k]=clamp(bond[k]+(d<R?dt*3.2:-dt*.055))}
 const B=(i,j)=>bond[clamp(j,0,mm-1)*n+clamp(i,0,n-1)],pt=(i,j,v)=>{const l=1-B(i,j),z=Math.sin(i*2.3+j*1.7+t*.9)*p*.42*l,y=Math.cos(i*1.9-j*2.1+t*.7)*p*.42*l;return[i*p+(v?z:z*.4),j*p+(v?y*.4:y)]};g.lineCap='round';
 const seg=(i,j,v,over)=>{const c=pt(i,j,v),a=pt(v?i:i-1,v?j-1:j,v),b=pt(v?i:i+1,v?j+1:j,v),b0=B(i,j);g.beginPath();g.moveTo((a[0]+c[0])/2,(a[1]+c[1])/2);g.quadraticCurveTo(c[0],c[1],(b[0]+c[0])/2,(b[1]+c[1])/2);if(over){g.strokeStyle='#f1f4ee';g.lineWidth=p*.8;g.lineCap='butt';g.stroke();g.lineCap='round'}g.strokeStyle=v?`rgb(${lerp(196,58,b0)|0},${lerp(186,148,b0)|0},${lerp(160,124,b0)|0})`:`rgb(${lerp(208,112,b0)|0},${lerp(192,86,b0)|0},${lerp(158,158,b0)|0})`;g.lineWidth=p*.68;g.stroke();g.strokeStyle='#ffffff55';g.lineWidth=p*.07;g.stroke()};
 for(let j=0;j<mm;j++)for(let i=0;i<n;i++){const o=(i+j)%2;seg(i,j,o,0);seg(i,j,!o,1);const b=B(i,j);if(b>.35){const c=pt(i,j,1);g.fillStyle=`rgba(${lerp(255,92,b)|0},${lerp(150,48,b)|0},${lerp(50,24,b)|0},${clamp((b-.35)*2.4)})`;g.beginPath();g.arc(c[0],c[1],p*.13,0,TAU);g.fill()}}
 if(!still){g.strokeStyle='#10201f';g.lineWidth=2.5;for(let r=0;r<3;r++){const f=(t*1.8+r/3)%1;g.globalAlpha=(1-f)*.6;g.beginPath();g.arc(hx,hy,R*(.35+f*.75),0,TAU);g.stroke()}g.globalAlpha=1}return !still})},
/* the visitor moves the horn; lignin ridges heat, melt, and flow into the grain */
weld(cv){let N,heat,melt,hx=0,grain,sparks=[],auto=0,rest=0;return stage(cv,S=>{N=Math.max(18,Math.round(S.w/34));heat=new Float32Array(N);melt=new Float32Array(N);hx=S.w*.1;grain=[...Array(2)].map((_,b)=>[...Array(17)].map((_,i)=>({y:(i+.5)/17,a:rnd()*TAU,k:rnd()*.6+.3,w:rnd()*1.6+.7,b})))},(S,dt)=>{
  const{g,w,h,t}=S,x0=w*.05,x1=w*.95,th=h*.2,mid=h*.6,hw=Math.max(44,w*.075);let on;
  if(S.on){hx=lerp(hx,clamp(S.mx,x0+hw/2,x1-hw/2),Math.min(1,dt*9));on=true;rest=0}else{rest+=dt;const p=(auto+=dt*.13)%1.45;on=p<1;if(!on&&p>1.38){heat.fill(0);melt.fill(0)}hx=lerp(hx,lerp(x0+hw/2,x1-hw/2,clamp(p)),Math.min(1,dt*6))}
  if(still){melt.fill(1);on=false}
  const vib=on&&!still?Math.sin(t*190)*2.2:0;g.fillStyle='#26393a';g.fillRect(0,0,w,h);
  /* sound waves in the backdrop */
  if(on)for(let i=0;i<5;i++){const r=((t*1.6+i/5)%1);g.strokeStyle=`rgba(230,196,111,${.22*(1-r)})`;g.lineWidth=2;g.beginPath();g.arc(hx,mid,r*h*.95+20,Math.PI*1.12,Math.PI*1.88);g.stroke()}
  const cell=(x1-x0)/N,gap=h*.062;let ready=0;
  for(let i=0;i<N;i++){const x=x0+(i+.5)*cell,d=Math.abs(x-hx)/(hw*.62);if(on&&d<1)heat[i]+=dt*2.6*(1-d*.6);heat[i]=clamp(heat[i]-dt*.32,0,1.15);if(heat[i]>.55)melt[i]=clamp(melt[i]+dt*(heat[i]-.45)*3);ready+=melt[i]/N}
  const m=x=>{const q=clamp((x-x0)/cell-.5,0,N-1.001),i=q|0;return lerp(melt[i],melt[i+1],q-i)},ht=x=>{const q=clamp((x-x0)/cell-.5,0,N-1.001),i=q|0;return lerp(heat[i],heat[i+1],q-i)};
  const top=x=>mid-gap*(1-.72*m(x))+(Math.abs(x-hx)<hw?vib*.6:0);
  /* boards */
  const board=(up)=>{g.beginPath();if(up){g.moveTo(x0,mid-th-gap);g.lineTo(x0,top(x0));for(let x=x0;x<=x1;x+=6)g.lineTo(x,top(x));g.lineTo(x1,mid-th-gap)}else g.rect(x0,mid,x1-x0,th);g.closePath()};
  for(const up of[1,0]){g.save();board(up);g.fillStyle=up?'#d9b27c':'#cda36a';g.fill();g.clip();for(const q of grain[up]){const y0=(up?mid-th-gap:mid)+q.y*(th+(up?gap:0));g.strokeStyle=`rgba(112,70,28,${.18+q.k*.28})`;g.lineWidth=q.w;g.beginPath();for(let x=x0;x<=x1;x+=16)g.lineTo(x,y0+Math.sin(x*.006*q.k*3+q.a)*4+Math.sin(x*.021+q.a)*1.6);g.stroke()}
   /* molten lignin runs into the wood */
   for(let i=0;i<N;i++)if(melt[i]>.02){const x=x0+(i+.5)*cell;for(let j=-1;j<2;j++){const e=melt[i]*th*(.3+.3*Math.abs(Math.sin(i*7.3+j*3)))*(1-Math.abs(j)*.25),bx=x+j*cell*.33,yy=up?top(bx):mid;const gr=g.createLinearGradient(0,yy,0,yy+(up?-e:e));gr.addColorStop(0,`rgba(${lerp(74,255,clamp(heat[i]))|0},${lerp(38,130,clamp(heat[i]))|0},24,.95)`);gr.addColorStop(1,'rgba(74,38,20,0)');g.strokeStyle=gr;g.lineWidth=cell*.2;g.beginPath();g.moveTo(bx,yy);g.quadraticCurveTo(bx+4*Math.sin(i+j),yy+(up?-e:e)*.5,bx+6*Math.sin(i*2+j),yy+(up?-e:e));g.stroke()}}g.restore()}
  /* printed energy director: ridges that collapse into a film */
  for(let i=0;i<N;i++){const x=x0+(i+.5)*cell,q=melt[i],e=clamp(heat[i]),tp=top(x),ht2=mid-tp,c=`rgb(${lerp(70,255,e)|0},${lerp(36,150,e*e)|0},${lerp(18,40,e)|0})`;g.fillStyle=c;if(e>.3){g.shadowColor='#ff8a2a';g.shadowBlur=22*e}const a=lerp(cell*.42,cell*.54,q),b=lerp(cell*.05,cell*.54,q);g.beginPath();g.moveTo(x-a,mid+1);g.lineTo(x+a,mid+1);g.lineTo(x+b,tp-1);g.lineTo(x-b,tp-1);g.fill();g.shadowBlur=0}
  /* horn */
  const hy=mid-th-gap+vib;g.fillStyle='#c9d2cf';g.beginPath();g.moveTo(hx-hw/2,hy);g.lineTo(hx+hw/2,hy);g.lineTo(hx+hw/2,hy-h*.1);g.bezierCurveTo(hx+hw/2,hy-h*.19,hx+hw*.95,hy-h*.16,hx+hw*.95,hy-h*.27);g.lineTo(hx+hw*.95,-9);g.lineTo(hx-hw*.95,-9);g.lineTo(hx-hw*.95,hy-h*.27);g.bezierCurveTo(hx-hw*.95,hy-h*.16,hx-hw/2,hy-h*.19,hx-hw/2,hy-h*.1);g.fill();g.fillStyle='#ffffff66';g.fillRect(hx-hw*.36,hy-h*.1,hw*.1,h*.1);
  if(on&&ht(hx)>.4&&sparks.length<60)for(let i=0;i<2;i++)sparks.push([hx+(Math.random()-.5)*hw,mid-gap*.4,(Math.random()-.5)*70,-30-Math.random()*50,1]);
  g.fillStyle='#fff';sparks=sparks.filter(p=>(p[4]-=dt*1.1)>0);for(const p of sparks){p[0]+=p[2]*dt;p[1]+=p[3]*dt;g.globalAlpha=p[4]*.16;g.beginPath();g.arc(p[0],p[1],16*(1.3-p[4]),0,TAU);g.fill()}g.globalAlpha=1;
  const fs=clamp(w*.018,14,18);g.font=`600 ${fs}px Archivo,sans-serif`;g.fillStyle='#eef3ec';g.textBaseline='top';g.fillText('Lignin energy director',x0,mid+th+16);g.textAlign='right';g.fillText(ready>.97?'Welded':Math.round(ready*100)+'% welded',x1,mid+th+16);g.textAlign='left';if(w>640){g.textAlign=hx>w*.75?'right':'left';g.fillText('Ultrasonic horn',hx+(hx>w*.75?-1:1)*hw*1.15,18);g.textAlign='left'}
  return !still})},
/* the pointer is the nozzle camera */
cam(cv){let P,F,p=0,vx=0,vy=0,flash=0;const names=['Stringing','Gap','Blob','Layer shift'];return stage(cv,S=>{const{w,h}=S,s=Math.min(w*.62,h*.6),x=(w-s)/2,y=(h-s)/2+h*.02;P=[];const n=15;for(let i=0;i<n;i++){const yy=y+s*(i+.5)/n;P.push([x,yy,i%2],[x+s,yy,i%2])}F=[[.24,.2,0],[.72,.36,1],[.3,.63,2],[.76,.84,3]].map(f=>[x+f[0]*s,y+f[1]*s,f[2]]);S.b=[x,y,s,n];vx=w/2;vy=h/2},(S,dt)=>{
  const{g,w,h,t}=S,[x,y,s,n]=S.b,R=s*.2;p=still?1:(p+dt*.085)%1.25;const q=clamp(p)*n,head=Math.min(n-1,q|0),f=clamp(q-head),hx=head%2?x+s*(1-f):x+s*f,hy=y+s*(head+.5)/n;
  vx=lerp(vx,S.on?S.mx:still?F[1][0]:hx,Math.min(1,dt*8));vy=lerp(vy,S.on?S.my:still?F[1][1]:hy,Math.min(1,dt*8));
  g.fillStyle='#e9e4d6';g.fillRect(0,0,w,h);g.strokeStyle='#d6cfbc';g.lineWidth=1;g.beginPath();for(let a=0;a<w;a+=24){g.moveTo(a,0);g.lineTo(a,h)}for(let a=0;a<h;a+=24){g.moveTo(0,a);g.lineTo(w,a)}g.stroke();
  /* side cameras sweep the part */
  for(const k of[0,1]){const cx=k?w-24:24,cy=h*.5,a=Math.sin(t*.9+k*2)*.32+(k?Math.PI:0),l=w*.62;g.fillStyle='rgba(24,74,76,.13)';g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,l,a-.2,a+.2);g.fill();g.save();g.translate(cx,cy);g.rotate(a);g.fillStyle='#184a4c';rr(g,-16,-12,26,24,5);g.fill();g.fillRect(8,-7,9,14);g.restore()}
  const lwid=s/n*.8;g.lineCap='round';const paint=()=>{for(let i=0;i<=head;i++){const yy=y+s*(i+.5)/n,b=i==head?f:1,a0=i%2?x+s*(1-b):x,a1=i%2?x+s:x+s*b;g.strokeStyle=i%2?'#c98f2c':'#b67c17';g.lineWidth=lwid;const sh=i>=n-3?s*.035:0,gap=Math.abs(yy-F[1][1])<lwid*.7;g.beginPath();if(gap&&a1>F[1][0]-20){g.moveTo(a0,yy);g.lineTo(Math.min(a1,F[1][0]-24),yy);if(a1>F[1][0]+24){g.moveTo(Math.max(a0,F[1][0]+24),yy);g.lineTo(a1,yy)}}else{g.moveTo(a0+sh,yy);g.lineTo(a1+sh,yy)}g.stroke()}
   if(hy>F[2][1]){g.fillStyle='#8f5e0d';g.beginPath();g.ellipse(F[2][0],F[2][1],14,11,.3,0,TAU);g.fill()}if(hy>F[0][1]){g.strokeStyle='#8f5e0d';g.lineWidth=1.6;g.beginPath();for(let i=0;i<4;i++){g.moveTo(F[0][0]-26,F[0][1]-10+i*7);g.quadraticCurveTo(F[0][0],F[0][1]+4+i*7,F[0][0]+28,F[0][1]-12+i*8)}g.stroke()}};paint();
  if(p<1&&!still)nozzle(g,hx,hy,.8,1);
  /* magnified nozzle camera */
  g.save();g.beginPath();g.arc(vx,vy,R,0,TAU);g.clip();g.fillStyle='#dfe9e4';g.fillRect(vx-R,vy-R,R*2,R*2);g.translate(vx,vy);g.scale(1.7,1.7);g.translate(-vx,-vy);paint();g.restore();
  const hit=F.find(q=>hy>q[1]&&Math.hypot(q[0]-vx,q[1]-vy)<R*.62);flash=lerp(flash,hit?1:0,Math.min(1,dt*10));g.lineWidth=5;g.strokeStyle=hit?'#c8321f':'#184a4c';g.beginPath();g.arc(vx,vy,R,0,TAU);g.stroke();
  if(hit){g.strokeStyle='#c8321f';g.lineWidth=3;const z=20,cx=vx+(hit[0]-vx)*1.7,cy=vy+(hit[1]-vy)*1.7;g.strokeRect(cx-z,cy-z,z*2,z*2);const m=names[hit[2]];g.font='650 16px Archivo,sans-serif';const tw=g.measureText(m).width+22,lx=clamp(vx-tw/2,8,w-tw-8),ly=vy+R+42>h?vy-R-42:vy+R+10;g.fillStyle='#c8321f';rr(g,lx,ly,tw,32,5);g.fill();g.fillStyle='#fff';g.textBaseline='middle';g.fillText(m,lx+11,ly+17)}
  return !still})},
/* re-entrant lattice: pulled sideways, it also grows taller */
lat(cv){const C=10,R=5;let hard,th=.95,v=0;return stage(cv,()=>{hard=[...Array(400)].map(()=>rnd()<.42)},(S,dt)=>{
  const{g,w,h,t}=S,open=S.on?clamp(Math.abs(S.mx-w/2)/(w*.42)):still?.6:.5+.5*Math.sin(t*1.1),want=lerp(1.02,.3,open);v+=((want-th)*60-v*9)*dt;th+=v*dt;const l=Math.min(w*.8/(C*Math.cos(.3)),h*.74/(R*1.43+.3)),H=l*1.72,dx=l*Math.cos(th),a=l*Math.sin(th),row=H-a,W=dx*C,ht=row*R,x0=(w-W)/2,y0=(h-ht)/2;
  g.fillStyle='#0f2b33';g.fillRect(0,0,w,h);const N=(i,r)=>[x0+i*dx,y0+r*row+((i+r)%2?a/2:-a/2)];let k=0;const bar=(p,q)=>{const hd=hard[k++];g.strokeStyle=hd?'#f3f6ef':'#e2694a';g.lineWidth=hd?l*.17:l*.13;g.beginPath();g.moveTo(...p);if(hd)g.lineTo(...q);else{const b=(1-open)*l*.05;g.quadraticCurveTo((p[0]+q[0])/2+b,(p[1]+q[1])/2+b,...q)}g.stroke()};g.lineCap='round';
  for(let r=0;r<=R;r++)for(let i=0;i<=C;i++){if(i<C)bar(N(i,r),N(i+1,r));if(r<R&&(i+r)%2==0)bar(N(i,r),N(i,r+1))}
  g.fillStyle=STRAW;for(const s of[-1,1]){const x=w/2+s*(W/2+14),z=10+open*8;g.beginPath();g.moveTo(x+s*z,h/2);g.lineTo(x,h/2-9);g.lineTo(x,h/2+9);g.fill();const y=h/2+s*(ht/2+a/2+12);g.beginPath();g.moveTo(w/2,y+s*z);g.lineTo(w/2-9,y);g.lineTo(w/2+9,y);g.fill()}
  return !still})},
/* hyphae steer towards the pointer and carry pulses */
fun(cv){let E,tips,off,og,pulse,sig,next=0,age=0;const reset=S=>{off=document.createElement('canvas');off.width=S.w*S.d;off.height=S.h*S.d;og=off.getContext('2d');og.scale(S.d,S.d);og.lineCap='round';E=[];tips=[];pulse=[];age=0;for(let i=0;i<11;i++)tips.push({x:S.w/2,y:S.h*.46,a:i/11*TAU+rnd()*.3,l:0,w:3.4,n:[[S.w/2,S.h*.46]],p:null})};return stage(cv,S=>{reset(S);sig=new Float32Array(160);if(still)for(let i=0;i<260;i++)grow(S,.03)},(S,dt)=>{
  const{g,w,h,t}=S;age+=dt;if(!still)grow(S,dt);if(!tips.length&&age>16&&!S.on)reset(S);
  g.fillStyle='#1d1712';g.fillRect(0,0,w,h);g.drawImage(off,0,0,w,h);next-=dt;if(next<0&&E.length>4&&!still){next=S.on?.22:.7;const e=E[E.length-1-(Math.random()*Math.min(E.length,30)|0)];pulse.push({e,i:e.n.length-1})}
  let s=0;g.shadowColor='#7fd6e8';g.shadowBlur=14;g.fillStyle='#d8f6fb';pulse=pulse.filter(p=>{p.i-=dt*52;if(p.i<0){if(!p.e.p){s=1;return false}p.i=p.e.pi;p.e=p.e.p}const q=p.e.n[Math.max(0,Math.min(p.e.n.length-1,p.i|0))];if(q){g.beginPath();g.arc(q[0],q[1],3.2,0,TAU);g.fill()}return true});g.shadowBlur=0;
  sig.copyWithin(0,1);sig[159]=s?1:sig[158]*.72+(Math.random()-.5)*.05;g.fillStyle='#1d1712cc';g.fillRect(0,h-58,w,58);g.strokeStyle='#7fd6e8';g.lineWidth=2;g.beginPath();for(let i=0;i<160;i++)g.lineTo(i/159*w,h-20-sig[i]*28);g.stroke();return !still});
 function grow(S,dt){const born=[];for(const k of tips){const st=Math.min(2.6,dt*70);let a=k.a+(Math.random()-.5)*.34;if(S.on){if(k.f&&Math.hypot(S.mx-k.f[0],S.my-k.f[1])>90)k.f=null;if(!k.f&&Math.hypot(S.mx-k.x,S.my-k.y)<70)k.f=[S.mx,S.my];if(!k.f){let d=Math.atan2(S.my-k.y,S.mx-k.x)-a;d=Math.atan2(Math.sin(d),Math.cos(d));a+=d*.05}}k.a=a;const x=k.x+Math.cos(a)*st,y=k.y+Math.sin(a)*st;og.strokeStyle=`rgba(243,231,208,${.4+k.w*.17})`;og.lineWidth=k.w;og.beginPath();og.moveTo(k.x,k.y);og.lineTo(x,y);og.stroke();k.x=x;k.y=y;k.l+=st;k.n.push([x,y]);k.w=Math.max(.7,k.w*.9985);if(Math.random()<st*.013&&tips.length+born.length<150&&E.length<420){const e={n:k.n,p:k.p,pi:k.pi};born.push({f:k.f,x,y,a:a+(Math.random()<.5?-1:1)*(.45+Math.random()*.4),l:0,w:k.w*.8,n:[[x,y]],p:e,pi:k.n.length-1})}if(x<-8||y<-8||x>S.w+8||y>S.h-50||k.l>S.w*.6)k.dead=1}for(const k of tips)if(k.dead||k.l>30&&!k.in){k.in=1;E.push(k)}tips=tips.filter(k=>!k.dead).concat(born)}}};
document.querySelectorAll('[data-fig]').forEach(c=>FIG[c.dataset.fig](c));

/* ---------- game pictures: the pointer wipes from the opening scene to gameplay; on touch, scrolling does ---------- */
document.querySelectorAll('.wipe').forEach(el=>{let x=0,to=0,run=false,over=false;const step=()=>{x+=(to-x)*.16;if(Math.abs(to-x)<.05){x=to;run=false}el.style.setProperty('--x',x+'%');if(run)requestAnimationFrame(step)},go=v=>{to=v;if(still){x=v;el.style.setProperty('--x',v+'%')}else if(!run){run=true;step()}};
 el.addEventListener('pointermove',e=>{if(e.pointerType!='mouse')return;const r=el.getBoundingClientRect(),f=(e.clientX-r.left)/r.width;over=true;go(clamp((f-.04)/.92)*100)});el.addEventListener('pointerleave',()=>{over=false;go(0)});
 if(matchMedia('(pointer:coarse)').matches){const sc=()=>{const r=el.getBoundingClientRect(),h=innerHeight;if(r.bottom>0&&r.top<h)go(clamp((h*.5-r.top)/(h*.42))*100)};addEventListener('scroll',sc,{passive:true});sc()}});

/* ---------- experience rail: two filaments laid as you scroll ---------- */
if($('#rail')){const r=$('#rail'),ps=[...r.children];let len=[1,1];const mk=()=>{const h=r.clientHeight;let a='M14 6',b='M26 6',y=6;const li=[...document.querySelectorAll('.path li')],o=r.getBoundingClientRect().top;for(const e of li){const q=e.getBoundingClientRect().top-o+14;a+=`L14 ${q-26}Q14 ${q-10} 26 ${q}T14 ${q+26}`;b+=`L26 ${q-26}Q26 ${q-10} 14 ${q}T26 ${q+26}`}a+=`L14 ${h}`;b+=`L26 ${h}`;ps[0].setAttribute('d','M20 6V'+h);ps[1].setAttribute('d',a);ps[2].setAttribute('d',b);len=[ps[1].getTotalLength(),ps[2].getTotalLength()];len.forEach((l,i)=>ps[i+1].style.strokeDasharray=l);go()};
const go=()=>{const b=r.getBoundingClientRect(),p=still?1:clamp((innerHeight*.72-b.top)/b.height);len.forEach((l,i)=>ps[i+1].style.strokeDashoffset=l*(1-p))};new ResizeObserver(mk).observe(r);addEventListener('scroll',go,{passive:true})}

/* ---------- footer: a fibre field that parts around the pointer ---------- */
stage($('#footC'),()=>{},(S,dt)=>{const{g,w,h,t,mx,my,k}=S;g.clearRect(0,0,w,h);g.lineWidth=2;const n=Math.round(h/15);for(let i=0;i<n;i++){g.strokeStyle=i%4==0?'#b67c1799':'#ffffff17';g.beginPath();for(let x=-10;x<=w+20;x+=18){let y=(i+.5)/n*h+Math.sin(x*.0042+t*.25+i*.09)*26;const dx=x-mx,dy=y-my,f=Math.exp(-(dx*dx+dy*dy)/16000);y+=Math.sign(dy||1)*f*52*k;g.lineTo(x,y)}g.stroke()}return !still});
{const f=$('footer'),c=$('#footC');for(const k of['pointermove','pointerleave'])f.addEventListener(k,e=>{if(e.target!=c)c.dispatchEvent(new PointerEvent(k,e))})}

/* ---------- 3D build, loaded when it gets close ---------- */
if($('#buildC')){const el=$('#research'),io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){io.disconnect();Promise.all([import('./build3d.js'),data]).then(([m,D])=>m.start(D,still)).catch(e=>{console.warn('3D view unavailable',e);$('#tools').remove()})}},{rootMargin:'900px'});io.observe(el)}
