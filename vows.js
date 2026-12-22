// Battle Vows (Ashes of War), Weapon Affinities, Multi-Charm Pouches, Armor Vestments & Rebirth.
const affinities=[
  ['Standard','Balanced scaling and base damage'],
  ['Heavy','High Strength scaling · +15% stance damage'],
  ['Flame','Fire-infused · +10% base damage and resets Frostbite'],
  ['Frost','Cold-infused · Builds Frostbite and adds Mind scaling'],
  ['Blood','Blood-infused · Builds Hemorrhage bleed on hits'],
  ['Blight','Blight-infused · Builds Poison over sustained hits'],
  ['Astral','Magic-infused · Scales primarily with Mind'],
  ['Keen','Dexterity focus · Faster recovery and sharper ripostes'],
  ['Quality','Strength and Dexterity in equal measure'],
  ['Sacred','Faith focus · +12% against the undead and night foes']
]

// id 0 = Calling Art (class default); 1..8 = swappable Battle Vows.
const battleVows=[
  ['Calling art','Use your starting class skill.',0],
  ['Lion’s claw','Leaping overhead slam with massive stance damage.',0],
  ['Storm blade','Slash a fast wind crescent at distant foes.',0],
  ['Square off','Guard-crushing lunge that breaks enemy posture.',1],
  ['Flame strike','Sweep fire ahead and coat your weapon in flame.',1],
  ['Hoarfrost stomp','Shatter the floor with an icy frostbite wave.',2],
  ['Blood tax','Rapid flurry that builds bleed and steals health.',2],
  ['Quickstep','Short-cooldown invincible dash behind nearby foes.',0],
  ['Golden vow','22s aura: +18% attack & spell power, 15% less damage taken.',3]
]

// Name, weight, % mitigation, poise, perk text
const vestments=[
  ['Exile garb',4,.04,0,'Light cloth · Easy to maintain fast rolls'],
  ['Ash leather',6,.07,8,'Supple hide · +5% stamina recovery'],
  ['Abbey mail',10,.11,18,'Ringed hauberk · Reduces spell & frost harm'],
  ['Briar coat',9,.10,15,'Thorned mantle · +4 HP on every kill'],
  ['Bastion plate',16,.17,34,'Heavy iron · Poise resists attack interruption'],
  ['Eclipse panoply',14,.15,28,'Royal plate · +10% Guard Counter & Vow damage']
]

function prepareVows(){
  if(!p)return
  if(!Array.isArray(p.charms))p.charms=p.charm!==undefined?[p.charm]:[]
  if(p.charms.length)p.charm=p.charms[0];else delete p.charm
  p.vow??=0
  p.vows??=[0,1,2,7]
  p.affinities??={}
  p.armor??=0
  p.armors??=[0,1]
  p.tears??=1
  // Automatically unlock advanced vows & vestments as crowns and seals are earned.
  const c=crowns(),seals=p.regions.reduce((n,r)=>n+r.seals.length,0)
  if((c>=1||seals>=1)&&!p.vows.includes(3))p.vows.push(3,4)
  if(c>=2&&!p.vows.includes(5))p.vows.push(5,6)
  if(c>=3&&!p.vows.includes(8))p.vows.push(8)
  if((c>=1||seals>=2)&&!p.armors.includes(2))p.armors.push(2)
  if(c>=2&&!p.armors.includes(3))p.armors.push(3)
  if(c>=3&&!p.armors.includes(4))p.armors.push(4)
  if(c>=4&&!p.armors.includes(5))p.armors.push(5)
}

function charmSlots(){
  const c=crowns()
  return p.ng?5:Math.min(5,2+c)
}

function hasCharm(id){
  if(!p)return false
  return Array.isArray(p.charms)?p.charms.includes(id):p.charm===id
}

function weaponAffinity(w=p.weapon){
  if(isSomber(w))return 0
  return p?.affinities?.[w]||0
}

