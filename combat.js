// Array indices are persistent save IDs. Append weapons instead of reordering them.
// Name, damage, reach, half arc, seconds per light attack, stamina, ability.
const weapons=[
  ['Longsword',27,55,1.35,.35,15,'Wide, balanced cuts'],
  ['Pike',23,77,.49,.43,16,'Long thrusts with a narrow arc'],
  ['Maul',44,49,1.78,.66,26,'Staggers on impact'],
  ['Twin knives',14,39,1.12,.20,10,'Rapid cuts at close range'],
  ['Sunblade',33,60,1.48,.5,21,'Steals 2 health per swing'],
  ['Hookblade',28,59,1.84,.41,18,'Heavy swings pull lesser foes'],
  ['Reed bow',21,193,.15,.52,16,'Heavy shot fires three arrows'],
  ['Thorn whip',22,74,1.02,.46,18,'Every third hit ruptures'],
  ['Glass foil',21,65,.46,.32,14,'Restores 4 focus per swing'],
  ['Anvil axe',47,57,1.61,.71,29,'Crushes shields'],
  ['Dusk staff',26,60,1.2,.51,19,'Mind scaling · heavy fires a bolt'],
  ['Starless',42,72,1.81,.55,24,'Heavy releases a ring of fire'],
  ['Kiln cleaver',38,55,1.56,.59,23,'Heavy scorches the ground'],
  ['Wayfarer’s crook',27,67,1.25,.44,18,'A finishing blow grants stamina'],
  ['Bell glaive',34,71,1.04,.55,22,'A heavy stroke rings all around'],
  ['Salt harpoon',28,79,.43,.48,18,'Heavy throws through a line of foes'],
  ['Moth fangs',16,40,1.06,.22,10,'Additional damage from behind'],
  ['Rootbreaker',49,54,1.59,.73,30,'Heavy shatters frozen targets'],
  ['Mirrorglass',23,62,.58,.35,15,'Heavy throws two returning shards'],
  ['Opal censer',29,58,1.3,.52,19,'Heavy casts a slowing pulse'],
  ['Chain flail',33,82,1.03,.54,22,'Light attacks bypass shields'],
  ['Siege bow',36,218,.14,.79,25,'Heavy bolts pierce armour and foes'],
  ['Night lantern',31,65,1.35,.52,20,'Mind scaling · heavy seeks foes'],
  ['Dawn chorus',36,65,1.54,.50,22,'Heavy hits restore 8 focus']
]
const gear=()=>typeof phantomGear==='function'?phantomGear():weapons[p.weapon]
function effective(n,knee){
  const over=Math.max(0,n-knee)
  return Math.min(n,knee)+over*knee/(2*knee+over)
}
// ── Eight attributes. Old saves only have v/e/s/m; the new four default to 0. ──
const statKeys=['v','m','e','s','dx','in','fa','ar']
const statNames={v:'Vigor',m:'Mind',e:'Endurance',s:'Strength',dx:'Dexterity',in:'Intelligence',fa:'Faith',ar:'Arcane'}
const statShort={v:'VIG',m:'MND',e:'END',s:'STR',dx:'DEX',in:'INT',fa:'FAI',ar:'ARC'}
const stat=k=>p?.[k]||0
// Arcane including short-lived boosts (never saved into the stat itself).
const arcane=()=>stat('ar')+((p?.conch||0)>0?4:0)
// Scaling grades per weapon id: Strength, Dexterity, Intelligence, Faith, Arcane.
const gradeRate={S:.060,A:.050,B:.040,C:.030,D:.020,E:.012}
const weaponScale=[
  {s:'C',dx:'C'},{s:'C',dx:'B'},{s:'A'},{dx:'A',ar:'D'},{s:'C',fa:'B'},{s:'C',dx:'C',ar:'D'},{dx:'A'},{dx:'B',ar:'C'},
  {dx:'A',in:'D'},{s:'S'},{in:'A'},{s:'B',fa:'C'},{s:'B',fa:'D'},{s:'C',dx:'C',fa:'D'},{s:'B',dx:'D'},{s:'C',dx:'C'},
  {dx:'A',ar:'C'},{s:'S',in:'D'},{dx:'B',in:'C'},{fa:'B',in:'C'},{s:'B',dx:'D',ar:'D'},{s:'C',dx:'B'},{in:'A'},{fa:'A',s:'D'}]
