// Difficulty is elected once, at the gift screen. Missing or unknown values are Normal.
function siltEndingReady(){return finished()&&p.outerRealms?.[3]?.won===true}
function difficultyName(id){return id==='story'?'Story':id==='hard'?'Hard':'Normal'}
function difficultyHealth(){return p?.difficulty==='story'?.8:p?.difficulty==='hard'?1.2:1}
function difficultyPower(){return p?.difficulty==='story'?.65:p?.difficulty==='hard'?1.25:1}
function difficultyChoice(){
  if(draft.legacy)return []
  return [['Difficulty · '+difficultyName(draft.difficulty),()=>{
    const pick=id=>()=>{draft.difficulty=id;keepsake()}
    dialog('Choose difficulty','<p>Story · Foes have 20% less health and deal 35% less damage.</p>'+
      '<p>Normal · Standard challenge.</p><p>Hard · Foes have 20% more health and deal 25% more damage.</p>'+
      '<p>This choice stays with your hero across journeys.</p>',
      [['Story',pick('story')],['Normal',pick('normal')],['Hard',pick('hard')],['Back',keepsake]])
  }]]
}

// Use the original warnings, collision and roll windows. Later journeys add
// a combination to every rotation, alternating the finisher every four attacks.
function journeyMove(a,type){
  if(a.echoCourt){
    const line=courtWaves[sanctuaryReturn.wave].moves[a.kind]
    return line[a.step%line.length]
  }
  if(!p?.ng||a.dummy)return type
  const beat=a.step%4
  if(beat<2)return type
  const alternate=(Math.floor(a.step/4)+p.ng)%2===0
  if(a.boss||a.ward)return beat===2?(alternate?'cross':'crown'):(alternate?'spiral':'rush')
  if(['mage','siren','herald','prism','mortar'].includes(a.kind))
    return beat===2?'blink':alternate?'chime':'spiral'
  if(['archer','thornbow','spitter'].includes(a.kind))
    return beat===2?'briar':alternate?'snipe':'mortar'
  if(a.big||['guard','tollkeeper','crab'].includes(a.kind))
    return beat===2?'quake':alternate?'rush':'ember'
  return beat===2?'rush':alternate?'cross':'cut'
}

// Append only. The existing achievements screen keeps locked text private.
const honorStart=milestones.length
const honors=[
  ['Six answers','Answer a carved verse in every realm.',()=>p.ritual?.solved===63,'Stone Reader'],
  ['A house of voices','Enter all six rooms described by the archivist’s loose leaves.',()=>p.builds?.rooms===63,'Keeper of Keys'],
  ['Only silence remains','Clear the Court of echoes at the Sanctuary.',()=>p.courtWon===true,'Last Witness'],
  ['An unbroken seal','Clear the Court of echoes without drinking a flask.',()=>p.courtDry===true,'The Unquenched'],
  ['Twice crowned','Defeat all six rulers again in NG+.',()=>p.ng>0&&finished(),'Bearer of Two Dawns'],
  ['Through iron','Defeat all six rulers on Hard.',()=>p.difficulty==='hard'&&finished(),'Ironheart']
]
for(const [name,hint,check] of honors)milestones.push([name,hint,check])
function honorEarned(i){
  return Number.isInteger(i)&&i>=0&&i<honors.length&&p.feats?.includes(honorStart+i)
}
function heroHonor(){
  return ' · '+difficultyName(p.difficulty)+(honorEarned(p.titleId)?' · '+honors[p.titleId][3]:'')
}
function titleMenu(){
  award()
  const opts=[]
  function wear(i){p.titleId=i;save();heroSheet()}
  honors.forEach(([, , ,title],i)=>{
    if(honorEarned(i))opts.push([title,()=>wear(i),p.titleId===i])
  })
  if(honorEarned(p.titleId))opts.push(['Remove title',()=>wear(-1)])
  dialog('Titles','<p>Earn titles through achievements. Your chosen title appears on the hero sheet.</p>'+
    (opts.length?'':'<p>No titles earned yet.</p>'),[...opts,['Back',heroSheet]])
}

