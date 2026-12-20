// IDs 0–13 are part of existing exports. Each realm adds a traveller's charm
// and its field guardian's pendant. Ranks stay with a charm when it is removed.
const realmJewels=[
  ['Kiln heart','weapon','Coal dove','taken','stamina'],
  ['Ebb pearl','focus','Breakwater','stamina','spell'],
  ['Briar ring','taken','Hive fang','weapon','runes'],
  ['Chalk star','spell','Glass pupil','focus','taken'],
  ['Crank pin','stamina','Coin press','runes','weapon'],
  ['Twilight mint','runes','Fallen ray','spell','focus']
]
const jewelStats={weapon:'weapon power',spell:'spell power',taken:'damage taken',stamina:'stamina recovery',focus:'focus recovery',runes:'rune gains'}
const jewelEffects=['taken','stamina','focus','weapon','spell','stamina','focus','taken','taken','stamina','weapon','spell','focus','runes']
const jewelPairs=[[0,1,'taken'],[2,4,'focus'],[3,7,'weapon'],[5,9,'stamina'],[6,8,'spell'],[10,11,'runes'],[12,13,'spell']]
for(let z=0;z<realmJewels.length;z++){
  const [first,primary,second,secondary,pair]=realmJewels[z]
  trophyNames.push(first,second)
  jewelEffects.push(primary,secondary)
  jewelPairs.push([14+z*2,15+z*2,pair])
  charmsList.push(jewelLabel(primary,4),jewelLabel(secondary,4))
}
function jewelLabel(stat,value){
  return (stat==='taken'?'−':'+')+value+'% '+jewelStats[stat]
}
function jewelRank(id){
  const value=p.charmRanks?.[id]
  return value===1||value===2?value:0
}
function charmBuff(stat){
  if(!p)return 1
  let bonus=0
  for(let id of p.charms||[]){
    if(jewelEffects[id]===stat)bonus+=(id>=14?4:0)+2*jewelRank(id)
  }
  for(let [a,b,effect] of jewelPairs){
    if(effect===stat&&hasCharm(a)&&hasCharm(b))bonus+=5
  }
  return 1+(stat==='taken'?-1:1)*Math.min(stat==='taken'?18:25,bonus)/100
}
function charmMenu(back=heroSheet,page=0){
  prepareVows()
  const per=6,pages=Math.ceil(trophyNames.length/per)
  page=Math.max(0,Math.min(pages-1,page))
  const ids=trophyNames.map((_,i)=>i).sort((a,b)=>Number(p.trophies.includes(b))-Number(p.trophies.includes(a)))
  const worn=p.charms.map(i=>trophyNames[i]+' +'+jewelRank(i)).join(' · ')
  const active=jewelPairs.filter(([a,b])=>hasCharm(a)&&hasCharm(b)).map(([, ,stat])=>jewelLabel(stat,5))
  dialog('Charms · '+p.charms.length+'/'+charmSlots(),'<p>'+(worn||'Select a charm to equip or temper it.')+'</p>'+
    '<div id="trinkets"></div><p>'+(active.length?'Pair bonus · '+active.join(' · '):'Matching pairs grant an extra bonus.')+'</p>',[
      ['‹',()=>charmMenu(back,(page+pages-1)%pages)],['Page '+(page+1)+'/'+pages+' ›',()=>charmMenu(back,(page+1)%pages)],['Back',back]])
  for(let id of ids.slice(page*per,(page+1)*per)){
    const b=document.createElement('button')
    b.disabled=!p.trophies.includes(id)
    b.classList.toggle('selected',hasCharm(id))
    b.textContent=b.disabled?'Unknown charm':(hasCharm(id)?'✦ ':'')+trophyNames[id]+' +'+jewelRank(id)
    b.onclick=()=>inspectJewel(id,()=>charmMenu(back,page))
    $('trinkets').append(b)
  }
}
function inspectJewel(id,back){
  if(!p.trophies.includes(id))return
  const rank=jewelRank(id),on=hasCharm(id),full=!on&&p.charms.length>=charmSlots()
  const [a,b,effect]=jewelPairs.find(([a,b])=>a===id||b===id),mate=a===id?b:a
  const own=p.trophies.includes(mate),cost=rank?1250:450,ore=rank?8:3
  const stat=jewelEffects[id]
  const description=id<14?charmsList[id]+(rank?' · '+jewelLabel(stat,2*rank):''):jewelLabel(stat,4+rank*2)
  dialog(trophyNames[id]+' +'+rank,'<p>'+description+'</p><p>Pair with '+(own?trophyNames[mate]:'an undiscovered charm')+' · '+jewelLabel(effect,5)+
    (hasCharm(mate)&&on?' · Active':'')+'</p><p>'+(rank<2?'Next rank · '+jewelLabel(stat,2)+' more · '+p.ore+' ore · '+p.runes+' ◆':'Fully tempered')+'</p>',[
    [full?'Remove another first':on?'Remove':'Equip',()=>{
      if(hasCharm(id))p.charms=p.charms.filter(i=>i!==id)
      else if(p.charms.length<charmSlots())p.charms.push(id)
      else return
      if(p.charms.length)p.charm=p.charms[0];else delete p.charm
      p.hp=Math.min(p.hp,hp());p.sp=Math.min(p.sp,sp());p.mp=Math.min(p.mp,mp())
      save();back()
    },full],
    ...(rank===2?[]:[['Upgrade · '+ore+' ore + '+cost+' ◆',()=>{
      if(p.runes<cost||p.ore<ore||jewelRank(id)!==rank)return
      p.charmRanks=trophyNames.map((_,k)=>jewelRank(k))
      p.charmRanks[id]++;p.ore-=ore;p.runes-=cost
      save();chime(392);inspectJewel(id,back)
    },p.ore<ore||p.runes<cost]]),['Back',back]])
}
function earnJewel(id){
  if(p.trophies.includes(id))return ''
  p.trophies.push(id)
  return ' · Charm + '+trophyNames[id]
}
function charmDrop(a){
  if(a.boss||a.dummy||sanctuaryReturn||p.trophies.includes(14+2*tz()))return ''
  return Math.random()<(a.affix||a.ward?.12:.018)?earnJewel(14+2*tz()):''
}
function charmBoss(z){return earnJewel(15+2*tz(z))}
function charmTrader(back){
  const id=14+tz()*2,price=750+lvl()*350
  dialog(trophyNames[id],'<p>'+charmsList[id]+'</p><p>'+p.runes+' runes</p>',[
    [p.trophies.includes(id)?'Owned':'Buy · '+price+' ◆',()=>{
      if(p.runes<price||p.trophies.includes(id))return
      p.runes-=price;earnJewel(id);save();charmTrader(back)
    },p.runes<price||p.trophies.includes(id)],['Back',back]])
}
function charmCraft(back){
  prepareGoods()
  const id=14+tz()*2,g=[0,5,4,2,7,6][tz()]
  const enough=()=>p.goods[g]>=5&&p.stock[tz()]>=8
  dialog(trophyNames[id],'<p>'+charmsList[id]+'</p><p>'+goodNames[g]+' '+p.goods[g]+'/5 · '+material[tz()]+' '+p.stock[tz()]+'/8</p>',[
    [p.trophies.includes(id)?'Owned':'Craft',()=>{
      if(!enough()||p.trophies.includes(id))return
      p.goods[g]-=5;p.stock[tz()]-=8;earnJewel(id);save();charmCraft(back)
    },!enough()||p.trophies.includes(id)],['Back',back]])
}

