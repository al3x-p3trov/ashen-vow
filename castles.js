// Places in the world. Story roads are castles, hunts are strongholds, the island crossing is a
// ferry landing and every traveller's errand is a cave. You walk up and go in; leaving puts you
// back at the door. Story castles fold their middle floors together, so each chapter is one
// floor and then its keeper.
let worldSites=[]
const siteLook={castle:['Castle','#d9c6a0'],keep:['Stronghold','#c79a7a'],dock:['Ferry landing','#7fd6e6'],cave:['Cave','#b49ad6']}
function prepareSites(){
  worldSites=[]
  if(trip()||sanctuaryReturn||!nodes||nodes.length<21)return
  const R=seed(7717+zone*313)
  const roads=roadLines.flat().filter((_,k)=>k%3===0)
  const taken=[...nodes.slice(0,25),...fires,...(typeof secrets!=='undefined'?secrets:[]),...(typeof steles!=='undefined'?steles:[])]
  const place=(y0,y1)=>{
    for(let n=0;n<9000;n++){
      // Last resort: anywhere in the realm, closer to other places.
      const wide=n>=5000,x=110+R()*1580,y=wide?480+R()*1160:y0+R()*(y1-y0),at={x:Math.round(x),y:Math.round(y)}
      const strict=n<2500,rr=strict?44:30
      if(!free(x,y,24)||!free(x,y+34,10)||!free(x,y,rr)||!free(x-rr,y-20,14)||!free(x+rr,y-20,14)||!free(x,y+50,14))continue
      if(roads.some(q=>Math.hypot(q.x-x,q.y-y)<q.w+(strict?50:26)))continue
      if(taken.some(t=>D(t,at)<(n<2500?190:wide?90:120)))continue
      // Flames stay clear: no building crowds a resting place.
      if(fires.some(f=>D(f,at)<210))continue
      if(typeof riverFords!=='undefined'&&riverFords.some(f=>D(f,at)<f.r+58))continue
      taken.push(at);return at
    }
    return null
  }
  const add=(i,kind,y0,y1,extra={})=>{const at=place(y0,y1);if(at)worldSites.push({i,kind,...at,...extra})}
  add(0,'castle',1150,1560);add(1,'castle',700,1180)
  for(let i=2;i<8;i++)add(i,'keep',i<5?1000:500,i<5?1600:980)
  add(8,'dock',600,1500)
  for(let t=0;t<3;t++)add(10+t,'cave',520,1580,{t})
  // Buildings are solid; the door is reached from the south.
  for(const s of worldSites){
    const [w,h]=s.kind==='castle'?[80,58]:s.kind==='keep'?[48,62]:s.kind==='cave'?[50,30]:[0,0]
    for(let j=(s.y-h+24)>>2;j<(s.y+20)>>2;j++)for(let i=(s.x-w/2)>>2;i<(s.x+w/2)>>2;i++)if(i>=0&&j>=0&&i<N&&j<N)ground[i+j*N]=0
  }
}
const siteName=s=>s.kind==='cave'?errandStory(s.t)[0]:roadNames[tz()][s.i]
const siteOpen=s=>s.kind==='cave'?met(s.t)&&errandOpen(s.t):s.i>=5&&s.i<8?cleared(s.i-3):true
// The first unfinished floor; folded story floors count as finished.
function nextFloor(i){let d=0;while(d<depths(i)-1&&p.trails[trailKey(i,d)]?.won)d++;return d}
// Story castles count folded floors once.
function floorLabel(i,d){return (d+1)+'/'+depths(i)}
function siteAt(i){return worldSites.find(s=>s.i===i)}
function siteInteraction(){
  if(trip()||sanctuaryReturn)return null
  for(const s of worldSites){
    if(D(p,{x:s.x,y:s.y+26})>38)continue
    return {x:s.x,y:s.y+26,prompt:siteOpen(s)?'✦ Enter '+siteName(s):'✦ Examine the '+siteLook[s.kind][0].toLowerCase(),act:()=>siteOpen(s)?walkInside(s):siteDoor(s)}
  }
  return null
}
// Recordings of chapters already played before they moved to the first floor are kept at the
// castle door, so no old save loses them.
function missedRecordings(i){
  const out=[]
  if(p.castles===2)return out
  for(let c=0;c<volumes(i);c++){
    const id=readingId(zone,i,c),played=[0,1,2].some(k=>p.trails[trailKey(i,c*3+k)]?.won)
    if(played&&!p.readings.includes(id))out.push(id)
  }
  return out
}
function siteDoor(s){
  if(s.kind==='castle'){
    const missed=missedRecordings(s.i)
    if(missed.length){
      p.readings.push(...missed);save();tone(620,.45)
      const pages=missed.map(id=>{const [t,l]=recordedPage(id);return '<p><b>'+t+'</b> · “'+l+'”</p>'}).join('')
      dialog('Left at the gate',pages+'<p>'+missed.length+' recording'+(missed.length>1?'s':'')+' added to the field journal.</p>',[['Continue',()=>siteDoor(s)]])
      return
    }
  }
  if(!siteOpen(s)){
    const why=s.kind==='cave'?'The way in is choked with rubble. Someone who knows these parts might know another path.':'The gate is barred from within.'
    dialog(siteLook[s.kind][0],'<p>'+why+'</p>',[['Continue',play]]);return
  }
  const i=s.i,done=cleared(i),d=nextFloor(i)
  const text=s.kind==='cave'?'“'+(done?errandStory(s.t)[3]:errandStory(s.t)[2])+'”':s.kind==='dock'?letters[tz()][0]:i<2?(done?'The halls are quiet now.':'Floor '+floorLabel(i,d).replace('/',' of ')+'.'):done?testimonies[tz()][i]||'Cleared.':i>=2&&i<8?'Hunt '+rival(i).name+'.':''
  const opts=[[done?'Walk the halls again':'Go in',()=>enterSite(s,done?0:d)]]
  if(d>0&&!done)opts.push(['Start from the entrance',()=>enterSite(s,0)])
  dialog(siteName(s),'<p>'+text+'</p>',[...opts,['Leave',play]])
}
function enterSite(s,d){p.returnSite={zone,x:s.x,y:s.y+40};goTrail(s.i,d)}
// Story castles: the middle floor of each chapter is folded into the one before it.
function foldFloors(){
  const t=trip();if(!t||t.i>=2||!current().won||p.castles===2)return
  if(t.d%3===0&&t.d+1<depths(t.i)-1){
    const k=trailKey(t.i,t.d+1)
    p.trails[k]??={...region(),items:[],marks:[],weave:1}
    p.trails[k].won=true
  }
}
// Leaving a place returns the hero to its door instead of the last flame.
function returnToSite(){
  const r=p.returnSite
  if(!r||r.zone!==zone||trip())return
  if(free(r.x,r.y))Object.assign(p,{x:r.x,y:r.y})
  doorBlock={hero:p,zone,x:r.x,y:r.y}
  p.returnSite=null
}
// Menus no longer teleport: they mark the place on the map instead.
function markSite(i,back){
  const s=siteAt(i)
  if(!s){say('No such place in this realm',1.6);return}
  const point=nearFree(s.x,s.y+30)
  const r=current();r.pins??=[]
  if(!r.pins.some(q=>D(q,point)<46)){if(r.pins.length>=6)r.pins.shift();r.pins.push(point)}
  p.routeTo=zone;p.routePin={x:point.x,y:point.y}
  tone(520,.3);save();play();say(siteName(s)+' · Follow the trail',2)
}
function drawSites(){
  if(trip()||sanctuaryReturn)return
  for(const s of worldSites){
    if(Math.abs(s.x-p.x)>W/2+90||Math.abs(s.y-p.y)>H/2+110)continue
    const [,c]=siteLook[s.kind],{x,y}=s,open=siteOpen(s),done=s.kind==='cave'?cleared(s.i):cleared(s.i)
    shadow(x,y+28,30)
    if(s.kind==='castle'){
      rect(x-34,y-26,68,52,'#2b2430');rect(x-34,y-26,68,4,c+'88')
      for(const tx of [-40,26])rect(x+tx,y-44,14,70,'#342c3a'),rect(x+tx,y-48,14,4,c)
      rect(x-12,y-50,24,30,'#3b3242');poly(c,x-14,y-50,x,y-66,x+14,y-50)
      rect(x-9,y+6,18,20,open?'#110d14':'#3a3036')
    }else if(s.kind==='keep'){
      rect(x-20,y-34,40,60,'#30282f');rect(x-24,y-40,48,6,c+'aa')
      for(let k=-20;k<24;k+=8)rect(x+k,y-46,5,6,'#30282f')
      rect(x-7,y+8,14,18,open?'#110d14':'#3a3036')
    }else if(s.kind==='dock'){
      rect(x-30,y+4,60,10,'#5a4030');for(let k=-28;k<32;k+=12)rect(x+k,y+12,3,14,'#3a281e')
      poly('#e8e0d0',x-4,y-30,x-4,y,x+16,y-4);rect(x-5,y-34,2,38,'#4a3527')
    }else{
      disk(x,y+4,26,'#1c1820');disk(x,y+8,18,open?'#09070c':'#2a242c')
      if(!open)for(let k=-12;k<14;k+=6)disk(x+k,y+14,5,'#4a4048')
    }
    if(open&&D(p,s)<128)label('↑',x,y+40+Math.sin(time*4)*2,13,'#ffe6a4')
    if(done)glow(x,y-10,28,c+'44')
    if(D(p,s)<170)label(siteName(s)+(done?' ✓':''),x,y-72,9,c)
  }
}
function markSites(mark){
  for(const s of worldSites)if(seen(s))mark(s,siteLook[s.kind][1],s.kind==='castle'?'♜':s.kind==='keep'?'♖':s.kind==='dock'?'⚓':'◠',16)
}

