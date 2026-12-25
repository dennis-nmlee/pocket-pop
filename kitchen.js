window.kitchen=function(index,round,api){
'use strict';
let c,t=0,held=false,mx=0,my=0;
const TAU=Math.PI*2,{sin,cos,abs,floor,min,max,hypot}=Math;
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)),cl=(n)=>min(1,max(0,n)),rnd=(i)=>{let v=sin(i*74.11+161.35)*10135;return v-floor(v)};
const sugar='#fffaf0';
function rad(x,y,r,...colors){let g=c.createRadialGradient(x-r*.29,y-r*.42,0,x,y,r);colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g}
function grad(y,h,...colors){let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g}
function paint(f,s,w){if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w||1;c.stroke()}}
function box(x,y,w,h,r,...a){c.beginPath();c.roundRect(x,y,w,h,r);paint(...a)}
function oval(x,y,w,h,...a){c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);paint(...a)}
function dot(x,y,r,...a){oval(x,y,r,r,...a)}
function line(x,y,X,Y,s,w){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);paint(null,s,w)}
function poly(arr,...a){c.beginPath();for(let i=0;i<arr.length;i+=2)c.lineTo(arr[i],arr[i+1]);c.closePath();paint(...a)}
function arc(x,y,r,a,b,s,w){c.beginPath();c.arc(x,y,r,a,b);paint(null,s,w)}
function put(x,y,rot,fn,z=1,zy=z){c.save();c.translate(x,y);c.rotate(rot);c.scale(z,zy);fn();c.restore()}
function lit(x,y,r=23,color='#fff5a1'){let q=sin(t*5);dot(x,y,r+q*1.8,'#fffbe32b',color,2.6);dot(x,y,r+q*1.8+3,null,'#fff8d38c',1.5)}
function shine(x,y,r){arc(x,y,r*.84,-2.65,-1.97,'#ffffff92',r*.08);dot(x-r*.19,y-r*.86,r*.05,'#fffe')}
function sugarGem(x,y,r,k){
let col=[['#ffb688','#ff365d','#c01248'],['#97b8ff','#4556a1','#202651'],['#fffedf','#ffd35f','#e68b27'],['#d4ff74','#6bc456','#3a8849']][k%4];
dot(x,y+r*.24,r,'#38063929');dot(x,y,r,rad(x,y,r,...col));shine(x,y,r);
if(k%4===1)dot(x+r*.2,y-r*.2,r*.22,'#1c234b','#7a8ac9',r*.09);
if(k%4===0)for(let i=0;i<6;i++)oval(x+cos(i*TAU/6)*r*.57,y+sin(i*TAU/6)*r*.57,r*.065,r*.11,'#ffe09a');
}
function board(x,y,w,h){
box(x,y+8,w,h,24,'#7e4f512c');box(x,y+5,w,h,24,'#af6237');box(x,y,w,h,24,grad(y,h,'#ffda93','#fabc79','#e69a5b'),'#ffe5af',3);
box(x+10,y+10,w-20,h-20,16,null,'#a757244f',3);
for(let i=0;i<78;i++){let px=x+18+rnd(i)*(w-90),py=y+16+rnd(i+211)*(h-35);line(px,py,px+12+rnd(i+7)*44,py,i%2?'#fffbcb53':'#aa452521',.6+rnd(i)*2)}
}
let lastHint='';
function hint(s){if(lastHint!==s){lastHint=s;api.hint(s)}}
const near=(p,x,y,r)=>p.find(a=>hypot(a.x-x,a.y-y)<=r);
function across(fn,x,y,ox,oy){
 const steps=min(32,max(1,Math.ceil(hypot(x-ox,y-oy)/14)));
 for(let i=1;i<=steps;i++)fn(ox+(x-ox)*i/steps,oy+(y-oy)*i/steps);
}
let n=0,total=1;
function hit(x,y,s){if(n<total)api.hit(x,y,++n/total,s)}
const games=[
function pancakes(){
 const spots=seq(9,i=>({x:85+i%3*115,y:90+floor(i/3)*114,state:0,fill:0,at:0,i}));
 const batters=[['#fff5ba','#ffcf6c','#e7a23e'],['#ffdca1','#cd8655','#974428'],['#e7ffc0','#b9e182','#689043'],['#ffdfcb','#ffbc93','#df7646']][round];
 total=27;let active=null;
 const syrup=['#ad4419d9','#662e28df','#ea8a22dd','#d02e60df'][round];
 spots[4].fill=.32;
 function help(){hint(spots.some(a=>a.state===0)?'Hold to pour. Tap bubbles to flip.':spots.some(a=>a.state===1)?'Tap the bubbling pancakes to flip':'Tap each pancake to add syrup')}
 help();
 function finish(a){a.at=t;a.state++;hit(a.x,a.y,[0,17,57,9][a.state]);help()}
 function point(x,y,first){
   let a=near(spots,x,y,56);if(a===active&&!first)return;active=a;if(!a)return;
   if(!a.state){api.stroke?.(2,x);a.fill=min(1,a.fill+.17);if(a.fill>=1)finish(a);else api.sfx(21,x)}
   else if((a.state===1&&t-a.at>.92)||(a.state===2&&t-a.at>.48))finish(a)
 }
 function draw(dt){
  if(active&&held&&active.state===0){api.stroke?.(2,active.x);active.fill=min(1,active.fill+dt*1.02);if(active.fill>=1)finish(active)}
  box(13,28,374,366,40,'#18213439');box(13,19,374,368,40,'#173040');
  box(13,13,374,368,40,grad(13,368,'#93a8b2','#63788a','#344554'),'#c6e3eb',2);
  box(22,22,356,350,34,grad(22,350,'#152538','#394455','#253247'),'#192333',4);
  for(let i=1;i<210;i++)dot(37+rnd(i)*326,45+rnd(i+91)*307,.4+rnd(i)*.9,'#fff9cc16');
  for(const a of spots)put(a.x,a.y,0,()=>{
   let age=t-a.at,st=a.state;
   if(!st){c.setLineDash([5,7]);dot(0,0,46,'#ffe6b410','#ffdb925e',2.8);c.setLineDash([]);if(!a.fill){line(-9,0,9,0,'#ffeba3',4);line(0,-9,0,9,'#ffeba3',4);return}}
   if(st===1&&age>=.92)lit(0,0,48);
   const flip=st===2&&age<.42?sin(age/.42*Math.PI):0;
   const r=46*Math.sqrt(a.fill);
   dot(0,5,r,'#070e2777');
   put(0,-14*flip,0,()=>{
    let toasted=st>=2&&(st===3||age>.19);
    dot(0,3,r,toasted?'#a85328':'#b98942');
    dot(0,0,r,rad(0,0,r,...(toasted?['#ffcd65','#ee903c','#b75d24','#ffcf69']:batters)));
    if(st){
     for(let j=1;j<=24;j++){
      let d=rnd(j+a.i*30)*39,x=cos(j*2.4)*d,y=sin(j*2.4)*d;
      if(toasted)dot(x,y,.8+rnd(j)*2,'#75340937');
      else {let q=cl(age*1.8-rnd(j))*3.8*(.79+.2*sin(t*6+j));if(q>0){dot(x,y,q,'#a7553652','#fff8be',1);dot(x-.5,y-1,q*.34,'#fff9bd')}}
     }
    }
    if(st===3)put(0,0,a.i*.4,()=>{
      for(let j=-1;j<2;j++){let b=30-abs(j*9);line(-b,j*13,b,j*13,syrup,10);line(-b+3,j*13-2,b-2,j*13-2,'#ffd664aa',2)}
      box(-13,-8,25,22,4,'#d87d20');box(-13,-12,25,22,4,grad(-12,22,'#ffffcb','#ffdd56'),'#fff2a8',2);
      sugarGem(19,-12,9,round);sugarGem(26,1,7,(round+1)%4);
    },.82+.18*cl(age*6)+.14*sin(Math.PI*cl(age*5)));
   },1,max(.05,1-flip*flip));
  });
  if(active&&active.state===0&&held){
   const a=active;
   put(a.x,a.y,0,()=>{
    line(0,-41,0,-5,batters[0],10+sin(t*19));
    dot(0,-4,7,batters[0]);dot(-2,-6,2,'#ffffed');
    put(20,-51,.44,()=>{
     box(17,-15,22,25,9,'#e88258','#fff4d7',3);
     poly([-24,-15,-9,11,8,21,23,0,17,-19,-8,-21],grad(-21,42,'#fafff6','#8fdada','#4aacae'),'#fffef9',2);
     oval(-4,-12,19,10,'#fff', '#fff',2);
     oval(-4,-11,17,8,batters[1]);
     line(14,-4,8,7,'#fff9dc',3)
    })
   })
  }
 }
 return {draw,down:(x,y)=>point(x,y,true),move:(x,y)=>point(x,y,false),up:()=>active=null};
},
function vegetables(){
 const veg=[['#478b38','#dbf99d','#99d45e'],['#e8551b','#ffb544','#ff7f23'],['#b62e64','#fffbe2','#ffcfc9'],['#6e458e','#fff5c2','#ddc783'],['#bb1c27','#fc5740','#ffc333'],['#637b32','#e4ef98','#b6ce52']];
 let rows=seq(4,i=>({y:78+85*i,k:(i+round)%6,i,served:-1,bits:seq(8,j=>({at:-1,x:46+42*j,j}))})),blade,tray=null,swipe=0;
 let cuts=[],next=0;
 total=36;hint('Tap or drag to slice the vegetables');
 function slice(row,a){
  blade={x:a.x+15,y:row.y,at:t};a.at=t;hit(a.x,row.y,54+(n+round)%10);
  if(n===32)hint('Swipe each row to serve a salad')
 }
 function aim(x,y,first){
  let row=rows.find(a=>abs(a.y-y)<43);if(!row)return;
  if(n>=32){
   if(first&&row.served<0){tray=row;swipe=x}return
  }
  let a=row.bits.find(b=>b.at<0&&!b.queued&&abs(b.x-x)<24);if(!a)return;
  api.stroke?.(18,a.x);
  if(first){slice(row,a);next=t+.105}
  else {a.queued=true;cuts.push([row,a])}
 }
 function move(x,y,ox,oy){
   if(tray){
    if(x!==ox)api.stroke?.(15,x);
    if(abs(x-swipe)>65){tray.served=t;hit(200,tray.y,29+tray.i);tray=null}
   }else if(n<32){
    across(aim,x,y,ox,oy);
   }
 }
 function draw(){
  if(cuts.length&&t>=next){let [row,a]=cuts.shift();slice(row,a);next=t+.105}
  board(10,21,380,367);
  if(n>=32){
    let r=177*cl((t-blade.at)*4);
    if(r>0){
     dot(200,214,r,'#6138264f');dot(200,207,r,'#89babd');dot(200,200,r,rad(200,200,r,'#ecf3e9','#e1f0f2','#fffdf5'),'#fff9de',3);dot(200,200,r*.92,null,'#65b7b4',4);
     dot(200,200,r*.83,'#e3eded','#bcd9db',1);
    }
  }
  for(let row of [...rows].sort((a,b)=>b.served-a.served)){
   let [skin,flesh,pit]=veg[row.k];
   for(let a of row.bits){
    const cut=a.at>=0,j=cl((t-a.at)*3),b=cut?sin(j*Math.PI):0;
    let u=row.served<0?0:cl((t-row.served-.023*a.j)*3.5),ease=1-(1-u)**3;
    let angle=TAU*(row.i*.25+a.j/8*.25)-Math.PI*.5;
    let radius=a.j%2?122:77;
    let X=200+radius*cos(angle),Y=200+radius*sin(angle);
    if(a.j===0){X=200+28*cos(angle);Y=200+28*sin(angle)}
    put(a.x*(1-ease)+X*ease,(row.y-12*b+(cut?sin(a.x)*6:0))*(1-ease)+Y*ease-20*sin(u*Math.PI),cut?cos(a.x)*.25+b*.4+ease*angle:0,()=>{
     if(cut){
      oval(0,6,19,26,'#6f34213b');oval(0,3,19,26,skin);oval(0,0,19,26,flesh,skin,3);oval(0,0,10,13,pit);
      if(row.k===0||row.k===5){
       for(let i=0;i<3;i++)put(0,0,i*TAU/3,()=>{oval(0,-10,5,8,'#ebffbe');for(let j=0;j<3;j++)oval(j*3-3,-11,1.2,3,'#faf9df')});
      }else if(row.k===1){
       for(let i=0;i<12;i++)line(7*cos(TAU*i/12),10*sin(TAU*i/12),14*cos(TAU*i/12),20*sin(TAU*i/12),'#ffdda399',1.5);
      }else if(row.k===2){oval(0,0,11,14,null,'#ffd6db',2);oval(0,0,7,8,null,'#fff3eb',3)}
      else for(let i=0;i<8;i++)oval(10*cos(TAU*i/8),14*sin(TAU*i/8),1.6,2.8,'#fffad4cc');
      arc(0,-4,15,-2.5,-1.3,'#fff8',2)
     }else{
      const radiusAt=j=>row.k===1?9+3*j:row.k===3?29+7*sin(j*.59)-j*1.2:29-3*cos(.8*j);
      let R=radiusAt(a.j+.5),L=radiusAt(a.j),U=radiusAt(a.j+1);
      function side(h,f,s){
       let points=[];
       if(!a.j){
        for(let m=0;m<=14;m++){let a=Math.PI*(.5+m/14);points.push(-5+16*cos(a),h+L*sin(a))}
       }else points.push(-21,h+L,-21,h-L);
       if(a.j===7){
        for(let m=0;m<=14;m++){let a=Math.PI*(-.5+m/14);points.push(4+17*cos(a),h+U*sin(a))}
       }else points.push(21,h-U,21,h+U);
       poly(points,f,s,1)
      }
      side(5,'#75321535');
      side(0,grad(-R,2*R,pit,skin,skin,'#492328b3'),skin);
      line(-13,-R*.55,13,-R*.55,'#fff9aa88',4);line(-11,-R*.27,3,-R*.27,'#fffdc164',1.5);
      for(let h=0;h<5;h++)dot(-11+rnd(h+a.j*5)*24,(rnd(14+h+a.j*5)-.5)*R*1.48,1.3,'#fffdb551');
      if(a.j===7){
       for(let j=-1;j<=1;j++)put(16,0,j*.88,()=>{
        oval(12,0,16,6,j===0?'#459735':'#74b52f','#357836',1);line(4,0,19,0,'#c3e873',2)
       })
      }
      if(a.j<7){c.setLineDash([4,5]);line(20,-R*.78,20,R*.78,'#fff9d5cf',2);c.setLineDash([])}
     }
    })
   }
   if(n>=32&&row.served<0){
    let x=200+sin(t*4)*6;
    line(x-47,row.y,x+47,row.y,'#1037449a',19);
    line(x-33,row.y,x+33,row.y,'#fff',3);
    for(let j of [-1,1]){line(x+33*j,row.y,x+26*j,row.y-5,'#fff',3);line(x+33*j,row.y,x+26*j,row.y+5,'#fff',3)}
   }
  }
  if(blade&&t-blade.at<.26&&n<32)put(blade.x,blade.y-sin((t-blade.at)*13)*7,-.1,()=>{
   box(-5,-62,11,34,5,'#30435b');dot(0,-52,2,'#effaff');box(-13,-31,19,65,[2,3,1,17],grad(-31,65,'#e5f7ff','#9bbad1','#eef8ff'),'#ffffff',1.2);line(4,-28,4,29,'white',2);
  })
 }
 return {draw,down:(x,y)=>aim(x,y,true),move,up:()=>tray=null};
},
function cake(){
 const colors=[['#fff7db','#ffa4bf','#e84671'],['#dcfaff','#7edadf','#5195ca'],['#f2ffd9','#b5dd74','#749547'],['#ffe9c5','#bc7151','#693043']];
 const col=colors[round],rings=[4,12,20,28,12].map((count,k)=>seq(count,i=>{let a=TAU*i/count-Math.PI/2,r=[16,53,90,127,126][k];return {x:200+r*cos(a),y:198+r*sin(a),a,i,at:-1}}));
 total=28;let phase=0,marks=0,last=-1,queue=[];
 hint('Trace the dotted rings with icing');
 function frost(x,y){
  let ring=rings[phase];if(!ring)return;
  let a,range=phase===4?33:34;
  for(const b of ring)if(b.at<0&&!b.wait&&hypot(x-b.x,y-b.y)<range){a=b;range=hypot(x-b.x,y-b.y)}
  if(!a)return;
  api.stroke?.(phase===4?13:5,a.x);
  a.wait=true;queue.push(a);
  if(t-last>.038)pipe();
 }
 function pipe(){
  if(!queue.length)return;
  const a=queue.shift();last=t;a.at=t;
  if(phase===4)hit(a.x,a.y,41+(a.i%7));
  else if(++marks%4===0)hit(a.x,a.y,14+phase);
  else if(marks%4===2)api.sfx(28+phase,a.x);
  if(rings[phase].every(b=>b.at>=0)){
   phase++;
   if(phase===4)hint('Tap each circle to add fruit');
  }
 }
 function draw(){
  if(queue.length&&t-last>.038)pipe();
  else if(held&&phase<4&&t-last>.09)frost(mx,my);
  dot(200,220,186,'#37294b2a');
  dot(200,212,185,'#8ab6bb');dot(200,207,185,rad(200,207,185,'#c8dce4','#f3fcff','#eff9fd','#cceef5'),'#fff',3);
  dot(200,207,175,null,'#fff',3);
  dot(200,219,156,'#3f273339');dot(200,214,154,'#a24e32');dot(200,207,154,col[2]);dot(200,201,154,'#f2bc74');
  dot(200,198,154,rad(200,198,154,'#fff6cc','#ffe3a3','#ed995a'),'#fff1bc',2.5);
  for(let i=0;i<90;i++){let r=145*Math.sqrt(rnd(i));dot(200+r*cos(i),198+r*sin(i),1.2+rnd(i)*1.6,'#9c47222f')}
  for(let k=0;k<5;k++){
   if(k>phase)break;
   let pal=k%2?col:['#fff','#fff4dc','#fcc499'];
   if(phase===k&&k<4){c.setLineDash([3,6]);dot(200,198,[16,53,90,127][k],null,'#9a482eab',2);c.setLineDash([])}
   for(const b of rings[k]){
    if(b.at<0){if(k===4){lit(b.x,b.y,16,'#fff7dc');dot(b.x,b.y,10,'#8e294b66')}else dot(b.x,b.y,6+sin(t*5+b.i*.4)*1.5,'#fff7d2','#ad593755',1.4);continue}
    const s=cl((t-b.at)*6);
    if(k===4){
     put(b.x,b.y,b.a+.3,()=>{
      oval(12,-11,5,11,'#66af4d','#56933d',1);sugarGem(-2,0,16,(round+b.i%2)%4);sugarGem(13,7,8,(round+1+b.i%2)%4);
     },.4+s*.6+.24*sin(s*Math.PI));
    }else put(b.x,b.y,b.a,()=>{
      dot(0,4,21,'#79233227');dot(0,0,21,rad(0,0,21,...pal));
      for(let j=0;j<4;j++)arc(0,-1,5+j*4,j*.58-3.9,j*.58-.9,'#fff9',2.6);
      dot(-1,-4,5,pal[0]);dot(6,8,2.5,'#fffacf');
    },.48+.52*s+.16*sin(s*Math.PI));
   }
  }
  if(held&&phase<4&&hypot(mx-200,my-198)<167)put(mx,my,.49,()=>{
   poly([-4,2,-12,-22,12,-22,4,2],grad(-22,25,'#9099a9','#fffffd','#838490'));
   poly([-12,-22,-22,-67,22,-67,12,-22],grad(-67,45,col[0],col[1],col[2]),'#fff8',2);
   line(-10,-59,-6,-31,'#fff9',4)
  })
 }
 return {draw,down:frost,move:(x,y,ox,oy)=>across(frost,x,y,ox,oy)};
},
function sushi(){
 const rice=seq(48,i=>({x:71+37*(i%8),y:72+38*floor(i/8),at:-1}));
 const fills=seq(4,i=>({x:68+i*88,y:351,i,at:-1}));
 const cut=seq(8,i=>({x:53+42*i,y:192,i,at:-1}));
 const color=[['#ffb58a','#fa775b','#c3413b'],['#daff97','#70b55a','#305a38'],['#ffe896','#f7aa40','#ce652a'],['#fffdf4','#ffe5d5','#fb6359'],['#edff98','#9ec944','#627f35'],['#fff89d','#ffbf17','#ee811a']];
 let phase=0,pick=null,roll=0,largest=0,count=0,startY;
 total=34;
 hint('Rub the seaweed to spread rice');
 function spread(x,y){
  if(x>=41&&x<=360&&y>=42&&y<=292)api.stroke?.(6,x);
  for(const a of rice)if(a.at===-1&&hypot(x-a.x,y-a.y)<36){
   a.at=t;if(++count%3===0)hit(a.x,a.y,28+(count%10));
   if(count===rice.length){hint('Drag each filling onto the rice');phase=1;break}
  }
 }
 function down(x,y){
  if(phase===0)spread(x,y);
  else if(phase===1){pick=fills.find(a=>a.at<0&&abs(x-a.x)<47&&y>297);if(pick)api.sfx(23,x)}
  else if(phase===2)startY=y;
  else if(phase===3){
   let a=cut.find(b=>b.at<0&&abs(x-b.x)<23&&abs(y-192)<64);
   if(!a)return;api.stroke?.(18,a.x);a.at=t;hit(a.x,192,54+a.i);
   
  }
 }
 function move(x,y,ox,oy){
   if(phase===0)across(spread,x,y,ox,oy);
   if(phase===1&&pick)api.stroke?.(5,x);
   if(phase===2&&startY!=null){
    if(y<startY)api.stroke?.(6,x);
    roll=min(1,roll+max(0,startY-y)/224);startY=y;
    while(largest<floor(roll*6)){largest++;hit(200,295-roll*224,32+largest)}
    if(roll>=1){phase=3;hint('Tap each section to slice the roll')}
   }
 }
 function up(x,y){
  if(pick&&phase===1&&y<302&&x>2&&x<398){
   let i=pick.i;
   pick.at=t;
   hit(94+i*68,185+17*i,17+i);
   if(fills.every(a=>a.at>=0)){phase=2;hint('Swipe up to roll the sushi')}
  }
  pick=null;startY=null;
 }
 function filling(i,x,y,w,h){
  let pal=color[(round+i)%color.length];
  box(x-w/2,y+2-h/2,w,h,5,'#1b2f334d');box(x-w/2,y-h/2,w,h,5,grad(y-h/2,h,...pal));
  for(let j=9;j<w-5;j+=15)line(x-w/2+j-3,y-h*.32,x-w/2+j+3,y+h*.32,'#fff8',2);
  line(x-w/2+5,y-h*.27,x+w/2-7,y-h*.27,'#ffffff5e',2)
 }
 function draw(){
  box(15,22,370,378,12,'#41261c32');
  for(let i=0;i<28;i++){
   let y=14+i*13.6;
   box(16,y,368,13.5,5,grad(y,13.5,'#f6cf90','#ffe6b0','#d19750'),'#b37b3a',.7);
   line(25,y+3,375,y+3,'#fffae2ac',1.5);
  }
  for(let x=35;x<382;x+=82)line(x,15,x,391,'#f8e7c1',2);
  if(phase<3){
   let edge=298-224*roll;
   c.save();c.beginPath();c.rect(28,35,344,edge-35);c.clip();
   box(43,41,314,257,7,grad(41,257,'#303f43','#1c3830','#204343'),'#142425',3);
   for(let i=0;i<52;i++)line(60+rnd(i)*260,60+rnd(i+13)*216,74+rnd(i)*260,57+rnd(i+13)*216,'#ecffcf22',2);
   for(const a of rice){
    if(a.at<0){dot(a.x,a.y,5,'#fff8');continue}
    box(a.x-19,a.y-19,39,39,7,'#f4ead8');
    for(let i=0;i<16;i++)put(a.x-14+(i%4)*10,a.y-14+floor(i/4)*10,rnd(i+a.x)*4,()=>{
     oval(0,1,5,8,'#dbcdb8');oval(0,0,5,8,i%3?'#fffdf0':'#fff');
    })
   }
   for(let a of fills)if(a.at>=0)filling(a.i,200,180+a.i*17,278,18);
   c.restore();
   if(phase<2){
    box(24,310,352,76,22,'#50657877');
    box(24,304,352,76,20,'#dce8ec','#fff',4);
    for(let a of fills){box(a.x-37,319,74,49,12,'#b5ced5');
      if(a.at<0&&pick!==a)filling(a.i,a.x,343,68,28);
      if(phase===1&&a.at<0)box(a.x-37,319,74,49,12,null,'#fffdf0',3)
    }
    if(pick)filling(pick.i,mx,my,115,27);
   }else{
    box(29,edge-29,342,65,22,grad(edge-29,65,'#333d27','#6c8064','#102524'));
    for(let i=0;i<4;i++)box(20,edge+9+i*14,360,15,6,grad(edge+i*14,23,'#c58642','#fff0b0','#ba7131'));
    let y=edge+12-sin(t*6)*5;
    for(let i=-1;i<2;i++){let x=200+i*54;line(x-12,y+6,x,y-6,'white',5);line(x,y-6,x+12,y+6,'white',5)}
   }
  }else{
   for(let a of cut){
    let done=a.at>=0,u=done?cl((t-a.at)*3):0;
    put(a.x+(70+86*(a.i%4)-a.x)*u,192+u*(a.i<4?-57:57),0,()=>{
     if(!done){
      box(-21,-36,42,76,5,grad(-36,76,'#213d34','#547367','#1b312a','#12252d'));
      line(-15,-19,12,-19,'#a1ccb388',2);
      c.setLineDash([4,5]);line(19,-28,19,28,'#ffffd8',2);c.setLineDash([]);
      dot(0,0,4,'#fff8d3')
     }else{
      dot(0,6,38,'#19242866');dot(0,3,36,'#23322f');dot(0,0,34,'#fffbeb','#20383a',5);
      for(let i=0;i<4;i++)filling(i,i%2?9:-9,i>1?9:-9,18,18);
      for(let i=0;i<12;i++)oval(25*cos(TAU*i/12),25*sin(TAU*i/12),2.3,3,'#e7d8c3')
     }
    },done?.5+.5*u:1)
   }
  }
 }
 return {draw,down,move,up};
},
function dumplings(){
 const flavor=[['#ffbd93','#df754e','#a74428'],['#def087','#87b957','#57712a'],['#ffe376','#feb83b','#c9652c'],['#ffadc6','#d84c7a','#89184a']][round];
 let spots=seq(8,i=>{let a=TAU*i/7-Math.PI/2;return {x:200+cos(a)*(i===7?0:117),y:206+sin(a)*(i===7?0:117),i,at:-1,seal:[false,false,false],steamed:-1}});
 total=32;
 hint('Tap each wrapper to add filling');
 function press(x,y){
   let a=near(spots,x,y,56);
   if(!a)return;
   if(n<8){
    if(a.at<0){api.stroke?.(5,x);a.at=t;hit(a.x,a.y,14+a.i);if(n===8)hint('Swipe across the dots to seal')}
   }else{
    if(abs(y-a.y)>41||a.steamed>=0)return;
    api.stroke?.(6,x);
    for(let i=0;i<3;i++){
     if(!a.seal[i]&&abs(x-a.x-(i-1)*29)<19){
      a.seal[i]=true;
      if(a.seal.every(Boolean))a.steamed=t;
      hit(a.x+(i-1)*29,a.y,a.steamed>=0?2+(a.i%9):24+i);return
     }
    }
   }
 }
 function move(x,y,ox,oy){
   if(n<8)return;
   across(press,x,y,ox,oy);
 }
 function draw(){
  dot(200,216,186,'#67303331');dot(200,211,186,'#a85d2e');
  dot(200,204,186,grad(15,374,'#fff3bf','#f7b769','#dc884c','#faca82'),'#fff0b7',2.8);
  dot(200,204,181,null,'#bc733b',2);dot(200,204,171,'#87502c','#ffe9a6',3);
  c.save();c.clip();
  for(let i=0;i<17;i++){
   let y=36+i*20;
   box(18,y,360,18,3,grad(y,18,'#c5743e','#f9b968','#c68340'));
   line(21,y+3,380,y+3,'#f7ce8394',2);
  }
  c.restore();
  dot(200,204,169,null,'#714b30aa',5);
  for(let a of spots)put(a.x,a.y,0,()=>{
    let ready=a.steamed>=0;
    let count=a.seal.filter(Boolean).length;
    let age=t-a.steamed;
    let frac=cl(count/4+(ready?.25:0));
    oval(1,9,47,46-13*frac,'#4822183b');
    oval(0,3,46,46-14*frac,'#cb8549');
    oval(0,0,46,46-14*frac,rad(0,0,46,'#fffef2','#fff3d3','#f7d991'),'#fff5dc',2);
    if(a.at<0){
     c.setLineDash([4,5]);dot(0,0,30,null,'#d37a3f',2);c.setLineDash([]);line(-9,0,9,0,'#ce7842',4);line(0,-9,0,9,'#ce7842',4);return
    }
    if(!ready)put(0,0,0,()=>{
     dot(0,0,30,rad(0,0,30,...flavor));
     for(let i=0;i<25;i++){let r=27*Math.sqrt(rnd(i)),x=r*cos(i),y=r*sin(i);
      dot(x,y+1,4,'#7e3e2338');dot(x,y,3.8,i%4?flavor[i%3]:'#53974e');line(x-1,y-2,x+1,y-2,'#fffedea1',1.5)
     }
    },.6+cl((t-a.at)*5)*.4,1-frac*.8);
    if(n<8)return;
    if(ready){
     oval(0,0,46,31,grad(-30,61,'#fffcef','#f8d99b','#ffeac0','#ffc969'),'#fffedb',1.5);
     for(let i=-5;i<=5;i++){
      let x=i*7,y=i*i*.47-10;
      line(x*1.03,y-6,x*.87-3,y+11,'#db9b4f',9);
      line(x*1.03,y-7,x*.87-3,y+10,'#fff6d9',8);
      line(x*1.03-1,y-6,x*.87-4,y+5,'#fffefa',2.6)
     }
     for(let i=0;i<4;i++)put(18*rnd(i+a.i)-8,8+rnd(i+a.i+18)*12,i*.7,()=>oval(0,0,1.2,3,'#b97f42'));
    }
    if(!ready)for(let i=0;i<3;i++){
     let x=(i-1)*29;
     if(a.seal[i]){
      put(x,0,(i-1)*.12,()=>{
       oval(0,2,16,i===1?32:26,grad(-28,56,'#fff7d7','#fff5c6','#e8b866','#fff2c9','#f1c27c'));
       for(let j=-1;j<=1;j++){
        let X=j*9;
        line(X+3,-12,X-3,3,'#d9a465',8);
        line(X+2,-13,X-4,2,'#fffce5',7);
       }
      });
     }else{
      dot(x,0,11,'#fbe8c388','#fff7cf',2);dot(x,0,5+sin(t*5),sugar)
     }
    }
    if(ready){
     arc(2,-3,20,.45,2.7,'#ffe9b4',3);
     for(let j=0;j<3;j++){
      let p=(age*.9+j*.29)%1;
      oval((j-1)*18+sin(p*6+j)*5,-19-p*48,5+p*6,7+p*9,'rgba(255,255,255,'+(.45*sin(Math.PI*p))+')');
     }
    }
  });
 }
 return {draw,down:press,move};
},
function icecream(){
 const flavors=[['#fff4c9','#ffce67','#db7024'],['#ffddda','#ff89a4','#bc2f5c'],['#e6fff3','#6de4ce','#218d8d'],['#ffdeb7','#af6b51','#692f29'],['#f1e4ff','#b498ff','#6b50b8'],['#fffccb','#b7e365','#689337']];
 const tubs=seq(4,i=>({x:62+92*i,y:73,k:(i+round)%6,i,at:-3}));
 const cones=seq(3,i=>({x:83+i*117,y:283,fl:[],stripe:[false,false,false]}));
 let pick=null,top=false;
 total=21;
 hint('Drag four scoops onto each cone');
 function add(x,y){
  let a=cones.find(a=>abs(a.x-x)<58);
  if(!a||y<106||y>325)return;
  for(let i=0;i<3;i++)if(!a.stripe[i]&&abs(y-(166+43*i))<31){
    api.stroke?.(13,x);
    a.stripe[i]=true;hit(a.x,166+43*i,42+i+round);return
  }
 }
 function down(x,y){
  if(top){add(x,y);return}
  if(y<=137){
   pick=tubs.find(a=>abs(a.x-x)<50);
   if(pick){pick.at=t;api.stroke?.(3,x);api.sfx(28+pick.i,x)}
  }
 }
 function up(x,y){
  if(pick){
   const a=cones.find(a=>abs(a.x-x)<58);
   if(a&&y>112&&a.fl.length<4){
    a.fl.push({k:pick.k,at:t});hit(a.x,a.y-11-(a.fl.length-1)*40,17+pick.i);
    if(n===12){top=true;hint('Swipe over the dots for sprinkles')}
   }
   pick=null
  }
 }
 function scoop(k,x,y,r,s){
  const p=flavors[k];
  put(x,y,0,()=>{
   oval(0,r*.26,r*.97,r*.86,'#6e312541');
   dot(0,0,r,rad(0,0,r,...p));
   for(let i=-3;i<=3;i++){
    let u=i*r*.258,v=r*(.71+.06*sin(i*8)-.035*i*i),b=r*(.21+.06*rnd(i));
    dot(u,v,b,rad(u,v,b,p[1],p[1],p[2]));
   }
   for(let i=0;i<16;i++){
    let a=TAU*rnd(i),v=rnd(i+22)*r*.72,X=cos(a)*v,Y=sin(a)*v;
    dot(X,Y,1.2+rnd(i+9)*1.9,i%5?p[2]+'4a':p[2]+'ab')
   }
   shine(0,0,r);
  },s)
 }
 function draw(){
  box(11,20,378,112,22,'#4055724b');box(11,14,378,112,22,grad(14,112,'#e7ffff','#89a7bd','#d4e4ef'),'#fff',3);
  for(let a of tubs){
   let p=flavors[a.k],j=t-a.at;
   box(a.x-42,23,84,94,17,'#5b7587','#fff',1.5);
   box(a.x-39,28,78,86,16,grad(28,86,...p));
   for(let i=-1;i<=1;i++){
    box(a.x+i*22-10,34,20,74,10,grad(34,74,p[0],p[1],p[1],p[2]));
    arc(a.x+i*22,49,8,-2.86,-1.4,'#fff8',3)
   }
   for(let i=0;i<12;i++)dot(a.x-29+rnd(i+a.i)*56,42+rnd(i+3)*58,2,p[2]+'91');
   if(j<.64){c.save();c.globalAlpha=1-cl(j*1.6);oval(a.x,70,28,34,rad(a.x,70,34,p[2],p[1]));c.restore()}
  }
  for(let a of cones)put(a.x,a.y,0,()=>{
   oval(0,106,28,7,'#35466a2d');
   poly([-43,0,43,0,0,111],grad(0,112,'#be662d','#ffc267','#d98135'),'#b6622d',3);
   c.save();c.clip();
   for(let i=-3;i<10;i++){
    for(let j of [-1,1]){
     line(j*48,i*15-48,-j*48,i*15+48,'#b9602c',5);
     line(j*48,i*15-49,-j*48,i*15+47,'#ffdc88',3);
    }
   }
   c.restore();
   box(-44,-4,88,12,5,grad(-4,12,'#fff2a1','#ed933c','#b55b2e'));
   for(let i=0;i<a.fl.length;i++){
    let q=a.fl[i],p=cl((t-q.at)*4.5);
    scoop(q.k,i%2?2:-2,-11-i*40-12*(1-p),42,.8+.2*p+.12*sin(Math.PI*p))
   }
   if(a.fl.length<4){
    let z=-11-a.fl.length*40;
    c.setLineDash([6,7]);dot(0,z,38,'#ffffff40','#fff',3);c.setLineDash([]);
    dot(0,z,13,'#18476945');line(-7,z,7,z,'#fff',3);line(0,z-7,0,z+7,'#fff',3)
   }
   if(top)for(let i=0;i<3;i++){
    let y=166+43*i-a.y;
    if(!a.stripe[i]){lit(0,y,11);dot(0,y,5,'#fff');continue}
    for(let j=0;j<16;j++){
     let X=-32+rnd(j+i*10)*63,Y=y-18+rnd(j+i*4+13)*35;
     line(X,Y+2,X+4,Y+(j%2?6:-2),'#63293665',4);
     line(X,Y,X+4,Y+(j%2?4:-4),['#ff377b','#fff6bd','#4fffee','#ffbd26','#883bb9'][j%5],3.8)
    }
    if(i===0)sugarGem(0,-160,13,0);
   }
  });
  if(pick)put(max(43,min(355,mx)),max(48,min(360,my-10)),-.4,()=>{
    box(-8,19,16,76,7,grad(19,76,'#8193a5','#ebeff9','#4e7083'));
    dot(0,3,42,grad(-40,82,'#fff','#8099aa','#d6e7f5'));
    scoop(pick.k,0,-2,40,1);
  });
 }
 return {draw,down,move:(x,y,ox,oy)=>{if(top)across(add,x,y,ox,oy);else if(pick)api.stroke?.(3,x)},up};
}];
const game=games[index]();
return {
 draw(ctx,seconds,dt){c=ctx;t=seconds;c.save();c.lineCap='round';c.lineJoin='round';game.draw(dt);c.restore()},
 down(x,y){held=true;mx=x;my=y;game.down(x,y)},
 move(x,y){if(!held)return;game.move?.(x,y,mx,my);mx=x;my=y},
 up(x=mx,y=my){if(held)game.up?.(x??mx,y??my);held=false}
};
};
