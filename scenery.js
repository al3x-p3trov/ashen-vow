// Scenery is painted once into the terrain surface. The animated layer only visits
// nearby lights. Only pillars in the collision grid are painted as solid obstacles.
let lanterns=[]
function cliffFaces(tile,color){
  for(let y=1;y<N;y++){
    let row=y*N
    for(let i=1;i<N;i++){
      if(!ground[row+i])continue
      const x=i*4,t=y*4,h=(i+y)%4===0
      if(!ground[row-N+i]){
        rect(x,t-15,4,15,'#15141c')
        rect(x,t-14,h?3:4,6,tile);rect(x,t-7,h?4:3,7,tile)
        rect(x,t-12,4,12,'#08081077')
        rect(x,t-15,4,2,color+'80')
        if(i%12===0){rect(x-1,t-18,6,18,'#211d26');rect(x-1,t-18,6,2,color+'86')}
      }
      if(!ground[row+N+i]){
        rect(x,t+4,4,11,'#090d17');rect(x,t+4,h?3:4,7,tile)
        rect(x,t+4,4,8,'#110e18aa')
      }
    }
  }
}
function mechanism(x,y,r,rot=0){
  ctx.save();ctx.translate(x,y);ctx.rotate(rot)
  ctx.strokeStyle='#e6ac7159';ctx.lineWidth=2
  for(let v of [.34,.68,1]){ctx.beginPath();ctx.arc(0,0,r*v,0,Math.PI*2);ctx.stroke()}
  for(let i=0;i<16;i++){
    ctx.rotate(Math.PI/8)
    rect(-2,-r-4,4,7,'#92643f')
    if(i%2===0)rect(-1,-r*.95,2,r*.60,'#dfa26160')
  }
  ctx.restore()
}
function pineCrown(x,y,s,c){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s)
  rect(-3,-27,6,30,'#171b26')
  for(let dir of [-1,1]){
    poly('#202127',0,-2,dir*22,-18,dir*26,-37,dir*17,-21,0,-13)
    for(let j=0;j<4;j++){
      let u=dir*(j===3?4:12+j*4),v=-20-j*10,h=j===3?12:15
      disk(u,v,h,'#101c22');disk(u,v-4,h-1,c)
      disk(u-dir*5,v-10,6,'#76915239')
    }
  }
  ctx.restore()
}
function chapel(x,y,c,broken){
  rect(x-12,y-42,24,44,'#14151e')
  poly('#171721',x-17,y-38,x,y-62,x+17,y-38)
  rect(x-10,y-38,20,37,'#29212a')
  if(!broken){
    for(let d of [-1,1]){
      const u=x+d*5
      poly(c,u-2,y-19,u-2,y-34,u,y-38,u+2,y-34,u+2,y-19)
      rect(u-2,y-28,4,1,'#241824')
    }
    glow(x,y-28,23,c+'40')
  }else{
    poly('#1d1822',x-13,y-44,x+3,y-29,x+5,y-42,x+15,y-35,x+14,y-6,x-13,y)
    rect(x-12,y-10,24,2,'#633330')
  }
  rect(x-14,y-41,28,2,'#7c5e51')
  rect(x-3,y-58,6,7,'#211526')
}
function boat(x,y,t){
  ctx.save();ctx.translate(x,y);ctx.rotate(t)
  for(let n=0;n<3;n++)rect(-17+n*3,5+n*3,34-n*7,1,'#7bf2eb55')
  poly('#171520',-24,0,-17,-9,16,-8,25,0,13,5,-12,5)
  poly('#6a4542',-22,-1,-15,-7,15,-7,23,-1,12,2,-10,2)
  poly('#231e2b',-16,-3,-12,-6,9,-6,19,-2,8,0,-11,0)
  for(let d of [-1,1])rect(d*9,-6,3,7,'#a47958')
  rect(0,-29,2,26,'#36242b');poly('#d3ae7d',-1,-29,-1,-12,-16,-11)
  ctx.restore()
}
function shards(x,y,c,n){
  for(let j=-1;j<2;j++){
    let u=x+j*8,v=y+Math.abs(j)*2,h=n*(1-.38*Math.abs(j))
    poly('#271a45',u-8,v-1,u-6,v-h*.74,u+j*5,v-h,u+7,v-h*.61,u+6,v+3)
    poly(c+'b8',u-6,v-3,u-4,v-h*.78,u+j*5,v-h,u,v-6)
    poly('#7b519e',u,v-6,u+j*5,v-h,u+6,v-h*.62,u+5,v)
    rect(u-2,v-h*.66,1,h*.45,'#ffe9ff66')
  }
}
function sundial(x,y,r,c){
  ctx.save();ctx.translate(x,y)
  ctx.strokeStyle=c+'68';ctx.lineWidth=1
  for(let j=0;j<3;j++){
    ctx.rotate(Math.PI/3)
    ctx.beginPath();ctx.ellipse(0,0,r,r*.44,0,0,Math.PI*2);ctx.stroke()
    disk(r,0,2,c+'b5')
  }
  disk(0,0,r*.27,c+'a2');disk(3,-2,r*.26,'#221b31')
  ctx.restore()
}
function illuminate(x,y,tint){
  glow(x,y-15,41,tint+'5b')
  rect(x-4,y-8,8,8,'#251824');rect(x-5,y-9,10,3,'#905e45')
  rect(x-4,y-11,8,2,'#e3ac6f')
  const m=ctx.getTransform()
  lanterns.push({x:m.a*x+m.c*(y-12)+m.e,y:m.b*x+m.d*(y-12)+m.f,tint})
}
function sceneDetails(){
  lanterns=[]
  const R=seed(8123+pathSeed()+zone*2017),c=accent
  // Islets, trees and silhouettes remain beyond the traversable edges.
  for(let j=0;j<850;j++){
    let x=R()*size,y=R()*size
    if(walk(x,y)||walk(x-32,y)||walk(x+32,y)||walk(x,y-24)||walk(x,y-53)||walk(x-18,y-37)||walk(x+18,y-37))continue
    if(zone===0)chapel(x,y,'#ff9348',R()<.53)
    if(zone===1&&j%3===0)boat(x,y,(R()-.5)*.8)
    if(zone===2)pineCrown(x,y,.6+R()*.48,R()<.5?'#344630':'#27523d')
    if(zone===3)shards(x,y,c,19+R()*38)
    if(zone===4)mechanism(x,y-16,9+R()*16,R())
    if(zone===5){
      if(j%3===0)sundial(x,y,22+R()*8,c)
      else{rect(x-4,y,9,1,'#fff6d485');rect(x,y-4,1,9,'#fff6d485');glow(x,y,14,c+'4d')}
    }
    if(zone===6){
      if(j%3===0){disk(x,y,9,'#231819');rect(x-7,y-8,14,6,'#5c3d35');glow(x,y-9,18,'#ff7f4455')}
      else{rect(x-3,y-2,6,3,'#9fc8c855');rect(x-2,y-4,3,2,'#ff8f5a44')}
    }
    if(zone===7){
      if(j%3===0)pineCrown(x,y,.55+R()*.42,'#264c40')
      else{poly('#556b5d88',x-5,y,x-2,y-14,x+1,y-4,x+5,y-12,x+3,y);glow(x,y-10,12,'#7fd6a026')}
    }
    if(zone===8){
      if(j%3===0)sundial(x,y,18+R()*10,'#ffe9a0')
      else{rect(x-1,y-18,2,20,'#46444e');rect(x-5,y-12,10,2,'#a89d8666');glow(x,y-18,16,'#ffe9a038')}
    }
    if(zone===9){
      if(j%4===0)sundial(x,y,24+R()*10,'#e8e2ff')
      else{rect(x-1,y-1,2,2,'#fff5d6cc');if(j%3===0)glow(x,y,16,'#c8beff33')}
    }
  }
  for(let [i,a] of nodes.entries()){
    if(!walk(a.x,a.y))continue
    const {x,y}=a,r=a.r||133,isRing=i===ringSite()||!trip()&&i===24
    if(isRing){arenaDetails(a,i);continue}
    glow(x,y,r,c+'0d')
    const special=fires.some(b=>b.i===i)
    if(special||R()<.3){
      // A faded carpet marks a sanctuary and ceremonial rooms.
      rect(x-20,y-r*.63,40,r*1.25,zone===1?'#204f7770':zone===2?'#86443844':'#78273158')
      for(let d of [-1,1]){
        rect(x+d*18,y-r*.63,1,r*1.25,'#ffc98061')
        rect(x-15,y+d*r*.57,31,1,'#fcc8787a')
      }
    }
    for(let d of [-1,1]){
      let px=x+d*55,py=y-40
      if(!walk(px,py)&&!walk(px,py-9)&&R()<.65)illuminate(px,py,['#ff8b38','#70f4e3','#ceff99','#d795fa','#ffbf51','#fc80af'][tz()])
    }
    for(let j=0;j<30;j++){
      let t=R()*Math.PI*2,u=x+Math.cos(t)*(r-14),v=y+Math.sin(t)*(r-15)
      if(!walk(u,v)||walk(u+16*Math.cos(t),v+16*Math.sin(t)))continue
      if(zone===2||zone===7)poly(zone===7?'#53876e':'#768d4d',u-4,v,u+2,v-8,u,v-2,u+6,v-4,u+3,v)
      else if(zone===1){disk(u,v,4,'#497d64');disk(u,v-3,1,'#eccab6')}
      else if(zone===3&&j%2)shards(u,v,c,11)
      else if(zone===6){rect(u,v,5+R()*4,3,'#241918bb');rect(u+1,v-1,3,1,'#ff8f5a88')}
      else if(zone===8){rect(u,v,4,4,'#3c3a44');rect(u,v-2,4,2,'#ffe9a066')}
      else if(zone===9){rect(u,v,6,3,'#dcd6ec66');rect(u+1,v-1,4,1,'#fff6d699')}
      else{rect(u,v,4+R()*5,3,'#211c27ab');rect(u,v-1,4,1,c+'70')}
    }
    if(!trip()&&wards.includes(i))for(let j of [-1,1]){
      let X=x+j*71,Y=y-77
      rect(X,Y-38,2,42,'#d7ba79')
      poly('#9f3426',X+2,Y-36,X+20,Y-36,X+20,Y-8,X+11,Y-17,X+2,Y-8)
      rect(X+7,Y-30,7,2,'#f8cb76')
    }
  }
}
function arenaDetails(a,i){
  const c=accent,form=trip()?(trip().d+zone+trip().i)%6:zone
  ctx.save();ctx.translate(a.x,a.y)
  for(let j=0;j<3;j++){
    ctx.beginPath();ctx.arc(0,0,[86,91,157][j],0,Math.PI*2);ctx.strokeStyle=c+'4d';ctx.stroke()
  }
  for(let j=0;j<8;j++){
    ctx.rotate(Math.PI*.25)
    poly(c+'18',-16,-77,0,-123,16,-77,0,-54)
    poly('#20142159',-6,-80,0,-114,6,-80,0,-75)
    if(j!==3)illuminate(0,-151,c)
  }
  ctx.globalAlpha=.58
  if(form===0)for(let i=0;i<8;i++){ctx.rotate(Math.PI/4);poly('#c6653b88',0,-70,-8,-35,0,-14,9,-47)}
  if(form===1)for(let k=0;k<6;k++){ctx.rotate(Math.PI/3);ctx.beginPath();ctx.arc(0,-35,24,0,Math.PI*2);ctx.strokeStyle='#77e8efaa';ctx.stroke()}
  if(form===2)for(let k=0;k<17;k++){ctx.rotate(.37);poly('#cfdf6f88',0,0,8,-40,24,-64,6,-58)}
  if(form===3)for(let k=0;k<4;k++){ctx.rotate(Math.PI/8);ctx.strokeStyle='#e5c4ffab';ctx.strokeRect(-48,-48,96,96)}
  if(form===4)mechanism(0,0,61)
  if(form===5)sundial(0,0,78,c)
  if(form===6){for(let i=0;i<8;i++){ctx.rotate(Math.PI/4);poly('#c6653b88',0,-68,-9,-30,0,-12,9,-42)};ctx.strokeStyle='#9fc8c8aa';ctx.beginPath();ctx.arc(0,0,46,0,7);ctx.stroke()}
  if(form===7)for(let k=0;k<12;k++){ctx.rotate(Math.PI/6);poly('#7fd6a088',0,0,6,-38,16,-66,4,-54)}
  if(form===8){mechanism(0,0,58);sundial(0,0,82,'#ffe9a0')}
  if(form===9){sundial(0,0,88,'#f4f0ff');for(let k=0;k<8;k++){ctx.rotate(Math.PI/4);rect(-1,-66,2,28,'#ffe9b8aa')}}
  ctx.restore()
}
function drawLights(){
  for(let a of lanterns){
    if(Math.abs(a.x-p.x)>W/2+12||Math.abs(a.y-p.y)>185)continue
    let h=Math.sin(time*8+a.x)*3+Math.sin(time*14+a.y)*2
    poly(a.tint,a.x-3,a.y,a.x-4,a.y-7,a.x-1,a.y-5,a.x+2,a.y-15+h,a.x+4,a.y-4,a.x+2,a.y+1)
    rect(a.x-1,a.y-5,3,6,'#fff8c6')
  }
}
