import './style.css'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {SplitText} from 'gsap/SplitText'
import Lenis from 'lenis'
import {load,close,open,reduced} from './aperture.js'
import * as P from './pages.js'
import {SOL,PARKS,DAY} from './data.js'
import {WORD} from './paths.js'
gsap.registerPlugin(ScrollTrigger,SplitText);ScrollTrigger.config({ignoreMobileResize:true})
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)]
const clamp=gsap.utils.clamp(0,1), main=$('#main'),head=$('#head'),foot=$('#foot'), phone=()=>innerWidth<800

// ---- chrome
head.innerHTML=`<div class="bar"><a class="logo" href="#home" aria-label="Rocket Power, home">${P.logo()}</a>
<nav aria-label="Main"><button class="nl" id="solb" aria-expanded="false" aria-controls="solp">Solutions<i></i></button><a class="nl" href="#projects">Projects</a><a class="nl" href="#about">About</a><a class="nl" href="https://track.rocketpowerpark.com/" target="_blank" rel="noopener">Track your park</a></nav>
<a class="btn sm" href="#contact"><span>Talk to us</span>${P.arrow}</a><button class="burger" aria-expanded="false" aria-controls="menu" aria-label="Menu"><i></i><i></i></button></div>
<div id="solp" inert><div class="wrap">${SOL.map(s=>`<a href="#${s.id}"><figure><img src="${P.im(s.img)}" alt="" loading="lazy"></figure><b>${s.name}</b><span>${s.line}</span></a>`).join('')}</div></div>`
const menu=document.createElement('div');menu.id='menu';menu.inert=true
menu.innerHTML=`<nav aria-label="Mobile">${[['home','Home'],['projects','Projects'],['about','About'],['contact','Contact']].map(([h,t])=>`<a class="m1" href="#${h}">${t}</a>`).join('')}<div class="m2">${SOL.map(s=>`<a href="#${s.id}">${s.name}</a>`).join('')}</div><div class="m3"><a href="tel:+919609455555">+91 96094 55555</a><a href="https://track.rocketpowerpark.com/" target="_blank" rel="noopener">Track your park</a></div></nav>`
document.body.append(menu)
foot.innerHTML=`<div class="wrap"><p class="f-big">Real change starts with the energy we choose.</p><div class="f-g"><div><h3>Solutions</h3>${SOL.map(s=>`<a href="#${s.id}">${s.name}</a>`).join('')}</div><div><h3>Company</h3><a href="#projects">Projects</a><a href="#about">About</a><a href="#contact">Contact</a><a href="https://track.rocketpowerpark.com/" target="_blank" rel="noopener">Track your park</a></div><div><h3>Contact</h3><a href="tel:+919609455555">+91 96094 55555 (sales)</a><a href="tel:+919673396734">+91 96733 96734 (support)</a><a href="mailto:hello@rocketpower.in">hello@rocketpower.in</a></div><div><h3>Follow</h3><a href="https://www.instagram.com/rocketpower.in/" target="_blank" rel="noopener">Instagram</a><a href="https://www.linkedin.com/company/rocket-power-india" target="_blank" rel="noopener">LinkedIn</a><a href="https://www.facebook.com/rocketpower.in/" target="_blank" rel="noopener">Facebook</a></div></div></div>
<div class="f-logo" aria-hidden="true">${P.logo()}</div><div class="wrap f-e"><span>© 2026 Rocket Power</span><span>Website redesign concept</span></div>`
$('.ap-word').innerHTML=`<path d="${WORD}" fill="#0D1526" fill-rule="evenodd"/>`

const solb=$('#solb'),solp=$('#solp'),burger=$('.burger')
const setSol=o=>{solb.setAttribute('aria-expanded',o);solp.inert=!o;head.classList.toggle('sol-on',o)}
const setMenu=o=>{burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?'Close menu':'Menu');menu.inert=!o;document.documentElement.classList.toggle('menu-on',o);o?lenis?.stop():lenis?.start()}
solb.onclick=()=>setSol(solb.getAttribute('aria-expanded')!=='true');burger.onclick=()=>setMenu(burger.getAttribute('aria-expanded')!=='true')
if(matchMedia('(hover:hover)').matches){let t;solb.onpointerenter=()=>{clearTimeout(t);setSol(true)};solp.onpointerenter=()=>clearTimeout(t);head.onpointerleave=()=>{t=setTimeout(()=>setSol(false),160)}
  solb.onclick=e=>{if(e.detail===0)setSol(solb.getAttribute('aria-expanded')!=='true')};$$('nav a.nl',head).forEach(a=>a.onpointerenter=()=>setSol(false))}
