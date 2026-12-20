// Crimson duels live on enemies rather than in a second simulator. Combat,
// stance breaks, status effects and the single flask survive a cold reload.
const phantomBook=[
  ['Cinder-Finger Marek',16,'cut','#b63422','Blood tax'],
  ['Sister of the Salt Knife',30,'fan','#936595','Salt needles'],
  ['Thorn-Reaper Vael',26,'briar','#993348','Thorn cage'],
  ['The Second Reflection',18,'spiral','#955695','Glintblades'],
  ['Forgemaster Cain',28,'quake','#aa3f1e','Forge quake'],
  ['Recusant Isolde’s Shade',33,'rush','#dc2538','Crimson rush'],
  ['Salt-Tongue Brakk',12,'ember','#c95331','Brine fire'],
  ['Antlered Penitent',31,'chime','#ac4575','Choir bell'],
  ['Blind Surveyor Hal',32,'snipe','#b85b56','Lightning spear'],
  ['The First Witness (Echo)',35,'crown','#cc3458','Vesper wheel']
]
// Named versions share an existing weapon's upgrade track, scaling and art.
function phantomGear(){
  const w=p.weapon,name=w===16&&(p.phantomGear&1)?'Blood-Ash Dagger':w===30&&(p.phantomGear&2)?'Silt-Blade':null
  if(!name)return weapons[w]
  const item=weapons[w].slice();item[0]=name;return item
}
const briarVow=battleVows.push(['Briar vow','Roots break through the soil and poison nearby foes.','Phantom'])-1
const plainVow=runBattleVow
runBattleVow=function(){
  if(p.weaponArt||p.vow!==briarVow)return plainVow()
  p.riding=false;p.cooldown=14;p.lock=.34;p.action='art'
  zones.push({x:p.x,y:p.y,r:95,t:.4,max:.4,friendly:true})
  chime(270)
  for(const a of enemies)if(a.hp>0&&!inactive(a)&&D(a,p)<95&&sight(a,p)){
    applyStatus(a,'poison',110);hurt(a,damage()*1.7,true,true,34)
  }
  return true
}
function invaderVictory(a){
  if(!a.invader||p.invaded&(1<<zone))return
  clearEnemyAttacks(a)
  p.invaded=(p.invaded||0)|(1<<zone);p.phantomGear=(p.phantomGear||0)|(1<<zone)
  const earn=(list,id)=>{if(!list.includes(id))list.push(id)}
  const weapon=id=>earn(p.owned[0],id)
  const gain=zone===9?15000:450+zone*210
  p.runes+=gain
  let reward
  switch(zone){
    case 0:weapon(16);p.tears++;reward='Blood-Ash Dagger · Silver Tear';break
    case 1:weapon(30);reward='Silt-Blade'+giveStone('somber',1);break
    case 2:earn(p.vows,briarVow);reward='Briar vow'+giveStone('somber',2);break
    case 3:grantStoryCharm(31);reward=trophyNames[31];break
    case 4:weapon(28);reward=weapons[28][0]+giveStone('stones',4);break
    case 5:weapon(33);reward=weapons[33][0]+giveStone('stones',5);break
    case 6:earn(p.armors,11);reward='Cinder-Salt Plate · Ogre-hide'+giveStone('somber',3);break
    case 7:earn(p.owned[2],17);p.dew=(p.dew||0)+3;reward='Silt-mist · 3 Ghost-Glovewort';break
    case 8:earn(p.owned[2],13);reward='Astral Rain'+giveStone('stones',5);break
    case 9:p.memoryRune=true;reward='Dawn’s Memory Rune';break
  }
  burst(a,'#ff3344');chime(523);save();say('Phantom defeated · +'+gain+' ◆',3);doorMessage(reward)
}
function duelActive(){
  return !!(p&&enemies&&!trip()&&!sanctuaryReturn&&enemies.some(a=>a.invader&&a.hp>0))
}
function phantomAnchor(){
  const list=nodes.slice(0,20).filter(n=>n.y>550&&!nearGrace(n,239))
  return list[(zone*7+1)%list.length]
}
function phantomEligible(){
  return mode==='play'&&!trip()&&!sanctuaryReturn&&!activeBoss()&&!nearGrace(p,190)&&
    !(p.invaded&(1<<zone))&&!duelActive()&&enemies.length<173&&p.y>490&&!saddleLeap
}
function invade(){
  if(!phantomEligible())return false
  let at
  for(let i=0;i<24;i++){
    const t=p.dir+2.4*i,r=i<12?110:68,q={x:p.x+r*Math.cos(t),y:p.y+r*Math.sin(t)}
    if(q.y>450&&free(q.x,q.y,9)&&!nearGrace(q,166)&&sight(p,q)){at=q;break}
  }
  if(!at)return false
  const level=heroLevel(),rank=Math.max(...p.up)
  const max=Math.round((285+level*13+rank*34)*ngHealthMult())
  const power=Math.round((17+level*.49+rank*1.65)*ngDamageMult())
  const a=Object.assign(wildFoe('duelist',at.x,at.y),{
    invader:true,originX:p.x,originY:p.y,dir:angle(at,p),max,hp:max,duelPower:power,
    roll:0,evadeCd:.9,state:'recover',timer:1.6,arrival:3,strafe:zone%2?1:-1
  })
  enemies.push(a);p.riding=false;resetLeap()
  burst(a,'#ff3b5c');tone(98,.9,'sawtooth',72);say('Dismounted · Crimson Phantom!',2.2);save()
  return true
}
function invaderEvades(a){return a.roll>0&&a.roll>.07}
function invaderBrain(a,dt){
  a.evadeCd=Math.max(0,a.evadeCd-dt)
  if(a.openRiposte>0||a.frozen>0){a.frozen=Math.max(0,a.frozen-dt);a.sip=0;return}
  const d=D(a,p),t=angle(a,p)
  if(a.roll>0){
    a.roll=Math.max(0,a.roll-dt)
    move(a,Math.cos(a.tumble)*dt*185,Math.sin(a.tumble)*dt*185);return
  }
  if(a.sip>0){
    a.sip-=dt
    if(a.flash>0){a.sip=0;return}
    if(a.sip<=0){a.hp=Math.min(a.max,a.hp+Math.round(.28*a.max));burst(a,'#ffaf70');tone(385,.4)}
    return
  }
  a.timer-=dt
  if(a.state==='wind'){
    if(a.timer<=0){
      const before=p.hp
      resolveMove(a,a.duelPower,d)
      if(zone===0&&a.type==='cut'&&p.hp<before)a.hp=Math.min(a.max,a.hp+Math.round(a.max*.06))
    }
    return
  }
  if(a.state==='recover'&&a.timer>0)return
  a.dir=t;a.state='chase'
  if(!a.evadeCd&&(p.pending&&d<79&&p.pending.t<.15||p.swing>0&&d<60||
    shots.some(s=>s.ally&&D(a,s)<58&&Math.cos(s.dir-angle(s,a))>.55))){
    a.roll=.37;a.tumble=t+a.strafe*1.94;a.strafe*=-1;a.evadeCd=4.2
    a.timer=.6;a.state='recover';brush(660,.18,.1);return
  }
  if(!a.drank&&a.hp<a.max*.35){
    a.drank=true;a.sip=.91;a.timer=1.25;a.state='recover';tone(440,.2);return
  }
  const type=a.step%3===0?phantomBook[zone][2]:a.step%3===1?'rush':'stab'
  const [range,arc,delay]=moveBook[type]
  if(a.timer<-.52&&d<range-3&&sight(a,p)){
    windUp(a,type,a.duelPower,range,arc,delay);return
  }
  const heading=!sight(a,p)?nextStep(a):d>range*.83?t:d<30?t+Math.PI:t+a.strafe*1.4
  a.moving=true
  move(a,Math.cos(heading)*dt*81,Math.sin(heading)*dt*81)
}
function drawInvader(a){
  const [name,weapon,,cloak,art]=phantomBook[zone]
  ctx.save();ctx.translate(a.x,a.y);shadow(0,0,13);glow(0,-12,30,'#ff3b5caa')
  if(a.roll>0){ctx.translate(0,-10);ctx.rotate(-Math.PI*2*a.roll/.37);ctx.translate(0,10)}
  ctx.scale(Math.cos(a.dir)<0?-1:1,1)
  const step=a.moving?Math.sin(time*16)*3:0
  rect(-6,-10,5,10+step,'#3c121c');rect(2,-10,5,10-step,'#3c121c')
  poly(cloak,-5,-22,-13,-13,-18+step,-2,-4,-7,6,-6,5,-18)
  rect(-6,-18,13,10,a.flash>0?'white':'#562333');rect(-6,-17,13,2,'#ff8591')
  rect(-6,-27,13,9,'#a13e4e');rect(-2,-24,9,3,'#240c16');rect(2,-23,3,1,'#ffdfae')
  if(zone%3===1)poly(cloak,-9,-18,-6,-28,3,-34,8,-25,0,-28)
  else for(let j of [-1,1])poly('#ffa299',j*5,-24,j*(zone%3?11:7),-34,j*2,-26)
  poly('#41212e',-12,-17,-3,-16,-3,-9,-8,-4,-12,-9);rect(-9,-15,2,7,'#ff5270')
  ctx.translate(8,-11)
  if(a.sip>0){glow(1,-8,14,'#ffd072');disk(1,-8,4,'#ff8b38')}
  else{
    ctx.rotate(a.state==='wind'?-.65:a.swing>0?1.6:.48)
    const id=zone===3?p.weapon:weapon
    if(id>=12)forgedArm([14,18,16,16,17,18,18,19,14,16,18,23][id-24]??id,'#ff7789')
    else{rect(-1,-20,3,23,'#ff7789');rect(-5,-4,10,2,'#e0ad81')}
  }
  ctx.restore()
  label(a.sip>0?'Drinking':a.state==='wind'&&a.step%3===1?art:name,a.x,a.y-54,9,'#ffa0ad')
}
function drawInvasion(){
  if(!duelActive())return
  const a=enemies.find(a=>a.invader&&a.hp>0)
  if(a.arrival>2.42)rect(0,0,W,H,'rgba(239,9,45,'+((a.arrival-2.42)*.5)+')')
  if(a.arrival>0)label('Invaded by '+phantomBook[zone][0]+'!',W/2,91,14,'#ff7b83')
}

