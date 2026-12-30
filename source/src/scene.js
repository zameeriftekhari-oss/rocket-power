// One day at a power park. t runs 05:30 to 28:00; the scroll position drives the clock.
import * as T from 'three'
const lerp=(a,b,k)=>a+(b-a)*k, clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), sm=(a,b,v)=>{const k=clamp((v-a)/(b-a));return k*k*(3-2*k)}
const SKY=[ // hour, zenith, horizon, sun colour, sun power, ambient, fog
 [5.2,'#1b2a52','#e0866a','#ff9a62',.7,.55],[7,'#4d83b8','#f4c79a','#ffcf9a',2.4,1],[12,'#3f83c4','#cfe2ee','#fff6e6',3.6,1.35],[16.5,'#4a83b8','#ecd3ae','#ffe0ae',3,1.15],
 [18.6,'#3a3f7c','#f58a4b','#ff8a3d',2.1,.75],[20,'#141d45','#a5486a','#ff6a4a',.35,.5],[21.8,'#070d22','#1c2c55','#8fa8e8',.5,.42],[28.4,'#060b1e','#182748','#8fa8e8',.5,.42]]
 .map(([h,a,b,c,p,m])=>({h,a:new T.Color(a),b:new T.Color(b),c:new T.Color(c),p,m}))
const CAM=[ // position, target
 [[-104,9,40],[60,9,-6]], [[-18,58,84],[4,0,-4]], [[52,9,46],[-170,40,-34]], [[128,44,112],[-70,14,-26]], [[92,13,78],[128,7,8]], [[70,96,176],[24,0,-14]] ]
const HOURS=[5.7,12,18.45,19.6,26,28]