// Affinities replace a standard weapon's grades (index = affinity id).
// Unique weapons (appended later with somber:true) use Somber stones and keep their own nature.
const isSomber=w=>!!weaponScale[w]?.somber
const affinityScale=[null,null,{s:'C',fa:'C'},{dx:'C',in:'C'},{dx:'C',ar:'B'},{s:'C',ar:'B'},{in:'A'},{dx:'A'},{s:'B',dx:'B'},{fa:'A'}]
function scaleGrades(w=p.weapon){
  const {somber,...base}=weaponScale[w]||{s:'C'},aff=typeof weaponAffinity==='function'?weaponAffinity(w):0
  if(aff===1)return {s:base.s==='S'||base.s==='A'||base.s==='B'?'S':'A'}
  return affinityScale[aff]||base
}
// Secondary effects of the new attributes.
const castSpeed=()=>(1-Math.min(.22,stat('dx')*.0088))*(hasCharm(31)?.9:1)
const riposteBonus=()=>1+Math.min(.45,stat('dx')*.015)
const dismountAt=()=>(.22+Math.min(.16,stat('dx')*.0064))*(hasCharm(33)?1.3:1)
const stanceBonus=()=>(1+Math.min(.40,stat('s')*.012))*(p.armor===14?1.15:1)
const guardBonus=()=>1-Math.min(.15,stat('s')*.008)
const guardDrain=()=>1-Math.min(.25,stat('e')*.006)
const vialBoost=()=>1+stat('in')*.02
const healBoost=()=>1+stat('fa')*.016
const discovery=()=>(p.night?1.2:1)*(1+arcane()*.035)*(hasCharm(32)?1.18:1)*(p.armor===12?1.1:1)
const statusBoost=()=>1+arcane()*.028
const statusResist=()=>Math.max(.5,1-stat('v')*.015)
const attuneSlots=()=>stat('m')>=20?5:stat('m')>=10?4:3
const hp=()=>Math.round((100+Math.round(Math.max(13*effective(p.v,14),14*effective(p.v,18))))*(hasCharm(31)?.95:1))+(crafted(0)?25:0)+(hasCharm(0)?35:0)+(hunted(4)?40:0)+(typeof kitted==='function'&&kitted(0)?15:0)
const sp=()=>100+Math.round(Math.max(8*effective(p.e,10),8*effective(p.e,14)))+(crafted(1)?20:0)+(hasCharm(1)?25:0)+(hunted(5)?25:0)+(typeof kitted==='function'&&kitted(1)?15:0)
const mp=()=>80+Math.round(Math.max(8*effective(p.m,14),9*effective(p.m,16)))+(crafted(2)?25:0)+(hasCharm(2)?30:0)
const cost=()=>levelCost(heroLevel())
const crowns=()=>p.regions.filter(r=>r.won).length
const maxForge=()=>p?.ng?10:Math.min(8,2+crowns()+(p.regions[0].won&&p.regions[2].won?1:0))
const flaskPower=()=>secretWon()?100:42+(p.potency+(hasCharm(37)?1:0))*6+(hasCharm(8)?12:0)+(hunted(3)?8:0)
const flaskLimit=()=>Math.min(10,6+crowns())
const bow=id=>id===6||id===21||id===40
const castWeapon=id=>id===10||id===22||id===19
function damage(w=p.weapon){
  const aff=weaponAffinity(w)
  const magic=castWeapon(w)||aff===6,primary=magic?p.m:p.s,secondary=magic?p.s:p.m
  const pRate=aff===1?.054:aff===6?.048:.042
  // The older Strength/Mind formula is kept as a floor so no existing build loses damage.
  const legacy=1+pRate*effective(primary,22)+((magic||aff===3)?.011*effective(secondary,15):0)
  const grades=scaleGrades(w)
  const graded=1+Object.entries(grades).reduce((n,[k,g])=>n+(gradeRate[g]||0)*effective(stat(k),22),0)
  let scale=Math.max(legacy,graded)
  scale*=1+(isSomber(w)?.12:w===1?.10:.085)*(p.up[w]||0)
  if(aff===2)scale*=1.10
  if(p.coating===1&&(p.coatTime||0)>0)scale*=1.14
  if((p.goldenVow||0)>0)scale*=1.18
  if((p.vialShroud||0)>0)scale*=1.18
  if(crafted(3))scale*=1.08
  if(hunted(0))scale*=1.06
  if(typeof kitted==='function'&&kitted(2))scale*=1.05
  scale*=1+.03*keepsakeCount(2)
  if(relic(5))scale*=1.14
  if(hasCharm(3))scale*=1.12
  if(p.role===6&&p.hp<hp()/2)scale*=1.30
  if(p.role===2&&bow(w))scale*=1.22
  if(hasCharm(11)&&p.hp>=hp())scale*=1.2
  scale*=storyDamage()
  return Math.round(weapons[w][1]*scale*buildBonus(w)*charmBuff("weapon"))
}
// Sorceries scale with Intelligence, incantations with Faith, tools with Arcane.
// Half of Mind still counts, and old Mind-only builds keep most of their power.
const faithSpells=new Set([2,6,7,8]),toolSpells=new Set([9,10,11])
const spellSchool=(id=p.spell)=>faithSpells.has(id)?'fa':toolSpells.has(id)?'ar':'in'
function spellStat(id=p.spell){const k=spellSchool(id);return Math.max((k==='ar'?arcane():stat(k))+stat('m')*.5,stat('m')*.85)}
function spellPower(){
  return storySpell()*charmBuff("spell")*(33+effective(spellStat(),24)*1.50)*(1+.036*(p.up[p.weapon]||0))*(crafted(4)?1.12:1)*(relic(3)?1.18:1)*(hasCharm(4)?1.18:1)*((p.goldenVow||0)>0?1.18:1)*((p.vialShroud||0)>0?1.18:1)
}
function aimRange(id){
  if(id==='cast')return 235
  if(id==='heavy'&&[10,15,18,22].includes(p.weapon))return 223
  return bow(p.weapon)?gear()[2]:gear()[2]+30
}
function dropItem(a){
  const draw=a.ward||Math.random()>1-Math.min(.9,.48*discovery())
  if(!draw)return Math.random()<.7?9:10
  // No high-tier weapons from opening enemies. Each region introduces its own drops.
  let pool=[[1,2,3,5,6,7,25],[2,3,5,6,7,8,26,27],[3,4,6,8,27,28,29],[4,6,7,8,28,29,30],[4,5,6,8,25,29,30],[4,6,7,8,27,28,29,30]][tz()]
  if(tz()>0&&Math.random()<.18)return 32+2*Math.floor(Math.random()*tz())+Math.floor(Math.random()*2)
  return pool[Math.floor(Math.random()*pool.length)]
}
const strikeWeapons=new Set([2,9,13,17,19,20])
const bleedWeapons=new Set([3,5,7,16,20])
const frostWeapons=new Set([17,19])
const fireWeapons=new Set([4,11,12])
const poisonWeapons=new Set([7,16])

