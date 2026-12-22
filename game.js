const key='ashen-vow-crowns',D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x)
let idleDraw=true
let p,enemies,drop,fire,mode='home',saved,silent=false,audio,notice='',expiry=0,fx=[],keys={},joy=null,dx=0,dy=0,saveTimer=0,canSave=true
// Slot one keeps the original storage key so upgrades need no copy or rewrite.
const slotCount=8,bankKey=key+'-bank'
let bank=key
const activeKey=()=>bank+'-active'
const slotKey=n=>n===1?bank:bank+'-slot-'+n
let activeSlot=1
function readSlot(n){
  const raw=localStorage.getItem(slotKey(n))
  return JSON.parse(raw??(n===1?localStorage.getItem('ashen-vow-1'):null))
}
try{
  bank=localStorage.getItem(bankKey)||key
  const n=Number(localStorage.getItem(activeKey()))
  if(Number.isInteger(n)&&n>=1&&n<=slotCount)activeSlot=n
  saved=readSlot(activeSlot)
  silent=localStorage.getItem('av-muted')==='1'
}catch{canSave=false}
function save(){
if(!p||typeof sanctuaryReturn!=='undefined'&&sanctuaryReturn)return
award();syncFog()
saved={p,enemies,drop,fire,zone,shots,zones}
try{if((localStorage.getItem(bankKey)||key)!==bank)throw Error()
localStorage.setItem(slotKey(activeSlot),JSON.stringify(saved));canSave=true}catch{canSave=false}
}
const icon=d=>'<svg viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
function speaker(){$('sound').innerHTML=icon('M3 9H7L12 5V19L7 15H3Z '+(silent?'M16 9L22 15M16 15L22 9':'M16 8Q20 12 16 16M19 5Q26 12 19 19'))}
speaker()
$('sound').onclick=()=>{silent=!silent;applyAudio()}
const pressed=new Map()
let origin,heavyHeld=false,castHeld=false,castHold=0,castCycled=false,guardAt=-9
function clearInput(){
  pressed.clear();held=false;heavyHeld=false;castHeld=false;castHold=0;castCycled=false;keys={};dx=dy=0;joy=null;origin=null
  $('stick').style.transform=$('pad').style.transform='none'
  document.querySelectorAll('.pressed').forEach(el=>el.classList.remove('pressed'))
}
function show(next){
mode=next;idleDraw=true;clearInput()
if(next==='play')refreshPrompt()
for(let id of ['home','status','sound','saves'])$(id).hidden=next!=='home'
$('controls').hidden=next!=='play';$('modal').hidden=['home','play'].includes(next)
$('start').textContent=saved?'Continue':'Create character'
$('newHero').hidden=!saved
$('saves').textContent='Saves · '+activeSlot
}
function dialog(title,html,options){
  show('menu')
  let el=$('card')
  el.removeAttribute('style')
  // Three zones: title, body (content and action buttons), and a pinned footer with
  // page controls on the left and the way out (Back, Leave...) on the right.
  el.innerHTML='<h2></h2><div class="cardBody">'+html+'</div>'
  el.firstChild.textContent=title
  const body=el.lastChild,pages=document.createElement('div'),exits=document.createElement('div')
  pages.className='cardPages';exits.className='cardExits'
  for(let [name,fn,disabled] of options){
    let b=document.createElement('button');b.textContent=name;b.disabled=!!disabled
    if(['Choose class','Choose keepsake','Begin journey','Resume','Craft','Continue','Descend','Leave','Take oath'].includes(name))b.classList.add('primary')
    b.onclick=()=>{tone(380);fn()}
    ;(cardExit(name)?exits:cardPager(name)?pages:body).append(b)
  }
  if(pages.childNodes.length||exits.childNodes.length){
    const foot=document.createElement('div');foot.className='cardFooter';foot.append(pages,exits);el.append(foot)
  }
  offlineBadge()
  queueMicrotask(fitCard)
}
const cardExit=name=>/^(Back|Leave|Resume|Cancel|Close)\b/.test(name)
const cardPager=name=>/^(‹|›|Page\b|Earlier|Later|More|Previous|Next\b)/.test(name)
function fitCard(){
  if(mode!=='menu')return
  const el=$('card'),modal=$('modal')
  const style=getComputedStyle(modal)
  const safeH=innerHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom)
  const safeW=innerWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)
  const scale=Math.min(1,safeH/el.offsetHeight,safeW/el.offsetWidth)
  el.style.transform=scale<.998?'scale('+scale+')':''
}
if(typeof ResizeObserver==='function')new ResizeObserver(fitCard).observe($('card'))
const play=()=>show('play'),home=()=>{save();show('home')}
const shields=['Oak buckler','Iron kite','Moon ward'],spells=['Starbolt','Frost nova','Ember fan']
const relics=[['Blood amber','Heal 5 HP on each kill'],['Tide pearl','Recover focus 35% faster'],['Briar heart','Rolls cost 6 less stamina'],['Prism eye','Spells deal 18% more damage'],['Iron lung','Recover stamina 40% faster'],['Eclipse shard','Weapon attacks deal 14% more damage']]
const vault=()=>[14,10,19,0,4,15][tz()],relic=i=>i>=crownRealms||!!p.regions[i]?.relic
// Zones 0-5 are the six crown realms in p.regions. Zones 6-9 live in the optional
// p.outerRealms list (same record shape), made only when first needed.
const makeOuterRealms=()=>[0,1,2,3].map(region)
const realmRecord=(z=zone)=>z<6?p.regions[z]:(p.outerRealms??=makeOuterRealms())[z-6]
// A crown ruler cannot be fought before the previous realm's ruler falls, even when a hidden
// path let the hero roam ahead.
const priorCrownMissing=()=>!trip()&&zone>0&&zone<crownRealms&&!p.regions[zone-1].won
const current=()=>trip()?p.trails[trailKey(trip().i,trip().d)]:realmRecord(zone),sealed=()=>trip()?trialLocked():!current().won&&(current().seals.length<2||echoesMissing()||!storyReady()||priorCrownMissing())
let shots=[],zones=[],loot=[],held=false
show('home')
function region(){return {seals:[],won:false,items:null,lit:[]}}
function guide(back,page=0){
  const pages=[
    ['Ride the world','Ride (R) to gallop. Keep moving to gather speed. Drink flasks in the saddle, ride past unlit flames and map steles to claim them, and enter wind springs to leap. Light strikes from horseback; Heavy leaps off. Big hits and boss arenas dismount you.','Map → World → Ride there draws a gold trail across borders. Defeating rulers opens new roads. Walk north into an open doorway to enter. On a cleared floor, follow the north stairs to continue or the south stairs to leave.'],
    ['The six realms','Open Roads from Pause, Map or a flame. Clear both story roads and defeat the two red wardens in each realm. Challenge the ruler in the northern ring. Your map fills in as you explore; read a map stele to ink half a realm, and tap the map to drop up to six beacons. Realms grow fiercer toward their northern ring. Creatures leave parts and champions leave marks for the Hunter\'s bench (Craft at a flame). Helping a traveller to the end of an errand earns a keepsake.','Ride with R. Tap the flame prompt or press E to set your checkpoint. Open the map and tap a lit flame to warp there, or open World and tap a land to see its flames. Find the gold pillar after death to recover your runes.'],
    ['Combat','Move with the stick or WASD. Light (J) and Heavy (K) aim at nearby foes; hold Heavy to charge, or tap Light on stance-broken foes to riposte.','Time Guard (L) to deflect, or tap Heavy after blocking for a Guard Counter. Hold Cast (Q) to cycle attuned spells & tools. Skill (B) uses your class skill, vow or weapon art.'],
    ['Growing stronger','At a flame level up, mix your Wondrous Vial under Flasks, or visit Sanctuary to test builds, pass time to Night, and attune Crown Remembrances.','Forge weapons with Affinities (up to +10 in Journey 2). Open Hero to equip up to five Charms, Battle Vows, Vestments, Spirit Echoes and Rebirth.'],
    ['The long roads','Story roads span several chapters. Follow the dashed route on the map (M). In numbered trials the next target glows gold. Each location remembers its own flames and completed tasks.','Pause and choose Roads (T) to leave or resume a road. Ordinary foes stay down when riding across a border and back. Resting, warping or changing floors revives them.'],
    ['Treasure','Walk over glowing drops, notes and brass chests. Duplicate gear becomes ore. Equip loot with Gear (I). At flames, craft equipment, permanent upgrades and supplies.','Hunts, islands and travellers are optional. Speak to lantern bearers to find side stories. Equip a trophy at Pause → Hero → Charms.'],
    ['Loadouts','Gear → Armor lets you mix pieces, wear jewellery and temper charms. A matching suit earns a bonus. Pick a weapon art in Hero → Vows to make Skill follow your weapon.','In Gear → Magic → Quick slot, craft and equip one supply. Tap Cast to spend one. Hold Cast to put it away and return to magic.'],
    ['On the road','Watch the weather. Fog hides you from enemies and rain weakens fire. Pennants point to people in trouble. Traders can share rumours and move camp after a victory.','Visit map steles for offerings or optional curses. Check the Journal for verses, field papers and a bestiary of defeated enemies.'],
    ['Before your flight','From the Home Screen, launch once online and wait for Offline ready. Close it and test opening again in Airplane Mode before leaving.','Progress is local to this installation. Use Saves → All 8 slots to export a backup or transfer your characters. Check the preview before replacing any saves.']
  ]
  let [name,a,b]=pages[page]
  dialog(name,'<p>'+a+'</p><p>'+b+'</p>',[['Back',back],['Next · '+(page+1)+'/'+pages.length,()=>guide(back,(page+1)%pages.length)]])
}
$('guide').onclick=()=>guide(()=>show('home'))
// A row of tabs at the top of a card's body. The open tab is highlighted.
function tabStrip(names,active,go){
  const body=$('card').querySelector('.cardBody'),row=document.createElement('div')
  row.className='cardTabs'
  names.forEach((n,i)=>{const t=document.createElement('button');t.textContent=n;if(i===active)t.classList.add('selected');t.onclick=()=>{tone(380);go(i)};row.append(t)})
  body.prepend(row)
}
function pause(){
  if(inCourt())return courtPause()
  save()
  const inHold=typeof sanctuaryReturn!=='undefined'&&!!sanctuaryReturn
  dialog((inHold?'Sanctuary courtyard':realmTitle(zone))+(p.ng?' · NG+'+p.ng:''),'<p>'+(inHold?'Sparring courtyard · Test weapons, vows and spells freely.':objective())+'</p><p class="pauseDetail">'+(canSave?'Slot '+activeSlot+' saved · '+duration(p.seconds):'Storage unavailable · progress may be lost')+'　<span class="offlineBadge"></span></p><div id="pauseGrid"></div>',
    [['Map',map],['Gear',()=>bag(false)],['Hero',heroSheet],['Journal',journal],inHold?['Leave Sanctuary',leaveSanctuaryArena]:['Roads',()=>routeBoard()],['Settings',()=>settingsMenu()],['Saves',()=>saveMenu(pause)],['Title',()=>{if(inHold)leaveSanctuaryArena();home()}],['Resume',play]])
  $('pauseGrid').append(...$('card').querySelectorAll('.cardBody > button'))
}
function settingsMenu(){
  const label=typeof difficultyName==='function'?difficultyName(p.difficulty):'Normal'
  dialog('Settings','<p>Difficulty · '+label+'　<span class="offlineBadge"></span></p><p class="pauseDetail">Version '+release+'</p>',[
    [soundMode(),()=>{cycleSound();settingsMenu()}],
    ...(typeof controlsEditor==='function'?[['Customize controls',()=>controlsEditor(settingsMenu)]]:[]),
    ['Hints · '+(hintsOn()?'On':'Off'),()=>{localStorage.setItem('ashen-vow-hints',hintsOn()?'off':'on');settingsMenu()}],
    ['Guide',()=>guide(settingsMenu)],['Back',pause]])
}
const hintsOn=()=>localStorage.getItem('ashen-vow-hints')!=='off'
$('pause').onclick=pause
function objective(){if(trip())return trialObjective();if(!current().won&&!storyReady())return "Story roads · "+(+cleared(0)+ +cleared(1))+"/2 · "+current().seals.length+"/2 wardens";if(echoesMissing()&&current().seals.length===2)return 'Find the instruments · Journal';return current().won?finished()?'The six crowns are yours':'Crowns · '+crowns()+'/6 · Map → World':sealed()?'Wardens defeated · '+current().seals.length+'/2':'Defeat '+realms[zone][1]+' in the north'}
function collection(){
dialog('Relics · '+p.regions.filter(r=>r.relic).length+'/6','<div class="relics">'+relics.map(([n,d],j)=>'<p>'+(relic(j)?'✦ '+n+' · '+d:realms[j][0]+' · Unclaimed')+'</p>').join('')+'</div>',[['Back',pause]])
}
function map(){
  if(inCourt())return courtPause()
  let help=trip()
    ?expedition()&&missionLocked()?errands[floorPlan.type][1]:trialLocked()?['Hunt each captain.','Light the beacons in order.','Defeat each marked patrol.','Step onto each page.'][trialType()]:'Follow the north road.'
    :'◆ Warden　☆ Relic　☠ Exile'
  const open=!!atlasRegion()
  const legend=open?'Tap land for a beacon　▤ Stele　<b style="color:#d0242a">✕</b> Scrap':'● You　✦ Treasure　♛ Boss'
  dialog(trip()?trailTitle():realmTitle(zone),'<div class="atlas"><canvas id="chart"></canvas><div class="mapPanel"><strong>'+objective()+'</strong><div id="flames"></div><p class="warpNote">'+help+'<br>'+legend+'</p></div></div>',[['Resume',play],['Roads',()=>routeBoard(map)],...(open?[['Scraps · '+(p.scraps||0),()=>scrapMenu(map)]]:[]),['Menu',pause]])
  if(!sanctuaryReturn)flameList($('flames'),zone)
  if(open)mapTabs(0)
  let c=$('chart');c.width=c.height=450;let m=c.getContext('2d')
  m.scale(1.25,1.25);drawAtlas(m);if(open)drawRoadAtlas(m)
  function mark(a,color,label,n=20){
    if(color!=='white'&&!['✕','▼','▤','Runes','?'].includes(label)&&!/^\d$/.test(label)&&!seen(a))return
    m.fillStyle=color;m.font='bold '+n+'px Georgia';m.textAlign='center';m.strokeStyle='#120e1c';m.lineWidth=4
    m.strokeText(label,a.x/5,a.y/5+6);m.fillText(label,a.x/5,a.y/5+6)
  }
  if(expedition()&&!current().won)traceRoute(m)
  loot.forEach(a=>mark(a,'#73eaff','✦',13))
  const known=i=>current().lit.includes(i)
  fires.forEach((a,i)=>{if(known(i)||seen(a))mark(a,known(i)?'#ffb35a':'#d7cdbf',known(i)?'♦':'♢',33)})
  c.style.cursor='pointer'
  c.onclick=e=>{
    let r=c.getBoundingClientRect(),at={x:(e.clientX-r.left)*size/r.width,y:(e.clientY-r.top)*size/r.height}
    let i=fires.map((a,i)=>({i,d:D(a,at)})).filter(f=>known(f.i)||seen(fires[f.i])).sort((a,b)=>a.d-b.d)[0]
    if(i&&i.d<=Math.min(160,21*size/r.width)){
      if(known(i.i)){
        // Too few runes: say so on the map instead of closing it.
        if(!sanctuaryReturn&&!shortOfRunes())warp(zone,i.i)
        else tone(180,.15)
      }
      else dialog('Unlit flame','<p>Visit '+fires[i.i].name+' on foot and touch the flame first.</p>',[['Back',map]])
      return
    }
    if(togglePin(at)){
      if(open){const pin=current().pins.find(q=>D(q,at)<12);if(pin){p.routeTo=zone;p.routePin={x:pin.x,y:pin.y};if(typeof roadPlan!=='undefined')roadPlan=null;save()}}
      map()
    }
  }
  if(open)markAtlas(mark)
  fires.forEach((a,i)=>{if(known(i)&&!sanctuaryReturn)mark({x:Math.max(300,Math.min(size-300,a.x)),y:a.y+(a.y>size-160?-125:85)},'#ffe2a8',a.name,13)})
  if(trip()){
    markStairs(mark)
    if(trialLocked())trialSites().forEach((id,j)=>{
      if(current().marks.includes(id))return
      if(expedition()&&(floorPlan.type===7&&!validMark(id)||current().marks.length>=floorPlan.goal))return
      let active=!expedition()||validMark(id)
      let n=expedition()&&floorPlan.type===11?1+(j>>1):j+1
      mark(nodes[id],active?'#ffda78':'#ada29b',String(n),23)
      if(expedition()&&active)for(let a of enemies){
        if(a.i===id&&a.hp>0&&(!needsCaptain()||a.ward)&&D(a,nodes[id])>97)mark(a,'#ff8366','◆',13)
      }
    })
    if(!current().won)mark(nodes[ringSite()],'#ff7373',hasBoss()?'♛':'▼',28)
    if(expedition())for(const s of unreadRecords())mark(s,'#f7ddb7','▤',19)
  }else{
    markTravellers(mark)
    if(!current().exile)mark(nodes[24],'#db75ff','☠',26)
    fieldMark(mark)
    if(typeof farmMarks==='function')farmMarks(mark)
    if(!current().won)mark(nodes[20],'#ff7373','♛',32)
    wards.forEach(i=>{if(!current().seals.includes(i))mark(nodes[i],'#ff7373','◆')})
    if(!relic(zone))mark(nodes[vault()],'#ffd760','☆',32)
  }
  if(sameDrop())mark(drop,'#ffee64','Runes',16)
  mark({...p,x:p.x+(nearby()>=0?70:0)},'white','●')
}
function traceRoute(m){
  let start=0
  nodes.forEach((a,i)=>{if(D(a,p)<D(nodes[start],p))start=i})
  const goals=!missionLocked()?[ringSite()]:current().marks.length===floorPlan.goal?fires.map(a=>a.i):floorPlan.sites.filter(validMark)
  let q=[start],parent=new Map([[start,-1]]),end=-1
  for(let id of q){
    if(goals.includes(id)){end=id;break}
    for(let edge of links)if(edge.includes(id)){
      let n=edge[0]===id?edge[1]:edge[0]
      if(!parent.has(n)){parent.set(n,id);q.push(n)}
    }
  }
  if(end<0)return
  m.save();m.setLineDash([4,4]);m.strokeStyle='#f8c667b0';m.lineWidth=2.2
  m.beginPath()
  while(end>=0){m.lineTo(nodes[end].x/5,nodes[end].y/5);end=parent.get(end)}
  m.lineTo(p.x/5,p.y/5);m.stroke();m.restore()
}
const bagPage=8
function bag(forge=false,tab=0,page){
  if(inCourt())return courtPause()
prepareHero();prepareSpirits()
let type=['weapon','shield','spell'][tab],list=[weapons.map(w=>w[0]),shields,spells][tab]
let opts=[]
// Only gear you have found is listed, so there are no pages of locked slots to flip through.
const found=list.map((_,i)=>i).filter(i=>p.owned[tab].includes(i)),pages=Math.max(1,Math.ceil(found.length/bagPage))
page??=Math.floor(Math.max(0,found.indexOf(p[type]))/bagPage)
page=Math.min(page,pages-1)
if(pages>1)opts.push(['More · '+(page+1)+'/'+pages,()=>bag(forge,tab,(page+1)%pages)])
if(tab===2)opts.push(['Quick slot',()=>quickMenu(()=>bag(forge,2,page))],['Cycle attuned ›',()=>{cycleAttuned();bag(forge,2)}])
opts.push(['Back',forge?level:play])
let chosen=p[type]
// Only describe the open tab: a weapon number is not a valid spell or shield number.
let info=tab===0?gear()[6]+' · '+damage()+' dmg · '+scalingLabel()+' · '+gear()[5]+' sp':tab===1?['Blocks 72% · 18 stamina','Blocks 90% · 26 stamina','Blocks 80% · 20 stamina and restores focus'][p.shield]:quickLabel()?quickLabel()+' · Hold Cast for magic':spellDesc(p.spell)+' · Hold Cast to cycle'
if(forge&&tab===0){
  opts.push([forgeButtonLabel(),()=>{if(forgeWeapon()){save();bag(true,0,page)}},!canForge()])
  opts.push(['Affinity · '+affinities[weaponAffinity()][0]+' ›',()=>{cycleAffinity();tone(460);bag(true,0,page)}])
}
dialog((forge?'Forge':'Equipment')+' · '+p.runes+' ◆','<div id="items"></div><p>'+info+'</p><p class="pauseDetail">Found '+found.length+'/'+list.length+(tab===0?' · Number shows damage':'')+'</p>',opts)
found.slice(page*bagPage,(page+1)*bagPage).forEach(i=>{
let b=document.createElement('button'),n=list[i]
let mark=chosen===i?'✦ ':tab===2&&p.attuned?.includes(i)?'◇ ':''
b.textContent=mark+n+(tab===0?(p.up[i]?' +'+p.up[i]:'')+' · '+damage(i):'')
if(chosen===i)b.classList.add('selected')
b.onclick=()=>{
  if(tab===2)toggleAttuned(i);else p[type]=i
  if(!tab)p.pending=null;tone(490);save();bag(forge,tab,page)
}
$('items').append(b)
})
gearTabs(forge,tab===2?3:tab)
}
// Gear tabs: the Armor tab opens the vestments screen and keeps the same strip.
function gearTabs(forge,tab){
  tabStrip(['Weapons','Shields','Armor','Magic & Quick'],tab,i=>i===2?gearArmor(forge):bag(forge,i===3?2:i))
}
function gearArmor(forge){armorMenu(()=>bag(forge,0));gearTabs(forge,2)}
const warpFee=100
function warp(i,j){
if(sanctuaryReturn){say('Leave Sanctuary first');play();return}
if(duelActive()){say('Defeat the crimson phantom first');play();return}
if(typeof activeBoss==='function'&&activeBoss()){say('Fog wall seals the arena',1.4);play();return}
if(!realmRecord(i)?.lit.includes(j)&&!trip()||trip()&&!current().lit.includes(j))return
if(!trip()){if(p.runes<warpFee){say('Not enough runes ('+warpFee+' ◆)',1.6);play();return}p.runes-=warpFee}
if(zone!==i){zone=i;build()}
markSeen(i)
fire=j;current().lastFire=j;if(!trip()){p.homeZone=zone;p.homeFire=j}refill();play();tone(415,.6);say(realms[i][0]+' · '+fires[j].name)
}
function enter(i){
prepareCampaign();p.trip=null;zone=i;fire=0;p.homeZone=i;p.homeFire=0;markSeen(i);build();refill();play();say(realms[i][0]+' · '+objective(),3)
}
let levelTab=0,levelPending={}
// Runes needed for the points waiting to be confirmed (each level costs a little more).
function pendingCost(){
  const n=Object.values(levelPending).reduce((a,b)=>a+b,0)
  let total=0;for(let i=0;i<n;i++)total+=levelCost(heroLevel()+i)
  return total
}
// Stats as they would be with the pending points applied.
function withPending(fn){
  const keep={};for(const k of statKeys){keep[k]=p[k];p[k]=stat(k)+(levelPending[k]||0)}
  try{return fn()}finally{Object.assign(p,keep)}
}
function levelSnapshot(){return {hp:hp(),mp:mp(),sp:sp(),dmg:damage(),disc:Math.round(discovery()*100),cast:Math.round((1-castSpeed())*100)}}
function levelPreview(){
  const now=levelSnapshot(),then=withPending(levelSnapshot),left=p.runes-pendingCost()
  const row=(n,a,b,u='')=>'<span>'+n+' '+a+u+(a!==b?' → <b>'+b+u+'</b>':'')+'</span>'
  return '<p>◆ '+p.runes+' runes · Next level '+levelCost(heroLevel()+Object.values(levelPending).reduce((a,b)=>a+b,0))+'</p>'+
    '<div class="levelPreview">'+row('HP',now.hp,then.hp)+row('FP',now.mp,then.mp)+row('SP',now.sp,then.sp)+row('Dmg',now.dmg,then.dmg)+
    row('Discovery',now.disc,then.disc,'%')+row('Cast speed','+'+now.cast,'+'+then.cast,'%')+'<span>Runes left '+(left<0?'<b class="short">'+left+'</b>':left)+'</span></div>'+
    '<div id="allocator"></div>'
}
function levelAllocator(){
  const n=Object.values(levelPending).reduce((a,b)=>a+b,0)
  return n?[['Confirm Level Up · '+n,()=>{
    if(p.runes<pendingCost())return
    p.runes-=pendingCost()
    for(const k of statKeys)p[k]=stat(k)+(levelPending[k]||0)
    levelPending={};p.sp=sp();p.hp=hp();p.mp=mp();chime(523);save();level()
  },p.runes<pendingCost()]]:[]
}
function fillAllocator(){
  const box=$('allocator');if(!box)return
  for(const k of statKeys){
    const row=document.createElement('div'),add=levelPending[k]||0
    row.className='allocRow'
    row.innerHTML='<span>'+statShort[k]+' <b>'+(stat(k)+add)+'</b>'+(add?' <i>+'+add+'</i>':'')+'</span>'
    const minus=document.createElement('button'),plus=document.createElement('button')
    minus.textContent='−';plus.textContent='+';minus.setAttribute('aria-label','Lower '+statNames[k]);plus.setAttribute('aria-label','Raise '+statNames[k])
    minus.disabled=!add
    // A point can be queued only if the runes cover it as well as the ones before it.
    plus.disabled=stat(k)+add>=99||p.runes<pendingCost()+levelCost(heroLevel()+Object.values(levelPending).reduce((a,b)=>a+b,0))
    minus.onclick=()=>{tone(330);levelPending[k]--;if(!levelPending[k])delete levelPending[k];level()}
    plus.onclick=()=>{tone(430);levelPending[k]=add+1;level()}
    row.append(minus,plus);box.append(row)
  }
}
function level(){
if(typeof prewarm==='function'&&!trip())setTimeout(()=>{if(mode==='menu'&&!trip()){const e=realmEdges()[0];if(e)prewarm(e.to)}},350)
let opts=levelTab===0?levelAllocator():[]
const tabs=[opts,
  [['Forge',()=>bag(true)],['Flasks · '+p.seeds+' seeds',flasks],['Wondrous vial',()=>vialMenu(level)]],
  [['Craft',()=>workshop()],['Hunter\'s bench',()=>hunterBench(level)],['Field kit',()=>fieldKit(level)]],
  [...(trip()?[]:[['Travel',()=>travel()]]),[p.night?'Pass time · Dawn':'Pass time · Night vigil',()=>toggleNightVigil(level)],['Sanctuary',()=>sanctuaryMenu(level)],['Roads',()=>routeBoard(level)]]][levelTab]
const head=levelTab===0?levelPreview():'<p>◆ '+p.runes+' runes · Level up for '+cost()+'</p><p>HP '+hp()+'　Stamina '+sp()+'　Focus '+mp()+'　Damage '+damage()+'</p>'
dialog(fires[fire].name+(p.night?' · Night':''),head,[...tabs,['Leave',()=>{levelTab=0;levelPending={};play()}]])
if(levelTab===0)fillAllocator()
tabStrip(['Level Up','Forge & Flasks','Craft','Travel & Night'],levelTab,i=>{levelTab=i;level()})
}
function populate(){
enemies=[];shots=[];zones=[];held=false;field=null
let R=seed(910+zone+pathSeed()),types=localFoes()
function spawn(i,kind,x,y,ward=false){
let boss=kind==='boss',big=ward||['guard','brute','bulwark','tollkeeper'].includes(kind)
let max=enemyHealth(kind,ward)
enemies.push(tuneFoe({i,kind,ward,x,y,hx:x,hy:y,max,hp:max,boss,big,dir:1.6,state:'patrol',timer:0,flash:0,swing:0,step:0,frozen:0}))
}
if(trip()){trialSpawn(spawn,R,types);scatter();buildStealthAndNight();clearFlames();return}
nodes.forEach(({x,y},i)=>{
if(i>20)return
if(i===20){if(!current().won)spawn(i,'boss',x,y);return}
if(fires.some(a=>a.i===i))return
if(i===vault()&&!relic(zone))spawn(i,'lancer',x-84,y)
if(wards.includes(i)){
if(!current().seals.includes(i))spawn(i,wards.indexOf(i)?'mage':'guard',x,y,true)
}else spawn(i,types[(i+zone*3)%types.length],x,y)
spawn(i,types[Math.floor(R()*types.length)],x+84,y)
if(R()<.25+lvl()*.1)spawn(i,types[(i+zone+2)%7],x,y-90)
})
if(!current().items){
let goods=[[1,2,5,6,9],[3,7,10,5,6],[4,8,7,10,5],[2,4,8,9,10],[3,5,6,7,8],[4,9,10,6,7]][tz()]
current().items=goods.map((item,j)=>({...nodes[[17,15,19,0,4][j]],x:nodes[[17,15,19,0,4][j]].x+52,item}))
}
loot=current().items;roadEnemies();spawnWilds();if(typeof spaceOut==='function')spaceOut();if(typeof spawnFarms==='function')spawnFarms();scatter();buildStealthAndNight();settleWorld();if(!trip()&&!sanctuaryReturn){livePrepare();fieldPrepare()}clearFlames()
}
function nearGrace(pt=p,r=82){
  if(!fires||typeof sanctuaryReturn!=='undefined'&&sanctuaryReturn||typeof inCourt==='function'&&inCourt())return null
  return fires.find(f=>D(pt,f)<r)||null
}
function clearFlames(){
  if(!fires||typeof sanctuaryReturn!=='undefined'&&sanctuaryReturn)return
  if(typeof ambushes!=='undefined')ambushes=ambushes.filter(m=>fires.every(f=>D(m,f)>=190))
  const kept=[]
  for(const a of enemies){
    const f=fires.find(fl=>D(a,fl)<160)
    if(!f){kept.push(a);continue}
    const essential=a.boss||a.ward||a.side||a.field||a.nightWarden||a.eclipse||a.dummy||
      (!trip()&&a.i===vault())||(trip()&&(expedition()?floorPlan?.sites?.includes(a.i):trialSites().includes(a.i)))
    if(essential){
      const t=D(f,a)>1?angle(f,a):-Math.PI/2,q=nearFree(f.x+Math.cos(t)*172,f.y+Math.sin(t)*172,a.boss?11:6)
      a.x=a.hx=q.x;a.y=a.hy=q.y;kept.push(a)
    }
  }
  enemies.length=0;enemies.push(...kept)
  if(typeof life!=='undefined'&&life)life.patrol=life.patrol.filter(a=>enemies.includes(a))
}
function repairPositions(){
  // A pre-fix blink could leave a marked enemy inside a pillar.
  if(!free(p.x,p.y))Object.assign(p,{x:fires[fire].x,y:fires[fire].y+25,roll:0})
  for(let a of enemies){
    if(a.hp>0&&!free(a.x,a.y,a.boss?11:6)){
      let location=free(a.hx,a.hy)?{x:a.hx,y:a.hy}:nodes[a.i]||nodes[0]
      Object.assign(a,{x:location.x,y:location.y,state:'patrol',timer:0})
    }
  }
}
function refill(){
patrols=new WeakMap();gallop=0;if(typeof resetLeap==='function')resetLeap()
prepareHero();prepareSpirits();p.riding=false
p.vialReady=true;p.vialBubble=0;p.knotUsed=false;p.echoUsed=false;p.tools=p.spell===11?6:4;allyUnit=null;delayedBlades=[]
let a=fires[fire];Object.assign(p,{x:a.x,y:a.y+25,hp:hp(),sp:sp(),mp:mp(),flasks:p.capacity,roll:0,immune:0,flash:0,swing:0,delay:0,lock:0,pending:null})
populate();fx=[];save()
}
function character(old={}){
return {v:old.v||0,e:old.e||0,s:old.s||0,m:0,runes:old.runes||0,dir:-1.57,regions:realms.slice(0,crownRealms).map(region),castles:2,ore:0,weapon:0,spell:0,shield:0,owned:[[0],[0],[0]],up:[0,0,0,0,0]}
}
function fresh(){
drop=null;p=character();enter(0)
}
$('start').onclick=()=>{
tone(196,.7);tone(294,.9)
if(!saved)return createHero()
if(!saved.p.regions){
p=character(saved.p);p.regions[0].won=saved.won
p.regions[0].lit=[...new Set([0,saved.fire||0])]
if(saved.drop)p.runes+=saved.drop.runes
drop=null;enter(saved.won?1:0);say('Legacy hero restored · '+realms[zone][0],4);return
}
;({p,enemies,drop,fire,zone,shots,zones}=saved);
// Saved attacks no longer know who made them, so enemy ones end here instead of outliving their owner.
shots=shots.filter(s=>s.ally);zones=zones.filter(z=>z.friendly);sanctuaryReturn=null;patrols=new WeakMap();prepareCampaign();prepareHero();p.regions.forEach((r,i)=>r.lit??=i===zone?[fire]:r.won?[0]:[]);build();if(!enemies.length&&!trip())populate();repairPositions();loot=current().items;if(trip())finds=[];else roadEnemies();scatter();buildStealthAndNight();settleWorld();if(!trip()&&!sanctuaryReturn){livePrepare();fieldPrepare()};if(nearby()>=0)clearFlames();accoladeUntil=0;award();play();say(objective())
}
function say(s,l=2){notice=s;expiry=time+l}
// One-line tips shown once per hero the first time a mechanic appears (p.hints bit flags).
const hintBits={ore:0,goods:1,trader:2,spring:3,levelUp:4,stone:5,bearing:6,somber:7}
function firstHint(key,text){
  const bit=1<<hintBits[key]
  if(!p||(p.hints||0)&bit)return
  p.hints=(p.hints||0)|bit
  if(!hintsOn())return
  const wait=Math.max(0,(expiry-time)*1000)
  setTimeout(()=>{if(mode==='play')say(text,2.8)},wait)
}
function nearby(){return fires.findIndex(a=>D(p,a)<=54)}
function interaction(){
  if(typeof sanctuaryReturn!=='undefined'&&sanctuaryReturn)return worldInteraction()
  // Nothing can be used until a phantom duel ends, so no button is offered.
  if(duelActive())return
  if(offering())return {x:220,y:148,prompt:'Offer'}
  if(byDoor())return {x:220,y:467,prompt:'◊ Listen'}
  let who=nearbyTraveller()
  if(who>=0)return {...meeting(who),prompt:'✧ Speak'}
  const portal=cradleAction();if(portal)return portal
  let i=nearby()
  if(i>=0)return {...fires[i],flame:true,prompt:current().lit.includes(i)?'✦ Rest':'✦ Light & rest'}
  let wi=typeof worldInteraction==='function'?worldInteraction():null
  if(wi)return wi
  if(canSummonEcho())return {x:p.x,y:p.y-18,prompt:'✦ Summon '+spiritEchoes[p.spirit||0][0].split(' ')[0]}
}
function refreshPrompt(){
  let o=interaction(),b=$('rest')
  if(b.hidden===!!o)b.hidden=!o
  if(o&&b.textContent!==o.prompt)b.textContent=o.prompt
}
function rest(){
if(duelActive()){say('Defeat the crimson phantom first');return}
if(mode==='play'&&typeof sanctuaryReturn!=='undefined'&&sanctuaryReturn){let wi=worldInteraction();if(wi)wi.act();return}
if(mode==='play'&&offering()){placeChorus();return}
if(mode==='play'&&byDoor()){unseal();return}
if(mode==='play'&&nearbyTraveller()>=0){talk(nearbyTraveller());return}
if(mode==='play'&&cradleAction())return cradleAction().act()
let i=nearby()
if(i<0){
  if(mode==='play'){
    let wi=typeof worldInteraction==='function'?worldInteraction():null
    if(wi)wi.act();else summonSpiritEcho()
  }
  return
}
if(mode!=='play')return
fire=i;current().lastFire=i
if(!trip()){p.homeZone=zone;p.homeFire=i}
if(!current().lit.includes(i)){
current().lit.push(i);chime(392);say('Flame lit · Fast travel unlocked',2.5)
}
refill();tone(370,.6);level()
}
$('bag').onclick=()=>bag()
$('atlas').onclick=map
function direction(){
let x=dx+Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft)),y=dy+Number(!!(keys.KeyS||keys.ArrowDown))-Number(!!(keys.KeyW||keys.ArrowUp)),n=Math.max(1,Math.hypot(x,y))
return [x/n,y/n]
}
// Invincibility, movement and the somersault all last exactly this long.
const rollTime=.44
const guardCost=()=>[18,26,20][p.shield]*(p.role===0?.65:1)*guardDrain()
function guarding(){return (held||keys.KeyL)&&!p.lock&&p.sp>=guardCost()}
function act(id){
if(mode!=='play')return
const wasRiding=!!p.riding
if(id!=='light'&&id!=='flask')p.riding=false
if(id==='guard'){if(!held)guardAt=time;held=true;return}
if(p.lock>0&&id!=='roll')return
if(id==='roll'&&(p.roll||p.lock>0&&p.action==='roll'))return
if(id==='cast'&&useQuick())return
let rip=id==='light'&&!wasRiding?findRiposteTarget():null
let counter=id==='heavy'&&(p.counterWindow||0)>0
let heavy=id==='heavy',use={roll:(p.role===3?14:relic(2)?15:21)-(crafted(6)?3:0)-(hunted(1)?4:0),flask:0,heavy:gear()[5]+(counter?4:hasCharm(10)?7:15),light:rip?Math.min(10,gear()[5]):gear()[5],cast:isToolSpell(p.spell)?8:13}[id]
if(p.sp<use){say('Low stamina',.6);return}
let mana=spellCost(p.spell)
if(id==='cast'&&p.mp<mana){say('Low focus',.6);return}
if(id==='cast'&&isToolSpell(p.spell)&&(p.tools??0)<=0){say('Out of tools · Rest to refill',.8);return}
p.action=id
if(id==='flask'){
const vialOnSip=p.vialReady&&p.vialMode===0
if(!p.flasks||p.hp>=hp()&&!vialOnSip){say(!p.flasks?'No flasks':'Full health',.7);return}
p.flasks--;if(vialOnSip)triggerWondrousVial()
if(hasCharm(30)){p.conch=12;p.playerRot=0}
if(hasCharm(6)||secretWon())p.mp=mp();p.hp=secretWon()?hp():Math.min(hp(),p.hp+Math.round(hp()*flaskPower()/100*healBoost()));p.lock=.52;tone(360,.5,'sine',890);burst(p,'#ffce68');save();return
}
const tier=loadTier()
p.sp-=use;p.delay=(id==='roll'?.32*[.88,1,1.14][tier]:.39)*(hasCharm(9)?.65:1)
if(id==='roll'){
let [x,y]=direction();if(x||y)p.dir=Math.atan2(y,x)
p.pending=null;p.swing=0;p.roll=rollTime;p.rollWindow=.58;p.lock=rollTime+.1;brush(810,.25,.19);return
}
let target=rip||enemies.filter(a=>a.hp>0&&D(p,a)<aimRange(id)&&sight(p,a)&&!inactive(a)).sort((a,b)=>D(a,p)-D(b,p))[0]
if(target)p.dir=angle(p,target)
if(id==='cast'){
p.mp-=mana;p.lock=(isToolSpell(p.spell)?.38:.51)*castSpeed();tone(isToolSpell(p.spell)?340:830,.36,'sine',200)
let power=spellPower()*(p.spell===2?liveFire():1)
if(castAdvancedSpell(p.spell,power)){save();return}
if(p.spell===1){
zones.push({x:p.x,y:p.y,r:100,t:.3,max:.3,friendly:true})
for(let a of enemies)if(a.hp>0&&D(a,p)<100&&sight(p,a)){chill(a,(a.boss?.24:1.1)*(p.role===5?2:1));applyStatus(a,'frost',46);hurt(a,power,true)}
}else volley(p.dir,p.spell?5:1,.24,power*(p.spell?.88:1.1),240,p.spell?0:1)
return
}
if(rip){
p.pending={heavy:false,t:.05,riposteIdx:enemies.indexOf(rip)};p.lock=.36;tone(420,.16,'triangle');return
}
const rolling=!heavy&&(p.rollWindow||0)>0&&!wasRiding
const mounted=wasRiding||heavy&&(p.mountWindow||0)>0
p.rollWindow=0;if(heavy)p.mountWindow=0;if(counter)p.counterWindow=0
p.pending={heavy,t:counter?.09:heavy?gear()[4]*.80:.085,hold:0,charged:false,counter,rolling,mounted}
p.lock=gear()[4]*(counter?1.15:heavy?1.88:1)*castSpeed()*(weaponAffinity()===7?.92:1);tone(counter?480:heavy?125:320,.18,'triangle');brush(heavy?1650:2780,heavy?.29:.17,.16)
}
for(let [id,d] of Object.entries({guard:'M12 2L21 6V12Q21 18 12 22Q3 18 3 12V6Z M12 6V17',cast:'M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9Z',light:'M4 20L9 15M5 12L12 19M8 13L17 4L21 3L20 7L11 16Z',heavy:'M4 21L17 8M9 5L14 2L22 10L19 15L15 10L13 12L11 10L13 8Z',roll:'M4 12A8 8 0 1 1 7 19M1 8L4 13L9 9M9 13Q13 6 16 13Q16 18 11 16',flask:'M9 3H15M10 4V9Q0 17 10 21H14Q24 17 14 9V4M6 14H18'})){
let b=document.createElement('button');b.id=id;b.className='action';b.innerHTML=icon(d)+'<span>'+id+'</span>';$('controls').append(b)
bindPress(b,()=>id==='cast'?quickDown():act(id))
}
// Each thumb owns exactly one input until release, even if it leaves the element.
function captureThumb(el,e){
  if(e.cancelable)e.preventDefault()
  try{el.setPointerCapture(e.pointerId)}catch{} // Window listeners also cover interrupted Safari gestures.
}
function releaseThumb(e){
  if(joy===e.pointerId){
    joy=null;origin=null;dx=dy=0
    $('stick').style.transform=$('pad').style.transform='none'
  }
  let b=pressed.get(e.pointerId)
  if(b){
    pressed.delete(e.pointerId)
    if(!Array.from(pressed.values()).includes(b)){
      b.classList.remove('pressed')
      if(b.id==='guard')held=false
      if(b.id==='heavy')heavyHeld=false
      if(b.id==='cast'){quickUp(e.type!=='pointerup');castHeld=false;castHold=0;castCycled=false}
    }
  }
}
function bindPress(b,fn){
  b.addEventListener('pointerdown',e=>{
    if(mode!=='play'||e.button!==0||pressed.has(e.pointerId))return
    captureThumb(b,e)
    pressed.set(e.pointerId,b);b.classList.add('pressed')
    if(b.id==='heavy')heavyHeld=true
    if(b.id==='cast'){castHeld=true;castHold=0;castCycled=false}
    fn()
  })
  // Native keyboard activation, switch control and VoiceOver synthesize a click.
  b.onclick=e=>{if(e.detail===0&&mode==='play'&&b.id!=='guard')fn()}
}
function drag(e){
  if(e.pointerId!==joy||mode!=='play'||!origin)return
  if(e.pointerType==='mouse'&&!(e.buttons&1)){releaseThumb(e);return}
  let x=e.clientX-origin.x,y=e.clientY-origin.y,len=Math.hypot(x,y),radius=origin.radius
  // Follow long drags, so reversing direction never means crossing the whole screen.
  if(len>radius*1.35){
    let excess=(len-radius*1.35)/len
    origin.x+=x*excess;origin.y+=y*excess
  }
  let speed=Math.min(1,Math.max(0,(len/radius-.13)/.87))
  // A small axial dead zone makes narrow bridges easier to follow.
  dx=Math.abs(x)<len*.09?0:x/(len||1)*speed
  dy=Math.abs(y)<len*.09?0:y/(len||1)*speed
  $('pad').style.transform='translate('+(origin.x-origin.cx)+'px,'+(origin.y-origin.cy)+'px)'
  $('stick').style.transform='translate('+dx*radius+'px,'+dy*radius+'px)'
}
canvas.onpointerdown=e=>{
  if(mode!=='play'||e.button!==0)return
  let obj=interaction()
  if(obj){
    let r=canvas.getBoundingClientRect()
    let at={x:p.x+(e.clientX-r.left)*W/r.width-W/2,y:p.y+(e.clientY-r.top)*H/r.height-H*.54}
    if(D(at,{x:obj.x,y:obj.y-(obj.flame?12:0)})<29){captureThumb(canvas,e);rest();return}
  }
  const padRight=typeof padOnRight==='function'&&padOnRight()
  if((padRight?e.clientX<=innerWidth*.55:e.clientX>=innerWidth*.45)||joy!==null)return
  joy=e.pointerId;captureThumb(canvas,e)
  let r=$('pad').getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2
  origin={x:cx,y:cy,cx,cy,radius:r.width*.30}
  if(Math.hypot(cx-e.clientX,cy-e.clientY)>r.width*.62){origin.x=e.clientX;origin.y=e.clientY}
  drag(e)
}
window.addEventListener('pointermove',drag,true)
for(let type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,releaseThumb,true)
for(let type of ['touchend','touchcancel'])window.addEventListener(type,e=>{
  if(!e.touches.length)for(let pointerId of [joy,...pressed.keys()])if(pointerId!==null)releaseThumb({pointerId,type:e.type==='touchend'?'pointerup':'pointercancel'})
},{capture:true,passive:true})
bindPress($('rest'),rest)
bindPress($('ride'),ride)
bindPress($('art'),classArt)
onkeydown=e=>{
if(e.repeat)return
if(mode==='menu'&&e.code==='Escape'){
let back=Array.from($('card').querySelectorAll('button')).find(b=>['Back','Resume','Leave','Cancel','Close','Explore','Continue'].includes(b.textContent))
if(back)back.click()
return
}
// The key that opened the map or the gear screen closes it again.
if(mode==='menu'&&(e.code==='KeyM'&&($('chart')||$('kingdom'))||e.code==='KeyI'&&$('card').firstChild?.textContent.startsWith('Equipment'))){play();return}
if(mode!=='play')return
if(['Space','ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault()
if(e.code==='KeyL'&&!keys.KeyL)guardAt=time
keys[e.code]=true
if(e.code==='KeyR')ride()
if(e.code==='KeyB')classArt()
if(e.code==='KeyC')cycleAttuned()
if(e.code==='KeyT'&&!inCourt())routeBoard(play)
if(e.code==='KeyM')map()
if(e.code==='KeyI')bag()
if(e.code==='Escape')pause()
if(e.code==='KeyE')rest()
let a={KeyJ:'light',KeyK:'heavy',Space:'roll',KeyF:'flask',KeyQ:'cast'}[e.code];if(a==='cast')quickDown();else if(a)act(a)
}
onkeyup=e=>{if(e.code==='KeyQ')quickUp();delete keys[e.code]}
onresize=()=>{clearInput();idleDraw=true;resize();fitCard();if(innerHeight>innerWidth&&mode==='play')pause()}
onpagehide=()=>{clearInput();save()}
document.onvisibilitychange=()=>{if(document.hidden&&mode==='play')pause()}
onblur=()=>{if(mode==='play')pause()}
document.oncontextmenu=e=>e.preventDefault()
document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false})
// iPhone Safari drops a button's click when the tap jitters, because touchmove is prevented.
// Menu buttons therefore fire when a touch lifts on them; the late native click is swallowed.
let tapDown=null,swallowEl=null,swallowUntil=0
const tapButton=t=>{const b=t?.closest?.('button');return b&&!b.classList.contains('action')&&!['rest','ride','art'].includes(b.id)?b:null}
document.addEventListener('pointerdown',e=>{const b=e.pointerType!=='mouse'&&tapButton(e.target);tapDown=b?{b,id:e.pointerId}:null},true)
document.addEventListener('pointerup',e=>{
  const t=tapDown;tapDown=null
  if(!t||t.id!==e.pointerId)return
  const b=tapButton(document.elementFromPoint(e.clientX,e.clientY))
  if(b!==t.b||b.disabled)return
  swallowEl=b;swallowUntil=performance.now()+700;b.click()
},true)
document.addEventListener('click',e=>{
  if(!e.isTrusted||!swallowEl||performance.now()>swallowUntil)return
  e.stopImmediatePropagation();e.preventDefault();swallowEl=null
},true)
// Tapping the dark area outside a card steps back. Cards that end in a choice (Leave, Continue)
// are left alone, so a stray thumb never drops pending level-ups or skips a reward.
let backdropDown=null
$('modal').addEventListener('pointerdown',e=>{backdropDown=e.target===$('modal')?e.pointerId:null})
$('modal').addEventListener('pointerup',e=>{
  const hit=backdropDown===e.pointerId&&document.elementFromPoint(e.clientX,e.clientY)===$('modal')
  backdropDown=null
  if(!hit||mode!=='menu')return
  Array.from($('card').querySelectorAll('.cardExits button')).find(b=>['Back','Resume','Close'].includes(b.textContent))?.click()
})
function burst(a,c){for(let i=0;i<14;i++)fx.push({x:a.x,y:a.y-10,vx:Math.random()*90-45,vy:Math.random()*90-65,c,t:.4})}
function arcHit(a,b,r,half){return D(a,b)<r&&(half>=Math.PI||Math.cos(a.dir-angle(a,b))>Math.cos(half))&&sight(a,b)}
function pickup(item,rar){
let name
if(item>=20){let i=item-20;name=weapons[i][0];if(p.owned[0].includes(i)){p.ore+=2;name+=' · +2 ore'}else{p.owned[0].push(i);name+=' · Gear'}}
else if(item===10){p.runes+=Math.round(120+lvl()*50);name='Rune cache'}
else if(item===9){p.ore+=3;name='+3 ore'+cacheStones(2)}
else{
let tab=item<5?0:item<7?1:2,id=item-[0,4,6][tab]
name=[weapons.map(w=>w[0]),shields,spells][tab][id]
if(p.owned[tab].includes(id)){p.ore+=2;name+=' · +2 ore'}
else{p.owned[tab].push(id);name+=' · Open gear to equip'}
}
tone(620,.36,'sine',960);if(rar>=2)tone(rar===3?1180:980,.5,'sine',1560);say((rar>=2?rarities[rar][0]+' · ':'')+name,2.4);save()
}
function hurt(a,amount,heavy=false,pierce=false,stancePts=0,fromStatus=false){
if(a.invader&&invaderEvades(a))return
if(a.hp<=0||inactive(a)||a.shroud>0)return
if(a.brittle>0)amount*=1.15
if(a.affix==='Warded'&&!heavy)amount*=.55
if(p.encore>time&&!fromStatus){amount*=1.4;p.encore=0}
if(hunted(7)&&(a.affix||a.ward||a.boss||a.side||a.nightWarden))amount*=1.1
if((a.kind==='guard'||a.kind==='bulwark'||a.kind==='crab')&&!a.dummy&&!heavy&&!pierce&&Math.cos(a.dir-angle(a,p))>.35)amount*=.43
const dealt=Math.round(amount)
if(a.dummy){
  if(time>dummyLog.reset){dummyLog.combo=0;dummyLog.hits=0}
  dummyLog.last=dealt;dummyLog.combo+=dealt;dummyLog.hits++;dummyLog.reset=time+3.2
  a.hp=Math.max(15000,a.max-(dummyLog.combo%80000))
  a.flash=.13;if(!fromStatus){tone(106,.2,'sawtooth');burst(a,'#ffae60');addStance(a,(stancePts||(heavy?24:0))*stanceBonus())}
  return
}
a.hp-=dealt;if(a.boss&&phaseShift(a))return
a.flash=.13;if(!fromStatus){tone(106,.23,'sawtooth');burst(a,'#ffae60')}
if(a.hp<=0){
// A fallen foe takes its arrows and ground warnings with it. A Volatile foe's death blast is added after this.
clearEnemyAttacks(a)
if(a.echoCourt)return courtFall()
if(wildFall(a,heavy))return
wildDeath(a);logFoe(a)
p.defeated=(p.defeated||0)+1
if(a.invader)return invaderVictory(a)
if(cradleDeath(a))return
if(a.field){fieldVictory(a);return}
if(a.rival){finishTrial();return}
if(a.side){exileVictory();return}
const spoil=spoils(a)
if(hasCharm(12))p.mp=Math.min(mp(),p.mp+9)
if(p.armor===3)p.hp=Math.min(hp(),p.hp+4)
if(crafted(10))p.hp=Math.min(hp(),p.hp+3)
if(p.role===4)p.hp=Math.min(hp(),p.hp+5)
if(relic(0))p.hp=Math.min(hp(),p.hp+5)
let gain=Math.round((typeof runeReward==='function'?runeReward(a):a.nightWarden?560+lvl()*240:a.boss?850+lvl()*250:a.ward?180:a.big?75:40)*(typeof ngRuneMult==='function'?ngRuneMult():1))
gain=Math.round(gain*charmBuff("runes")*(1+(a.tier||0)*.12)*(1+.05*keepsakeCount(1)))
if(hasGift(2))p.encore=time+3
if(crafted(9))gain=Math.round(gain*1.2)
if(typeof kitted==='function'&&kitted(4))gain=Math.round(gain*1.1)
const goodsText=(commonDrop(a)||'')+charmDrop(a)+ritualLoot(a)+stoneDrop(a)+bearingDrop(a)+duskSpoils(a)
if(p.role===7)gain=Math.round(gain*1.3)
if(hasCharm(32))gain=Math.round(gain*1.1)
p.runes+=gain+Math.round(lvl()*10);p.ore+=a.boss?5:a.nightWarden?4:a.ward?2:0;say('+'+(gain+Math.round(lvl()*10))+' runes'+goodsText,1.3)
if(a.boss||a.nightWarden||a.ward)firstHint('ore','Smithing ore · Temper charms at a flame')
if(goodsText)firstHint('goods','Common goods · Craft in the Field kit or sell to traders')
if(p.runes>=cost())firstHint('levelUp','Enough runes · Rest at a flame to level up')
if(a.eclipse){eclipseSlain(gain+Math.round(lvl()*10));return}
if(a.nightWarden){
  if(!p.nightSlain.includes(zone))p.nightSlain.push(zone)
  p.stock[4]=(p.stock[4]||0)+3
  if(!p.spirits.includes(4))p.spirits.push(4)
  say(nightStalkers[tz()]+' felled · +4 ore & 3 Pearl'+goodsText,2.8)
  save();return
}
if(a.ward&&!trip()){current().seals.push(a.i);say(objective(),3)}
if(a.boss){
const firstCrown=!current().won&&!trip()&&!a.side
current().won=true;shots=[];zones=[];p.pending=null
if(firstCrown)p.tears=(p.tears||0)+1
prepareVows()
if(zone===2)roadObjects()

if(zone>=crownRealms&&zone<=8){
  const islandLoot={6:[28,30,12],7:[27,31,13],8:[35,32,null]}[zone]
  let extra=grantStoryCharm(islandLoot[0])
  if(!p.owned[0].includes(islandLoot[1])){p.owned[0].push(islandLoot[1]);extra+=' · '+weapons[islandLoot[1]][0]}
  if(islandLoot[2]!==null&&!p.armors.includes(islandLoot[2])){p.armors.push(islandLoot[2]);extra+=' · '+vestments[islandLoot[2]][0]}
  chime(330);say(realms[zone][1]+' slain · Island cleared',3.5)
  doorMessage('+'+(gain+Math.round(lvl()*10))+' runes · +5 ore'+extra)
  save();return
}
if(finished()){chooseEndingDialog(gain);return}
chime(330)
say(realms[zone][1]+' slain · '+crowns()+'/6 crowns',3.5)
doorMessage('+'+(gain+Math.round(lvl()*10))+' runes · +5 ore. '+(zone===2?'Three instruments wake. Check your journal.':'Ride on. Open Map → World, tap a land and choose Ride there.'))
}else if(spoil)loot.push(spoil)
save()
}else if(!fromStatus){
  const broken=addStance(a,(stancePts||(heavy?24:0))*stanceBonus())
  if(!broken&&heavy)stagger(a)
}
}
function die(){
  if(inCourt())return courtLoss()
p.deaths=(p.deaths||0)+1
drop=p.runes?{x:p.x,y:p.y,runes:p.runes,zone,road:trip()?trailKey(trip().i,trip().d):'',layout:1}:null;p.runes=0
if(!trip()&&Number.isInteger(p.homeZone)){
  const home=p.homeZone
  if(zone!==home){zone=home;build()}
  fire=p.homeFire
}
refill();tone(110,1)
dialog('You fell','<p>'+(drop?drop.runes+' runes await at the gold pillar.':'Your flame still burns.')+'</p>',[['Rise at '+fires[fire].name,play]])
}
function hit(amount,attacker=null){
if(p.roll>0||p.immune>0||mode!=='play')return
if(p.riding&&(amount>=hp()*dismountAt()||attacker?.boss)){p.riding=false;p.mountWindow=.35}
amount*=charmBuff("taken")
if(crafted(5))amount*=.92
if(hunted(2))amount*=.93
if(typeof kitted==='function'&&kitted(3))amount*=.95
amount*=1-.02*keepsakeCount(0)
if(hasCharm(7))amount*=.9
amount*=1-armorMitigation()
if(p.armor===2&&!attacker)amount*=.88
if((p.vialBubble||0)>0){
  p.vialBubble=0;amount*=.15
  chime(659);burst(p,'#b6f9ff');say('Bubbletear shattered',1)
}
let drain=guardCost()
if(guarding()&&p.sp>=drain){
const perfect=time-guardAt<=.18
p.counterWindow=.6
if(perfect){
  if(hasCharm(26))p.musicBox=6
  p.sp-=Math.ceil(drain*.3);p.delay=.32
  p.mp=Math.min(mp(),p.mp+8);p.immune=.24
  chime(587);burst(p,'#fff3a1');say('Perfect deflect · Tap Heavy',1.1)
  if(attacker&&D(p,attacker)<115){addStance(attacker,44);stagger(attacker)}
  return
}
p.sp-=drain;p.delay=.65;amount*= [.28,.10,.20][p.shield]*guardBonus()
if(p.shield===2)p.mp=Math.min(mp(),p.mp+8)
tone(750,.2);brush(3900,.21,.23);burst(p,'#77efff')
}
amount*=ritualRisk();p.hp-=Math.ceil(amount);p.flash=.16;p.immune=.48;burst(p,'#ff4936');tone(78,.35,'sawtooth')
if(p.hp<=0&&!knotSaves())die()
}
function shoot(a,dir,power,speed,home=0){
const s={x:a.x,y:a.y,dir,power,speed,home,ally:a===p,t:1.38}
if(a!==p&&typeof tagAttack==='function')tagAttack(s,a)
shots.push(s)
}
function update(dt){
p.seconds=(p.seconds||0)+dt;ritualTick(dt)
p.cooldown=Math.max(0,(p.cooldown||0)-dt)
let skill=p.cooldown?Math.ceil(p.cooldown)+'s':p.role===undefined?'Class':'Skill'
if($('art').textContent!==skill)$('art').textContent=skill
for(let k of ['lock','immune','delay','flash','swing','counterWindow','rollWindow','mountWindow','coatTime','goldenVow','musicBox','conch'])p[k]=Math.max(0,(p[k]||0)-dt)
if(p.coatTime<=0)p.coating=0
if(castHeld||keys.KeyQ){
  castHold+=dt
  if(castHold>=.42&&!castCycled){castCycled=true;cycleAttuned()}
}else{castHold=0;castCycled=false}
updateSpirits(dt)
p.mp=Math.min(mp(),p.mp+dt*charmBuff("focus")*(4+effective(p.m,12)*.13+(crafted(8)?2:0)+(hasCharm(27)&&p.night?2.5:0))*(relic(1)?1.35:1))
if(!p.delay&&!guarding())p.sp=Math.min(sp(),p.sp+dt*charmBuff("stamina")*(relic(4)?49:35)*(hasCharm(5)?1.35:1)*(p.armor===1?1.05:1)*(typeof kitted==='function'&&kitted(5)?1.1:1)*((p.vialStamina||0)>0?1.8:1))
let [x,y]=direction();p.moving=!!(x||y)
const bx0=p.x,by0=p.y,bossBefore=typeof activeBoss==='function'?activeBoss():null
if(typeof saddleLeap!=='undefined'&&saddleLeap)tickSaddle(dt,x,y)
else if(p.roll){const rSpeed=[272,244,214][loadTier()];move(p,Math.cos(p.dir)*dt*rSpeed,Math.sin(p.dir)*dt*rSpeed)}
else{
if(!p.lock&&p.moving)p.dir=Math.atan2(y,x)
const u=p.x,v=p.y,speed=dt*(p.riding?rideSpeed(dt):p.lock?33:guarding()?60:109)
move(p,x*speed,y*speed)
if(p.riding)hoofbeats(Math.hypot(p.x-u,p.y-v))
if(typeof tickSaddle==='function')tickSaddle(dt,x,y)
}
if(bossBefore&&activeBoss())clampBossArena(bx0,by0)
tickPhantoms(dt,bx0,by0)
if(sealed()&&p.y<408&&Math.abs(p.x-900)<200){p.y=408;say(priorCrownMissing()?'Sealed · Claim '+realms[zone-1][0]+'’s Crown first':objective(),1.8)}
if(cradleTick(dt))return
if(tickDoorways(x,y))return
if(p.pending&&p.pending.heavy&&!p.pending.counter&&!p.pending.charged&&(heavyHeld||keys.KeyK)){
  p.pending.hold=(p.pending.hold||0)+dt
  p.pending.t=Math.max(.05,p.pending.t-dt*.32)
  p.lock=Math.max(p.lock,.2)
  if(Math.random()<.45)fx.push({x:p.x+(Math.random()*16-8),y:p.y-6,vx:0,vy:-28,c:'#ffd86b',t:.28})
  if(p.pending.hold>=.36){p.pending.charged=true;p.pending.t=.04;chime(440)}
}
if(p.pending&&(p.pending.t-=dt)<=0){let a=p.pending;p.pending=null;strike(a.heavy,a)}
if(mode!=='play')return
projectiles(dt)
if(mode!=='play')return
if(!sanctuaryReturn){
  gather();tickDusk(dt)
  if(trip())trialTick(dt)
  else{
    touchRoad();tickAtlas(dt);tickSecrets();tickWilds();tickAmbush();if(typeof tickFarms==='function')tickFarms();if(tickPasses())return
    if(mode==='play')liveTick(dt)
  }
}
if(mode!=='play')return
if(!sanctuaryReturn&&!trip()&&zone<crownRealms&&!relic(zone)&&D(p,nodes[vault()])<28){
if(enemies.some(a=>a.i===vault()&&a.hp>0))say('Clear the chamber to claim the relic',1)
else{
current().relic=true;save();tone(690,.6)
if(p.riding)say('Relic · '+relics[tz()][0],3);else dialog(relics[tz()][0],'<p>Permanent relic · '+relics[tz()][1]+'</p>',[['Continue',play]])
return
}}
if(!sanctuaryReturn&&!trip()&&zone>=crownRealms&&zone<=8&&!current().relic&&D(p,nodes[vault()])<28){
if(enemies.some(a=>a.i===vault()&&a.hp>0))say('Clear the chamber to claim the shrine',1)
else{
const isleGift={6:[28,12],7:[27,13],8:[35,null]}[zone]
current().relic=true;let msg=grantStoryCharm(isleGift[0])+giveStone('somber',stoneTiers[zone][0])
if(isleGift[1]!==null&&!p.armors.includes(isleGift[1])){p.armors.push(isleGift[1]);msg+=' · '+vestments[isleGift[1]][0]}
save();tone(690,.6)
if(p.riding)say('Shrine claimed'+msg,3);else dialog(realms[zone][0]+' shrine','<p>'+msg.replace(/^ · /,'')+'</p>',[['Continue',play]])
return
}}
for(let i=loot.length-1;i>=0;i--)if(D(p,loot[i])<(p.riding?33:23)){const o=loot.splice(i,1)[0];pickup(o.item,o.rar)}
if(sameDrop()&&D(p,drop)<(p.riding?32:22)){p.runes+=drop.runes;drop=null;tone(700,.6);say('Runes reclaimed');save()}
const grace=nearGrace(p,82)
for(let i=0;i<enemies.length&&mode==='play';i++){
let a=enemies[i];if(a.hp<=0)continue
tickEnemyStatuses(a,dt)
if(mode!=='play'||a.hp<=0)continue
if(!a.boss&&!a.dummy){
  const gf=nearGrace(a,grace?124:96)
  if(gf){
    clearEnemyAttacks(a);a.state='patrol';a.timer=.5
    const t=D(gf,a)>1?angle(gf,a):-Math.PI/2,push=Math.min(8,(grace?126:98)-D(gf,a))
    if(push>0)move(a,Math.cos(t)*push,Math.sin(t)*push)
    continue
  }
  if(grace){
    if(a.state==='chase'||a.state==='wind'){clearEnemyAttacks(a);a.state='patrol';a.timer=.5}
    continue
  }
}
if(D(p,a)>390&&!a.boss)continue
ai(a,dt,i)
if(mode!=='play')break
let d=D(p,a)
if(d<16&&!p.roll){let t=angle(p,a);move(a,Math.cos(t)*(16-d),Math.sin(t)*(16-d))}
}
if(mode!=='play')return
p.roll=Math.max(0,p.roll-dt)
fx=fx.filter(f=>{f.x+=f.vx*dt;f.y+=f.vy*dt;return (f.t-=dt)>0})
if((saveTimer-=dt)<0){saveTimer=2;save()}
if(p.riding&&enemies.some(a=>a.hp>0&&a.boss&&!inactive(a))){p.riding=false;p.mountWindow=.45;say('Dismounted · Arena',1)}
if($('ride').textContent!==(p.riding?'Walk':'Ride'))$('ride').textContent=p.riding?'Walk':'Ride'
refreshPrompt()
let count='Flask '+p.flasks
if($('flask').lastChild.textContent!==count)$('flask').lastChild.textContent=count
}
function sector(a,r,h,c,line,fill=true){
ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.arc(a.x,a.y,r,a.dir-h,a.dir+h);ctx.closePath()
if(fill){ctx.fillStyle=c;ctx.fill()}
ctx.strokeStyle=line;ctx.lineWidth=1.5;ctx.stroke()
}
function label(t,x,y,size=10,color='#ffedcd',align='center'){
ctx.font='bold '+size+'px Georgia';ctx.textAlign=align;ctx.fillStyle='#100c16';ctx.fillText(t,x+1,y+1);ctx.fillStyle=color;ctx.fillText(t,x,y)
}
function bar(x,y,w,n,c,h=6){rect(x-2,y-2,w+4,h+4,'#100d17');rect(x-1,y-1,w+2,h+2,'#94704c');rect(x,y,w,h,'#301e27');rect(x,y,w*n,h,c);rect(x,y,w*n,1,'#ffffff50')}
function draw(){
let X=Math.round(p.x-W/2),Y=Math.round(p.y-H*.54)
ctx.save();ctx.translate(-X,-Y);rect(X,Y,W,H,'#101420');ctx.drawImage(terrain,0,0);drawFrontier(X,Y)
drawLights();drawCaches();drawWorldFeatures();drawDusk();drawSteles();drawSites();if(typeof drawSprings==='function')drawSprings();drawTraders();drawSecrets();drawPasses();drawCradle();if(typeof drawFarmAuras==='function')drawFarmAuras();drawWeather();drawBeacons();drawRoadGuide();drawEncounters();if(trip())drawTrial();else if(!sanctuaryReturn){drawRoad();drawTravellers();drawBuilds();liveDraw();fieldDraw()}
if(!sanctuaryReturn)fires.forEach((a,i)=>{
if(current().lit.includes(i))shrine(a)
else{shadow(a.x,a.y,12);rect(a.x-10,a.y-5,20,6,'#645455');glow(a.x,a.y-13,28,'#badeff80');label('♢',a.x,a.y-8+2*Math.sin(time*3),18,'#d7f0ff')}
})
if(!trip()&&!sanctuaryReturn&&((zone<crownRealms&&!relic(zone))||(zone>=crownRealms&&zone<=8&&!current().relic))){
let {x,y}=nodes[vault()]
glow(x,y,50,'#ffc45088');label('☆',x,y+5,28,'#ffe876')
}
const gWard=nearGrace(p,82)
if(gWard){
  ctx.save();ctx.strokeStyle='#ffd98244';ctx.lineWidth=1.5;ctx.setLineDash([5,5])
  ctx.beginPath();ctx.arc(gWard.x,gWard.y,82,0,Math.PI*2);ctx.stroke();ctx.restore()
}
if(sealed()){
rect(848,394,104,4,'#ff553c');label('SEALED',900,386)
}
if(typeof drawBossFog==='function')drawBossFog()
for(let a of loot){
if(D(p,a)>W)continue
let y=a.y+Math.sin(time*3+a.x)*2
drawDrop(a)
}
for(let z of zones)zoneWarning(z)
if(sameDrop()){glow(drop.x,drop.y-14,33,'#ffb300');rect(drop.x-1,drop.y-50,2,50,'#ffe86c')}
let boss,visible=enemies.filter(a=>a.hp>0&&Math.abs(a.x-p.x)<W/2+100&&Math.abs(a.y-p.y)<H/2+115)
for(let a of visible){
if(a.boss&&inRing(a))boss=a
if(a.state==='wind'&&!inactive(a))windWarning(a)
}
glow(p.x,p.y-5,76,'#ffbd681f')
for(let a of [...visible,p].sort((a,b)=>a.y-b.y)){
if(a.swing>0&&(a===p||meleeMoves.has(a.type)))sector(a,a.range,a.half,a===p?'#ffe5a355':'#ff421955',a===p?'#fff9cf':'#ff6a44')
if(a===p&&(p.vialBubble||0)>0){ctx.strokeStyle='#b8f9ff';ctx.beginPath();ctx.arc(p.x,p.y-12,21,0,Math.PI*2);ctx.stroke()}
if(a===p&&guarding()){ctx.strokeStyle='#93e7fb';ctx.beginPath();ctx.arc(p.x,p.y-12,19,0,Math.PI*2);ctx.stroke()}
if(a===p&&(p.counterWindow||0)>0){ctx.strokeStyle='#ffe28a';ctx.beginPath();ctx.arc(p.x,p.y-12,23,0,Math.PI*2);ctx.stroke()}
if(a===p&&p.pending)glow(p.x,p.y-12,p.pending.charged?32:22,p.pending.charged?'#ffe87c':'#ffcf68')
if(a===p&&p.roll){disk(p.x,p.y-10,19,'#7cdaff55');glow(p.x,p.y,25,'#8efaff77')}
if(a===p&&p.immune>.5){ctx.strokeStyle='#ffdc8a';ctx.beginPath();ctx.arc(p.x,p.y-12,22,0,Math.PI*2);ctx.stroke()}
if(a.shroud>0)glow(a.x,a.y-18,50,accent)
if(a.openRiposte>0)glow(a.x,a.y-10,34,'#ffd85e99')
if(a.frozen>0||a.brittle>0)glow(a.x,a.y,a.frozen>0?30:22,a.frozen>0?'cyan':'#8cf6ff55')
if(a.rotted>0)glow(a.x,a.y-8,20,'#7ce86855')
if(a===p&&inStealthBrush()){ctx.strokeStyle='#7ee0a088';ctx.beginPath();ctx.arc(p.x,p.y-10,20,0,Math.PI*2);ctx.stroke()}
knight(a,a===p)
if(a===p&&inStealthBrush())label('◐ Hidden',p.x,p.y-39,9,'#a9f0be')
if(a.dummy)label('⚙ Sparring Construct',a.x,a.y-58,10,'#ffd986')
else if(a.eclipse){glow(a.x,a.y-16,46,'#ff1e1e55');label('☾ Crimson Eclipse',a.x,a.y-65,10,'#ff6a6a')}
else if(a.affix)label('◈ '+foeName(a),a.x,a.y-(a.big?66:50),10,'#ffd24a')
else if(a.nightWarden)label('☾ '+nightStalkers[tz()],a.x,a.y-65,10,'#c4d9ff')
else if(a.ward)label(trip()?'◆ Captain':'◆ Warden',a.x,a.y-65,10,'#ffad77')
if(a!==p&&!a.boss&&(a.state!=='patrol'||a.openRiposte>0)){
  const by=a.y-(a.big?45:37)
  bar(a.x-12,by,24,a.hp/a.max,'#e54b3a',2)
  if((a.poise||0)>0)rect(a.x-12,by+4,Math.min(24,24*a.poise/stanceMax(a)),1,'#ffd56b')
}
if(a.openRiposte>0)label('✦ RIPOSTE',a.x,a.y-(a.boss?82:52),10,'#ffe878')
else if(a.state==='wind')label('!',a.x,a.y-(a.boss?78:50),15,'#ffb167')
}
for(let a of shots){disk(a.x,a.y,5,a.ally?(a.blackflame?'#381d48':'#69ddff'):'#ff5124');disk(a.x,a.y,2,a.blackflame?'#f1d8ff':'white')}
drawSpirits()
for(let f of fx)rect(f.x,f.y,2,2,f.c)
ctx.restore()
if(p.night&&!sanctuaryReturn)rect(0,0,W,H,'#0a102b3d')
let vignette=ctx.createRadialGradient(W/2,H/2,80,W/2,H/2,W*.55)
vignette.addColorStop(0,'#09081700');vignette.addColorStop(1,p.night?'#06091cc4':'#090817a1');rect(0,0,W,H,vignette)
for(let i=1;i<45;i++){
let x=(i*167+time*(4+i%5))%W,y=H-((i*97+time*(6+i%13))%H)
rect(x,y,1,1,p.night?'#c2dbff99':'#ffd78499')
}
let m=innerWidth/innerHeight>2?44:14
bar(m,15,113,p.hp/hp(),'#c83734',7);bar(m,27,105,p.sp/sp(),'#73ab68',5)
bar(m,37,96,p.mp/mp(),'#498cca',4)
label('◆ '+p.runes+'   '+gear()[0]+' +'+p.up[p.weapon]+' · '+(quickLabel()||spells[p.spell]+(isToolSpell(p.spell)?' ('+(p.tools??0)+')':'')),m,55,11,'#ffcf79','left')
if(!canSave)label('Save unavailable',W/2,18)
if(boss){
  bar(W/2-85,H-25,170,boss.hp/boss.max,'#b52e28')
  if((boss.poise||0)>0||boss.openRiposte>0)rect(W/2-85,H-17,boss.openRiposte>0?170:Math.min(170,170*boss.poise/stanceMax(boss)),2,'#ffd86b')
  let tags=(boss.brittle>0?' · ❄':'')+(boss.rotted>0?' · ☣':'')+(boss.openRiposte>0?' · RIPOSTE':'')
  label((fieldName(boss)||boss.rival?.name||(boss.side?outcasts[tz()]:realms[zone][1]))+' · '+boss.phase+'/'+stages(boss)+tags,W/2,H-32,12)
}
if(time<accoladeUntil)label('✦ '+accolade,W/2,36,11,'#ffde77')
if(time<expiry)label(notice,W/2,65,11)
drawDoorMessage();drawInvasion()
if(sameDrop()&&D(p,drop)>120){let t=angle(p,drop);label('◆',W/2+Math.cos(t)*96,H*.54+Math.sin(t)*96,13,'#ffe346')}
drawBeaconArrows()
}
let last=0,frameFault=false
function recoverFrame(error){
  console.error(error)
  frameFault=true;clearInput();resize()
  function resume(reset){
    frameFault=false
    if(reset){build();refill()}
    play()
  }
  if(!p||!terrain){show('home');frameFault=false;return}
  dialog('The road paused','<p>A drawing or combat error interrupted play. Retry here, or return to your last flame with your runes.</p>',
    [['Retry',()=>resume(false)],['Last flame',()=>resume(true)],['Title',()=>{frameFault=false;home()}]])
}
function frame(t){
  requestAnimationFrame(frame)
  if(frameFault||document.hidden)return
  if(mode==='menu'&&!idleDraw){last=t;return}
  if(mode!=='play'&&t-last<40)return
  let dt=Math.min(.05,(t-last)/1000);last=t;time+=dt
  try{
    while(dt>0&&mode==='play'){
      let step=Math.min(1/90,dt)
      update(step);dt-=step
    }
    if(mode==='home'||!p)titleArt();else{draw();score()}
    idleDraw=false
  }catch(error){recoverFrame(error)}
}
requestAnimationFrame(frame)
const release='ashen-vow-wayfarer-4'
function offlineBadge(){
  let status=$('status').textContent
  for(const el of document.querySelectorAll('.offlineBadge')){
    el.textContent=status
    el.classList.toggle('ready',status==='Offline ready')
  }
}
function statusText(s){
  $('status').textContent=s
  offlineBadge()
}
async function offline(){
  if(location.protocol==='file:'){statusText('Offline ready');return}
  if(!('serviceWorker' in navigator)){statusText('Install from HTTPS');return}
  let round=0,ready=false
  async function check(){
    const n=++round
    try{
      const reg=await navigator.serviceWorker.ready
      const worker=reg.active
      let info=await new Promise(resolve=>{
        const ch=new MessageChannel(),timer=setTimeout(()=>resolve(null),5000)
        ch.port1.onmessage=e=>{clearTimeout(timer);ch.port1.close();resolve(e.data)}
        worker.postMessage('inventory',[ch.port2])
      })
      if(n!==round)return
      if(info?.ok&&info.version===release){
        ready=true;statusText('Offline ready')
      }else if(info?.ok||info===true){
        ready=true;statusText('Update ready · Reopen')
      }else if(!ready)statusText('Cache incomplete')
    }catch{if(!ready)statusText('Offline setup unavailable')}
  }
  navigator.serviceWorker.addEventListener('controllerchange',check)
  if(navigator.serviceWorker.controller)check()
  try{
    await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
    check()
  }catch{if(navigator.serviceWorker.controller)check();else statusText('Offline setup unavailable')}
}
offline()
