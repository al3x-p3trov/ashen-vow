// Class, appearance and gift are locked only when the player starts the journey.
const callings=[
['Vanguard',0,1,0,3,1,1,0,'Blocking costs 35% less stamina.'],
['Spellweaver',10,0,0,0,0,0,5,'Spells consume 20% less focus.'],
['Ranger',6,0,0,1,3,1,0,'Bows deal 22% more damage.'],
['Duelist',3,0,0,0,3,2,0,'Roll for 14 stamina.'],
['Reaver',9,0,2,1,0,4,0,'Gain 5 HP for every kill.'],
['Frost herald',1,2,1,1,1,0,3,'Freeze lasts twice as long.'],
['Oathbreaker',5,0,2,2,0,2,1,'Deal 30% more damage below half HP.'],
['Wanderer',7,0,0,1,2,1,1,'Gain 30% more runes on kills.']]
const dyes=['#ca3b32','#508bd4','#9470dd','#3a996a','#e49c37','#d5d4ce']
const gifts=['Two golden seeds','Five forge ore','250 runes','One extra flask']
const arts=[
  ['Citadel','Become invulnerable for two seconds.'],
  ['Comet','Fire six seeking stars and refill a quarter of your focus.'],
  ['Volley','Loose a wide fan of nine arrows.'],
  ['Riposte','Refill stamina and cut all foes within reach.'],
  ['Harvest','Drain nearby enemies to heal.'],
  ['Winter','Freeze the battlefield and shatter nearby foes.'],
  ['Blood oath','Spend health for a devastating close strike.'],
  ['Second wind','Recover health, stamina and focus.']]
