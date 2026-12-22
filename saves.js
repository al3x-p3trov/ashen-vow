// Transfers are explicit snapshots. Never write the incoming hero before confirmation.
const backupKey=n=>slotKey(n)+'-before-import'
const picker=$('saveFile')
$('saves').onclick=()=>saveMenu(()=>show('home'))

function validateJourney(s){
  const check=ok=>{if(!ok)throw Error('Invalid journey')}
  const integer=(n,max=1e9)=>Number.isInteger(n)&&n>=0&&n<=max
  const list=(a,max)=>Array.isArray(a)&&a.every(n=>integer(n,max))
  const numbers=(o,fields)=>fields.split(' ').every(k=>Number.isFinite(o[k])&&Math.abs(o[k])<1e10)
  const position=o=>numbers(o,'x y')&&o.x>=0&&o.y>=0&&o.x<size&&o.y<size
  const h=s.p
  for(const k of ['headgear','leggear'])if(h[k]!==undefined)check(integer(h[k],vestments.length-1))
  for(const k of ['ring','amulet'])if(h[k]!==undefined)check(integer(h[k],3))
  if(h.weaponArt!==undefined)check(typeof h.weaponArt==='boolean')
  if(h.castles!==undefined)check(h.castles===2)
  if(h.seen!==undefined)check(list(h.seen,realms.length-1)&&h.seen.length<=realms.length)
  if(h.quick!==undefined)check(h.quick===-1||integer(h.quick,4))
  if(h.pouch!==undefined)check(list(h.pouch,99)&&h.pouch.length===5)
  if(h.sightings!==undefined)check(h.sightings&&typeof h.sightings==='object'&&!Array.isArray(h.sightings)&&Object.entries(h.sightings).every(([k,n])=>(k==='boss'||Object.hasOwn(enemyBook,k))&&integer(n)))
  if(h.homeZone!==undefined||h.homeFire!==undefined)check(integer(h.homeZone,realms.length-1)&&integer(h.homeFire,2))
  if(h.routeTo!==undefined)check(integer(h.routeTo,realms.length-1))
  if(h.routePin!==undefined)check(position(h.routePin))
  // Expansion fields: all optional so older saves load unchanged.
  for(const k of ['dx','in','fa','ar'])if(h[k]!==undefined)check(integer(h[k],99))
  if(h.heldBearings!==undefined)check(list(h.heldBearings,9)&&h.heldBearings.length<=10&&new Set(h.heldBearings).size===h.heldBearings.length)
  if(h.dew!==undefined)check(integer(h.dew))
  if(h.base!==undefined)check(list(h.base,99)&&h.base.length===8)
  for(const k of ['stones','somber'])if(h[k]!==undefined)check(list(h[k])&&h[k].length===6)
  if(h.bearings!==undefined)check(list(h.bearings,9)&&new Set(h.bearings).size===h.bearings.length)
  if(h.shortcuts!==undefined)check(integer(h.shortcuts,3))
  if(h.astrolabe!==undefined)check(integer(h.astrolabe,7))
  if(h.hints!==undefined)check(integer(h.hints,65535))
  if(h.hunters!==undefined)check(integer(h.hunters,15))
  if(h.memoryRune!==undefined)check(typeof h.memoryRune==='boolean')
  if(h.phantomGear!==undefined)check(integer(h.phantomGear,1023))
  if(h.invaded!==undefined)check(integer(h.invaded,1023))
  if(h.outerRealms!==undefined)check(Array.isArray(h.outerRealms)&&h.outerRealms.length===4)
  if(h.difficulty!==undefined)check(['story','normal','hard'].includes(h.difficulty))
  if(h.runeBoost!==undefined)check([0,25,50,100].includes(h.runeBoost))
  if(h.origin!==undefined)check(integer(h.origin,3))
  if(h.wild!==undefined)check(list(h.wild)&&h.wild.length===7)
  if(h.items!==undefined)check(h.items&&typeof h.items==='object'&&!Array.isArray(h.items)&&Object.entries(h.items).every(([k,n])=>Object.hasOwn(itemDefs,k)&&integer(n,99)))
  if(h.slot!==undefined)check(h.slot===''||Object.hasOwn(itemDefs,h.slot))
  if(h.vessels!==undefined)check(integer(h.vessels,6))
  if(h.fieldBooks!==undefined)check(list(h.fieldBooks,6)&&h.fieldBooks.length<=6)
  if(h.scrap!==undefined)check(list(h.scrap,999)&&h.scrap.length===3)
  for(const k of ['mesas','cairns'])if(h[k]!==undefined)check(list(h[k],9)&&h[k].length<=20)
  if(h.found2!==undefined)check(Array.isArray(h.found2)&&h.found2.length<=60&&h.found2.every(s=>typeof s==='string'&&s.length<=16))
  if(h.advisors!==undefined&&h.advisors!==null)check(list(h.advisors,2)&&h.advisors.length===9)
  if(h.marksQ!==undefined&&h.marksQ!==null)check(Array.isArray(h.marksQ)&&h.marksQ.length<=200&&h.marksQ.every(m=>m&&typeof m.id==='string'&&m.id.length<=16&&integer(m.z,8)&&integer(m.x,size)&&integer(m.y,size)))
  if(h.parted!==undefined&&h.parted!==null)check(list(h.parted,8)&&h.parted.length<=9)
  for(const k of ['scarabs','gilt'])if(h[k]!==undefined)check(list(h[k],999)&&h[k].length<=200)
  for(const k of ['courtWon','courtDry'])if(h[k]!==undefined)check(typeof h[k]==='boolean')
  if(h.titleId!==undefined)check(h.titleId===-1||integer(h.titleId,honors.length-1))
  if(h.ritual!==undefined){
    const r=h.ritual
    check(r&&integer(r.read,1023)&&integer(r.solved,1023)&&integer(r.boon,2)&&integer(r.curse,2)&&Number.isFinite(r.left)&&r.left>=0&&r.left<=150)
  }
  if(h.builds!==undefined)check(h.builds&&['notes','rooms','boxes'].every(k=>integer(h.builds[k],63)))
  if(h.stock!==undefined){
    check(list(h.stock)&&h.stock.length===6&&list(h.made,recipes.length-1)&&list(h.feats,milestones.length-1)&&integer(h.gathered))
  }
  check(integer(s.zone,realms.length-1)&&integer(s.fire,2)&&position(h))
  check(numbers(h,'hp sp mp dir roll lock immune flash swing delay')&&h.hp>0)
  check(['v','e','s','m','runes','ore','seeds'].every(k=>integer(h[k])))
  check(integer(h.capacity,10)&&h.capacity>=4&&integer(h.flasks,h.capacity)&&integer(h.potency,3))
  check(list(h.notes,49)&&list(h.echoes,2)&&list(h.up,15)&&h.up.length>=12&&h.up.length<=weapons.length)
  check(Array.isArray(h.owned)&&h.owned.length===3)
  ;[h.weapon,h.shield,h.spell].forEach((id,i)=>{
    check(list(h.owned[i],[weapons.length-1,shields.length-1,spells.length-1][i])&&h.owned[i].includes(id))
  })
  check(!h.pending||numbers(h.pending,'t')&&typeof h.pending.heavy==='boolean')
  check(Array.isArray(h.regions)&&h.regions.length===crownRealms)
  if(h.role!==undefined){
    check(integer(h.role,7)&&integer(h.dye,5)&&integer(h.helm,2)&&typeof h.name==='string'&&h.name.length<=18)
  }
  if(h.books!==undefined){
    check(h.books===1&&list(h.honours,11)&&list(h.readings,119)&&h.readings.every(i=>chronicle[tz(Math.floor(i/12))][Math.floor(i%12/6)][i%6]))
    check(list(h.allies,17)&&Number.isFinite(h.seconds)&&h.seconds>=0&&integer(h.defeated)&&integer(h.deaths))
  }
  if(h.trails!==undefined){
    check(integer(h.seed,2147483647)&&list(h.trophies,trophyNames.length-1)&&(!('charm' in h)||integer(h.charm,trophyNames.length-1)))
    if(h.charms!==undefined)check(list(h.charms,trophyNames.length-1)&&h.charms.length<=5)
    if(h.charmRanks!==undefined)check(list(h.charmRanks,2)&&h.charmRanks.length>=26&&h.charmRanks.length<=trophyNames.length)
    if(h.vow!==undefined)check(integer(h.vow,battleVows.length-1)&&list(h.vows,battleVows.length-1))
    if(h.armor!==undefined)check(integer(h.armor,vestments.length-1)&&list(h.armors,vestments.length-1))
    if(h.tears!==undefined)check(integer(h.tears,999))
    if(h.spirits!==undefined)check(list(h.spirits,spiritEchoes.length-1)&&integer(h.spirit,spiritEchoes.length-1)&&integer(h.spiritRank||0,10))
    if(h.vialTears!==undefined)check(list(h.vialTears,crystalTears.length-1)&&h.vialTears.length<=2&&list(h.tearsOwned||[],crystalTears.length-1)&&integer(h.vialMode||0,1))
    if(h.attuned!==undefined)check(list(h.attuned,spells.length-1)&&h.attuned.length<=5)
    if(h.remembrances!==undefined)check(list(h.remembrances,5))
    if(h.tools!==undefined)check(integer(h.tools,12))
    if(h.scraps!==undefined)check(integer(h.scraps,99))
    if(h.keepsakes!==undefined)check(list(h.keepsakes,17)&&typeof (h.knotUsed??false)==='boolean')
    if(h.goods!==undefined)check(list(h.goods)&&h.goods.length===goodNames.length&&(h.kit===undefined||list(h.kit,5)))
    if(h.parts!==undefined)check(list(h.parts)&&h.parts.length===partNames.length&&integer(h.marks||0)&&(h.hunted===undefined||list(h.hunted,huntRecipes.length-1)))
    if(h.nightRealms!==undefined)check(list(h.nightRealms,9)&&h.nightRealms.length<=10)
    if(h.eclipse!==undefined)check(integer(h.eclipse,1))
    if(h.ng!==undefined)check(integer(h.ng,99)&&typeof h.night==='boolean'&&list(h.nightSlain||[],9)&&list(h.endings||[],3))
    if(h.affinities!==undefined){
      check(h.affinities&&typeof h.affinities==='object'&&!Array.isArray(h.affinities))
      for(const [wk,av] of Object.entries(h.affinities))check(integer(Number(wk),weapons.length-1)&&integer(av,affinities.length-1))
    }
    check(h.trails&&typeof h.trails==='object'&&!Array.isArray(h.trails))
    for(const [k,v] of Object.entries(h.trails)){
      const [z,i,d]=k.split('-').map(Number)
      check(/^[0-9]-(?:[0-9]|1[0-2])-(?:[0-9]|1[0-7])$/.test(k)&&d<(i<2&&h.castles!==2?legacyDepths(i,z):depths(i,z))&&list(v.marks,41)&&Array.isArray(v.items))
      check(v.weave===undefined||v.weave===0||v.weave===1&&(i<2||i>=10))
      check(v.reserves===undefined||list(v.reserves,41))
    }
  }
  if(h.trip){
    check(integer(h.trip.i,12)&&integer(h.trip.d,(h.trip.i<2&&h.castles!==2?legacyDepths(h.trip.i,s.zone):depths(h.trip.i,s.zone))-1)&&integer(h.returnFire,2))
    check(h.trails[s.zone+'-'+h.trip.i+'-'+h.trip.d])
  }
  for(const r of [...h.regions,...(h.outerRealms||[]),...Object.values(h.trails||{})]){
    for(const key of ['fieldWon','fieldHeard'])check(r[key]===undefined||typeof r[key]==='boolean')
    check(r.tales===undefined||integer(r.tales,15))
    check(r.tale===undefined||r.tale&&integer(r.tale.kind,3)&&position(r.tale))
    check(r.picked===undefined||list(r.picked,67))
    check(r.lastFire===undefined||integer(r.lastFire,2))
    check(r.layout===undefined||integer(r.layout,1))
    check(r.fog===undefined||typeof r.fog==='string'&&r.fog.length<=440&&/^[A-Za-z0-9+/=]*$/.test(r.fog))
    check(r.secrets===undefined||Array.isArray(r.secrets)&&r.secrets.length<=8&&r.secrets.every(k=>Object.hasOwn(secretBook,k)))
    check(r.stele===undefined||list(r.stele,1)&&r.stele.length<=2)
    check(r.bells===undefined||list(r.bells,1)&&r.bells.length<=2)
    check(r.farms===undefined||list(r.farms,1)&&r.farms.length<=2)
    check(r.pins===undefined||Array.isArray(r.pins)&&r.pins.length<=6&&r.pins.every(position))
    check(r.xmarks===undefined||Array.isArray(r.xmarks)&&r.xmarks.length<=40&&r.xmarks.every(k=>typeof k==='string'&&k.length<=12))
    check(typeof r.won==='boolean'&&list(r.seals,19)&&list(r.lit,2)&&(r.shortcut===undefined||typeof r.shortcut==='boolean'))
    if(r.encounters!==undefined)check(integer(r.encounters,7))
    if(r.encounter){
      const e=r.encounter
      check(integer(e.kind,2)&&numbers(e,'x y delay')&&e.delay>=0&&e.delay<=2)
      if(e.line!==undefined)check(integer(e.line,500))
      if(e.cursor!==undefined)check(integer(e.cursor,5000))
    }
    if(r.harvest!==undefined)check(integer(r.harvest,63))
    if(r.moonPick!==undefined)check(integer(r.moonPick,15))
    if(r.birdSlain!==undefined)check(typeof r.birdSlain==='boolean')
    if(r.cradleLoot!==undefined)check(integer(r.cradleLoot,31))
    check(r.taken===undefined||Array.isArray(r.taken)&&r.taken.every(v=>typeof v==='string'))
    if(r.items!==null)check(Array.isArray(r.items)&&r.items.every(a=>position(a)&&
      integer(a.item,19+weapons.length)&&(a.item>=1&&a.item<=10||a.item>=25)))
  }
  check(Array.isArray((s.zone<6?h.regions[s.zone]:h.outerRealms?.[s.zone-6])?.items))
  check(s.drop===null||position(s.drop)&&integer(s.drop.zone,9)&&integer(s.drop.runes))
  check(Array.isArray(s.enemies)&&s.enemies.length<175)
  for(const a of s.enemies){
    if(a.invader)check(!h.trip&&a.kind==='duelist'&&numbers(a,'originX originY roll evadeCd'))
    if(a.hunter!==undefined)check(integer(a.hunter,4))
    check(!a.echoCourt)
    check(position(a)&&numbers(a,'hx hy hp max dir timer swing flash frozen step')&&a.max>0)
    check(a.kind==='boss'||Object.hasOwn(enemyBook,a.kind))
    check(['patrol','chase','wind','recover'].includes(a.state))
    if(a.boss)check(integer(a.phase,4)&&a.phase>=1)
    if(a.rival)check(h.trip&&a.boss&&integer(a.rival.form,realms.length-1)&&typeof a.rival.name==='string'&&
      Array.isArray(a.rival.moves)&&a.rival.moves.length>=4&&a.rival.moves.length<=6&&a.rival.moves.every(m=>typeof m==='string'&&Object.hasOwn(moveBook,m)))
    if(a.state==='wind')check(numbers(a,'range half wind')&&a.range>0&&a.wind>0&&Object.hasOwn(moveBook,a.type))
  }
  check(Array.isArray(s.shots)&&s.shots.every(a=>numbers(a,'x y dir speed power t')))
  check(Array.isArray(s.zones)&&s.zones.every(a=>numbers(a,'x y r t max')&&a.r>0&&a.max>0&&
    (a.friendly||numbers(a,'power'))))
  return s
}

