// The wilds: how dangerous each part of the world is, and how it answers a hero who outgrows it.
// Realms grow fiercer from their southern entrance toward the northern ring, and foes rise to
// meet a hero who is far above the level a place expects. Fields on foes are optional (tier,
// threat), so old saves load as they were.
const tierNames=['Outer wilds','Deep wilds','Heartland','Ring approach']
const levelCost=L=>Math.round(65+40*L+1.6*L*L)
// Level counts points invested over a fixed start of 5, so the rune cost curve and
// world scaling are the same for old four-stat heroes and new eight-stat heroes.
const heroLevel=()=>5+spentLevels()

function realmDepth(y){return Math.max(0,Math.min(1,(1700-y)/1250))}
function realmTier(y){return Math.min(3,Math.floor(realmDepth(y)*4))}
// The stat total a hero is expected to have when fighting here.
function expectedLevel(a){
  if(a.boss)return Math.round(12+lvl()*9)
  if(trip())return Math.round(8+lvl()*9)+Math.min(6,(trip().d||0))
  return Math.round(6+lvl()*9)+realmDepth(a.hy)*7
}
function tuneFoe(a){
  if(a&&!a.dummy&&typeof rollSkin==='function')rollSkin(a)
  if(!a||a.dummy||a.tuned)return a
  a.tuned=1
  const depth=trip()||a.boss||a.side?0:realmDepth(a.hy)
  a.tier=trip()||a.boss||a.side?0:realmTier(a.hy)
  const over=Math.max(0,heroLevel()-expectedLevel(a))
  const hpMult=(1+depth*.65)*(1+Math.min(.75,over*.032))
  a.threat=(1+depth*.38)*(1+Math.min(.5,over*.022))
  a.max=a.hp=Math.round(a.max*hpMult)
  return a
}
let lastTier=-1
function tickWilds(){
  if(trip()||sanctuaryReturn)return
  const t=realmTier(p.y)
  if(lastTier>=0&&t>lastTier)say((typeof biomeName==='function'?biomeName():tierNames[t])+' · foes grow fiercer',2.2)
  lastTier=t
}

// ── Creature families. They are not knights: each has its own body, pace and habits. ──
Object.assign(enemyBook,{
  wolf:   [72,122,'rush cut rush'],
  bat:    [46,132,'stab blink stab'],
  crab:   [236,40,'quake sweep nova'],
  spitter:[118,0,'fan arrow fan'],
  bones:  [96,70,'sweep stab lance'],
  mimic:  [214,98,'cut rush nova'],
  ogre:   [430,38,'quake nova sweep']
})
const kindPower={wolf:.72,bat:.5,crab:1.1,spitter:.8,bones:.9,mimic:1.3,ogre:1.45}
const bigKinds=new Set(['crab','ogre','mimic'])
// Which families roam each realm, most common first.
const realmFamilies=[
  ['wolf','bones','spitter','ogre'],['crab','bat','bones','spitter'],['wolf','spitter','ogre','bat'],
  ['bat','bones','crab','mimic'],['ogre','crab','wolf','bones'],['bat','mimic','bones','ogre']
]
const groupSize={wolf:3,bat:3,spitter:2,bones:2,crab:1,ogre:1,mimic:1}
const affixes=['Frenzied','Volatile','Warded','Vampiric']
let ambushes=[]