function classArt(){
  if(mode!=='play'||p.lock>0)return
  if(p.role===undefined){heroSheet();return}
  if(p.cooldown>0){say('Skill ready in '+Math.ceil(p.cooldown)+'s',.8);return}
  if(runBattleVow())return
  const targets=enemies.filter(a=>a.hp>0&&!inactive(a)&&D(a,p)<240&&sight(a,p)).sort((a,b)=>D(a,p)-D(b,p))
  const role=p.role,reach=[0,240,240,92,106,135,80,0][role]
  if(reach&&(!targets.length||D(targets[0],p)>reach)){say('No enemy in range',.8);return}
  p.riding=false;p.cooldown=(crafted(11)?15:18)*(hasCharm(13)?.75:1);p.lock=.32;p.action='art'
  if(targets.length)p.dir=angle(p,targets[0])
  tone(240,.6,'triangle',900);burst(p,dyes[p.dye]);say(arts[role][0],1)
  if(role===0)p.immune=2
  if(role===1||role===2){
    if(role===1)p.mp=Math.min(mp(),p.mp+mp()*.25)
    let n=role===1?6:9
    volley(p.dir,n,.18,role===1?spellPower()*1.12:damage(6)*1.74,240,role===1?1:0)
    return
  }
  if(role===3||role===7)p.sp=sp()
  if(role===7){p.hp=Math.min(hp(),p.hp+Math.round(hp()*.32));p.mp=mp();return}
  if(role===6)p.hp=Math.max(1,p.hp-Math.ceil(hp()*.18))
  if(!reach)return
  zones.push({x:p.x,y:p.y,r:reach,t:.34,max:.34,friendly:true})
  for(let a of targets){
    if(D(p,a)>reach||mode!=='play')break
    if(role===5)chill(a,a.boss?.85:2.6)
    if(role===4)p.hp=Math.min(hp(),p.hp+Math.ceil(hp()*.08))
    hurt(a,role===6?damage(5)*4.5:role===5?spellPower()*2.15:role===3?damage(3)*4.7:damage(9)*1.8,true)
  }
}
let draft
function createHero(legacy=false,slot=activeSlot,cancel=()=>show('home')){
  draft={name:'',role:0,dye:0,helm:0,gift:0,legacy,slot,cancel}
  appearance()
}
function creationStep(n){
  return '<div class="steps"><span>ASHEN VOW</span><i>' + ['I · Appearance','II · Calling','III · Gift'][n]+'</i><span class="offlineBadge"></span></div>'
}
function appearance(){
  const returning=draft.legacy,slot=draft.slot
  let opts=[['Cancel',returning?pause:draft.cancel]]
  if(!returning)opts.push(['Saves',()=>saveMenu(appearance)])
  opts.push(['Choose class',chooseRole])
  dialog('Create your exile',creationStep(0)+'<div class="tailor">'+
    '<canvas id="portrait" width="116" height="96"></canvas><div class="identity"><label for="heroName">NAME · SLOT '+slot+'</label>'+
    '<input id="heroName" maxlength="18" placeholder="Name your exile" aria-label="Hero name" autocomplete="off" spellcheck="false" enterkeyhint="done">'+
    '<div class="wardrobe"><button id="cloak"></button><button id="helm"></button></div></div></div>',opts)
  let input=$('heroName');input.value=draft.name
  input.oninput=()=>draft.name=input.value
  input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();input.blur()}}
  $('cloak').onclick=()=>{draft.dye=(draft.dye+1)%dyes.length;portrait();tone(392,.14)}
  $('helm').onclick=()=>{draft.helm=(draft.helm+1)%3;portrait();tone(442,.14)}
  portrait()
}
function portrait(){
  const c=$('portrait'),g=c.getContext('2d',{alpha:false}),R=seed(1731)
  paintInto(g,()=>{
    rect(0,0,116,96,'#14121e')
    glow(58,52,61,'#bf5c39')
    for(let i=0;i<80;i++)rect(R()*116,R()*96,1,1,'#ffecbe77')
    ctx.strokeStyle='#e7b16180';ctx.lineWidth=.6
    for(let r of [33,36,49]){ctx.beginPath();ctx.arc(57,49,r,0,Math.PI*2);ctx.stroke()}
    for(let i=0;i<12;i++){
      const t=i*Math.PI/6,x=57+Math.cos(t)*36,y=49+Math.sin(t)*36
      poly('#ffdf9a',x-1,y,x,y-2,x+1,y,x,y+2)
    }
    for(let i=0;i<3;i++){rect(22-i*6,80+4*i,72+i*12,6,'#251e2b');rect(22-i*6,80+4*i,72+i*12,1,'#ad7458')}
    for(let x of [16,100]){
      rect(x-2,63,4,19,'#41232d');rect(x-5,64,10,3,'#c8955f')
      glow(x,60,15,'#ff812ac7');poly('#ffa64c',x-3,62,x-1,58,x+2,49,x+4,62)
      rect(x,58,2,6,'#ffe9a7')
    }
    ctx.save();ctx.translate(56,81);ctx.scale(1.86,1.86)
    knight({x:0,y:0,dir:0,preview:true},true);ctx.restore()
  })
  if($('cloak')){
    $('cloak').innerHTML='<i style="background:'+dyes[draft.dye]+'"></i>Cloak ›'
    $('helm').textContent=['Plume','Hood','Horns'][draft.helm]+' ›'
    $('helm').setAttribute('aria-label','Change helm')
  }
}
function chooseRole(){
  let [n,w,b,s,v,e,a,m,perk]=callings[draft.role]
  dialog('Choose class · '+n,creationStep(1)+'<div id="classes"></div>'+
    '<div class="classPreview"><canvas id="portrait" width="116" height="96"></canvas><div>'+
    '<p class="kit">'+weapons[w][0]+'　·　'+shields[b]+'　·　'+spells[s]+'</p>'+
    '<p>Vigor +'+v+'　Endurance +'+e+'　Strength +'+a+'　Mind +'+m+'</p><p>'+perk+
    ' <b>'+arts[draft.role][0]+'</b> · '+arts[draft.role][1]+'</p></div></div>',[['Back',appearance],['Choose keepsake',keepsake]])
  callings.forEach(([name],i)=>{
    let b=document.createElement('button');b.textContent=name;b.classList.toggle('selected',draft.role===i)
    b.setAttribute('aria-pressed',String(draft.role===i))
    b.onclick=()=>{draft.role=i;tone(320+i*32);chooseRole()};$('classes').append(b)
  })
  portrait()
}
function keepsake(){
  const about=['Spend seeds at flames to carry more flasks or improve healing.','Use ore and runes at a flame to upgrade a weapon.','A small fortune for your first level or forge. Recover it if you fall.','Carry an extra heal from the first minute of your journey.']
  dialog('A parting gift',creationStep(2)+'<p>'+callings[draft.role][0]+' · Choose one starting item.</p><div id="gifts"></div><p>'+about[draft.gift]+'</p><p>'+(draft.legacy?'Your current gear, world and stats carry over.':'Your journey will start in slot '+draft.slot+'.')+'</p>',[['Back',chooseRole],[draft.legacy?'Take oath':'Begin journey',beginHero]])
  gifts.forEach((name,i)=>{
    let b=document.createElement('button');b.textContent=name;b.classList.toggle('selected',draft.gift===i)
    b.setAttribute('aria-pressed',String(draft.gift===i))
    b.onclick=()=>{draft.gift=i;tone(420+i*47);keepsake()};$('gifts').append(b)
  })
}
function beginHero(){
  if(!draft.legacy){
    if(canSave&&readSlot(draft.slot))return dialog('Slot already in use','<p>Choose an empty slot to create a new hero.</p>',[['Back',draft.cancel]])
    if(!selectSlot(draft.slot,null,draft.cancel))return
    p=character();drop=null
  }
  prepareHero();prepareCampaign()
  let [n,w,b,s,v,e,a,m]=callings[draft.role]
  Object.assign(p,{role:draft.role,dye:draft.dye,helm:draft.helm,name:draft.name.trim()||'Exile',weapon:w,shield:b,spell:s})
  p.v+=v;p.e+=e;p.s+=a;p.m+=m
  ;[w,b,s].forEach((k,i)=>{if(!p.owned[i].includes(k))p.owned[i].push(k)})
  if(draft.gift===0)p.seeds+=2
  if(draft.gift===1)p.ore+=5
  if(draft.gift===2)p.runes+=250
  if(draft.gift===3){if(p.capacity<10){p.capacity++;p.flasks++}else p.seeds+=5}
  if(draft.legacy){p.pending=null;save();play();say(n+' · '+callings[p.role][8],3)}
  else enter(0)
  draft=null
}
function heroSheet(){
  if(p.role===undefined)return createHero(true)
  prepareVows();prepareSpirits()
  const equipped=p.charms.length?p.charms.map(i=>trophyNames[i]).join(', '):'No charms'
  const vowTitle=p.vow?battleVows[p.vow][0]:arts[p.role][0]
  dialog(callings[p.role][0],'<p id="identity"></p><p>Vigor '+p.v+'　Endurance '+p.e+'　Strength '+p.s+'　Mind '+p.m+'</p>'+
    '<p><b>'+vowTitle+'</b> · '+vestments[p.armor||0][0]+' ('+loadName()+') · '+spiritEchoes[p.spirit||0][0]+'</p>'+
    '<p>'+gear()[0]+' +'+p.up[p.weapon]+' ('+affinities[weaponAffinity()][0]+') · '+damage()+' dmg · '+equipped+'</p>'+
    '<p>'+duration(p.seconds)+' played · '+p.defeated+' foes · '+p.deaths+' deaths</p>',
    [['Charms ('+p.charms.length+'/'+charmSlots()+')',()=>charms()],['Vows',()=>vowsMenu()],['Vestments',()=>armorMenu()],['Spirits & Crowns',()=>spiritsMenu()],['Rebirth',()=>rebirthMenu()],['Records',records],['Back',pause]])
  $('identity').textContent=p.name+' · Slot '+activeSlot+' · Level '+(1+p.v+p.e+p.s+p.m)
}
function records(){
  let count=Object.values(p.trails).filter(r=>r.won).length
  dialog('Journey record','<p>'+duration(p.seconds)+' of play · World '+p.seed.toString(16).toUpperCase()+'</p>'+
    '<p>'+crowns()+'/6 crowns · '+storyCount()+'/'+storyFloors+' story locations</p>'+
    '<p>'+(count-storyCount())+' optional locations · '+p.allies.length+'/18 meetings</p>'+
    '<p>'+p.notes.length+'/24 field notes · '+p.readings.length+'/'+chapterCount+' recordings</p>'+
    '<p>'+p.owned[0].length+'/'+weapons.length+' weapons · '+p.trophies.length+'/'+trophyNames.length+' charms · '+p.chests+' caches</p>',
    [['Achievements',()=>achievements()],['Back',heroSheet]])
}
const charmsList=['+35 health','+25 stamina','+30 focus','12% weapon bonus','18% spell bonus','Fast stamina recovery','Flasks refill focus','10% damage reduction']
function charms(page=0){
  prepareVows()
  let pages=Math.ceil(charmsList.length/5),cap=charmSlots()
  let selected=p.charms.length?p.charms.map(i=>trophyNames[i]).join(' · '):'No charms equipped'
  dialog('Charms · '+p.charms.length+'/'+cap+' pouches ('+p.trophies.length+'/'+charmsList.length+')','<p>'+selected+'</p><div id="trinkets"></div>',[
    ['‹',()=>charms((page+pages-1)%pages)],['Page '+(page+1)+'/'+pages+' ›',()=>charms((page+1)%pages)],['Back',heroSheet]])
  charmsList.forEach((effect,id)=>{
    if(Math.floor(id/5)!==page)return
    let b=document.createElement('button'),own=p.trophies.includes(id),on=hasCharm(id)
    b.textContent=own?(on?'✦ ':'')+trophyNames[id]+' · '+effect:id<8?'Unknown hunt reward':'Unknown pattern'
    b.disabled=!own;b.onclick=()=>{
      if(on)p.charms=p.charms.filter(x=>x!==id)
      else{
        if(p.charms.length>=cap)p.charms.shift()
        p.charms.push(id)
      }
      if(p.charms.length)p.charm=p.charms[0];else delete p.charm
      p.hp=Math.min(p.hp,hp());p.mp=Math.min(p.mp,mp());p.sp=Math.min(p.sp,sp())
      save();charms(page)
    }
    $('trinkets').append(b)
  })
}
function prepareCampaign(){
  prepareIsles()
  p.seed??=1+Math.floor(Math.random()*2147483645)
  p.trails??={};p.trophies??=[];p.trip??=null
  migrateBooks()
  prepareVows()
  prepareSpirits()
  if(typeof prepareSanctuary==='function')prepareSanctuary()
}
function ride(){
  if(mode!=='play')return
  if(p.riding){p.riding=false;return}
  if(p.lock||enemies.some(a=>a.hp>0&&D(a,p)<108&&!inactive(a))){say('Move clear of enemies to ride');return}
  p.riding=true;say('Riding · Combat dismounts you')
}
function mount(a){
  let x=a.x,y=a.y,d=Math.cos(a.dir)<0?-1:1
  ctx.save();ctx.translate(x,y);ctx.scale(d,1)
  shadow(0,1,18)
  for(let i of [-1,1]){
    let k=i*(a.moving?Math.sin(time*21)*4:0)
    poly('#38202b',i*11,-10,i*10+k,1,i*10+k+4,1,i*11+3,-10)
  }
  poly('#754533',-14,-14,9,-14,13,-24,23,-19,21,-14,16,-14,13,-6,-12,-6,-15,-11,-22,-3,-19,-14)
  rect(16,-20,2,2,'#ffec92');rect(-9,-12,16,6,'#ad7546');ctx.restore()
}

