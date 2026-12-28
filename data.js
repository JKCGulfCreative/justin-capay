/* The videos, the chapters, and everything that works without 3D: player, lists, contact. */
const $=i=>document.getElementById(i),mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
// key: client, title, seconds, what the edit does, shape (width / height)
const W=16/9,V=9/16;
const clips={
'beyond-nature':['Personal film','Beyond Nature',280,'Rivers, waterfalls and a red footbridge in Capiz, filmed with a Mavic Mini.',1280/548],
'herbal-sound':['P&G, Herbal Essences','Rose, sound design',80,'Original film by P&G. Every sound effect is mine: the drop, the petals, the glass, the hair.',W],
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
['Start','I learned design in layers. Now I make the layers move.','I’m Justin Capay, a video editor and designer in Dubai. This is how I got here, told through the videos I made along the way.',['joe-details']],
['First film','It started with a small drone over the rivers of Capiz','I studied information technology in the Philippines and worked in resort IT on Boracay. Off the clock I flew a Mavic Mini and cut the footage myself.',['beyond-nature']],
['Design','Then I spent three years stopping thumbs with a single picture','At ADA I designed for Lazada, Shopee and TikTok Shop across APAC. A sale banner gets about a second. My work there contributed to two Gold APAC awards.',Object.keys(pics).slice(0,10)],
['Store in Store','A whole shop, designed as one long scroll','A Store in Store is a brand’s own shop inside Lazada or Shopee. For Mars Wrigley I gave each campaign a world of its own. Open one and scroll it.',['sis-99','sis-77','sis-bday']],
['Dubai','In 2025 I landed in the UAE and took the camera out first','New roads, new light, no brief. Looking for the frame before the story is a habit I brought into editing.',Object.keys(pics).slice(10,16)],
['Sound design','Close your eyes and it still tells you a story','A film for P&G’s Herbal Essences, made of roses, water and glass. The picture is theirs. The sound effects are mine, so turn it up.',['herbal-sound']],
['Joe Butler','Now everything moves','At Gulf Podcast Studios I edit video. Joe Butler talks property while he walks through it. I steady the camera, cut to what he’s pointing at, and draw on the picture.',['joe-details','joe-wardrobe','joe-supply','joe-plan','joe-lesson']],
['Podcasts','One good answer is enough','Shazzy talks about Dubai, property and the news. I look for the minute worth stopping for and build the picture around it.',['shazzy-dubai','shazzy-luxury','shazzy-news']],
['Talks','Sometimes it’s one person and a chair','No second voice and nowhere to hide. Pace, framing and a few well-timed drawings hold the attention.',['spencer-snapchat','rajiv-wounds','spencer-yango','sabine-solo','rajiv-storm','sabine-adhoc','rajiv-promise']],
['Charities','Some videos ask for more than a like','For The Sparkle Foundation and Project Maji, a view has to become a race or a donation.',['maji-hyrox','sparkle-gala','sparkle-who','maji-glass']],
['Beneple','And an office can be a film set','Race seats, a wine evening, an animated story about protecting a family. Beneple is one client with three very different films.',['beneple-simco','beneple-animation','beneple-wine']],
['Highlights','That’s the story so far. Now spin it','Drag the ring any way you like. Tap a video to play it, or a design to see it big.',
 ['spencer-yango','d-olay','joe-details','sparkle-gala','maji-glass','d-mars-1111','beneple-animation','shazzy-dubai','p-skyline','spencer-snapchat','sis-77','joe-wardrobe','beneple-simco','d-amorlola','maji-hyrox','sis-99']]];

// Simple view: the same chapters as rows. A row is a list of [label, items]; every row shares one height
const flat=[[],
[[['',['beyond-nature']]]],
[[['',['d-mars-1111','d-olay','d-lunar','d-mars-tiktok']]],[['',['d-pantene','d-summer','d-mars-yellow']]],[['',['d-woohoo','d-herbal','d-amorlola']]]],
[[['',['sis-99','sis-77','sis-bday']]]],
[[['',['p-skyline','p-wing']]],[['',['p-towers','p-mono','p-dusk','p-street']]]],
[[['',['herbal-sound']]]],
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
const opener=`<button class="reel" data-play="joe-details" aria-label="Play Luxury is in the details, Joe Butler"><span><img src="m/joe-details.jpg" alt=""><video src="m/joe-details-loop.mp4" muted loop playsinline preload="none"></video></span><strong>Luxury is in the details</strong><small>Joe Butler, 0:56</small></button>`;
$('toc').innerHTML=chapters.slice(1,-1).map(([n],i)=>`<a href="#s${i+1}">${n}</a>`).join('')+'<a href="#years">Career</a><a href="#me">Contact</a>';
$('walk').innerHTML=chapters.map(([n,h,p,ks],i)=>{const tag=i?'h2':'h1',last=i===chapters.length-1;
 return`<section class="stop ${i?'':'on'}" id="s${i}" aria-label="${n}"><div class="cap"><${tag} tabindex="-1">${h}</${tag}><p>${p}</p>${i?`<div class="what d3" aria-live="polite"><h3></h3><p class="by"></p><p class="say"></p></div>`:''}<div class="row d3">${
 !i?'<button class="btn next">Start the story</button><button class="btn line out" data-to="work">Just the videos</button>'
 :last?`<button class="btn go">${tri}<span>Play</span></button><span class="pp"><button class="prev" aria-label="Previous">${arrow(-1)}</button><span class="n"></span><button class="fwd" aria-label="Next">${arrow(1)}</button></span><button class="btn line out" data-to="me">Contact me</button>`
 :`${isPic(ks[0])&&!isPage(ks[0])?'':`<button class="btn go">${tri}<span>${isPage(ks[0])?'Open':n==='Sound design'?'Play with sound':'Play'}</span></button>`}<button class="btn line next">Continue</button>${ks.length>1?`<span class="pp"><button class="prev" aria-label="Previous">${arrow(-1)}</button><span class="n"></span><button class="fwd" aria-label="Next">${arrow(1)}</button></span>`:''}`}</div></div><div class="strip">${i?flat[i].map(line).join(''):opener}</div></section>`}).join('');

/* all videos, by client */
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,order=Object.keys(clips);
const groups=[['All',()=>1],...[['Joe Butler','joe'],['Shazzy','shazzy'],['Spencer Lodge','spencer'],['Rajiv','rajiv'],['Sabine','sabine'],['Sparkle','sparkle'],['Project Maji','maji'],['Beneple','beneple'],['Sound design','herbal']].map(([n,p])=>[n,k=>k.startsWith(p)]),['Long-form',k=>ar(k)>1&&k!=='herbal-sound']];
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
// the story holds the page still; "All videos" and "Contact" let it scroll
const isFlat=()=>root.classList.contains('flat'),lock=on=>root.classList.toggle('lock',on);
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
