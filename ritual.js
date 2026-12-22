// Both survey stones in a realm stand on fragments of the same altar.
// One blessing and one burden may coexist. Time advances only during play.
const altarVerses=[
  ['The wayfarer drops his crown. In the dust of his first flame he turns head over heels.',
    ()=>p.roll>0&&D(p,fires[0])<35,'The crown was a copper ring, worn thin by a thousand journeys.'],
  ['They charted half an ocean on the northern stone. Raise your guard there against the tide.',
    ()=>guarding()&&D(p,steles[1])<35,'The waves broke on a shield of wood. The abbey bells rang dry.'],
  ['At the hearth where exiles gather, let four feet carry you past the thorns.',
    ()=>p.riding&&D(p,fires[1])<36,'A vine with four small hooves left its print in the ashes.'],
  ['The northern shortcut has no shadow. Find its waystone when the sun has none.',
    ()=>p.night&&D(p,northGatePlinth)<35,'For a breath you saw a world behind the glass. Its sun was black.'],
  ['Pay the altar in herbs. Take its warmth to the last fire before the ruler.',
    r=>r.boon===1&&D(p,fires[2])<36,'One last spark floated from the furnace. A tiny smith rode astride it.'],
  ['A watcher keeps the last vigil by night. Come burdened by a curse and share it.',
    r=>r.curse!==0&&p.night&&D(p,fires[2])<36,'The watcher lowered her veil. You recognised the wayfarer.']
]
const altarBoons=['','Warm blood','Clear song'],altarCurses=['','Tax of bones','Golden teeth']
function altarState(){
  const r=p.ritual
  if(!r||!Number.isInteger(r.read)||r.read<0||r.read>1023||!Number.isInteger(r.solved)||r.solved<0||r.solved>1023||
    ![0,1,2].includes(r.boon)||![0,1,2].includes(r.curse)||!Number.isFinite(r.left)||r.left<0||r.left>150){
    p.ritual={read:0,solved:0,boon:0,left:0,curse:0}
  }
  if(!p.ritual.left)p.ritual.boon=0
  return p.ritual
}
function altarStatus(r){
  return '<p>'+(r.boon?altarBoons[r.boon]+' · '+Math.ceil(r.left)+'s':'No blessing')+' · '+
    (r.curse?altarCurses[r.curse]+' · foe damage +'+(r.curse===1?25:60)+'%':'No curse')+'</p>'
}
function ritualJournal(){
  const r=altarState(),opts=[]
  realms.forEach((_,i)=>{
    const [verse,,reply]=altarVerses[tz(i)]
    if(r.read&(1<<i)){
      const done=r.solved&(1<<i)
      opts.push([realms[i][0]+(done?' ✓':''),()=>dialog(realms[i][0],
        '<p><i>'+verse+'</i></p>'+(done?'<p>'+reply+'</p>':''),[['Back',ritualJournal]])])
    }
  })
  dialog('Carved verses · '+opts.length,altarStatus(r)+'<p>Old altars lie beneath the map steles. Read a verse there, then answer it in that realm. Return to any altar to change or lift a curse.</p>',[...opts,['Back',journal]])
}
function ritualMenu(){
  if(trip()||sanctuaryReturn||!steles.some(s=>D(p,s)<30))return
  const r=altarState(),bit=1<<zone
  if(!(r.read&bit)){r.read|=bit;save()}
  dialog('Old altar · '+realms[zone][0],altarStatus(r)+'<p><i>'+altarVerses[tz()][0]+'</i></p>'+
    (r.solved&bit?'<p>'+altarVerses[tz()][2]+'</p>':'<p>Verse copied to your journal.</p>'),
    [['Offerings',altarOfferings],['Curses',altarBurdens],['Leave',play]])
}
function altarOfferings(){
  prepareGoods()
  const r=altarState()
  function offer(id){
    if(id===1){if(p.goods[4]<3)return;p.goods[4]-=3}
    else{if(p.runes<240)return;p.runes-=240}
    r.boon=id;r.left=150;chime(523);save();ritualMenu()
  }
  dialog('Offerings',altarStatus(r)+'<p>A blessing lasts 150 seconds and replaces the last. Warm blood restores 1 health per second. Clear song restores 6 focus and 6 stamina per second.</p>'+
    '<p>Herb bundles · '+p.goods[4]+'　Runes · '+p.runes+'</p>',
    [['Warm blood · 3 herbs',()=>offer(1),p.goods[4]<3],['Clear song · 240 runes',()=>offer(2),p.runes<240],['Back',ritualMenu]])
}
function altarBurdens(){
  const r=altarState()
  function bind(id){r.curse=id;tone(id?100:500,.4);save();ritualMenu()}
  dialog('Curses',altarStatus(r)+'<p>Tax of bones gives foes +25% damage. They drop an extra crafting good. Golden teeth gives foes +60% damage. They drop a rare good instead.</p><p>Choose one. It lasts until lifted at any altar, even through death.</p>',
    [['Tax of bones',()=>bind(1),r.curse===1],['Golden teeth',()=>bind(2),r.curse===2],['Lift curse',()=>bind(0),!r.curse],['Back',ritualMenu]])
}
function ritualRisk(){
  if(!p?.ritual||sanctuaryReturn)return 1
  return [1,1.25,1.6][altarState().curse]
}
function ritualLoot(a){
  if(!p?.ritual||sanctuaryReturn||a.dummy)return ''
  const c=altarState().curse
  if(!c)return ''
  prepareGoods()
  const i=c===1?Math.floor(Math.random()*5):5+Math.floor(Math.random()*3)
  p.goods[i]++
  return ' · +1 '+goodNames[i]
}
function ritualTick(dt){
  if(!p?.ritual||sanctuaryReturn||mode!=='play')return
  const r=altarState()
  if(r.boon){
    const t=Math.min(dt,r.left)
    if(r.boon===1)p.hp=Math.min(hp(),p.hp+t)
    else{p.mp=Math.min(mp(),p.mp+6*t);p.sp=Math.min(sp(),p.sp+6*t)}
    r.left-=t
    if(!r.left){say(altarBoons[r.boon]+' faded');r.boon=0}
  }
  const bit=1<<zone
  if(trip()||!(r.read&bit)||(r.solved&bit)||!altarVerses[tz()][1](r))return
  r.solved|=bit
  const amount=Math.round(180+120*lvl())
  p.runes+=amount;p.ore+=2
  chime(660);burst(p,'#ffec93');say('Verse answered · '+amount+' runes and 2 ore',3);save()
}