// A transition made on foot leaves the stick, pointer capture and keys alone.
// The menu route still restores the HUD when returning from Pause.
let doorBlock=null
const doorStories=new WeakMap()
function resumeAtDoor(){
  if(mode==='play')refreshPrompt()
  else play()
}
function doorMessage(text){
  if(!text)return
  const words=text.replace(/<[^>]*>/g,' ').trim().split(/\s+/),lines=[]
  let line=''
  for(const word of words){
    if(line.length+word.length>48){lines.push(line);line=''}
    line+=(line?' ':'')+word
  }
  if(line)lines.push(line)
  doorStories.set(p,{lines,start:p.seconds||0})
}
function drawDoorMessage(){
  const story=doorStories.get(p)
  if(!story)return
  const n=Math.floor(((p.seconds||0)-story.start)/4)*2
  if(n>=story.lines.length){doorStories.delete(p);return}
  const lines=story.lines.slice(n,n+2)
  const w=Math.min(W-16,318)
  rect((W-w)/2,72,w,lines.length*12+6,'#110e18c9')
  lines.forEach((s,i)=>label(s,W/2,84+12*i,10,'#ffe5ae'))
}
function walkInside(s){
  if(!siteOpen(s)||trip())return
  const missed=s.kind==='castle'?missedRecordings(s.i):[]
  if(missed.length)p.readings.push(...missed)
  const d=cleared(s.i)?0:nextFloor(s.i)
  enterSite(s,d)
  if(missed.length)doorMessage('Left at the gate · '+missed.length+' recordings added to your journal.')
  else if(s.kind==='dock')doorMessage(letters[tz()][0])
  else if(s.kind==='cave')doorMessage(errandStory(s.t)[2])
  else if(isStory())doorMessage(chapter()[5])
}
function walkForward(){
  if(!trip()||!current().won)return
  if(finalDepth())return leaveTrail()
  const {i,d}=trip()
  // A replay follows the same sequence even if every floor has been cleared.
  goTrail(i,d+1)
}
const northSteps=()=>({x:nodes[ringSite()].x,y:nodes[ringSite()].y-58})
const southSteps=()=>({x:fires[0].x,y:fires[0].y+70})
function stairInteraction(){
  if(!trip()||sanctuaryReturn)return null
  const south=southSteps(),north=northSteps()
  if(D(p,south)<25)return {...south,prompt:'↓ Leave',act:leaveTrail}
  if(current().won&&D(p,north)<65)return {...north,prompt:finalDepth()?'↑ Leave':'↑ Continue',act:walkForward}
  return null
}
function tickDoorways(x,y){
  if(duelActive())return false
  if(sanctuaryReturn||mode!=='play'||p.lock||p.roll||typeof activeBoss==='function'&&activeBoss())return false
  if(trip()){
    if(y>.45&&D(p,southSteps())<13){leaveTrail();return true}
    if(y<-.45&&current().won&&D(p,northSteps())<23){walkForward();return true}
    return false
  }
  // A player holding north on leaving a castle must not be pulled back in.
  if(doorBlock){
    if(doorBlock.hero===p&&doorBlock.zone===zone&&D(p,doorBlock)<38&&y<-.15)return false
    doorBlock=null
  }
  if(y>-.5||Math.abs(x)>-y)return false
  for(const s of worldSites){
    if(Math.abs(p.x-s.x)>14||p.y<s.y+17||p.y>s.y+33||!siteOpen(s))continue
    walkInside(s);return true
  }
  return false
}
function markStairs(mark){
  mark(southSteps(),'#f6d893','▼',18)
  if(current().won)mark(northSteps(),'#86efcc','▼',24)
}
function drawStairs(){
  const stair=({x,y},c,text)=>{
    if(Math.abs(x-p.x)>W/2+44||Math.abs(y-p.y)>H/2+40)return
    glow(x,y,33,c+'66')
    for(let n=0;n<4;n++){
      rect(x-12-n,y-9+n*5,24+n*2,5,'#352932')
      rect(x-12-n,y-9+n*5,24+n*2,2,c)
    }
    label(text,x,y+25,10,c)
  }
  stair(southSteps(),'#f6d893','↓ Outside')
  if(current().won)stair(northSteps(),'#86efcc',finalDepth()?'↑ Outside':'↑ Continue')
  else if(!hasBoss())label(trialLocked()?'Sealed':'↑ North stair',900,212,12)
}
