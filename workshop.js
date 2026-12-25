/* Six repair bench games, drawn in a 400×420 playfield. */
window.workshop = function(index,round,api){
  let c,t=0,dt=0,press=false,px=-100,py=-100,done=false;
  const {cos,sin,atan2,hypot,PI}=Math, tau=2*PI,R=round;
  const arr=(n,f)=>Array.from({length:n},(_,i)=>f(i)),
    unit=n=>Math.min(1,Math.max(0,n)), d=(x,y,X=px,Y=py)=>hypot(x-X,y-Y),
    turn=a=>atan2(sin(a),cos(a)), mix=(a,b,v)=>a+(b-a)*unit(v),
    hint=s=>api.hint(s),hit=(x,y,p,s)=>{if(done)return;done=p>=1;api.hit(x,y,p,s)};
  const ice=['#fffffb','#e9f7ff','#a7c5d6','#647999','#435070','#2d354d'],
    brass=['#fffad9','#ffea90','#fdbb45','#db771c','#9d4913','#562c29'],
    dark=['#d0e9f7','#789eb5','#3d607a','#253a58','#182a47','#101b35'],
    colors=[['#fffafa','#ffbab0','#ff7364','#e34556','#b72c51','#612e4c'],
      ['#fffeef','#9effee','#34dfc7','#0fada6','#0e717f','#18415e'],
      brass,['#fffaff','#e7ccff','#b792fa','#8862dd','#5b40a9','#373073'],
      ['#ffffff','#a3eaff','#48bbff','#277bdb','#304e9e','#1e3762']],
    mint='#7cfff2',gold='#ffdf64',white='#fff',ink='#102440';
  function gradient(g,cols){cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
  function line(x,y,X,Y,...cols){return gradient(c.createLinearGradient(x,y,X,Y),cols)}
  function shade(y,h,p){return line(0,y,0,y+h,p[1],p[2],p[3])}
  function con(x,y,p,spin=0){let g=c.createConicGradient?c.createConicGradient(spin,x,y):c.createLinearGradient(x-95,y-50,x+95,y+50);
    return gradient(g,[p[2],p[1],p[0],p[1],p[3],p[2],p[1],p[3],p[2],p[0],p[1],p[3],p[2]])}
  function path(f,s,w=1){if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
  function oval(x,y,rx,ry,f,s,w){c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);path(f,s,w)}
  function dot(x,y,r,f,s,w){oval(x,y,r,r,f,s,w)}
  function arc(x,y,r,a,b,s,w){c.beginPath();c.arc(x,y,r,a,b);path(null,s,w)}
  function box(x,y,w,h,r,f,s,z){c.beginPath();c.roundRect(x,y,w,h,r);path(f,s,z)}
  function stroke(points,s,w=1){c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);path(null,s,w)}
  function wrap(x,y,a,k,fn){c.save();c.translate(x,y);if(a)c.rotate(a);if(k!==1)c.scale(k,k);fn();c.restore()}
  function soft(x,y,w,h,a=.18){wrap(x,y,0,1,()=>{c.scale(w,h);dot(0,0,1,gradient(c.createRadialGradient(0,0,0,0,0,1),['rgba(28,47,76,'+a+')','rgba(28,47,76,'+a*.63+')','rgba(28,47,76,0)']))})}
  function plate(x,y,w,h,r,p,depth=6){
    box(x,y+depth+2,w,h,r,'#252f5038');box(x,y+depth,w,h,r,line(x,0,x+w,0,p[4],p[3],p[5],p[4]),p[5],1.3)
    box(x,y,w,h,r,shade(y,h,p),p[4],1.2);box(x+1.6,y+1.5,w-3.2,h-3.2,r-1,null,line(0,y,0,y+h,p[0],'#ffffff0c'),2)
  }
  function disc(x,y,r,p,depth=3,spin=0){
    dot(x,y+depth+2,r+1,'#16203950');dot(x,y+depth,r,line(x-r,0,x+r,0,p[3],p[4],p[5],p[3]),p[5],1.2);
    dot(x,y,r,con(x,y,p,spin),p[4],1.2);dot(x,y,r-1.6,null,line(0,y-r,0,y+r,p[0],'#ffffff10'),1.7)
  }
  function screw(x,y,r,p=ice,a=.74){
    disc(x,y,r,p,1.5);wrap(x,y,a,1,()=>{
      for(let j=0;j<2;j++){box(-r*.62,-r*.16+1,r*1.24,r*.32,r*.08,p[0]);box(-r*.62,-r*.2,r*1.24,r*.36,r*.09,p[5]);c.rotate(PI/2)}
    })
  }
  function spot(x,y,r=26,col=gold){
    const f=(t*1.25)%1;c.save();c.globalAlpha*=1-f;dot(x,y,r+9*f,null,col,2.6);c.restore();
    dot(x,y,r,null,col,2.4);dot(x,y-r,3,white);
  }
  function star(x,y,r){
    c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r,y);c.quadraticCurveTo(x,y,x,y+r)
    c.quadraticCurveTo(x,y,x-r,y);c.quadraticCurveTo(x,y,x,y-r);path(white)
  }
  function gear(x,y,r,p,a,ghost=false){
    wrap(x,y,a,1,()=>{
      const n=Math.round(r*.48)+5;const step=tau/n; c.beginPath()
      for(let j=0;j<n;j++)for(let k of [0,.18,.25,.58,.65,.82]){
        let b=(j+k)*step,q=r*(k===.25||k===.58?1:.865); c.lineTo(q*cos(b),q*sin(b))
      }c.closePath()
      if(ghost){path('#08182b',p[2],1.5);dot(0,0,6,p[1]);return}
      path(con(0,0,p),p[4],1);dot(0,0,r*.77,null,p[3],1.3);dot(0,0,r*.63,dark[5],p[0],1);
      for(let i=0;i<6;i++){c.rotate(tau/6);box(-r*.073,0,r*.146,r*.72,1,line(-r*.073,0,r*.073,0,p[1],p[2],p[3]))}
      dot(0,0,r*.34,con(0,0,p),p[4]);dot(0,0,r*.2,p[5]);dot(0,0,r*.105,ice[1])
    })
  }
  function watch(){
    const accent=[colors[1],colors[0],colors[3],colors[4]][R], cx=200,cy=165,n=3+Math.min(2,R),
      places=[[154,131,39],[219,125,28],[252,181,36],[187,196,31],[142,214,17]],
      screws=arr(4,i=>[cx+cos(PI/4+i*PI/2)*117,cy+sin(PI/4+i*PI/2)*117]),
      parts=arr(n,i=>{let [x,y,r]=places[i];return {x,y,r,p:[brass,ice,accent,colors[(R+3)%5],brass][i],bx:200+((i+1)%n-(n-1)/2)*(350/n),by:359,q:0}})
    let phase=0,cnt=0,held=-1,filled=arr(4,i=>0),drag=-1,edge=-9;
    let total=8+2*n,points=0
    hint('Hold each screw to loosen it')
    function pick(){
      if(done)return
      if(phase===0||phase===3){
        let j=screws.findIndex(([x,y],i)=>filled[i]<1&&d(x,y)<38);
        held=j;
      }else if(phase===1){
        let i=parts.reduce((j,g,i)=>g.q===0&&d(g.x,g.y)<g.r+10&&(j<0||d(g.x,g.y)<d(parts[j].x,parts[j].y))?i:j,-1)
        if(i>=0){let g=parts[i];api.stroke?.(21,g.x);g.q=1;g.start=t;cnt++;hit(g.x,g.y,++points/total,67+i)
          if(cnt===n){phase=2;cnt=0;hint('Drag gears to matching outlines')}}
      }else {
        drag=parts.findIndex(g=>g.q===1&&d(g.bx,g.by)<Math.max(g.r+12,35))
        if(drag>=0)api.stroke?.(21,px)
      }
    }
    function move(){
      if(phase===0||phase===3)pick();
      if(drag<0)return
      api.stroke?.(21,px)
      let g=parts[drag];if(d(g.x,g.y)<Math.max(30,g.r+6)){g.q=2;drag=-1;cnt++;hit(g.x,g.y,++points/total,74+cnt)
        if(cnt===n){phase=3;edge=t;filled.fill(0);cnt=0;hint('Hold each screw to tighten it')}
      }
    }
    function draw(){
      if(held>=0&&press&&filled[held]<1){
        let i=held,[x,y]=screws[i],q=filled[i],z=filled[i]=unit(q+dt*1.52)
        api.stroke?.(22,x)
        if(z===1){cnt++;hit(x,y,++points/total,phase===0?75:70);held=-1
          if(cnt===4&&phase===0){phase=1;edge=t;cnt=0;hint('Tap the large gears to lift them')}}
        else if((q*4|0)!==(z*4|0))api.sfx(71+(z*4|0),x)
      }
      soft(200,192,173,143,.42)
      for(let y of [13,239]){
        plate(141,y,118,72,16,accent)
        for(let x of [151,249])for(let k=0;k<8;k++)box(x,y+7+k*8,2,5,1,accent[1])
      }
      plate(327,142,26,44,7,brass,3);
      for(let i=0;i<6;i++)stroke([336,150+i*5,350,150+i*5],brass[4],1.5)
      disc(cx,cy,139,ice,7);disc(cx,cy,131,brass);dot(cx,cy,126,ink);
      for(let i=0;i<60;i++)wrap(cx,cy,i*tau/60,1,()=>box(-1,-124,2,i%5===0?10:5,1,i%5===0?brass[1]:ice[3]))
      dot(cx,cy,109,con(cx,cy,dark),ice[2],2)
      for(let [x,y,r] of [[234,232,22],[175,240,16],[165,74,12],[267,127,19],[120,171,12],[218,79,14],[117,200,11],[190,74,10]])
        gear(x,y,r,r%2?ice:brass,t*(r%2?-.54:.54))
      for(let i=0;i<parts.length;i++){
        let g=parts[i];if(g.q===1) gear(g.x,g.y,g.r,g.p,0,true);
        else gear(g.x,g.y,g.r,g.p,phase===1?0:t*(i%2?-.54:.54))
        if(phase===1&&g.q===0)spot(g.x,g.y,g.r*.89,mint)
        if(phase===2&&drag===i){dot(g.x,g.y,g.r,g.p[1]+'99');spot(g.x,g.y,g.r,g.p[1])}
      }
      let cover=phase===0?1:phase===1?1-unit((t-edge)*3):phase===3?unit((t-edge)*3):0;
      if(cover>0){
        c.save();c.globalAlpha=cover
        dot(cx,cy,107,line(104,75,302,242,'#f2feff7c','#ffffff12','#ddfaff15','#ffffff3a'),ice[0],1.2)
        for(let i=0;i<12;i++)wrap(cx,cy,tau*i/12,1,()=>{box(-3,-101,6,15,2,brass[1],brass[4]);})
        for(let [a,l,w,p] of [[-1.03,64,7,ice],[1.03,84,6,ice],[t*.8,90,2,colors[0]]])
          wrap(cx,cy,a,1,()=>box(-w/2,-l,w,l+16,w/2,p[1],p[5],1.3))
        screw(cx,cy,9,brass);arc(cx,cy,97,3.56,4.21,'#ffffff98',4);star(259,89,10+3*sin(t*4));c.restore()
      }
      screws.forEach(([x,y],i)=>{
        dot(x,y,15,dark[5],ice[3],2)
        let q=filled[i];if(phase===3||q<1)screw(x,y,13,phase===0?ice:brass,q*10*(phase===3?1:-1)+.6);
        if((phase===0||phase===3)&&q<1){spot(x,y,19,mint);if(q>0)arc(x,y,20,-PI/2,tau*q-PI/2,brass[1],5)}
      })
      plate(14,312,372,87,24,dark,4)
      for(let g of parts){dot(g.bx,g.by-3,g.r+1,dark[5],dark[3],2);dot(g.bx,g.by-3,6,dark[3])}
      for(let [i,g] of parts.entries())if(g.q===1&&i!==drag){let u=1-(1-unit((t-g.start)*2.8))**3;gear(mix(g.x,g.bx,u),mix(g.y,g.by-3,u),g.r,g.p,u*tau)}
      if(drag>=0){let g=parts[drag];gear(px,py,g.r,g.p,0)}
    }
    return {down:pick,move,up(){drag=-1;held=-1},draw}
  }
  function camera(){
    let paint=[colors[0],colors[4],colors[1],colors[3]][R], phase=0,rot=0, prev=null, flash=-2,
      cx=199,cy=231, n=27+R*5,count=0,turns=.75+.09*R,target=tau*turns,ix=0,shots=0,frames=3,
      dust=arr(n,i=>{let a=i*2.4, r=80*Math.sqrt(i/n);return {x:cx+cos(a)*r,y:cy+sin(a)*r,r:14+6*sin(i*57)**2,at:-1}}),
      stains=arr(12,i=>({x:(i%2?71:326)+14*sin(i*2),y:146+(i>>1)*34,r:17-4*sin(i*7),at:-1}))
    hint('Rub the dust off the lens')
    function act(){
      if(done)return
      if(phase<2){
        let arr=phase?stains:dust;
        if(phase===0?d(cx,cy)<112:stains.some(g=>d(g.x,g.y)<32))api.stroke?.(phase===0?10:8,px)
        for(let g of arr)if(g.at<0&&d(g.x,g.y)<32){g.at=t;count++;hit(g.x,g.y,.46*count/(n+12),28+count%10)}
        if(arr.every(g=>g.at>=0)){phase++;hint(phase===1?'Wipe both sides of the camera':'Turn the lens to focus')}
      }else if(phase===2){
        const angle=atan2(py-cy,px-cx);
        if(d(cx,cy)<22){prev=null;return}
        if(prev!==null){
          if(Math.abs(turn(angle-prev))>.001)api.stroke?.(21,px)
          rot=Math.min(target,rot+Math.abs(turn(angle-prev)));let step=rot/target*19|0;
          if(step!==ix){ix=step;hit(cx+cos(angle)*99,cy+sin(angle)*99,.46+shots*.18+rot/target*.15,67+ix%10)}
          if(rot>=target){phase++;hint('Tap the red shutter button')}
        }
        prev=angle;
      }else if(d(74,82)<42){
        flash=t;shots++;hit(74,82,shots===frames?1:.46+shots*.18,53)
        if(!done){phase=2;rot=0;prev=null;ix=0;hint('Turn the lens for the next photo')}
      }
    }
    function landscape(j){
      const photo=api.photo?.(j)
      if(photo?.naturalWidth&&photo.complete){
        const size=photo.naturalWidth
        c.drawImage(photo,0,(photo.naturalHeight-size)/2,size,size,-60,-60,120,120)
        return
      }
      const sky=[['#9184f8','#ffb892','#ffedb3'],['#ff9369','#ffcc79','#fff4ce'],['#81ddea','#c4ebee','#fbf3c6'],['#413d8d','#5e7bc8','#efa4ca']][(j+R)%4]
      const land=[['#8257ac','#54366f'],['#ee745a','#94514c'],['#379fa3','#236c76'],['#2d3e85','#223163']][(j+R)%4]
      box(-60,-60,120,120,1,line(0,-60,0,60,...sky))
      dot(-25+j*20,-19,14,'#fff7cc')
      for(let i=0;i<2;i++){
        c.beginPath();c.moveTo(-60,60)
        for(let k=-1;k<6;k++)c.lineTo(-55+k*27,6+i*20+15*sin(k*8+R+j*7+i*3))
        c.lineTo(60,60);c.closePath();path(land[i])
      }
      for(let i=0;i<3;i++){let x=-5+i*11,y=-31+8*sin(i*7);stroke([x-4,y-2,x,y,x+4,y-2],land[1],1.1)}
    }
    function draw(){
      soft(200,337,198,62,.46);soft(200,230,195,168,.5)
      plate(33,80,84,36,7,ice,3);plate(47,65,54,23,10,colors[0],5)
      plate(281,66,62,41,8,dark,3)
      for(let i=0;i<12;i++)box(286+4.7*i,69,2,25,1,ice[2])
      plate(124,39,152,88,20,ice);plate(141,49,118,55,15,dark)
      box(153,56,94,39,10,line(157,56,191,116,'#65d7db','#193155','#502648','#3d6487'),ink,3)
      box(161,62,34,7,3,'#ffffff82')
      plate(16,95,368,253,33,ice,8);box(16,142,368,180,2,shade(142,180,paint),paint[4],1.5)
      for(let i=0;i<3;i++)for(let y=164;y<310;y+=8)box(25+5*i,y+(i%2)*3,2,4,1,paint[4])
      screw(36,119,6);screw(364,119,6)
      plate(274,106,68,26,6,dark,2);for(let i=0;i<9;i++)box(279+i*7,110,5.5,18,1,i%3?ice[0]:ice[1])
      disc(80,119,11,brass,1);dot(80,119,6,colors[0][3])
      soft(cx,cy+9,149,151,.58);disc(cx,cy,129,ice,6);disc(cx,cy,118,dark,5);dot(cx,cy,111,ink)
      for(let i=0;i<92;i++)wrap(cx,cy,i*tau/92+rot,1,()=>box(-1,-116,2,i%4===0?14:9,1,i%4===0?brass[1]:ice[3]))
      disc(cx,cy,100,brass,1);dot(cx,cy,94,dark[5])
      const u=rot/target
      dot(cx,cy,89,gradient(c.createRadialGradient(cx,cy+12,6,cx,cy,88),['#07192e','#171534','#5a4174','#2d6691','#0f294e']))
      wrap(cx,cy,rot*.4,1,()=>{
        for(let i=0;i<9;i++){
          c.rotate(tau/9)
          c.beginPath();c.moveTo(0,-79);c.quadraticCurveTo(54,-67,65,-43);c.lineTo(14,-50+34*u);c.lineTo(-13,-50+34*u);c.closePath();path(line(0,-79,0,-16,'#9efbee51','#07112c78'),'#17204494')
        }
      });
      dot(cx,cy,50-34*u,'#0c142f',dark[3],1);
      if(u>.5){
        c.save();c.globalAlpha=unit((u-.5)*2)
        dot(cx,cy,58,null);c.clip();wrap(cx,cy,0,1,()=>landscape(Math.min(shots,2)));c.restore()
      }
      oval(cx-35,cy-31,26,16,'#e5fcff7a');dot(cx-50,cy-27,7,'#effcffd4')
      arc(cx,cy,74,.3,1.45,'#f48cf07d',7);arc(cx,cy,82,3.4,4.66,'#70f9f7c9',4);
      for(let g of stains.concat(dust)){
        if(g.at!==-1&&t-g.at>.26)continue
        let h=g.at===-1?1:(1-unit((t-g.at)/.26))
        wrap(g.x,g.y,g.x*.8,h,()=>{
          oval(0,0,g.r,g.r*.86,'#8a5a42cd');dot(g.r*.56,6,g.r*.65,'#a4744ed9');
          dot(2,-3,g.r*.7,'#bd9361ca');dot(-9,-g.r,3,'#e1bd8e');dot(0,3,2,'#ffedca');dot(6,-6,1,'#ffedca')
        })
      }
      if(phase<2){
        let a=phase?stains:dust,g=a.find(g=>g.at===-1);
        if(g)spot(g.x,g.y,23,mint)
      }else if(phase===2){
        dot(cx,cy,122,null,'#243351',6);if(u>0)arc(cx,cy,122,-PI/2,tau*u-PI/2,mint,6)
        const a=t*2;spot(cx+111*cos(a),cy+111*sin(a),17,mint)
      }else{
        star(cx+55,cy-35,14);star(cx+37,cy-18,5)
        if(!done)spot(74,78,30,gold)
      }
      if(t-flash<.5){c.save();c.globalAlpha=unit(1-(t-flash)/.5);dot(308,120,76,gradient(c.createRadialGradient(308,120,5,308,120,77),[white,'#ffffff00']));c.restore()}
      if(phase>=2)for(let i=0;i<frames;i++){
        const x=118+i*82
        if(i>=shots){box(x-34,331,68,69,6,'#15305270','#ffffffaa',1.5);star(x,367,7);continue}
        const fade=i===shots-1?unit((t-flash)*4):1
        wrap(x,360-64*(1-fade),.07*(i-1),1,()=>{
          box(-35,-29,70,72,6,'#15254745')
          box(-35,-32,70,72,6,white,ice[3],1)
          c.save();box(-30,-27,60,55,2,ice[1]);c.clip();wrap(0,0,0,.52,()=>landscape(i));c.restore()
        })
      }
    }
    return {draw,down:act,move:act,up(){prev=null}}
  }
  function circuit(){
    const paths=[],rows=8,cols=7
    let order=arr(rows,j=>arr(cols,i=>[56+48*(j%2===0?i:6-i),45+j*46])).flat()
    if(R===2||R===3){
      // Clockwise spiral in the advanced sets.
      let l=0,r=6,u=0,b=7;order=[]
      let add=(i,j)=>order.push([56+48*i,45+46*j])
      while(l<=r&&u<=b){
        for(let i=l;i<=r;i++)add(i,u);u++
        for(let j=u;j<=b;j++)add(r,j);r--
        if(u<=b){for(let i=r;i>=l;i--)add(i,b);b--}
        if(l<=r){for(let j=b;j>=u;j--)add(l,j);l++}
      }
    }
    if(R===1||R===3)order=order.map(([x,y])=>[y-6,409-x])
    if(R>1)order=order.map(([x,y])=>[400-x,y])
    let z=0
    for(let len of [[9,12,13,11,11],[10,12,9,10,7,8],[15,12,16,13],[17,21,18]][R]){
      paths.push(order.slice(z,z+len));z+=len
    }
    let count=0,submitted=0,charge=0,active=-1
    hint('Trace the glowing wire end to end')
    function act(){
      if(done)return
      if(count===order.length){
        let [x,y]=paths[submitted][0]
        if(d(x,y)>38)active=-1
        else active=submitted
        return
      }
      let [x,y]=order[count]
      if(d(x,y)<32){
        api.stroke?.(23,x)
        count++;hit(x,y,.75*count/order.length,41+count%13)
        if(count===order.length)hint('Hold the flashing lights to test')
      }
    }
    function draw(){
      if(!done&&press&&active===submitted){
        let [x,y]=paths[submitted][0],f=charge;charge=unit(charge+dt*1.65)
        api.stroke?.(23,x)
        if(charge===1){submitted++;active=-1;charge=0;hit(x,y,.75+.25*submitted/paths.length,42+submitted)}
        else if((charge*4|0)!==(f*4|0))api.sfx(47+(charge*4|0),x)
      }
      soft(200,335,196,87,.46);plate(13,16,374,384,27,dark)
      const pc=['#175775','#2a446a','#335269','#364376'][R]
      box(22,24,356,366,22,line(0,23,0,392,pc,ink),ink,2)
      for(let i=0;i<70;i++){
        let x=36+(i*73)%308,y=40+(i*53)%313
        stroke([x,y,x+10,y,x+19,y+9,x+29,y+9],'#a5f4ff24',1);dot(x+29,y+9,1.9,'#a5f4ff38')
      }
      for(let x of [30,370])for(let y of [32,382])screw(x,y,6,ice)
      let z=0
      paths.forEach((a,i)=>{
        const col=['#66f7e8','#ffce57','#ff8fbd','#91c3ff','#b5ff85','#ffba8a'][i]
        const u=Math.max(0,Math.min(count-z,a.length)),active=u<a.length&&count>=z
        stroke(a.flat(),'#0c1d36',14);stroke(a.flat(),active?'#44869a':'#334a66',9)
        if(u>1){
          let b=a.slice(0,u).flat()
          stroke(b,col+'52',19);stroke(b,col,10);stroke(b,'#ffffffa0',3)
        }
        a.forEach(([x,y],j)=>{
          if(j===0||j===a.length-1){box(x-16,y-16,32,32,9,ink,brass[3],1.5)}
          if(j<u){dot(x,y,13,col+'42');dot(x,y,10,col,ink,1.6);dot(x,y,5,white)}
          else {dot(x,y,9,ink,active?col:dark[2],2);dot(x,y,3,active?col:dark[2])}
          if(j===u&&active){spot(x,y,17,col);dot(x,y,10,col);dot(x,y,6,white)}
        })
        if(active&&u+1<a.length){
          let [x,y]=a[u],[X,Y]=a[u+1],f=(t*1.7)%1;
          dot(mix(x,X,f),mix(y,Y,f),3.6,white)
        }
        if(count===order.length){
          const [x,y]=a[0]
          if(i<submitted){star(x,y,18);const k=(t*8)%a.length,pt=a[k|0];star(pt[0],pt[1],13)}
          if(i===submitted){
            dot(x,y,18,ink);dot(x,y,12,col);star(x,y,9)
            spot(x,y,19,gold)
            if(charge>0)arc(x,y,19,-PI/2,tau*charge-PI/2,mint,5)
          }
        }
        z+=a.length
      })
    }
    return {draw,down:act,move:act}
  }
  function keyboard(){
    const shell=[colors[4],colors[3],colors[1],colors[0]][R]
    const keys=arr(30,i=>({x:52.5+59*(i%6),y:91+61*(i/6|0),q:0,at:-2,
      p:colors[([0,2,1,4,3][i/6|0]+R)%5],key:'QWERTYUIOPASDFGHJKLZXCVBNM!?@#'[i]}))
    let stage=0,limit=12+4*R, taps=0, count=0,lit=R*4+2
    hint('Swipe over the empty sockets')
    function act(){
      if(done)return
      const i=keys.findIndex(k=>Math.abs(k.x-px)<30&&Math.abs(k.y-py)<32)
      if(i<0)return
      const g=keys[i]
      if(stage<2){
        if(g.q!==stage)return;g.at=t;g.q++
        api.stroke?.(stage===0?23:14,g.x)
        hit(g.x,g.y,++count/(60+limit),stage===0?67+i%9:42+i%12)
        if(count===30){stage=1;hint('Swipe to snap on the keycaps')}
        if(count===60){stage=2;hint('Tap the glowing keys to test them')}
      }else if(i===lit){
        api.stroke?.(14,g.x)
        g.at=t;taps++;lit=(lit+7+6*(taps%3))%30
        hit(g.x,g.y,++count/(60+limit),41+i%13)
      }
    }
    function draw(){
      soft(200,351,193,58,.38);plate(11,33,378,341,28,shell,9)
      plate(23,60,354,305,13,dark,4);box(23,61,354,304,14,ink)
      plate(163,22,74,21,7,dark,2);box(175,25,50,14,4,ink)
      for(let i=0;i<10;i++)box(178+i*4.5,28,2,7,1,brass[2])
      for(let x of [33,367])screw(x,49,5,ice)
      for(let i=0;i<3;i++)dot(306+i*12,48,4,i<=stage?mint:shell[5],ink,1.4)
      keys.forEach(({x,y,q,p,at,key},i)=>{
        const age=unit((t-at)*5), depressed=6*sin(age*PI)
        const test=stage===2&&lit===i&&!done
        if(q===0){
          box(x-23,y-23,46,46,10,dark[3],dark[2],1.4)
          box(x-18,y-18,36,36,6,dark[5],dark[4],1)
          dot(x,y,7,ink,dark[3],1.3)
          for(let j of [-1,1])dot(x+j*10,y-j*9,3.9,brass[2],dark[5],1.5)
          box(x-13,y+12,12,2,1,ice[2])
        }else if(q===1){
          wrap(x,y-2+depressed,0,1,()=>{
            plate(-23,-22,46,44,9,ice,4);box(-17,-16,34,32,6,shade(-16,32,dark))
            plate(-13,-15,26,26,5,p,4)
            for(let j=0;j<2;j++){c.rotate(PI/2);box(-2.7,-9,5.4,18,1,p[5])}
          })
        }else{
          wrap(x,y-5+(test?-3:depressed),0,1,()=>{
            if(test){c.shadowColor=gold;c.shadowBlur=17}
            plate(-26,-24,52,49,11,test?brass:p,test?9:7)
            const p1=test?brass:p
            box(-23,-22,46,42,10,line(0,-22,0,20,p1[0],p1[1]),p1[1],1)
            box(-20,-20,40,38,8,line(0,-20,0,18,p1[1],p1[0]))
            c.font='900 21px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=p1[5];c.fillText(key,0,0)
            if(test){box(-25,-23,50,47,11,null,gold,4);star(18,-15,7+2*sin(t*6))}
          })
        }
      })
      const g=stage===2?keys[lit]:keys.find(g=>g.q===stage)
      if(g&&!done)spot(g.x,g.y-(stage===2?8:0),stage===2?30:22,stage===2?gold:mint)
    }
    return {draw,down:act,move:act}
  }
  function sort(){
    const n=R<2?3:4,cols=R<2?5:6,rows=R===0?3:4,
      nbolts=rows*cols,bins=arr(n,i=>({x:14+372*(i+.5)/n,y:345,
        p:colors[([0,1,2,3][i]+R)%5],count:0})),
      pattern=arr(nbolts,i=>i%n)
    for(let i=nbolts-1;i>0;i--){
      let j=Math.floor(Math.abs(sin(122*i+R*73))*(i+.99));[pattern[i],pattern[j]]=[pattern[j],pattern[i]]
    }
    let bolts=arr(nbolts,i=>({x:24+(i%cols+.5)*352/cols+3*cos(13*i),
      y:28+(Math.floor(i/cols)+.5)*238/rows+3*sin(13*i),
      a:sin(i*5+R)*.83,bin:pattern[i],into:-1})),
      active=null,dropped=0,dx=0,dy=0
    hint('Drag screws into matching trays')
    function down(){
      if(done)return
      let g=bolts.filter(g=>g.into<0).sort((a,b)=>d(a.x,a.y)-d(b.x,b.y))[0]
      if(g&&d(g.x,g.y)<41){active=g;api.sfx(68+g.bin,px);dx=px-g.x;dy=py-g.y}
    }
    function move(){
      if(!active)return
      api.stroke?.(21,px)
      let g=active,b=bins[g.bin]
      if(py>=280&&Math.abs(px-b.x)<190/n+11){
        active=null;g.sx=px-dx;g.sy=py-dy;g.into=t;g.num=b.count++
        hit(b.x,b.y,++dropped/nbolts,73+g.bin)
      }
    }
    function shape(i,x,y,r,s){
      if(i===0)dot(x,y,r,s)
      else if(i===1)box(x-r,y-r,r*2,r*2,1,s)
      else if(i===2){c.beginPath();c.moveTo(x,y-r*1.2);c.lineTo(x+r*1.15,y+r*.9);c.lineTo(x-r*1.15,y+r*.9);c.closePath();path(s)}
      else wrap(x,y,PI/4,1,()=>{box(-r,-r*.35,r*2,r*.7,1,s);box(-r*.35,-r,r*.7,r*2,1,s)})
    }
    function bolt(g,x,y,a,k){
      const p=bins[g.bin].p
      wrap(x,y-2,a,k,()=>{
        soft(1,8,30,31,.39)
        box(-8,0,16,27,6,line(-8,0,8,0,ice[4],ice[1],ice[2],ice[4]),ice[5],1.5)
        for(let i=0;i<4;i++){let h=7+i*5;stroke([-9,h+1,9,h-2],dark[5],3.6);stroke([-9,h,9,h-3],ice[1],2.5)}
        disc(0,-9,19,p,4);dot(0,-9,15,shade(-25,30,p),p[0],1)
        shape(g.bin,0,-7,8,p[1]);shape(g.bin,0,-9,8,p[5])
        arc(0,-9,17,3.55,4.55,white,2)
      })
    }
    function draw(){
      soft(200,243,195,63,.35);plate(15,19,370,252,27,dark)
      box(25,27,350,236,19,line(0,28,0,262,dark[5],dark[3]),dark[5],2)
      for(let g of bolts){dot(g.x,g.y,25,'#0f213862','#446982',1.4);if(g!==active&&g.into<0)bolt(g,g.x,g.y,g.a,1)}
      bins.forEach(({x,y,p},i)=>{
        let w=372/n-8;plate(x-w/2,291,w,101,19,p)
        box(x-w/2+7,298,w-14,67,13,line(0,298,0,364,p[5],p[4]),p[5],1)
        shape(i,x,331,15,p[2]);shape(i,x,378,8,p[0])
        if(active&&active.bin===i){box(x-w/2+2,293,w-4,97,16,null,white,3);spot(x,331,24,p[0])}
      })
      for(let g of bolts)if(g.into>=0){
        const b=bins[g.bin],u=1-(1-unit((t-g.into)*4))**3
        bolt(g,mix(g.sx,b.x+(g.num%3-1)*21,u),mix(g.sy,316+(g.num/3|0)*27,u),g.a*(1+u),1.12-.6*u)
      }
      if(active)bolt(active,px-dx,py-dy,active.a*.4,1.12)
    }
    return {draw,down,move,up(){move();active=null}}
  }
  function safe(){
    const cx=200,cy=225, n=8+2*R, p=[colors[4],colors[0],colors[3],colors[1]][R]
    let count=0, angle=-PI/2,prev=null,goal=angle,last=0,progress=0,finished=-1,locked=false
    function next(){
      goal=angle+(count%2===0?1:-1)*PI*(.55+.42*Math.abs(sin(count*45+R*94)))
      last=Math.abs(goal-angle);progress=0
      hint('Turn the dial to the gold star')
    }
    next()
    function act(){
      if(done)return
      if(d(cx,cy)<24){prev=null;return}
      let a=atan2(py-cy,px-cx)
      if(prev!==null){
        let change=turn(a-prev),diff=turn(goal-angle)
        if(locked&&Math.sign(diff)!==Math.sign(change)){prev=a;return}
        locked=false
        if(Math.abs(change)>.01){
          api.stroke?.(20,px)
          const current=Math.floor(angle*8);angle+=change
          if(Math.abs(turn(goal-angle))<.16||(Math.sign(diff)===Math.sign(change)&&Math.abs(diff)<Math.abs(change))){
            angle=goal;count++;prev=null;
            hit(cx+cos(angle)*137,cy+sin(angle)*137,count/n,77+count%3)
            if(count===n){finished=t;return}
            next();locked=true;return
          }
          let q=unit(1-Math.abs(turn(goal-angle))/last),stage=Math.floor(q*3)
          if(stage>progress){
            progress=stage;hit(cx+cos(angle)*105,cy+sin(angle)*105,(count+progress/3)/n,69+stage)
          }else if(current!==Math.floor(angle*8))api.sfx(67+Math.abs(current)%5,px)
        }
      }
      prev=a
    }
    function draw(){
      soft(200,356,195,63,.4);plate(21,16,358,380,44,dark,8)
      box(30,23,340,365,40,ink);plate(36,28,328,350,34,p,6)
      for(let x of [49,351])for(let y of [55,355])screw(x,y,9,ice)
      box(77,43,246,29,12,dark[5],p[1],1.5)
      for(let i=0;i<n;i++){let x=83+(i+.5)*234/n;dot(x,57,6,i<count?mint:dark[3],ink,1);if(i<count)dot(x-1,55,2,white)}
      let u=done?unit((t-finished)*1.9):0;
      if(u>0){
        dot(cx,cy,146,ink,ice[1],3)
        for(let i=0;i<26;i++){
          let a=i*2.4+t*.2,r=110*Math.sqrt(i/26),x=cx+cos(a)*r,y=cy+sin(a)*r
          disc(x,y,23,brass,3);dot(x,y,16,null,brass[4],2);star(x,y,10)
        }
      }
      // The only thing in this safe that matters to Biscuit.
      if(u>0)wrap(cx,cy,-.29+.06*sin(t*5),u,()=>{
        for(let i=0;i<3;i++){
          let col=[brass[5],'#ab592d','#efa85c'][i],w=[29,23,9][i],y=[0,-1,-6][i];
          c.lineJoin=c.lineCap='round';
          stroke([-89,y+9,-26,y-5,22,y+4,90,y-7],col,w);
          stroke([-31,y, -48,y-34,-65,y-44],col,w*.67);
          stroke([34,y+3,63,y+31],col,w*.56)
        }
        oval(90,-8,8,12,brass[1],brass[5],3);
        for(let i of [-1,1])oval(i*19,-9,18,14,'#ff3f69','#a81d45',3);
        box(-9,-16,18,36,7,'#ff8085','#b4264e',3);
        for(let i of [-1,1])star(i*69,i*46,11+3*cos(t*9))
      })
      wrap(cx,cy,0,1-u,()=>{
        disc(0,0,146,ice,6);dot(0,0,136,ink,ice[4],2)
        disc(0,0,120,dark,6)
        wrap(0,0,angle,1,()=>{
          for(let i=0;i<60;i++)wrap(0,0,tau*i/60,1,()=>box(99,-1.3,i%5===0?16:8,2.6,1,i%5===0?brass[1]:ice[1]))
          disc(0,0,93,ice,5);disc(0,0,85,p,4)
          for(let i=0;i<30;i++)wrap(0,0,tau*i/30,1,()=>box(60,-3,20,6,3,p[4],p[1],1))
          disc(0,0,53,dark,4);disc(0,0,43,brass,3)
          c.beginPath();c.moveTo(126,0);c.lineTo(90,15);c.lineTo(90,-15);c.closePath();path(brass[2],brass[5],2)
          dot(100,0,5,white)
        })
        box(-10,-4,20,25,5,ink);dot(0,-6,13,ink)
        if(!done){
          let X=cos(goal)*134,Y=sin(goal)*134
          dot(X,Y,15,brass[4]);dot(X,Y,14,gold)
          c.beginPath();for(let i=0;i<10;i++){let a=i*PI/5-PI/2,r=i%2?6:13;c.lineTo(X+r*cos(a),Y+r*sin(a))}
          c.closePath();path(white,brass[4],1.8);spot(X,Y,17,brass[1])
          const diff=turn(goal-angle), a=angle+diff*((t*.9)%1)
          dot(126*cos(a),126*sin(a),4,mint)
        }
      })
    }
    return {draw,down(){locked=false;act()},move:act,up(){prev=null;locked=false}}
  }
  const job=[watch,camera,circuit,keyboard,sort,safe][index]()
  function point(x,y){px=x;py=y}
  return {
    draw(context,now,delta){
      c=context;t=now;dt=delta;c.save();c.lineJoin='round';c.lineCap='round';job.draw();c.restore()
    },
    down(x,y){if(done)return;press=true;point(x,y);job.down()},
    move(x,y){if(!press||done)return;point(x,y);job.move()},
    up(x,y){if(!press)return;point(x,y);press=false;if(job.up)job.up()}
  }
}
