/* The videos, the chapters, and everything that works without 3D: player, lists, contact. */
const $=i=>document.getElementById(i),mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
// key: client, title, seconds, what the edit does, shape (width / height)
const W=16/9,V=9/16;
const clips={
'beyond-nature':['Personal film','Beyond Nature',280,'Rivers, waterfalls and a red footbridge in Capiz, filmed with a Mavic Mini.',1280/548],
'herbal-sound':['P&G, Herbal Essences','Rose, sound design',80,'Original film by P&G. Every sound effect is mine: the drop, the petals, the glass, the hair.',W],
'lewis-rejection':['Lewis Allsopp, trailer','How to handle rejection',25,'He says selling works like a murder mystery, so the studio turns into an evidence board behind him.',V],
'lewis-rejection-full':['Lewis Allsopp, full video','How to handle rejection',205,'The video that trailer leads to, cut from the studio team’s long edit so the topic stands on its own.',W],
'lewis-signs':['Lewis Allsopp, trailer','3 signs real estate isn’t for you',31,'A clock draws itself as he says five o’clock, then the studio becomes a sales floor.',V],
'lewis-signs-full':['Lewis Allsopp, full video','3 signs real estate isn’t for you',218,'All three signs in one sitting, cut from the studio team’s long edit.',W],
'lewis-start':['Lewis Allsopp, trailer','Where to start in real estate',29,'Lettings, sales or off-plan. Each one gets its own picture as he weighs it up.',V],
'lewis-start-full':['Lewis Allsopp, full video','Where to start in real estate',212,'The longer answer, with each route laid out on screen. Cut from the studio team’s long edit.',W],
'lewis-old':['Lewis Allsopp, trailer','Am I too old to start?',34,'A 50-year-old and a 20-year-old compared in handwriting, ticked off as he speaks.',V],
'lewis-old-full':['Lewis Allsopp, full video','Am I too old to start?',122,'Two minutes on one worry, cut from the studio team’s long edit.',W],
'joe-details':['Joe Butler','Luxury is in the details',56,'A handheld walk through a villa. I steadied the camera and kept the feeling of walking with him.',V],
'joe-wardrobe':['Joe Butler','The accidental wardrobe',43,'This room used to be a study. Hand-drawn arrows show what changed.',V],
'joe-supply':['Joe Butler','The undersupply myth',58,'Labels and plot lines are drawn on to moving aerial footage, and stay stuck to the ground.',V],
'joe-plan':['Joe Butler','How we study a floor plan',67,'He traces the plan with his finger. The roads light up as he names them.',V],
'joe-lesson':['Joe Butler','My biggest lesson of 2026',51,'A quieter one. He makes a coffee, and the cut gives him the time.',V],
'shazzy-dubai':['Shazzy','Why I’ll never leave Dubai',29,'It starts in black and white, floods with colour on the turn, then settles into the conversation.',V],
'shazzy-news':['Shazzy','What the news didn’t show',45,'Headlines first, then daily life in the city while he answers them.',V],
'shazzy-luxury':['Shazzy, long-form','Top 3 luxury off-plan',385,'Numbers, prices and rules are designed as panels that build while he talks.',W],
'spencer-snapchat':['Spencer Lodge','Marketing maturity in Saudi Arabia',77,'Pillars, a loop and a growth chart are drawn in time with his words.',V],
'rajiv-wounds':['Rajiv','Your wounds are not your identity',130,'A black and white title opens it. Two typefaces separate the thought from the point.',V],
'spencer-yango':['Spencer Lodge x Yango','When trips drop overnight',63,'An answer with its evidence on screen: the headline, then the number, as he says it.',V],
'sabine-solo':['Sabine, long-form','Solo to camera',414,'Nearly seven minutes with one person and one chair, paced so it never sits still.',W],
'rajiv-storm':['Rajiv','Don’t rush forgiveness',145,'The cutaways stay dark and slow so the words have room.',V],
'sabine-adhoc':['Sabine','Be known for something',142,'One person, one microphone. Pace and framing do the work.',V],
'rajiv-promise':['Rajiv','Always and never',153,'Advice for couples, with short scenes placed where the listener would picture them.',V],
'maji-hyrox':['Project Maji','Hyrox Dubai, for the girls',39,'Two women race for access to water, in a dark grade with gold on the words that matter.',V],
'sparkle-gala':['The Sparkle Foundation','Gala film',157,'The hero film from the charity’s gala night, made for the big screen.',W],
'sparkle-who':['The Sparkle Foundation','Who is Sparkle?',70,'It opens on a map of Malawi, then moves in on the children and their community.',V],
'maji-glass':['Project Maji','Glass for Good',34,'A charity dinner in half a minute, often two pictures at a time, ending on the auction hammer.',V],
'beneple-simco':['Beneple','Racing at Simco',78,'From headsets on to the podium, cut fast in the pink and blue light of the room.',.8],
'beneple-animation':['Beneple','When a partner is gone',60,'An animated story about two business partners, and what protection does for the family left behind.',V],
'beneple-wine':['Beneple','Cheese and wine evening',51,'An evening told in small details: glasses, boards, faces and one speech.',V]};
const pics={
'd-mars-1111':['Mars Wrigley','11.11 key visual for Lazada',800/1067],'d-olay':['Olay','Sale visual for Shopee',1],'d-lunar':['Mars Wrigley','Lunar New Year, February 2024',537/626],'d-mars-tiktok':['Mars Wrigley','TikTok Shop affiliate visual',1],'d-pantene':['Pantene','Haircare banner',2],'d-summer':['Mars Wrigley','Summer key visual for Lazada',470/624],'d-mars-yellow':['Mars Wrigley','TikTok Shop launch',1],'d-woohoo':['Woohoo Pets','Jerky pack ad',1],'d-herbal':['Herbal Essences','Banner',2],'d-amorlola':['Amorlola','Clothing brand layout',511/645],
'p-wing':['Fragments of Stillness','Above the clouds',.75],'p-skyline':['Fragments of Stillness','Skyline from the highway',900/675],'p-towers':['Fragments of Stillness','Towers over a city street',900/1212],'p-mono':['Fragments of Stillness','Skyline in black and white',.75],'p-dusk':['Fragments of Stillness','Power lines at dusk',.75],'p-street':['Fragments of Stillness','Repeating villas',900/1453],
// whole shop pages: the screen scrolls itself, opening one lets you scroll it by hand
'sis-99':['Mars Wrigley x Lazada','9.9 Mega Sale',V,'An enchanted forest. The page falls from the treetops down a waterfall to the products.'],
'sis-bday':['Mars Wrigley x Lazada','Lazada Birthday',V,'A birthday party in the clouds that ends on a stage with a red carpet.'],
'sis-77':['Mars Wrigley x Shopee Singapore','7.7 Campaign',V,'The whole shop is an arcade machine, and the vouchers hang in the claw game.']};
// name on the bar, heading, story, what stands there
const chapters=[
['Start','I learned design in layers. Now I make the layers move.','I’m Justin Capay, a video editor and designer in Dubai. This is how I got here, told through the videos I made along the way.',['lewis-rejection']],
['First film','It started with a small drone over the rivers of Capiz','I studied information technology in the Philippines and worked in resort IT on Boracay. Off the clock I flew a Mavic Mini and cut the footage myself.',['beyond-nature']],
['Design','Then I spent three years stopping thumbs with a single picture','At ADA I designed for Lazada, Shopee and TikTok Shop across APAC. A sale banner gets about a second. My work there contributed to two Gold APAC awards.',Object.keys(pics).slice(0,10)],
['Store in Store','A whole shop, designed as one long scroll','A Store in Store is a brand’s own shop inside Lazada or Shopee. For Mars Wrigley I gave each campaign a world of its own. Open one and scroll it.',['sis-99','sis-77','sis-bday']],
['Dubai','In 2025 I landed in the UAE and took the camera out first','New roads, new light, no brief. Looking for the frame before the story is a habit I brought into editing.',Object.keys(pics).slice(10,16)],
['Sound design','Close your eyes and it still tells you a story','A film for P&G’s Herbal Essences, made of roses, water and glass. The picture is theirs. The sound effects are mine, so turn it up.',['herbal-sound']],
['Lewis Allsopp','Now everything moves','At Gulf Podcast Studios, one long session with Lewis Allsopp became four topics. Each has a trailer to stop you and a full video to keep you.',['lewis-rejection','lewis-rejection-full','lewis-signs','lewis-signs-full','lewis-start','lewis-start-full','lewis-old','lewis-old-full']],
['Joe Butler','Then I left the studio','Joe Butler talks property while he walks through it. I steady the camera, cut to what he’s pointing at, and draw on the picture.',['joe-details','joe-wardrobe','joe-supply','joe-plan','joe-lesson']],
['Podcasts','One good answer is enough','Shazzy talks about Dubai, property and the news. I look for the minute worth stopping for and build the picture around it.',['shazzy-dubai','shazzy-luxury','shazzy-news']],
['Talks','Sometimes it’s one person and a chair','No second voice and nowhere to hide. Pace, framing and a few well-timed drawings hold the attention.',['spencer-snapchat','rajiv-wounds','spencer-yango','sabine-solo','rajiv-storm','sabine-adhoc','rajiv-promise']],
['Charities','Some videos ask for more than a like','For The Sparkle Foundation and Project Maji, a view has to become a race or a donation.',['maji-hyrox','sparkle-gala','sparkle-who','maji-glass']],
['Beneple','And an office can be a film set','Race seats, a wine evening, an animated story about protecting a family. Beneple is one client with three very different films.',['beneple-simco','beneple-animation','beneple-wine']],
['Highlights','That’s the story so far. Now spin it','Drag the ring any way you like. Tap a video to play it, or a design to see it big.',
 ['lewis-rejection','d-olay','joe-details','sparkle-gala','maji-glass','d-mars-1111','beneple-animation','shazzy-dubai','p-skyline','spencer-snapchat','sis-77','joe-wardrobe','beneple-simco','d-amorlola','maji-hyrox','sis-99']]];