function wildFoe(kind,x,y,i=-1){
  const max=enemyHealth(kind,false)
  return {i,kind,ward:false,x,y,hx:x,hy:y,max,hp:max,boss:false,big:bigKinds.has(kind),dir:1.6,
    state:'patrol',timer:0,flash:0,swing:0,step:0,frozen:0,
    ...(kind==='spitter'?{rooted:1}:{}),...(kind==='mimic'?{disguised:1}:{})}
}
// Families gather between the rooms, along the roads, so travel itself is dangerous.
function spawnWilds(){
  ambushes=[]
  if(trip()||sanctuaryReturn)return
  const R=seed(5309+zone*73+(p.seed||1)%991),fam=realmFamilies[tz()]
  const spots=roadLines.map(line=>line[Math.floor(line.length*(.3+R()*.4))]).filter(s=>s&&s.y>470)
  const keep=[...fires,...nodes.slice(0,20)]
  for(const s of spots){
    if(keep.some(a=>D(a,s)<120))continue
    const roll=R()
    // Leave the approach road below the first flame quiet: no ambush right out of the gate.
    if(roll<.18&&D(s,fires[0])<240)continue
    if(roll<.18){ambushes.push({x:s.x,y:s.y,kind:fam[Math.floor(R()*2)],done:false});continue}
    if(roll>.82)continue
    const kind=fam[Math.min(fam.length-1,Math.floor(R()*R()*fam.length*1.6))]
    if(kind==='mimic')continue
    for(let n=0;n<groupSize[kind];n++){
      const t=R()*Math.PI*2,at=nearFree(s.x+Math.cos(t)*(n?34:0),s.y+Math.sin(t)*(n?34:0),kind==='ogre'?12:8)
      const f=championRoll(tuneFoe(wildFoe(kind,at.x,at.y)),R);f.pack=1;enemies.push(f)
    }
  }
  // A few treasure chests in the deeper realms are not what they seem.
  if(fam.includes('mimic'))for(let n=0;n<2;n++){
    const k=3+Math.floor(R()*16),a=nodes[k],at=nearFree(a.x-30,a.y+36,10)
    if(!fires.some(f=>f.i===k))enemies.push(championRoll(tuneFoe(wildFoe('mimic',at.x,at.y,k)),()=>1))
  }
  // About a third of the realm's ordinary soldiers are replaced by its local creatures.
  for(const a of enemies){
    if(a.wild||a.boss||a.side||a.ward||a.nightWarden||a.i===vault()||R()>.36)continue
    const kind=fam[Math.floor(R()*Math.min(3,fam.length))]
    if(kind==='mimic')continue
    Object.assign(a,{kind,big:bigKinds.has(kind),tuned:0,max:enemyHealth(kind,false)});a.hp=a.max
    if(kind==='spitter')a.rooted=1
    tuneFoe(a)
  }
  // Any ordinary foe may rise as a champion.
  for(const a of enemies)if(!a.wild&&!a.boss&&!a.side&&!a.ward&&!a.nightWarden)championRoll(a,R)
}
function championRoll(a,R){
  a.wild=1
  if(a.affix||a.boss||R()>(.045+lvl()*.01))return a
  a.affix=affixes[Math.floor(R()*affixes.length)]
  a.max=a.hp=Math.round(a.max*1.8);a.threat=(a.threat||1)*1.25
  return a
}
const foeName=a=>(a.affix?a.affix+' ':'')+({wolf:'Ash wolf',bat:'Carrion bat',crab:'Shellback',spitter:'Bloom spitter',bones:'Restless bones',mimic:'Hungering chest',ogre:'Barrow ogre',wisp:'Ember wisp',stalker:'Night stalker'}[a.kind]||a.kind[0].toUpperCase()+a.kind.slice(1))

