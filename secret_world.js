// The two hands are permanent. Guard progress and the crossing flash belong
// to one live hero only, so neither carries across saves or between slots.
const ashUrn={x:240,y:820},tideClock={x:620,y:1580}
const crackedArch={x:84,y:980},cradleGate={x:900,y:1610}
const starPuzzle=new WeakMap()
function starState(){
  if(!starPuzzle.has(p))starPuzzle.set(p,{held:0,arrival:0})
  return starPuzzle.get(p)
}
function claimHand(bit,at){
  p.astrolabe=(p.astrolabe||0)|bit
  const whole=(p.astrolabe&3)===3
  chime(whole?784:523);burst(at,'#ffecb3')
  if(whole)burst(p,'#beb5ff')
  save()
  const gift=whole?'Both hands unite into the Astral Astrolabe':bit===1?'Broken Gnomon':'Salt Moon-Hand'
  if(bit===1){
    dialog('Hollow Scribe','<p>“One hand was kept in ash; its twin sank where salt-bells drown. At midnight, raise thy shield to the moonless tide. Bring both hands to the Western Cliff when the sun has no shadow.”</p><p>'+gift+'</p>',[['Continue',play]])
  }else say(gift,4)
}
function cradleAction(){
  if(!p||trip()||sanctuaryReturn||mode!=='play')return null
  const back=zone===9,at=back?cradleGate:crackedArch
  if(!back&&(zone!==0||!(p.astrolabe&4)&&!(p.night&&(p.astrolabe&3)===3)))return null
  if(D(p,at)>(back?12:30)||activeBoss())return null
  return {...at,prompt:back?'☾ Return to Ashlands':p.astrolabe&4?'☾ Cross the rift':'☾ Align the Astrolabe',act(){
    if(!cradleAction()||D(p,at)>30)return
    p.astrolabe|=4
    syncFog();rememberPatrols();resetLeap();clearRide()
    p.homeZone??=zone;p.homeFire??=fire
    zone=back?0:9;fire=current().lastFire??0
    enemies=[];fx=[];delayedBlades=[];p.pending=null
    build();applyPasses()
    const {x,y}=back?crackedArch:cradleGate
    Object.assign(p,nearFree(x,y),{roll:0,lock:0,swing:0,immune:1})
    if(allyUnit)Object.assign(allyUnit,nearFree(p.x+18,p.y))
    populate();restorePatrols();markSeen();refreshPrompt()
    starState().arrival=time+1.6
    burst(p,'#dbd6ff');tone(196,1.4);tone(294,1.2);tone(493,.9)
    say(realms[zone][0],3);save()
  }}
}
const cradleChests=()=>[0,4,10,14,15].map((n,i)=>spot(nodes[n].x+(i%2?54:-54),nodes[n].y+42,10))
function cradleTick(dt){
  const s=starState()
  if(trip()||sanctuaryReturn){s.held=0;return false}
  if(zone===0&&!(p.astrolabe&1)){
    if((p.roll&&D(p,ashUrn)<21)||(p.swing>0&&arcHit(p,ashUrn,Math.min(p.range||54,84),p.half||1.7))||
        shots.some(a=>a.ally&&D(a,ashUrn)<13)){
      claimHand(1,ashUrn);return true
    }
  }
  if(zone===1&&!(p.astrolabe&2)&&p.night&&D(p,tideClock)<=36&&Math.sin(p.dir)>.35&&guarding()){
    const n=Math.floor(s.held*5)
    s.held+=dt
    if(Math.floor(s.held*5)>n)tone(174+n*24,.35,'sine',196+n*24)
    if(s.held>=2.5-1e-8){s.held=0;claimHand(2,tideClock)}
  }else s.held=0
  if(zone===9){
    const r=current()
    if(r.cradleLoot!==31)cradleChests().forEach((a,i)=>{
      if((r.cradleLoot&(1<<i))||D(a,p)>20)return
      r.cradleLoot|=1<<i
      const gift=i===4?grantStoryCharm(36):giveStone(i<2?'somber':'stones',5)
      burst(a,'#ffefb5');chime(659);say('Star coffer'+gift,3);save()
    })
  }
  return false
}
function drawCradle(){
  if(trip()||sanctuaryReturn)return
  const s=starState(),pale='#fff4c4'
  if(zone===0&&D(p,ashUrn)<400||zone===1&&D(p,tideClock)<400){
    const {x,y}=zone?tideClock:ashUrn,raised=p.astrolabe&(zone?2:1)
    if(zone)for(let k=0;k<8;k++){
      const gap=raised?18:0,u=32+Math.sin(k+time)*4
      for(const d of [-1,1])rect(x+d*gap+(d<0?-u:0),y-13+4*k,u,3,'#5097ae88')
    }
    const v=y+(zone?0:23)
    shadow(x,v,25);disk(x,v-5,17,'#614c44');disk(x,v-6,14,'#ab9264')
    for(let i=0;i<12;i++)disk(x+12*Math.cos(i*.524),v-6+12*Math.sin(i*.524),1,'#413447')
    poly('#302536',x,v-4,x-2,v-20,x+7,v-5)
    if(!zone){
      if(!raised){
        disk(x,y-5,6,'#a47855');rect(x-5,y-12,10,3,'#e7b379');rect(x-3,y-10,6,2,'#48333c')
      }else{
        glow(x,y-16,27,'#ddeaff77')
        poly('#dbd9ffc9',x,y-24,x-10,y,x+8,y);disk(x,y-24,6,'#cdcaffbe')
      }
    }else if(s.held){
      ctx.beginPath();ctx.arc(x,v-6,24,-Math.PI/2,Math.PI*(.8*s.held-.5))
      ctx.strokeStyle=pale;ctx.lineWidth=3;ctx.stroke()
      glow(x,v-6,35,'#ffd99166')
    }
  }
  if(zone!==0&&zone!==9)return
  const gate=zone===0?crackedArch:cradleGate
  if(D(p,gate)<420){
    const {x,y}=gate,flash=Math.max(0,s.arrival-time)
    if(zone===9||(p.astrolabe&4)){
      for(let k=1;k<=6;k++){
        const u=x-k*13,v=y+Math.sin(time*3+k)*2
        poly('#b1a3e0bb',u-7,v,u,v-5,u+7,v,u,v+5)
      }
      glow(x,y-12,34,'#c7a6ff88')
      if(flash)rect(x-7*flash,y-190,14*flash,190,'#ccbfffaa')
    }
    for(const d of [-1,1]){
      const u=x+d*16
      rect(u-4,y-31,9,34,'#746987');rect(u-4,y-31,3,33,'#f1e7db')
      rect(u-6,y-33,13,5,'#c8bfd1')
      poly('#cfc8bb',u-5*d,y-32,u+4*d,y-32,x+4*d,y-46,x+2*d,y-41)
    }
  }
  if(zone!==9)return
  cradleChests().forEach(({x,y},i)=>{
    if(current().cradleLoot&(1<<i))return
    rect(x-9,y-12,18,12,'#49395a');rect(x-9,y-9,18,2,pale)
    glow(x,y-10,23,'#dfc9ff95');label('✦',x,y-14,11,pale)
  })
}

