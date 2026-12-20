// Spirit Echoes (offline AI companions), Wondrous Vial, Expanded Magic/Tools & Crown Remembrances.
const extraSpells=[
  ['Glintblades',24,'Three hovering blades auto-fire at foes'],
  ['Carian blade',28,'Sweeps a giant astral greatsword arc'],
  ['Gravity well',26,'Pulls distant enemies in and staggers them'],
  ['Lightning spear',25,'Fast piercing bolt that crushes shields'],
  ['Dawn blessing',30,'Restores 28% health and clears status'],
  ['Blackflame',34,'Searing orb that burns max health'],
  ['Firepot',0,'Tool (4/rest) · Hurls an exploding fire pot'],
  ['Freezing pot',0,'Tool (4/rest) · Frostbite bomb weakens armour'],
  ['Kukri knives',0,'Tool (6/rest) · Throws two bleed daggers']
]
spells.push(...extraSpells.map(s=>s[0]))

// Name, focusCost (0 = HP cost), baseHP, style, desc
const spiritEchoes=[
  ['Ashen hound',22,260,'hound','Fast spectral hound that harries foes and inflicts bleed.'],
  ['Iron shieldbearer',26,520,'guard','Sturdy guardian that draws enemy aggro and breaks stance.'],
  ['Choir bowman',24,280,'archer','Ranged phantom loosing rapid piercing arrows.'],
  ['Frost maiden',30,310,'mage','Casts chilling bolts that build Frostbite.'],
  ['Cinder knight',32,430,'knight','Aggressive greatsword shade with sweeping flame cuts.'],
  ['Mirror mimic',0,480,'mimic','Costs 25% HP · Summons a twin wielding your exact weapon.']
]

const crystalTears=[
  ['Opaline bubbletear','Absorbs 85% of the next hit taken'],
  ['Greenburst tear','+80% stamina recovery for 18s'],
  ['Cerulean tear','Refills focus and halves spell costs for 12s'],
  ['Crimsonburst tear','Regenerates 4% health per second for 12s'],
  ['Spiked tear','+25% Charged, Riposte & Guard Counter damage for 20s'],
  ['Flame-shroud tear','+18% weapon and spell damage for 18s']
]

// Ruler index -> [Name, SpellRewardId, SpiritRewardId, RuneValue]
const remembranceBook=[
  ['Echo of Cinder',8,4,3200],
  ['Echo of Tides',3,2,4000],
  ['Echo of Briars',7,3,4800],
  ['Echo of Glass',4,5,5600],
  ['Echo of Iron',6,1,6600],
  ['Echo of Eclipse',5,5,8000]
]

let allyUnit=null,delayedBlades=[]

function prepareSpirits(){
  if(!p)return
  p.spirits??=[0]
  p.spirit??=0
  p.spiritRank??=0
  p.tearsOwned??=[0,1]
  p.vialTears??=[0,1]
  p.vialMode??=0 // 0 = On 1st Flask, 1 = Auto <35% HP
  p.vialReady??=true
  p.attuned??=[p.spell||0]
  if(!p.attuned.includes(p.spell))p.attuned[0]=p.spell
  p.remembrances??=[]
  p.tools??=4
  // Unlock craftable combat tools once any workshop recipe or first road is started
  for(let id of [9,10,11])if(!p.owned[2].includes(id)&&(p.made?.length||crowns()||p.defeated>=8))p.owned[2].push(id)
  // Unlock additional tears from relics or crowns
  for(let z=0;z<6;z++)if((p.regions[z]?.relic||p.regions[z]?.won)&&!p.tearsOwned.includes(z))p.tearsOwned.push(z)
  if(p.regions.some(r=>r.seals.length>0)&&!p.spirits.includes(1))p.spirits.push(1)
  if(p.regions.some(r=>r.exile)&&!p.spirits.includes(3))p.spirits.push(3)
}

function isToolSpell(id=p.spell){return id>=9&&id<=11}

function spellCost(id=p.spell){
  if(isToolSpell(id))return 0
  const base=[20,32,35,24,28,26,25,30,34,0,0,0,22,34,30,32,28,26][id]||24
  return Math.ceil(base*(p.role===1?.8:1)*((p.vialCerulean||0)>0?.5:1))
}

function spellDesc(id=p.spell){
  const basics=[
    'Homing bolt · '+spellCost(0)+' focus',
    'Freezes nearby enemies · '+spellCost(1)+' focus',
    'Five burning missiles · '+spellCost(2)+' focus'
  ]
  if(id<3)return basics[id]
  const ex=extraSpells[id-3]
  return ex[2]+(isToolSpell(id)?' · '+((p.tools??4))+' left':' · '+spellCost(id)+' focus')
}