addEventListener('keydown',e=>{if(e.key==='Escape'){setSol(false);setMenu(false)}})
addEventListener('pointerdown',e=>{if(!head.contains(e.target))setSol(false)})

// ---- smooth scroll
let lenis
if(!reduced){lenis=new Lenis({lerp:.11,anchors:false});lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0)}
let ly=0;const tone=()=>{const y=scrollY,x=innerWidth/2;head.classList.toggle('up',y>ly&&y>innerHeight*.6&&!head.classList.contains('sol-on'));ly=y
  let dark=false;for(const s of $$('[data-dark]')){const b=s.getBoundingClientRect();if(b.top<=36&&b.bottom>36){dark=true;break}}head.classList.toggle('lt',dark)}
addEventListener('scroll',tone,{passive:true})

// ---- pages
const routes={home:P.home,about:P.about,projects:P.projects,contact:P.contact};SOL.forEach(s=>routes[s.id]=()=>P.solution(s));PARKS.forEach(p=>routes[p.id]=()=>P.project(p))
const names={home:'Renewable energy for industry',about:'About',projects:'Power parks',contact:'Contact'};SOL.forEach(s=>names[s.id]=s.name);PARKS.forEach(p=>names[p.id]=`Park ${p.n}, ${p.place}`)
const cur=()=>{const h=location.hash.slice(1);return routes[h]?h:'home'}
let ctx,clean=[],now,split=[]
function mount(){now=cur();clean.forEach(f=>f());clean=[];ctx?.revert();main.innerHTML=routes[now]();document.title=(now==='home'?'Rocket Power: renewable energy for industry':names[now]+' | Rocket Power')
  $$('.bar a.nl,#menu a').forEach(a=>a.getAttribute('href')==='#'+now?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))
  lenis?.scrollTo(0,{immediate:true,force:true});scrollTo(0,0);ctx=gsap.context(()=>init(main));tone();ScrollTrigger.refresh()}
function hero(){const h=$('[data-hero]');if(!h)return;if(reduced)return;const s=SplitText.create(h,{type:'lines',mask:'lines',aria:'auto'})
  // letters arrive condensed and stretch to full width
  gsap.fromTo(h,{fontStretch:'75%'},{fontStretch:'112%',duration:1.3,ease:'expo.out'});gsap.from(s.lines,{yPercent:110,duration:1.1,stagger:.09,ease:'expo.out',onComplete(){s.revert();h.style.fontStretch=''}})
  gsap.from($$('.hero-b>*,.sub-in p,.con-l dl'),{autoAlpha:0,y:24,duration:.8,delay:.5,stagger:.1,ease:'power3.out',clearProps:'all'})}
let busy=false
async function go(){if(busy)return;setSol(false);setMenu(false);if(cur()===now)return;busy=true;await close();mount();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));open().then(()=>{busy=false;if(cur()!==now)go()});setTimeout(hero,reduced?0:420);main.focus({preventScroll:true})}
addEventListener('hashchange',go)
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;if(a.dataset.skip!=null){e.preventDefault();main.focus();return}if(a.hash.slice(1)===now){e.preventDefault();setSol(false);setMenu(false);lenis?lenis.scrollTo(0):scrollTo(0,0)}})

const steps=(sec,items,on,cb)=>{let k=0;ScrollTrigger.create({trigger:sec,start:'top top',end:'bottom bottom',scrub:true,onUpdate:s=>{cb?.(s.progress);const i=on(s.progress);if(i!==k){k=i;items.forEach(g=>g.forEach((e,j)=>e.classList.toggle('on',j===i)))}}})}
const wipe=(els,x)=>els.forEach((e,i)=>{if(!i)return;const k=clamp(x-i+1);e.style.clipPath=k>=1?'none':`polygon(${115-k*140}% 0,100% 0,100% 100%,${140-k*140}% 100%)`;e.style.visibility=k>0?'visible':'hidden';e.firstElementChild.style.transform=`scale(${1.12-k*.12})`})