// Simple view: the same chapters as rows. A row is a list of [label, items]; every row shares one height
const flat=[[],
[[['',['beyond-nature']]]],
[[['',['d-mars-1111','d-olay','d-lunar','d-mars-tiktok']]],[['',['d-pantene','d-summer','d-mars-yellow']]],[['',['d-woohoo','d-herbal','d-amorlola']]]],
[[['',['sis-99','sis-77','sis-bday']]]],
[[['',['p-skyline','p-wing']]],[['',['p-towers','p-mono','p-dusk','p-street']]]],
[[['',['herbal-sound']]]],
[[['Trailers',['lewis-rejection','lewis-signs','lewis-start','lewis-old']]],[['Full videos',['lewis-rejection-full','lewis-signs-full']]],[['',['lewis-start-full','lewis-old-full']]]],
[[['',['joe-details','joe-wardrobe','joe-supply','joe-plan','joe-lesson']]]],
[[['',['shazzy-luxury','shazzy-dubai','shazzy-news']]]],
[[['Spencer Lodge',['spencer-snapchat','spencer-yango']],['Rajiv',['rajiv-wounds','rajiv-storm','rajiv-promise']]],[['Sabine',['sabine-solo','sabine-adhoc']]]],
[[['The Sparkle Foundation',['sparkle-gala','sparkle-who']]],[['Project Maji',['maji-hyrox','maji-glass']]]],
[[['',['beneple-simco','beneple-animation','beneple-wine']]]],
[]];
const isPic=k=>k in pics,isPage=k=>k.startsWith('sis-'),info=k=>isPic(k)?[pics[k][0],pics[k][1],0,pics[k][3]||'',pics[k][2]]:clips[k],ar=k=>info(k)[4];
const tri='<svg viewBox="0 0 13 14" aria-hidden="true"><path d="M1 0l12 7-12 7z"/></svg>',arrow=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d<0?'M15 5l-7 7 7 7':'M9 5l7 7-7 7'}"/></svg>`;
const card=(k,span)=>{const[c,t,s,,r]=info(k);return`<button class="reel ${r>1?'w':''}" ${span?`style="--s:${span}"`:''} data-play="${k}" aria-label="${s?'Play':'Open'} ${t}, ${c}"><span style="--ar:${r}"><img src="m/${k}.jpg" alt="" loading="lazy"><video src="m/${k}-loop.mp4" muted loop playsinline preload="none"></video></span><strong>${t}</strong><small>${s?(span?'':c+', ')+mmss(s):c}</small></button>`};
const line=gs=>{const ks=gs.flatMap(g=>g[1]),sum=ks.reduce((a,k)=>a+ar(k),0),rest=ks.length>1?Math.max(0,2.85-sum):0;let at=1;
 return`<div class="r ${gs.some(g=>g[0])?'named':''}" style="--c:${ks.map(k=>ar(k).toFixed(3)+'fr').join(' ')}${rest>.05?` ${rest.toFixed(3)}fr`:''}">${gs.map(([n,q])=>{const h=n?`<h3 style="--at:${at}/span ${q.length}">${n}</h3>`:'';at+=q.length;const tall=q.filter(k=>ar(k)<=1),m=tall.length;
 return h+q.map(k=>isPic(k)&&!isPage(k)?`<img class="${ar(k)>1.2?'w':''} ${k[0]}" src="m/${k}.jpg" style="--ar:${ar(k)}" alt="${pics[k][0]}, ${pics[k][1]}" loading="lazy">`:card(k,m===3||m===5&&tall.indexOf(k)>1?2:3)).join('')}).join('')}</div>`};
