// Justin's story in one dark space: thirteen chapters, 30 units apart along -z. At each one, screens stand in a row; the front one can be played.
let started=false;
const go=()=>{if(started||root.classList.contains('flat'))return;started=true;start().catch(e=>{console.error(e);dispatchEvent(new Event('walk-failed'))})};
$('mode').addEventListener('click',go);
go();

async function start(){
const T=await import('./three.module.min.js').catch(()=>import('./three.module.min.js?again'));
const canvas=$('gl'),phone=innerWidth<700;
const R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio,phone?1.5:1.75));
R.outputColorSpace=T.LinearSRGBColorSpace; // textures pass through untouched, so footage keeps its own colours
const BG=new T.Color(8/255,9/255,10/255);R.setClearColor(BG);
const S=new T.Scene(),mirror=new T.Group(),cam=new T.PerspectiveCamera(45,1,.1,120);mirror.scale.y=-1;S.add(mirror);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=(x,a,b)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;

/* ---------- media ---------- */
const blank=new T.DataTexture(new Uint8Array([24,25,27,255]),1,1);blank.needsUpdate=true;
const plain=t=>{t.colorSpace=T.NoColorSpace;t.generateMipmaps=false;t.minFilter=t.magFilter=T.LinearFilter;return t};
const loader=new T.TextureLoader();
const image=(src,mip)=>{const m={tex:blank,ready:0,col:[.25,.25,.25]};loader.load(src,t=>{plain(t);if(mip){t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4}m.tex=t;m.ready=1;tint(m,t.image)});return m};
const small=document.createElement('canvas');small.width=small.height=6;const sx=small.getContext('2d',{willReadFrequently:true});
// each screen lights the space around it with the average colour of its own footage
function tint(m,el){try{sx.drawImage(el,0,0,6,6);const d=sx.getImageData(0,0,6,6).data;let r=0,g=0,b=0;for(let i=0;i<144;i+=4){r+=d[i];g+=d[i+1];b+=d[i+2]}m.want=[r/9180,g/9180,b/9180];if(!m.lit){m.lit=1;m.col=[...m.want]}}catch{}}
const videos=[];
const video=(src,room)=>{const el=document.createElement('video');el.muted=el.loop=el.playsInline=true;el.preload='auto';const m={el,src,room,tex:blank,ready:0,col:[.25,.25,.25]};videos.push(m);return m};
async function load(m){if(m.asked)return;m.asked=1;
 try{const r=await fetch(m.src);if(!r.ok)throw r.status;m.el.src=URL.createObjectURL(await r.blob())}catch(e){console.warn('Video not loaded',m.src,e);return}
 m.el.addEventListener('loadeddata',()=>{m.tex=plain(new T.VideoTexture(m.el));m.tex.needsUpdate=true;m.ready=1;tint(m,m.el)},{once:true});m.el.load()}

/* ---------- screens ---------- */
const VS=`varying vec2 vUv;varying float vD;varying float vY;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vY=w.y;vec4 v=viewMatrix*w;vD=length(v.xyz);gl_Position=projectionMatrix*v;}`;
const FS=`uniform sampler2D map;uniform vec4 ra,rb;uniform vec2 size;uniform float back,wipe,bright,alpha,rad,refl,useA,near,show,seen,pickOn;uniform vec4 pick;varying vec2 vUv;varying float vD;varying float vY;
vec4 look(vec2 u){vec4 r=u.x<wipe?rb:ra;return texture2D(map,r.xy+clamp(u,.002,.998)*r.zw);}
void main(){vec2 q=abs((vUv-.5)*size)-size*.5+rad;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-rad;float e=fwidth(d);float a=alpha*(1.-smoothstep(-e,e,d));
vec4 c;if(refl>.5){float s=.004+.012*max(0.,-vY);c=(look(vUv+vec2(0.,s))+look(vUv-vec2(0.,s))+look(vUv+vec2(s*1.6,0.))+look(vUv-vec2(s*1.6,0.))+look(vUv))/5.;a*=exp(vY*.42);}else c=look(vUv);
if(useA>.5)a*=c.a;else{c.rgb=mix(vec3(.075,.078,.085),c.rgb,show);if(wipe>0.&&wipe<1.&&refl<.5&&abs(vUv.x-wipe)*size.x<.022)c.rgb=vec3(1.,.23,.12);}
if(pick.z>0.){vec2 k=(abs(vUv-pick.xy)-pick.zw*.5)*size;float m=max(k.x,k.y);c.rgb*=mix(1.,.5,step(0.,m)*pickOn);if(refl<.5)c.rgb=mix(c.rgb,vec3(1.,.23,.12),(1.-step(.045,abs(m)))*pickOn);}
if(!gl_FrontFacing)c.rgb*=back;
c.rgb*=bright*exp(-max(0.,vD-16.)*.045);a*=smoothstep(near*.35,near,vD)*seen;if(a<.01)discard;gl_FragColor=vec4(c.rgb,a);}`;
const plane=new T.PlaneGeometry(1,1),screens=[];
const GF=`uniform vec3 col;uniform float power;varying vec2 vUv;varying float vD;varying float vY;void main(){float r=length(vUv-.5)*2.;float g=pow(max(0.,1.-r),2.2);gl_FragColor=vec4(col*g*power*exp(-max(0.,vD-20.)*.05)*smoothstep(1.,5.,vD),1.);}`;
const glowMat=u=>new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:GF,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
function screen(o){ // o: m media, w,h, x,y,z, ry, ra/rb uv windows, play, room
 const u={map:{value:blank},ra:{value:new T.Vector4(...(o.ra||[0,0,1,1]))},rb:{value:new T.Vector4(...(o.rb||o.ra||[0,0,1,1]))},size:{value:new T.Vector2(o.w,o.h)},back:{value:.16},wipe:{value:0},bright:{value:1},alpha:{value:1},rad:{value:o.rad??.1},useA:{value:o.cut?1:0},near:{value:o.near??2.6},show:{value:0},seen:{value:1},pick:{value:new T.Vector4(0,0,0,0)},pickOn:{value:1}};
 const mk=refl=>{const x=new T.Mesh(plane,new T.ShaderMaterial({uniforms:{...u,refl:{value:refl}},vertexShader:VS,fragmentShader:FS,transparent:true,side:T.DoubleSide,depthWrite:!o.cut&&!refl}));x.scale.set(o.w,o.h,1);x.renderOrder=refl?-5:3;return x};
 const g=new T.Group();g.position.set(o.x||0,o.y,o.z);g.rotation.y=o.ry||0;const face=mk(0);g.add(face);S.add(g);
 const r=new T.Group();r.add(mk(1));mirror.add(r);
 const s={...o,g,r,u,face,power:o.power??.5,glow:{col:{value:new T.Color()},power:{value:0}}};
 if(!o.cut){const halo=new T.Mesh(plane,glowMat(s.glow));halo.scale.set(o.w*3.2,o.h*2.1,1);halo.position.z=-.25;halo.renderOrder=2;g.add(halo);
  s.pool=new T.Mesh(plane,glowMat(s.glow));s.pool.rotation.x=-Math.PI/2;s.pool.scale.set(o.w*3.4,o.w*3.4+3,1);s.pool.renderOrder=1;S.add(s.pool)}
 face.userData.s=s;screens.push(s);return s}