// The Court is a temporary arena. The durable save remains on the original
// side of the door. Combat runs on a separate hero and never edits that save.
const courtWaves=[
  {name:'The gate',color:'#f5ad72',hp:2150,moves:{
    duelist:['rush','cut','blink','stab','ember'],thornbow:['briar','snipe','fan','cross']}},
  {name:'Low tide',color:'#76e5ec',hp:2650,moves:{
    tollkeeper:['chime','rush','quake','sweep'],siren:['ebb','orbit','mortar','blink','fan']}},
  {name:'The empty feast',color:'#d393f1',hp:2300,moves:{
    mantis:['blink','cut','briar','stab'],bulwark:['rush','quake','lance','ember'],prism:['cross','rain','fan','snipe']}},
  {name:'The last witness',color:'#ff6e8e',hp:10000,moves:{
    herald:['crown','rush','cut','spiral','blink','chime','cross','snipe','quake']}}
]
function inCourt(){return !!sanctuaryReturn?.court}
function courtMenu(){
  if(!finished()||trip()||sanctuaryReturn)return
  dialog('Court of echoes','<p>Four waves. One belt of flasks. No resting between waves.</p>'+
    '<p>The court borrows your likeness. Your gear and runes stay safe. Leaving or closing the game ends the attempt.</p>'+
    '<p>'+(p.courtWon?'The court remembers you. Replay for the challenge.':'First victory · 12,000 runes and 12 ore.')+'</p>',
    [['Enter court',enterCourt],['Back',()=>sanctuaryMenu()]])
}
function enterCourt(){
  if(!finished()||trip()||sanctuaryReturn)return
  save()
  const copy=JSON.parse(JSON.stringify(p))
  sanctuaryReturn={court:true,wave:0,zone,fire,p,enemies,loot,finds,shots,zones,drop,fx,ambushes,
    ground:ground.slice(),cachesOnGround,stealthPatches,allyUnit,delayedBlades,field}
  p=copy;zone=5;ground.fill(0)
  // Match the rounded octagon painted below. No fresh world-size canvas.
  for(let y=-26;y<=26;y++){
    const width=Math.min(36,52-Math.abs(y)),center=225+(60+y)*N
    ground.fill(1,center-width,center+width+1)
  }
  loot=[];finds=[];cachesOnGround=[];stealthPatches=[];ambushes=[];drop=null;field=null;allyUnit=null
  Object.assign(p,{hp:hp(),sp:sp(),mp:mp(),flasks:p.capacity,echoUsed:false,vialReady:true,riding:false})
  courtWave()
}
function courtWave(){
  const i=sanctuaryReturn.wave,w=courtWaves[i]
  Object.assign(p,{x:902,y:308,dir:-Math.PI/2,immune:1,lock:0,pending:null,roll:0,swing:0,flash:0})
  shots=[];zones=[];fx=[];delayedBlades=[]
  enemies=Object.keys(w.moves).map((kind,j,all)=>{
    const x=902+86*(j-(all.length-1)/2),y=188
    const max=Math.round(w.hp*ngHealthMult())
    return {...wildFoe(kind,x,y),echoCourt:true,state:'chase',max,hp:max,threat:1+i*.12,big:i===3}
  })
  chime(440);play();refreshPrompt();say('Wave '+(i+1)+'/4 · '+w.name,2.2)
}
function courtFall(){
  if(!inCourt()||mode!=='play'||enemies.some(a=>a.hp>0))return
  const i=sanctuaryReturn.wave
  if(i<3){
    dialog(courtWaves[i].name+' · Cleared','<p>Wave '+(i+2)+' · '+courtWaves[i+1].name+'</p>'+
      '<p>'+p.flasks+' flasks remain.</p>',[['Next wave',()=>{sanctuaryReturn.wave++;courtWave()}],['Withdraw',()=>exitCourt(false)]])
  }else{
    dialog('Court of echoes','<p>The last witness is silent. A thousand empty seats turn toward you.</p>'+
      (p.courtWon?'':'<p>+12,000 runes · +12 ore</p>'),[['Claim victory',()=>exitCourt(true)]])
  }
}
function courtLoss(){
  dialog('Your echo faded','<p>The court releases you. Your runes are safe.</p>',[['Return',()=>exitCourt(false)]])
}
function courtPause(){
  dialog('Court of echoes · '+(sanctuaryReturn.wave+1)+'/4','<p>Withdraw to end this attempt and return to the Sanctuary.</p>',
    [['Resume',play],['Withdraw',()=>exitCourt(false)]])
}
function exitCourt(won){
  if(!inCourt())return
  const s=sanctuaryReturn,dry=p.flasks===p.capacity,seconds=p.seconds
  ground.set(s.ground)
  ;({zone,fire,p,enemies,loot,finds,shots,zones,drop,fx,ambushes,cachesOnGround,stealthPatches,allyUnit,delayedBlades,field}=s)
  sanctuaryReturn=null
  p.seconds=seconds
  if(won){
    if(!p.courtWon){p.runes+=12000;p.ore+=12}
    p.courtWon=true
    if(dry)p.courtDry=true
  }
  save();play();refreshPrompt();say('Returned from the court',1.8)
}
function drawCourt(){
  const w=courtWaves[sanctuaryReturn.wave],c=w.color
  rect(p.x-W,p.y-H,W*2,H*2,'#0e0b17')
  glow(902,242,196,c+'33')
  for(let r=0;r<=10;r+=5){
    const x=902,y=242,h=106-r,b=146-r
    poly(r===0?c:r===5?'#5c4958':'#302637',
      x-b+40,y-h,x+b-40,y-h,x+b,y-h+40,x+b,y+h-40,x+b-40,y+h,x-b+40,y+h,x-b,y+h-40,x-b,y-h+40)
  }
  for(let r of [36,42,82,86]){
    ctx.beginPath();ctx.arc(902,242,r,0,Math.PI*2);ctx.strokeStyle=c+'66';ctx.lineWidth=1;ctx.stroke()
  }
  for(let j=0;j<12;j++){
    const t=j*Math.PI/6+time*.06,x=902+84*Math.cos(t),y=242+84*Math.sin(t)
    poly(c,x,y-4,x+2,y,x,y+4,x-2,y)
  }
  for(let side of [-1,1])for(let i=-2;i<=2;i++){
    const x=902+i*48,y=242+side*118
    rect(x-7,y-14,14,24,'#534451');rect(x-9,y-14,18,4,'#88717c')
    glow(x,y-16,16,c+'aa');disk(x,y-16,3,c)
  }
  label(w.name,902,144,11,c)
}