const opener=`<div class="mini" role="group" aria-label="Selected work, a ring you can drag"><div class="orbit"><div></div></div><div class="mcap" aria-live="polite"><strong></strong><small></small></div><div class="mrow"><button aria-label="Previous">${arrow(-1)}</button><button class="btn">${tri}<span>Play</span></button><button aria-label="Next">${arrow(1)}</button></div></div>`;
$('toc').innerHTML=chapters.slice(1,-1).map(([n],i)=>`<a href="#s${i+1}">${n}</a>`).join('')+'<a href="#years">Career</a><a href="#me">Contact</a>';
$('walk').innerHTML=chapters.map(([n,h,p,ks],i)=>{const tag=i?'h2':'h1',last=i===chapters.length-1;
 return`<section class="stop ${i?'':'on'}" id="s${i}" aria-label="${n}"><div class="cap"><${tag} tabindex="-1">${h}</${tag}><p>${p}</p>${i?`<div class="what d3" aria-live="polite"><h3></h3><p class="by"></p><p class="say"></p></div>`:''}<div class="row d3">${
 !i?'<button class="btn next">Start the story</button><button class="btn line out" data-to="work">Just the videos</button>'
 :last?`<button class="btn go">${tri}<span>Play</span></button><span class="pp"><button class="prev" aria-label="Previous">${arrow(-1)}</button><span class="n"></span><button class="fwd" aria-label="Next">${arrow(1)}</button></span><button class="btn line out" data-to="me">Contact me</button>`
 :`${isPic(ks[0])&&!isPage(ks[0])?'':`<button class="btn go">${tri}<span>${isPage(ks[0])?'Open':n==='Sound design'?'Play with sound':'Play'}</span></button>`}<button class="btn line next">Continue</button>${ks.length>1?`<span class="pp"><button class="prev" aria-label="Previous">${arrow(-1)}</button><span class="n"></span><button class="fwd" aria-label="Next">${arrow(1)}</button></span>`:''}`}</div></div><div class="strip">${i?flat[i].map(line).join(''):opener}</div></section>`}).join('');

