// Day/Night Vigil, Stealth Brush, Shortcut Waystones, NPC Gold Signs, Sanctuary Hub & NG+.
const nightStalkers=[
  'Cinder Nightrider','Drowned Bell-Hunter','Briar Stalker',
  'Glass Phantom','Iron Pursuer','Eclipse Executioner'
]

let stealthPatches=[],sanctuaryReturn=null,dummyLog={last:0,combo:0,hits:0,reset:0}

function prepareSanctuary(){
  if(!p)return
  p.night??=false
  p.ng??=0
  p.nightSlain??=[]
  p.endings??=[]
}

function ngHealthMult(){return (1+(p?.ng||0)*.38)*difficultyHealth()}
function ngDamageMult(){return (1+(p?.ng||0)*.22*(p?.night?1.08:1)+(p?.night&&!(p?.ng)?0.08:0))*difficultyPower()}
function ngRuneMult(){return (1+(p?.ng||0)*.85)*(p?.night?1.30:1)}

function buildStealthAndNight(){
  prepareSanctuary()
  stealthPatches=[]
  if(sanctuaryReturn)return
  const R=seed(4409+zone*313+pathSeed()+(p.seed||1))
  const limit=Math.min(nodes.length,ringSite())
  for(let i=0;i<limit;i++){
    if(fires.some(f=>f.i===i)||R()<.42)continue
    const {x,y}=nodes[i],ang=R()*Math.PI*2,px=x+Math.cos(ang)*52,py=y+Math.sin(ang)*46
    if(free(px,py,14))stealthPatches.push({x:px,y:py,r:28})
  }
  // Spawn elite Night Stalker in open realms during Night Vigil
  if(p.night&&!trip()&&!p.nightSlain.includes(zone)&&!enemies.some(a=>a.nightWarden)){
    const spot=nodes[zone%2?12:7]||nodes[6],ny=free(spot.x,spot.y-36,8)?spot.y-36:spot.y
    const max=Math.round((1350+lvl()*1450)*ngHealthMult())
    enemies.push({
      i:zone%2?12:7,kind:zone%2?'duelist':'cinder',ward:true,nightWarden:true,
      x:spot.x,y:ny,hx:spot.x,hy:ny,max,hp:max,boss:false,big:true,
      dir:1.6,state:'patrol',timer:0,flash:0,swing:0,step:0,frozen:0
    })
  }
}

function inStealthBrush(){
  if(!p||p.riding||p.swing>0||sanctuaryReturn)return false
  return stealthPatches.some(s=>D(p,s)<s.r)
}

const northGatePlinth={x:838,y:434}
const southGatePlinth=()=>({x:fires[0].x+62,y:fires[0].y-8})
const goldSignSpot={x:956,y:434}

function availableGoldAlly(){
  if(!p||trip()||sanctuaryReturn||current().won||sealed()||allyUnit||p.echoUsed)return -1
  for(let i=0;i<3;i++)if(met(i)||p.trails[trackKey(10+i,1,zone)]?.won)return i
  return -1
}

function worldInteraction(){
  if(inCourt())return null
  if(!p||mode!=='play')return null
  if(trip()&&!sanctuaryReturn)return stairInteraction()
  if(sanctuaryReturn){
    if(D(p,{x:900,y:640})<46)return {x:900,y:640,prompt:'✦ Leave Sanctuary',act:leaveSanctuaryArena}
    return null
  }
  if(!trip()){
    const st=encounterAction()||steleInteraction()||secretInteraction()||(typeof siteInteraction==='function'?siteInteraction():null)||(typeof traderInteraction==='function'?traderInteraction():null)
    if(st)return st
    const r=current(),south=southGatePlinth()
    if(!r.shortcut&&D(p,northGatePlinth)<28)return {...northGatePlinth,prompt:'✦ Unseal shortcut',act:()=>{
      r.shortcut=true;chime(440);burst(northGatePlinth,'#ffd97d');say('Waystone linked to '+fires[0].name,2.4);save()
    }}
    if(r.shortcut&&D(p,northGatePlinth)<26)return {...northGatePlinth,prompt:'✦ Step to '+fires[0].name,act:()=>{
      if(typeof resetLeap==='function')resetLeap();Object.assign(p,{x:south.x,y:south.y+16});tone(480,.3);burst(p,'#ffd97d');say(fires[0].name,1.2)
    }}
    if(r.shortcut&&D(p,south)<26)return {...south,prompt:'✦ Step to north gate',act:()=>{
      if(typeof resetLeap==='function')resetLeap();Object.assign(p,{x:northGatePlinth.x,y:northGatePlinth.y+16});tone(520,.3);burst(p,'#ffd97d');say('Northern ring approach',1.2)
    }}
    const who=availableGoldAlly()
    if(who>=0&&D(p,goldSignSpot)<28){
      const first=travellers[who][0].split(' ')[0]
      return {...goldSignSpot,prompt:'✦ Summon '+first,act:()=>summonGoldTraveller(who)}
    }
    return buildAction()||liveAction()
  }
  return null
}