function cycleAttuned(){
  if(quickLabel()){p.quick=-1;save();say('Magic · '+spells[p.spell]);return}
  prepareSpirits()
  const pool=p.attuned.filter(id=>p.owned[2].includes(id))
  if(pool.length<2){
    if(p.owned[2].length>1){
      const all=p.owned[2],next=all[(all.indexOf(p.spell)+1)%all.length]
      p.spell=next;p.attuned=[...new Set([next,...pool])].slice(0,3)
    }else{say('Only one spell attuned',.8);return}
  }else{
    p.spell=pool[(pool.indexOf(p.spell)+1)%pool.length]
  }
  tone(640,.14,'sine',880);say('Attuned · '+spells[p.spell],1.1);save()
}

function toggleAttuned(id){
  p.quick=-1
  prepareSpirits()
  if(!p.owned[2].includes(id))return
  p.spell=id
  if(!p.attuned.includes(id)){
    if(p.attuned.length>=attuneSlots())p.attuned.shift()
    p.attuned.push(id)
  }
}

function castAdvancedSpell(id,power){
  if(isToolSpell(id)){
    if((p.tools??0)<=0){say('Out of tools · Rest to refill',.8);return false}
    p.tools--
    if(id===9){
      // Firepot
      let tx=p.x+Math.cos(p.dir)*115,ty=p.y+Math.sin(p.dir)*115
      const foe=enemies.filter(a=>a.hp>0&&!inactive(a)&&D(p,a)<175&&sight(p,a)).sort((a,b)=>D(a,p)-D(b,p))[0]
      if(foe){tx=foe.x;ty=foe.y}
      zones.push({x:tx,y:ty,r:56,t:.28,max:.28,friendly:true,burn:damage()*1.55+45})
      burst({x:tx,y:ty},'#ff7b39')
    }else if(id===10){
      // Freezing pot
      let tx=p.x+Math.cos(p.dir)*115,ty=p.y+Math.sin(p.dir)*115
      const foe=enemies.filter(a=>a.hp>0&&!inactive(a)&&D(p,a)<175&&sight(p,a)).sort((a,b)=>D(a,p)-D(b,p))[0]
      if(foe){tx=foe.x;ty=foe.y}
      zones.push({x:tx,y:ty,r:58,t:.26,max:.26,friendly:true})
      for(let a of enemies)if(a.hp>0&&!inactive(a)&&D(a,{x:tx,y:ty})<60){
        applyStatus(a,'frost',85);chill(a,a.boss?.4:1.3);hurt(a,damage()*.95+30,true)
      }
      burst({x:tx,y:ty},'#8cf6ff')
    }else if(id===11){
      // Kukri knives
      volley(p.dir,2,.14,damage()*1.08,305,0,'kukri')
      for(let s of shots.slice(-2))s.bleed=44
    }
    return true
  }
  if(id===3){
    // Glintblades: hover 3 blades above hero and fire sequentially
    for(let k=0;k<3;k++)delayedBlades.push({t:.55+k*.24,angleOffset:(k-1)*.55,power:power*.78})
    chime(660)
    return true
  }
  if(id===4){
    // Carian greatsword
    p.swing=.24;p.range=98;p.half=1.45
    zones.push({x:p.x+Math.cos(p.dir)*34,y:p.y+Math.sin(p.dir)*34,r:62,t:.24,max:.24,friendly:true})
    for(let a of enemies)if(a.hp>0&&!inactive(a)&&arcHit(p,a,104,1.45)){
      hurt(a,power*1.72,true,true,42)
    }
    return true
  }
  if(id===5){
    // Gravity well
    zones.push({x:p.x,y:p.y,r:135,t:.3,max:.3,friendly:true})
    for(let a of enemies)if(a.hp>0&&!inactive(a)&&D(a,p)<138&&sight(p,a)){
      if(!a.boss)for(let j=0;j<8&&D(a,p)>26;j++)move(a,Math.cos(angle(a,p))*5,Math.sin(angle(a,p))*5)
      hurt(a,power*1.25,true,true,32)
    }
    return true
  }
  if(id===6){
    // Lightning spear
    volley(p.dir,1,0,power*1.75,355,0,'pierce')
    return true
  }
  if(id===7){
    // Dawn blessing
    p.hp=Math.min(hp(),p.hp+Math.round(hp()*.28*healBoost()))
    p.playerRot=0
    zones.push({x:p.x,y:p.y,r:54,t:.35,max:.35,friendly:true})
    chime(523);burst(p,'#ffe98a')
    return true
  }
  if(id===8){
    // Blackflame
    volley(p.dir,1,0,power*1.45,245,1,'blackflame')
    shots.at(-1).blackflame=true
    return true
  }
  return false
}

