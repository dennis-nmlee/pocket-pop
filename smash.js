/* Pocket Pop • demolition, ice, bubbles, sand, logs and dominoes */
(()=>{
'use strict';
const TAU=Math.PI*2, {sin,cos,min,max,abs,round,floor,sqrt}=Math;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
const mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>1-(1-clamp(t))**3;
const dist=(a,b,x,y)=>Math.hypot(a-x,b-y);
function rand(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function artist(c){
 const paint=(fill,stroke,w=1)=>{if(fill){c.fillStyle=fill;c.fill()}if(stroke&&w>0){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}};
 const oval=(x,y,rx,ry,f,s,w,r=0)=>{c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),r,0,TAU);paint(f,s,w)};
 const dot=(x,y,r,...a)=>oval(x,y,r,r,...a);
 const box=(x,y,w,h,r,...a)=>{c.beginPath();c.roundRect(x,y,w,h,Math.max(0,Math.min(r,w*.5,h*.5)));paint(...a)};
 const path=(a,close)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);if(close)c.closePath()};
 const poly=(a,...args)=>{path(a,true);paint(...args)};
 const line=(a,s,w=1)=>{path(a,false);paint(null,s,w)};
 const blend=(g,colors)=>{colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const grad=(x,y,z,u,...a)=>blend(c.createLinearGradient(x,y,z,u),a);
 const rad=(x,y,r,...a)=>blend(c.createRadialGradient(x,y,0,x,y,r),a);
 const shine=(x,y,r,fill='#fff')=>{c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r*.77,y);c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r*.77,y);c.quadraticCurveTo(x,y,x,y-r);c.fillStyle=fill;c.fill()};
 const local=(x,y,r=0,s=1,sy=s)=>{c.save();c.translate(x,y);if(r)c.rotate(r);if(s!==1||sy!==1)c.scale(s,sy)};
 const end=()=>c.restore();
 const shade=(x,y,w,h,alpha=.3)=>{local(x,y,0,w,h);dot(0,0,1,rad(0,0,1,'rgba(28,48,80,'+alpha+')','rgba(31,53,85,'+alpha*.55+')','#14233400'));end()};
 return {c,oval,dot,box,poly,line,grad,rad,shine,local,end,shade};
}
window.smash=function(index,level,api){
 let art,time=0,dt=0,pressed=false,px=0,py=0,lastX,lastY,completed=false,n=0,total=1,shards=[];
 const R=rand(601+level*743+index),say=api.hint;
 function hit(x,y,id,amount=1){
  if(completed)return;
  n+=amount;completed=n>=total;
  api.hit(clamp(x,10,390),clamp(y,10,410),min(n/total,1),id);
 }
 function spray(x,y,colors,count,size=6,force=1){
  for(let i=0;i<count;i++)shards.push({x,y,w:(.5+R())*size,vx:(R()-.5)*340*force,vy:(-75-R()*175)*force,rot:R()*8,vr:R()*18-9,t:0,col:colors[floor(R()*colors.length)]});
  if(shards.length>160)shards.splice(0,shards.length-160);
 }
 const mode=[tower,ice,bubbles,sand,logs,dominoes][index]();
 function pointer(action,x,y){
  if(completed)return;
  if(action===0)pressed=true;
  else if(!pressed)return;
  if(Number.isFinite(x)&&Number.isFinite(y)){px=x;py=y}
  if(action===2)pressed=false;
  if(action===0){lastX=px;lastY=py}
  mode.touch(action,px,py);
  lastX=px;lastY=py;
 }
 return {draw(c,t,d){
  time=t;dt=d;if(!art||art.c!==c)art=artist(c);
  c.save();c.lineJoin=c.lineCap='round';
  mode.draw(art);
  if(shards.length){
   for(const p of shards){
    p.x+=p.vx*d;p.y+=p.vy*d;p.vy+=740*d;p.rot+=p.vr*d;p.t+=d;
    if(p.y>413||p.x<3||p.x>397)continue;
    art.local(p.x,p.y,p.rot,p.w*clamp((.66-p.t)*4));
    art.poly([-.7,-.3,.68,-.54,.25,.54,-.5,.33],p.col);art.poly([-.7,-.3,.68,-.54,-.32,.08],'#fff7');art.end();
   }
   shards=shards.filter(p=>p.t<.66&&p.y<420);
  }
  c.restore();
 },down:(x,y)=>pointer(0,x,y),move:(x,y)=>pointer(1,x,y),up:(x,y)=>pointer(2,x,y)};
 function tower(){
  const stages=2,rows=7+min(2,level),w=35,h=rows===9?27:31,s=.34;
  const schemes=[['#fff3ca','#f9b95d','#d87854','#f96a51'],['#b8f9ff','#7db9ff','#5368b9','#349698'],['#ffe8ef','#ff9bb8','#c15c8c','#f55a75'],['#dbffde','#6ed9b6','#31948d','#238580']];
  let stage=0,cols,colors,lock=0,next=0,spawn=-1,smoke=[],heap=[],shake=0,chain=null;
  total=stages*8*rows;say('Tap or drag to knock it down');
  function reset(){
   colors=schemes[(stage+level)%4];
   cols=Array.from({length:8},(_,i)=>({x:200+(i-3.5)*w,i,tiles:Array.from({length:rows},(_,j)=>({y:j*h,r:j,lit:R()<.21}))}));
  }
  reset();
  function blast(x,y,hold=false,auto=false){
   if(completed||next||time-spawn<.4)return;
   let best=hold?56:42,which;
   if(cols.every(b=>b.tiles.length===rows)&&y<348-h*(rows-.5)&&x>=60&&x<=340&&y>348-h*(rows-.5)-110)y=348-h*(rows-1)-abs(x-200)*s;
   for(let col of cols)for(let k=0;k<col.tiles.length;k++){
    let b=col.tiles[k],cy=348-b.y-abs(col.x-200)*s;
    let d=dist(x,y,col.x,cy);
    if(d<best){best=d;which={col,k,cy}}
   }
   if(!which)return;
   if(!auto){
    api.stroke?.(17,x);
    if(time<lock)return;
   }
   let {col,k,cy}=which;
   col.tiles.splice(k,1);lock=time+.083;shake=.17;
   hit(col.x,cy,54+(n+level)%6);
   spray(col.x,cy,[...colors,'#ccf5ff','#597c92'],10,8);
   for(let i=0;i<5;i++)smoke.push({x:col.x+R()*42-21,y:cy+R()*16-8,t:time,v:R()});
   heap.push({x:col.x-16+R()*32,y:366-abs(col.x-200)*s+R()*10,col:colors[floor(R()*3)],r:R()});
   if(!auto&&n%10===0&&cols.some(a=>a.tiles.length)){
    let candidates=cols.filter(a=>a.tiles.length).sort((a,b)=>abs(col.i-a.i)-abs(col.i-b.i));
    chain={targets:candidates.slice(0,3),at:time+.08};
   }
   if(!completed&&cols.every(a=>!a.tiles.length)){next=time+.65;chain=null}
  }
  return {touch(a,x,y){if(a!==2)blast(x,y)},draw({c,oval,box,poly,line,grad,rad,shine,local,end,shade}){
    if(next&&time>=next){next=0;stage++;reset();spawn=time;heap=[]}
    if(chain&&time>=chain.at){
     const col=chain.targets.shift();chain.at=time+.072;
     if(!chain.targets.length)chain=null;
     if(col.tiles.length)blast(col.x,348-col.tiles[0].y-abs(col.x-200)*s,true,true);
    }else if(pressed)blast(px,py,true);
    shake=max(0,shake-dt);
    local(200+shake*10*sin(time*109),215+shake*7*cos(time*183));c.translate(-200,-215);
    shade(205,355,184,51);
    poly([14,312,200,253,386,312,386,323,200,404,14,323],'#537186');
    poly([14,312,200,253,386,312,200,393],grad(200,260,200,398,'#81a5b6','#cde5e9'),'#fafbef',2);
    line([22,313,200,389,378,313],'#839bad',10);c.setLineDash([12,10]);line([22,313,200,389,378,313],'#fff5c9',2);c.setLineDash([]);
    for(const side of [-1,1]){
     for(let k=0;k<2;k++){
      let x=200+side*(166-5*k),y=312-24*k;
      shade(x,y,18,6);box(x-3,y-25,6,26,2,'#9b6442');
      oval(x,y-30,13,22,rad(x-5,y-37,28,'#e0fa80','#74cb65','#22968c'));
      oval(x-5,y-40,2.4,5,'#fff8');
     }
    }
    for(const b of heap){
     local(b.x,b.y,b.r*.8-.4);box(-7,-5,14,8,1,b.col,'#586b7655');line([-6,-4,6,-4],'#fff9',1.4);end()
    }
    const lift=(1-ease((time-spawn)/.42))*-24;
    local(0,lift);c.globalAlpha=ease((time-spawn)/.42);
    for(let i of [0,7,1,6,2,5,3,4]){
     let col=cols[i],side=i<4?1:-1,base=348-abs(col.x-200)*s;
     for(let k=0;k<col.tiles.length;k++){
      let b=col.tiles[k];b.y=max(k*h,b.y-dt*265);
      let y=base-b.y;
      local(col.x,y);
      if(k===col.tiles.length-1||col.tiles[k+1].y-b.y>h+.1){
       let x=17.5,Y=-h*.5;
       poly([-x,Y-side*6,0,Y-18,x,Y+side*6,0,Y+5],colors[0]);
       poly([-12,Y-side*4,0,Y-13,12,Y+side*4,0,Y+2],colors[2]);
       if(b.r===rows-1&&(i===2||i===5)&&!cols.every(d=>d.tiles.length===rows)){
        line([0,Y-4,0,Y-34],'#52728c',2);
        poly([1,Y-34,14,Y-31+sin(time*4)*2,1,Y-25],'#ff5a42');
        oval(0,Y-6,5,2,'#7d97aa');
       }
      }
      c.transform(1,s*side,0,h/31,0,0);
      box(-17.8,-15.7,35.6,31.4,1,side===1?colors[1]:colors[2]);
      box(-18,-15.7,36,4,.7,side===1?colors[0]:colors[1]);
      box(-14,-10,28,24,2,colors[3]);
      box(-13,-9,26,21,1,b.lit?grad(0,-10,0,14,'#fff9bd','#ffb34c'):grad(0,-10,0,14,'#30507c','#327fad','#7adcff'),'#3d527799',1);
      poly([-12,-8,1,-8,-8,11,-12,11],'#fff4');
      line([1,-8,1,12],colors[0],1.5);
      box(-14,11,28,3,1,side===1?colors[0]:colors[1]);
      if((b.r+stage+level)%3===1){
       box(-16,4,32,9,1,side===1?colors[3]:colors[1]);line([-16,4,16,4],'#fff3db',2);
       for(let m=-12;m<16;m+=6)line([m,5,m,12],'#ffffff77',1);
      }
      end();
     }
    }
    if(cols.every(d=>d.tiles.length===rows)){
     const roof=348-h*(rows-1)-15.5;
     local(200,roof);
     function slab(x,y,w,h,front,side,top){
      local(x,y);
      poly([-w,-w*s,0,0,0,-h,-w,-w*s-h],front);
      poly([w,-w*s,0,0,0,-h,w,-w*s-h],side);
      poly([0,-h,-w,-h-w*s,0,-h-2*w*s,w,-h-w*s],top);
      line([-w,-h-w*s,0,-h,w,-h-w*s],'#ffffffbd',1.5);
      end();
     }
     slab(0,0,140,5,colors[0],colors[1],colors[0]);
     poly([0,-11,-124,-53,0,-95,124,-53],grad(0,-91,0,-9,'#94a7bc','#d0e6e5'));
     slab(-48,-43,35,15,'#eee8d4','#889bb8','#ffffff');
     for(let i=0;i<4;i++)line([-78,-51+i*2.6,-55,-44+i*2.6],'#8297af',1.1);
     oval(-48,-70,16,5,'#385476','#8297af',2);
     for(let i=0;i<3;i++)oval(-48+cos(time*4+i*TAU/3)*7,-70+sin(time*4+i*TAU/3)*2.4,5,1.5,'#b3cadb');
     slab(40,-38,28,12,'#e8f1f4','#8797af','#fff');
     oval(40,-60,13,4,'#485c81');
     line([40,-60,40,-81],'#405982',3);
     poly([41,-82,62,-77+sin(time*5)*2,41,-70],'#ff684d');
     oval(40,-83,2.5,2.5,'#ffd567');
     end();
    }
    end();
    smoke=smoke.filter(b=>time-b.t<.41);
    for(let b of smoke){let a=(time-b.t)/.41;c.globalAlpha=.55*(1-a);oval(b.x+(b.v-.5)*40*a,b.y-22*a,5+14*a,4+11*a,'#fffae8')}
    c.globalAlpha=1;end();
  }};
 }
 function ice(){
  const tiles=[],pals=[['#ffdf63','#ff8832','#e84234'],['#ffdce7','#ff85b6','#c23279'],['#fffbd8','#50e1f1','#4682e0'],['#fff5a6','#99eb58','#12a783']];
  const palette=pals[level],r=28.1,dx=48.5;
  for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++){
   let x=200+(k+(j%2)*.5)*dx,y=210+j*r*1.5;
   if(dist(200,210,x,y)<159)tiles.push({x,y,h:0,at:-1,a:R()*1.6});
  }
  total=tiles.length*3;
  say('Rub the ice to free the fish');
  let cooldown=0;
  function crack(x,y){
   if(completed)return;
   let target,d=45;
   for(let b of tiles)if(b.h<3&&dist(b.x,b.y,x,y)<d){target=b;d=dist(b.x,b.y,x,y)}
   if(!target)return;
   api.stroke?.(19,x);
   if(time<cooldown)return;
   let b=target;
   cooldown=time+.072;b.at=time;b.h++;
   spray(b.x,b.y,['#e4fcff','#9ce9ff','#fff','#64c1fb'],b.h===3?11:3,b.h===3?8:4,.8);
   hit(b.x,b.y,b.h===3?66:59+b.h);
  }
  return {touch(a,x,y){if(a!==2)crack(x,y)},draw({c,oval,dot,box,poly,line,grad,rad,shine,local,end,shade}){
   if(pressed)crack(px,py);
   shade(200,351,176,52);
   dot(200,217,184,'#438db4');
   dot(200,211,184,grad(0,26,0,392,'#e3ffff','#9ce8f6','#dff9ff'),'#fff',2);
   dot(200,211,173,rad(209,258,210,'#67f3f3','#1fb7de','#1461a4'),'#6bb9da',3);
   for(let i=0;i<6;i++){
    local(200,210,i*TAU/6+level*.66);
    for(let k=-1;k<2;k++){
     local(0,160,k*.39);
     oval(0,-19,7,18+7*cos(i),grad(0,0,0,-34,'#12779f','#6bebd6'));end();
    }
    oval(-17,-2+164,12,6,'#7ed0db');oval(6,166,8,5,'#8ce1d2');end();
   }
   for(let i=0;i<15;i++){
    let x=200+sin(i*3.7)*131,y=343-((time*21+i*53)%282),r=3+i%6;
    if(dist(x,y,200,210)<164){dot(x,y,r,'#edffff29','#e3feff8a',1);dot(x-r*.35,y-r*.43,r*.26,'#fff')}
   }
   const freedom=n/total;
   local(200+sin(time*2)*28*freedom,208+cos(time*1.6)*22*freedom,sin(time*2)*.14+level*.12,level%2?-1:1,[1,1.18,.8,1.09][level]);
   shade(0,47,115,42,.23);
   local(-58,0,sin(time*6)*(.11+.25*freedom));
   for(let i of [-1,1]){
    local(-14,i*19,i*.64);
    oval(0,0,46,20,grad(-42,0,38,0,...palette),palette[2],1);
    for(let j of [-1,0,1])line([-34,8*j,15,0],'#ffffff69',2);
    end();
   }
   end();
   oval(3,-48,39,22,palette[2],null,0,.1);
   oval(3,49,31,18,palette[2],null,0,.4);
   local(11,0);
   oval(0,0,83,57,rad(18,-38,115,...palette),palette[2],1.5);
   c.save();c.clip();
   for(let i of [[-1,1],[-1,0],[-1.8,-.65,.5],[-1.7,-.25]][level]){
    c.beginPath();c.moveTo(i*27,-68);c.quadraticCurveTo(i*27-32,0,i*27,62);
    c.strokeStyle=palette[2]+'bb';c.lineWidth=26;c.stroke();c.strokeStyle='#fffbea';c.lineWidth=19;c.stroke();
   }
   oval(14,54,73,21,'#fff4d077');end();
   oval(0,-36,46,11,'#fff3');
   local(-8,19,-.3+sin(time*5)*.18);oval(-14,0,25,13,grad(0,-10,0,14,palette[0],palette[2]));line([-31,-1,-10,0],'#fff6',2);end();
   local(49,-7,0,1,sin(time*2.3)>.99?.12:1);
   dot(0,0,17,'#fff');dot(3,0,12,'#192d54');dot(7,-5,4,'#fff');dot(-1,5,1.7,'#fff');end();
   oval(45,16,9,5,'#fb7674');
   c.beginPath();c.arc(71,12,7,.3,2.65);c.strokeStyle='#733244';c.lineWidth=3;c.stroke();
   end();end();
   for(let b of tiles){
    const h=b.h,age=time-b.at;
    if(h===3)continue;
    const scale=1+.09*clamp(1-age*9);
    local(b.x,b.y,0,scale);c.globalAlpha=(h===2?.38:h===1?.57:.86)*(.5+.5*clamp((dist(b.x,b.y,200,210)-44)/90));
    let a=[0,-r,24.15,-r*.5,24.15,r*.5,0,r,-24.15,r*.5,-24.15,-r*.5];
    poly(a,grad(-18,-20,12,26,'#efffff','#9eeaff','#59b2e8'),'#eaffff',1.4);
    poly([0,-27,-23,-13,-23,12,-17,8,-17,-10,0,-20,22,-12],'#fff9');
    poly([23,-12,22,14,0,26,-22,13,0,19,18,8],'#288fde7e');
    poly([-16,-11,0,-20,14,-12,-15,8],'#fff5');
    if(!h){
     local(0,0,b.a);
     for(let i=0;i<3;i++){c.rotate(TAU/6);line([-8,0,8,0],'#fff9',1.2)}
     end();
    }else{
     c.rotate(b.a);
     for(let k=0;k<h*3;k++){
      c.rotate(TAU/(3*h));
      line([0,0,9,3,13,-2,23,1],'#1d73b4',3);
      line([0,-1,9,2,13,-3,23,0],'#fff',1.4);
     }
    }
    end();
   }
   for(let i=0;i<4;i++){
    let a=i*1.57+time*.1;shine(200+cos(a)*177,210+sin(a)*177,7+4*sin(4*time+i));
   }
  }};
 }
 function bubbles(){
  const palettes=[['#ff7891','#ffa257','#ffd858','#79df92','#57dbea','#829cfe','#d089f0'],['#596ee7','#6fb0ff','#45dee0','#6fe1b5','#ffde6c','#ff9873','#f477a1'],['#ff8c64','#ff7da5','#c896fc','#8881fa','#65bef2','#9ef1ce','#ffde76'],['#3fcab7','#6abbe8','#a590fa','#ec82de','#fc8a8a','#febc67','#ffe885']];
  const cols=6,rows=7,turns=3,dx=52,dy=49;
  let tiles=[],stage=0,flip=0,reveal=-1;
  total=cols*rows*turns;
  say('Swipe across the bubbles to pop');
  function setup(){
   tiles=[];
   const colors=palettes[(stage+level)%4];
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    tiles.push({x:200+(i-2.5)*dx,y:210+(j-3)*dy,j,i,col:colors[j],at:-1});
   }
  }
  setup();
  function pop(x,y,xx,yy){
   if(flip||time-reveal<.24||completed)return;
   let a=xx-x,b=yy-y;
   for(let item of tiles){
    if(item.at>=0)continue;
    let t=clamp(((item.x-x)*a+(item.y-y)*b)/(a*a+b*b||1));
    if(dist(x+t*a,y+t*b,item.x,item.y)>27)continue;
    api.stroke?.(7,item.x);
    item.at=time;
    hit(item.x,item.y,14+(item.i+item.j+stage)%12);
    spray(item.x,item.y,[item.col,'#fff','#ffefb2'],4,4,.55);
    if(tiles.every(b=>b.j!==item.j||b.at>=0)){
     for(let b of tiles)if(b.j===item.j)b.flash=time+b.i*.046;
    }
    if(!completed&&tiles.every(b=>b.at>=0)){flip=time+.5;break}
   }
  }
  return {touch(a,x,y){if(a!==2)pop(lastX,lastY,x,y)},draw({c,oval,dot,box,poly,line,grad,rad,shine,local,end,shade}){
   if(flip&&time>=flip){flip=0;reveal=time;stage++;setup()}
   const scale=flip?clamp((flip-time)*4):ease((time-reveal)/.35);
   shade(200,377,184*scale,28);
   local(200,210,0,max(.001,scale),1);c.translate(-200,-210);
   box(24,30,352,371,46,'#745987');
   box(24,23,352,371,46,grad(10,30,340,408,'#fff','#ffe0fe','#f6fafc','#feeaff'),'#ffffff',2.4);
   box(34,34,332,352,34,'#533d88');c.save();c.clip();
   for(let j=0;j<rows;j++){
    let item=tiles[j*cols];
    box(32,item.y-26,336,53,0,item.col);
    line([33,item.y-25,367,item.y-25],'#4b346139',1.9);line([33,item.y-23,367,item.y-23],'#ffffff4e',1.6);
   }
   end();
   for(let b of tiles){
    let x=b.x,y=b.y,h=b.at>=0,age=time-b.at;
    dot(x,y+1,23,'#fff5');dot(x,y-1,23,'#43316559');
    dot(x,y,21.5,b.col);
    if(h){
     dot(x,y,21.5,rad(x+7,y+9,33,'#fff2','#39244b21','#39244ba3'));
     oval(x+6,y+12,7,2.5,'#fff5',null,0,-.44);
     if(age<.26){c.save();c.globalAlpha=1-age/.26;dot(x,y,21*ease(age/.26),null,'#fff',2.5);end()}
     if(b.flash!=null&&time>b.flash&&time<b.flash+.41)shine(x,y,14*sin((time-b.flash)*7.65));
    }else{
     dot(x,y,21,rad(x-7,y-10,34,'#fff9','#fff1','#34175d38','#3327478c'));
     oval(x-7,y-11,7.5,3.8,'#ffffffbd',null,0,-.56);dot(x+4,y-14,1.8,'#fff9');
     oval(x+4,y+15,8,1.6,'#fff4',null,0,-.2);
    }
   }
   end();
  }};
 }
 function sand(){
  const schemes=[['#fc87a8','#ffbf57','#fcf296','#78ebbc','#55bfe1','#a192eb'],['#a68cff','#ed9edb','#ffe7ee','#90d5fa','#6185e8','#a086fe'],['#16c3c7','#b4ed64','#ffe662','#ffad55','#ff7771','#ffb0c9'],['#ffd8b6','#c99269','#ffefd1','#f58397','#ffcf9e','#864339']];
  const size=22,top=52,count=10;
  let cut=0,blade=0,direction=1,waiting=0,stage=0,entered=-1,previous=[],colors=schemes[level];
  total=count*4;
  say('Swipe sideways to slice the sand');
  function attempt(a,x,y){
   if(waiting||completed||a===2||time-entered<.33)return;
   if(y<18||y>400)return;
   const dx=x-lastX;
   if(!dx)return;
   api.stroke?.(16,x);
   if(!blade)direction=Math.sign(dx);
   blade+=abs(dx)/213;
   if(blade>=1){
    cut++;blade=0;
    let yy=top+(count-cut)*size;
    previous.push({y:yy,t:time,dir:direction});
    spray(200,yy+69,colors,25,6,.92);
    hit(200,yy+32,54+(cut+stage)%13);
    if(cut===count&&!completed)waiting=time+.61;
   }else if(floor((blade-abs(dx)/213)*3)<floor(blade*3))api.sfx(35,x);
  }
  return {touch:attempt,draw({c,oval,dot,box,poly,line,grad,rad,shine,local,end,shade}){
   if(waiting&&time>=waiting){stage++;colors=schemes[(level+stage)%4];cut=0;waiting=0;entered=time;previous=[]}
   shade(203,352,189,53);
   box(14,36,372,355,50,'#347e94');
   box(14,25,372,356,50,grad(12,23,386,370,'#fff','#baf3f3','#80ccd4'),'#fffefa',2);
   box(27,38,346,329,38,grad(28,42,347,352,'#54a4b8','#d6faff'),'#94dadd',2);
   box(30,43,340,324,36,grad(26,43,350,350,'#86d0d3','#b6eff1','#9ddfe5'));
   const tex=rand(602);
   function grain(x,y,w,h,density){
    for(let j=0;j<density;j++){
     c.fillStyle=(j%2?'#fff5':'#4c336333');
     let s=.55+tex()*1.4;c.fillRect(x+tex()*w,y+tex()*h,s,s);
    }
   }
   function face(y,a=1){
    if(a<=0)return;
    for(let j=0;j<6;j++){
     box(64,y+12*j*a,272,12*a+1,1,colors[j]);
    }
    box(64,y,272,72*a,3,grad(64,y,336,y,'#2819455e','#39284c0a','#301f4d38'));
    grain(65,y,270,71*a,410);
    line([65,y+2,335,y+2],'#fff5',3);
   }
   function surface(y,h,bevel=false){
    if(h<1)return;
    box(64,y,272,h,bevel?6:3,colors[0]);
    box(64,y,272,h,bevel?6:3,grad(64,y,336,y+h,'#ffffff47','#ffffff12','#41204e17'));
    grain(67,y+1,266,h-2,min(1150,h*7));
    line([67,y+h-2,333,y+h-2],'#4322472e',2);
   }
   local(0,(ease((time-entered)/.42)-1)*128);c.globalAlpha=ease((time-entered)/.4);
   let h=(count-cut)*size,y=top+h;
   if(cut<count){
    shade(203,y+65,160,32);
    face(y-2);surface(top,h,true);
    line([66,y-1,66,top+8,73,top+2,331,top+2],'#fff6',2);
    for(let i=1;i<count-cut;i++)line([68,top+i*size,332,top+i*size],'#3e1c4a18',1.2);
    c.setLineDash([6,7]);line([70,y-size,330,y-size],'#fff',2.6);c.setLineDash([]);
   }
   previous=previous.filter(a=>time-a.t<.66);
   for(let a of previous){
    const t=(time-a.t)/.66;
    local(200+a.dir*21*t,a.y+12*t+134*t*t,a.dir*t*t*.16,1,1-.57*t);
    c.globalAlpha=clamp((1-t)*3);c.translate(-200,0);
    surface(4,size+50*ease(t));
    face(size+4+50*ease(t),1-ease(t));
    for(let j=0;j<5;j++)box(65,size+4+j*10*ease(t),270,10.6*ease(t),.5,colors[j+1]);
    grain(66,size+4,268,50*ease(t),230);
    if(t>.26)for(let j=0;j<21;j++){
     let u=66+j*12.8;
     box(u,69+tex()*24*t,11+tex()*5,6+tex()*14,2,colors[5]);
    }
    end();
   }
   if(cut<count){
    let x=69+262*(direction>0?blade:1-blade);
    local(x,y-size-3+sin(time*3)*2,direction*.18,direction,y-size<76?-1:1);
    shade(10,10,46,9);
    box(-17,-35,34,39,5,grad(-17,0,17,0,'#8da4be','#eefbff','#b0ccda','#fff','#91acbe'),'#627497',1.25);
    line([-15,-2,15,-2],'#fff',2);
    box(-8,-72,16,43,7,grad(-8,0,8,0,'#633863','#cd7293','#7a4268'),'#723559',1);
    box(-9,-36,18,6,2,'#ffbb5e');
    dot(0,-64,2,'#fff1d8');
    end();
   }
   end();
  }};
 }
 function logs(){
  const woods=[['#ffd58d','#eaa45f','#985031','#663e2f'],['#ffe9c4','#f9c486','#ad6949','#5a3244'],['#f9b680','#ec864e','#913e2c','#6b312e'],['#ffffd0','#f5be6d','#a6754b','#684534']];
  const num=10+level;
  let log=0,damage=0,split=0,enter=-1,lastHit=-1,trace=0,axis=[0,.7,-.77,Math.PI/2][level],color=woods[level];
  total=num*2;
  say('Swipe through the log twice');
  function doCut(a,x,y){
   if(a!==1){trace=0;return}
   if(split||time-lastHit<.18||time-enter<.25||completed)return;
   const dx=x-lastX,dy=y-lastY;
   let m=clamp(((200-lastX)*dx+(186-lastY)*dy)/(dx*dx+dy*dy||1));
   if(dist(lastX+dx*m,lastY+dy*m,200,186)>112){trace=0;return}
   if(dx||dy)api.stroke?.(15,x);
   trace+=Math.hypot(dx,dy);
   if(trace<111)return;
   damage++;trace=0;lastHit=time;
   spray(200,186,color,damage===1?12:24,9);
   hit(200,186,damage===1?56:58);
   if(damage===2){split=time}
  }
  function bark({c,dot,box,line,rad,grad,local,end},r,w,seed,bottom=false){
   let gen=rand(seed);
   dot(0,20,r,w[3]);
   box(-r,0,2*r,21,0,w[3]);
   for(let j=0;j<26;j++){
    let a=j/26*Math.PI;
    line([cos(a)*(r-3),sin(a)*(r-3),cos(a)*(r-3),sin(a)*(r-3)+19],w[2],3.5);
   }
   dot(0,0,r,rad(-28,-44,1.6*r,w[2],w[3]),w[3],1.3);
   dot(0,0,r*.91,rad(-25,-37,r*1.56,w[0],w[1]),w[0],2.8);
   local(6,-3,0,1,.99);
   for(let j=1;j<8;j++){
    c.beginPath();
    for(let i=0;i<=100;i++){
     let a=i*TAU/100,R=r*(j*.111+.018*sin(a*4+j*.24)+.011*sin(a*7-j*.17));
     c.lineTo(R*cos(a),R*sin(a));
    }
    c.strokeStyle=j%2?w[2]+'66':w[2]+'44';c.lineWidth=j%2?1.9:1.1;c.stroke();
   }
   dot(0,0,r*.035,w[2]+'88');end();
   for(let j=0;j<28;j++){
    local(0,0,TAU*(j+gen()*.5)/28);
    line([0,r-1,1,r*.915],gen()<.5?'#ffffff39':'#3c132b7d',1+gen()*3);
    if(gen()<.23)line([0,r*.92,3,r*.81,-2,r*.79,-3,r*(.55+gen()*.17)],w[2]+'bb',2);
    end();
   }
  }
  return {touch:doCut,draw(A){
   const {c,oval,dot,box,poly,line,grad,rad,shine,local,end,shade}=A;
   if(split&&time-split>=.49&&!completed){
    split=0;log++;damage=0;enter=time;
    color=woods[(log+level)%4];axis=[0,.7,-.77,Math.PI/2][(log+level)%4];
   }
   shade(208,351,188,57);
   for(let i=0;i<10;i++){
    let a=i*TAU/10+level;
    local(200+cos(a)*148,210+sin(a)*135,a);
    for(let j=-1;j<2;j++){local(0,0,j*.5);oval(13,0,24,10,grad(0,-6,0,8,'#96d95d','#379978'));line([0,0,27,0],'#257f58',1.2);end()}
    end();
   }
   local(200,210);
   bark(A,155,['#e8ad63','#c78148','#92522e','#643b29'],109,true);
   end();
   shade(200,242,136,106);
   let age=time-lastHit,fall=1-ease((time-enter)/.37),impact=sin(clamp(age/.23)*Math.PI);
   local(200,186-75*fall+impact*8,axis,1-.05*impact,1-.05*impact);
   c.globalAlpha=1-fall;
   let crack=[-1,-119,-9,-80,3,-63,-4,-50,7,-21,-2,0,7,21,-4,42,4,65,-8,83,-1,121];
   if(split){
    const f=clamp((time-split)/.56);
    for(let side of [-1,1]){
     local(side*(5+f*210),f*f*145,side*f*1.3);
     c.globalAlpha=clamp(1-f*1.5);
     poly([...crack,side*140,150,side*140,-140]);c.clip();bark(A,95,color,log+60);line(crack,color[0],6);end();
    }
   }else{
    bark(A,95,color,log+60);
    if(damage){c.save();dot(0,0,96);c.clip();line(crack,color[3],8);line(crack,'#1f1227',3);end()}
    c.setLineDash([8,7]);line([0,-99,0,102],'#fff6d8',3.5);c.setLineDash([]);
    for(let side of [-1,1]){
     local(0,side*(102+sin(time*4)*3),side<0?Math.PI:0);
     poly([-10,11,0,-1,10,11],'#fff');end();
    }
   }
   end();
   for(let i=0;i<num;i++){
    local(200+(i-(num-1)*.5)*19,351+9*cos(i*.5));
    oval(0,4,9,10,'#784427');oval(0,0,9,10,i<log+Number(!!split)?'#fff0b2':'#a8643f','#784427',2);
    if(i<log+Number(!!split))dot(0,0,5,null,'#d79850',1.35);end();
   }
  }};
 }
 function dominoes(){
  const colors=['#ff607a','#ff9749','#ffd04f','#69d78c','#32d9d4','#62b4ff','#b18aff','#ff8abd'];
  let stage=0,tiles=[],filled=0,trigger=-1,done=0,next=-1,enter=-1;
  const tracks=[
   [[58,78],[342,78],[342,148],[58,148],[58,218],[342,218],[342,288],[58,288],[58,358],[342,358]],
   [[58,78],[342,78],[342,358],[58,358],[58,148],[270,148],[270,288],[130,288],[130,218],[200,218]],
   [[58,359],[58,79],[128,79],[128,359],[198,359],[198,79],[268,79],[268,359],[338,359],[338,79]],
   [[58,76],[200,76],[200,146],[342,146],[342,356],[58,356],[58,146],[128,146],[128,286],[272,286],[272,216],[200,216]]
  ];
  function create(k){
   const route=tracks[(level+k)%4],points=[];
   for(let j=1;j<route.length;j++){
    let [x,y]=route[j-1],[u,v]=route[j],steps=round(dist(x,y,u,v)/35),a=Math.atan2(v-y,u-x);
    for(let i=0;i<steps;i++)points.push({x:mix(x,u,i/steps),y:mix(y,v,i/steps),a});
    if(j===route.length-1)points.push({x:u,y:v,a});
   }
   return points;
  }
  const levels=[create(0),create(1),create(2)];
  total=levels.reduce((a,b)=>a+2*b.length,0);
  function setup(){
   tiles=levels[stage];
   filled=0;trigger=-1;done=0;next=-1;
   say('Swipe over the slots to fill them');
  }
  setup();
  function place(a,x,y){
   if(a===2||trigger>=0||time-enter<.35||completed)return;
   if(filled===tiles.length){
    if(a===0){
     trigger=time;
     say('Here they go!');
    }
    return;
   }
   const dx=x-lastX,dy=y-lastY;
   for(let [i,b] of tiles.entries())if(b.at==null){
    let t=clamp(((b.x-lastX)*dx+(b.y-lastY)*dy)/(dx*dx+dy*dy||1));
    if(dist(lastX+dx*t,lastY+dy*t,b.x,b.y)>30)continue;
    api.stroke?.(12,b.x);
    b.at=time;filled++;
    hit(b.x,b.y,41+(i%7));
    if(filled===tiles.length)say('Tap to start the chain');
   }
  }
  return {touch:place,draw({c,oval,dot,box,poly,line,grad,rad,shine,local,end,shade}){
   if(next>=0&&time>=next){stage++;setup();enter=time}
   if(trigger>=0&&next<0&&!completed){
    while(done<tiles.length&&(time-trigger)>=done*.066){
     const b=tiles[done];
     b.fall=time;
     hit(b.x,b.y,47+(done%7));done++;
     if(done===tiles.length){
      spray(b.x,b.y,colors,25,6);
      if(!completed)next=time+.71;
     }
    }
   }
   shade(203,357,187,48);
   box(17,35,366,357,37,'#5f70ae');
   box(17,25,366,358,37,grad(0,20,170,383,'#e6e3ff','#a2aeff'),'#fff',2);
   box(27,35,346,339,29,grad(30,30,349,360,'#363068','#354477','#414387'),'#7389da',2);
   for(let i=0;i<8;i++)for(let j=0;j<8;j++)dot(62+i*40,67+j*40,1.5,'#ffffff1f');
   c.save();c.globalAlpha=ease((time-enter)/.35);
   const linePts=tiles.flatMap(b=>[b.x,b.y]);
   line(linePts,'#22235b',27);line(linePts,'#5362a3',22);
   const first=tiles.find(b=>b.at==null);
   for(let [i,b] of tiles.entries()){
    if(b.at!=null)continue;
    local(b.x,b.y,b.a);
    box(-7,-13.5,14,27,5,'#25245a',first===b?'#ffee9a':colors[(floor(i/4)+stage+level)%colors.length],2);
    box(-3,-9,6,18,2,colors[(floor(i/4)+stage+level)%colors.length]);
    if(first===b)dot(0,0,18+3*sin(time*6),null,'#ffe488',2);
    end();
   }
   for(let i=tiles.length-1;i>=0;i--){
    const b=tiles[i];if(b.at==null)continue;
    const color=colors[(floor(i/4)+level+stage)%colors.length];
    const rise=ease((time-b.at)/.24),drop=b.fall==null?0:ease((time-b.fall)/.18);
    const h=11+25*drop;
    local(b.x,b.y-(1-rise)*17,b.a);
    shade(2,4,14,18,.47);
    box(-5,-12,h,26,4,'#18184b');
    box(-5,-14,h,26,4,color);
    box(-5,-14,h,26,4,grad(0,-14,0,12,'#ffffff5a','#12084422'));
    line([-3,-12,h-7,-12],'#ffffff80',1.5);
    if(drop<.84){
     let y0=-9*(1-drop);
     local(0,y0,0,1,1-drop*.8);
     box(-5,-13,9,26,3,color,'#fff8',1.4);
     line([-3,-9,-3,9],'#fff6',1.3);end();
    }
    if(drop>.62){
     line([12,-10,12,10],'#33325b66',1);
     for(let side of [-1,1]){
      let amount=1+(i+side+3)%3;
      for(let k=0;k<amount;k++)dot(12+9*side,(k-(amount-1)/2)*6,1.85,'#fff');
     }
    }
    end();
   }
   if(trigger<0&&filled===tiles.length){
    const b=tiles[0];dot(b.x,b.y-4,24+sin(time*6)*4,null,'#ffdc54',3);shine(b.x+13,b.y-24,8);
   }
   end();
  }};
 }
};
})();