function summonGoldTraveller(who){
  const [name,tint]=travellers[who]
  const max=Math.round((560+lvl()*260)*(1+(p.ng||0)*.38))
  allyUnit={
    id:10+who,name,tint,style:who===0?'guard':who===1?'archer':'knight',
    x:goldSignSpot.x,y:goldSignSpot.y-12,dir:-Math.PI/2,hp:max,max,cd:.25,swing:0,flash:0,moving:false,
    taunt:who===0,weapon:who===0?15:who===1?21:18
  }
  p.echoUsed=true
  chime(523);burst(allyUnit,'#ffe27a')
  say(name+' · “I have your flank—advance!”',2.4)
}

function drawWorldFeatures(){
  if(inCourt())return drawCourt()
  if(sanctuaryReturn){
    glow(900,640,36,'#ffd98288');label('♦ Return',900,644,13,'#ffe9a8')
    if(dummyLog.hits>0&&time<dummyLog.reset){
      label('Hit '+dummyLog.last+' · Combo '+dummyLog.combo+' ('+dummyLog.hits+'x)',900,455,11,'#ffe680')
    }
    return
  }
  for(let s of stealthPatches){
    if(Math.abs(s.x-p.x)>W/2+40||Math.abs(s.y-p.y)>185)continue
    disk(s.x,s.y,s.r,'#12201c55')
    for(let k=-3;k<=3;k++){
      const bx=s.x+k*6,by=s.y+(k%2)*5,sway=Math.sin(time*2.6+k+s.x)*2
      poly('#4e7459aa',bx-2,by+4,bx+sway,by-10,bx+2,by+4)
    }
  }
  if(!trip()){
    const r=current(),south=southGatePlinth()
    const c=r.shortcut?'#ffd678':'#9aa4b2'
    glow(northGatePlinth.x,northGatePlinth.y,20,c+'66')
    label(r.shortcut?'◈':'◇',northGatePlinth.x,northGatePlinth.y+4,16,c)
    if(r.shortcut){
      glow(south.x,south.y,20,'#ffd67866')
      label('◈',south.x,south.y+4,16,'#ffd678')
    }
    const who=availableGoldAlly()
    if(who>=0){
      glow(goldSignSpot.x,goldSignSpot.y,24,'#ffda6688')
      rect(goldSignSpot.x-9,goldSignSpot.y-2,18,4,'#ffe885')
      label('✦ '+travellers[who][0].split(' ')[0],goldSignSpot.x,goldSignSpot.y-8,10,'#ffec99')
    }
  }
}

function toggleNightVigil(back=level){
  prepareSanctuary()
  p.night=!p.night
  refill()
  chime(p.night?262:440)
  dialog(p.night?'Eclipse vigil (Night)':'Break of day',
    '<p>'+(p.night?'Night falls over '+realms[zone][0]+'. Foes strike harder, drop 30% more runes and have 20% higher item discovery, and Night Stalkers roam the open roads.':'Daylight returns. Night Stalkers withdraw until evening.')+'</p>',
    [['Continue',back]])
}

function enterSanctuaryArena(){
  if(sanctuaryReturn)return
  save()
  sanctuaryReturn={zone,fire,trip:p.trip?{...p.trip}:null,x:p.x,y:p.y}
  p.trip=null;p.riding=false
  Object.assign(p,{x:900,y:610,hp:hp(),sp:sp(),mp:mp(),lock:0,pending:null})
  shots=[];zones=[];loot=[];finds=[];cachesOnGround=[];stealthPatches=[]
  dummyLog={last:0,combo:0,hits:0,reset:0}
  enemies=[{
    i:12,kind:'guard',ward:false,dummy:true,x:900,y:525,hx:900,hy:525,
    max:99999,hp:99999,boss:false,big:true,dir:Math.PI/2,state:'patrol',
    timer:999,flash:0,swing:0,step:0,frozen:0
  }]
  play();say('Sanctuary courtyard · Strike the construct to test builds',3)
}

function leaveSanctuaryArena(){
  if(!sanctuaryReturn)return
  const prev=sanctuaryReturn;sanctuaryReturn=null
  zone=prev.zone;fire=prev.fire;p.trip=prev.trip
  build();refill()
  Object.assign(p,{x:prev.x,y:prev.y})
  play();say('Returned from Sanctuary',1.6)
}

