// The Rocket Power mark as geometry. The arrow cut out of the R is used as a window:
// the loader builds the mark, the arrow flies in and cuts it, then the camera passes through.
import gsap from 'gsap'
export const OUT=[[0,0],[0,172.4],[81.3,151.1],[81.3,129.9],[163.2,172.4],[122,86.4],[143,86.4],[163,0]]
export const ARW=[[29.4,29.7],[109.7,65.6],[73.6,78.3],[59,123.7]]
const [O0,O1,O2,O3,O4,O5,O6,O7]=OUT,[A,B,C,D]=ARW
const FACETS=[[O1,O0,A,D],[O0,O7,B,A],[O7,O6,O5,C,B],[O5,O4,O3,C],[C,O3,O2,D],[D,O2,O1]]
const PIV=[62,64], MID=[81,86], RED='#DB1F26'
export const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches

const root=document.getElementById('aperture'), cv=root.querySelector('canvas'), cx=cv.getContext('2d')
let W,H
const size=()=>{const d=Math.min(devicePixelRatio,2);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0)}
size();addEventListener('resize',size)
const poly=(pts,ox,oy,s,px,py,r=0)=>{const c=Math.cos(r),n=Math.sin(r);cx.beginPath();pts.forEach(([x,y],i)=>{const a=(x-px)*s,b=(y-py)*s,X=ox+a*c-b*n,Y=oy+a*n+b*c;i?cx.lineTo(X,Y):cx.moveTo(X,Y)});cx.closePath();cx.fillStyle=RED;cx.fill()}
const clear=()=>{cx.globalCompositeOperation='source-over';cx.clearRect(0,0,W,H)}
const cover=()=>Math.hypot(W,H)/2/16  // arrow scale at which its notch clears every corner

export async function load(tasks){
  const word=root.querySelector('.ap-word')
  const base=Math.min(W*(W<700?.42:.13),H*.3,210)/172
  const f=FACETS.map(()=>({k:0})), arrow={k:0}, z={mark:1,hole:1,kick:0}, pos={x:W<700?0:-1}
  let phase=0,done=0
  // wide screens show the full lockup, phones stack it
  const lay=()=>{const s=base;return W<700?{s,ox:W/2,oy:H/2-50}:{s,ox:W/2-280*s+MID[0]*s,oy:H/2}}
  const place=()=>{const{s,ox,oy}=lay();const k=W<700?.62:1,w=365*s*k;word.style.width=w+'px'
    word.style.left=(W<700?W/2-w/2:ox+(195-MID[0])*s)+'px';word.style.top=(W<700?oy+112*s:oy+(20-MID[1])*s)+'px'}
  place()
  const draw=()=>{clear();const{s,ox,oy}=lay()
    if(phase===0){f.forEach((q,i)=>{if(q.k<=0)return;const P=FACETS[i],mx=P.reduce((a,p)=>a+p[0],0)/P.length-MID[0],my=P.reduce((a,p)=>a+p[1],0)/P.length-MID[1],e=1-q.k
        cx.globalAlpha=Math.min(1,q.k*1.6);poly(P,ox+(mx+mx*e*2.4)*s,oy+(my+my*e*2.4)*s,s*(1+e*.5),mx+MID[0],my+MID[1],e*(i%2?1.5:-1.5))});cx.globalAlpha=1
      return}
    poly(OUT,ox,oy,s*z.mark,MID[0],MID[1])
    cx.globalCompositeOperation='xor'
    const e=1-arrow.k, d=e*Math.max(W,H)*1.1
    if(z.hole>1&&arrow.k===1){const p=Math.min(1,(z.hole-1)/8);const hx=ox+(PIV[0]-MID[0])*s, hy=oy+(PIV[1]-MID[1])*s
      cx.globalCompositeOperation='destination-out';poly(ARW,hx+(W/2-hx)*p,hy+(H/2-hy)*p,s*z.hole,PIV[0],PIV[1])}
    else poly(ARW,ox+(PIV[0]-MID[0])*s+d*.67,oy+(PIV[1]-MID[1])*s+d*.74,s,PIV[0],PIV[1])
  }
  const tick=()=>{place();draw()};gsap.ticker.add(tick)
  if(reduced){await Promise.all(tasks);gsap.ticker.remove(tick);clear();root.hidden=true;return()=>{}}
  // facets are the progress bar: each lands as a sixth of the real loading completes
  const land=n=>{for(let i=0;i<n;i++)if(!f[i].t)f[i].t=gsap.to(f[i],{k:1,duration:.75,ease:'expo.out',delay:i*.07})}
  land(1);tasks.forEach(t=>t.then(()=>{done++;land(Math.ceil(done/tasks.length*6))}))
  await Promise.all(tasks);land(6);await Promise.all(f.map(q=>q.t));
  phase=1
  await gsap.timeline()
    .set(word,{visibility:'visible'})
    .to(arrow,{k:1,duration:.6,ease:'power3.out'})
    .fromTo(root,{x:0,y:0},{x:-9,y:-10,duration:.07,yoyo:true,repeat:1,ease:'power2.out'},.36)
    .fromTo(word.querySelectorAll('path'),{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)',duration:.7,ease:'power3.inOut'},.3)
    .to(word,{autoAlpha:0,duration:.25},'+=.35')
  // through the arrow
  return ()=>{const big=Math.hypot(W,H)/base/40
    const t=gsap.timeline({onComplete(){gsap.ticker.remove(tick);clear();root.hidden=true}})
    t.to(z,{mark:big,duration:.75,ease:'power3.in'}).call(()=>{root.style.background='transparent'})
     .to(z,{hole:cover()/base*1.15,duration:1.25,ease:'power3.in'},.55)
    return t}
}
export function close(){ if(reduced)return Promise.resolve();root.hidden=false;root.style.background='transparent';const q={k:0}
  return gsap.to(q,{k:1,duration:.55,ease:'power3.in',onUpdate(){clear();const e=1-q.k,s=.6+q.k**2*Math.hypot(W,H)/42;poly(OUT,W/2+e*W*.62,H/2+e*H*.68,s,70,60)}}).then()}
export function open(){ if(reduced)return Promise.resolve();const q={k:0},m=cover()*1.1
  return gsap.to(q,{k:1,duration:.85,ease:'power3.in',onUpdate(){clear();cx.fillStyle=RED;cx.fillRect(0,0,W,H);cx.globalCompositeOperation='destination-out';poly(ARW,W/2,H/2,.02+q.k*m,PIV[0],PIV[1])},onComplete(){clear();root.hidden=true}}).then()}
