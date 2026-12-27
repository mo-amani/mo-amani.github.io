// Rules of the race. Same seed, same track for everybody.
export const SEGS=40;                       // stretches in one race, about 70 seconds
export const KIND=['water','food','light'];
export const COLOR=['#1e9bf0','#2fb344','#ffb800'];
export function rng(s){let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const shuffle=(r,a)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export function makeTrack(seed){
  const r=rng(seed*2654435761),out=[];let was=-1;
  const wall=(i,hard)=>{const o=[0,0,0];                    // 0 free, 1 crate to jump, 2 drums to go round
    const a=Math.floor(r()*3);o[a]=r()<.5?1:2;
    if(r()<hard){const b=(a+1+Math.floor(r()*2))%3;o[b]=r()<.5?1:2;
      if(i>18&&r()<.3)o[3-a-b]=1}
    return o};
  for(let i=0;i<SEGS;i++){
    let want=Math.floor(r()*3);if(want===was&&r()<.7)want=(want+1)%3;was=want;
    const ob=i<1?[0,0,0]:wall(i,.15+i/45),ob2=i>9&&r()<.2+i/80?wall(i,.2):null;
    const free=[0,1,2].filter(l=>ob[l]!==2);
    out.push({want,row:shuffle(r,[0,1,2]),ob,ob2,trail:free[Math.floor(r()*free.length)],star:i%9===6});
  }
  return out;
}
export const newState=()=>({i:0,g:0,combo:0,best:0,right:0,hearts:3,pace:[0]});
export const mult=s=>Math.min(5,1+Math.floor(s.combo/3));
export function give(s,kind,want){          // hand the lettuce something; returns grams grown
  if(kind===want){s.combo++;s.right++;s.best=Math.max(s.best,s.combo);const n=20*mult(s);s.g+=n;return n}
  s.combo=0;s.g+=2;return 2;
}
export const drop=s=>{const n=mult(s);s.g+=n;return n};
export function bump(s){const n=Math.min(s.g,Math.max(10,Math.round(s.g*.06)));s.g-=n;s.combo=0;s.hearts--;return n}
export function next(s){s.i++;s.pace[s.i]=s.g}
// A steady but imperfect rival so there is always someone to beat.
export function botRun(seed){
  const T=makeTrack(seed),s=newState(),r=rng(seed+77);
  for(const t of T){for(let k=0;k<4;k++)if(r()<.6)drop(s);give(s,r()<.86?t.want:(t.want+1)%3,t.want);if(r()<.03)bump(s);next(s)}
  return s;
}
export const weight=g=>g<1000?Math.round(g)+' g':(g/1000).toFixed(2)+' kg';