const attackOwner=new WeakMap()
let activeFoe=null
function tagAttack(obj,foe=activeFoe){if(obj&&foe)attackOwner.set(obj,foe);return obj}
function clearEnemyAttacks(a){
  if(!a)return
  a.swing=0;a.combo=0
  delete a.type;delete a.toX;delete a.toY
  if(a.state==='wind')a.state='recover'
  shots=shots.filter(s=>s.ally||attackOwner.get(s)!==a)
  zones=zones.filter(z=>z.friendly||attackOwner.get(z)!==a)
}

function stanceMax(a){
  return a.boss?235+lvl()*40+(a.stanceBreaks||0)*55:a.ward?122+lvl()*15:a.big||a.invader?78+lvl()*10:34+lvl()*4
}

function addStance(a,pts){
  if(!a||a.hp<=0||inactive(a)||a.shroud>0||a.openRiposte>0||pts<=0)return false
  a.poise=(a.poise||0)+pts
  a.poiseWait=4.8
  if(a.poise<stanceMax(a))return false
  a.poise=0;a.stanceBreaks=(a.stanceBreaks||0)+1
  a.openRiposte=a.boss?1.8:a.ward?2.3:a.big||a.invader?2.4:3
  a.state='recover';a.timer=Math.max(a.timer||0,a.openRiposte);clearEnemyAttacks(a)
  chime(196);burst(a,'#ffe074');say('Stance broken · Tap Light to riposte',1.5)
  return true
}