function triggerWondrousVial(){
  prepareSpirits()
  if(!p.vialReady)return false
  p.vialReady=false
  for(let t of p.vialTears){
    if(t===0)p.vialBubble=1
    if(t===1)p.vialStamina=18*vialBoost()
    if(t===2){p.mp=mp();p.vialCerulean=12*vialBoost()}
    if(t===3)p.vialRegen=12*vialBoost()
    if(t===4)p.vialSpiked=20*vialBoost()
    if(t===5)p.vialShroud=18*vialBoost()
  }
  chime(587);burst(p,'#b6f8ff');say('Wondrous vial · '+p.vialTears.map(i=>crystalTears[i][0].split(' ')[0]).join(' + '),1.6)
  return true
}

function vialMenu(back=flasks){
  prepareSpirits()
  const active=p.vialTears.map(i=>crystalTears[i][0]).join(' + ')
  const modeText=p.vialMode?'Auto-drink below 35% HP':'Triggers with 1st Flask sip'
  dialog('Wondrous vial','<p><b>'+active+'</b><br>'+p.vialTears.map(i=>crystalTears[i][1]).join(' · ')+'</p>'+
    '<p>Mode: <b>'+modeText+'</b> · Refills at every flame.</p><div id="trinkets"></div>',[
    ['Trigger: '+(p.vialMode?'Auto <35% HP':'1st Flask')+' ›',()=>{p.vialMode=1-p.vialMode;save();vialMenu(back)}],
    ['Back',back]])
  crystalTears.forEach(([name,desc],id)=>{
    const own=p.tearsOwned.includes(id),on=p.vialTears.includes(id),b=document.createElement('button')
    b.textContent=own?(on?'✦ ':'')+name:'Undiscovered tear'
    b.disabled=!own
    b.onclick=()=>{
      if(!on){
        if(p.vialTears.length>=2)p.vialTears.shift()
        p.vialTears.push(id)
        save();vialMenu(back)
      }
    }
    $('trinkets').append(b)
  })
}

function canSummonEcho(){
  if(!p||p.echoUsed||allyUnit)return false
  prepareSpirits()
  // Summonable inside or right at the threshold of any boss arena or stronghold fight
  return enemies.some(a=>a.hp>0&&(a.boss||a.ward)&&D(p,a)<360&&(!a.boss||p.y<455))
}

function summonSpiritEcho(atDoor=false){
  prepareSpirits()
  if(!canSummonEcho()&&!(atDoor===true&&!p.echoUsed&&!allyUnit))return false
  const id=p.spirit||0,[name,fCost,baseHp,style]=spiritEchoes[id]
  if(style==='mimic'){
    const hpCost=Math.ceil(hp()*.25)
    if(p.hp<=hpCost+5){say('Not enough health for Mimic',.9);return true}
    p.hp-=hpCost
  }else{
    if(p.mp<fCost){say('Need '+fCost+' focus to summon',.9);return true}
    p.mp-=fCost
  }
  const rank=p.spiritRank||0,max=Math.round((style==='mimic'?hp()*2.4:baseHp)*(1+lvl()*.32+rank*.22))
  allyUnit={
    id,name,style,x:p.x+22,y:p.y+10,dir:p.dir,hp:max,max,cd:.35,swing:0,flash:0,moving:false,
    taunt:style==='guard',weapon:style==='mimic'?p.weapon:style==='archer'?6:style==='mage'?10:style==='knight'?4:0
  }
  if(!free(allyUnit.x,allyUnit.y))Object.assign(allyUnit,{x:p.x,y:p.y})
  p.echoUsed=true
  chime(392);burst(allyUnit,'#9ef6ff');say('Summoned · '+name+(rank?' +'+rank:''),1.5)
  return true
}