// Ambushes spring once per visit when the hero walks into them.
function tickAmbush(){
  for(const m of ambushes){
    if(m.done||D(p,m)>70)continue
    m.done=true
    const n=groupSize[m.kind]+1
    for(let k=0;k<n;k++){
      const t=k/n*Math.PI*2,at=nearFree(p.x+Math.cos(t)*130,p.y+Math.sin(t)*110,8)
      const a=tuneFoe(wildFoe(m.kind,at.x,at.y));a.state='chase';a.wild=1;a.hx=p.x;a.hy=p.y
      enemies.push(a)
    }
    tone(150,.5,'sawtooth',90);say('Ambush!',1.6)
  }
}
// Special behaviour each frame. Returning true skips the normal brain this frame.
function wildBrain(a,dt){
  if(a.disguised){
    if(D(p,a)<48||a.hp<a.max){a.disguised=0;a.state='chase';a.timer=.35;tone(120,.4,'sawtooth');say('The chest bares its teeth!',1.6)}
    return true
  }
  if(a.down>0){
    a.down-=dt
    if(a.down<=0&&a.hp>0){a.hp=Math.round(a.max*.5);a.state='patrol';burst(a,'#e8e2d0')}
    return true
  }
  return false
}
// The first fall of restless bones is not the last, unless a heavy blow scatters them.
function wildFall(a,heavy){
  if(a.kind!=='bones'||a.risen||heavy)return false
  a.risen=1;a.hp=1;a.down=3.4;a.state='recover';a.timer=3.4;if(typeof clearEnemyAttacks==='function')clearEnemyAttacks(a);else a.swing=0
  burst(a,'#e8e2d0');say('The bones stir… finish them while they lie',1.8)
  return true
}
function wildDeath(a){
  if(a.affix==='Volatile'){tell(a.x,a.y,74,.65,enemyPower(a)*1.15);tone(90,.6,'sawtooth')}
}

function drawCreature(a){
  const f=a.flash>0,step=a.moving?Math.sin(time*16+a.x):0,tint=(c)=>f?'#ffffff':c
  if(a.affix)glow(0,-14,30,'#ffd24a44')
  if(typeof drawSkinCreature==='function'&&drawSkinCreature(a,tint,step))return true
  switch(a.kind){
    case 'wolf':{
      const c=tint(['#6f6a74','#5d7288','#5f6f52','#6e5a86','#7a6650','#5b4a66'][(zone+(a.skin||0))%6])
      for(const l of [-9,-3,5,10])rect(l,-7+(l%2?step:-step),3,7,'#1a1620')
      poly(c,-15,-15,6,-16,12,-20,18,-14,13,-10,8,-7,-12,-7,-17,-12)
      poly(tint('#2a2430'),-15,-15,-22,-20,-17,-12)
      poly(c,12,-20,14,-26,16,-19);rect(14,-16,3,2,'#ff5a3a')
      break}
    case 'bat':{
      const w=Math.sin(time*22+a.x)*9,y=-24+Math.sin(time*5+a.y)*4
      poly(tint('#3a2a3e'),0,y,-16,y-6-w,-10,y+2,-4,y+3)
      poly(tint('#3a2a3e'),0,y,16,y-6-w,10,y+2,4,y+3)
      disk(0,y,5,tint('#5a3e5e'));rect(1,y-1,2,1,'#ff4040');rect(-3,y-1,2,1,'#ff4040')
      break}
    case 'crab':{
      const c=tint(['#8a4a3a','#3e7f8c','#6b7a3a','#6a4f9a','#8a6a3a','#7a3a5a'][(zone+(a.skin||0))%6])
      for(const l of [-14,-8,8,14])rect(l,-6+(l>0?step:-step),2,6,'#1a1416')
      poly(c,-18,-6,-14,-20,0,-25,14,-20,18,-6,0,-9)
      poly(tint('#c9a87a'),-12,-14,-6,-20,6,-20,12,-14,0,-15)
      poly(c,16,-12,26,-20,28,-10,22,-8);poly(c,16,-6,25,-4,22,2)
      rect(5,-18,2,2,'#ffd25a');rect(9,-18,2,2,'#ffd25a')
      break}
    case 'spitter':{
      const open=a.state==='wind'?4:1
      rect(-2,-16,4,16,tint('#3f5a2a'))
      for(let k=0;k<5;k++){const t=k*1.256+time;poly(tint('#b0436a'),0,-22,Math.cos(t)*12,-22+Math.sin(t)*7,Math.cos(t+.5)*9,-22+Math.sin(t+.5)*5)}
      disk(0,-22,7,tint('#e07a5a'));rect(3,-23-open/2,5,open,'#2a0a14')
      break}
    case 'bones':{
      const c=tint('#d8d2c0')
      if(a.down>0){rect(-10,-3,8,3,c);rect(0,-4,9,2,c);rect(-4,-7,6,5,c);rect(4,-2,3,2,'#ff7050');break}
      rect(-5,-9,2,9+step,c);rect(3,-9,2,9-step,c)
      rect(-1,-20,2,11,c);for(let r=0;r<3;r++)rect(-5,-18+r*3,10,1,c)
      disk(0,-24,5,c);rect(-2,-25,2,2,'#ff7050');rect(1,-25,2,2,'#ff7050')
      rect(5,-19,2,10,c);ctx.save();ctx.translate(7,-12);ctx.rotate(a.swing>0?1.4:.4);rect(-1,-16,2,16,'#9a8f84');ctx.restore()
      break}
    case 'mimic':{
      if(a.disguised){brassBox(0,0);break}
      const jaw=6+Math.sin(time*9)*3
      rect(-11,-12,22,12,tint('#a5592a'));rect(-11,-12,22,2,'#de944c')
      poly(tint('#513023'),-11,-12,11,-12,9,-14-jaw,-9,-14-jaw)
      for(let t=-8;t<=8;t+=4){poly('#f1ead6',t,-12,t+2,-15,t+4,-12);poly('#f1ead6',t,-14-jaw,t+2,-11-jaw,t+4,-14-jaw)}
      poly('#c0304a',-2,-12,6,-8,10,-4,4,-9)
      for(const l of [-8,-3,3,8])rect(l,0,2,3+(l>0?step:-step),'#1a1416')
      break}
    case 'ogre':{
      const c=tint(['#6b5a4a','#4a6a6a','#5b6b4a','#5a4a6a','#6a5a3a','#4a3a4a'][(zone+(a.skin||0))%6])
      ctx.scale(1.25,1.25)
      rect(-8,-10,6,10+step,'#1a1416');rect(3,-10,6,10-step,'#1a1416')
      poly(c,-12,-10,-14,-28,-4,-36,10,-32,14,-12)
      disk(6,-32,6,c);rect(7,-33,3,2,'#ffb35a')
      ctx.save();ctx.translate(12,-20);ctx.rotate(a.state==='wind'?-1:a.swing>0?1.5:.5)
      rect(-2,-22,4,22,'#5a3e28');rect(-5,-28,10,9,'#3a2a1c');ctx.restore()
      break}
    default:return false
  }
  return true
}