// A route is identified by its realm, road and depth. Generate only the active map.
const roadNames=[
 ['Pyre gaol','Salt archive','Black Kiln','Smokehouse','Bone orchard','Scoria pit','Red cistern','Widow’s toll'],
 ['Silt vault','Tidal organ','Sunken nave','Gull tomb','Choir stalls','Floodgate','Pilgrim wreck','Drowned steps'],
 ['Root prison','Hollow crown','Silk grove','Buried hive','Red canopy','Fox shrine','Wild court','Grafting yard'],
 ['Prism cells','Memory mill','Silver waste','Lens tower','Lost gallery','Violet rift','Silent hall','Afterimage'],
 ['Chain foundry','Clockwork crypt','Siege works','Coal tunnel','War chapel','Brass gate','Bolt factory','Titan forge'],
 ['Moon bastille','Last observatory','Black horizon','Starwell','Empty house','Dark choir','Dust temple','Sundown']]
const witnesses=[
 ['Free the baker who counted seven crowns.','Find the ledger of those sold to the pyre.'],
 ['Find the novice who survived the flood.','Silence the organ that keeps the choir beneath the waves.'],
 ['Cut the roots that bind the bellmaker.','Find the seed of the first briar.'],
 ['Rescue the pupil who saw the dawn.','Steal back the memory of the king’s daughter.'],
 ['Break the irons of the last smith.','Stop the clock that moves the executioner.'],
 ['Free the last keeper of morning.','Turn the lens toward the missing sun.']]