/* all videos, by client */
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,order=Object.keys(clips);
const groups=[['All',()=>1],...[['Lewis Allsopp','lewis'],['Joe Butler','joe'],['Shazzy','shazzy'],['Spencer Lodge','spencer'],['Rajiv','rajiv'],['Sabine','sabine'],['Sparkle','sparkle'],['Project Maji','maji'],['Beneple','beneple'],['Sound design','herbal']].map(([n,p])=>[n,k=>k.startsWith(p)]),['Long-form',k=>ar(k)>1&&k!=='herbal-sound']];
const live=e=>{if(calm)return;const b=e.target.closest?.('.reel');if(!b||e.relatedTarget&&b.contains(e.relatedTarget))return;const v=b.querySelector('video'),on=/over|in$/.test(e.type);b.classList.toggle('live',on);if(on)v.play().catch(()=>{});else v.pause()};
for(const t of['pointerover','pointerout','focusin','focusout'])document.addEventListener(t,live);
let shownKeys=order;
function pick(i){[...$('chips').children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j));shownKeys=order.filter(groups[i][1]);$('tall').innerHTML=shownKeys.filter(k=>ar(k)<=1).map(k=>card(k)).join('');$('wide').innerHTML=shownKeys.filter(k=>ar(k)>1).map(k=>card(k)).join('')}
$('chips').innerHTML=groups.map(([n])=>`<button>${n}</button>`).join('');$('chips').onclick=e=>{const b=e.target.closest('button');if(b)pick([...$('chips').children].indexOf(b))};pick(0);