function saveSummary(s){
  const h=s.p
  const place=h.trip?roadNames[tz(s.zone)][h.trip.i]+' · Depth '+(h.trip.d+1):realms[s.zone][0]
  return (h.role===undefined?'':callings[h.role][0]+' · ')+place+' · Level '+(1+h.v+h.e+h.s+h.m+(h.dx||0)+(h.in||0)+(h.fa||0)+(h.ar||0)-(h.base?h.base.reduce((a,b)=>a+b,0)-5:0))+' · '+h.runes+' runes · '+h.regions.filter(r=>r.won).length+'/6 crowns'
}

function makeFile(journey,n){
  const stamp=new Date().toISOString()
  const data=JSON.stringify({game:'Ashen Vow',version:4,exportedAt:stamp,journey})
  return new File([data],'Ashen-Vow-Slot-'+n+'-'+stamp.slice(0,19).replace(/:/g,'-')+'.json',{type:'application/json'})
}

function downloadSave(file){
  const link=document.createElement('a')
  link.href=URL.createObjectURL(file)
  link.download=file.name
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}

function staleBank(){
  try{return (localStorage.getItem(bankKey)||key)!==bank}catch{return true}
}

function restoreEntry(k,prior){
  try{
    if(prior===null)localStorage.removeItem(k)
    else localStorage.setItem(k,prior)
  }catch{}
}