function unlockedAffinities(){
  const c=crowns()
  let list=[0,1,2]
  if(c>=1||p.regions[1]?.lit.length)list.push(3)
  if(c>=1||p.trophies?.length)list.push(4,5)
  if(c>=2||p.m>=3||stat('in')>=6)list.push(6)
  if(c>=1||stat('dx')>=6)list.push(7)
  if(c>=2)list.push(8)
  if(c>=2||stat('fa')>=6)list.push(9)
  return list
}

// Somber (unique) weapons keep their own scaling and skill: no affinity or vow swaps.
const somberWeapon=w=>isSomber(w)
function cycleAffinity(w=p.weapon){
  prepareVows()
  if(somberWeapon(w)){say('A unique weapon keeps its own nature',1.2);return}
  const list=unlockedAffinities(),cur=weaponAffinity(w)
  const next=list[(list.indexOf(cur)+1)%list.length]
  if(next===0)delete p.affinities[w]
  else p.affinities[w]=next
  save()
}

// Compact grade badges for the stats a weapon actually uses, e.g. "Keen · DEX A".
function scalingLabel(w=p.weapon){
  const g=scaleGrades(w)
  return affinities[weaponAffinity(w)][0]+' · '+['s','dx','in','fa','ar'].filter(k=>g[k]).map(k=>statShort[k]+' '+g[k]).join(' · ')
}

function equipWeight(){
  prepareVows()
  const armW=wornStat(1)
  const wepW=Math.max(2,Math.round(gear()[5]/3.5))
  const shdW=[2,6,3][p.shield||0]
  return armW+wepW+shdW
}

function maxLoad(){
  return Math.round(Math.max(20+effective(p.e,16)*1.55,20+effective(p.e,18)*1.65))
}

function loadTier(){
  const r=equipWeight()/maxLoad()
  return r<=.46?0:r<=.80?1:2
}

function loadName(){
  return ['Light roll','Medium roll','Heavy poise'][loadTier()]
}

function armorPoise(){
  prepareVows()
  return wornStat(3)+(loadTier()===2?10:0)
}

function armorMitigation(){
  prepareVows()
  let m=wornStat(2)
  if((p.goldenVow||0)>0)m+=.15
  return Math.min(.55,m)
}

function activeSkillName(){
  if(!p||p.role===undefined)return 'Class'
  if(p.weaponArt)return weaponArtName()
  return p.vow?battleVows[p.vow][0]:arts[p.role??0][0]
}

