(()=>{
'use strict';
const $=id=>document.getElementById(id),c=$('game').getContext('2d'),b=$('back').getContext('2d');
const footer=document.querySelector('footer'),bar=document.querySelector('.bar'),dialog=$('sheet');
const {abs,max,min,round,floor,hypot,sin,cos,PI}=Math,TAU=2*PI;
const clamp=(v,a=0,z=1)=>min(z,max(a,v)),rnd=()=>Math.random(),seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const stations={a:'shine',b:'smash',c:'kitchen',d:'workshop'};
const list=[
 ['Car Wash','a0','car'],['Tower Smash','b0','sand'],['Pancake Flip','c0','table'],['Wool Trim','a1','sheep'],['Watch Repair','d0','bay'],['Bubble Pop','b2','table'],
 ['Puppy Bath','a2','dog'],['Veggie Chop','c1','table'],['Ice Rescue','b1','bay'],['Camera Shine','d1','bay'],['Apple Pick','a6','apple'],['Cake Swirl','c2','table'],['Sand Slices','b3','sand'],
 ['Sneaker Scrub','a3','shoe'],['Screw Sort','d4','bay'],['Sushi Roll','c3','table'],['Fossil Dig','a5','fossil'],['Neon Circuit','d2','bay'],['Chop Shop','b4','sand'],['Dish Duty','a4','plate'],
 ['Dumpling Press','c4','table'],['Keycap Lab','d3','bay'],['Frosty Glass','a7','glass'],['Domino Run','b5','sand'],['Scoop Shop','c5','table'],['Safe Cracker','d5','bay']
].map(([name,mode,bg])=>({name,fn:stations[mode[0]],idx:+mode[1],bg}));
const localKey='pocket.pop.v1';
let saved={level:0,bank:0,best:0,mode:2,light:matchMedia('(prefers-reduced-motion: reduce)').matches,style:0,bought:[0],done:[]};
try{Object.assign(saved,JSON.parse(localStorage.getItem(localKey)||'{}'))}catch{}
const save=()=>{try{localStorage.setItem(localKey,JSON.stringify(saved))}catch{}};
let level=0,job,game,time=0,prev=0,hold=null,px=0,py=0,finish=0,progress=0,loading=true,bonus=0,earned=0,hits=0,chain=0,mult=1,peak=0,last=-99,glints=[],floats=[],gate=-10,pending=0,phase=0,roundNo=0,at=0,s=1,w=0,h=0,dpr=1,offsetX=0,offsetY=0,trial=false,session=0,stamp=0;
const cache=new Map();
const getImage=name=>cache.get(name);
function preload(name){
 let im=getImage(name);
 if(im?.complete&&im.naturalWidth)return Promise.resolve(im);
 if(!im){im=new Image();im.src=name+'.webp';cache.set(name,im)}
 return im.decode().then(()=>im).catch(()=>{if(im.naturalWidth)return im;cache.delete(name);throw Error('image '+name)})
}
const icons=seq(9,i=>'i'+i);
const phoneWide=matchMedia('(orientation:landscape) and (max-height:560px) and (min-aspect-ratio: 7/5)');
const phoneTall=matchMedia('(orientation:portrait) and (max-width:640px)');
let soundCtx,buffer,mainBus,decode,quiet=0,raw=fetch('pops.wav').then(r=>r.arrayBuffer()).catch(()=>null);
function audioOn(){
 try{
  if(!soundCtx||soundCtx.state==='closed'){
   if(soundCtx){buffer=null;decode=null}
   soundCtx=new (window.AudioContext||window.webkitAudioContext)();
   let compressor=soundCtx.createDynamicsCompressor();compressor.threshold.value=-14;compressor.ratio.value=5;
   mainBus=soundCtx.createGain();mainBus.gain.value=.74;mainBus.connect(compressor);compressor.connect(soundCtx.destination)
  }
  if(soundCtx.state!=='running')soundCtx.resume().catch(()=>{});
  if(!decode)decode=raw.then(v=>v||fetch('pops.wav').then(r=>r.arrayBuffer())).then(v=>soundCtx.decodeAudioData(v.slice(0))).then(v=>buffer=v).catch(()=>{decode=null})
 }catch{}
}
function play(i,x=200,gain=.76,force=false){
 if(!soundCtx||(!force&&(!saved.mode||i>=80&&saved.mode===1))||!cues[i])return;
 if(!buffer){let request=performance.now();decode?.then(()=>{if(buffer&&performance.now()-request<500)play(i,x,gain,force)});return}
 let src=soundCtx.createBufferSource(),vol=soundCtx.createGain();src.buffer=buffer;vol.gain.value=gain;
 src.connect(vol);
 if(soundCtx.createStereoPanner){
  let pan=soundCtx.createStereoPanner();pan.pan.value=clamp((x-200)/370,-.55,.55);vol.connect(pan);pan.connect(mainBus)
 }else vol.connect(mainBus);
 const [start,d]=cues[i];src.start(0,start,d)
}
const bounds=[0,14,28,41,54,67,80],families=['Water','Bubbles & squishes','Brushing & rubbing','Tapping','Crunching','Metal clicks'];
let rot=[0,0,0,0,0,0],lastWhoosh=-1;
function sfx(id,x=200){
 if(id>=80){
  if(id===81){if(time-lastWhoosh<.27)return;lastWhoosh=time}
  play(id,x,.5);return
 }
 let now=performance.now();if(now<quiet)return;
 let k=bounds.findIndex((v,i)=>id>=v&&id<bounds[i+1]);if(k<0)return;
 let base=bounds[k],n=bounds[k+1]-base,step=rot[k]++,i=base+(id-base+step*5)%n;
 // Keep long strokes and quick pops matched to the current tool.
 
 if(job.fn==='smash'&&job.idx===2)i=[14,18,19,20,21,22,27][hits%7];
 if(job.fn==='rush')i=[19,22,27,14,20,21][hits%6];
 if(job.fn==='shine'&&job.idx===1&&phase===0)i=[31,33,35,34,33][hits%5];
 if(job.bg==='car'){
  const matches=[[14,18,31,15,16,20,32,24,28,1,17,34],[5,6,7,8,11,13,2,12,9,0,10],[35,36,37,38,39,40,19,21,22,27]];
  i=matches[phase][hits%matches[phase].length]
 }
 quiet=now+clamp(cues[i][1]*420,69,213);
 play(i,x,k===2?.61:.76);
 if(job.fn==='smash'&&job.idx===0&&hits%6===1)play(86+(floor(hits/6)%4),x,.6);
 if(job.fn==='kitchen'&&[0,1,4].includes(job.idx)&&hits%4===0)play(90+floor(hits/4)%4,x,.45)
}
function background(){
 b.setTransform(1,0,0,1,0,0);b.clearRect(0,0,b.canvas.width,b.canvas.height);
 if(!job||loading)return;
 const pic=getImage(job.bg),scene=job.fn==='shine',car=job.bg==='car',wide=w>s*401;
 const bg=wide&&car?'beach':job.bg;
 const wings=scene&&wide&&!car;
 // Draw only the outside edges behind a tall painting on a wide screen.
 if(wings){
  const g=$('wings'),ctx=g.getContext('2d');
  g.width=800;g.height=540;
  for(let i=0;i<2;i++)ctx.drawImage(pic,i?pic.width*.916:0,0,pic.width*.084,pic.height,400*i,0,400,540)
 }
 $('wings').hidden=!wings;
 $('world').hidden=wings;
 $('world').style.backgroundImage='url("'+bg+'.webp")';
 if(!scene)return;
 b.setTransform(s*dpr,0,0,s*dpr,offsetX*dpr,offsetY*dpr);
 const top=-offsetY/s,ratio=pic.naturalHeight/600;
 b.save();
 if(wide&&car){
  b.save();b.translate(205,310);b.scale(183,37);
  let shade=b.createRadialGradient(0,0,0,0,0,1);
  shade.addColorStop(0,'#022740ce');shade.addColorStop(.68,'#00355391');shade.addColorStop(1,'#00355200');b.fillStyle=shade;b.fillRect(-1,-1,2,2);b.restore();
  b.translate(0,-90);b.clip(new Path2D('M13 365 Q12 355 20 353 L24 330 Q16 301 39 292 L56 285 Q65 272 95 262 L91 250 Q91 239 102 242 Q123 198 144 191 Q167 172 236 177 Q288 178 311 195 Q337 207 355 269 Q375 286 383 321 Q390 337 381 345 Q377 395 344 391 Q324 391 320 371 L266 385 Q263 430 232 430 L214 428 Q196 426 190 398 L91 397 Q82 417 48 411 Q30 410 25 377 Q13 375 13 365 Z')); b.translate(0,90);
 }
 b.drawImage(pic,0,110*ratio,pic.naturalWidth,380*ratio,0,20,400,380);
 b.drawImage(pic,0,0,pic.naturalWidth,110*ratio,0,top-.1,400,20.2-top);
 b.drawImage(pic,0,490*ratio,pic.naturalWidth,110*ratio,0,399.9,400,20.2-top);
 b.restore();
 if(wide&&!car){
  b.globalCompositeOperation='destination-in';
  let fade=b.createLinearGradient(0,0,400,0);
  const edge=.045;
  for(let [a,v] of [[0,0],[edge,1],[1-edge,1],[1,0]])fade.addColorStop(a,'rgba(0,0,0,'+v+')');
  b.fillStyle=fade;b.fillRect(0,top,400,420-2*top);
  b.globalCompositeOperation='source-over'
 }
}
function resize(){
 w=$('play').clientWidth;h=$('play').clientHeight;const car=job?.bg==='car';
 s=min(w/400,h/(car?610:732));
 // Reserve two slim side rails for controls when a phone is turned sideways.
 if(phoneWide.matches){
  const reserve=clamp(w*.228,119,206);
  s=min((w-2*reserve)/400,(h-14)/(car?313:428));
 }else if(phoneTall.matches&&!car){
  const head=document.querySelector('header').getBoundingClientRect().bottom;
  const safeBottom=parseFloat(getComputedStyle($('play')).paddingBottom)||0;
  // Size around the real screen, including a visible browser toolbar or notch.
  const topSpace=head+clamp(w*.25,70,105);
  const footSpace=safeBottom+clamp(w*.24,68,98);
  s=min(w/400,(h-topSpace-footSpace)/420);
  s=max(s,min(w/400,h/680));
 }
 dpr=min(devicePixelRatio||1,2.25,2160/max(w,h));offsetX=(w-400*s)/2;offsetY=(h-420*s)/2;
 if(phoneTall.matches&&!car){
   offsetY+=clamp((document.querySelector('header').getBoundingClientRect().top-16)*.56+12,0,35);
   offsetY=min(offsetY,h-420*s-72);
 }
 $('play').style.setProperty('--surface-top',offsetY+'px');
 $('play').style.setProperty('--surface-bottom',(h-offsetY-420*s)+'px');
 for(let el of [c.canvas,b.canvas]){el.width=round(w*dpr);el.height=round(h*dpr)}
 background();if(game&&dialog.open&&!loading)draw(0)
}
function hint(str){
 $('hint').textContent=str;$('hint').classList.toggle('long',str.length>23)
}
function changeTool(n){
 phase=n;if(job.bg!=='car')return;
 $('tools').innerHTML=seq(3,i=>'<div class="disc '+(i===n?'active':i<n?'done':'next')+'"><img alt="" src="i'+(i<n?8:i+3)+'.webp"></div>').join('')
}
function pulse(el){if(saved.light)return;el.getAnimations().forEach(x=>x.cancel());el.animate([{scale:1},{scale:1.13},{scale:1}],{duration:235})}
function update(){
 let percent=progress>=1?100:floor(progress*100);$('fill').style.width=percent+'%';$('pct').textContent=percent+'%';bar.setAttribute('aria-valuenow',percent);
 $('coins').textContent=(saved.bank+(finish?0:earned)).toLocaleString('en-US')
}
const palettes=[['#fff984','#fff','#5efbff'],['#ff5cb8','#fff0be','#ff9e8c'],['#b194ff','#ffffff','#61fff6'],['#ffe758','#ffaf21','#fffdd3'],['#f95787','#85fbbb','#72e6ff','#ffd745']];
function burst(x,y,n,strong=false){
 if(saved.light)n=Math.ceil(n/4);
 const colors=palettes[saved.style];
 for(let i=0;i<n&&glints.length<112;i++){
  let a=rnd()*TAU,k=strong?180+rnd()*320:40+rnd()*105;
  glints.push({x,y,vx:k*cos(a),vy:k*sin(a)-(strong?180:67),t:time,life:(strong?1.35:.53)+rnd()*.2,r:(strong?6:3)+rnd()*5,col:colors[floor(rnd()*colors.length)],style:saved.style,twist:rnd()*5})
 }
}
function hit(x,y,p,id){
 if(finish||p<=progress||!Number.isFinite(p))return;
 x=clamp(x,12,388);y=clamp(y,12,408);hits++;sfx(id,x);
 chain=time-last<2.2?chain+1:1;last=time;peak=max(peak,chain);
 const old=mult;mult=min(5,1+floor(chain/5));
 const next=min(1,p);bonus+=(next-progress)*(mult-1)*24;progress=next;
 let before=earned;earned=floor(24*progress+bonus);
 if(chain>=3){
  $('combo').textContent=chain+' chain'+(mult>1?'  ×'+mult:'');$('combo').hidden=false;
  if(old<mult){play(80,x,.34);pulse($('combo'));burst(x,y,17)}
 }
 if(time-gate>.065){
  gate=time;burst(x,y,4);
  if(earned>before&&time-stamp>.41){
   floats.push({x,y,t:time,n:earned-pending});pending=earned;stamp=time;pulse($('cash'))
  }
 }
 if(progress===1){
  finish=time||.001;hold=null;earned+=76+roundNo*15;
  saved.bank+=earned;saved.best=max(saved.best,peak);
  if(!saved.done.includes(level))saved.done.push(level);
  if(!trial&&!isRush)saved.level=min(104,level+1);
  save();play(83,x,.82);burst(200,201,66,true);
  $('combo').hidden=true;footer.hidden=true;$('win').hidden=false;
  $('win').innerHTML='<img src="i1.webp" alt=""> +'+earned+' <img src="i0.webp" alt="">';
 }
 update()
}
const api={hint,stage:changeTool,hit,sfx,image:getImage};
let isRush=false,holdClock=0;
async function start(n,asTrial=false,extra=false){
 isRush=extra;
 const turn=++session;trial=asTrial;level=n;at=n%26;roundNo=floor(n/26);job=extra?{fn:'rush',name:'Coin Rush',idx:at,bg:'beach'}:list[at];game=null;hold=null;loading=true;
 dialog.close();$('win').hidden=true;$('combo').hidden=true;footer.hidden=false;$('tools').innerHTML='';
 $('play').classList.toggle('fullboard',job.fn!=='shine');footer.classList.toggle('simple',job.bg!=='car');$('title').textContent=job.name;document.title='Pocket Pop • '+job.name;
 $('number').textContent=extra?'Bonus':asTrial?'Free play':'Level '+(level+1);
 $('play').classList.toggle('washing',job.bg==='car');resize();
 phase=hits=progress=bonus=earned=peak=chain=time=finish=pending=quiet=0;stamp=-1;mult=1;glints=[];floats=[];gate=last=lastWhoosh=-99;prev=0;
 update();hint('');$('loading').hidden=true;
 let delay=setTimeout(()=>{if(loading&&session===turn)$('loading').hidden=false},360);
 try{
  await Promise.all([...icons,job.bg,...(job.bg==='car'?['mud',...(w>s*401?['beach']:[])]:[])].map(preload));
  if(session!==turn)return;
  loading=false;game=window[job.fn](job.idx,roundNo,api);background();draw(0);
  if(!saved.light)$('title').animate([{transform:'scale(.86)',opacity:.78},{transform:'scale(1.07)'},{transform:'scale(1)',opacity:1}],{duration:355});
  let next=list[(at+1)%26].bg;
  // Keep the two newest full-size scenes. Mobile Safari can discard the rest.
  for(const key of cache.keys())if(!icons.includes(key)&&key!==job.bg&&key!==next&&!(job.bg==='car'&&key==='mud'))cache.delete(key);
  if(!navigator.connection?.saveData)preload(next).catch(()=>{});
 }catch(e){if(session===turn){loading=true;show('Try again','<p>This activity could not load. Check your connection and try again.</p>'+button('Retry','retry','prime'))}console.error(e)}
 finally{clearTimeout(delay);if(turn===session)$('loading').hidden=true}
}
function sparkle(x,y,r,col){
 c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r*.8,y);c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r*.8,y);c.quadraticCurveTo(x,y,x,y-r);c.fillStyle=col;c.fill()
}
function drawFx(){
 for(let a of glints){
  let age=time-a.t,q=age/a.life;if(q>=1)continue;
  let x=a.x+a.vx*age,y=a.y+a.vy*age+182*age*age,r=a.r*(1-q);
  c.save();c.translate(x,y);c.rotate(age*5+a.twist);c.globalAlpha=clamp((1-q)*3);
  if(a.style===4){c.fillStyle=a.col;c.fillRect(-r,-r*.5,r*2,r)}
  else if(a.style===1){c.fillStyle=a.col;c.beginPath();c.moveTo(0,r);c.bezierCurveTo(-r*2,-r,0,-r*1.5,0,-r*.5);c.bezierCurveTo(0,-r*1.5,2*r,-r,0,r);c.fill()}
  else if(a.style===2){c.strokeStyle=a.col;c.lineWidth=1.7;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();sparkle(0,0,r*.55,'#fff')}
  else if(a.style===3)c.drawImage(getImage('i1'),-r,-r,r*2,r*2);
  else sparkle(0,0,r,a.col);c.restore()
 }
 glints=glints.filter(a=>time-a.t<a.life);
 for(let a of floats){
  let q=(time-a.t)/.86;if(q>=1)continue;
  let x=clamp(a.x,40,354),y=a.y-23-59*q;
  c.save();c.globalAlpha=clamp((1-q)*4);c.drawImage(getImage('i0'),x-23,y-16,24,24);c.font='700 19px Pop, sans-serif';c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#814010';c.fillStyle='#fff9ba';c.strokeText('+'+a.n,x+1,y+3);c.fillText('+'+a.n,x+1,y+3);c.restore()
 }
 floats=floats.filter(v=>time-v.t<.86)
}
function bubbles(){
 let width=w/s,left=-offsetX/s;
 for(let i=0;i<min(28,width/40);i++){
  let x=left+((i*193+53)%width)+sin(time*.9+i)*11,y=510-(i*137+time*(9+i%9))%625;
  if(x>64&&x<336&&y>8&&y<380)continue;
  let r=5+i%5*3.5,gr=c.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(.48,'#fff0');gr.addColorStop(.86,'#bbf9ff55');gr.addColorStop(.95,'#ffdcfaa1');gr.addColorStop(1,'#fff');
  c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=gr;c.fill();
  c.beginPath();c.arc(x,y,r*.76,3.61,4.6);c.strokeStyle='#fff';c.lineWidth=r*.14;c.stroke()
 }
}
function guide(){
 let q=saved.light?.55:(sin(time*2.55-.5)+1)/2;
 let x=126+q*122,y=228-q*33+6*sin(q*TAU);
 c.save();c.lineCap='round';c.lineWidth=7;c.strokeStyle='#ffffffc9';c.beginPath();
 for(let j=0;j<=24;j++){let u=j/24;c.lineTo(126+u*122,228-u*33+6*sin(u*TAU))}c.stroke();
 c.shadowColor='#12354488';c.shadowBlur=7;c.shadowOffsetY=4;c.drawImage(getImage('i6'),x-14,y-11,77,77);c.restore()
}
function draw(dt){
 if(!game||loading)return;
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,c.canvas.width,c.canvas.height);
 c.setTransform(s*dpr,0,0,s*dpr,offsetX*dpr,offsetY*dpr);c.save();c.lineCap=c.lineJoin='round';
 game.draw(c,time,dt);c.restore();
 if((job.bg==='car'||isRush)&&!saved.light)bubbles();
 if(job.bg==='car'&&!hits&&hold===null)guide();
 drawFx()
}
function loop(now){
 let idle=hold===null&&time-last>2.2&&!finish&&job?.fn==='shine'&&job?.bg!=='apple';
 if(prev&&now-prev<(idle?39:14)){requestAnimationFrame(loop);return}
 let dt=prev?clamp((now-prev)*.001,0,.24):0;prev=now;
 if(!loading&&!dialog.open&&!document.hidden){
  time+=dt;
  const wall=performance.now();
  let step=hold!==null&&usesHold()?clamp((wall-holdClock)*.001,0,1.2):min(dt,.05);
  holdClock=wall;draw(step);
  if(time-last>2.2&&!$('combo').hidden)$('combo').hidden=true;
  if(finish&&time-finish>1.58){
   if(trial)trialDone();
   else if(!isRush&&(at+1)%4===0)start(level,false,true);
   else if(saved.level===104)finale();
   else if(saved.level%26===0)roundDone();
   else start(saved.level)
  }
 }
 requestAnimationFrame(loop)
}
function pos(e){px=(e.clientX-offsetX)/s;py=(e.clientY-offsetY)/s}
// On a quick flick iOS may deliver only the first and last coordinates.
function travel(e){
 const x=px,y=py;
 pos(e);
 const distance=hypot(px-x,py-y);
 if(distance<.25)return;
 const trace=job.fn==='workshop'&&[1,2,3].includes(job.idx);
 const samples=trace?min(96,Math.ceil(distance/11)):1;
 for(let i=1;i<=samples&&!finish;i++)game.move(x+(px-x)*i/samples,y+(py-y)*i/samples)
}
function usesHold(){return (job.fn==='workshop'&&(job.idx===0||job.idx===2))||(job.fn==='kitchen'&&job.idx===0)}
const surface=$('game');
surface.addEventListener('pointerdown',e=>{
 if(hold!==null||loading||finish||dialog.open)return;
 audioOn();holdClock=performance.now();hold=e.pointerId;
 try{surface.setPointerCapture(hold)}catch{}
 pos(e);game.down(px,py)
});
surface.addEventListener('pointermove',e=>{
 if(hold!==e.pointerId||finish||loading)return;
 for(const p of (e.getCoalescedEvents?.()||[])){if(!finish)travel(p)}
 if(!finish)travel(e)
});
function release(e){
 if(hold==null||e&&hold!==e.pointerId)return;
 if(e&&e.type==='pointerup'){
  travel(e);
  if(usesHold()&&!loading&&!finish){let extra=clamp((performance.now()-holdClock)*.001,0,1.2);if(extra>.002)draw(extra)}
 }
 hold=null;if(!loading&&!finish)game.up(px,py)
}
for(const ev of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(ev,release);
surface.oncontextmenu=e=>e.preventDefault();
window.addEventListener('blur',()=>release());
let sizing;
function fit(){
 cancelAnimationFrame(sizing);sizing=requestAnimationFrame(()=>{
  if(hold!==null)release();
  resize();
 });
}
window.addEventListener('resize',fit);
window.visualViewport?.addEventListener('resize',fit);
window.addEventListener('pageshow',fit);
document.addEventListener('visibilitychange',()=>{release();prev=0;if(document.hidden)soundCtx?.suspend().catch(()=>{});else if(soundCtx)soundCtx.resume().catch(()=>{})});
const button=(label,action,more='')=>'<button class="wide '+more+'" data-do="'+action+'">'+label+'</button>';
const money=n=>'<span class="money"><img src="i0.webp" alt="Coins">'+n.toLocaleString('en-US')+'</span>';
let pickerRound=0;
function show(title,body,close=true){
 release();
 $('panel').innerHTML='<div class="paneltop"><h2>'+title+'</h2>'+(close?'<button class="close" data-do="close" aria-label="Close">×</button>':'')+'</div>'+body;
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0
}
const modes=['Off','ASMR only','All sounds'];
function pause(){
 show('Pocket Pop','<p>'+saved.done.length+' of 104 levels cleared · Best chain '+max(saved.best,peak)+'</p><p>Chain five moves to double your action coins. Keep going for up to 5×.</p>'+
 button('Sound <b>'+modes[saved.mode]+'</b>','sound')+
 button('Effects <b>'+(saved.light?'Reduced':'Full')+'</b>','effect')+
 button('Choose an activity','choose')+button('Listen to 80 sounds','samples')+
 button('Coin shop '+money(saved.bank),'shop')+
 (trial?button('Back to the campaign','campaign'):'')+
 button('Resume','close','prime'))
}
function shop(){
 const styles=['Sparkles','Candy hearts','Pearl bubbles','Gold stars','Confetti'],costs=[0,115,500,1550,3300];
 show('Coin shop','<p>Spend coins on a new trail for every activity.</p>'+money(saved.bank)+(earned&&!finish?'<p>Finish this job to bank '+earned+' more.</p>':'')+styles.map((v,i)=>{
  let owned=saved.bought.includes(i),chosen=saved.style===i;
  return '<button '+(!owned&&saved.bank<costs[i]?'disabled':'')+' data-do="style'+i+'" class="wide">'+v+(chosen?'<b>In use</b>':owned?'<b>Use</b>':money(costs[i]))+'</button>'
 }).join('')+button('Done','close','prime'))
}
function sampleMenu(){
 show('Sound shelf','<p>Tap any sound to listen, even when game audio is off.</p>'+families.map((name,k)=>'<h3>'+name+'</h3><div class="sounds">'+seq(bounds[k+1]-bounds[k],j=>'<button class="sample" aria-label="'+name+' '+(j+1)+'" data-do="cue'+(bounds[k]+j)+'">'+(j+1)+'</button>').join('')+'</div>').join('')+button('Settings','pause','prime'))
}

function previewImg(it,i){
 if(it.fn==='shine')return '<img class="scene" alt="" src="'+it.bg+'.webp">';
 return '<img alt="" src="thumb'+i+'.webp" loading="lazy">'
}
function select(){
 show('Free play','<p>Try any job. Your campaign stays on level '+min(104,saved.level+1)+'.</p><div class="row">'+seq(4,i=>'<button data-do="round'+i+'" class="tab '+(pickerRound===i?'selected':'')+'">Set '+(i+1)+'</button>').join('')+'</div><div class="grid">'+list.map((it,i)=>'<button class="job" data-do="job'+i+'">'+previewImg(it,i)+'<span>'+it.name+(saved.done.includes(pickerRound*26+i)?' ✓':'')+'</span></button>').join('')+'</div>'+button('Campaign','campaign','prime'))
}
function paySummary(){
 return '<img class="bigicon" src="i7.webp" alt="">'+money(earned)+'<p>Best chain this job · '+peak+'</p>'
}
function trialDone(){show('Job done!',paySummary()+button('Play it again','retry')+button('Choose another','choose')+button('Back to campaign','campaign','prime'),false)}
function roundDone(){
 play(84);show('Set '+(roundNo+1)+' complete!',paySummary()+'<p>You finished 26 jobs. A fresh set of layouts, colors and challenges is ready.</p>'+button('Coin shop','shop')+button('Play set '+(roundNo+2),'campaign','prime'),false)
}
function finale(){
 play(85);show('All 104 levels clear!','<img class="bigicon" src="i7.webp" alt="Trophy">'+money(saved.bank)+'<p>Your longest chain was '+saved.best+'. All four sets are yours to replay.</p>'+button('Choose a job','choose')+button('Start a victory lap','again','prime'),false)
}
function campaign(){
 if(saved.level>=104){finale();return}
 if(!trial&&!isRush&&level===saved.level&&!loading&&!finish)dialog.close();
 else start(saved.level)
}
$('pause').onclick=()=>{audioOn();if(!finish){play(82);pause()}};
$('level').onclick=()=>{audioOn();if(!finish){pickerRound=roundNo;play(82);select()}};
$('cash').onclick=()=>{audioOn();if(!finish){play(80,200,.35);shop()}};
dialog.addEventListener('click',e=>{
 let el=e.target.closest('[data-do]');if(!el)return;
 audioOn();let v=el.dataset.do;
 if(v.startsWith('cue')){
  play(+v.slice(3),200,.85,true);el.classList.add('play');setTimeout(()=>el.classList.remove('play'),470);return
 }
 if(!['sound','retry','campaign'].includes(v))play(82,200,.5);
 if(v==='close')dialog.close();
 if(v==='campaign')campaign();
 if(v==='again'){saved.level=0;save();start(0)}
 if(v==='retry')start(level,trial,isRush);
 if(v==='sound'){saved.mode=(saved.mode+2)%3;save();if(saved.mode)play(14);el.querySelector('b').textContent=modes[saved.mode]}
 if(v==='effect'){saved.light=!saved.light;save();el.querySelector('b').textContent=saved.light?'Reduced':'Full'}
 if(v==='pause')pause();
 if(v==='choose'){pickerRound=roundNo;select()}
 if(v==='samples')sampleMenu();
 if(v==='shop')shop();
 if(v.startsWith('round')){pickerRound=+v.slice(5);select()}
 if(v.startsWith('job'))start(pickerRound*26+(+v.slice(3)),true);
 if(v.startsWith('style')){
   let n=+v.slice(5),cost=[0,115,500,1550,3300][n];
   if(!saved.bought.includes(n)){if(saved.bank<cost)return;saved.bank-=cost;saved.bought.push(n);play(80)}
   saved.style=n;save();update();shop()
 }
});
window.addEventListener('keydown',e=>{if(e.code==='Escape'&&!dialog.open&&!loading&&!finish){e.preventDefault();pause()}});
resize();start(min(103,saved.level));if(saved.level>=104)finale();requestAnimationFrame(loop)
})();