function storageWarning(back,stale=staleBank()){
  dialog(stale?'Saves changed':'Could not save',
    stale?'<p>Saves were updated in another window. Reload before changing slots. Your open roster was not overwritten.</p>'
         :'<p>Free up browser storage before switching heroes. Your current journey is still open.</p>',
    [['Back',back]])
}

function saveMenu(back){
  if(p)save()
  dialog('Character slots','<div id="slots"></div>',[['All 8 slots',()=>allSlots(back)],['Back',back]])
  for(let n=1;n<=slotCount;n++){
    const b=document.createElement('button')
    const title=document.createElement('strong'),meta=document.createElement('small')
    b.append(title,meta)
    try{
      const data=n===activeSlot?saved:readSlot(n)
      if(data){
        const h=data.p
        title.textContent=n+' · '+(h.name||'Exile')+(n===activeSlot?'  ✦':'')
        meta.textContent=(callings[h.role]?.[0]||'Legacy')+' · Lv '+(1+h.v+h.e+h.s+(h.m||0))+' · '+(realms[data.zone]?.[0]||'Ashlands')
        if(n===activeSlot)b.className='current'
      }else{
        title.textContent=n+' · Empty slot'
        meta.textContent='Create or import a hero'
        b.className='empty'
      }
      b.onclick=()=>slotDetails(n,data,back)
    }catch{
      title.textContent=n+' · Unavailable'
      b.disabled=true
    }
    $('slots').append(b)
  }
}