/* ---------- the screens of each chapter ---------- */
const Z=i=>-30*i,tallView=innerWidth/innerHeight<.9,LAST=chapters.length-1;let D=9.2,tallPx=300;
const size=k=>{const r=ar(k);if(tallView){const h=Math.min(5.5,(r>1.2?7.4:4.7)/r);return[h*r,h]}const h=Math.min(5.5,(isPic(k)&&!isPage(k)?6.2:7.1)/r);return[h*r,h]};

/* ---------- the last chapter: a ring of curved screens, dragged and tilted by hand ---------- */
const RH=3,RY=3.15,GAP=.3,RKS=chapters[LAST][3],RW=RKS.map(k=>ar(k)*RH),RR=RW.reduce((a,w)=>a+w+GAP,0)/Math.PI/2,RZ=Z(LAST)-2;
const RVS=`uniform vec2 size;uniform float R,bend;varying vec2 vUv;varying float vD;varying float vY;void main(){vUv=uv;float k=max(bend,.001)/R,s=position.x*size.x;vec4 w=modelMatrix*vec4(sin(s*k)/k,position.y*size.y,(cos(s*k)-1.)/k+R,1.);vY=w.y;vec4 v=viewMatrix*w;vD=length(v.xyz);gl_Position=projectionMatrix*v;}`;
const strip=new T.PlaneGeometry(1,1,32,1),wrap=a=>a-Math.round(a/Math.PI/2)*Math.PI*2;
const ring={spin:0,to:0,rate:6,vel:0,tilt:.1,tiltTo:.1,drag:null,d:RR+9,cy:300,px:100,glow:{col:{value:new T.Color(.3,.3,.3)},power:{value:0}}};
function ringRow(){let run=0;return RKS.map((k,n)=>{const w=RW[n],th=(run+w/2)/RR;run+=w+GAP;
 const u={map:{value:blank},ra:{value:new T.Vector4(0,0,1,1)},rb:{value:new T.Vector4(0,0,1,1)},size:{value:new T.Vector2(w,RH)},R:{value:RR},bend:{value:1},back:{value:.8},wipe:{value:0},bright:{value:1},alpha:{value:1},rad:{value:.07},useA:{value:0},near:{value:1.5},show:{value:0},seen:{value:0},pick:{value:new T.Vector4(0,0,0,0)},pickOn:{value:0}};
 const mk=refl=>{const m=new T.Mesh(strip,new T.ShaderMaterial({uniforms:{...u,refl:{value:refl}},vertexShader:RVS,fragmentShader:FS,transparent:true,side:T.DoubleSide,depthWrite:!refl}));m.position.set(0,RY,RZ);m.frustumCulled=false;m.visible=false;(refl?mirror:S).add(m);return m};
 const still=image(`m/${k}.jpg`,1);return{key:k,w,h:RH,th,u,face:mk(0),refl:mk(1),g:new T.Object3D(),still,clip:isPic(k)&&!isPage(k)?null:video(`m/${k}-loop.mp4`,LAST),m:still}})}
{const m=ring.pool=new T.Mesh(plane,glowMat(ring.glow));m.rotation.x=-Math.PI/2;m.scale.set(RR*4,RR*4,1);m.position.set(0,.015,RZ);m.renderOrder=1;S.add(m)}
const rows=chapters.map(([,,,ks],room)=>room===LAST?ringRow():ks.map(k=>{const[w,h]=size(k),still=image(`m/${k}.jpg`,1),clip=isPic(k)&&!isPage(k)?null:video(`m/${k}-loop.mp4`,room);
 const s=screen({m:still,w,h,x:0,y:3.15,z:Z(room),room,power:.4});s.still=still;s.clip=clip;s.key=k;s.hit=1;return s}));
