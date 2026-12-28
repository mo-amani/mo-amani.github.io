// Ten levels. Each one is faster, brings its own twist, and has its own goal and achievement.
import {rng} from './sim.js?v=4';
// segs: length, sp: speed at the start and extra by the end, wall: chance of obstacles, two: chance of a second one beside it,
// late: chance of a second row, drum: share that must be gone round, star: how often, hint: rows where the right pick glows,
// sky: 0 morning, 20 night, 40 harvest, blink: seconds the wish stays readable, flip: chance the wish changes at the last moment
export const LEVELS=[
 {name:'First sprout',goal:'Grow {v} to 300 g',short:'Weight',k:'g',need:300,segs:12,sp:[8.5,1.5],wall:.35,two:0,late:0,drum:0,star:0,hint:5,sky:0,tip:'Grab what it asks for.',badge:'🌱',ach:'Green thumb'},
 {name:'Thirsty roots',goal:'Give it water 8 times',short:'Water',k:'water',need:8,segs:17,sp:[9.5,2],wall:.55,two:.1,late:0,drum:.3,star:0,hint:2,sky:0,bias:0,tip:'It is a hot day.',badge:'💧',ach:'Rainmaker'},
 {name:'Crate hop',goal:'Jump over 8 crates',short:'Jumps',k:'jump',need:8,segs:18,sp:[10,2.5],wall:1,two:.75,late:.35,drum:0,star:0,hint:1,sky:40,tip:'Swipe up to jump.',badge:'🐸',ach:'Frog legs'},
 {name:'Perfect taste',goal:'Get 10 right in a row',short:'In a row',k:'best',need:10,segs:20,sp:[11,2.5],wall:.8,two:.3,late:.15,drum:.5,star:0,hint:0,sky:0,tip:'One mistake starts the count again.',badge:'👩‍🍳',ach:'Master chef'},
 {name:'Night shift',goal:'Collect 60 gold balls',short:'Gold',k:'orb',need:60,segs:22,sp:[11.5,3],wall:.85,two:.4,late:.2,drum:.5,star:0,hint:0,sky:20,tip:'Follow the gold through the dark.',badge:'🌙',ach:'Night owl'},
 {name:'Balanced diet',goal:'Give 5 water, 5 food and 5 light',short:'Diet',k:'diet',need:15,each:5,segs:24,sp:[12,3],wall:1,two:.6,late:.3,drum:.8,star:0,hint:0,sky:40,tip:'Drums are too tall to jump.',badge:'⚖️',ach:'Plant doctor'},
 {name:'Star smash',goal:'Smash 20 obstacles',short:'Smashed',k:'smash',need:20,segs:26,sp:[12,3.5],wall:1,two:.9,late:.6,drum:.6,star:4,hint:0,sky:0,tip:'Take the pink star, then hit everything.',badge:'💥',ach:'Wrecking ball'},
 {name:'Blackout',goal:'Get 23 right from memory',short:'Right',k:'right',need:23,segs:28,sp:[12.5,3.5],wall:1,two:.6,late:.3,drum:.6,star:9,hint:0,sky:20,blink:.75,tip:'The wish disappears. Remember it.',badge:'🧠',ach:'Elephant memory'},
 {name:'Change of heart',goal:'Take 8 picks at ×5 growth',short:'At ×5',k:'five',need:8,segs:32,sp:[12.5,3],wall:1,two:.6,late:.3,drum:.6,star:9,hint:0,sky:40,flip:.3,tip:'It may change its mind late.',badge:'⚡',ach:'Quick thinker'},
 {name:'Grand harvest',goal:'Grow {v} to 2.5 kg',short:'Weight',k:'g',need:2500,segs:40,sp:[13,5],wall:1,two:.75,late:.45,drum:.6,star:9,hint:0,sky:-1,blink:1.1,flip:.12,tip:'Everything at once.',badge:'🏆',ach:'Harvest champion'}];
export const isLevel=n=>n>=1&&n<=LEVELS.length;
export function makeLevel(n){
  const v=LEVELS[n-1],r=rng(n*7919*2654435761),out=[];let was=-1;
  const shuffle=a=>{for(let i=2;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},kind=()=>r()<v.drum?2:1;
  const wall=(p,gap)=>{if(r()>p)return[0,0,0];const o=[0,0,0],a=Math.floor(r()*3);o[a]=kind();if(r()<v.two){const b=(a+1+Math.floor(r()*2))%3;o[b]=kind();if(!gap&&r()<v.two*.5)o[3-a-b]=1}return o};   // the first row can always be passed or jumped, the second always leaves a free lane
  for(let i=0;i<v.segs;i++){
    let want=v.bias!=null&&r()<.55?v.bias:Math.floor(r()*3);if(v.bias==null&&want===was&&r()<.7)want=(want+1)%3;was=want;
    const ob=i<1?[0,0,0]:wall(v.wall),fake=v.flip&&i>3&&r()<v.flip?(want+1+Math.floor(r()*2))%3:null,ob2=fake===null&&i>2&&r()<v.late?wall(1,true):null,free=[0,1,2].filter(l=>ob[l]!==2);
    out.push({want,fake,row:shuffle([0,1,2]),ob,ob2,trail:free[Math.floor(r()*free.length)],star:!!v.star&&i%v.star===(v.star>5?6:2),hint:i<v.hint&&fake===null});
  }
  return out;
}
export const value=(s,v)=>v.k==='water'?s.cnt[0]:v.k==='diet'?s.cnt.reduce((a,b)=>a+Math.min(b,v.each),0):s[v.k];
// one star for the goal, one for keeping every heart, one for at least nine right picks out of ten
export const starsOf=(s,v)=>value(s,v)<v.need||s.hearts<=0?0:1+(s.hearts===3)+(s.right>=Math.ceil(v.segs*.9));
let P={};try{P=JSON.parse(localStorage.getItem('lr-levels'))||{}}catch{}
export const got=n=>Math.max(0,Math.min(3,+P[n]||0));
export function save(n,k){if(k>got(n)){P[n]=k;try{localStorage.setItem('lr-levels',JSON.stringify(P))}catch{}}}
export const open=n=>n===1||got(n-1)>0||got(n)>0;
export const upTo=()=>{let n=1;while(n<LEVELS.length&&got(n))n++;return n};