function updateSpirits(dt){
  // Tick Wondrous Vial timers
  for(let k of ['vialStamina','vialCerulean','vialRegen','vialSpiked','vialShroud'])if(p[k]>0)p[k]=Math.max(0,p[k]-dt)
  if((p.vialRegen||0)>0)p.hp=Math.min(hp(),p.hp+hp()*.04*dt)
  if(p.vialReady&&p.vialMode===1&&p.hp>0&&p.hp<hp()*.35)triggerWondrousVial()

  // Tick hovering Glintblades
  for(let i=delayedBlades.length-1;i>=0;i--){
    const b=delayedBlades[i];b.t-=dt
    if(b.t<=0){
      delayedBlades.splice(i,1)
      const foe=enemies.filter(a=>a.hp>0&&!inactive(a)&&D(p,a)<260&&sight(p,a)).sort((a,c)=>D(a,p)-D(c,p))[0]
      const dir=foe?angle(p,foe):p.dir
      shoot(p,dir,b.power,315,1)
      tone(740,.14,'sine',420)
    }
  }

  // Tick Spirit Echo AI companion
  if(!allyUnit)return
  if(allyUnit.hp<=0){burst(allyUnit,'#9ef6ff');say(allyUnit.name+' faded',1);allyUnit=null;return}
  allyUnit.flash=Math.max(0,allyUnit.flash-dt)
  allyUnit.swing=Math.max(0,allyUnit.swing-dt)
  allyUnit.cd=Math.max(0,allyUnit.cd-dt)
  const foes=enemies.filter(a=>a.hp>0&&!inactive(a)&&D(a,p)<380&&sight(allyUnit,a)).sort((a,b)=>D(a,allyUnit)-D(b,allyUnit))
  const target=foes[0]
  if(!target){
    // Follow hero
    if(D(allyUnit,p)>44){
      allyUnit.dir=angle(allyUnit,p);allyUnit.moving=true
      const step=dt*105,dx=Math.cos(allyUnit.dir)*step,dy=Math.sin(allyUnit.dir)*step
      const ox=allyUnit.x,oy=allyUnit.y
      move(allyUnit,dx,dy)
      if(Math.hypot(allyUnit.x-ox,allyUnit.y-oy)<step*.2)move(allyUnit,-Math.sin(allyUnit.dir)*step,Math.cos(allyUnit.dir)*step)
    }else allyUnit.moving=false
    return
  }
  const dist=D(allyUnit,target),ranged=allyUnit.style==='archer'||allyUnit.style==='mage'
  const want=ranged?145:34
  allyUnit.dir=angle(allyUnit,target)
  if(dist>want){
    allyUnit.moving=true
    const spd=allyUnit.style==='hound'?118:88
    const step=dt*spd,dx=Math.cos(allyUnit.dir)*step,dy=Math.sin(allyUnit.dir)*step
    const ox=allyUnit.x,oy=allyUnit.y
    move(allyUnit,dx,dy)
    if(Math.hypot(allyUnit.x-ox,allyUnit.y-oy)<step*.2)move(allyUnit,-Math.sin(allyUnit.dir)*step,Math.cos(allyUnit.dir)*step)
  }else allyUnit.moving=false

  // Draw aggro from nearby enemies onto Shieldbearer / melee spirits
  for(let a of foes){
    if(D(a,allyUnit)<(allyUnit.taunt?110:48)&&a.state==='wind'&&a.timer<.08&&Math.random()<(allyUnit.taunt?.72:.38)){
      allyUnit.hp-=Math.max(6,Math.round(enemyPower(a)*(allyUnit.taunt?.42:.68)))
      allyUnit.flash=.14;burst(allyUnit,'#88e8ff')
      a.dir=angle(a,allyUnit)
    }
  }

  if(allyUnit.cd<=0&&dist<(ranged?215:58)&&sight(allyUnit,target)){
    const rank=p.spiritRank||0
    const pwr=Math.round((allyUnit.style==='mimic'?damage()*.72:(22+lvl()*11)*(1+rank*.22)))
    allyUnit.cd=allyUnit.style==='hound'?.78:ranged?1.25:1.05
    allyUnit.swing=.18
    if(ranged){
      shoot(p,allyUnit.dir,pwr,265,allyUnit.style==='mage'?1:0)
      const s=shots.at(-1);s.x=allyUnit.x;s.y=allyUnit.y
      if(allyUnit.style==='mage')applyStatus(target,'frost',26)
    }else{
      if(allyUnit.style==='hound')applyStatus(target,'bleed',24)
      hurt(target,pwr,allyUnit.taunt||allyUnit.style==='knight',false,allyUnit.taunt?26:14)
    }
  }
}

