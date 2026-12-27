// Challenge links: the ranking travels inside the link itself, so no account or server is needed.
// #r-<seed>-<name hex>-<score>-<pace>-...-v<vegetables>-<check>   (letters, digits and hyphens only)
// v has one digit per player, an index into VEG. Links from before the picker have no v part: all lettuce.
export const VEG=[['lettuce','🥬'],['tomato','🍅'],['carrot','🥕'],['aubergine','🍆'],['chilli','🌶️'],['broccoli','🥦']];
export const cleanVeg=v=>VEG[v]?+v:0;
export const LINK='https://muhamadamani.github.io/lettuce-rush/';                       // public address, used when the game runs inside a frame
export const base=()=>(self===top&&/^https?:/.test(location.protocol)?'':LINK)||location.href.split('#')[0];
const enc=new TextEncoder,dec=new TextDecoder;
const hex=s=>[...enc.encode(s)].map(b=>b.toString(16).padStart(2,'0')).join('');
const unhex=h=>dec.decode(Uint8Array.from(h.match(/../g)||[],x=>parseInt(x,16)));
const sum=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h.toString(36).slice(-4).padStart(4,'0')};
export const cleanName=s=>[...String(s).replace(/[\u0000-\u001f<>]/g,'').trim()].slice(0,12).join('');
export function encode(seed,list){
  const p=['r',seed.toString(36)];
  for(const q of list.slice(0,6))p.push(hex(q.name),q.score.toString(36),q.pace.map(v=>Math.min(46655,v).toString(36).padStart(3,'0')).join(''));
  p.push('v'+list.slice(0,6).map(q=>cleanVeg(q.veg)).join(''));
  const b=p.join('-');return b+'-'+sum(b);
}
export function decode(text){
  const m=/r-[0-9a-z]+(?:-[0-9a-f]+-[0-9a-z]+-[0-9a-z]{30}){1,6}(?:-v[0-9]{1,6})?-[0-9a-z]{4}/.exec(String(text));if(!m)return null;
  const i=m[0].lastIndexOf('-'),b=m[0].slice(0,i);if(sum(b)!==m[0].slice(i+1))return null;
  const p=b.split('-'),vs=p[p.length-1][0]==='v'&&p.length%3===0?p.pop().slice(1):'',seed=parseInt(p[1],36),list=[];
  if(!(seed>0&&seed<1e9))return null;
  for(let k=2;k<p.length;k+=3){
    const name=cleanName(unhex(p[k])),score=parseInt(p[k+1],36),pace=p[k+2].match(/.../g).map(v=>parseInt(v,36));
    if(name&&score>=0&&score<46656)list.push({name,score,pace,veg:cleanVeg(vs[(k-2)/3])});
  }
  return list.length?{seed,list}:null;
}
const mem={};
export function board(seed){let l=mem[seed];try{l=JSON.parse(localStorage.getItem('lr2-'+seed))||l}catch{}return Array.isArray(l)?l:[]}
export function merge(seed,list){
  const m=new Map(board(seed).map(q=>[q.name,q]));
  for(const q of list){const o=m.get(q.name);if(!o||q.score>o.score)m.set(q.name,q)}
  const l=[...m.values()].sort((a,b)=>b.score-a.score);mem[seed]=l;
  try{localStorage.setItem('lr2-'+seed,JSON.stringify(l))}catch{}
  return l;
}
