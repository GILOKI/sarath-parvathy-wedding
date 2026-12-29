const $=id=>document.getElementById(id);
const invite=$('invite');
function openInvitation(){setTimeout(()=>{invite.inert=false;document.body.classList.remove('invitation-locked');$('heroTitle').focus({preventScroll:true});if(!location.hash)scrollTo(0,0);else document.getElementById(location.hash.slice(1))?.scrollIntoView();},matchMedia('(prefers-reduced-motion: reduce)').matches?0:900);}

const date=new Date('2027-01-31T10:15:00+05:30');
let revealTimer,autoReveal=true;
function revealDate(){if($('butterfly').disabled)return;clearTimeout(revealTimer);$('dateStage').classList.add('revealed');$('revealedDate').setAttribute('aria-hidden','false');$('butterfly').disabled=true;$('tapHint').textContent='Our forever begins on this day.';$('revealButton').hidden=true;$('revealAgain').hidden=false}
$('butterfly').addEventListener('click',revealDate);
$('revealButton').addEventListener('click',revealDate);
$('revealAgain').addEventListener('click',()=>{autoReveal=false;clearTimeout(revealTimer);$('dateStage').classList.remove('revealed');$('revealedDate').setAttribute('aria-hidden','true');$('butterfly').disabled=false;$('tapHint').textContent='A little surprise is waiting for you';$('revealButton').hidden=false;$('revealAgain').hidden=true;$('butterfly').focus()});
if('IntersectionObserver' in window){let ob=new IntersectionObserver(entries=>{if(entries[0].isIntersecting&&autoReveal&&!$('butterfly').disabled){clearTimeout(revealTimer);revealTimer=setTimeout(revealDate,8000)}else clearTimeout(revealTimer)},{threshold:.45});ob.observe($('dateStage'))}
function count(){let s=Math.max(0,Math.floor((date-Date.now())/1000));for(const [id,n] of [['days',Math.floor(s/86400)],['hours',Math.floor(s%86400/3600)],['mins',Math.floor(s%3600/60)],['secs',s%60]])$(id).textContent=String(n).padStart(2,'0')}count();setInterval(count,1000);
const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Sarath and Parvathy//Wedding Invitation//EN','BEGIN:VEVENT','UID:sarath-parvathy-wedding-20270131','DTSTAMP:20261221T000000Z','DTSTART:20270131T044500Z','DTEND:20270131T053000Z','SUMMARY:Sarath and Parvathy Wedding','LOCATION:Thuravoor Temple / Soorya Auditorium Vayalar','END:VEVENT','BEGIN:VEVENT','UID:sarath-parvathy-reception-20270131','DTSTAMP:20261221T000000Z','DTSTART:20270131T123000Z','DTEND:20270131T153000Z','SUMMARY:Sarath and Parvathy Wedding Reception','LOCATION:Sreevidya\\, Kadakkarappally P.O. Cherthala','END:VEVENT','END:VCALENDAR'].join('\r\n');
$('calendar').href=URL.createObjectURL(new Blob([ics],{type:'text/calendar;charset=utf-8'}));
let audioCtx, gain, timer, enabled=false, step=0;
const melody=[60,64,67,71,69,67,64,62,65,69,72,74,72,69,65,64,60,64,67,72,71,67,64,62,59,62,65,67,69,65,62,60];
function tone(note,at,dur,amp){let o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='sine';o.frequency.value=440*Math.pow(2,(note-69)/12);g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(amp,at+.08);g.gain.exponentialRampToValueAtTime(.001,at+dur);o.connect(g);g.connect(gain);o.start(at);o.stop(at+dur+.02)}
function playStep(){if(!enabled)return;let at=audioCtx.currentTime+.03;tone(melody[step%melody.length],at,.95,.15);if(step%4===0)tone([48,53,48,55][Math.floor(step/8)%4],at,2,.09);step++}
$('music').addEventListener('click',async()=>{try{if(!audioCtx){audioCtx=new (window.AudioContext||window.webkitAudioContext)();gain=audioCtx.createGain();gain.gain.value=.5;gain.connect(audioCtx.destination)}if(enabled){enabled=false;clearInterval(timer);await audioCtx.suspend()}else{await audioCtx.resume();enabled=true;playStep();timer=setInterval(playStep,620)}$('music').setAttribute('aria-pressed',String(enabled));$('music').setAttribute('aria-label',enabled?'Mute background music':'Play background music');$('music').querySelector('span').textContent=enabled?'Music on':'Music off'}catch(e){$('music').querySelector('span').textContent='Unavailable'}});
$('albumStatus').textContent='Wedding photos can be viewed on the online invitation when the album is available.';
$('share').addEventListener('click',async()=>{try{if(navigator.share){await navigator.share({title:'Sarath & Parvathy — Wedding Invitation',url:'https://aanya-arjun-wedding-demo-um2es.totaljuice64.chatgpt.site'});$('shareStatus').textContent=''}else{await navigator.clipboard.writeText('https://aanya-arjun-wedding-demo-um2es.totaljuice64.chatgpt.site');$('shareStatus').textContent='Invitation link copied.'}}catch(e){if(e.name!=='AbortError')$('shareStatus').textContent='Copy the invitation link from your browser address bar.'}});

