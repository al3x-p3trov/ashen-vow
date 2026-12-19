// Old saves have just a suit ID. Missing helm and leg IDs mean a complete suit.
const pieceNames=['Helm','Chest','Legs']
const pieceIds=()=>[p.headgear??p.armor,p.armor,p.leggear??p.armor]
const fullSuit=()=>p.headgear===undefined&&p.leggear===undefined||pieceIds().every(i=>i===p.armor)
const jewelBox=[
  [['No ring',0,0,0],['Reed ring',-1,0,0],['Kiln ring',0,0,4],['Salt ring',0,.02,0]],
  [['No amulet',0,0,0],['Glass drop',0,.01,0],['Hollow bell',-2,0,0],['Lion tooth',1,.02,6]]
]
// Different suits specialise in weight, guarding or poise. The chest retains
// the original passive, even with pieces of two other suits equipped.
const suitPerks=[[0,0,0],[-1,0,0],[0,.01,0],[0,0,4]]
const suitBonus=()=>suitPerks[1+(p.armor||0)%3]
function wornStat(k){
  const chest=p.armor||0
  const raw=(vestments[p.headgear??chest][k]+2*vestments[chest][k]+vestments[p.leggear??chest][k])/4
  const stat=raw+jewelBox[0][p.ring||0][k]+jewelBox[1][p.amulet||0][k]+(fullSuit()?suitBonus()[k-1]:0)
  return k===2?Math.round(stat*1000)/1000:Math.max(0,Math.round(stat))
}
function wearSuit(id){
  if(!p.armors.includes(id))return
  p.armor=id;delete p.headgear;delete p.leggear
}
function wearPiece(slot,id){
  if(!p.armors.includes(id))return
  const parts=pieceIds();parts[slot]=id
  ;[p.headgear,p.armor,p.leggear]=parts
  if(fullSuit())wearSuit(id)
}
function gearDelta(w,m,t){
  return [w&&(w>0?'+':'')+w+' wt',m&&'+'+Math.round(m*100)+'% guard',t&&'+'+t+' poise'].filter(Boolean).join(' · ')
}
function pieceMenu(back){
  prepareVows()
  const again=()=>pieceMenu(back)
  const options=pieceIds().map((id,i)=>[pieceNames[i]+' · '+vestments[id][0],()=>pickPiece(i,again)])
  options.push(['Ring · '+jewelBox[0][p.ring||0][0],()=>pickJewel(0,again)],
    ['Amulet · '+jewelBox[1][p.amulet||0][0],()=>pickJewel(1,again)],['Back',back])
  dialog('Armour pieces','<p>'+equipWeight()+'/'+maxLoad()+' wt · '+Math.round(wornStat(2)*100)+'% guard · '+armorPoise()+' poise</p>'+
    '<p>'+(fullSuit()?'Set bonus · '+gearDelta(...suitBonus()):'Mixed suit · Match all three for '+gearDelta(...suitBonus()))+'</p><p>'+vestments[p.armor][4]+'</p>',options)
}
function pickPiece(slot,back,page=0){
  const ids=p.armors.slice(page*4,page*4+4)
  const opts=ids.map(id=>{
    const [name,w,m,t]=vestments[id]
    return [name+' · '+w+' / '+Math.round(m*100)+' / '+t,()=>{wearPiece(slot,id);save();back()},id===pieceIds()[slot]]
  })
  if(p.armors.length>4)opts.push(['More ›',()=>pickPiece(slot,back,(page+1)%Math.ceil(p.armors.length/4))])
  dialog(pieceNames[slot],'<p>Suit weight / guard % / poise</p><p>This piece contributes '+(slot===1?'half':'a quarter')+' of those values.</p>',[...opts,['Back',back]])
}
function pickJewel(slot,back){
  const field=slot?'amulet':'ring'
  const opts=jewelBox[slot].map(([name,...stats],i)=>{
    const needed=[0,0,2,4][i],locked=needed>crowns()
    return [locked?'Sealed · '+needed+' crowns':name+(i?' · '+gearDelta(...stats):''),()=>{
      if(locked)return
      p[field]=i;save();back()
    },locked||(p[field]||0)===i]
  })
  dialog(slot?'Amulets':'Rings','<p>New jewels unlock after the second and fourth rulers.</p>',[...opts,['Back',back]])
}

