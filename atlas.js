// Elden Ring-style charting for the open realms: a parchment sketch, fog you clear on foot,
// map stele that ink a whole half of the realm, up to six beacons, and cartographer scraps.
// Story roads keep their full maps. All saved fields are optional on each region.
const fogCell=36,fogN=size/fogCell
let fogBits=null,fogOwner=null,fogDirty=false,fogClock=0,steles=[]

const halfNames=['Southern','Northern']
const steleHalf=(id,y)=>id===0?y>=1050:y<1050
const scrapPrice=()=>300+lvl()*120

function atlasRegion(){return p&&!trip()&&!sanctuaryReturn?realmRec(zone):null}
function encodeFog(b){
  let s=''
  for(let i=0;i<b.length;i+=8){let v=0;for(let k=0;k<8;k++)if(b[i+k])v|=1<<k;s+=String.fromCharCode(v)}
  return btoa(s)
}
function decodeFog(t){
  const b=new Uint8Array(fogN*fogN)
  if(!t)return b
  try{
    const s=atob(t)
    for(let i=0;i<s.length;i++){const v=s.charCodeAt(i);for(let k=0;k<8;k++)if(v>>k&1&&i*8+k<b.length)b[i*8+k]=1}
  }catch{}
  return b
}
function syncFog(){
  if(fogOwner&&fogBits&&fogDirty){fogOwner.fog=encodeFog(fogBits);fogDirty=false}
}
function uncover(x,y,r){
  if(!fogBits)return 0
  let n=0
  const x0=Math.max(0,Math.floor((x-r)/fogCell)),x1=Math.min(fogN-1,Math.floor((x+r)/fogCell))
  const y0=Math.max(0,Math.floor((y-r)/fogCell)),y1=Math.min(fogN-1,Math.floor((y+r)/fogCell))
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
    const k=i+j*fogN
    if(fogBits[k]||Math.hypot((i+.5)*fogCell-x,(j+.5)*fogCell-y)>r)continue
    fogBits[k]=1;n++
  }
  if(n)fogDirty=true
  return n
}
function seen(a){
  if(!atlasRegion()||hasGift(1))return true
  if(!fogBits)return false
  const i=Math.floor(a.x/fogCell),j=Math.floor(a.y/fogCell)
  return i>=0&&j>=0&&i<fogN&&j<fogN&&!!fogBits[i+j*fogN]
}
function charted(a){
  const r=atlasRegion()
  return !r||seen(a)||(r.stele||[]).some(id=>steleHalf(id,a.y))
}

// Called at the end of every open-realm build, after the layout and old-save migration.
function prepareAtlas(){
  syncFog()
  const r=atlasRegion()
  fogOwner=r;fogBits=null;steles=[]
  if(!r)return
  r.stele??=[];r.pins??=[];r.xmarks??=[]
  p.scraps??=0
  fogBits=decodeFog(r.fog)
  if(!r.fog){
    // A hero from before charting keeps what they plainly already know.
    for(const i of r.lit)uncover(fires[i].x,fires[i].y,230)
    for(const i of r.seals)uncover(nodes[i].x,nodes[i].y,200)
    if(r.relic)uncover(nodes[vault()].x,nodes[vault()].y,200)
    if(r.won&&!r.stele.length)r.stele.push(0,1)
    fogDirty=true
  }
  placeSteles()
}
function placeSteles(){
  const R=seed(6151+zone*97),taken=new Set([0,2,17,vault(),...fires.map(f=>f.i),...wards,...meetingRooms[tz()],...secrets.map(s=>s.anchor)])
  for(const id of [0,1]){
    const pool=[...Array(10)].map((_,k)=>id===0?10+k:k).filter(k=>!taken.has(k))
    const k=pool[Math.floor(R()*pool.length)]
    taken.add(k)
    const s=spot(nodes[k].x-62,nodes[k].y+62,10)
    steles.push({id,x:s.x,y:s.y})
  }
}
function tickAtlas(dt){
  if(!fogBits||!atlasRegion())return
  if((fogClock-=dt)>0)return
  fogClock=.15
  uncover(p.x,p.y,(p.riding?230:205)*(hasCharm(35)?1.45:1))
}