// Scroll choreography: animate only visible layers, and respect reduced motion.
const media=window.matchMedia('(prefers-reduced-motion: reduce)');
const particles=document.querySelector('.date-particles');
const coarsePointer=matchMedia('(pointer: coarse)');
const particleFields=document.querySelectorAll('.petal-field,.event-particles');
if('IntersectionObserver' in window){
 const particleObserver=new IntersectionObserver(entries=>{
  for(const entry of entries)entry.target.classList.toggle('particles-visible',entry.isIntersecting);
 });
 for(const field of particleFields)particleObserver.observe(field);
 document.documentElement.classList.add('particles-observed');
}
for(const field of document.querySelectorAll('.petal-field')){
 const near=field.classList.contains('petal-near');
 const total=coarsePointer.matches?10:near?21:25;
 for(let i=0;i<total;i++){
  const el=document.createElement('i');
  const x=(i*37+11+(near?0:13))%100, duration=(near?11:17)+(i%7);
  el.style.cssText='--x:'+x+'%;--delay:-'+(i*1.37)+'s;--duration:'+duration+'s;--size:'+((near?6:2)+i%5*(near?2:1))+'px;--drift:'+((i%2?1:-1)*(16+i%4*13))+'px';
  if(!near&&i%3===0)el.classList.add('light-speck');
  field.appendChild(el);
 }
}
for(const field of document.querySelectorAll('.event-particles')){
 const total=coarsePointer.matches?8:18;
 for(let i=0;i<total;i++){
  const el=document.createElement('i');
  el.style.cssText='--ex:'+((i*31+7)%100)+'%;--ey:'+((i*19+9)%100)+'%;--es:'+(2+i%5*1.6)+'px;--ed:'+(6+i%5*1.5)+'s;--edelay:-'+(i*1.1)+'s;--edrift:'+((i%2?1:-1)*(9+i%4*8))+'px';
  field.appendChild(el);
 }
}
for(let i=0;i<26;i++){let el=document.createElement('i');let angle=(i/26)*Math.PI*2,dist=65+(i%5)*21;el.style.cssText='--dx:'+Math.round(Math.cos(angle)*dist)+'px;--dy:'+Math.round(Math.sin(angle)*dist)+'px;--rot:'+(i*31)+'deg;--delay:'+(i%6)*35+'ms;--size:'+(5+i%4*3)+'px';particles.appendChild(el)}
const layers=[...document.querySelectorAll('[data-parallax]')];
const revealItems=[...document.querySelectorAll('.section > .smallcaps,.section > h2,.section > p:not(.hint),.section > .ornament,.names > div,.countdown,.section > .secondary,.event,.event-content > h3,.event-content > p,.venue-card,.album-frame,footer > h2,footer > .ornament')];
const visibleLayers=new Set();let scheduled=false,observer,layerObserver;
function draw(){scheduled=false;if(media.matches)return;const vh=window.innerHeight;
 for(const el of visibleLayers){const parent=el.closest('.portrait-frame,section,article');if(!parent)continue;const r=parent.getBoundingClientRect();const factor=Number(el.dataset.parallax);const raw=parent.classList.contains('hero')?Math.max(0,-r.top)*factor:(vh/2-(r.top+r.height/2))*factor;
 const max=parent.classList.contains('portrait-frame')?Math.min(22,r.height*.09):parent.classList.contains('hero')?Math.min(48,r.height*.07):parent.classList.contains('event')?Math.min(65,r.height*.11):65;
 el.style.setProperty('--parallax-y',Math.max(-max,Math.min(max,raw)).toFixed(1)+'px');}
}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(draw)}}
function initMotion(){
 if(media.matches||!('IntersectionObserver' in window)){document.documentElement.classList.remove('motion-ready');layers.forEach(el=>el.style.removeProperty('--parallax-y'));return;}
 document.documentElement.classList.add('motion-ready');
 if(observer)observer.disconnect();if(layerObserver)layerObserver.disconnect();visibleLayers.clear();
 observer=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting){e.target.classList.add('in-view');observer.unobserve(e.target)}}},{threshold:.10,rootMargin:'0px 0px -3% 0px'});
 revealItems.forEach((el,i)=>{el.classList.add('reveal-item');el.style.setProperty('--reveal-delay',Math.min((i%3)*65,130)+'ms');if(!el.classList.contains('in-view'))observer.observe(el)});
 layerObserver=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting)visibleLayers.add(e.target);else visibleLayers.delete(e.target);}schedule()},{rootMargin:'160px'});
 layers.forEach(el=>layerObserver.observe(el));schedule();
}
initMotion();window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});media.addEventListener?.('change',initMotion);

