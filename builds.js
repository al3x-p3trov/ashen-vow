// The archivist's six loose leaves. Bit positions stay stable across journeys.
// The place and its roadside box are independent, and neither consumes its key.
const hiddenLeaves=[
  ['The porter’s mark','House of Scales','A little iron balance holds a child’s tooth against a crown. Neither pan moves.',
   'A Vanguard could lift the lintel alone. The apprentice needed six measures of strength. An old coin still fits the toll box.',
   ()=>p.role===0||p.s>=6,()=>p.goods?.[6]>0,'Tooth of brass','+4% with crushing arms',w=>[2,9,12,17].includes(w),5],
  ['A note on silence','The Flooded Scriptorium','The names on the pages float like insects on the tide. Your name is written in fresh ink.',
   'No voice could quiet the flood. The novice kept Frost nova ready and slipped through the still water. A shell plate covered the drain.',
   ()=>p.spell===1,()=>p.parts?.[2]>0,'Salt quill','+4% with spell weapons',w=>castWeapon(w),6],
  ['An arrow in the margin','The Nest of Names','In a cradle of bent arrows, a robin has woven strands from the princess’s hair.',
   'Only a bow in hand made the branches bend. The small box at the root wore a lock the shape of an ash fang.',
   ()=>bow(p.weapon),()=>p.parts?.[0]>0,'Robin’s pin','+4% with bows',w=>bow(w),4],
  ['The unwritten line','The Paper Stair','Every step is a discarded draft of the same royal decree. One carries the word Mercy.',
   'I crossed as lightly as I could, dressed for a light roll. The second glass case cleared when I showed it an amber drop.',
   ()=>loadTier()===0,()=>p.goods?.[5]>0,'Paper spur','+4% with twin blades',w=>[3,16].includes(w),3],
  ['A smith’s shorthand','The Quiet Press','The press still strikes a single coin each year. Every face bears the same tear.',
   'The counterweight wanted a coat of at least fourteen weight. The powder chest answered only to its own black dust.',
   ()=>wornStat(1)>=14,()=>p.goods?.[7]>0,'Iron teardrop','+4% with polearms and flails',w=>[1,14,15,20,13].includes(w),1],
  ['A second set of tracks','The Hound’s Chapel','A lead hangs beside a tiny bed. The hollow in the blanket is still warm.',
   'Bring the living echo of the Ashen hound. Its master hid a second gift behind a lock cast from Rue’s humming penny.',
   ()=>allyUnit?.id===0&&allyUnit.hp>0,()=>Array.isArray(p.keepsakes)&&p.keepsakes.includes(12),'Paw of morning','+4% with swords and whips',w=>[0,4,5,7,8,11,18,23].includes(w),2]
]
function leafState(){
  if(!p.builds||typeof p.builds!=='object'||Array.isArray(p.builds))p.builds={}
  for(const key of ['notes','rooms','boxes']){
    const n=p.builds[key]
    if(!Number.isInteger(n)||n<0||n>63)p.builds[key]=0
  }
  return p.builds
}
function buildBonus(w=p?.weapon){
  if(!p?.builds)return 1
  const mask=leafState().rooms
  return hiddenLeaves.some((entry,i)=>(mask&(1<<i))&&entry[8](w))?1.04:1
}
const leafMaps=new WeakMap()
function leafSites(){
  // The archivist only left pages in the six crown realms.
  if(zone>=crownRealms)return []
  if(leafMaps.has(nodes))return leafMaps.get(nodes)
  const avoid=[...nodes,...fires,...worldSites,...steles,...traderSpots,northGatePlinth,goldSignSpot,southGatePlinth()]
  for(const a of secrets)avoid.push(a,...[a.gate,a.lens,a.side].filter(Boolean))
  const sites=[],R=seed(13579+zone*451)
  // Keep the clue south, the doors off the roads and clear of all other prompts.
  for(const kind of ['notes','rooms','boxes']){
    for(let n=0;n<6000;n++){
      const a={kind,x:Math.round(135+R()*1510),y:Math.round(kind==='notes'?1310+R()*345:550+R()*715)}
      if(!free(a.x,a.y,22)||!free(a.x,a.y+22,9))continue
      if(avoid.some(b=>D(a,b)<(n<2500?148:105)))continue
      if(kind!=='notes'&&n<2500&&roadLines.some(l=>l.some(q=>D(q,a)<q.w+38)))continue
      sites.push(a);avoid.push(a);break
    }
  }
  leafMaps.set(nodes,sites)
  return sites
}
function leafBearing(a){
  return (a.y<940?'north':'south')+(a.x<650?'west':a.x>1150?'east':' central')
}
function readLeaf(z,back){
  let entry=hiddenLeaves[z],near=''
  if(zone===z&&!trip()&&!sanctuaryReturn){
    const [,room,box]=leafSites()
    if(room&&box)near='<p>The margin shows an arch to the '+leafBearing(room)+' and a box to the '+leafBearing(box)+'.</p>'
  }
  dialog(entry[0],'<p>'+realms[z][0]+' · The archivist’s loose leaves</p><p>'+entry[3]+'</p>'+near,[[back===play?'Continue':'Back',back]])
}
function buildJournal(){
  const state=leafState(),opts=[],relics=[]
  for(let i=0;i<6;i++){
    if(state.notes&(1<<i))opts.push([realms[i][0],()=>readLeaf(i,buildJournal)])
    if(state.rooms&(1<<i))relics.push(hiddenLeaves[i][6]+' · '+hiddenLeaves[i][7])
  }
  dialog('Loose leaves · '+opts.length+'/6','<p>'+(opts.length?'Pages from the archivist’s satchel.':'No loose pages collected.')+'</p>'+
    (relics.length?'<p>'+relics.join('<br>')+'</p>':''),[...opts,['Back',journal]])
}
function leafRoomArt(z){
  const g=$('leafRoom').getContext('2d'),c=realms[z][2],R=seed(2251+z)
  paintInto(g,()=>{
    rect(0,0,230,60,'#0e111e');glow(115,40,77,c+'96')
    for(let i=0;i<37;i++)rect(R()*230,R()*46,1,1,'#ffecb388')
    for(let d of [-1,1])for(let i=0;i<3;i++){
      const x=115+d*(48+26*i),h=10-i*7
      rect(x-5,h,10,52,'#1d1723');rect(x-d*4,h,2,52,c+'a0')
      rect(x-9,h,18,5,'#493843');rect(x-9,43,18,4,'#42303a')
      if(z===2)pine(x,42,38,'#263526')
    }
    rect(0,47,230,13,'#150f1e')
    for(let i=0;i<20;i++)rect(10+R()*210,48+R()*12,R()*13,1,c+'5f')
    for(let i=0;i<3;i++)rect(91+i*6,47-i*4,48-i*12,4,'#604047')
    glow(115,26,23,c)
    if(z===0){rect(114,15,2,25,'#281f26');rect(94,16,42,2,'#ffce87');for(let x of [95,134]){rect(x,16,1,12,c);poly(c,x-6,28,x,33,x+6,28)}}
    if(z===1)for(let i=0;i<4;i++)rect(99+i*6,20+i*3,5,8,'#ffe9b0')
    if(z===2)for(let i=0;i<6;i++)poly(c,99+i*5,18,103+i*5,37,115,38)
    if(z===3)for(let i=0;i<8;i++)rect(89+i*5,36-i*4,12,2,'#fff2cd')
    if(z===4){rect(108,5,14,12,'#231724');disk(115,28,8,'#f3bf61');disk(115,28,5,'#8e4d31')}
    if(z===5){disk(115,29,6,'#ffe6c8');for(let i=0;i<4;i++)disk(104+i*7,20-Math.sin(i)*4,3,c)}
  })
}
function examineLeafSite(a){
  if(trip()||sanctuaryReturn||zone>=crownRealms||D(p,a)>34)return
  const state=leafState(),z=zone,bit=1<<z,entry=hiddenLeaves[z],room=a.kind==='rooms'
  if(state[a.kind]&bit)return
  if(a.kind==='notes'){
    state.notes|=bit;save();tone(620,.45);readLeaf(z,play);return
  }
  if(!entry[room?4:5]()){
    const summon=room&&z===5&&!allyUnit&&!p.echoUsed&&p.spirit===0
    dialog('Weathered stone','<p>'+(room?'A heavy door. It does not move.':'The lid stays shut.')+'</p><p><i>'+
      (state.notes&bit?'The loose page said: '+entry[3]:'A loose page to the '+leafBearing(leafSites()[0])+' may explain it.')+'</i></p>',[
      ...(summon?[['Summon',()=>{play();summonSpiritEcho(true)}]]:[]),['Leave',play]])
    return
  }
  state[a.kind]|=bit
  let body
  if(room)body='<canvas id="leafRoom" width="230" height="60" style="width:min(68vw,50vh);max-height:16vh;position:static"></canvas><p>'+entry[2]+'</p><p><b>'+entry[6]+'</b> · '+entry[7]+'</p>'
  else{
    prepareSpoils()
    p.parts[entry[9]]+=3;p.marks++
    body='<p>3 '+partNames[entry[9]]+' · 1 champion’s mark</p>'
  }
  save();chime(392)
  dialog(room?entry[1]:'Buried coffer',body,[['Continue',play]])
  if(room)leafRoomArt(z)
}
function buildAction(){
  if(!p||mode!=='play'||trip()||sanctuaryReturn)return null
  const state=leafState()
  for(const a of leafSites())if(!(state[a.kind]&(1<<zone))&&D(p,a)<34)
    return {...a,prompt:a.kind==='notes'?'Read':'Inspect',act:()=>examineLeafSite(a)}
  return null
}
function drawBuilds(){
  if(!p||trip()||sanctuaryReturn)return
  const state=leafState()
  for(const {x,y,kind} of leafSites()){
    if(Math.abs(x-p.x)>W/2+22||Math.abs(y-p.y)>185)continue
    const done=state[kind]&(1<<zone)
    if(kind==='rooms'){
      shadow(x,y,20);disk(x,y-18,16,'#594845');rect(x-16,y-18,32,18,'#594845')
      const c=done?'#140e1b':'#342930'
      disk(x,y-17,10,c);rect(x-10,y-17,20,17,c)
      for(let d of [-1,1])for(let j=0;j<4;j++)rect(x+d*13-3,y-6*j-5,6,5,'#86715d')
      if(!done)rect(x-1,y-17,2,5,accent)
    }else if(!done&&kind==='notes'){
      glow(x,y,20,'#ffc15693');rect(x-5,y-7,10,13,'#ffedbc')
      for(let i=-1;i<=1;i++)rect(x-3,y-1+3*i,6,1,'#914d3b')
    }else if(!done){
      shadow(x,y,11);rect(x-9,y-9,18,9,'#433039');rect(x-9,y-8,18,2,'#b79459');rect(x-1,y-6,3,3,accent)
    }
  }
}