function steleInteraction(){
  const r=atlasRegion()
  if(!r)return null
  const s=steles.find(s=>D(p,s)<30)
  if(!s)return null
  const read=r.stele.includes(s.id)
  return {x:s.x,y:s.y,prompt:read?'✦ Map stele':'✦ Read map stele',act:()=>{
    if(!read){r.stele.push(s.id);chime(523);tone(330,.5,'sine',660);burst(s,'#ffe2a0');save()}
    dialog('Map fragment · '+halfNames[s.id]+' '+realms[zone][0],
      '<p>'+(read?'The stele has nothing more to tell.':'Old surveyors cut this land into the stone. The '+halfNames[s.id].toLowerCase()+' half of '+realms[zone][0]+' is now inked on your map.')+'</p><p>Flames, wardens and treasure still appear only once you see them.</p>'+(secretRumour()?'<p><i>'+secretRumour()+'</i></p>':''),
      [['Continue',play],['Old altar',ritualMenu],['Map',map]])
  }}
}
function drawSteles(){
  const r=atlasRegion()
  if(!r)return
  for(const s of steles){
    if(Math.abs(s.x-p.x)>W/2+30||Math.abs(s.y-p.y)>190)continue
    const read=r.stele.includes(s.id),c=read?'#9a8f84':'#ffe2a0'
    shadow(s.x,s.y,12)
    if(!read)glow(s.x,s.y-18,34,'#ffd98a66')
    poly('#2a2430',s.x-8,s.y,s.x-6,s.y-30,s.x,s.y-36,s.x+6,s.y-30,s.x+8,s.y)
    poly('#4a4150',s.x-5,s.y-2,s.x-4,s.y-28,s.x,s.y-32,s.x+1,s.y-2)
    rect(s.x-3,s.y-24,6,1,c);rect(s.x-2,s.y-19,4,1,c);rect(s.x-3,s.y-14,6,1,c)
    if(!read)label('▤',s.x,s.y-40+Math.sin(time*3)*2,11,c)
  }
}

// Beacons. Tap the map to drop one; tap it again to lift it.
function togglePin(at){
  const r=atlasRegion()
  if(!r)return false
  const near=r.pins.findIndex(q=>D(q,at)<46)
  if(near>=0){r.pins.splice(near,1);tone(300,.18)}
  else{
    if(r.pins.length>=6)r.pins.shift()
    r.pins.push({x:Math.round(Math.max(0,Math.min(size-1,at.x))),y:Math.round(Math.max(0,Math.min(size-1,at.y)))})
    tone(560,.18,'sine',760)
  }
  save();return true
}
function drawBeacons(){
  const r=atlasRegion()
  if(!r)return
  for(const q of r.pins){
    if(Math.abs(q.x-p.x)>W/2+30||Math.abs(q.y-p.y)>200)continue
    glow(q.x,q.y,26,'#7fe7ff55');rect(q.x-1,q.y-90,2,90,'#9ef3ff88');rect(q.x-3,q.y-2,6,3,'#c6fbff')
  }
}
function drawBeaconArrows(){
  const r=atlasRegion()
  if(!r)return
  r.pins.forEach((q,n)=>{
    const d=D(p,q)
    if(d<140)return
    const t=angle(p,q),x=W/2+Math.cos(t)*112,y=H*.54+Math.sin(t)*112
    label('➤',x,y+4,13,'#8eefff')
    label(String(n+1),x-Math.cos(t)*13,y-Math.sin(t)*13+4,9,'#c9f7ff')
  })
}

