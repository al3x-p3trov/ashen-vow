// Fixed clearings on the six overworld maps. Each patrol stays inside its
// stone markers. The player can leave the circle to abandon the fight.
const hunts=[
  {name:'Iona, the Burnt Courier',x:1626,y:1606,sign:'✦',hint:'Ash falls uphill in the southeast.',moves:['rush','cut','ember','fan'],rage:['nova','rush']},
  {name:'The Keelbreaker',x:246,y:838,sign:'⚓',hint:'Follow the bells on the western shore.',moves:['chime','lance','ebb','sweep'],rage:['rush','rain']},
  {name:'Mother of Wasps',x:342,y:838,sign:'✿',hint:'No birds sing near the western hive.',moves:['briar','rush','stab','orbit'],rage:['blink','fan']},
  {name:'The Borrowed Face',x:906,y:1150,sign:'◇',hint:'South of the crossing, a mirror walks.',moves:['blink','cut','cross','snipe'],rage:['orbit','blink']},
  {name:'Tithemaster Bronn',x:1386,y:862,sign:'⚒',hint:'The old mint in the east still strikes coins.',moves:['quake','mortar','lance','sweep'],rage:['rush','quake']},
  {name:'Last Light of Vesper',x:1434,y:946,sign:'☾',hint:'A fallen star haunts the eastern road.',moves:['crown','spiral','rush','cut'],rage:['blink','nova']}
]
const huntRadius=124
function fieldName(a){return a.field&&hunts[zone].name}
function fieldPrepare(){
  if(trip()||sanctuaryReturn||current().fieldWon||enemies.some(a=>a.field))return
  const {x,y}=hunts[zone],max=Math.round(enemyHealth('boss')*.84)
  enemies.push(tuneFoe({i:-1,kind:'boss',field:true,boss:true,phase:1,x,y,hx:x,hy:y,max,hp:max,dir:0,
    state:'patrol',timer:0,flash:0,swing:0,step:0,frozen:0}))
}
function fieldInside(a){return D(p,hunts[zone])<=huntRadius}
function fieldRoam(a,dt){
  const t=a.trailAngle=((a.trailAngle||0)+dt*.46)%(2*Math.PI)
  const goal={x:a.hx+72*Math.cos(t),y:a.hy+56*Math.sin(t*(zone%2+1))}
  const step=Math.min(D(a,goal),dt*54)
  a.dir=angle(a,goal);a.moving=true
  move(a,step*Math.cos(a.dir),step*Math.sin(a.dir))
}
function fieldRotation(a){
  const {moves,rage}=hunts[zone]
  return a.phase===1?moves:a.phase===2?[...moves,...rage]:[...rage,...moves,'blink','snipe']
}
// Follow-up strikes share the standard warnings, shield and roll checks.
function fieldHazards(a,power){
  if(a.step%(a.phase===1?3:2)!==1)return
  const t=a.dir,delay=a.wind+.46
  const hit=(x,y,j=0,r=23,inner=0)=>tell(x,y,r,delay+j*.16,power*.72,inner)
  switch(zone){
    case 0: // A line of embers runs back towards the courier.
      for(let j=0;j<4;j++)hit(p.x-34*j*Math.cos(t),p.y-34*j*Math.sin(t),j)
      break
    case 1: // A hollow wave leaves a safe pocket at its origin.
      hit(p.x,p.y,0,66,33);hit(p.x,p.y,4,34)
      break
    case 2:
      for(let j=0;j<6;j++)hit(p.x+55*Math.cos(j*Math.PI/3),p.y+55*Math.sin(j*Math.PI/3),j%2)
      hit(p.x,p.y,4,26)
      break
    case 3: // The mirror hits both sides of the crossing.
      for(let j=0;j<4;j++){
        const dx=36*j*Math.sin(t),dy=36*j*Math.cos(t)
        hit(p.x+dx,p.y-dy,j)
        if(j)hit(p.x-dx,p.y+dy,j)
      }
      break
    case 4:
      for(let j=-1;j<=1;j++){
        hit(p.x+j*42,p.y-48,0);hit(p.x+j*42,p.y+48,0);hit(p.x+j*42,p.y,4)
      }
      break
    case 5:
      for(let j=0;j<9;j++)hit(p.x+Math.cos(t+j*2.4)*j*12,p.y+Math.sin(t+j*2.4)*j*12,8-j,29)
  }
}
function fieldRumour(){
  if(trip()||sanctuaryReturn||current().fieldWon)return ''
  if(!current().fieldHeard){current().fieldHeard=true;save()}
  const h=hunts[zone]
  return '<p>? Rumour · '+h.name+' — '+h.hint+' Marked on your map.</p>'
}
function fieldMark(mark){
  if(current().fieldHeard&&!current().fieldWon)mark(hunts[zone],'#ffb87d','?',27)
}
function fieldDraw(){
  const h=hunts[zone]
  if(current().fieldWon||D(p,h)>W+150)return
  ctx.save()
  // Each seal uses a different geometry, drawn beneath combat warnings.
  const points=[3,8,6,4,12,5][zone]
  ctx.strokeStyle=accent+'50';ctx.lineWidth=2
  for(let i=0;i<points;i++){
    const t=i*Math.PI*2/points,tip=t+Math.PI/points,end=t+2*Math.PI/points
    const point=(angle,r)=>[h.x+Math.sin(angle)*r,h.y-Math.cos(angle)*r]
    ctx.beginPath();ctx.moveTo(...point(t,98));ctx.lineTo(...point(tip,42))
    ctx.lineTo(...point(end,98));ctx.closePath();ctx.stroke()
  }
  ctx.strokeStyle=accent+(fieldInside()?'bf':'73')
  ctx.setLineDash([6,5]);ctx.beginPath();ctx.arc(h.x,h.y,huntRadius,0,Math.PI*2);ctx.stroke()
  for(let i=0;i<8;i++){
    const x=h.x+huntRadius*Math.cos(i*Math.PI/4),y=h.y+huntRadius*Math.sin(i*Math.PI/4)
    if(!walk(x,y))continue
    disk(x,y,7,'#221b23');label(h.sign,x,y+4,11,accent)
  }
  ctx.restore()
}
function fieldVictory(a){
  if(current().fieldWon)return
  current().fieldWon=true
  const gain=Math.round(runeReward(a)*.56*ngRuneMult()*charmBuff('runes'))
  p.runes+=gain
  const prize=charmBoss(zone)
  zones=zones.filter(z=>D(a,z)>290);shots=shots.filter(s=>D(a,s)>260)
  burst(a,accent);tone(550,.5);save()
  say(fieldName(a)+' fell · +'+gain+' ◆'+prize,4)
}