// ── Story charms (ids 26-37). Fixed effects: no tempering or pairs. ──
trophyNames.push('Isolde’s cracked music box','Mireille’s antler brooch','Orsk’s shackled thumb','The seventh signet',
  'Silt-choir conch','Vesper’s glass tear','Smuggler’s brass keyring','Outrider’s silver stirrup',
  'Tutor’s empty locket','Surveyor’s cracked lens','Ember-wick band','Cradle starlight')
charmsList.push('+20% damage for 6s after a perfect guard','+2.5 focus per second at night','+18% stance damage on charged heavies',
  '+22% skill damage below half health','Flask sips clear ailments and grant +4 Arcane for 12s','+12% sorcery, 10% faster casts, −5% max health',
  '+18% item discovery and +10% runes','+14% horse speed and a steadier seat','Guard counters +25% damage and restore 10 stamina',
  '+45% map reveal radius','Criticals restore 8% health · light hits add stance','+12% all damage and stronger flasks')
const storyCharm=id=>id>=26
// Where each story charm is found; the places open with the continent and caves (Phases 2 and 7).
const storyCharmSources=['A mirrored vault','A root-shrine on a far isle','A crucible on a salt isle','A hidden nursery','A tide cave','An invader',
  'A hidden alcove on a secret road','A night rider','A buried catacomb','A lantern spire','A cliff-top chest','The deepest place of all']
function grantStoryCharm(id){return storyCharm(id)?earnJewel(id):''}
{
  const baseInspect=inspectJewel
  inspectJewel=function(id,back){
    if(!storyCharm(id))return baseInspect(id,back)
    if(!p.trophies.includes(id))return
    const on=hasCharm(id),full=!on&&p.charms.length>=charmSlots()
    dialog(trophyNames[id],'<p>'+charmsList[id]+'</p><p class="shopLore">'+(itemLore.charm[id]||'')+'</p>',[
      [full?'Remove another first':on?'Remove':'Equip',()=>{
        if(hasCharm(id))p.charms=p.charms.filter(i=>i!==id)
        else if(p.charms.length<charmSlots())p.charms.push(id)
        else return
        if(p.charms.length)p.charm=p.charms[0];else delete p.charm
        p.hp=Math.min(p.hp,hp());p.sp=Math.min(p.sp,sp());p.mp=Math.min(p.mp,mp())
        save();back()
      },full],['Back',back]])
  }
}
// Charm and armour multipliers used by combat, magic and travel.
function storyDamage(){
  let m=1
  if(hasCharm(26)&&(p.musicBox||0)>0)m*=1.2
  if(hasCharm(29)&&p.action==='art'&&p.hp<hp()/2)m*=1.22
  if(hasCharm(37))m*=1.12
  if(p.armor===15)m*=1.06
  return m
}
function storySpell(id=p.spell){
  let m=storyDamage()
  if(hasCharm(31)&&spellSchool(id)==='in')m*=1.12
  if(p.armor===13)m*=1.12
  return m
}