// Cartographer scraps: each one rings an unclaimed treasure in red on the map.
function scrapTargets(){
  const r=atlasRegion()
  if(!r)return []
  const list=finds.filter(a=>['seed','arm','note'].includes(a.kind)).map(a=>({key:a.key,x:a.x,y:a.y}))
  if(!relic(zone))list.push({key:'relic',...nodes[vault()]})
  return list.filter(a=>!r.xmarks.includes(a.key)&&!seen(a))
}
function xmarks(){
  const r=atlasRegion()
  if(!r)return []
  const live=new Map(finds.map(a=>[a.key,a]))
  if(!relic(zone))live.set('relic',nodes[vault()])
  return r.xmarks.map(k=>live.get(k)).filter(Boolean)
}
function readScrap(){
  const r=atlasRegion(),pool=scrapTargets()
  if(!r||!p.scraps||!pool.length)return null
  const pick=pool.sort((a,b)=>D(a,p)-D(b,p))[0]
  p.scraps--;r.xmarks.push(pick.key);chime(440);save()
  return pick
}
function scrapMenu(back=map){
  const r=atlasRegion(),atFlame=nearby()>=0,left=scrapTargets().length
  dialog('Cartographer scraps · '+p.scraps,
    '<p>Torn survey notes. Each one marks the nearest unclaimed treasure you have not yet seen with a red ✕.</p><p>'+
    (atFlame?'A flame keeper trades scraps for '+scrapPrice()+' runes.':'Scraps are traded at any flame.')+' · '+left+' hidden here</p>',
    [['Buy scrap · '+scrapPrice()+' ◆',()=>{p.runes-=scrapPrice();p.scraps++;tone(620,.3);save();scrapMenu(back)},!atFlame||p.runes<scrapPrice()],
     ['Read a scrap',()=>{const a=readScrap();say(a?'A red ✕ is inked on your map':'Nothing left to mark',2);scrapMenu(back)},!p.scraps||!left||!r],
     ['Back',back]])
}

// Map canvas, drawn in 360-unit map space (world / 5).
function drawAtlas(m){
  const r=atlasRegion()
  if(!r){m.drawImage(terrain,0,0,360,360);return}
  const ink=m.createRadialGradient(180,180,40,180,180,260)
  ink.addColorStop(0,'#cdb385');ink.addColorStop(1,'#8c7350')
  m.fillStyle=ink;m.fillRect(0,0,360,360)
  // The rough sketch: the realm blurred to a smudge you can barely read.
  const sketch=document.createElement('canvas');sketch.width=sketch.height=20
  sketch.getContext('2d').drawImage(terrain,0,0,20,20)
  m.save();m.globalAlpha=.45;m.globalCompositeOperation='multiply';m.imageSmoothingEnabled=true
  m.drawImage(sketch,0,0,360,360);m.restore()
  const known=document.createElement('canvas');known.width=known.height=360
  const k=known.getContext('2d')
  k.fillStyle='#000'
  for(const id of r.stele)k.fillRect(0,id===0?210:0,360,id===0?150:210)
  const c=fogCell/5
  for(let j=0;j<fogN;j++)for(let i=0;i<fogN;i++)if(fogBits[i+j*fogN]){
    k.beginPath();k.arc((i+.5)*c,(j+.5)*c,c*.95,0,7);k.fill()
  }
  k.globalCompositeOperation='source-in';k.drawImage(terrain,0,0,360,360)
  m.drawImage(known,0,0)
  m.strokeStyle='#3b2c1c88';m.lineWidth=2;m.strokeRect(1,1,358,358)
}
function markAtlas(mark){
  for(const a of xmarks())mark(a,'#d0242a','✕',22)
  const r=atlasRegion()
  r?.pins.forEach((q,n)=>{mark(q,'#5fd9ff','▼',18);mark({x:q.x,y:q.y-55},'#c9f7ff',String(n+1),11)})
  markSecrets(mark);if(typeof markSites==='function')markSites(mark);if(typeof markSprings==='function')markSprings(mark);if(typeof markTraders==='function')markTraders(mark)
  if(hasGift(1))for(const a of enemies)if(a.affix&&a.hp>0)mark(a,'#ffd24a','◈',14)
  for(const s of steles)if(charted(s))mark(s,r.stele.includes(s.id)?'#9a8f84':'#ffe2a0','▤',16)
}