const testimonies=[
 ['The baker unfolds a flour sack. Inside is a tiny crown, far too small for a king.','Every name is crossed out except one. Beside it a child has drawn a rising sun.'],
 ['The novice coughs up a brass tooth. It fits the lock on the choir loft.','The last chord fades. A hundred little boats drift to the surface, each carrying a candle.'],
 ['The bellmaker whispers that his instruments can wake the dead. He asks you not to play them together.','The seed splits in your palm. A girl’s voice asks why her father won’t let the night end.'],
 ['The pupil turns a mirror to the wall. He has aged fifty years since his last sunrise.','She did not die in the fire. The king put the whole world to sleep to keep her from leaving.'],
 ['The smith points to a hairline crack in the sky. “That is where I drove the first nail.”','Every hand on every dial moves at once. In the distance the executioner screams.'],
 ['The keeper has no eyes. Still, she turns to face the east. “You brought the morning with you.”','In the lens you see a cottage, a child and a door left open. It is time to wake the king.']]
const trailKey=(i,d)=>zone+'-'+i+'-'+d,depths=(i,z=zone)=>i===9?1:i<2?volumes(i,z)*3:i===8?3:2
const trip=()=>p?.trip
function sameDrop(){return drop&&drop.zone===zone&&(drop.road||'')===(trip()?trailKey(trip().i,trip().d):'')}
const cleared=i=>!!p.trails[trailKey(i,depths(i)-1)]?.won||i<2&&p.honours?.includes(zone*2+i)
const storyReady=()=>cleared(0)&&cleared(1)
const pathSeed=()=>trip()?p.seed+zone*12823+trip().i*719+trip().d*2377:0
const trailTitle=()=>bookTitle()+' · '+(typeof floorLabel==='function'?floorLabel(trip().i,trip().d):(trip().d+1)+'/'+depths(trip().i))
const finalDepth=()=>trip().d===depths(trip().i)-1
function routeBoard(back=pause,tab=0){
  if(trip())return trailMenu()
  let opts=[]
  for(let i=tab?2:0;i<(tab?8:2);i++){
    let locked=i>=5&&!cleared(i-3),r=roadNames[zone][i]
    let progress=0
    while(progress<depths(i)&&p.trails[trailKey(i,progress)]?.won)progress++
    opts.push([(locked?'◇ ':cleared(i)?'✓ ':'')+r+' '+progress+'/'+depths(i),()=>routeDetail(i,back,tab)])
  }
  dialog(realms[zone][0]+' · '+(tab?'Hunts':'Story roads'),'<p>'+(tab?'Defeat the first three rivals to open their paired strongholds.':'Complete both roads and defeat the two overworld wardens to open the northern arena.')+'</p>',[...opts,['Travellers',()=>companions(()=>routeBoard(back,tab))],['Islands',()=>islandEntry(()=>routeBoard(back,tab))],[tab?'Story roads':'Optional hunts',()=>routeBoard(back,1-tab)],['Back',back]])
}
function routeDetail(i,back,tab){
  if(i<2)return roadChapters(i,back,tab)
  let lock=i>=5&&!cleared(i-3),text=lock?'Sealed until you clear '+roadNames[zone][i-3]+'.':tab?'Hunt '+rival(i).name+'. Earn a permanent charm and a cache of ore.':cleared(i)?testimonies[zone][i]:witnesses[zone][i]
  let opts=[]
  if(!lock)for(let d=0;d<depths(i);d++){
    let k=trailKey(i,d)
    opts.push([(p.trails[k]?.won?'✓ ':'')+'Depth '+(d+1),()=>markSite(i,()=>routeDetail(i,back,tab)),d>0&&!p.trails[trailKey(i,d-1)]?.won])
  }
  dialog(roadNames[zone][i],'<p>'+text+'</p><p>Find the stronghold in the realm and go in. Each depth has its own checkpoint.</p>',[...opts,['Back',()=>routeBoard(back,tab)]])
}
function goTrail(i,d){
  if(!trip())p.returnFire=fire
  p.trip={i,d};p.riding=false
  p.trails[trailKey(i,d)]??={...region(),marks:[],weave:(i<2||i>=10)?1:0}
  fire=current().lastFire??0
  build();refill();play();say(trailTitle()+' · '+trialObjective(),4)
}
function leaveTrail(){
  p.trip=null;fire=p.returnFire||0;build();refill();if(typeof returnToSite==='function')returnToSite();play();say(realms[zone][0])
}
function trailMenu(){
  let {i,d}=trip(),opts=[]
  if(current().won&&!finalDepth())opts.push(['Descend',()=>goTrail(i,nextFloor(i))])
  dialog(trailTitle(),'<p>'+trialObjective()+'</p><p>Returning restores flasks and resets ordinary enemies. Completed objectives stay cleared.</p>',[...opts,['Return to realm',leaveTrail],['Resume',play]])
}
function rival(i){
  if(i>=8)return islandRival()
  let R=seed(p.seed+zone*33839+i*9217),pick=a=>a[Math.floor(R()*a.length)]
  const body=['Ash knight','Tide priest','Thorn beast','Seer','Colossus','Fallen king']
  let form=pick([0,1,2,3,4,5]),trait=pick(['Tempest','Bloodbound','Frost','Ruin','Hollow','Vengeful'])
  let moves=[pick(['rush','lance','sweep']),pick(['orbit','fan','rain']),pick(['nova','rush','blink']),pick(['lance','sweep','rain'])]
  return {form,trait,moves,name:pick(['Oris','Vael','Mora','Aster','Iris','Serac','Ossa','Rei','Fenn','Cor','Ivo','Vess'])+' the '+trait+' '+body[form]}
}
function trialType(){return (trip().i+trip().d+zone)%4}
function trialSites(){
  if(expedition())return floorPlan.sites
  if(trip().i===9)return []
  let ids=[0,1,3,4,5,6,8,9,10,11,13,14,15,16,18,19],R=seed(pathSeed()+9901)
  for(let i=ids.length-1;i>0;i--){let j=Math.floor(R()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
  return ids.slice(0,isles()?5:trialType()===2?4:3)
}
function trialObjective(){
  if(current().won)return finalDepth()?'Road cleared · Return via Roads':'Depth cleared · Descend via Roads'
  if(expedition()&&missionLocked())return missionPrompt()
  if(trialLocked())return ['Defeat the sentinels','Light the beacons in order','Clear the marked rooms','Recover the lost pages'][trialType()]+' · '+current().marks.length+'/'+trialSites().length
  return hasBoss()?'Slay the rival in the north':'Reach the north stair'
}
function trialLocked(){return trip()&&(expedition()?missionLocked():!current().won&&current().marks.length<trialSites().length)}
function trialSpawn(spawn,R,types){
  if(expedition())return spawnExpedition(spawn,R,types)
  let sites=trialSites(),r=current(),{i}=trip()
  nodes.forEach(({x,y},id)=>{
    if(id===20){
      if(hasBoss()&&!r.won){
        spawn(id,'boss',x,y)
        let a=enemies.at(-1),v=rival(i)
        a.rival=v;a.max=a.hp=rivalHealth(i,trip().d);a.phase=1
      }
      return
    }
    if(fires.some(a=>a.i===id))return
    let marked=sites.includes(id)
    if(marked&&r.marks.includes(id))return
    let count=marked?3:1+Math.floor(R()*3)
    for(let n=0;n<count;n++){
      let elite=marked&&trialType()===0&&n===0
      spawn(id,elite?'guard':types[Math.floor(R()*types.length)],x+[0,76,-76][n],y,elite)
      let a=enemies.at(-1)
      a.max=a.hp=Math.round(a.hp*floorScale(i,trip().d))
    }
  })
  r.items??=sites.map((id,j)=>({x:nodes[id].x,y:nodes[id].y+65,item:j%2?10:9}))
  loot=r.items;finds=[]
}
function trialTick(dt=1/90){
  if(expedition())return missionTick(dt)
  let r=current()
  if(r.won)return
  let sites=trialSites(),t=trialType()
  for(let i of sites){
    if(r.marks.includes(i))continue
    let near=D(p,nodes[i])<24
    if(t===0?enemies.some(a=>a.i===i&&a.ward&&a.hp>0):t===2?enemies.some(a=>a.i===i&&a.hp>0):!near)continue
    if(t===1&&sites[r.marks.length]!==i){say('Find beacon '+(r.marks.length+1)+' first',.6);continue}
    r.marks.push(i);tone(570,.5);say(trialObjective());save()
  }
  if(!trialLocked()&&!hasBoss()&&D(p,nodes[20])<38)finishTrial()
}
function finishTrial(){
  let {i,d}=trip(),end=finalDepth(),prize=hasBoss()?600+zone*240:160+zone*65
  if(current().won)return
  current().won=true;if(typeof foldFloors==='function')foldFloors();p.runes+=prize;p.ore+=hasBoss()?5:1;shots=[];zones=[];p.pending=null
  let desc=end?testimonies[zone][i]:'The way down is open.'
  if(isStory()&&!end){
    const nd=nextFloor(i),next=chronicle[zone][i][Math.floor(nd/3)]
    desc=hasBoss()?chapter()[3]+' fell. '+next[5]:'Continue to '+next[nd%3]+'. '+chapter()[5]
  }
  if(i===9){
    desc='The seventh voice was your own. The sea returns every missing boat. Your flask now restores all focus and health.'
  }else if(i===8){
    desc=letters[zone][d]+(end?' · Bells '+bells()+'/6':'')
    p.stock[zone]+=6
  }else if(isErrand()){
    desc=end?errandStory(i-10)[3]:errandStory(i-10)[2]
    if(end){p.ore+=8;p.stock[zone]+=12;desc+=' · 8 ore, 12 '+material[zone]+'</p>'+keepsakeReward(i-10)+'<p>'}
  }else if(end&&i>=2){
    let id=(i+zone*3+p.seed)%8
    if(!p.trophies.includes(id)){p.trophies.push(id);desc='New charm · '+charmsList[id]}
    else {p.ore+=5;desc='Duplicate charm · +5 extra ore'}
  }
  save()
  dialog(trailTitle(),'<p>'+desc+'</p><p>+'+prize+' runes</p>',[end?['Return to realm',leaveTrail]:['Descend',()=>goTrail(i,nextFloor(i))],['Explore',play]])
}
function drawTrial(){
  if(expedition())return drawMission()
  trialSites().forEach((i,j)=>{
    if(current().marks.includes(i))return
    let {x,y}=nodes[i];glow(x,y,38,'#ffb83b77')
    label(trialType()===1?String(j+1):'◆',x,y+5,18,'#ffda88')
  })
  if(!hasBoss()&&!current().won)label('▼ DESCEND',900,212,14)
}