// Each family has one Skill stance. Changing weapons changes the move,
// never the player's last selected class skill or vow.
const artFamily=[0,1,2,3,0,4,5,4,6,7,8,0,7,1,1,1,3,2,6,8,4,5,8,0]
const weaponForms=[
  ['Moon cut','Sword · Sweep a full circle.',80,Math.PI,1.95,39],
  ['Bell thrust','Polearm · Step forward and skewer a line.',107,.38,2.4,36],
  ['Fault line','Hammer · Smash the ground and break stance.',72,Math.PI,1.95,85],
  ['Silk step','Knives · Evade into a bleeding cut.',58,1.6,2.85,18],
  ['Dragnet','Flexible blade · Reel in lesser foes.',114,1.7,1.96,32],
  ['Gale shot','Bow · Loose three piercing arrows.',248,0,1.36,0],
  ['Still point','Foil · Pierce a narrow arc and restore focus.',94,.47,2.64,40],
  ['Hew','Axe · Cleave a heavy frontal arc.',80,1.27,2.42,61],
  ['Pale orbit','Focus · Launch three returning shards.',224,0,1.12,0]
]
const weaponArtName=()=>weaponForms[artFamily[p.weapon]][0]
function artsMenu(back){
  const [name,desc]=weaponForms[artFamily[p.weapon]]
  dialog(name,'<p>'+gear()[0]+' · '+desc+'</p><p>Skill follows your weapon type until you choose a vow or class skill.</p>',[
    [p.weaponArt?'Return to previous skill':'Equip on Skill',()=>{p.weaponArt=!p.weaponArt;save();back()}],['Back',back]])
}
function runWeaponArt(){
  const k=artFamily[p.weapon],[name,,range,arc,scale,stance]=weaponForms[k]
  const step=k===1||k===3
  const foes=enemies.filter(a=>a.hp>0&&!inactive(a)&&!(a.shroud>0)&&D(p,a)<range+(step?30:0)&&sight(p,a)).sort((a,b)=>D(a,p)-D(b,p))
  if(!foes.length){say('No enemy in range',.8);return true}
  p.dir=angle(p,foes[0]);p.lock=.34;p.action='art';p.riding=false
  p.cooldown=(crafted(11)?11:14)*(hasCharm(13)?.75:1)
  const power=damage()*scale
  say(name,1);burst(p,'#ffdea4');tone(361,.28,'triangle',650)
  if(k===5||k===8){
    volley(p.dir,3,k===5?.15:.26,power,k===5?323:245,0,k===5?'pierce':'return')
    return true
  }
  if(step){
    if(k===3)p.immune=Math.max(p.immune,.33)
    const d=Math.min(31,D(p,foes[0])-12)
    for(let i=0;i<8&&d>0;i++)move(p,Math.cos(p.dir)*d/8,Math.sin(p.dir)*d/8)
  }
  p.swing=.23;p.range=range;p.half=arc
  if(k===2)zones.push({x:p.x,y:p.y,r:range,t:.25,max:.25,friendly:true})
  let struck=false
  for(const a of foes)if(arcHit(p,a,range,arc)&&sight(p,a)){
    if(k===3)applyStatus(a,'bleed',58)
    if(k===4&&!a.boss&&!a.rooted){
      for(let j=0;j<12&&D(p,a)>25;j++){const t=angle(a,p);move(a,Math.cos(t)*4,Math.sin(t)*4)}
    }
    weaponStatus(a,p.weapon,true,false)
    hurt(a,power,true,true,stance);struck=true
    if(mode!=='play')break
  }
  if(k===6&&struck)p.mp=Math.min(mp(),p.mp+16)
  return true
}