// Independent depth layers for pointer, touch and device orientation.
(function interactiveDepth(){
 const root=document.documentElement,main=$('invite'),toggle=$('motionToggle'),label=$('motionLabel'),status=$('motionStatus');
 const touch=matchMedia('(pointer: coarse)'),fine=matchMedia('(any-pointer: fine)'),orientationAPI=window.DeviceOrientationEvent;
 const hasTilt=Boolean(orientationAPI&&touch.matches), needsPermission=hasTilt&&typeof orientationAPI.requestPermission==='function';
 let active=!media.matches,tiltActive=false,mode=hasTilt?'touch':'pointer',sensorTimer,baseline=null,targetX=0,targetY=0,currentX=0,currentY=0,frame=0,received=false,orientationHandler;
 const cap=(n,a,b)=>Math.max(a,Math.min(b,n));
 function announce(t){status.textContent=t}
 function ui(){
  root.classList.toggle('depth-enabled',active&&!media.matches);
  toggle.setAttribute('aria-pressed',String(active&&!media.matches));
  let name=media.matches?'Motion off':!active?'Motion off':tiltActive?'Tilt on':needsPermission?'Allow tilt':'Motion on';
  label.textContent=name;
  toggle.setAttribute('aria-label',name==='Allow tilt'?'Allow device tilt effects; image motion is already on':name==='Motion on'||name==='Tilt on'?'Turn off interactive motion':'Turn on interactive motion');
  toggle.title=hasTilt?'Image motion on automatically; tap to allow phone tilt if required':'Move your mouse for image depth; click to toggle';
 }
 function render(){
  frame=0;if(!active||media.matches){currentX=currentY=targetX=targetY=0}
  else{currentX+=(targetX-currentX)*.09;currentY+=(targetY-currentY)*.09}
  root.style.setProperty('--motion-x',currentX.toFixed(2)+'px');root.style.setProperty('--motion-y',currentY.toFixed(2)+'px');
  if(Math.abs(currentX-targetX)+Math.abs(currentY-targetY)>.08)frame=requestAnimationFrame(render);
 }
 function aim(x,y){if(!active||media.matches)return;targetX=cap(x,-18,18);targetY=cap(y,-12,12);if(!frame)frame=requestAnimationFrame(render)}
 function reset(){targetX=targetY=0;if(!frame)frame=requestAnimationFrame(render)}
 function pointer(e){
   if(!active||media.matches||tiltActive&&e.pointerType!=='mouse')return;
   if(e.pointerType==='touch'&&!e.isPrimary)return;
   const rect=main.getBoundingClientRect();let w=rect.width;const x=(e.clientX-rect.left-w/2)/Math.max(w/2,1);const y=(e.clientY-innerHeight/2)/Math.max(innerHeight/2,1);aim(cap(x,-1,1)*21,cap(y,-1,1)*15);
 }
 main.addEventListener('pointermove',pointer,{passive:true});main.addEventListener('pointerdown',pointer,{passive:true});main.addEventListener('pointerleave',()=>{if(!tiltActive)reset()},{passive:true});main.addEventListener('pointerup',e=>{if(e.pointerType==='touch'&&!tiltActive)reset()},{passive:true});main.addEventListener('pointercancel',()=>{if(!tiltActive)reset()},{passive:true});window.addEventListener('blur',reset);
 function stopSensor(){clearTimeout(sensorTimer);if(orientationHandler)window.removeEventListener('deviceorientation',orientationHandler);orientationHandler=null;tiltActive=false;baseline=null;received=false}
 function axes(event){if(!Number.isFinite(event.beta)||!Number.isFinite(event.gamma))return null;const angle=(screen.orientation?.angle??window.orientation??0)*Math.PI/180;const x=event.gamma,y=event.beta;return {x:x*Math.cos(angle)+y*Math.sin(angle),y:y*Math.cos(angle)-x*Math.sin(angle)}}
 async function startSensor(){
   if(!orientationAPI){mode='touch';announce('Tilt is not available on this device. Scroll or use pointer movement instead.');ui();return}
   try{if(typeof orientationAPI.requestPermission==='function'){let permission=await orientationAPI.requestPermission();if(permission!=='granted')throw Error('Permission declined')}
     stopSensor();active=true;mode='touch';received=false;label.textContent='Motion on';toggle.setAttribute('aria-label','Image motion on; checking device tilt');
     orientationHandler=e=>{const v=axes(e);if(!v)return;if(!received){received=true;tiltActive=true;mode='tilt';baseline=v;clearTimeout(sensorTimer);announce('Tilt motion enabled. Gently tilt your device.');ui()}
       aim(cap((v.x-baseline.x)/18,-1,1)*22,cap((v.y-baseline.y)/22,-1,1)*18);
     };window.addEventListener('deviceorientation',orientationHandler,{passive:true});
     sensorTimer=setTimeout(()=>{if(!received){stopSensor();mode='touch';announce('No motion sensor available. Scroll or move your finger for interactive effects.');ui()}},2500);
   }catch{stopSensor();mode='touch';announce('Tilt permission was not granted. Touch and scroll motion remain available.');ui()}
 }
 toggle.addEventListener('click',async()=>{if(media.matches){announce('Your device prefers reduced motion. To enable motion, update your device accessibility preferences.');return}
  if(needsPermission&&!tiltActive&&active){await startSensor();return}
  if(active){active=false;stopSensor();reset();announce('Interactive motion off.');ui();return}
  active=true;mode=hasTilt?'touch':'pointer';ui();if(hasTilt)await startSensor();else announce('Mouse image motion enabled.');
 });
 function recalibrate(){baseline=null;received=false;reset()}
 screen.orientation?.addEventListener?.('change',recalibrate);
 function reduced(){if(media.matches){active=false;stopSensor();reset()}else active=true;ui()}
 media.addEventListener?.('change',reduced);ui();if(active&&hasTilt&&!needsPermission)startSensor();
})();