const sel=chapters.map(()=>0),pose=rows.map(r=>r.map((_,i)=>i)),half=rows.map(r=>r[0].w/2),tallest=rows.map(r=>Math.max(...r.map(s=>s.h)));
// auto slide: 2 s on a picture, 4 s on a video or a shop page. slip is how far a drag has pulled the row, in screens
const show={idle:0,since:9,auto:false,hover:false,slip:0,at:0,scrub:false},stay=k=>isPic(k)&&!isPage(k)?2:4,round=(p,L)=>p-Math.round(p/L)*L;

/* the opening frame: one shot from the Lewis trailer, pulled apart into its layers */
const peel=['wall.jpg','notes.webp','subject.webp','title.webp','caption.webp'].map((f,i)=>{const s=screen({m:image('m/hero_'+f+'?v=2612290045',1),w:rows[0][0].w,h:rows[0][0].h,x:0,y:3.15,z:Z(0),room:0,cut:i?1:0,power:.4});s.hit=1;return s});

/* ---------- walls made of each reel's real soundtrack ---------- */
const waves=await fetch('m/waves.json?v=2612290045').then(r=>r.json()).catch(()=>({}));
const LK=['sparkle-who','spencer-snapchat','beneple-simco','shazzy-dubai','shazzy-luxury','maji-hyrox'],LC=[[.95,.93,.9],[1,.55,.35],[.95,.76,.25],[.25,.72,.86],[.95,.93,.9],[.95,.76,.25],[1,.36,.22],[.13,.84,.65],[.4,.58,1],[.93,.25,.6],[1,.36,.22]];
const lanes=chapters.map(([n],i)=>[n==='Sound design'?'herbal-sound':LK[i%6],i?14-30*i:14,-16-30*i,[9.6,11,10,10.6,9.8,9.2,10.4,9.6,10.4,9.8,9.4][i<LAST?i%10:10],n==='Sound design'?[1,.42,.62]:LC[i%11]]);
const bars=[];for(const[k,a,b,x,c]of lanes){const w=waves[k]||[],n=Math.floor((a-b)/.34);for(let i=0;i<n;i++)for(const sd of[-1,1]){const v=w[Math.floor((sd<0?i/n:1-i/n)*w.length)]||.2;bars.push([sd*x,a-i*.34,.12+v*v*2.6,c])}}
const bg=new T.BoxGeometry(.13,1,.13),bm=new T.ShaderMaterial({uniforms:{head:{value:0},eye:{value:0}},vertexShader:`attribute vec3 tone;uniform float head;varying vec3 vC;varying float vD;void main(){vec4 w=instanceMatrix*vec4(position,1.);float on=smoothstep(head-.1,head+.1,w.z);float hot=exp(-abs(w.z-head)*.9);w.y*=1.+hot*.35;vC=mix(vec3(.12,.122,.13),tone*.62,on)+hot*vec3(.75,.16,.08);vec4 v=viewMatrix*w;vD=length(v.xyz);gl_Position=projectionMatrix*v;}`,fragmentShader:`varying vec3 vC;varying float vD;void main(){float f=exp(-max(0.,vD-9.)*.06);gl_FragColor=vec4(mix(vec3(.031,.035,.039),vC,f),1.);}`});
const wall=new T.InstancedMesh(bg,bm,bars.length),mt=new T.Matrix4(),tone=new Float32Array(bars.length*3);
bars.forEach(([x,z,h,c],i)=>{mt.makeScale(1,h*2,1).setPosition(x,0,z);wall.setMatrixAt(i,mt);tone.set(c,i*3)}); // twice as tall, half under the floor: that half is the reflection
bg.setAttribute('tone',new T.InstancedBufferAttribute(tone,3));wall.frustumCulled=false;S.add(wall);

/* ---------- floor, playhead, dust ---------- */
const floor=new T.Mesh(new T.PlaneGeometry(90,500),new T.ShaderMaterial({transparent:true,uniforms:{head:{value:0}},vertexShader:`varying vec3 w;varying float vD;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;vec4 v=viewMatrix*p;vD=length(v.xyz);gl_Position=projectionMatrix*v;}`,
 fragmentShader:`varying vec3 w;varying float vD;uniform float head;float ln(float x,float t){float f=abs(fract(x)-.5);float e=fwidth(x);return 1.-smoothstep(t,t+e*1.5,.5-f);}
 void main(){float fog=exp(-max(0.,vD-5.)*.07);float ax=abs(w.x);float five=ln(w.z/5.,.004),one=ln(w.z,.012);float tick=max(five*step(ax,1.5),one*step(1.2,ax)*step(ax,1.5));float on=smoothstep(head-.05,head+.05,w.z);
 vec3 c=vec3(.031,.035,.039)+tick*fog*mix(vec3(.3),vec3(1.,.3,.18),on)*.8;float line=1.-smoothstep(.012,.012+fwidth(w.x)*1.5,ax);c+=line*on*fog*vec3(1.,.23,.12);
 float graze=1.-abs(normalize(cameraPosition-w).y);float a=mix(.93,.64,pow(graze,3.));gl_FragColor=vec4(c,max(a,max(tick,line*on)*fog));}`}));