export function createScene(canvas,{mobile}){
  const r=new T.WebGLRenderer({canvas,antialias:!mobile||devicePixelRatio<2,powerPreference:'high-performance'})
  r.setPixelRatio(Math.min(devicePixelRatio,mobile?1.5:1.75));r.toneMapping=T.ACESFilmicToneMapping
  r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
  const S=new T.Scene();S.fog=new T.Fog('#cfe2ee',120,620)
  const cam=new T.PerspectiveCamera(42,1,.5,1600)
  // sky
  const sky=new T.Mesh(new T.SphereGeometry(900,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color},b:{value:new T.Color},c:{value:new T.Color},sun:{value:new T.Vector3},n:{value:0},g:{value:1}},
   vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 d;uniform vec3 a,b,c,sun;uniform float n,g;float h(vec3 p){return fract(sin(dot(p,vec3(12.98,78.2,37.7)))*43758.5);}
   void main(){vec3 v=normalize(d);float e=max(v.y,0.);vec3 k=mix(b,a,pow(clamp(e*1.9,0.,1.),.55));float s=max(dot(v,normalize(sun)),0.);
   k+=c*(pow(s,900.)*4.+pow(s,60.)*.45+pow(s,6.)*.22)*g;gl_FragColor=vec4(k,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`}))
  S.add(sky)
  const stars=(()=>{const n=900,a=new Float32Array(n*3);for(let i=0;i<n;i++){const y=.05+Math.random()*.9,t=Math.random()*6.283,q=Math.sqrt(1-y*y);a.set([q*Math.cos(t)*850,y*850,q*Math.sin(t)*850],i*3)}const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(a,3));return new T.Points(g,new T.PointsMaterial({color:'#dfe8ff',size:1.7,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false}))})();S.add(stars)
  const sun=new T.DirectionalLight('#fff',3);sun.castShadow=true;const sc=sun.shadow.camera;sc.left=-130;sc.right=190;sc.top=120;sc.bottom=-120;sc.far=700;sun.shadow.mapSize.set(mobile?1024:2048,mobile?1024:2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.4
  const hemi=new T.HemisphereLight('#cfe2ee','#6b5a3c',1);S.add(sun,sun.target,hemi)
  // environment for panel reflections
  {const e=new T.Scene();const m=new T.Mesh(new T.SphereGeometry(50,24,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;void main(){float y=normalize(d).y;gl_FragColor=vec4(y>0.?mix(vec3(.85,.92,1.),vec3(.16,.36,.72),pow(y,.6)):vec3(.16,.13,.09),1.);}'}));e.add(m);const p=new T.PMREMGenerator(r);S.environment=p.fromScene(e,.02).texture;p.dispose()}
  const std=(o)=>new T.MeshStandardMaterial(o)
  const box=(w,h,d,m,x,y,z,g=S)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;g.add(q);return q}
  const tex=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=r.capabilities.getMaxAnisotropy();if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep)}return t}
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647
  // farmland: the patchwork seen in the client's own drone footage
  const land=tex(2048,2048,(c,w)=>{c.fillStyle='#7d8a4d';c.fillRect(0,0,w,w)
    const cols=['#6f8a45','#86974f','#5f7b3d','#a08d5e','#8b7450','#74653f','#9aa35c','#587138'];const split=(x,y,a,b,n)=>{if(n&&Math.max(a,b)>70){const k=.32+rnd()*.36;if(a>b){split(x,y,a*k,b,n-1);split(x+a*k,y,a*(1-k),b,n-1)}else{split(x,y,a,b*k,n-1);split(x,y+b*k,a,b*(1-k),n-1)}return}
      c.fillStyle=cols[rnd()*8|0];c.fillRect(x,y,a,b);c.globalAlpha=.13;c.fillStyle=rnd()>.5?'#2c2a14':'#efe3b0';const v=rnd()>.5,st=3+rnd()*4;for(let i=0;i<(v?a:b);i+=st)v?c.fillRect(x+i,y,1.2,b):c.fillRect(x,y+i,a,1.2);c.globalAlpha=1
      c.strokeStyle='#4c5a2b';c.lineWidth=3;c.strokeRect(x,y,a,b)};split(0,0,w,w,9)
    for(let i=0;i<2600;i++){c.fillStyle=['#39502a','#46602f','#2f4423'][rnd()*3|0];c.beginPath();c.arc(rnd()*w,rnd()*w,1+rnd()*3.4,0,7);c.fill()}})
  const g=new T.Mesh(new T.PlaneGeometry(1500,1500),std({map:land,roughness:1,envMapIntensity:.25}));g.rotation.x=-Math.PI/2;g.receiveShadow=true;S.add(g)
  const pad=(w,d,x,z,col)=>{const q=new T.Mesh(new T.PlaneGeometry(w,d),std({color:col,roughness:1,envMapIntensity:.2}));q.rotation.x=-Math.PI/2;q.position.set(x,.08,z);q.receiveShadow=true;S.add(q)}
  pad(150,104,0,0,'#a48a5f');pad(74,70,122,18,'#b9b3a5')
  // solar tables: seasonal-tilt, two modules in portrait, facing south
  const COL=mobile?9:11,ROW=11,N=COL*ROW
  const cells=tex(768,256,(c,w,h)=>{c.fillStyle='#c4ccd6';c.fillRect(0,0,w,h);const mw=w/12,mh=h/2;for(let i=0;i<12;i++)for(let j=0;j<2;j++){const x=i*mw+2,y=j*mh+2;const q=c.createLinearGradient(x,y,x+mw,y+mh);q.addColorStop(0,'#1a2b5c');q.addColorStop(1,'#101c42');c.fillStyle=q;c.fillRect(x,y,mw-4,mh-4);c.fillStyle='rgba(170,195,235,.28)';for(let k=1;k<6;k++)c.fillRect(x+k*(mw-4)/6,y,.9,mh-4);for(let k=1;k<12;k++)c.fillRect(x,y+k*(mh-4)/12,mw-4,.9)}})
  const face=std({map:cells,metalness:.72,roughness:.2,envMapIntensity:1.1}),edge=std({color:'#8d97a3',metalness:.6,roughness:.5})
  const tg=new T.BoxGeometry(11.4,.16,4.7),tables=new T.InstancedMesh(tg,[edge,edge,face,edge,edge,edge],N);tables.castShadow=tables.receiveShadow=true;tables.frustumCulled=false
  const legs=new T.InstancedMesh(new T.BoxGeometry(.22,1,.22),edge,N*2);legs.castShadow=true;legs.frustumCulled=false;S.add(tables,legs)
  const M=new T.Matrix4,Q=new T.Quaternion,E=new T.Euler,V=new T.Vector3,U=new T.Vector3(1,1,1);let built=-1
  const build=k=>{if(k===built)return;built=k;let i=0;for(let a=0;a<ROW;a++)for(let b=0;b<COL;b++){const x=(b-(COL-1)/2)*(130/COL)+(b>=COL/2?1.5:-1.5),z=(a-(ROW-1)/2)*8.6,dl=((b/COL)*.6+(a/ROW)*.25),q=sm(0,1,(k*1.4-dl)/.5)
      const h=lerp(-3,2.5,q);E.set(lerp(1.5,.36,q),0,0);Q.setFromEuler(E);M.compose(V.set(x,h,z),Q,U);tables.setMatrixAt(i,M)
      Q.identity();for(let s=0;s<2;s++){M.compose(V.set(x+(s?3.8:-3.8),h/2,z),Q,new T.Vector3(1,Math.max(.01,h),1));legs.setMatrixAt(i*2+s,M)}i++}
    tables.instanceMatrix.needsUpdate=legs.instanceMatrix.needsUpdate=true}
  // turbines
  const white=std({color:'#eef1f4',roughness:.45,envMapIntensity:.6}),red=std({color:'#DB1F26',roughness:.5}),rot=[]
  const bladeG=(()=>{const s=new T.Shape();s.moveTo(-.5,0);s.quadraticCurveTo(-1.7,5,-1.1,9);s.lineTo(-.12,33);s.lineTo(.16,33);s.lineTo(.7,6);s.lineTo(.5,0);return new T.ExtrudeGeometry(s,{depth:.35,bevelEnabled:false})})()
  ;[[-128,-58,1],[-172,4,1.1],[-205,-86,1.15],[-150,74,1],[-262,38,1.2],[-300,-60,1.25]].slice(0,mobile?5:6).forEach(([x,z,s],i)=>{const G=new T.Group;G.position.set(x,0,z);G.scale.setScalar(s);const tw=new T.Mesh(new T.CylinderGeometry(1.05,2.1,68,20),white);tw.position.y=34;tw.castShadow=true;G.add(tw);const hd=new T.Group;hd.position.y=69;hd.rotation.y=.95+i*.05;box(3,3,8,white,0,0,-1.5,hd);const hub=new T.Group;hub.position.z=3.2;const c=new T.Mesh(new T.SphereGeometry(1.7,16,12),white);hub.add(c);for(let k=0;k<3;k++){const h=new T.Group;h.rotation.z=k*Math.PI*2/3;const b=new T.Mesh(bladeG,white);b.castShadow=true;b.rotation.y=.12;h.add(b);const tip=box(.62,3,.42,red,-.05,29.5,.18,h);tip.castShadow=false;hub.add(h)}hub.rotation.z=i*1.3;hd.add(hub);G.add(hd);rot.push(hub);S.add(G)})
  // battery containers: the level strip fills by day and drains through the night
  const lvl={value:0},pack=std({color:'#f3f5f7',roughness:.55,envMapIntensity:.6}),dark=std({color:'#2a3346',roughness:.7})
  const strip=new T.ShaderMaterial({uniforms:{l:lvl,n:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float l,n;void main(){float s=step(.12,fract(u.x*14.));float on=step(u.x,l);vec3 c=mix(vec3(.02,.03,.05),mix(vec3(.7,.02,.03),vec3(.95,.05,.05),n),on);gl_FragColor=vec4(c*s+(1.-s)*vec3(.02,.025,.04),1.);\n#include <colorspace_fragment>\n}'})
  const mark=(()=>{const O=[[0,0],[0,172.4],[81.3,151.1],[81.3,129.9],[163.2,172.4],[122,86.4],[143,86.4],[163,0]],A=[[29.4,29.7],[109.7,65.6],[73.6,78.3],[59,123.7]],p=q=>q.map(([x,y])=>new T.Vector2((x-81)/172,(86-y)/172));const s=new T.Shape(p(O));s.holes.push(new T.Path(p(A)));return new T.ShapeGeometry(s)})()
  const redGlow=std({color:'#DB1F26',emissive:'#DB1F26',emissiveIntensity:.1,roughness:.6})
  for(let a=0;a<2;a++)for(let b=0;b<4;b++){const x=101+b*14.5,z=16+a*19;box(12.4,5.6,5,pack,x,3.3,z);box(12.6,.5,5.2,dark,x,.4,z);for(let k=0;k<5;k++)box(1.7,3.6,.12,std({color:'#dfe4e9',roughness:.7}),x-4.6+k*1.95,3.4,z+2.53).castShadow=false;const m=new T.Mesh(mark,redGlow);m.scale.setScalar(2.1);m.position.set(x+5,4.4,z+2.6);S.add(m);const s=new T.Mesh(new T.PlaneGeometry(9.6,.42),strip);s.position.set(x-.8,1.25,z+2.62);S.add(s)}
  // factory
  const win=std({color:'#31405f',emissive:'#ffc47a',emissiveIntensity:0,roughness:.3}),wall=std({color:'#d9dde1',roughness:.8,envMapIntensity:.5}),roof=std({color:'#8c97a5',roughness:.6})
  box(76,15,34,wall,140,7.5,-48);box(76.4,1.6,34.4,red,140,15.4,-48)
  for(let i=0;i<6;i++){const s=new T.Shape();s.moveTo(0,0);s.lineTo(12,0);s.lineTo(0,6);const m=new T.Mesh(new T.ExtrudeGeometry(s,{depth:33,bevelEnabled:false}),roof);m.position.set(103+i*12.4,16,-64.5);m.castShadow=true;S.add(m)}
  for(let i=0;i<9;i++)box(5.4,4.4,.3,win,108+i*8,8,-30.9).castShadow=false
  ;[[172,-62],[163,-62]].forEach(([x,z])=>{const c=new T.Mesh(new T.CylinderGeometry(1.8,2.3,40,18),wall);c.position.set(x,20,z);c.castShadow=true;S.add(c);const b=new T.Mesh(new T.CylinderGeometry(1.95,1.98,3.4,18),red);b.position.set(x,37,z);S.add(b)})
  // transmission line and the energy flowing along it
  const flow={t:{value:0},g:{value:1}},fm=new T.ShaderMaterial({transparent:true,uniforms:{t:flow.t,g:flow.g},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float t,g;void main(){float p=fract(u.x*5.-t);float k=smoothstep(.0,.75,p)*smoothstep(1.,.93,p);gl_FragColor=vec4(mix(vec3(.42,.01,.02),vec3(1.,.09+.12*g,.06+.05*g),k),.4+.6*k);\n#include <colorspace_fragment>\n}'})
  const run=(p,rad=.34)=>S.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q=>new T.Vector3(...q)),false,'catmullrom',.08),160,rad,6),fm))
  run([[-122,.5,-56],[-100,.5,-54],[-72,.5,-54],[40,.5,-54],[84,.5,-50],[88,.5,-14]]);run([[0,.5,54],[60,.5,54],[84,.5,52],[88,.5,10],[88,.5,-14]]);run([[92,.5,46],[92,.5,0],[91,.5,-14]])
  box(9,4,7,dark,88,2,-18);const py=(x,z)=>{const m=std({color:'#78848f',metalness:.6,roughness:.5});[[-1.6,-1.6],[1.6,-1.6],[-1.6,1.6],[1.6,1.6]].forEach(([a,b])=>{const c=box(.3,26,.3,m,x+a*.55,13,z+b*.55);c.rotation.set(-b*.05,0,a*.05)});[25,20.5,16].forEach((y,i)=>box(.3,.3,8+i*1.6,m,x,y,z));for(let y=4;y<24;y+=4)box(2.4-y*.06,.16,2.4-y*.06,m,x,y,z)}
  ;[[88,-28],[60,-78],[10,-120],[-50,-170]].forEach(p=>py(...p))
  const wires=[[[88,-28],[60,-78]],[[60,-78],[10,-120]],[[10,-120],[-50,-170]]];wires.forEach(([a,b])=>[-3.6,3.6].forEach(o=>run([[a[0],24.6,a[1]+o],[(a[0]+b[0])/2,20,(a[1]+b[1])/2+o],[b[0],24.6,b[1]+o]],.13)));run([[88,4,-20],[96,14,-26],[104,12,-31]],.16)
  // trees
  {const n=mobile?90:190,t=new T.InstancedMesh(new T.IcosahedronGeometry(2.6,1),std({color:'#4d6a34',roughness:1,envMapIntensity:.2}),n);t.castShadow=true;let i=0;while(i<n){const x=(rnd()-.5)*520,z=(rnd()-.5)*460;if((x>-90&&x<195&&z>-84&&z<150))continue;const s=.7+rnd()*1.3;M.compose(V.set(x,1.8*s,z),Q.identity(),new T.Vector3(s,s*(.8+rnd()*.5),s));t.setMatrixAt(i++,M)}S.add(t)}
  const lamp=new T.PointLight('#ff6a50',0,70,1.6);lamp.position.set(122,7,42);const lamp2=new T.PointLight('#ffc98a',0,90,1.5);lamp2.position.set(138,12,-20);S.add(lamp,lamp2)

  const pc=new T.CatmullRomCurve3(CAM.map(c=>new T.Vector3(...c[0])),false,'centripetal'),tc=new T.CatmullRomCurve3(CAM.map(c=>new T.Vector3(...c[1])),false,'centripetal')
  const ca=new T.Color,cb=new T.Color,cc=new T.Color,look=new T.Vector3;let W=0,H=0,last=0,spin=0
  const at=(curve,u,o)=>curve.getPoint(clamp(u/(CAM.length-1)),o)
  const hour=u=>{const i=Math.min(HOURS.length-2,Math.floor(u));return lerp(HOURS[i],HOURS[i+1],u-i)}
  function render(u,ms){ // u: 0..5, one unit per stop
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w)return;if(w!==W||h!==H){W=w;H=h;r.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?62:42;w<h?cam.setViewOffset(w,h,0,-h*.09,w,h):cam.setViewOffset(w,h,-w*.13,0,w,h);cam.updateProjectionMatrix()}
    const dt=Math.min(.05,(ms-last)/1000);last=ms;const t=hour(u)
    let i=0;while(i<SKY.length-2&&t>SKY[i+1].h)i++;const A=SKY[i],B=SKY[i+1],k=clamp((t-A.h)/(B.h-A.h))
    ca.copy(A.a).lerp(B.a,k);cb.copy(A.b).lerp(B.b,k);cc.copy(A.c).lerp(B.c,k);const night=sm(19.4,21.5,t)
    // sun rises in the east (+x), crosses the south (+z), sets behind the turbines
    const day=(t-6)/13,ang=day*Math.PI,sx=Math.cos(ang),sy=Math.sin(ang)*.95+.035;const vis=1-sm(18.9,19.6,t)
    sky.material.uniforms.sun.value.set(sx,Math.max(sy,-.2),.12+Math.max(0,sy)*.5);if(sx<0&&t>16)sky.material.uniforms.sun.value.z=lerp(.5,-.16,sm(16,18.4,t))
    sky.material.uniforms.a.value.copy(ca);sky.material.uniforms.b.value.copy(cb);sky.material.uniforms.c.value.copy(cc);sky.material.uniforms.n.value=night;sky.material.uniforms.g.value=vis
    if(night<.5)sun.position.copy(sky.material.uniforms.sun.value).setY(Math.max(.09,sky.material.uniforms.sun.value.y)).normalize().multiplyScalar(300);else sun.position.set(-90,200,150)
    sun.color.copy(cc);sun.intensity=lerp(A.p,B.p,k);hemi.intensity=lerp(A.m,B.m,k)*1.25;hemi.color.copy(cb).lerp(ca,.4);S.fog.color.copy(cb);S.fog.near=lerp(150,90,night);S.fog.far=lerp(700,520,night)
    S.environmentIntensity=lerp(A.m,B.m,k)*.7;r.toneMappingExposure=lerp(.95,1.25,night)
    build(clamp(.46+u*.9));spin+=dt*lerp(.45,1.5,sm(14,18.5,t));rot.forEach((o,j)=>o.rotation.z=-spin*(1-j*.05)-j*1.3)
    lvl.value=t<17.5?lerp(.12,1,sm(8,16.5,t)):lerp(1,.38,sm(20,28,t));strip.uniforms.n.value=night;win.emissiveIntensity=night*1.7;redGlow.emissiveIntensity=.1+night*.7;lamp.intensity=night*70;lamp2.intensity=night*85;stars.material.opacity=night*.9
    flow.t.value+=dt*.55;flow.g.value=.2+night*.9
    at(pc,u,cam.position);at(tc,u,look);cam.position.y+=Math.sin(ms*.0004)*.5;if(W<H){cam.position.multiplyScalar(1.06)}cam.lookAt(look)
    r.render(S,cam)}
  return{render,hour,dispose(){r.dispose();S.traverse(o=>{o.geometry?.dispose();[].concat(o.material||[]).forEach(m=>{m.map?.dispose();m.dispose()})})}}
}