function sanctuaryMenu(back=level){
  prepareSanctuary();prepareVows();prepareSpirits()
  const friends=travellers.filter((_,i)=>p.allies.some(a=>a%3===i)).map(t=>t[0].split(' ')[0])
  const hall=friends.length?'Gathered by the hearth: <b>'+friends.join(', ')+'</b>.':'No travellers have reached the Sanctuary hearth yet.'
  const cycleLabel='Journey '+(1+(p.ng||0))+(p.night?' · Night vigil':' · Daylight')
  let opts=[
    [p.night?'Pass time · Dawn':'Pass time · Night vigil',()=>toggleNightVigil(()=>sanctuaryMenu(back))],
    ['Sparring courtyard',enterSanctuaryArena],
    ['Spirits & Remembrances',()=>spiritsMenu(()=>sanctuaryMenu(back))],
    ['Vows & Vestments',()=>vowsMenu(()=>sanctuaryMenu(back))],
    ['Rebirth ('+p.tears+' tears)',()=>rebirthMenu(()=>sanctuaryMenu(back))],
    ['Twin-Bell Shrine'+(p.heldBearings?.length?' ●':''),()=>twinBellShrine(()=>sanctuaryMenu(back))]
  ]
  if(finished()&&!trip()&&!sanctuaryReturn)opts.push(['Court of echoes',courtMenu])
  if(finished())opts.push(['Begin Journey '+(2+(p.ng||0))+' (NG+)',()=>beginNextJourney(()=>sanctuaryMenu(back))])
  opts.push(['Back',back])
  dialog('Sanctuary hold · '+cycleLabel,
    '<p>'+hall+'</p><p>Test weapons on the iron construct, pass time till nightfall, or attune royal remembrances.</p>',opts)
}

function chooseEndingDialog(gain){
  prepareSanctuary()
  const hasShadow=!!p.star||p.regions.every(r=>r.exile)
  const hasChorus=!!secretWon()||p.allies.length>=18
  const finish=(id,title,text)=>{
    if(!p.endings.includes(id))p.endings.push(id)
    save()
    dialog(title,'<p>'+text+'</p><p>+'+(zone===9?'45,000 runes':(gain+Math.round(lvl()*10))+' runes · +5 ore')+' · Journey '+(2+(p.ng||0))+' unlocked at Sanctuary.</p>',
      [['Explore',play],['Sanctuary',()=>sanctuaryMenu(play)],['Title',home]])
  }
  let opts=[['Restore the First Dawn',()=>finish(0,'Age of Dawn','Six crowns fall. Morning breaks across the Ashlands, warming the cold hearths at last.')]]
  if(hasShadow)opts.push(['Crown the Seventh Shadow',()=>finish(1,'Age of Twilight','The seventh thin crown rests upon your brow. Neither blinding sun nor endless tyrant remains.')])
  if(siltEndingReady())opts.push(['Age of the Silt-Choir',()=>finish(3,'Age of the Silt-Choir','Mireille lifts the roots. Isolde walks into the shallows and turns the little brass hand herself. For the first time in an age, the sun casts a different shadow.')])
  if(hasChorus)opts.push(['Sound the Quiet Chorus',()=>finish(2,'Age of the Chorus','Every lost voice and drowned bell answers together, waking the kingdom gently from its dream.')])
  dialog('The Eclipse Throne','<p>The King of the Eclipse yields. Choose the vow that reshapes the realm.</p>',opts)
}

function beginNextJourney(back){
  dialog('Begin Journey '+(2+(p.ng||0))+'?',
    '<p>Keep all weapons, forge upgrades (now unlocked up to <b>+15</b>, somber +10), stats, charms, vows, spirits and recipes. Realms reset with fiercer foes and richer rune rewards (+2 Silver tears).</p>',[
    ['Cancel',back],
    ['Take the New Vow',()=>{
      p.ng=(p.ng||0)+1;p.tears=(p.tears||0)+2
      clearRide();p.outerRealms=makeOuterRealms();p.seen=[];p.astrolabe=0;p.shortcuts=0;p.invaded=0;p.hunters=0;p.regions=realms.slice(0,crownRealms).map(region)
      p.trails={};p.echoes=[];p.remembrances=[];p.nightSlain=[]
      p.trip=null;drop=null;allyUnit=null;sanctuaryReturn=null
      enter(0);chime(523)
      say('Journey '+(1+p.ng)+' · Ancient forging (+15) unlocked',3.5)
    }]])
}