function init(r){
  // videos play only while visible
  const io=new IntersectionObserver(es=>es.forEach(({target:v,isIntersecting:o})=>{if(o){if(v.dataset.src){v.src=v.dataset.src;delete v.dataset.src}if(!reduced)v.play().catch(()=>{})}else v.pause()}),{rootMargin:'200px'});$$('video',r).forEach(v=>io.observe(v));clean.push(()=>io.disconnect())
  if(!reduced){
    $$('[data-fill]',r).forEach(e=>{const s=SplitText.create(e,{type:'words',aria:'auto'});gsap.fromTo(s.words,{opacity:.16},{opacity:1,stagger:.05,ease:'none',scrollTrigger:{trigger:e,start:'top 82%',end:'bottom 52%',scrub:true}})})
    $$('[data-h]',r).forEach(e=>gsap.fromTo(e,{fontStretch:'75%'},{fontStretch:'112%',ease:'none',scrollTrigger:{trigger:e,start:'top 100%',end:'top 62%',scrub:.4}}))
    $$('[data-cut]',r).forEach(e=>gsap.fromTo(e,{clipPath:'polygon(0% 100%,0% 100%,0% 100%,0% 100%,0% 100%)'},{clipPath:'polygon(0% 0%,100% 0%,100% 86%,86% 100%,0% 100%)',duration:1.1,ease:'expo.inOut',scrollTrigger:{trigger:e,start:'top 84%'}}))
    $$('.par',r).forEach(e=>gsap.fromTo(e,{yPercent:-6,scale:1.14},{yPercent:6,scale:1.14,ease:'none',scrollTrigger:{trigger:e.parentElement,start:'top bottom',end:'bottom top',scrub:true}}))
    $$('[data-n]',r).forEach(e=>{const n=+e.dataset.n,o={v:0};gsap.to(o,{v:n,duration:1.6,ease:'expo.out',scrollTrigger:{trigger:e,start:'top 88%'},onUpdate(){e.textContent=Math.round(o.v).toLocaleString('en-IN')+e.dataset.s}})})
    const hv=$('.hero-v',r);if(hv)gsap.to(hv,{scale:1.18,yPercent:8,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}})
    const bp=$('.bp img',r);if(bp)gsap.fromTo(bp,{clipPath:'polygon(0% 0%,0% 0%,-20% 100%,0% 100%)'},{clipPath:'polygon(0% 0%,122% 0%,102% 100%,0% 100%)',ease:'none',scrollTrigger:{trigger:'.bp',start:'top 75%',end:'bottom 85%',scrub:.5}})
  }
  // construction sequence, principles
  $$('[data-build],.vals',r).forEach(s=>{const f=$$('.bf',s),l=$$('ol li',s),n=f.length,rk=$$('.rk span',s),bar=$('.b-bar i',s);wipe(f,0);steps(s,[l,rk],p=>Math.min(n-1,Math.round(p*(n-1))),p=>{wipe(f,p*(n-1));if(bar)bar.style.transform=`scaleX(${p})`})
    rk.forEach((e,i)=>e.onclick=()=>{const b=s.offsetTop+(s.offsetHeight-innerHeight)*i/(n-1);lenis?lenis.scrollTo(b):scrollTo(0,b)})})
  // process: pylons and wires
  const work=$('.work',r);if(work){const tr=$('.track',work),w=$('.wire',work);const wires=()=>{const a=$$('article',tr);if(phone()||reduced){w.innerHTML='';tr.style.transform='';return}
      const T=tr.getBoundingClientRect(),pts=a.map(x=>{const b=$('svg',x).getBoundingClientRect();return[b.left-T.left,b.top-T.top,b.width,b.height]});w.setAttribute('width',tr.scrollWidth);w.setAttribute('height',T.height)
      const line=(fx,fy)=>{let d='';pts.forEach(([x,y,ww,h],i)=>{const X=x+ww*fx,Y=y+h*fy;if(!i){d=`M${X-900} ${Y}Q${X-440} ${Y+70} ${X} ${Y}`;return}const[q,z,v,u]=pts[i-1],X0=q+v*fx,Y0=z+u*fy;d+=`Q${(X+X0)/2} ${Math.max(Y,Y0)+64} ${X} ${Y}`});const L=pts.at(-1);d+=`q300 90 900 0`;return d}
      w.innerHTML=[[.13,.193],[.87,.193],[.07,.327],[.93,.327]].map(([x,y])=>`<path d="${line(x,y)}"/>`).join('')+`<path class="pulse" pathLength="1" d="${line(.87,.193)}"/>`}
    wires();const rs=()=>{tr.style.transform='';wires()};ScrollTrigger.addEventListener('refreshInit',rs);clean.push(()=>ScrollTrigger.removeEventListener('refreshInit',rs))
    if(!reduced)ScrollTrigger.create({trigger:work,start:'top top',end:'bottom bottom',scrub:true,onUpdate(s){if(phone())return;tr.style.transform=`translate3d(${-s.progress*(tr.scrollWidth-innerWidth)}px,0,0)`;const q=$('.pulse',w);if(q)q.style.strokeDashoffset=1-s.progress*.96}})}
  // reasons
  const why=$('.why',r);if(why){const l=$$('li',why),f=$$('figure img',why);const set=i=>[l,f].forEach(g=>g.forEach((e,j)=>e.classList.toggle('on',j===i)));l.forEach((e,i)=>{e.onpointerenter=e.onfocus=()=>set(i);ScrollTrigger.create({trigger:e,start:'top 55%',end:'bottom 55%',onToggle:s=>s.isActive&&set(i)})})}
  // map of Gujarat
  const gj=$('.gj',r);if(gj){const b=$('.land',gj).getBBox();gj.setAttribute('viewBox',`${b.x-6} ${b.y-6} ${b.width+12} ${b.height+12}`);const u=b.width/100,pr=([lo,la])=>[b.x+(lo-68.16)/(74.48-68.16)*b.width,b.y+(24.71-la)/(24.71-20.12)*b.height]
    $('.pins',gj).innerHTML=PARKS.map((p,i)=>{const[x,y]=pr(p.ll),l=p.n==='X1';return`<g class="pin-g" data-i="${i}" transform="translate(${x} ${y}) scale(${u*.85})"><circle r="6" class="ring"/><path d="M-3.4 -3.4L2.4 -.8L-.2 .1L-1.3 3.4Z"/><text x="${l?-4.5:4.5}" y="${l?5:-2.5}" text-anchor="${l?'end':'start'}">${p.n}</text></g>`}).join('')
    const pk=$$('.pk',r),pn=$$('.pin-g',gj),set=i=>pn.forEach((e,j)=>e.classList.toggle('on',i===j));set(0);pk.forEach((e,i)=>{e.onpointerenter=()=>set(i);ScrollTrigger.create({trigger:e,start:'top 60%',end:'bottom 60%',onToggle:s=>s.isActive&&set(i)})})}
  // closing window
  const win=$('.cta-win',r);if(win&&!reduced){const A=[[29.4,29.7],[109.7,65.6],[73.6,78.3],[59,123.7]];ScrollTrigger.create({trigger:'.cta',start:'top 55%',end:'bottom bottom',scrub:true,onUpdate(s){const k=clamp(s.progress/.72),W=win.offsetWidth,H=win.offsetHeight,sc=Math.min(W,H)/150*(1+k**3*22),e=$('.cta-in',r);win.style.clipPath=k>=1?'none':`polygon(${A.map(([x,y])=>`${W/2+(x-62)*sc}px ${H/2+(y-64)*sc}px`)})`;const o=clamp((s.progress-.6)/.2);e.style.opacity=o;e.style.visibility=o>0?'visible':'hidden'}}).update()}
  // gallery
  const gal=$('.gal-t',r);if(gal){$$('.gal-h button',r).forEach(b=>b.onclick=()=>gal.scrollBy({left:+b.dataset.d*innerWidth*.7,behavior:'smooth'}));const z=$('#zoom');$$('button',gal).forEach(b=>b.onclick=()=>{const i=$('img',b);$('img',z).src=i.src;$('img',z).alt=i.alt;z.showModal()});z.onclick=()=>z.close()}
  // enquiry
  const f=$('.con-f',r);if(f){let d;try{d=JSON.parse(sessionStorage.rp||'{}')}catch{d={}};['name','phone','email','msg'].forEach(k=>{if(d[k])f.elements[k].value=d[k]});f.oninput=()=>{try{sessionStorage.rp=JSON.stringify(Object.fromEntries(['name','phone','email','msg'].map(k=>[k,f.elements[k].value])))}catch{}}
    f.onsubmit=e=>{e.preventDefault();const D=new FormData(f),er=$('.err',f);if(!D.get('name').trim()||!/^\S+@\S+\.\S+$/.test(D.get('email'))){er.textContent='Add your name and a valid email so the team can reply.';(D.get('name').trim()?f.elements.email:f.elements.name).focus();return}er.textContent=''
      location.href=`mailto:hello@rocketpower.in?subject=${encodeURIComponent('Project enquiry from '+D.get('name'))}&body=${encodeURIComponent(`Interested in: ${D.getAll('type').join(', ')||'Not sure yet'}\nMonthly bill: ${D.get('bill')||'Not given'}\nPhone: ${D.get('phone')}\nEmail: ${D.get('email')}\n\n${D.get('msg')}`)}`}}
  const day=$('.day',r);if(day)initDay(day)
}

