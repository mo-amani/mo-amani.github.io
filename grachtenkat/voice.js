// A cat's voice, worked out sample by sample: a rough throat tone, shaped by a small mouth that opens and closes ("mi-aa-ow").
const at=(c,u)=>{let i=0;while(i<c.length-2&&u>c[i+1][0])i++;const a=c[i],b=c[i+1],t=Math.max(0,Math.min(1,(u-a[0])/(b[0]-a[0]))),s=t*t*(3-2*t);return a[1]+(b[1]-a[1])*s};
// d: seconds, f: pitch, o: mouth opening, v: loudness, F1/F2: mouth shape, r: roughness, b: breath, trill: rolled start
export const CALLS={
  meow:{d:.86,f:[[0,455],[.10,560],[.30,735],[.48,715],[.75,560],[1,375]],o:[[0,0],[.09,.05],[.30,1],[.52,.95],[.86,.30],[1,.08]],v:[[0,0],[.05,.28],[.13,.40],[.32,1],[.55,.92],[.82,.45],[1,0]],F1:[[0,480],[.12,640],[.34,1380],[.55,1280],[.85,800],[1,620]],F2:[[0,2500],[.16,3050],[.36,2500],[.58,2150],[.86,1450],[1,1250]],r:.35,b:.05},
  long:{d:1.18,f:[[0,400],[.08,500],[.22,640],[.42,655],[.62,600],[.84,470],[1,330]],o:[[0,0],[.06,.05],[.22,1],[.60,1],[.88,.35],[1,.08]],v:[[0,0],[.04,.3],[.10,.42],[.25,1],[.60,.95],[.85,.5],[1,0]],F1:[[0,460],[.09,620],[.26,1420],[.62,1330],[.87,820],[1,600]],F2:[[0,2400],[.12,2950],[.28,2450],[.62,2150],[.88,1400],[1,1200]],r:.75,b:.07},
  mew:{d:.44,f:[[0,600],[.25,835],[.55,850],[1,600]],o:[[0,.02],[.12,.1],[.38,.75],[.7,.6],[1,.1]],v:[[0,0],[.08,.35],[.35,1],[.65,.8],[1,0]],F1:[[0,560],[.4,1150],[.75,980],[1,700]],F2:[[0,2900],[.3,3150],[.7,2500],[1,1900]],r:.2,b:.05},
  trill:{d:.52,f:[[0,430],[.45,520],[.75,720],[1,640]],o:[[0,0],[.5,.06],[.78,.6],[1,.15]],v:[[0,0],[.08,.6],[.5,.7],[.78,1],[1,0]],F1:[[0,480],[.5,560],[.8,1050],[1,760]],F2:[[0,1900],[.5,2300],[.8,2800],[1,2300]],r:.2,b:.05,trill:27}};
export function render(sr,c,rnd=Math.random){
  const n=Math.round(sr*c.d),out=new Float32Array(n+Math.round(sr*.03)),H=26,ph=new Float64Array(1),amp=new Float32Array(H+1),tgt=new Float32Array(H+1),stepN=64;
  let jit=0,shim=0,wob=rnd()*6.28,p=0,sub=0;const wr=4.2+rnd()*1.6,z=[[0,0],[0,0],[0,0]];let K=[],lp=0;
  for(let i=0;i<n;i++){const u=i/n,t=i/sr;
    if(i%stepN===0){                                                  // every 2 ms: where is the mouth, what does it let through
      jit+=(rnd()-.5)*.010-jit*.10;shim+=(rnd()-.5)*.16-shim*.12;const o=at(c.o,u),f1=at(c.F1,u),f2=at(c.F2,u),f0=at(c.f,u),R=[[f1,170+90*o],[f2,300],[4500-250*o,480],[6900,750],[9200,1000]];
      let pk=0;for(let k=1;k<=H;k++){const f=f0*k;if(f>sr*.46){tgt[k]=0;continue}
        let g=Math.pow(k,-.95);                                      // the throat tone: strong overtones, softer up high
        for(const[F,B]of R)g*=F*F/Math.hypot(F*F-f*f,B*f);           // each mouth resonance
        g*=o+(1-o)*.55/(1+Math.pow(f/900,3));                        // closed lips: only a hum gets through the nose
        tgt[k]=g*f/1000/(1+Math.pow(f/7500,4))}
      K=R.slice(0,3).map(([F,B])=>{const r=Math.exp(-Math.PI*B*1.6/sr);return[2*r*Math.cos(6.2832*F/sr),-r*r,1-r]});
      if(i===0)amp.set(tgt)}
    const f=at(c.f,u)*(1+jit+.007*Math.sin(t*6.2832*wr+wob)),rough=c.r*(.25+.75*Math.pow(at(c.v,u),2));
    p+=6.28318*f/sr;if(p>1e4)p-=6.28318*1000;
    const v=at(c.v,u),tr=c.trill?1-.75*Math.max(0,1-u/.62)**.35*(.5+.5*Math.cos(6.2832*c.trill*t)):1;
    let s=0;for(let k=1;k<=H;k++){amp[k]+=(tgt[k]-amp[k])*.012;if(amp[k]>1e-4)s+=amp[k]*Math.sin(p*k+k*k*.37)}
    s*=1+rough*.30*Math.sin(p*.5)+shim*.5;                            // the half-pitch rasp of a loud cat
    const w=(rnd()*2-1)*(.55+.45*Math.sin(p));let q=0;K.forEach((a,j)=>{const y=w*a[2]+a[0]*z[j][0]+a[1]*z[j][1];z[j][1]=z[j][0];z[j][0]=y;q+=y*[1,.9,.8][j]});
    out[i]=(s+q*c.b*60*(.4+at(c.o,u)))*v*tr}
  // even out the level, so an open mouth is loud but never harsh
  const pk=()=>{let m=1e-6;for(const x of out)m=Math.max(m,Math.abs(x));return m};let m=pk(),e=0;for(let i=0;i<out.length;i++){const x=out[i]/m;e+=(x*x-e)*.002;out[i]=x/Math.pow(e+.0012,.24)}
  m=pk();for(let i=0;i<out.length;i++){const fade=Math.min(1,i/(sr*.012),(out.length-i)/(sr*.09));out[i]=Math.tanh(out[i]/m*1.25)/.85*fade}return out}