function runBattleVow(){
  prepareVows()
  if(p.weaponArt)return runWeaponArt()
  if(!p.vow)return false
  if(p.vow===nightVow)return castNightVow()
  const id=p.vow
  const targets=enemies.filter(a=>a.hp>0&&!inactive(a)&&D(a,p)<250&&sight(a,p)).sort((a,b)=>D(a,p)-D(b,p))
  const vowBoost=(p.armor===5?1.1:1)*((p.goldenVow||0)>0?1.18:1)
  if([1,3,6].includes(id)&&(!targets.length||D(targets[0],p)>125)){say('No enemy in range',.8);return true}
  p.riding=false
  const baseCd=id===7?6:id===8?22:crafted(11)?13:16
  p.cooldown=baseCd*(hasCharm(13)?.75:1)
  p.lock=id===7?.24:.34;p.action='art'
  if(targets.length)p.dir=angle(p,targets[0])
  tone(id===7?520:260,.45,'triangle',id===8?880:660);burst(p,dyes[p.dye]);say(battleVows[id][0],1)
  if(id===1){
    // Lion's Claw
    for(let k=0;k<8;k++)move(p,Math.cos(p.dir)*5,Math.sin(p.dir)*5)
    zones.push({x:p.x+Math.cos(p.dir)*18,y:p.y+Math.sin(p.dir)*18,r:62,t:.28,max:.28,friendly:true})
    for(let a of enemies)if(a.hp>0&&!inactive(a)&&D(a,p)<68&&sight(p,a)){
      weaponStatus(a,p.weapon,true,true)
      hurt(a,damage()*2.75*vowBoost,true,true,72)
    }
  }else if(id===2){
    // Storm Blade
    volley(p.dir,1,0,damage()*2.1*vowBoost,310,0,'pierce')
  }else if(id===3){
    // Square Off
    for(let k=0;k<9;k++)move(p,Math.cos(p.dir)*5,Math.sin(p.dir)*5)
    p.swing=.22;p.range=84;p.half=.75
    for(let a of enemies)if(a.hp>0&&!inactive(a)&&arcHit(p,a,88,p.half)){
      weaponStatus(a,p.weapon,true,true)
      hurt(a,damage()*2.55*vowBoost,true,true,68)
    }
  }else if(id===4){
    // Flame Strike + Ember coating
    p.coating=1;p.coatTime=25
    zones.push({x:p.x+Math.cos(p.dir)*38,y:p.y+Math.sin(p.dir)*38,r:64,t:.3,max:.3,friendly:true,burn:damage()*1.45*vowBoost})
    for(let a of enemies)if(a.hp>0&&!inactive(a)&&arcHit(p,a,88,1.15)){
      if(a.brittle>0)a.brittle=0
      hurt(a,damage()*1.7*vowBoost,true,false,28)
    }
  }else if(id===5){
    // Hoarfrost Stomp
    zones.push({x:p.x+Math.cos(p.dir)*42,y:p.y+Math.sin(p.dir)*42,r:78,t:.32,max:.32,friendly:true})
    for(let a of enemies)if(a.hp>0&&!inactive(a)&&D(a,{x:p.x+Math.cos(p.dir)*42,y:p.y+Math.sin(p.dir)*42})<82&&sight(p,a)){
      applyStatus(a,'frost',68);chill(a,a.boss?.35:1.2)
      hurt(a,damage()*1.85*vowBoost,true,true,30)
    }
  }else if(id===6){
    // Blood Tax
    p.swing=.24;p.range=78;p.half=.85
    let hitAny=false
    for(let a of enemies)if(a.hp>0&&!inactive(a)&&arcHit(p,a,82,p.half)){
      hitAny=true;applyStatus(a,'bleed',72)
      hurt(a,damage()*2.15*vowBoost,true,true,26)
    }
    if(hitAny)p.hp=Math.min(hp(),p.hp+Math.ceil(hp()*.10))
  }else if(id===7){
    // Quickstep
    p.immune=.42;p.rollWindow=.6
    let [x,y]=direction()
    let d=x||y?Math.atan2(y,x):p.dir
    for(let k=0;k<11;k++)move(p,Math.cos(d)*6,Math.sin(d)*6)
    burst(p,'#9beeff')
  }else if(id===8){
    // Golden Vow
    p.goldenVow=22*healBoost()
    zones.push({x:p.x,y:p.y,r:72,t:.35,max:.35,friendly:true})
    chime(440)
  }
  return true
}

function vowsMenu(back=heroSheet,page=0){
  prepareVows()
  const pages=Math.ceil(battleVows.length/4)
  const cur=battleVows[p.vow||0]
  const labelText=p.weaponArt?activeSkillName():p.vow===0?arts[p.role??0][0]+' · '+arts[p.role??0][1]:cur[0]+' · '+cur[1]
  dialog('Battle vows · Skill (B)','<p><b>'+labelText+'</b></p><div id="trinkets"></div>',[
    ['Weapon art',()=>artsMenu(()=>vowsMenu(back,page))],['‹',()=>vowsMenu(back,(page+pages-1)%pages)],['Page '+(page+1)+'/'+pages+' ›',()=>vowsMenu(back,(page+1)%pages)],['Back',back]])
  battleVows.forEach(([name,desc,req],id)=>{
    if(Math.floor(id/4)!==page)return
    const own=p.vows.includes(id),b=document.createElement('button')
    b.textContent=own?(!p.weaponArt&&p.vow===id?'✦ ':'')+name:'Sealed · '+req+(typeof req==='number'?' crowns':'')
    b.disabled=!own
    b.onclick=()=>{p.weaponArt=false;p.vow=id;save();vowsMenu(back,page)}
    $('trinkets').append(b)
  })
}