function applyStatus(a,kind,build){
  if(!a||a.hp<=0||inactive(a)||a.shroud>0||build<=0)return
  if(kind==='bleed'){
    const cap=100+(a.bleedCount||0)*(a.boss?45:20)
    a.bleed=(a.bleed||0)+build;a.statusWait=6
    if(a.bleed>=cap){
      a.bleed=0;a.bleedCount=(a.bleedCount||0)+1
      const burstDmg=a.boss?Math.min(430+lvl()*95,Math.round(a.max*.075)):Math.round(a.max*.22)+42
      burst(a,'#ff2a4b');tone(132,.28,'sawtooth',64);say('Hemorrhage',1)
      hurt(a,burstDmg,true,true,0,true)
    }
  }else if(kind==='frost'){
    if(a.brittle>0)return
    const cap=100+(a.frostCount||0)*(a.boss?45:20)
    a.frost=(a.frost||0)+build;a.statusWait=6
    if(a.frost>=cap){
      a.frost=0;a.frostCount=(a.frostCount||0)+1;a.brittle=12
      chill(a,a.boss?.42:1.45)
      const burstDmg=a.boss?Math.min(340+lvl()*80,Math.round(a.max*.06)):Math.round(a.max*.18)+34
      burst(a,'#8cf6ff');tone(540,.25,'triangle',220);say('Frostbite · Armour weakened',1.2)
      hurt(a,burstDmg,true,true,0,true)
    }
  }else if(kind==='poison'){
    if(a.rotted>0)return
    a.poison=(a.poison||0)+build;a.statusWait=7
    if(a.poison>=100){
      a.poison=0;a.rotted=14;a.rotTick=.5
      burst(a,'#7ce868');tone(210,.3,'sine',130);say('Blighted',1)
    }
  }
}

function tickEnemyStatuses(a,dt){
  if(a.openRiposte>0)a.openRiposte=Math.max(0,a.openRiposte-dt)
  if(a.poiseWait>0)a.poiseWait-=dt
  else if(a.poise>0)a.poise=Math.max(0,a.poise-dt*18)
  if(a.statusWait>0)a.statusWait-=dt
  else{
    if(a.bleed>0)a.bleed=Math.max(0,a.bleed-dt*12)
    if(a.frost>0)a.frost=Math.max(0,a.frost-dt*12)
    if(a.poison>0)a.poison=Math.max(0,a.poison-dt*10)
  }
  if(a.brittle>0)a.brittle=Math.max(0,a.brittle-dt)
  if(a.rotted>0){
    a.rotted=Math.max(0,a.rotted-dt)
    a.rotTick=(a.rotTick||.5)-dt
    if(a.rotTick<=0){
      a.rotTick=.5
      const tickDmg=a.boss?Math.max(8,Math.round(a.max*.0032)):Math.max(5,Math.round(a.max*.018))
      fx.push({x:a.x+(Math.random()*12-6),y:a.y-14,vx:0,vy:-18,c:'#82e86f',t:.35})
      hurt(a,tickDmg,false,true,0,true)
    }
  }
}