floor.rotation.x=-Math.PI/2;floor.position.set(0,0,-190);floor.renderOrder=0;S.add(floor);
const red=new T.MeshBasicMaterial({color:new T.Color(1,.23,.12)}),head=new T.Group(),bar=(w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),red);head.add(m);return m},hx=bar(1,.03,.03),hl=bar(.045,1,.045),hr=bar(.045,1,.045);hx.position.y=.02;S.add(head);
const N=phone?260:620,dp=new Float32Array(N*3);for(let i=0;i<N;i++){dp[i*3]=(Math.random()-.5)*22;dp[i*3+1]=Math.random()*9;dp[i*3+2]=16-Math.random()*400}
const dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dp,3));
const dust=new T.Points(dg,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},px:{value:R.getPixelRatio()}},vertexShader:`uniform float t,px;varying float a;void main(){vec3 p=position;p.y+=sin(t*.2+p.x*3.)*.3;p.x+=sin(t*.13+p.z)*.3;vec4 v=modelViewMatrix*vec4(p,1.);float d=-v.z;a=smoothstep(.6,3.,d)*exp(-d*.11);gl_PointSize=px*max(1.2,20./d);gl_Position=projectionMatrix*v;}`,fragmentShader:`varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.95,.88)*a*smoothstep(.5,0.,r)*.6,1.);}`}));dust.renderOrder=5;dust.frustumCulled=false;S.add(dust);
/* ---------- where we are ---------- */
const stops=[...document.querySelectorAll('.stop')],nav=$('bar'),dlg=$('dlg');
nav.innerHTML=chapters.map(([n])=>`<button aria-label="${n}">${n}</button>`).join('')+'<i></i>';
const tabs=[...nav.querySelectorAll('button')],pin=nav.querySelector('i');
let pull=null,W=1,H=1,now=0,g=0,trip=null,busy=0,zoom=0;
const measure=()=>{W=innerWidth;H=innerHeight;R.setSize(W,H,false);cam.aspect=W/H;cam.fov=45;if(tallView){tallPx=Math.max(170,Math.min(H*.364,H-425));D=5.5*H/tallPx/.828}cam.updateProjectionMatrix();
 const c=stops[LAST].querySelector('.cap'),low=new DOMMatrix(getComputedStyle(c).transform).f,a=c.querySelector('p').getBoundingClientRect().bottom-low,b=c.querySelector('.what').getBoundingClientRect().top-low,room=Math.max(120,b-a); // the ring fills the space its own text leaves free
 ring.cy=(a+b)/2-8;ring.line=b-(tallView?7:14);ring.room=room-(tallView?28:50);ring.px=Math.min(room*(tallView?.66:.8)/RH,W*(tallView?.3:.082));ring.d=RR+H/ring.px/.8284};
addEventListener('resize',measure);$('mode').addEventListener('click',()=>requestAnimationFrame(measure));measure();

function label(i,auto){const e=stops[i],k=chapters[i][3][sel[i]],[c,t,s,x]=info(k),w=e.querySelector('.what');if(w){w.setAttribute('aria-live',auto?'off':'polite');w.children[0].textContent=t;w.children[1].textContent=s?`${c}, ${mmss(s)}`:c;w.children[2].textContent=x;w.children[2].hidden=!x}
 const b=e.querySelector('.go span');if(b&&i===LAST){b.textContent=isPage(k)?'Open':isPic(k)?'View':'Play';b.previousElementSibling.style.display=isPic(k)?'none':''}const n=e.querySelector('.n');if(n)n.textContent=`${sel[i]+1} of ${rows[i].length}`}
function choose(i,n,auto){const L=rows[i].length;sel[i]=(n%L+L)%L;label(i,auto);show.idle=0;show.since=0;show.auto=!!auto;if(i===LAST){ring.vel=0;ring.rate=root.classList.contains('watching')?9:auto?2.6:5;ring.to=ring.spin-wrap(rows[i][sel[i]].th+ring.spin)}}
rows.forEach((_,i)=>label(i));measure();document.fonts?.ready.then(measure);
function travel(i){if(i===now&&!trip||i<0||i>LAST)return;const from=g,hop=Math.abs(i-from)>1.05;now=i;show.idle=0;show.hover=false;show.slip=0;show.at=sel[i];pull=null;stops.forEach(s=>s.classList.remove('on'));busy=performance.now()+900;
 if(i===LAST){choose(i,sel[i]);ring.spin=ring.to-3.6;ring.rate=1.25;ring.tilt=.42;ring.tiltTo=.1} // it arrives turning
 tabs.forEach((e,q)=>{q===i?e.setAttribute('aria-current','true'):e.removeAttribute('aria-current');e.classList.toggle('full',q<i)});
 if(hop){$('cut').classList.add('on');trip={a:from,b:from,t:0,d:.24,then(){g=i-.32*Math.sign(i-from);$('cut').classList.remove('on');trip={a:g,b:i,t:0,d:1.1,then:land}}}}
 else trip={a:from,b:i,t:0,d:2.1,then:land}}