// Flush before changing the destination of autosaves, including pagehide.
function selectSlot(n,data,back,write=false){
  if(staleBank()){canSave=false;storageWarning(back,true);return false}
  if(p)save()
  if(!canSave||staleBank()){storageWarning(back);return false}
  let hadActive=null,hadBackup=null,touchedBackup=false,touchedActive=false
  try{
    hadActive=localStorage.getItem(activeKey())
    if(write){
      if(data!==null)validateJourney(data)
      hadBackup=localStorage.getItem(backupKey(n))
      const old=n===activeSlot&&saved!==undefined?saved:readSlot(n)
      const rawData=JSON.stringify(data),rawOld=old?JSON.stringify(old):null
      if(staleBank())throw Error('stale')
      if(rawOld!==null){localStorage.setItem(backupKey(n),rawOld);touchedBackup=true}
      localStorage.setItem(activeKey(),String(n));touchedActive=true
      // Keep a null marker to suppress the pre-Crownbound fallback after clearing.
      // Always write the destination slot last so partial failures can roll back cleanly.
      localStorage.setItem(slotKey(n),rawData)
    }else{
      if(staleBank())throw Error('stale')
      localStorage.setItem(activeKey(),String(n));touchedActive=true
    }
  }catch{
    if(touchedActive)restoreEntry(activeKey(),hadActive)
    if(touchedBackup)restoreEntry(backupKey(n),hadBackup)
    if(staleBank())canSave=false
    storageWarning(back)
    return false
  }
  activeSlot=n;saved=data;p=null;fx=[];shots=[];zones=[];notice='';expiry=0;accoladeUntil=0;saveTimer=0
  clearInput()
  return true
}