// Cradle enemies share the base game's attack ownership and stagger rules.
// Their names double as their bestiary keys.
const astrals=['astral crucible knight','glass seraph','hollow chorister']
const vessel=a=>zone===9&&!trip()&&a.boss&&!a.side&&!a.field&&!a.rival
Object.assign(enemyBook,{
  [astrals[0]]:[210,69,'lance sweep leap slam'],
  [astrals[1]]:[129,84,'spiral blink fan spiral'],
  [astrals[2]]:[155,55,'chime ebb chime rain']
})
Object.assign(moveBook,{rekindle:[386,Math.PI,3.8]})
areaMoves.add('rekindle')
{
  const hpBase=enemyHealth,levelBase=expectedLevel,powerBase=enemyPower,rewardBase=runeReward,poiseBase=stanceMax
  expectedLevel=a=>zone===9?72:levelBase(a)
  enemyHealth=(kind,ward)=>{
    if(zone!==9)return hpBase(kind,ward)
    const n=kind==='boss'?20700:(ward?400:enemyBook[kind][0])*4.85
    return Math.round(n*1.35*ngHealthMult())
  }
  enemyPower=a=>{
    if(zone!==9)return powerBase(a)
    const base=t=>a.side?61+t*14+a.phase*6:a.boss?47+t*12+(a.phase-1)*7:
      a.ward?33+t*6*1.52:a.big?28+t*6*1.27:a.kind==='hound'?15+t*6:19+t*6
    return powerBase(a)*base(5)/base(6)*1.28
  }
  runeReward=a=>{
    if(zone!==9)return rewardBase(a)
    if(vessel(a))return 45000
    const worth=levelCost(a.boss?57:trip()?53+Math.min(6,trip().d):Math.round(51+realmDepth(a.hy??900)*7))
    const share=a.nightWarden?2.6:a.boss?(a.side?1.8:4.2):a.ward?.7:a.big?.13:.075
    return 2.8*worth*share*(a.affix?2:1)*(a.farm?2.4:1)
  }
  stanceMax=a=>a.kind===astrals[0]?185:vessel(a)&&a.state==='wind'&&a.type==='rekindle'?80:poiseBase(a)
  const populateBase=populate
  populate=function(){
    populateBase()
    if(zone!==9||trip()||sanctuaryReturn)return
    let i=0
    for(const a of enemies){
      if(a.boss||a.ward||a.march||a.raid||a.nightWarden||a.eclipse||a.denWolf||a.nocturnal||a.rooted||a.disguised)continue
      if(!a.farm&&i%4===3){i++;continue}
      const kind=astrals[i++%3]
      const ratio=enemyBook[kind][0]/enemyBook[a.kind][0]
      a.kind=kind;a.big=kind===astrals[0];a.hp=a.max=Math.round(a.max*ratio)
    }
  }
  const stageBase=stages,moveBase=chooseMove,hazardBase=bossHazards,resolveBase=resolveMove,windBase=windUp
  stages=a=>vessel(a)?3:stageBase(a)
  const patterns=[
    ['blink','sweep','rush','combo','spin'],
    ['crown','leap','ebb','spin','spiral','rush'],
    ['orbit','rekindle','leap','combo','crown','blink','spin','spiral','sweep']
  ]
  chooseMove=(a,d)=>{
    if(!vessel(a))return moveBase(a,d)
    const pattern=patterns[a.phase-1]
    return pattern[a.step%pattern.length]
  }
  bossHazards=(a,power)=>{
    if(!vessel(a))return hazardBase(a,power)
    if(a.phase===2&&a.type==='crown'){
      const t=angle(a,p)
      for(let n=0;n<3;n++)for(const d of [0,Math.PI]){
        const theta=t+n*.65+d
        for(let r=38;r<145;r+=41)tell(a.x+r*Math.cos(theta),a.y+r*Math.sin(theta),22,a.wind+n*.42,power*.85)
      }
    }
    if(a.phase===3&&a.type==='orbit'){
      for(const d of [1,-1])for(let n=1;n<5;n++)tell(a.x+d*n*34,a.y-4*n*n,26,a.wind+n*.14,power*.93)
    }
  }
  windUp=(a,type,power,r,h,delay)=>{
    windBase(a,type,power,r,h,delay)
    if(vessel(a)&&type==='rekindle'){
      a.wind=a.timer=3.8
      say('Healing pulse · Break its stance',2.4)
    }
  }
  resolveMove=(a,power,d)=>{
    if(vessel(a)&&a.type==='rekindle'){
      a.hp=Math.min(Math.ceil(a.max/3),a.hp+Math.ceil(a.max*.055))
      burst(a,'#fff9b4');tone(747,.45)
      a.state='recover';a.timer=.8;return
    }
    if(a.kind===astrals[2]&&a.type==='chime'){
      for(const b of enemies)if(b.hp>0&&!b.boss&&b.hp<b.max&&D(a,b)<135){
        b.hp=Math.min(b.max,b.hp+Math.round(b.max*.12));burst(b,'#ffe1a3')
      }
      if(D(a,p)<92&&!p.roll&&!p.immune&&sight(a,p)){p.delay=Math.max(p.delay,1.9);say('Hushed · Stamina recovery delayed',1.2)}
    }
    resolveBase(a,power,d)
  }
  const baseKnight=knight
  knight=function(a,hero){
    const type=hero?-1:astrals.indexOf(a.kind)
    if(type<0&&!vessel(a))return baseKnight(a,hero)
    ctx.save();ctx.translate(a.x,a.y)
    const drift=type===1?Math.sin(time*4+a.x)*4-8:0
    const wing=type===1||vessel(a)&&a.phase===3
    if(wing){
      const size=type===1?1:2.4
      for(const side of [-1,1]){
        ctx.save();ctx.translate(0,-20*size+drift);ctx.scale(side*size,size)
        ctx.rotate(Math.sin(time*3)*.22)
        for(let j=0;j<5;j++)poly(j%2?'#e4d7f0':'#fffadf',2,6,9,-7+j*3,27-j*2,-20+j*7,16-j,1+j*2)
        ctx.restore()
      }
    }
    if(type===0){
      const x=Math.cos(a.dir)<0?-12:12
      rect(x,-43,2,43,'#e3b969');poly('#fff1aa',x-3,-41,x+1,-53,x+5,-41)
    }
    if(type===2){
      ctx.strokeStyle='#e2b46d';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,-21,14,0,Math.PI*2);ctx.stroke()
      poly('#9087b9',0,-27,-14,-2,14,-2)
    }
    if(vessel(a)&&a.state==='wind'&&a.type==='rekindle'){
      ctx.strokeStyle='#ffe990';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,-24,42,-Math.PI/2,Math.PI*(1.5-2*a.timer/a.wind));ctx.stroke()
    }
    ctx.restore()
    if(drift){ctx.save();ctx.translate(0,drift)}
    baseKnight(a,hero)
    if(drift)ctx.restore()
  }
}
function cradleDeath(a){
  if(zone!==9||trip()||sanctuaryReturn)return false
  if(a.kind===astrals[2]&&Math.random()<.25)giveStone('somber',Math.random()<.12?5:4)
  if(!vessel(a))return false
  if(current().won)return true
  current().won=true;shots=[];zones=[];p.pending=null
  p.runes+=45000
  if(!p.owned[0].includes(35))p.owned[0].push(35)
  if(!p.armors.includes(15))p.armors.push(15)
  grantStoryCharm(37);chime(784);save()
  doorMessage('The Unborn Dawn · 45,000 runes, Dawnbreak blade and Cradle starlight')
  if(finished())chooseEndingDialog(45000)
  else say('Vesper’s Vessel slain · The first light returns',4)
  return true
}