function land(){stops.forEach((s,q)=>s.classList.toggle('on',q===now));stops[now].querySelector('h1,h2').focus({preventScroll:true})}
tabs.forEach((b,i)=>b.onclick=()=>travel(i));tabs[0].setAttribute('aria-current','true');
stops.forEach((s,i)=>{s.querySelector('.next')?.addEventListener('click',()=>travel(i+1));s.querySelector('.go')?.addEventListener('click',watch);s.querySelector('.prev')?.addEventListener('click',()=>choose(i,sel[i]-1));s.querySelector('.fwd')?.addEventListener('click',()=>choose(i,sel[i]+1))});
$('home').addEventListener('click',()=>travel(0));
function watch(){if(trip||dlg.open)return;const ks=chapters[now][3],k=ks[sel[now]];if(isPage(k)){const c=rows[now][sel[now]].clip;if(c?.ready)c.el.currentTime=0}if(!isPic(k)||isPage(k)||now===LAST)play(k,ks,true);if(now===LAST)choose(now,sel[now])}
addEventListener('pick',e=>choose(now,chapters[now][3].indexOf(e.detail)));

// wheel and up/down move through the story, left/right through the row
const held=()=>!root.classList.contains('lock')||dlg.open||trip;
addEventListener('wheel',e=>{if(!held()&&now===LAST&&(e.deltaY>0||Math.abs(e.deltaX)>Math.abs(e.deltaY))){ring.to=null;ring.vel=clamp(ring.vel-(e.deltaX||e.deltaY)*.006,-5,5);return}if(held()||Math.abs(e.deltaY)<12||performance.now()<busy)return;busy=performance.now()+1000;travel(now+Math.sign(e.deltaY))},{passive:true});
addEventListener('keydown',e=>{if(held()||e.target.closest?.('input'))return;const k=e.key;if(k==='ArrowRight')choose(now,sel[now]+1);else if(k==='ArrowLeft')choose(now,sel[now]-1);else if(k==='ArrowDown'||k==='PageDown')travel(now+1);else if(k==='ArrowUp'||k==='PageUp')travel(now-1)});
const mouse={x:0,y:0,sx:0,sy:0},ray=new T.Raycaster(),p2=new T.Vector2();
const hit=e=>{p2.set(e.clientX/W*2-1,1-e.clientY/H*2);ray.setFromCamera(p2,cam);return ray.intersectObjects(screens.filter(s=>s.hit&&s.g.visible&&s.room===now).map(s=>s.face))[0]?.object.userData.s};
// the ring: a drag turns it with the hand, up and down tilts it, letting go keeps the speed
const ringHit=e=>{p2.set(e.clientX/W*2-1,1-e.clientY/H*2);ray.setFromCamera(p2,cam);const o=ray.ray.origin,d=ray.ray.direction,z=o.z-RZ,a=d.x*d.x+d.z*d.z,b=o.x*d.x+z*d.z,q=b*b-a*(o.x*o.x+z*z-RR*RR);if(q<0)return-1;
 for(const t of[(-b-Math.sqrt(q))/a,(-b+Math.sqrt(q))/a]){if(t<0||Math.abs(o.y+t*d.y-RY)>RH/2)continue;const th=Math.atan2(o.x+t*d.x,z+t*d.z),n=rows[LAST].findIndex(s=>Math.abs(wrap(s.th+ring.spin-th))<s.w/2/RR);if(n>=0)return n}return-1};
const letGo=e=>{const q=ring.drag;if(!q)return;ring.drag=null;canvas.classList.remove('held');if(q.far<8&&e.type==='pointerup'){ring.vel=0;const n=ringHit(e);if(n>=0){choose(LAST,n);watch()}}else ring.vel=performance.now()-q.t>90?0:clamp(q.v,-7,7)};
canvas.addEventListener('pointercancel',e=>{letGo(e);if(pull){pull=null;show.slip=0;show.idle=0;canvas.classList.remove('held')}});
canvas.addEventListener('pointerdown',e=>{if(now===LAST){if(held()||ring.drag)return;ring.drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),v:0,far:0};ring.to=null;ring.vel=0;canvas.setPointerCapture(e.pointerId);canvas.classList.add('held');return}
 if(held()||pull)return;pull={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now(),v:0,axis:0};canvas.setPointerCapture(e.pointerId)});
// a row: the front screen stays under the finger; a flick carries on, then it settles on the nearest one
const tug=e=>{const q=pull;if(e.pointerId!==q.id)return;const X=e.clientX-q.x0,Y=e.clientY-q.y0;if(!q.axis&&Math.hypot(X,Y)>8){q.axis=Math.abs(X)>Math.abs(Y)&&now?1:2;if(q.axis===1){canvas.classList.add('held');q.x=e.clientX}}
 if(q.axis!==1)return;const L=rows[now].length,t=performance.now(),d=(e.clientX-q.x)/((half[now]*1.8+.45)*H/.8284/D);q.v=mix(q.v,d/Math.max(.008,(t-q.t)/1000),.4);q.x=e.clientX;q.t=t;
 if(L===1){show.slip=clamp(show.slip+d*.3,-.2,.2);return}show.slip+=d;while(Math.abs(show.slip)>.5){const s=Math.sign(show.slip);show.slip-=s;sel[now]=((sel[now]-s)%L+L)%L;label(now)}};