function slotDetails(n,data,back){
  const again=()=>slotDetails(n,data,back)
  const list=()=>saveMenu(back)
  let previous=null,file=null
  try{previous=validateJourney(JSON.parse(localStorage.getItem(backupKey(n))))}catch{}
  try{validateJourney(data);file=makeFile(data,n)}catch{}
  const summary=file?saveSummary(data):data?'Continue once to upgrade this hero.':'Create a character or import a journey here.'
  const opts=[]
  if(data){
    opts.push([n===activeSlot?'Continue':'Play hero',()=>{
      if(selectSlot(n,data,again))$('start').click()
    }])
    opts.push(['Export Save',()=>downloadSave(file),!file])
    if(file&&navigator.canShare?.({files:[file]})){
      opts.push(['Share / Save to Files',async()=>{
        try{await navigator.share({files:[file]})}
        catch(e){if(e.name!=='AbortError')dialog('Sharing unavailable','<p>Use Export Save to download the file instead.</p>',[['Back',again]])}
      }])
    }
  }else opts.push(['Create hero',()=>createHero(false,n,list)])
  opts.push(['Import Save',()=>{picker.value='';picker.click()}])
  if(previous)opts.push(['Restore previous',()=>preview(previous,again,true,n,data)])
  if(data)opts.push(['Clear slot',()=>dialog('Clear slot '+n+'?','<p>Only this character will be removed. This replaces the previous recovery copy for this slot.</p>',[
    ['Cancel',again],['Clear character',()=>{
      if(staleBank()){canSave=false;return storageWarning(again,true)}
      if(p)save()
      if(!canSave||staleBank())return storageWarning(again)
      let hadBackup=null,touchedBackup=false
      try{
        hadBackup=localStorage.getItem(backupKey(n))
        const rawBackup=JSON.stringify(data)
        if(staleBank())throw Error('stale')
        localStorage.setItem(backupKey(n),rawBackup);touchedBackup=true
        localStorage.setItem(slotKey(n),'null')
      }catch{
        if(touchedBackup)restoreEntry(backupKey(n),hadBackup)
        if(staleBank())canSave=false
        return storageWarning(again)
      }
      if(n===activeSlot){p=null;saved=null;saveMenu(()=>show('home'))}
      else list()
    }]
  ])])
  opts.push(['Back',list])
  dialog('Slot '+n,'<p id="slotName"></p><p>'+summary+'</p>',opts)
  $('slotName').textContent=data?.p.name||''
  const menu=$('card').firstChild
  picker.onchange=async()=>{
    const chosen=picker.files[0]
    picker.value=''
    if(!chosen)return
    try{
      if(chosen.size>4*1024*1024)throw Error()
      const doc=JSON.parse(await chosen.text())
      if($('card').firstChild!==menu)return
      if(staleBank()){canSave=false;return storageWarning(again,true)}
      if(doc.game!=='Ashen Vow'||![1,2,3,4].includes(doc.version))throw Error()
      preview(validateJourney(doc.journey),again,false,n,data)
    }catch{
      if($('card').firstChild===menu)dialog('Cannot import','<p>Choose an original Ashen Vow save file from a compatible version. Your progress is unchanged.</p>',[['Back',again]])
    }
  }
}