const pouchItems=[
  ['Throwing knives',0,1,3,'Two blades that build bleed.'],
  ['Fire pot',7,1,2,'Ignite a patch of ground. Rain weakens it.'],
  ['Rime grease',5,1,2,'Build frost on weapon hits for 30 seconds.'],
  ['Red grease',3,2,2,'Build bleed on weapon hits for 30 seconds.'],
  ['Bog grease',4,2,2,'Poison foes with weapon hits for 30 seconds.']
]
const quickLabel=()=>p.quick>=0&&p.pouch?.[p.quick]?pouchItems[p.quick][0]+' ×'+p.pouch[p.quick]:''
// Consumables fire on release so a long press can switch back without
// spending one. Ordinary spells and synthesized accessibility clicks stay instant.
function quickDown(){
  if(!quickLabel()||!castHeld&&!keys.KeyQ)act('cast')
}
function quickUp(cancel=false){
  if(!cancel&&mode==='play'&&(castHeld||keys.KeyQ)&&!castCycled&&quickLabel())act('cast')
}
function quickMenu(back){
  prepareGoods()
  p.pouch??=[0,0,0,0,0]
  const again=()=>quickMenu(back)
  const opts=pouchItems.map(([n],i)=>[(p.quick===i?'✦ ':'')+n+' ×'+p.pouch[i],()=>packItem(i,again)])
  dialog('Quick slot','<p>Tap Cast to use. Hold Cast to switch back to magic. Empty stacks automatically return to magic.</p>',
    [...opts,['Clear slot',()=>{p.quick=-1;save();again()},!quickLabel()],['Back',back]])
}
function packItem(i,back){
  const [n,g,c,yieldCount,desc]=pouchItems[i]
  const ready=()=>p.goods[g]>=c&&p.pouch[i]+yieldCount<=99
  dialog(n+' ×'+p.pouch[i],'<p>'+desc+'</p><p>'+goodNames[g]+' · '+p.goods[g]+' held</p>',[
    ['Craft '+yieldCount+' · '+c+' '+goodNames[g],()=>{
      if(!ready())return
      p.goods[g]-=c;p.pouch[i]+=yieldCount;save();packItem(i,back)
    },!ready()],
    ['Equip on Cast',()=>{if(p.pouch[i]){p.quick=i;save();back()}},!p.pouch[i]],['Back',back]])
}
function useQuick(){
  if(!quickLabel())return false
  if(p.sp<8){say('Low stamina',.6);return true}
  const i=p.quick
  p.sp-=8;p.delay=.4;p.lock=.38;p.action='cast';p.riding=false
  if(i<2){
    const target=enemies.filter(a=>a.hp>0&&!inactive(a)&&D(p,a)<(i?175:240)&&sight(p,a)).sort((a,b)=>D(p,a)-D(p,b))[0]
    if(target)p.dir=angle(p,target)
    // Reuse tool effects without consuming a charge from the replenishing belt.
    const charges=p.tools
    p.tools=1;castAdvancedSpell(i?9:11,0);p.tools=charges
  }else{
    p.coatTime=30;p.coating=i
    burst(p,['','','#7deaff','#f35b61','#8fe980'][i])
  }
  if(--p.pouch[i]===0)p.quick=-1
  tone(483,.2);say(pouchItems[i][0]+' · '+p.pouch[i]+' left',.9);save()
  return true
}

function logFoe(a){
  if(a.dummy||sanctuaryReturn)return
  const k=a.boss?'boss':a.kind
  if(k!=='boss'&&!Object.hasOwn(enemyBook,k))return
  p.sightings??={}
  p.sightings[k]=(p.sightings[k]||0)+1
}
function bestiary(page=0){
  const all=[...Object.keys(enemyBook),'boss']
  const found=all.filter(k=>p.sightings?.[k])
  const pages=Math.max(1,Math.ceil(found.length/4))
  const opts=found.slice(page*4,page*4+4).map(k=>{
    const name=k==='boss'?'Greater foes':foeName({kind:k})
    return [name+' · '+p.sightings[k],()=>{
      const body=k==='boss'?'Each has a distinct rhythm. Watch for new moves after a phase change.':
        'Base health '+enemyBook[k][0]+' · Speed '+enemyBook[k][1]+'</p><p>Moves · '+[...new Set(enemyBook[k][2].split(' '))].join(', ')+
        (goodsByKind[k]?'</p><p>Goods · '+[...new Set(goodsByKind[k].map(i=>goodNames[i]))].join(', '):'')
      dialog(name,'<p>Defeated '+p.sightings[k]+' times</p><p>'+body+'</p>',[['Back',()=>bestiary(page)]])
    }]
  })
  if(pages>1)opts.push(['More · '+(page+1)+'/'+pages,()=>bestiary((page+1)%pages)])
  dialog('Bestiary · '+found.length+'/'+all.length,'<p>Defeat a foe to record its moves and common goods.</p>',[...opts,['Back',journal]])
}