function weaponStatus(a,w,heavy,charged){
  const mult=(charged?1.75:heavy?1.35:1)*statusBoost()
  const aff=typeof weaponAffinity==='function'?weaponAffinity(w):0
  if(aff===4||bleedWeapons.has(w))applyStatus(a,'bleed',(aff===4?34:24)*mult)
  if(aff===3||frostWeapons.has(w))applyStatus(a,'frost',(aff===3?36:26)*mult)
  if(aff===5||poisonWeapons.has(w))applyStatus(a,'poison',(aff===5?38:22)*mult)
  if((aff===2||fireWeapons.has(w))&&a.brittle>0)a.brittle=0
  if(p.coating&&p.coatTime>0){
    if(p.coating===1&&a.brittle>0)a.brittle=0
    if(p.coating===2)applyStatus(a,'frost',28*mult)
    if(p.coating===3)applyStatus(a,'bleed',28*mult)
    if(p.coating===4)applyStatus(a,'poison',30*mult)
  }
}

function stagger(a){
  if(a.boss||a.ward||a.openRiposte>0||a.braced>0||a.state==='wind'&&a.timer<.18)return
  a.state='recover';a.timer=a.big?.30:.47;a.braced=a.big?2.45:1.55;clearEnemyAttacks(a)
}
function chill(a,seconds){
  if(a.thaw>0||inactive(a)||a.shroud>0)return
  a.frozen=seconds
  if(a.state==='wind')a.timer=Math.max(a.timer||0,seconds)
  clearEnemyAttacks(a)
  a.thaw=seconds+(a.boss?4.5:2.5)
}
function volley(dir,count,spread,power,speed,home=0,style=''){
  // One cast can hit many targets. Extra missiles do reduced damage to the same target.
  let group=p.volley=(p.volley||0)+1
  for(let i=0;i<count;i++){
    shoot(p,dir+(i-(count-1)/2)*spread,power,speed,home)
    let s=shots.at(-1)
    s.group=group;s.style=style
    if(style==='pierce'||style==='return')s.struck=[]
    if(style==='return')s.t=1.48
  }
}
function findRiposteTarget(){
  return enemies.filter(a=>a.hp>0&&a.openRiposte>0&&!inactive(a)&&D(p,a)<64&&sight(p,a)).sort((a,b)=>D(a,p)-D(b,p))[0]
}