canvas.addEventListener('pointermove',e=>{const q=ring.drag;if(q){if(e.pointerId!==q.id)return;const x=e.clientX-q.x,y=e.clientY-q.y,t=performance.now(),a=x/ring.px/RR;q.far+=Math.hypot(x,y);ring.spin+=a;ring.tiltTo=clamp(ring.tiltTo+y*.004,-.1,.66);q.v=mix(q.v,a/Math.max(.008,(t-q.t)/1000),.4);q.x=e.clientX;q.y=e.clientY;q.t=t;return}if(pull)tug(e);if(e.pointerType!=='mouse')return;mouse.x=e.clientX/W-.5;mouse.y=e.clientY/H-.5;const on=!trip&&(now===LAST?ringHit(e)>=0:!!hit(e));show.hover=on;canvas.style.cursor=on&&!now?'pointer':''});
canvas.addEventListener('pointerleave',()=>show.hover=false);
canvas.addEventListener('pointerup',e=>{if(ring.drag)return letGo(e);const q=pull;if(!q||e.pointerId!==q.id)return;pull=null;canvas.classList.remove('held');if(held()){show.slip=0;return}
 if(q.axis===1){const v=performance.now()-q.t>90?0:q.v,go=rows[now].length>1?clamp(Math.round(show.slip+v*.2),-3,3):0;show.slip=0;choose(now,sel[now]-go);return}
 if(q.axis===2){const dy=e.clientY-q.y0;if(Math.abs(dy)>40)travel(now-Math.sign(dy));return}
 const s=hit(e);if(!s)return;const n=rows[now].indexOf(s);if(n>=0&&n!==sel[now])choose(now,n);else if(isPic(chapters[now][3][sel[now]])&&!isPage(chapters[now][3][sel[now]]))choose(now,sel[now]+1);else watch()});

