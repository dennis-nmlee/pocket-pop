// A star in each strand starts the remaining coins tumbling in both directions.
window.rush=function(index,round,api){
 let rows=[],wave=0,t=0,earned=0,at=0,ready=true,over=false,prev=null;
 const {sin,cos,PI,hypot,min,max}=Math,TAU=2*PI;
 const swatches=['#19bbe2','#fa639a','#7a65f5','#00b596','#fd8b39','#397ce9'];
 function set(){
  at=t;const rotate=(wave+index+round)%2;
  rows=Array.from({length:6},(_,j)=>{
   let base=49+60*j,clr=swatches[(j+wave+round)%6],id=(j*5+index+round+wave*3)%6;
   return {clr,id,when:null,coins:Array.from({length:6},(_,i)=>{
    let x=50+60*i,y=base+10*sin(i*.93+wave*2.4);
    return {x:rotate?y:x,y:10+(rotate?x:y),j,i,star:i===id,pop:false}
   })}
  })
 }
 function mark(x,y){
  if(over||!ready)return;
  for(const r of rows){
   if(r.when!==null)continue;
   const a=r.coins[r.id];
   if(hypot(a.x-x,a.y-y)<=36){r.when=t;api.sfx(81,a.x)}
  }
 }
 function move(x,y){
  if(!prev)return;
  const [X,Y]=prev,n=Math.ceil(hypot(x-X,y-Y)/12);
  for(let i=1;i<=n;i++)mark(X+(x-X)*i/n,Y+(y-Y)*i/n);prev=[x,y]
 }
 function draw(c,T,dt){
  t=T;if(over)return;
  let all=true;
  c.save();c.lineCap='round';c.lineJoin='round';
  for(const r of rows){
   const pending=r.coins.filter(a=>!a.pop);
   if(!pending.length)continue;
   c.globalAlpha=r.when!==null?.27:.83;
   c.beginPath();for(let a of r.coins)c.lineTo(a.x,a.y);
   c.strokeStyle='#fff';c.lineWidth=13;c.stroke();c.strokeStyle=r.clr;c.lineWidth=7;c.stroke();c.globalAlpha=1;
   for(const a of pending){
    let j=Math.abs(a.i-r.id),age=r.when===null?-1:t-r.when-j*.076;
    if(age>=0){
     a.pop=true;api.hit(a.x,a.y,++earned/108,14+earned%14);
     if(earned===108)over=true;
     continue
    }
    all=false;
    c.save();c.translate(a.x,a.y);
    let v=min(1,.4+(t-at)*3.2);
    let rad=(a.star?26+1.6*sin(t*6):19)*v;
    if(a.star){
     c.rotate(sin(t*5)*.08);
     c.beginPath();c.arc(0,0,rad+2,0,TAU);c.fillStyle=r.clr;c.fill();c.lineWidth=3;c.strokeStyle='#fff';c.stroke();
     c.drawImage(api.image('i1'),-rad,-rad,2*rad,2*rad)
    }else{
     c.beginPath();c.arc(0,0,rad,0,TAU);c.fillStyle='#deffffb0';c.fill();c.lineWidth=2.4;c.strokeStyle='#ffffff';c.stroke();
     c.drawImage(api.image('i0'),-rad,-rad,2*rad,2*rad)
    }
    c.restore()
   }
  }
  c.restore();
  if(all&&!over){wave++;set();api.sfx(80,200)}
 }
 set();api.hint('Tap the stars to set off a chain');
 return {draw,down(x,y){mark(x,y);prev=[x,y]},move,up(){prev=null}}
};