/* the player: a real video element laid exactly over the 3D screen it grew out of */
const dlg=$('dlg'),root=document.documentElement;let list=[],cur=null;
function fit(k){const w=innerWidth,h=innerHeight,top=w<700?12:16,H=h-top-88,mw=w-(w<700?0:32),r=ar(k),b=Math.min(H,mw/r);return{w:b*r,h:b,x:(w-b*r)/2,y:top+(H-b)/2}}
function place(){const v=dlg.querySelector('video,.page,img');if(!v||!cur)return;const f=fit(cur);Object.assign(v.style,{left:f.x+'px',top:f.y+'px',width:f.w+'px',height:f.h+'px'})}
addEventListener('resize',place);
function play(k,keys,zoom){cur=k;list=keys;const[c,t]=info(k),pic=isPic(k),at=keys.indexOf(k),turn=[...keys.slice(at+1),...keys.slice(0,at+1)],n=turn[0],after=turn.find(q=>!isPic(q));
 dlg.className=zoom?'in3d wait':'';root.classList.toggle('watching',!!zoom);
 dlg.innerHTML=`${isPage(k)?`<div class="page" tabindex="0" role="region" aria-label="${t}, the whole page"><img src="m/${k}-full.jpg" alt="${c}, ${t}, full Store in Store page"></div>`:pic?`<img src="m/${k}.jpg" alt="${c}, ${t}">`:`<video src="m/${k}.mp4" ${zoom?'':`poster="m/${k}.jpg"`} controls playsinline preload="auto"></video>`}<div class="foot"><div><strong></strong><small></small></div>${keys.length>1?`<button class="btn" id="nextv">${keys.some(isPic)?'Next':'Next video'}</button>`:''}<button class="btn line" id="shut">Close</button></div>`;
 dlg.querySelector('strong').textContent=t;dlg.querySelector('small').textContent=isPage(k)?'Scroll the page':c;place();if(!dlg.open)dlg.showModal();
 const v=dlg.querySelector('video,.page,img'),go=()=>{if(cur===k&&v.isConnected)(pic?Promise.resolve():v.play()).catch(()=>{}).finally(()=>dlg.classList.remove('wait'))};
 if(zoom)setTimeout(go,720);else go();
 $('shut').onclick=()=>dlg.close();if(n!==k)$('nextv').onclick=()=>step(n,zoom);v.onended=()=>after!==k?step(after,zoom):dlg.close();(isPage(k)?v:$('shut')).focus({preventScroll:true})}
function step(k,zoom){if(zoom)dispatchEvent(new CustomEvent('pick',{detail:k}));play(k,list,zoom)}
dlg.onclose=()=>{dlg.innerHTML='';cur=null;root.classList.remove('watching')};
dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-play]');if(!b)return;const k=b.dataset.play,s=b.closest('.strip');play(k,s?[...s.querySelectorAll('[data-play]')].map(x=>x.dataset.play):shownKeys,false)});