// ── Spoils. Gear is rare, rarity shows on the ground, and creatures leave parts for crafting. ──
const partKinds=['wolf','bat','crab','spitter','bones','mimic','ogre']
const partNames=['Ash fang','Bat membrane','Shell plate','Spore sac','Grave dust','Mimic tongue','Ogre marrow']
const rarities=[['Common','#cfd6dc'],['Uncommon','#6fe08a'],['Rare','#58b8ff'],['Legendary','#ffb347']]
const realmPools=[[1,2,3,5,6,7,25],[2,3,5,6,7,8,26,27],[3,4,6,8,27,28,29],[4,6,7,8,28,29,30],[4,5,6,8,25,29,30],[4,6,7,8,27,28,29,30]]
function prepareSpoils(){if(p){p.parts??=[0,0,0,0,0,0,0];p.marks??=0}}
function gearChance(a){return a.ward?1:Math.min(1,(a.affix?.45:a.nightWarden?.6:.035+(a.tier||0)*.012+lvl()*.004)*(hunted(6)?1.3:1)*discovery())}
function rollRarity(a){
  const r=Math.random()+(a.affix?.28:0)+(a.ward?.22:0)+(a.tier||0)*.045+lvl()*.03
  return r>1.14?3:r>.93?2:r>.6?1:0
}
function rollItem(rar){
  const pool=realmPools[tz()]
  if(rar===0)return Math.random()<.6?9:10
  if(rar===1)return pool[Math.floor(Math.random()*pool.length)]
  const forged=[];for(let k=0;k<=Math.min(5,zone)*2+1;k++)forged.push(32+k)
  if(rar===2)return zone>0&&Math.random()<.5?forged[Math.floor(Math.random()*forged.length)]:pool[Math.floor(Math.random()*pool.length)]
  const fresh=[...pool,...forged].filter(i=>i>=20&&!p.owned[0].includes(i-20))
  return fresh.length?fresh[Math.floor(Math.random()*fresh.length)]:forged[Math.floor(Math.random()*forged.length)]
}
// Called once per kill. Returns a ground drop or null.
function spoils(a){
  prepareSpoils()
  const k=partKinds.indexOf(a.kind)
  if(k>=0&&Math.random()<(a.affix?1:.32)){
    const n=a.affix?2:1;p.parts[k]+=n;say('+'+n+' '+partNames[k],1.4)
  }
  if(a.affix){p.marks++;say('Champion felled · +1 Champion\'s mark',1.8)}
  if(Math.random()<(a.affix?.6:a.big?.14:.08))cachesOnGround.push({x:a.x+12,y:a.y,mat:Math.floor(Math.random()*6),qty:1+Number(a.big),id:-1})
  if(a.boss||Math.random()>=gearChance(a))return null
  const rar=rollRarity(a)
  return {x:a.x,y:a.y,item:rollItem(rar),rar}
}
function drawDrop(a){
  const y=a.y+Math.sin(time*3+a.x)*2,c=rarities[a.rar??1][1]
  if(a.rar===3){rect(a.x-1,y-70,2,70,c+'66');glow(a.x,y,34,c+'aa')}
  glow(a.x,y,a.rar>=2?28:21,c+'99');poly(c,a.x-4,y,a.x,y-9,a.x+4,y,a.x,y+6)
}