function armorMenu(back=heroSheet,page=0){
  prepareVows()
  const cur=vestments[p.armor||0],per=8,pages=Math.ceil(vestments.length/per)
  page=Math.max(0,Math.min(pages-1,page))
  // Owned suits first, so the first page is always useful.
  const ids=vestments.map((_,i)=>i).sort((a,b)=>Number(p.armors.includes(b))-Number(p.armors.includes(a))||a-b)
  dialog('Vestments · '+equipWeight()+'/'+maxLoad()+' wt ('+loadName()+')',
    '<p><b>'+cur[0]+'</b> · '+Math.round(wornStat(2)*100)+'% guard · '+armorPoise()+' poise · '+cur[4]+'</p><div id="trinkets"></div>',[
    ['Pieces & jewels',()=>pieceMenu(()=>armorMenu(back))],
    ['Charms',()=>charmMenu(()=>armorMenu(back))],
    ['Cloak dye ›',()=>{p.dye=(p.dye+1)%dyes.length;save();armorMenu(back,page)}],
    ['Helm style ›',()=>{p.helm=((p.helm||0)+1)%3;save();armorMenu(back,page)}],
    ...(pages>1?[['‹',()=>armorMenu(back,(page+pages-1)%pages)],['Page '+(page+1)+'/'+pages+' ›',()=>armorMenu(back,(page+1)%pages)]]:[]),
    ['Back',back]])
  for(const id of ids.slice(page*per,page*per+per)){
    const [name,wt]=vestments[id],own=p.armors.includes(id),b=document.createElement('button')
    b.textContent=own?(p.armor===id?'✦ ':'')+name+' ('+wt+' wt)':'Locked vestment'
    b.disabled=!own
    b.onclick=()=>{wearSuit(id);save();armorMenu(back,page)}
    $('trinkets').append(b)
  }
}

// Original four-stat starting values (v,e,s,m) of each calling, for heroes made before
// the eight attributes. Returned in statKeys order.
const legacyCallings=[[3,1,1,0],[0,0,0,5],[1,3,1,0],[0,3,2,0],[1,0,4,0],[1,1,0,3],[2,0,2,1],[1,2,1,1]]
function legacyBase(){
  const [v,e,s,m]=p.role===undefined?[0,0,0,0]:legacyCallings[p.role]
  return [v,m,e,s,0,0,0,0]
}
function baseCallingStats(){
  return Array.isArray(p.base)&&p.base.length===8?p.base:legacyBase()
}

function spentLevels(){
  const base=baseCallingStats()
  return Math.max(0,statKeys.reduce((n,k,i)=>n+stat(k)-base[i],0))
}

function refundedRunes(){
  let refund=0
  for(let k=5;k<5+spentLevels();k++)refund+=levelCost(k)
  return refund
}

function rebirthMenu(back=heroSheet){
  prepareVows()
  const levels=spentLevels(),refund=refundedRunes()
  dialog('Rebirth · Silver tears: '+p.tears,
    '<p>Reset your spent attributes back to your '+callings[p.role??0][0]+' base stats and reclaim <b>'+refund+' runes</b> to reallocate at any flame.</p>'+
    '<p>'+(levels?levels+' levels invested · Weapons, forge ranks and charms stay intact.':'No extra levels invested yet.')+'</p>',[
    ['Rebirth · 1 Silver tear',()=>{
      if(p.tears<1||levels<1)return
      const base=baseCallingStats()
      p.tears--;p.runes+=refund
      statKeys.forEach((k,i)=>p[k]=base[i])
      p.hp=Math.min(p.hp,hp());p.sp=Math.min(p.sp,sp());p.mp=Math.min(p.mp,mp())
      chime(523);save()
      dialog('Reborn in ash','<p>+'+refund+' runes returned. Rest at a flame to shape your new build.</p>',[['Continue',back]])
    },p.tears<1||levels<1],
    ['Back',back]])
}