$('copy').onclick=async()=>{try{await navigator.clipboard.writeText('kylecapay@gmail.com');$('copy').textContent='Copied'}catch{$('copy').textContent='Select the address above'}};
const isFlat=()=>root.classList.contains('flat');
/* Simple view opening: a small ring of curved pieces in plain CSS 3D. Sideways drag spins it, up and down still scrolls the page */
const mini=(()=>{
 const keys=['lewis-rejection','sis-99','joe-details','d-olay','spencer-yango','beneple-animation','p-skyline','sis-77','maji-hyrox','d-mars-1111','sparkle-who','shazzy-dubai'];
 const box=document.querySelector('.mini'),orbit=box.querySelector('.orbit'),wheel=orbit.firstChild,[prev,open,next]=box.querySelectorAll('.mrow button'),TAU=Math.PI*2,GAP=.1;
 const total=keys.reduce((s,k)=>s+ar(k)+GAP,0);let at=0;
 const P=keys.map(k=>{const p={k,arc:ar(k)/total*TAU,c:(at+ar(k)/2)/total*TAU};at+=ar(k)+GAP;return p});
 let R=0,h=0,a=0,to=0,tilt=-14,tiltTo=-14,front=-1,hold=null,raf=0,t0=0,seen=false,built=false;
 const clip=document.createElement('video');clip.muted=clip.loop=clip.playsInline=true;clip.preload='auto';
 const near=x=>{let b=0,d=9;P.forEach((p,i)=>{const e=Math.abs(Math.atan2(Math.sin(p.c+x),Math.cos(p.c+x)));if(e<d){d=e;b=i}});return b};
 const rest=(i,x)=>x-Math.atan2(Math.sin(P[i].c+x),Math.cos(P[i].c+x));            // the closest angle that puts piece i in front
 const paint=(p,src,w,H)=>{if(!w)return;const r=ar(p.k),cw=Math.min(w,H*r),ch=cw/r,x=(w-cw)/2,n=p.s.length;p.s.forEach((c,j)=>c.getContext('2d').drawImage(src,x+cw*j/n,0,cw/n,ch,0,0,c.width,c.height))};
 function build(){built=true;for(const p of P){const g=document.createElement('div'),n=Math.ceil(p.arc/.085);p.g=g;p.s=[...Array(n)].map(()=>{const c=document.createElement('canvas');c.dataset.k=p.k;g.append(c);return c});wheel.append(g);
  p.img=new Image();p.img.onload=()=>paint(p,p.img,p.img.naturalWidth,p.img.naturalHeight);p.img.src=`m/${p.k}.jpg`}}
 function size(){const w=orbit.clientWidth;if(!w)return;if(!built)build();
  R=Math.min(w/2/(innerWidth<700?.6:.78),520);h=R*TAU/total;orbit.style.height=Math.round(h*.98+R*.38)+'px';orbit.style.perspective=R*3+'px';const d=Math.min(devicePixelRatio||1,2);
  for(const p of P){const n=p.s.length,t=p.arc/n,sw=2*R*Math.tan(t/2)+.7;p.s.forEach((c,j)=>{c.width=Math.round(sw*d);c.height=Math.round(h*d);Object.assign(c.style,{width:sw+'px',height:h+'px',marginLeft:-sw/2+'px',marginTop:-h/2+'px',transform:`rotateY(${p.c-p.arc/2+(j+.5)*t}rad) translateZ(${R}px)`})});if(p.img.complete)paint(p,p.img,p.img.naturalWidth,p.img.naturalHeight)}
  draw();run()}
 function draw(){wheel.style.transform=`translateZ(${-R}px) rotateX(${tilt}deg) rotateY(${a}rad)`;for(const p of P)p.g.style.setProperty('--o',(.4+.6*Math.min(1,Math.max(0,.5+.7*Math.cos(p.c+a)))).toFixed(3));
  const f=near(a);if(f!==front){const old=P[front];front=f;clip.pause();clip.removeAttribute('src');if(old?.img.complete)paint(old,old.img,old.img.naturalWidth,old.img.naturalHeight);
   const[c,t,s]=info(P[f].k);box.querySelector('strong').textContent=t;box.querySelector('small').textContent=s?`${c}, ${mmss(s)}`:c;open.lastChild.textContent=isPic(P[f].k)?isPage(P[f].k)?'Open':'View':'Play'}}
 const awake=()=>seen&&isFlat()&&!document.hidden&&!dlg.open;
 function tick(t){raf=0;if(!awake()){clip.pause();return}const dt=Math.min(.05,(t-t0)/1000||.016);t0=t;
  if(!hold){const e=calm?1:1-Math.exp(-dt*4.5);a+=(to-a)*e;tiltTo=-14}tilt+=(tiltTo-tilt)*(1-Math.exp(-dt*8));
  const still=!hold&&Math.abs(to-a)<.002&&Math.abs(tiltTo-tilt)<.05;if(still)a=to;draw();
  const p=P[front],loop=!calm&&(!isPic(p.k)||isPage(p.k));
  if(still&&loop){if(!clip.getAttribute('src')){clip.src=`m/${p.k}-loop.mp4`}if(clip.paused)clip.play().catch(()=>{})}
  if(clip.readyState>1&&!clip.paused)paint(p,clip,clip.videoWidth,clip.videoHeight);
  if(!still||loop)raf=requestAnimationFrame(tick)}
 function run(){if(!raf&&R&&awake()){t0=performance.now();raf=requestAnimationFrame(tick)}}
 const turn=d=>{to=rest((near(to)+d+P.length)%P.length,to);run()},show=k=>play(k,keys,false);
 orbit.addEventListener('pointerdown',e=>{if(e.button)return;hold={x:e.clientX,y:e.clientY,a,k:e.target.dataset.k,far:0,v:0,px:e.clientX,pt:e.timeStamp,mouse:e.pointerType==='mouse'};orbit.setPointerCapture(e.pointerId);orbit.classList.add('held');run()});
 orbit.addEventListener('pointermove',e=>{if(!hold)return;const dx=e.clientX-hold.x,dy=e.clientY-hold.y,dt=Math.max(1,e.timeStamp-hold.pt);hold.far=Math.max(hold.far,Math.hypot(dx,dy));hold.v=hold.v*.6+(e.clientX-hold.px)/dt*.4;hold.px=e.clientX;hold.pt=e.timeStamp;a=to=hold.a+dx/R;if(hold.mouse)tiltTo=Math.max(-28,Math.min(2,-14-dy*.08))});
 const drop=e=>{if(!hold)return;const g=hold;hold=null;orbit.classList.remove('held');if(e.type==='pointerup'&&g.far<7){to=rest(near(a),a);if(g.k)show(g.k)}else{const v=e.timeStamp-g.pt>80?0:g.v;to=a+Math.max(-2.6,Math.min(2.6,v*260/R));to=rest(near(to),to)}run()};
 orbit.addEventListener('pointerup',drop);orbit.addEventListener('pointercancel',drop);
 prev.onclick=()=>turn(-1);next.onclick=()=>turn(1);open.onclick=()=>show(P[near(to)].k);
 to=rest(0,0);a=calm?to:to+2.4;
 new ResizeObserver(size).observe(orbit);new IntersectionObserver(([e])=>{seen=e.isIntersecting;run()}).observe(orbit);
 document.addEventListener('visibilitychange',run);dlg.addEventListener('close',run);
 return{keys,get a(){return a},get front(){return P[front]?.k},get playing(){return !clip.paused},get moving(){return Math.abs(to-a)>.002}}})();