// ── Hunter's bench: parts from the wilds, worked with common materials. Append-only list. ──
// cost: [parts×7, materials×6, champion marks]; once: permanent upgrade, else repeatable.
const huntRecipes=[
  ['Fang-lined grip','Permanent +6% weapon damage',[6,0,0,0,0,0,0, 4,0,0,0,0,0, 0],1],
  ['Membrane cloak','Rolls cost 4 less stamina',[0,6,0,0,0,0,0, 0,3,0,0,0,0, 0],1],
  ['Shell-plate mail','Take 7% less damage',[0,0,5,0,0,0,0, 0,0,0,4,0,0, 0],1],
  ['Spore censer','Flasks heal 8 more percentage points',[0,0,0,5,0,0,0, 0,0,0,0,0,3, 0],1],
  ['Grave-dust ward','Permanent +40 health',[0,0,0,0,6,0,0, 0,0,0,0,3,0, 0],1],
  ['Marrow tonic','Permanent +25 stamina',[0,0,0,0,0,0,3, 0,0,3,0,0,0, 0],1],
  ['Tongue of plenty','Enemies drop gear 30% more often',[0,0,0,0,0,2,0, 0,0,0,0,0,0, 2],1],
  ['Champion\'s crest','Deal 10% more damage to champions, wardens and rulers',[0,0,0,0,0,1,2, 0,0,0,0,0,0, 4],1],
  ['Hunter\'s draught','Refill two flask charges now',[0,1,0,2,0,0,0, 0,0,0,0,0,1, 0],0],
  ['Bone meal','Grind into 3 forge ore',[0,0,0,0,3,0,0, 0,0,0,0,0,0, 0],0],
  ['Trophy exchange','Trade a champion\'s mark for 2 of every common part',[0,0,0,0,0,0,0, 0,0,0,0,0,0, 1],0]
]
const hunted=i=>!!p?.hunted?.includes(i)
const huntCostText=c=>c.map((v,k)=>{
  if(!v)return ''
  const have=k<7?p.parts[k]:k<13?p.stock[k-7]:p.marks,name=k<7?partNames[k]:k<13?material[k-7]:'Champion\'s mark'
  return '<span style="color:'+(have>=v?'#e8dcc0':'#fa9889')+'">'+name+' '+have+'/'+v+'</span>'
}).filter(Boolean).join(' · ')
const canHunt=i=>huntRecipes[i][2].every((v,k)=>(k<7?p.parts[k]:k<13?p.stock[k-7]:p.marks)>=v)
function hunterBench(back=()=>workshop()){
  prepareSpoils();p.hunted??=[]
  const inv=partNames.map((n,k)=>n+' '+p.parts[k]).join('　')+'　◈ Marks '+p.marks
  dialog('Hunter\'s bench','<p class="stock">'+inv+'</p><p>Parts come from the creatures of the wilds. Champions leave marks.</p><div id="bench"></div>',[['Back',back]])
  huntRecipes.forEach(([n],i)=>{
    const b=document.createElement('button'),done=huntRecipes[i][3]&&hunted(i)
    b.textContent=(done?'✓ ':canHunt(i)?'✦ ':'')+n
    b.className=done?'made':canHunt(i)?'possible':''
    b.onclick=()=>huntRecipe(i,back);$('bench').append(b)
  })
}
function huntRecipe(i,back){
  const [n,desc,c,once]=huntRecipes[i],done=once&&hunted(i)
  dialog(n,'<p>'+desc+'</p><p>'+huntCostText(c)+'</p>',[[done?'Owned':canHunt(i)?'Craft':'Missing parts',()=>{
    if(done||!canHunt(i))return
    c.forEach((v,k)=>{if(k<7)p.parts[k]-=v;else if(k<13)p.stock[k-7]-=v;else p.marks-=v})
    if(once)p.hunted.push(i)
    if(i===8)p.flasks=Math.min(p.capacity,p.flasks+2)
    if(i===9)p.ore+=3
    if(i===10)for(let k=0;k<5;k++)p.parts[k]+=2
    p.hp=Math.min(hp(),p.hp+(i===4?40:0));p.sp=sp();tone(720,.5);save()
    dialog('Crafted · '+n,'<p>'+desc+'</p>',[...(!once&&canHunt(i)?[['Make another',()=>huntRecipe(i,back)]]:[]),['Continue',()=>hunterBench(back)]])
  },!!(done||!canHunt(i))],['Back',()=>hunterBench(back)]])
}