// Optional project music: place music.mp4 beside index.html. Without it the original tune remains.
(()=>{const track=new Audio('music.mp4'),button=$('music');track.loop=true;let ready=false;track.addEventListener('canplay',()=>ready=true);track.addEventListener('error',()=>ready=false);button.addEventListener('click',async e=>{if(!ready||enabled)return;e.stopImmediatePropagation();try{if(track.paused)await track.play();else track.pause();const on=!track.paused;button.setAttribute('aria-pressed',String(on));button.setAttribute('aria-label',on?'Mute background music':'Play background music');button.querySelector('span').textContent=on?'Music on':'Music off'}catch{button.querySelector('span').textContent='Unavailable'}},true)})();
// Gallery settings are supplied by album-config.js in this folder.
(()=>{const s=document.createElement('script');s.src='album-config.js';s.onload=()=>{const m=String(window.albumDriveFolder||'').match(/(?:folders\/|[?&]id=)([-\w]+)/);if(!m)return;
const box=document.querySelector('.album-frame'),f=document.createElement('iframe');f.title='Wedding photo album';f.loading='lazy';f.src='https://drive.google.com/embeddedfolderview?id='+encodeURIComponent(m[1])+'#grid';box.replaceChildren(f);box.style.cssText='width:min(90vw,900px);max-width:900px;padding:0;overflow:hidden';f.style.cssText='display:block;width:100%;height:500px;border:0'};document.head.append(s)})();