// the story holds the page still; "All videos" and "Contact" let it scroll
const lock=on=>root.classList.toggle('lock',on);
function setFlat(on){root.classList.toggle('flat',on);lock(!on);$('mode').textContent=on?'3D story':'Simple view'}
document.addEventListener('click',e=>{const b=e.target.closest('.out');if(!b)return;e.preventDefault();lock(false);$(b.dataset.to||b.getAttribute('href').slice(1)).scrollIntoView({behavior:calm?'auto':'smooth'})});
$('home').onclick=e=>{e.preventDefault();scrollTo({top:0,behavior:calm?'auto':'smooth'})};
let been=false;addEventListener('scroll',()=>{if(scrollY>200)been=true;else if(scrollY<2&&been){been=false;if(!isFlat())lock(true)}},{passive:true});
let can3D=location.protocol!=='file:';
try{can3D=can3D&&!!document.createElement('canvas').getContext('webgl2')}catch{can3D=false}
if(!can3D)$('mode').hidden=true;
setFlat(!can3D||calm);
$('mode').onclick=()=>{setFlat(!isFlat());scrollTo(0,0)};
// Simple view: mark the chapter being read
{const ls=[...$('toc').children],seen=()=>{if(!isFlat())return;let on=null;for(const a of ls)if($(a.hash.slice(1)).getBoundingClientRect().top<innerHeight*.4)on=a;for(const a of ls)a===on?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current');
 if(on&&$('toc').scrollWidth>$('toc').clientWidth)$('toc').scrollLeft=on.offsetLeft-40};addEventListener('scroll',seen,{passive:true});}
addEventListener('walk-failed',()=>{setFlat(true);$('mode').hidden=true});
window.mini=mini;