// ── Travellers' keepsakes: each finished errand leaves a token of its story; finishing a
// traveller's whole road earns their own gift. Stored in hero.keepsakes (optional).
const keepsakeNames=[
  ['Tide-table oar','Hemp of green shoots','Seat coin','Reflected address','Collector\'s turnstile key','Wrong-way knot'],
  ['Boundary stone chip','Bucket sapling','Window of three chairs','Evening key','Model door','Square of starlight'],
  ['Humming penny','Fish-song scale','Silver needle','Lifted scar thread','Quiet hammer','Early applause']
]
const travellerBoons=['Take 2% less damage','Gain 5% more runes','Deal 3% more damage']
const travellerGifts=[
  ['Ferrywoman\'s knot','Once per rest, a killing blow leaves you standing with 1 health.'],
  ['Surveyor\'s compass','Your map shows every treasure, champion and hidden place you have not yet found.'],
  ['Encore string','After each kill, your next hit within 3 seconds deals 40% more damage.']
]
const keepsakeCount=t=>(p?.keepsakes||[]).filter(id=>Math.floor(id/6)===t).length
const hasGift=t=>keepsakeCount(t)>=6
function keepsakeReward(t){
  p.keepsakes??=[]
  const id=t*6+tz()
  if(p.keepsakes.includes(id))return ''
  p.keepsakes.push(id)
  let text='<p><b style="color:'+travellers[t][1]+'">Keepsake · '+keepsakeNames[t][tz()]+'</b> · '+travellerBoons[t]+' (stacks)</p>'
  if(hasGift(t))text+='<p><b style="color:#ffd24a">'+travellers[t][0].split(' ')[0]+'\'s gift · '+travellerGifts[t][0]+'</b><br>'+travellerGifts[t][1]+'</p>'
  return text
}
// The knot saves you once per rest.
function knotSaves(){
  if(!hasGift(0)||p.knotUsed||p.hp>0)return false
  p.hp=1;p.knotUsed=true;p.immune=1;chime(392);burst(p,'#62ded9');say('The wrong-way knot holds',1.8)
  return true
}