function strike(heavy,meta={}){
  if(typeof meta==='boolean')meta={charged:meta}
  let w=p.weapon,power=damage(),charged=!!meta.charged,counter=!!meta.counter,rolling=!!meta.rolling,mounted=!!meta.mounted
  if(meta.riposteIdx!==undefined){
    let a=enemies[meta.riposteIdx]
    if(a&&a.hp>0&&!inactive(a)&&D(p,a)<78){
      p.dir=angle(p,a);a.openRiposte=0;a.poise=0
      p.immune=Math.max(p.immune,.52);p.swing=.22;p.range=gear()[2]+14;p.half=.95
      const critMult=([3,8,16,18,42].includes(w)?3.85:3.15)*((p.vialSpiked||0)>0?1.25:1)*riposteBonus()*(weaponAffinity(w)===7?1.15:1)
      p.sp=Math.min(sp(),p.sp+18)
      zones.push({x:a.x,y:a.y,r:34,t:.26,max:.26,friendly:true})
      chime(330);tone(165,.28,'sawtooth',72);burst(a,'#ffe47a')
      say('Critical riposte',1.2)
      if(hasCharm(36))p.hp=Math.min(hp(),p.hp+Math.round(hp()*.08))
      weaponStatus(a,w,true,true)
      hurt(a,power*critMult,true,true,0)
      return
    }
  }
  let mult=heavy?1.96:1
  const spiked=(p.vialSpiked||0)>0?1.25:1
  if(charged)mult*=1.55*spiked
  if(counter)mult*=(p.armor===5?1.52:1.38)*spiked
  if(rolling)mult*=1.28
  if(mounted)mult*=heavy?1.35:1.24
  if(counter&&hasCharm(34)){mult*=1.25;p.sp=Math.min(sp(),p.sp+10)}
  let stancePts=(hasCharm(36)&&!heavy?1:0)+(strikeWeapons.has(w)?24:15)*(weaponAffinity(w)===1?1.15:1)*(charged?3.6:counter?3.4:heavy?2.25:rolling?1.45:1)*(mounted&&heavy?1.3:1)*(charged&&hasCharm(28)?1.18:1)
  if(rolling||counter){
    for(let k=0;k<(counter?4:3);k++)move(p,Math.cos(p.dir)*4,Math.sin(p.dir)*4)
  }
  if(bow(w)){
    let triple=heavy&&w===6
    volley(p.dir,triple?3:1,.21,power*(heavy?(triple?1.35:1.96)*(charged?1.42:counter?1.28:1):rolling?1.22:1)*(mounted?(heavy?1.35:1.24):1),charged?340:299,0,(w===21&&heavy||charged)?'pierce':'')
    return
  }
  if(heavy&&!counter){
    if(w===10||w===22||w===15){volley(p.dir,1,0,power*(w===22?1.62:1.86)*(charged?1.45:1),262,w===22?1:0,w===15||charged?'pierce':'');return}
    if(w===18){volley(p.dir,charged?3:2,.17,power*(charged?1.25:1),250,0,'return');return}
    if(w===11)volley(p.dir,charged?14:10,Math.PI/(charged?7:5),power*(charged?.48:.38),195)
    if(w===12)zones.push({x:p.x+Math.cos(p.dir)*39,y:p.y+Math.sin(p.dir)*39,r:charged?62:47,t:.5,max:.5,friendly:true,burn:power*(charged?.82:.58)})
    if(w>=24&&uniqueHeavy(w,power,charged))return
  }
  if(charged||counter||mounted&&heavy){
    zones.push({x:p.x+Math.cos(p.dir)*24,y:p.y+Math.sin(p.dir)*24,r:charged?52:40,t:.24,max:.24,friendly:true})
    if(charged)say('Charged heavy',.9)
    else if(counter)say('Guard counter',.9)
    else say('Dismount slam',.9)
  }
  const ambush=typeof inStealthBrush==='function'&&inStealthBrush()
  p.swing=charged?.22:.16
  p.range=gear()[2]+(heavy?10:0)+(charged?14:0)+(rolling?14:0)+(counter?10:0)+(mounted?10:0)
  p.half=gear()[3]+(heavy?.3:0)+(charged?.22:0)+(mounted?.25:0)
  if(heavy&&(w===14||w===19)){p.half=Math.PI;p.range=(w===19?89:73)+(charged?14:0);mult=(charged?2.35:1.63)}
  let first=true
  for(let a of enemies){
    if(mode!=='play')break
    if(a.hp<=0||inactive(a)||a.shroud>0||!arcHit(p,a,p.range+(a.boss?10:0),p.half))continue
    let bonus=1,extraStance=0
    if(ambush&&a.state==='patrol'&&!a.boss){bonus*=1.65;extraStance=38;if(first)say('Ambush strike',1)}
    if(w===4&&first)p.hp=Math.min(hp(),p.hp+2)
    if(w===5&&heavy&&!a.boss)for(let j=0;j<6&&D(a,p)>20;j++)move(a,Math.cos(angle(a,p))*4,Math.sin(angle(a,p))*4)
    if(w===8&&first||w===23&&heavy&&first)p.mp=Math.min(mp(),p.mp+(w===8?4:8))
    if(w===7&&((a.thorns=(a.thorns||0)+1)%3===0))bonus=1.68
    if(w===16&&Math.cos(a.dir-angle(a,p))<-.4)bonus*=1.38
    if(w===17&&heavy&&a.frozen>0){bonus*=1.7;a.frozen=0}
    if(w===19&&heavy)chill(a,a.boss?.18:.61)
    if(w>=24)bonus*=uniqueHit(a,w,heavy,charged)
    // Sacred affinity: holy edge against the undead and anything that walks at night.
    if(weaponAffinity(w)===9&&(a.kind==='bones'||a.nightWarden||p.night))bonus*=1.12
    weaponStatus(a,w,heavy,charged)
    hurt(a,power*mult*bonus,heavy||w===2||w===9,w===20||charged||counter,stancePts+extraStance)
    if(w===13&&a.hp<=0)p.sp=Math.min(sp(),p.sp+18)
    first=false
  }
}
function advanceShot(s,i,dt){
  if(s.turn)s.dir+=dt*s.turn
  if(s.style==='return'&&s.t<.83){
    if(!s.returning){s.returning=true;s.struck=[]}
    s.dir=angle(s,p)
    if(D(s,p)<9)return true
  }
  if(s.home){
    let target=null,dist=204
    for(let a of enemies)if(a.hp>0&&!inactive(a)&&D(s,a)<dist&&sight(s,a)){target=a;dist=D(s,a)}
    if(target)s.dir+=Math.sin(angle(s,target)-s.dir)*dt*9
  }
  s.x+=Math.cos(s.dir)*s.speed*dt;s.y+=Math.sin(s.dir)*s.speed*dt;s.t-=dt
  if(!walk(s.x,s.y)||s.t<=0)return true
  if(s.ally){
    const j=enemies.findIndex((a,k)=>a.hp>0&&!inactive(a)&&!s.struck?.includes(k)&&D(a,s)<(a.boss?19:12))
    if(j<0)return false
    const a=enemies[j],repeat=s.group&&a.lastVolley===s.group
    if(s.group)a.lastVolley=s.group
    // Remove before damage. A phase change can clear the entire projectile list.
    if(!s.struck)shots.splice(i,1)
    else s.struck.push(j)
    let block=(a.kind==='guard'||a.kind==='bulwark')&&s.style!=='pierce'&&Math.cos(a.dir-angle(a,p))>.35
    if(s.bleed)applyStatus(a,'bleed',s.bleed)
    const bf=s.blackflame?Math.min(260,Math.round(a.max*.028)):0
    hurt(a,s.power*(repeat?s.returning?.57:.19:1)*(block?.67:1)+bf,s.style==='pierce'||!!s.blackflame,true,s.style==='pierce'?24:repeat?3:10)
  }else{
    if(typeof nearGrace==='function'&&nearGrace(p,82)&&nearGrace(s,86)){burst(s,'#ffd978');return true}
    if(D(s,p)<12){shots.splice(i,1);hit(s.power)}
    else if(allyUnit&&allyUnit.hp>0&&D(s,allyUnit)<14){
      shots.splice(i,1)
      const dmg=Math.max(6,Math.round(s.power*(allyUnit.taunt?.52:.72)))
      allyUnit.hp-=dmg;allyUnit.flash=.14;burst(allyUnit,'#88e8ff')
    }
  }
  return false
}
function projectiles(dt){
  for(let i=shots.length-1;i>=0;i--){
    let s=shots[i];if(!s)continue
    if(advanceShot(s,i,dt))shots.splice(i,1)
    if(mode!=='play')return
  }
  for(let i=zones.length-1;i>=0;i--){
    let z=zones[i];if(!z)continue
    z.t-=dt
    if(z.t<=0){
      zones.splice(i,1)
      if(!z.friendly&&D(p,z)<z.r&&D(p,z)>=(z.inner||0)&&sight(z,p)){
        if(typeof nearGrace==='function'&&nearGrace(p,82)&&nearGrace(z,96))burst(p,'#ffd978')
        else hit(z.power)
      }
      if(!z.friendly&&allyUnit&&allyUnit.hp>0&&D(allyUnit,z)<z.r&&D(allyUnit,z)>=(z.inner||0)){
        const dmg=Math.max(6,Math.round(z.power*(allyUnit.taunt?.52:.72)))
        allyUnit.hp-=dmg;allyUnit.flash=.14;burst(allyUnit,'#88e8ff')
      }
      if(z.burn)for(let a of enemies){
        if(mode!=='play')break
        if(a.hp>0&&D(a,z)<z.r&&sight(z,a))hurt(a,z.burn*liveFire())
      }
    }
    if(mode!=='play')return
  }
}
