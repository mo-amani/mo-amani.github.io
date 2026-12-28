// All sound is made on the spot: no recordings.
import {CALLS,render} from './voice.js?v=13';
let ac,out,verb,noise,purrG,rainG,cityG,muG;export let on=false;
export function start(){if(ac)return;ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.gain.value=.8;const cp=ac.createDynamicsCompressor();out.connect(cp).connect(ac.destination);
  const n=ac.sampleRate*2,b=noise=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){d[i]=Math.random()*2-1}
  const ir=ac.createBuffer(2,ac.sampleRate*2.2,ac.sampleRate);for(let c=0;c<2;c++){const q=ir.getChannelData(c);for(let i=0;i<q.length;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/q.length,3)}verb=ac.createConvolver();verb.buffer=ir;const vg=ac.createGain();vg.gain.value=.22;verb.connect(vg).connect(out);
  const loop=(f,q,type,g)=>{const s=ac.createBufferSource();s.buffer=noise;s.loop=true;const F=ac.createBiquadFilter();F.type=type;F.frequency.value=f;F.Q.value=q;const G=ac.createGain();G.gain.value=g;s.connect(F).connect(G).connect(out);s.start();return[G,F]};
  [rainG]=loop(5200,.4,'bandpass',0);[cityG]=loop(320,.5,'lowpass',.012);const[pg,pf]=loop(190,1.2,'lowpass',0);purrG=pg;const lfo=ac.createOscillator(),lg=ac.createGain();lfo.frequency.value=25;lg.gain.value=0;purrG.lfo=lg;lfo.connect(lg).connect(pg.gain);lfo.start();
  muG=ac.createGain();muG.gain.value=.5;muG.connect(out);muG.connect(verb);on=true;nextNote=ac.currentTime+4;warmUp()}
export function mute(m){if(out)out.gain.setTargetAtTime(m?0:.8,ac.currentTime,.05)}
export function resume(){ac?.resume()}
export function halt(h){if(ac)h?ac.suspend():ac.resume()}
const env=(g,a,p,d,t=ac.currentTime)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
export function tone(f,d=.2,v=.1,type='sine',to,wet=true,t0=0){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+t0;o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);env(g,.006,v,d,t);o.connect(g);g.connect(out);if(wet)g.connect(verb);o.start(t);o.stop(t+d+.1)}
export function hiss(f,d,v,q=1,type='bandpass',to){if(!ac)return;const s=ac.createBufferSource(),F=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;s.buffer=noise;F.type=type;F.frequency.setValueAtTime(f,t);if(to)F.frequency.exponentialRampToValueAtTime(to,t+d);F.Q.value=q;env(g,.004,v,d);s.connect(F).connect(g);g.connect(out);g.connect(verb);s.start(t,Math.random());s.stop(t+d+.1)}
// the calls are worked out once, a few takes of each, so no two meows in a row are the same
const takes={},VSR=32000;let lastTake=null;
function take(k){const c=CALLS[k],x=render(VSR,c),b=ac.createBuffer(1,x.length,VSR);b.copyToChannel(x,0);(takes[k]??=[]).push(b);return b}
function warmUp(){const q=['meow','mew','long','trill','meow','long','mew','meow'];const go=()=>{if(q.length){take(q.shift());setTimeout(go,60)}};setTimeout(go,300)}
export function meow(p=1,v=.32,kind=0){                       // gives back how long the call lasts, so the mouth can follow
  if(!ac)return .8;const r=Math.random(),k=kind===1?(r<.5?'trill':'mew'):r<.6?'meow':r<.85?'long':'mew';let l=takes[k]||[take(k)];if(l.length>1)l=l.filter(b=>b!==lastTake);
  const b=lastTake=l[Math.random()*l.length|0],s=ac.createBufferSource(),g=ac.createGain(),w=ac.createGain(),rate=Math.max(.8,Math.min(1.35,p))*(.97+Math.random()*.06);
  s.buffer=b;s.playbackRate.value=rate;g.gain.value=v*1.15;w.gain.value=.35;s.connect(g);g.connect(out);g.connect(w);w.connect(verb);s.start();return b.duration/rate}
export function purr(v){if(!ac)return;const t=ac.currentTime;purrG.gain.setTargetAtTime(v*.35,t,.4);purrG.lfo.gain.setTargetAtTime(v*.32,t,.4)}
export function step(kind,v){const f={wood:900,stone:1900,soft:420,grass:2800}[kind]||1500;hiss(f,.035,.022*v,1.2)}
export function bell(v){for(const[r,a,d]of[[.5,.5,3.6],[1,.9,3],[1.19,.5,2.2],[1.5,.35,1.8],[2,.5,1.5],[2.7,.2,.9]])tone(330*r,d,.09*a*v)}
export function bikeBell(v){for(const t of[0,.14])for(const f of[2350,3120])tone(f,.4,.05*v,'sine',0,true,t)}
export function chirp(v){const f=2600+Math.random()*1800,n=2+Math.random()*4|0;for(let i=0;i<n;i++)tone(f*(1+Math.random()*.2),.07,.018*v,'sine',f*(1.2+Math.random()*.4),true,i*.11)}
export function clink(v,glass){if(glass){for(const f of[1870,2930,4210])tone(f*(.9+Math.random()*.2),.25,.06*v);hiss(6000,.08,.09*v)}else hiss(380,.09,.3*v,1.5,'lowpass')}
export function splash(){hiss(900,.7,.5,.5,'bandpass',300);hiss(3000,.4,.2)}
export function good(){[587,740,880,1175].forEach((f,i)=>tone(f,.5,.05,'triangle',0,true,i*.09))}
const CH=[[146.8,220,293.7,370],[123.5,185,293.7,370],[98,196,246.9,293.7],[110,220,277.2,329.6],[82.4,196,246.9,329.6],[98,185,246.9,293.7]],PEN=[587.3,659.3,740,880,987.8,1174.7];let nextNote=0,bar=0;
export function tick(o){if(!ac)return;const t=ac.currentTime;rainG.gain.setTargetAtTime(o.rain*(o.inside?.035:.11),t,.5);cityG.gain.setTargetAtTime(o.inside?.006:.02,t,.5);muG.gain.setTargetAtTime(o.music?.5:0,t,.3);
  if(t>nextNote-1){const c=CH[bar%CH.length],s=nextNote,p=(f,a,v,d)=>{for(const[m,w]of[[1,1],[2,.28],[3,.1]]){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f*m;env(g,.012,v*w,d/m,s+a);o.connect(g).connect(muG);o.start(s+a);o.stop(s+a+d+.2)}};p(c[0],0,.09,5);c.slice(1).forEach((f,i)=>p(f,.35+i*.42,.045,3.6));const n=o.night?1:2;for(let i=0;i<n+Math.random()*2;i++)p(PEN[Math.random()*6|0]*(o.night?.5:1),1.6+i*.8+Math.random()*.1,.03,2.6);nextNote+=5.2;bar++}}