function initDay(sec){
  const cv=$('canvas',sec),art=$$('article',sec),clock=$('.clock',sec),ph=$('.ph',sec),N=DAY.length
  // generation curves over 05:30 to 28:00
  const H0=5.7,H1=28,g=(h,m,s)=>Math.exp(-((h-m)**2)/(2*s*s)),sol=h=>g(h,12.4,2.7)*.95,wnd=h=>.16+.62*g(h,20,2.6)+.2*g(h,29,3),bat=h=>.7*g(h,25.2,2.3)
  const path=(f)=>{let d='M0 90';for(let i=0;i<=100;i++)d+=`L${i*10} ${90-f(H0+(H1-H0)*i/100)*80}`;return d+'L1000 90Z'};[['c-s',sol],['c-w',wnd],['c-b',bat]].forEach(([c,f])=>$('.'+c,sec).setAttribute('d',path(f)))
  let sc,u=0,tu=0,lt=0,vis=false,raf,dead=false
  const fallback=()=>{sec.classList.add('nogl');$('.day-fb',sec).innerHTML=['solar-air','solar-wide','wind-wide','hybrid-wide','bess-sunset'].map((n,i)=>`<img src="${P.im(n)}" alt="" class="${i?'':'on'}">`).join('')}
  const HO=[5.7,12,18.45,19.6,26,28],hr=u=>{const i=Math.min(4,Math.floor(u));return HO[i]+(HO[i+1]-HO[i])*(u-i)}
  const ui=()=>{const h=hr(u),m=h%24;clock.textContent=String(Math.floor(m)).padStart(2,'0')+':'+String(Math.floor(m%1*60)).padStart(2,'0');ph.style.left=(h-H0)/(H1-H0)*100+'%'}
  const loop=t=>{raf=0;if(!vis||dead)return;const k=reduced?1:1-Math.exp(-Math.min(.25,(t-lt)/1000)*7);lt=t;u+=(tu-u)*k;ui();sc?.render(u,t);raf=requestAnimationFrame(loop)}
  const io=new IntersectionObserver(([e])=>{vis=e.isIntersecting;if(vis&&!raf)raf=requestAnimationFrame(loop)});io.observe(sec)
  // dwell on each stop so the copy can be read, then travel
  const ease=p=>{const x=p*N,i=Math.floor(x),f=x-i;return Math.min(5,i+(f<.42?f*.12:.05+(1-.05)*(k=>k*k*(3-2*k))((f-.42)/.58)))}
  steps(sec,[art],p=>Math.min(N-1,Math.floor(p*N+.28)),p=>{tu=ease(p);if(!sc){const i=Math.min(N-1,Math.round(tu));$$('.day-fb img',sec).forEach((e,j)=>e.classList.toggle('on',i===j))}})
  import('./scene.js').then(({createScene})=>{if(dead)return;try{sc=createScene(cv,{mobile:phone()});sc.render(0,0);cv.classList.add('rdy')}catch(e){fallback()}}).catch(fallback)
  window.__day=v=>{tu=u=v;ui();sc?.render(v,performance.now())}
  clean.push(()=>{dead=true;cancelAnimationFrame(raf);io.disconnect();sc?.dispose()})
}

// ---- boot
history.scrollRestoration='manual'
const img=s=>new Promise(r=>{const i=new Image;i.onload=i.onerror=r;i.src=s}),cap=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(r,ms))])
mount();const v=$('.hero-v')
lenis?.stop()
const ready=[document.fonts.load('600 40px "Mona Sans Variable"'),img('./img/hero.jpg'),v?new Promise(r=>{v.readyState>2?r():v.addEventListener('canplay',r,{once:true})}):img(P.im('x1-01')),now==='home'?import('./scene.js'):Promise.resolve(),img(P.im('x1-02')),img(P.im('x2-04'))].map(p=>cap(p,6000))
load(ready).then(async through=>{ScrollTrigger.refresh();setTimeout(hero,reduced?0:1150);await through();lenis?.start();document.documentElement.classList.add('ready')})
