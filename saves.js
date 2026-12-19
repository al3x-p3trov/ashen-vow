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
  check(integer(s.zone,5)&&integer(s.fire,2)&&position(h))
  check(numbers(h,'hp sp mp dir roll lock immune flash swing delay')&&h.hp>0)
  check(['v','e','s','m','runes','ore','seeds'].every(k=>integer(h[k])))
  check(integer(h.capacity,10)&&h.capacity>=4&&integer(h.flasks,h.capacity)&&integer(h.potency,3))
  check(list(h.notes,23)&&list(h.echoes,2)&&list(h.up,8)&&h.up.length===weapons.length)
  check(Array.isArray(h.owned)&&h.owned.length===3)
  ;[h.weapon,h.shield,h.spell].forEach((id,i)=>{
    check(list(h.owned[i],[weapons.length-1,2,2][i])&&h.owned[i].includes(id))
  })
  check(!h.pending||numbers(h.pending,'t')&&typeof h.pending.heavy==='boolean')
  check(Array.isArray(h.regions)&&h.regions.length===realms.length)
  if(h.role!==undefined){
    check(integer(h.role,7)&&integer(h.dye,5)&&integer(h.helm,2)&&typeof h.name==='string'&&h.name.length<=18)
  }
  if(h.trails!==undefined){
    check(integer(h.seed,2147483647)&&list(h.trophies,7)&&(!('charm' in h)||integer(h.charm,7)))
    check(h.trails&&typeof h.trails==='object'&&!Array.isArray(h.trails))
    for(const [k,v] of Object.entries(h.trails)){
      check(/^[0-5]-[0-7]-[0-2]$/.test(k)&&list(v.marks,19)&&Array.isArray(v.items))
    }
  }
  if(h.trip){
    check(integer(h.trip.i,7)&&integer(h.trip.d,depths(h.trip.i)-1)&&integer(h.returnFire,2))
    check(h.trails[s.zone+'-'+h.trip.i+'-'+h.trip.d])
  }
  for(const r of [...h.regions,...Object.values(h.trails||{})]){
    check(typeof r.won==='boolean'&&list(r.seals,19)&&list(r.lit,2))
    check(r.taken===undefined||Array.isArray(r.taken)&&r.taken.every(v=>typeof v==='string'))
    if(r.items!==null)check(Array.isArray(r.items)&&r.items.every(a=>position(a)&&
      integer(a.item,30)&&(a.item>=1&&a.item<=10||a.item>=25)))
  }
  check(Array.isArray(h.regions[s.zone].items))
  check(s.drop===null||position(s.drop)&&integer(s.drop.zone,5)&&integer(s.drop.runes))
  check(Array.isArray(s.enemies)&&s.enemies.length>0&&s.enemies.length<150)
  for(const a of s.enemies){
    check(position(a)&&numbers(a,'hx hy hp max dir timer swing flash frozen step')&&a.max>0)
    check(['soldier','hound','archer','brute','lancer','mage','guard','boss'].includes(a.kind))
    check(['patrol','chase','wind','recover'].includes(a.state))
    if(a.boss)check(integer(a.phase,3)&&a.phase>=1)
    if(a.rival)check(h.trip&&a.boss&&integer(a.rival.form,5)&&typeof a.rival.name==='string'&&
      Array.isArray(a.rival.moves)&&a.rival.moves.length===4&&a.rival.moves.every(m=>['rush','lance','sweep','orbit','fan','rain','nova','blink'].includes(m)))
    if(a.state==='wind')check(numbers(a,'range half wind')&&a.range>0&&a.wind>0)
  }
  check(Array.isArray(s.shots)&&s.shots.every(a=>numbers(a,'x y dir speed power t')))
  check(Array.isArray(s.zones)&&s.zones.every(a=>numbers(a,'x y r t max')&&a.r>0&&a.max>0&&
    (a.friendly||numbers(a,'power'))))
  return s
}

function saveSummary(s){
  const h=s.p
  const place=h.trip?roadNames[s.zone][h.trip.i]+' · Depth '+(h.trip.d+1):realms[s.zone][0]
  return (h.role===undefined?'':callings[h.role][0]+' · ')+place+' · Level '+(1+h.v+h.e+h.s+h.m)+' · '+h.runes+' runes · '+h.regions.filter(r=>r.won).length+'/6 crowns'
}

function makeFile(journey,n){
  const stamp=new Date().toISOString()
  const data=JSON.stringify({game:'Ashen Vow',version:2,exportedAt:stamp,journey})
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

function storageWarning(back){
  dialog('Could not save','<p>Free up browser storage before switching heroes. Your current journey is still open.</p>',[['Back',back]])
}

function saveMenu(back){
  if(p)save()
  dialog('Character slots','<div id="slots"></div>',[['Back',back]])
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
  if(p)save()
  if(!canSave){storageWarning(back);return false}
  try{
    if(write){
      const old=readSlot(n)
      if(old)localStorage.setItem(backupKey(n),JSON.stringify(old))
      // Keep a null marker to suppress the pre-Crownbound fallback after clearing.
      localStorage.setItem(slotKey(n),JSON.stringify(data))
    }
    localStorage.setItem(activeKey,String(n))
  }catch{storageWarning(back);return false}
  activeSlot=n;saved=data;p=null;fx=[];shots=[];zones=[];notice='';expiry=0;saveTimer=0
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
      try{
        if(p)save()
        if(!canSave)return storageWarning(again)
        localStorage.setItem(backupKey(n),JSON.stringify(data))
        localStorage.setItem(slotKey(n),'null')
      }catch{return storageWarning(again)}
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
    if(!chosen)return
    try{
      if(chosen.size>4*1024*1024)throw Error()
      const doc=JSON.parse(await chosen.text())
      if($('card').firstChild!==menu)return
      if(doc.game!=='Ashen Vow'||![1,2].includes(doc.version))throw Error()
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