function drawSpirits(){
  for(let b of delayedBlades){
    const bx=p.x+Math.cos(b.angleOffset-1.57)*22,by=p.y-24+Math.sin(b.angleOffset)*8
    glow(bx,by,11,'#7be8ff88');poly('#b9fbff',bx-2,by+4,bx,by-7,bx+2,by+4)
  }
  if(!allyUnit)return
  ctx.save();ctx.globalAlpha=.74
  glow(allyUnit.x,allyUnit.y-10,26,'#7ceeff66')
  knight({
    x:allyUnit.x,y:allyUnit.y,dir:allyUnit.dir,moving:allyUnit.moving,swing:allyUnit.swing,
    flash:allyUnit.flash,kind:allyUnit.style==='hound'?'hound':allyUnit.style==='guard'?'guard':allyUnit.style==='mage'?'mage':allyUnit.style==='archer'?'archer':'soldier',
    big:allyUnit.taunt,roll:0
  },allyUnit.style==='mimic')
  ctx.restore()
  bar(allyUnit.x-13,allyUnit.y-42,26,Math.max(0,allyUnit.hp)/allyUnit.max,'#66e6ff',2)
  label(allyUnit.name.split(' ')[0],allyUnit.x,allyUnit.y-46,9,'#b8f8ff')
}

function spiritsMenu(back=heroSheet){
  prepareSpirits()
  // Ranks 1-5 temper with Pearl; 6-10 need Spirit-dew from the Twin-Bell Shrine.
  const cur=spiritEchoes[p.spirit||0],rank=p.spiritRank||0,dewRank=rank>=5,upCost=dewRank?rank-4:(rank+1)*2,have=dewRank?(p.dew||0):p.stock[4],unit=dewRank?' Spirit-dew':' Pearl'
  dialog('Spirit echoes · +'+rank,
    '<p><b>'+cur[0]+'</b> · '+(cur[1]?cur[1]+' focus':'25% HP')+' · '+cur[4]+'</p>'+
    '<p>Summon at boss rings using the center prompt. Upgrade with '+unit.trim()+' ('+have+'/'+upCost+').</p><div id="trinkets"></div>',[
    [rank>=10?'Max spirit rank':'Attune +'+(rank+1)+' · '+upCost+unit+' + '+(rank+1)*220+' ◆',()=>{
      if(rank>=10||have<upCost||p.runes<(rank+1)*220)return
      if(dewRank)p.dew-=upCost;else p.stock[4]-=upCost
      p.runes-=(rank+1)*220;p.spiritRank=rank+1;chime(494);save();spiritsMenu(back)
    },rank>=10||have<upCost||p.runes<(rank+1)*220],
    ['Remembrances',()=>remembrancesMenu(()=>spiritsMenu(back))],
    ['Back',back]])
  spiritEchoes.forEach(([name,fc],id)=>{
    const own=p.spirits.includes(id),b=document.createElement('button')
    b.textContent=own?(p.spirit===id?'✦ ':'')+name:'Unclaimed spirit'
    b.disabled=!own
    b.onclick=()=>{p.spirit=id;save();spiritsMenu(back)}
    $('trinkets').append(b)
  })
}

function remembrancesMenu(back=heroSheet,z=0){
  prepareSpirits()
  while(z<6&&!p.regions[z].won&&p.regions.some((r,i)=>i>z&&r.won))z++
  const [title,spellId,spiritId,runesVal]=remembranceBook[z]
  const won=p.regions[z].won,used=p.remembrances.includes(z)
  const desc=!won?'Defeat '+realms[z][1]+' in '+realms[z][0]+' to claim this crown remembrance.'
    :used?'Already transposed on this journey.'
    :'Transpose into royal magic & spirit ash, or shatter for '+runesVal+' runes.'
  dialog(title+' · '+(z+1)+'/6','<p>'+desc+'</p>',[
    ['Transpose: '+spells[spellId]+' + '+spiritEchoes[spiritId][0],()=>{
      if(!won||used)return
      p.remembrances.push(z)
      if(!p.owned[2].includes(spellId))p.owned[2].push(spellId)
      toggleAttuned(spellId)
      if(!p.spirits.includes(spiritId))p.spirits.push(spiritId)
      chime(587);save();remembrancesMenu(back,z)
    },!won||used],
    ['Shatter · +'+runesVal+' runes',()=>{
      if(!won||used)return
      p.remembrances.push(z);p.runes+=runesVal;tone(720,.4);save();remembrancesMenu(back,z)
    },!won||used],
    ['Next crown ›',()=>remembrancesMenu(back,(z+1)%6)],
    ['Back',back]])
}