// the bar can be tapped or dragged too
const pos=$('pos'),piece=pos.querySelector('b'),seek=e=>{const r=pos.getBoundingClientRect(),L=rows[now].length,x=clamp((e.clientX-r.left)/r.width)*L;show.at=clamp(x-.5,0,L-1);const n=Math.min(L-1,Math.floor(x));if(n!==sel[now])choose(now,n);show.idle=0};
pos.addEventListener('pointerdown',e=>{if(held())return;show.scrub=true;pos.setPointerCapture(e.pointerId);seek(e)});pos.addEventListener('pointermove',e=>{if(show.scrub)seek(e)});
for(const t of['pointerup','pointercancel'])pos.addEventListener(t,()=>show.scrub=false);
const still=matchMedia('(prefers-reduced-motion:reduce)');
function slides(dt){const L=rows[now].length,ready=now>0&&L>1&&!trip&&root.classList.contains('lock');show.since+=dt;
 if(ready&&!still.matches&&!dlg.open&&zoom<.01&&!pull&&!ring.drag&&!show.scrub&&!show.hover&&!(now===LAST&&ring.to===null)&&!document.querySelector('.cap :focus-visible:not(h1,h2),#pos:focus-visible')){show.idle+=dt;if(show.idle>=stay(chapters[now][3][sel[now]]))choose(now,sel[now]+1,true)}
 pos.classList.toggle('show',ready);if(!ready)return;
 if(!show.scrub)show.at+=(sel[now]-show.slip-show.at)*(1-Math.exp(-dt*(pull?30:pace())));
 piece.style.width=100/L+'%';piece.style.transform=`translateX(${clamp(show.at,0,L-1)*100}%)`;pos.setAttribute('aria-valuemax',L);pos.setAttribute('aria-valuenow',sel[now]+1);
 let x=W/2,y=ring.line;if(now!==LAST){const v=new T.Vector3(0,3.15-tallest[now]/2,Z(now)).project(cam);x=(v.x+1)/2*W;y=(1-v.y)/2*H+(H<760?13:22)}pos.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`}
const pace=()=>show.auto?5.2*Math.min(1,show.since/.5):7; // an automatic slide starts gently

/* ---------- every frame ---------- */
let last=0,tick=0,shown=false;const born=performance.now();let openAt=0;
function frame(ms){
 requestAnimationFrame(frame);
 const dt=Math.min(.05,(ms-last)/1000||.016);last=ms;
 nav.style.opacity=scrollY>H*.2?0:'';nav.style.pointerEvents=scrollY>H*.2?'none':'';
 if(root.classList.contains('flat')||document.hidden||scrollY>H*.96){for(const v of videos)if(!v.el.paused)v.el.pause();return}
 if(trip){const p=trip;p.t+=dt/p.d;const x=clamp(p.t);g=mix(p.a,p.b,x*x*x*(x*(x*6-15)+10));if(p.t>=1){trip=null;p.then()}}
 draw(ms/1000,dt)}
function spinRing(dt,z,on){
 const row=rows[LAST],seen=1-ease(LAST-g,.72,1),vis=seen>.01,here=now===LAST;ring.pool.visible=vis;
 if(!ring.drag){if(ring.to!==null)ring.spin+=(ring.to-ring.spin)*(1-Math.exp(-dt*ring.rate));else{ring.spin+=ring.vel*dt;ring.vel*=Math.exp(-dt*1.7)}}
 if(ring.to===null&&here){let best=0,m=9;row.forEach((s,n)=>{const a=Math.abs(wrap(s.th+ring.spin))-s.w/2/RR;if(a<m){m=a;best=n}});
  if(!ring.drag&&Math.abs(ring.vel)<.3)choose(LAST,best);else if(best!==sel[LAST]){sel[LAST]=best;label(LAST)}}
 row.forEach((s,n)=>{const v=s.clip,front=n===sel[LAST],a=s.th+ring.spin,c=Math.cos(a);s.g.position.set(Math.sin(a)*RR,RY,RZ+c*RR);s.g.rotation.y=a;s.face.visible=s.refl.visible=vis;
  if(v){const run=here&&vis&&c>(phone?.55:-.35)&&!(on&&zoom>.98);if(run)load(v);if(v.ready){if(run&&v.el.paused)v.el.play().catch(()=>{});else if(!run&&!v.el.paused)v.el.pause();if(run&&front&&tick%9===0)tint(v,v.el);if(!s.moving&&v.el.currentTime>.05)s.moving=1}s.m=s.moving?v:s.still}
  if(!vis)return;s.face.rotation.y=s.refl.rotation.y=a;s.face.renderOrder=3+c*.5;s.refl.renderOrder=-5+c*.5; // far side first
  s.u.map.value=s.m.tex;s.u.show.value+=((s.m.ready?1:0)-s.u.show.value)*.12;s.u.seen.value=seen;s.u.bend.value=front?1-z:1;s.u.bright.value=mix(front?1:mix(.75,.88,(c+1)/2),front?1:.12,z)});
 if(vis){const m=row[sel[LAST]].m,q=m.want||m.col;m.col.forEach((x,i)=>m.col[i]+=(q[i]-x)*.05);ring.glow.col.value.lerp(new T.Color(...m.col),.06);ring.glow.power.value=.42*seen*(1-z*.7)}}
function draw(t,dt){
 tick++;mouse.sx+=(mouse.x-mouse.sx)*.06;mouse.sy+=(mouse.y-mouse.sy)*.06;
 const on=root.classList.contains('watching');zoom+=((on?1:0)-zoom)*(1-Math.exp(-dt*(on?7:5)));if(on&&zoom>.999)zoom=1;
 const tall=cam.aspect<.9,z=ease(zoom,0,1),free=1-z,f=g%1,mid=Math.sin(Math.PI*f),lead=rows[now][sel[now]];
 // resting camera, then the pose in which the front screen covers exactly the rectangle the player will use
 let cx=mouse.sx*1.1+mid*(Math.floor(g)%2?1.2:-1.2),cy=3.05-mouse.sy*.6+mid*.3,cz=Z(g)+D,lx=mouse.sx*.2,ly=3.1,lz=cz-D-4,vx=tall?0:-W*.15,vy=tall?H/2-60-tallPx/2:H*.005;
 const rw=ease(g,LAST-.8,LAST);ring.tilt+=(ring.tiltTo-ring.tilt)*(1-Math.exp(-dt*(ring.drag?16:3)));
 if(rw>0){const c=Math.cos(ring.tilt),s=Math.sin(ring.tilt),F=H/.8284;let d=ring.d,hi,lo; // step back until the tilted ring fits between the texts, then centre what is seen
  for(let k=0;k<60;k++){hi=-1e9;lo=1e9;for(const y of[-RH/2,RH/2])for(const q of[-RR,RR]){const v=(y*c-q*s)/(d-y*s-q*c)*F;hi=Math.max(hi,v);lo=Math.min(lo,v)}if(hi-lo<=ring.room)break;d*=1.02}
  const mid=ring.cy+(hi+lo)/2;cx=mix(cx,0,rw);cy=mix(cy,RY+s*d,rw);cz=mix(cz,RZ+c*d,rw);lx=mix(lx,0,rw);ly=mix(ly,RY,rw);lz=mix(lz,RZ,rw);vx=mix(vx,0,rw);vy=mix(vy,H/2-mid,rw)}
 if(z>.001){const b=fit(chapters[now][3][sel[now]]),see=lead.h*H/b.h,d=see/2/Math.tan(cam.fov*Math.PI/360),py=lead.g.position.y+((b.y+b.h/2)/H-.5)*see;cx=mix(cx,0,z);cy=mix(cy,py,z);cz=mix(cz,lead.g.position.z+d,z);lx=mix(lx,0,z);ly=mix(ly,py,z);lz=mix(lz,Z(now)-10,z)}
 cam.position.set(cx,cy,cz);cam.lookAt(lx,ly,lz);cam.setViewOffset(W,H,vx*free,vy*free,W,H);
 const hz=Z(g)-1.2;head.position.z=hz;bm.uniforms.head.value=hz;floor.material.uniforms.head.value=hz;
 let wx=lanes[0][3];for(let q=0;q<lanes.length;q++){const l=lanes[q];if(hz<=l[1]+2)wx=mix(wx,l[3],ease(-hz,-l[1]-2,-l[1]+2))}
 hx.scale.x=wx*2;hl.position.set(-wx,1.7,0);hr.position.set(wx,1.7,0);hl.scale.y=hr.scale.y=3.4;head.visible=!!trip;

 spinRing(dt,z,on);
 rows.forEach((row,i)=>{const gone=g-i;if(i===LAST||Math.abs(gone)>1)return;const L=row.length,turn=pose[i],here=i===now,k=1-Math.exp(-dt*(here&&pull?.axis===1?32:here?pace():6));half[i]+=(row[sel[i]].w/2-half[i])*(1-Math.exp(-dt*9));
  row.forEach((s,n)=>{const to=n-sel[i]+(here?show.slip:0);let p=turn[n];p+=(L>1?round(to-p,L):to-p)*k;if(L>1)p=round(p,L);turn[n]=p; // the row is a loop: a screen that leaves on one side fades and comes back on the other
   const a=Math.abs(p),near=Math.min(1,a),out=ease(gone,.02,.42)*5*(n%2||L===1?1:-1);
   const front=half[i],gap=tall?.35:.45;s.g.position.set(Math.sign(p)*near*(front+gap+s.w*.4+(a-near)*(tall?2.6:2.5))+out,3.15,Z(i)-near*1.5-(a-near)*1.5+(near?0:0));
   s.g.rotation.y=-Math.sign(p)*near*.62;s.dim=mix(1,p<0&&!tall?.3:.62,near)*mix(1,.25,z*near);s.u.alpha.value=L>1?1-ease(a,Math.min(2.6,L/2-.42),Math.min(3.6,L/2-.02)):1;s.power=mix(.55,.16,near);
   const v=s.clip,want=i===now&&!trip?a<1.4:a<.4;if(v){if(want&&(i||performance.now()-born>1500))load(v);if(v.ready){const run=want&&a<(phone?.5:1.4)&&!(on&&zoom>.98);if(run&&v.el.paused)v.el.play().catch(()=>{});else if(!run&&!v.el.paused)v.el.pause();if(run&&tick%9===0)tint(v,v.el);if(!s.moving&&v.el.currentTime>.05)s.moving=1}s.m=s.moving?v:s.still}})});

 // the opening frame breathes: apart, together, then the trailer runs, and again
 {const s=rows[0][0],ok=peel.every(p=>p.m.ready);if(ok&&!openAt)openAt=t;const c=openAt?(t-openAt)%13:0,a=ease(c,.5,2.1)*(1-ease(c,5.2,6.2)),run=s.moving&&c>6.3&&c<12.6?1:0;s.run=(s.run||0)+(Math.max(run,on?1:0)-(s.run||0))*(1-Math.exp(-dt*8));
  s.g.rotation.y=(-.42*a+mouse.sx*.25)*free;s.u.alpha.value=s.run;s.g.position.z=Z(0)+.12;const r=s.g.rotation.y;
  peel.forEach((p,i)=>{const o=(i-1.4)*a*(tall?.55:1.05);p.g.position.set(s.g.position.x+Math.sin(r)*o,3.15+(i-2)*.05*a,Z(0)+Math.cos(r)*o+i*.012);p.g.rotation.y=r;p.u.alpha.value=s.run>.97?0:1;p.dim=i?1:mix(1,.7,a)})}

 for(const s of screens){
  const d=s.room-g,seen=1-ease(Math.abs(d),d>0?.72:.4,d>0?1:.75),vis=seen>.01&&s.u.alpha.value>.01;s.g.visible=s.r.visible=vis;if(s.pool)s.pool.visible=vis;if(!vis)continue;
  s.u.seen.value=seen;s.u.map.value=s.m.tex;s.u.show.value+=((s.m.ready?1:0)-s.u.show.value)*.12;s.u.bright.value=s.dim??1;
  s.r.position.copy(s.g.position);s.r.quaternion.copy(s.g.quaternion);
  if(s.pool){if(s.m.want)for(let c=0;c<3;c++)s.m.col[c]+=(s.m.want[c]-s.m.col[c])*.05;s.glow.col.value.setRGB(...s.m.col);s.glow.power.value=s.power*(s.dim??1)*s.u.show.value*s.u.alpha.value*seen;s.pool.position.set(s.g.position.x,.015,s.g.position.z+.4)}}
 dust.material.uniforms.t.value=t;R.render(S,cam);

 $('scrim').style.opacity=free*(trip?.35:1)*(1-rw);canvas.classList.toggle('grab',now>0&&!trip);slides(dt);
 const i=Math.min(LAST,Math.floor(g+.001)),b=tabs[i];pin.style.transform=`translateX(${b.offsetLeft+(g-i)*(b.offsetWidth+4)}px)`;
 if(!shown){const n=peel.filter(s=>s.m.ready).length;$('wait').firstElementChild.style.transform=`scaleX(${.05+.95*n/5})`;if(n===5||performance.now()-born>9000){shown=true;$('wait').style.opacity=0}}
}
requestAnimationFrame(frame);
window.story={show,pose,ring,ringHit,travel,choose,watch,rows,sel,videos,get g(){return g},get now(){return now},get trip(){return trip},get zoom(){return zoom},spot(s){const v=new T.Vector3();s.g.updateMatrixWorld();v.applyMatrix4(s.g.matrixWorld).project(cam);return[(v.x+1)/2*W,(1-v.y)/2*H]},box(s){s.g.updateMatrixWorld();const q=[[-.5,.5],[.5,-.5]].map(([x,y])=>{const v=new T.Vector3(x*s.w,y*s.h,0).applyMatrix4(s.g.matrixWorld).project(cam);return[(v.x+1)/2*W,(1-v.y)/2*H]});return q.flat().map(Math.round)}};
}