const rareNames=['Fallen star','Iron caravan','Mirage peddler']
let phantomClock=null
function tickPhantoms(dt,oldX=p.x,oldY=p.y){
  if(mode!=='play'||trip()||sanctuaryReturn)return
  const r=current()
  if(phantomClock?.actors!==enemies)phantomClock={actors:enemies,anchor:phantomAnchor(),ambush:1,roam:40,event:24}
  const clock=phantomClock
  const a=enemies.find(f=>f.invader&&f.hp>0)
  if(a){
    p.riding=false
    a.arrival=Math.max(0,(a.arrival||0)-dt)
    if(Math.hypot(p.x-a.originX,p.y-a.originY)>360||nearGrace(p,88)||p.y<425||activeBoss()){
      if(free(oldX,oldY)){p.x=oldX;p.y=oldY}
    }
    if(D(p,a)>335&&!sight(p,a)){
      const q=nearFree(p.x+90*Math.cos(angle(p,a)),p.y+90*Math.sin(angle(p,a)))
      if(!nearGrace(q,100)&&q.y>425){clearEnemyAttacks(a);a.x=q.x;a.y=q.y;a.state='recover';a.timer=1}
    }
    return
  }
  if(r.encounter?.kind===2&&!p.night)delete r.encounter
  if(activeBoss()||nearGrace(p,190)||p.y<490)return
  if(r.encounter)tickRare(r.encounter,dt)
  if(!(p.invaded&(1<<zone))&&!r.encounter&&!r.tale){
    clock.ambush-=dt;clock.roam-=dt
    if(clock.ambush<=0&&clock.anchor&&D(p,clock.anchor)<75){clock.ambush=3;if(invade())return}
    if(clock.roam<=0){clock.roam=19;if(Math.random()<.19&&invade())return}
  }
  if(!r.encounter&&!r.tale&&(clock.event-=dt)<=0){
    clock.event=15
    const kinds=[0,1,2].filter(k=>!(r.encounters&(1<<k))&&(p.night||k!==2))
    if(kinds.length&&Math.random()<.35)startRare(kinds[Math.floor(Math.random()*kinds.length)])
  }
}
function rarePoint(kind){
  const choices=[]
  const add=q=>{
    const d=D(p,q)
    if(d>104&&d<325&&q.y>490&&!nearGrace(q,185)&&free(q.x,q.y,10))choices.push(q)
  }
  if(kind===1){
    for(let i=0;i<roadLines.length;i++)for(let j=6;j<roadLines[i].length-6;j+=8){
      const q=roadLines[i][j];add({x:q.x,y:q.y,line:i,cursor:j})
    }
  }else if(kind===2){
    for(const node of nodes.slice(0,20))add(nearFree(node.x+32,node.y+16))
  }else for(let i=0;i<24;i++){
    const q={x:p.x+Math.cos(i)*187,y:p.y+Math.sin(i)*187}
    if(!roadLines.some(l=>l.some(v=>D(q,v)<v.w+11))&&sight(q,p))add(q)
  }
  return choices[Math.floor(Math.random()*choices.length)]
}
function startRare(kind,point=rarePoint(kind)){
  const r=current()
  if(!point||r.encounter||r.encounters&(1<<kind)||kind===2&&!p.night||enemies.length>=169)return false
  const e=r.encounter={...point,kind,delay:kind===0?1.6:0}
  if(kind===1)rareGuard(e)
  say(rareNames[kind]+' · Follow the star',2.4);tone(494,.7,'sine',175)
  save();return true
}
function rareGuard(e){
  if(e.kind===2||enemies.some(a=>a.escort===e.kind+1)||enemies.length>=172)return
  for(const side of e.kind?[1,-1]:[1]){
    const q=nearFree(e.x+side*22,e.y)
    const a=wildFoe(e.kind?'bulwark':'wolf',q.x,q.y)
    a.escort=e.kind+1;a.flank=side;a.big=true;a.threat=1.28;a.hp=a.max=Math.ceil(a.max*(e.kind?1.55:4))
    enemies.push(a)
  }
}
function tickRare(e,dt){
  if(e.delay>0){
    e.delay=Math.max(0,e.delay-dt)
    if(e.delay)return
    tone(70,.6,'sawtooth');burst(e,'#ffd895')
  }
  if(e.kind===2)return
  rareGuard(e)
  const line=roadLines[e.line],next=line?.[e.cursor+1]
  if(e.kind!==1||!next||D(e,next)>16||nearGrace(next,170)||D(e,p)<110)return
  const guards=enemies.filter(a=>a.escort===2&&a.hp>0)
  if(!guards.length||guards.some(a=>a.state!=='patrol'))return
  const t=angle(e,next)
  move(e,Math.cos(t)*dt*22,Math.sin(t)*dt*22)
  if(D(e,next)<2)e.cursor++
  for(const a of guards){
    a.hx=e.x+Math.cos(t)*a.flank*19;a.hy=e.y+Math.sin(t)*a.flank*19
  }
}
function encounterAction(){
  if(trip()||sanctuaryReturn)return null
  const r=current(),e=r.encounter
  if(!e||D(p,e)>42||e.delay>0||e.kind===2&&!p.night)return null
  const guarded=()=>e.kind!==2&&(!enemies.some(a=>a.escort===e.kind+1)||enemies.some(a=>a.escort===e.kind+1&&a.hp>0))
  function collect(){
    if(r.encounter!==e||guarded()||r.encounters&(1<<e.kind))return
    const tier=stoneTiers[zone][0]
    let reward
    if(e.kind===2){
      if(!p.night||p.runes<2100)return
      p.runes-=2100
      const id=crystalTears.findIndex((_,i)=>!p.tearsOwned.includes(i))
      if(id<0)reward=giveStone('somber',5)
      else {p.tearsOwned.push(id);reward=crystalTears[id][0]}
      play()
    }else if(e.kind===1){
      prepareGoods();p.goods[7]+=2;reward=giveStone('stones',tier,3)+' · '+goodNames[7]+' ×2'
    }else reward=giveStone('somber',tier,2)
    r.encounters=(r.encounters||0)|(1<<e.kind);delete r.encounter
    burst(e,'#ecdb9c');chime(690);say(reward,2.5);save()
  }
  return {x:e.x,y:e.y,prompt:guarded()?'Defeat the guard':rareNames[e.kind],act(){
    if(guarded()){say('The guard still stands');return}
    if(e.kind!==2)return collect()
    const item=crystalTears.find((_,i)=>!p.tearsOwned.includes(i))?.[0]||somberNames[5]
    dialog(rareNames[2],'<p>A single trade before sunrise. You carry '+p.runes+' runes.</p>',[
      [item+' · 2100 ◆',collect,p.runes<2100],['Leave',play]])
  }}
}
function drawEncounters(){
  if(trip()||sanctuaryReturn)return
  const e=current().encounter
  if(!e||e.kind===2&&!p.night)return
  const {x,y,kind}=e
  if(D(e,p)>128){
    const t=angle(p,e);label('✶',p.x+95*Math.cos(t),p.y+94*Math.sin(t),16,'#ffe9b6')
  }
  if(kind===0){
    if(e.delay>0){
      const d=e.delay*130
      poly('#ffdf97',x+d,y-d,x+d+96,y-d-108,x+d+5,y-d-12)
      glow(x+d,y-d,30,'#ffffbe');return
    }
    disk(x,y,21,'#713c37');disk(x,y,18,'#211d26');glow(x,y,24,'#fe994d')
    for(let j=0;j<5;j++){const h=(time*21+j*9)%45;disk(x+4*Math.sin(j+h*.1),y-h,3+h*.08,'#b3938b56')}
    for(const a of enemies)if(a.escort===1&&a.hp>0){glow(a.x,a.y-8,32,'#cdaaff88');label('Astral Beast',a.x,a.y-28,10)}
  }else if(kind===1){
    shadow(x,y,20);rect(x-15,y-16,30,15,'#855236');rect(x-16,y-17,32,5,'#c38755')
    for(const d of [-1,1]){disk(x+d*10,y,6,'#281e1d');disk(x+d*10,y,2,'#e7b268')}
    rect(x-2,y-13,5,6,'#ffdf95')
  }else{
    glow(x,y-15,44,'#88dafc88')
    poly('#c4ebe69c',x-11,y,x-5,y-25,x+6,y-25,x+12,y)
    disk(x,y-26,6,'#c5ecf1ba');rect(x-14,y-19,4,8,'#ffda88');glow(x-12,y-15,16,'#ffda88aa')
  }
  label(rareNames[kind],x,y-38,10,'#ffe2aa')
}