function preview(incoming,back,restore,n,data){
  const warning=data?'Replace only slot '+n+'? The other characters will stay unchanged.':'Save this character in slot '+n+'?'
  dialog(restore?'Restore previous save?':'Import this save?','<p id="slotName"></p><p>'+saveSummary(incoming)+'</p><p>'+warning+'</p>',[
    ['Cancel',back],
    [data?'Replace save':'Import',()=>{
      if(!selectSlot(n,incoming,back,true))return
      dialog('Slot '+n+' ready','<p>'+saveSummary(saved)+'</p>',[['Continue',()=>$('start').click()],['Title',()=>show('home')]])
    }]
  ])
  $('slotName').textContent=incoming.p.name||''
}

// A complete archive always contains exactly eight entries, including empty slots.
function checkedArchive(doc){
  if(doc?.game!=='Ashen Vow'||doc.format!=='roster'||doc.version!==1||
    !Number.isInteger(doc.active)||doc.active<1||doc.active>slotCount||
    !Array.isArray(doc.slots)||doc.slots.length!==slotCount)throw Error('Invalid archive')
  for(const entry of doc.slots)if(entry!==null)validateJourney(entry)
  return doc
}
function allSlots(back){
  const again=()=>allSlots(back),list=()=>saveMenu(back)
  let file=null,summary
  try{
    if(p)save()
    const slots=Array.from({length:slotCount},(_,i)=>i+1===activeSlot?saved??null:readSlot(i+1))
    const stamp=new Date().toISOString()
    const data=checkedArchive({game:'Ashen Vow',format:'roster',version:1,active:activeSlot,exportedAt:stamp,slots})
    file=new File([JSON.stringify(data)],'Ashen-Vow-All-8-'+stamp.slice(0,19).replace(/:/g,'-')+'.json',{type:'application/json'})
    summary=slots.filter(Boolean).length+' characters · Active slot '+activeSlot
  }catch{summary='An older slot needs attention. Continue it once before exporting.'}
  const opts=[['Export all',()=>downloadSave(file),!file]]
  if(file&&navigator.canShare?.({files:[file]}))opts.push(['Share all / Save to Files',async()=>{
    try{await navigator.share({files:[file]})}
    catch(e){if(e.name!=='AbortError')dialog('Use Export all','<p>File sharing unavailable.</p>',[['Back',again]])}
  }])
  opts.push(['Import all',()=>{picker.value='';picker.click()}],['Back',list])
  dialog('All 8 slots','<p>'+summary+'</p><p>One JSON file carries every slot and the active selection. Import shows a preview first. Recovery copies stay on this device.</p>',opts)
  const menu=$('card').firstChild
  picker.onchange=async()=>{
    const chosen=picker.files[0]
    picker.value=''
    if(!chosen)return
    try{
      if(chosen.size>16*1024*1024)throw Error()
      const doc=checkedArchive(JSON.parse(await chosen.text()))
      if(menu!==$('card').firstChild)return
      const diff=doc.slots.map((s,i)=>{
        const local=readSlot(i+1)
        return (i+1)+(doc.active===i+1?' ✦ ':' · ')+(local?.p.name|| (local?'Exile':'Empty'))+' → '+(s?.p.name||(s?'Exile':'Empty'))
      })
      dialog('Replace all 8 slots?','<div id="archiveDiff"></div><p>Left is this device. Right is the file. Empty slots in the file clear local heroes. Each replaced hero gets one recovery copy.</p>',[
        ['Cancel',again],['Replace all 8',()=>restoreArchive(doc,again)]])
      for(const row of diff){
        const line=document.createElement('span');line.textContent=row;$('archiveDiff').append(line)
      }
    }catch{if(menu===$('card').firstChild)dialog('Import stopped','<p>Choose an intact eight-slot backup. No characters were changed.</p>',[['Back',again]])}
  }
}
function restoreArchive(doc,back){
  // Stage in the inactive bank. Only the final pointer write changes the visible saves.
  const next=bank===key+'-A'?key+'-B':key+'-A'
  if(p)save()
  try{
    if(!canSave||(localStorage.getItem(bankKey)||key)!==bank)throw Error()
    checkedArchive(doc)
    for(let i=1;i<=slotCount;i++){
      const target=i===1?next:next+'-slot-'+i
      const old=readSlot(i)
      localStorage.setItem(target+'-before-import',old?JSON.stringify(old):localStorage.getItem(backupKey(i))||'null')
      localStorage.setItem(target,JSON.stringify(doc.slots[i-1]))
    }
    localStorage.setItem(next+'-active',String(doc.active))
    localStorage.setItem(bankKey,next)
  }catch{
    for(let i=1;i<=slotCount;i++){
      const target=i===1?next:next+'-slot-'+i
      try{if(localStorage.getItem(bankKey)!==next){localStorage.removeItem(target);localStorage.removeItem(target+'-before-import')}}catch{}
    }
    return dialog('Import stopped','<p>Storage is full or the saves changed in another window. The active slots were not replaced.</p>',[['Back',back]])
  }
  bank=next;activeSlot=doc.active;saved=doc.slots[activeSlot-1]
  p=null;draft=null;fx=[];shots=[];zones=[];notice='';expiry=0;accoladeUntil=0;saveTimer=0;clearInput()
  dialog('Eight slots restored','<p>Active slot '+activeSlot+' · '+doc.slots.filter(Boolean).length+' characters</p>',[
    ['View slots',()=>saveMenu(()=>show('home'))],['Title',()=>show('home')]])
}
