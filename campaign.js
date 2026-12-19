// Class, appearance and gift are locked only when the player starts the journey.
const callings=[
['Vanguard',0,1,0,3,1,1,0,'Blocking costs half stamina.'],
['Spellweaver',10,0,0,0,0,0,5,'Spells consume 30% less focus.'],
['Ranger',6,0,0,1,3,1,0,'Arrows deal 35% more damage.'],
['Duelist',3,0,0,0,3,2,0,'Roll for 14 stamina.'],
['Reaver',9,0,2,1,0,4,0,'Gain 8 HP for every kill.'],
['Frost herald',1,2,1,1,1,0,3,'Freeze lasts twice as long.'],
['Oathbreaker',5,0,2,2,0,2,1,'Deal 50% more damage below half HP.'],
['Wanderer',7,0,0,1,2,1,1,'Gain 30% more runes on kills.']]
const dyes=['#ca3b32','#508bd4','#9470dd','#3a996a','#e49c37','#d5d4ce']
const gifts=['Two golden seeds','Five forge ore','250 runes','One extra flask']
const arts=[
  ['Citadel','Become invulnerable for two seconds.'],
  ['Comet','Fire six seeking stars and restore focus.'],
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
  const targets=enemies.filter(a=>a.hp>0&&!inactive(a)&&D(a,p)<240&&sight(a,p)).sort((a,b)=>D(a,p)-D(b,p))
  const role=p.role,reach=[0,240,240,92,106,135,80,0][role]
  if(reach&&(!targets.length||D(targets[0],p)>reach)){say('No enemy in range',.8);return}
  p.riding=false;p.cooldown=18;p.lock=.32;p.action='art'
  if(targets.length)p.dir=angle(p,targets[0])
  tone(240,.6,'triangle',900);burst(p,dyes[p.dye]);say(arts[role][0],1)
  if(role===0)p.immune=2
  if(role===1||role===2){
    if(role===1)p.mp=mp()
    let n=role===1?6:9
    for(let i=0;i<n;i++)shoot(p,p.dir+(i-(n-1)/2)*.18,role===1?47+p.m*8:damage()*1.45,220,role===1?1:0)
    return
  }
  if(role===3||role===7)p.sp=sp()
  if(role===7){p.hp=Math.min(hp(),p.hp+Math.round(hp()*.32));p.mp=mp();return}
  if(role===6)p.hp=Math.max(1,p.hp-Math.ceil(hp()*.18))
  if(!reach)return
  zones.push({x:p.x,y:p.y,r:reach,t:.34,max:.34,friendly:true})
  for(let a of targets){
    if(D(p,a)>reach||mode!=='play')break
    if(role===5)a.frozen=a.boss?1.2:3.5
    if(role===4)p.hp=Math.min(hp(),p.hp+Math.ceil(hp()*.13))
    hurt(a,role===6?damage()*5:role===5?125+p.m*15:damage()*2.6,true)
  }
}
let draft
function createHero(legacy=false,slot=activeSlot,cancel=()=>show('home')){
  draft={name:'',role:0,dye:0,helm:0,gift:0,legacy,slot,cancel}
  appearance()
}
function appearance(){
  dialog('Create your exile','<div class="tailor"><canvas id="portrait" width="72" height="64"></canvas><div><input id="heroName" maxlength="18" placeholder="Name your exile" aria-label="Hero name"><br><button id="cloak">Cloak ›</button><button id="helm">Helm ›</button></div></div>',[
    ['Cancel',draft.legacy?pause:draft.cancel],['Choose class',chooseRole]])
  let input=$('heroName');input.value=draft.name
  input.oninput=()=>draft.name=input.value
  $('cloak').onclick=()=>{draft.dye=(draft.dye+1)%dyes.length;portrait()}
  $('helm').onclick=()=>{draft.helm=(draft.helm+1)%3;portrait()}
  portrait()
}
function portrait(){
  const c=$('portrait'),g=c.getContext('2d')
  g.clearRect(0,0,72,64)
  let prior=ctx.getImageData(0,0,72,64);rect(0,0,72,64,'#15121d');glow(36,31,34,'#864332');ctx.save();ctx.translate(36,53);knight({x:0,y:0,dir:0,preview:true},true);ctx.restore()
  g.drawImage(canvas,0,0,72,64,0,0,72,64);ctx.putImageData(prior,0,0)
}
function chooseRole(){
  let [n,w,b,s,v,e,a,m,perk]=callings[draft.role]
  dialog('Choose class · '+n,'<div id="classes"></div><p>'+weapons[w][0]+' · '+shields[b]+' · '+spells[s]+'</p><p>Vigor +'+v+'　Endurance +'+e+'　Strength +'+a+'　Mind +'+m+'</p><p>'+perk+'<br>'+arts[draft.role].join(' · ')+'</p>',[['Back',appearance],['Choose keepsake',keepsake]])
  callings.forEach(([name],i)=>{
    let b=document.createElement('button');b.textContent=name;b.classList.toggle('selected',draft.role===i)
    b.onclick=()=>{draft.role=i;chooseRole()};$('classes').append(b)
  })
}
function keepsake(){
  dialog('A parting gift','<p>'+callings[draft.role][0]+' · Choose one starting item.</p><div id="gifts"></div><p>'+(draft.legacy?'Your current gear, world and stats carry over.':'Your journey will start in slot '+draft.slot+'.')+'</p>',[['Back',chooseRole],[draft.legacy?'Take oath':'Begin journey',beginHero]])
  gifts.forEach((name,i)=>{
    let b=document.createElement('button');b.textContent=name;b.classList.toggle('selected',draft.gift===i)
    b.onclick=()=>{draft.gift=i;keepsake()};$('gifts').append(b)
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
  dialog(callings[p.role][0],'<p id="identity"></p><p>'+callings[p.role][8]+'</p><p>'+arts[p.role].join(' · ')+' (B)</p><p>'+Object.values(p.trails).filter(t=>t.won).length+' depths cleared · '+p.trophies.length+' charms</p>',[['Charms',charms],['Back',pause]])
  $('identity').textContent=p.name+' · Journey '+p.seed.toString(16).toUpperCase()
}
const charmsList=['+35 health','+25 stamina','+30 focus','15% melee bonus','25% spell bonus','Fast stamina recovery','Flasks refill focus','10% damage reduction']
function charms(){
  dialog('Charms','<p>Equip one trophy from an optional hunt.</p>',[...charmsList.map((n,i)=>[(p.charm===i?'✦ ':'')+(p.trophies.includes(i)?n:'Unknown'),()=>{p.charm=i;save();charms()},!p.trophies.includes(i)]),['Back',heroSheet]])
}
function prepareCampaign(){
  p.seed??=1+Math.floor(Math.random()*2147483645)
  p.trails??={};p.trophies??=[];p.trip??=null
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
const trailKey=(i,d)=>zone+'-'+i+'-'+d,depths=i=>i<2?3:2
const trip=()=>p?.trip
function sameDrop(){return drop&&drop.zone===zone&&(drop.road||'')===(trip()?trailKey(trip().i,trip().d):'')}
const cleared=i=>!!p.trails[trailKey(i,depths(i)-1)]?.won
const storyReady=()=>cleared(0)&&cleared(1)
const pathSeed=()=>trip()?p.seed+zone*12823+trip().i*719+trip().d*2377:0
const trailTitle=()=>roadNames[zone][trip().i]+' · '+(trip().d+1)+'/'+depths(trip().i)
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
  dialog(realms[zone][0]+' · '+(tab?'Hunts':'Story roads'),'<p>'+(tab?'Defeat the first three rivals to open their paired strongholds.':'Complete both roads and defeat the two overworld wardens to open the northern arena.')+'</p>',[...opts,[tab?'Story roads':'Optional hunts',()=>routeBoard(back,1-tab)],['Back',back]])
}
function routeDetail(i,back,tab){
  let lock=i>=5&&!cleared(i-3),text=lock?'Sealed until you clear '+roadNames[zone][i-3]+'.':tab?'Hunt '+rival(i).name+'. Earn a permanent charm and a cache of ore.':cleared(i)?testimonies[zone][i]:witnesses[zone][i]
  let opts=[]
  if(!lock)for(let d=0;d<depths(i);d++){
    let k=trailKey(i,d)
    opts.push([(p.trails[k]?.won?'✓ ':'')+'Depth '+(d+1),()=>goTrail(i,d),d>0&&!p.trails[trailKey(i,d-1)]?.won])
  }
  dialog(roadNames[zone][i],'<p>'+text+'</p><p>Entering rests your hero. Each depth has its own checkpoint.</p>',[...opts,['Back',()=>routeBoard(back,tab)]])
}
function goTrail(i,d){
  if(!trip())p.returnFire=fire
  p.trip={i,d};p.riding=false;fire=0
  p.trails[trailKey(i,d)]??={...region(),marks:[]}
  build();refill();play();say(trailTitle()+' · '+trialObjective(),4)
}
function leaveTrail(){
  p.trip=null;fire=p.returnFire||0;build();refill();play();say(realms[zone][0])
}
function trailMenu(){
  let {i,d}=trip(),opts=[]
  if(current().won&&!finalDepth())opts.push(['Descend',()=>goTrail(i,d+1)])
  dialog(trailTitle(),'<p>'+trialObjective()+'</p><p>Returning restores flasks and resets ordinary enemies. Completed objectives stay cleared.</p>',[...opts,['Return to realm',leaveTrail],['Resume',play]])
}
function rival(i){
  let R=seed(p.seed+zone*33839+i*9217),pick=a=>a[Math.floor(R()*a.length)]
  const body=['Ash knight','Tide priest','Thorn beast','Seer','Colossus','Fallen king']
  let form=pick([0,1,2,3,4,5]),trait=pick(['Tempest','Bloodbound','Frost','Ruin','Hollow','Vengeful'])
  let moves=[pick(['rush','lance','sweep']),pick(['orbit','fan','rain']),pick(['nova','rush','blink']),pick(['lance','sweep','rain'])]
  return {form,trait,moves,name:pick(['Oris','Vael','Mora','Aster','Iris','Serac','Ossa','Rei','Fenn','Cor','Ivo','Vess'])+' the '+trait+' '+body[form]}
}
function trialType(){return (trip().i+trip().d+zone)%4}
function trialSites(){
  let ids=[0,1,3,4,5,6,8,9,10,11,13,14,15,16,18,19],R=seed(pathSeed()+9901)
  for(let i=ids.length-1;i>0;i--){let j=Math.floor(R()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
  return ids.slice(0,trialType()===2?4:3)
}
function trialObjective(){
  if(current().won)return finalDepth()?'Road cleared · Return via Roads':'Depth cleared · Descend via Roads'
  if(trialLocked())return ['Defeat the sentinels','Light the beacons in order','Clear the marked rooms','Recover the lost pages'][trialType()]+' · '+current().marks.length+'/'+trialSites().length
  return finalDepth()?'Slay the rival in the north':'Reach the north stair'
}
function trialLocked(){return trip()&&!current().won&&current().marks.length<trialSites().length}
function trialSpawn(spawn,R,types){
  let sites=trialSites(),r=current(),{i}=trip()
  nodes.forEach(({x,y},id)=>{
    if(id===20){
      if(finalDepth()&&!r.won){
        spawn(id,'boss',x,y)
        let a=enemies.at(-1),v=rival(i)
        a.rival=v;a.max=a.hp=Math.round((i<2?1100:i<5?2400:3900)*(1+zone*.61));a.phase=1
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
      a.max=a.hp=Math.round(a.hp*(1+trip().d*.18+(i>=2?.2:0)))
    }
  })
  r.items??=sites.map((id,j)=>({x:nodes[id].x,y:nodes[id].y+65,item:j%2?10:9}))
  loot=r.items;finds=[]
}
function trialTick(){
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
  if(!trialLocked()&&!finalDepth()&&D(p,nodes[20])<38)finishTrial()
}
function finishTrial(){
  let {i,d}=trip(),end=finalDepth(),prize=end?600+zone*240:160+zone*65
  current().won=true;p.runes+=prize;p.ore+=end?5:1;shots=[];zones=[];p.pending=null
  let desc=end?testimonies[zone][i]:'The way down is open.'
  if(end&&i>=2){
    let id=(i+zone*3+p.seed)%8
    if(!p.trophies.includes(id)){p.trophies.push(id);desc='New charm · '+charmsList[id]}
    else {p.ore+=5;desc='Duplicate charm · +5 extra ore'}
  }
  save()
  dialog(trailTitle(),'<p>'+desc+'</p><p>+'+prize+' runes</p>',[end?['Return to realm',leaveTrail]:['Descend',()=>goTrail(i,d+1)],['Explore',play]])
}
function drawTrial(){
  trialSites().forEach((i,j)=>{
    if(current().marks.includes(i))return
    let {x,y}=nodes[i];glow(x,y,38,'#ffb83b77')
    label(trialType()===1?String(j+1):'◆',x,y+5,18,'#ffda88')
  })
  if(!finalDepth()&&!current().won)label('▼ DESCEND',900,212,14)
}
