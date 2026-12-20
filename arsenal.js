// The new arsenal: eight armaments, six vows, six charms, two sets of armour.
const A={weapons:[],vows:[],charms:[],armors:[]}
;[
  [['Velvet censer',30,70,1.60,.50,19,'Heavy leaves a drowsing mist'],{in:'B',ar:'C'},'It once perfumed a queen’s sickroom. Nobody who kept the watch stayed awake.'],
  [['Raptor claws',13,36,.95,.17,9,'Paired cuts that bleed'],{dx:'A',ar:'C'},'Shed talons, strapped to old leather.'],
  [['Switch cleaver',29,52,1.40,.40,17,'Heavy changes between saw and long blade'],{s:'C',dx:'B'},'A smith could not decide, so built both and a hinge.'],
  [['Bastion spear-shield',31,72,.45,.55,20,'Heavy thrusts while guarding the front'],{s:'B',dx:'D'},'The last drill of the Bastion, forged into one piece.'],
  [['Cragbow',40,230,.12,.90,26,'Heavy draws lesser foes into line'],{s:'B',dx:'C'},'Its string is wound with a winch and its patience is short.'],
  [['Spark bottle',22,110,.90,.55,18,'Short elemental bursts'],{dx:'B',ar:'B'},'Something bright is very unhappy inside.'],
  [['Retainer’s rapier',24,64,.35,.32,13,'Deadly ripostes'],{dx:'A'},'Carried by someone who only ever had to strike once.'],
  [['Cairnfall',38,62,1.20,.52,21,'Heavy pulls foes to the stones'],{s:'B',in:'C'},'A wind-worn head of stacked stone that remembers falling.']
].forEach(([tuple,grades,lore])=>{const id=weapons.push(tuple)-1;weaponScale.push({...grades,somber:true});itemLore.weapon[id]=lore;A.weapons.push(id)})
const [censer,claws,cleaver,spearShield,cragbow,sparkBottle,rapier,cairnfall]=A.weapons
bleedWeapons.add(claws)
// Weapon arts: each new arm borrows the art of its nearest older cousin.
for(const cousin of [19,16,5,1,21,10,8,4])artFamily.push(artFamily[cousin])
;[['Shadow step','A short dash that nothing can touch.'],['Storm cut','Cut the air and send it flying.'],['Ward of glass','The next thing thrown at you goes back.'],
  ['Leaping reversal','Roll over the blow and answer it.'],['Velvet breath','Breathe sleep in a narrow cone.'],['Crag shout','Shake the ground and every stance on it.']
].forEach(([name,desc])=>A.vows.push(battleVows.push([name,desc,'Silver scarab'])-1))
;[['Silver wing','+30% runes from scarabs and animals','Light as the thing it was taken from.'],
  ['Jar shard','+22% throwable damage and sleep time','A curved piece of a very good pot.'],
  ['Dreamer’s cameo','+25% damage to sleeping or broken foes','The face on it has its eyes closed.'],
  ['Wind-rider’s plume','+18% damage for 5s after a wind rise','It still tugs upward.'],
  ['Mercy’s seal','Trader prices fall 20% per 3 spared advisors, to 40%','Word travels about who you let live.'],
  ['Quiet lantern','Cracked walls shimmer when near','Its light is only interested in old mortar.']
].forEach(([name,effect,lore])=>{const id=trophyNames.push(name)-1;charmsList.push(effect);itemLore.charm[id]=lore;A.charms.push(id)})
const [silverWing,jarShard,cameo,plumeCharm,mercySeal,quietLantern]=A.charms
;[[['Retainer’s livery',7,.09,12,'Kept colours · Light and quiet'],'Pressed and folded for a household that no longer exists.'],
  [['Stormwatch coat',11,.13,22,'Oiled wool · Steady in any weather'],'Whoever wore it watched the sky for a very long time.']
].forEach(([tuple,lore])=>{const id=vestments.push(tuple)-1;itemLore.armor[id]=lore;A.armors.push(id)})
function fallbackStone(){return somberHere()}
function giveWeapon(id){if(p.owned[0].includes(id))return fallbackStone();p.owned[0].push(id);return weapons[id][0]}
function giveCharm(id){if(p.trophies.includes(id))return fallbackStone();p.trophies.push(id);return trophyNames[id]}
function giveArmor(id){prepareVows();if(p.armors.includes(id))return fallbackStone();p.armors.push(id);return vestments[id][0]}
function giveVow(id){prepareVows();if(p.vows.includes(id))return fallbackStone();p.vows.push(id);return 'Battle vow · '+battleVows[id][0]}

// ── Charm effects ──
const huntBonus=n=>hasCharm(silverWing)?Math.round(n*1.3):n
const arsenalScale=traderScale
traderScale=function(){
  const spared=(p?.advisors||[]).filter(v=>v===1).length
  return arsenalScale()*(hasCharm(mercySeal)?1-Math.min(.4,.2*Math.floor(spared/3)):1)
}
const arsenalItemPower=itemPower
itemPower=n=>Math.round(arsenalItemPower(n)*(hasCharm(jarShard)?1.22:1))
const arsenalSleep=sleepFoe
sleepFoe=function(a){const out=arsenalSleep(a);if(out&&hasCharm(jarShard))a.sleep*=1.22;return out}
const arsenalDamage=damage
damage=function(...a){const n=arsenalDamage(...a);return p.plume>0&&hasCharm(plumeCharm)?Math.round(n*1.18):n}
const arsenalHurt=hurt
hurt=function(a,amount,...rest){
  if(hasCharm(cameo)&&(a.sleep>0||a.openRiposte>0))amount*=1.25
  return arsenalHurt(a,amount,...rest)
}
const arsenalCarry=windCarry
windCarry=function(to){const up=mesaHere()&&to===mesa.land;arsenalCarry(to);if(up)p.plume=5}
const arsenalHidden=drawHidden
drawHidden=function(){
  arsenalHidden()
  if(!hasCharm(quietLantern))return
  for(const s of secrets2())if(s.type==='wall'&&!p.found2.includes(s.id)&&D(p,s)<120)glow(s.x+s.face[0]*17,s.y+s.face[1]*17-4,16+Math.sin(time*4)*4,'#ffe9a088')
}

// ── Weapon specials ──
const ahead=d=>({x:p.x+Math.cos(p.dir)*d,y:p.y+Math.sin(p.dir)*d})
const foesWithin=(at,r)=>enemies.filter(a=>a.hp>0&&!inactive(a)&&D(a,at)<r)
function pullFoes(list,at,steps){for(const a of list)if(!a.boss)for(let j=0;j<steps&&D(a,at)>22;j++)move(a,Math.cos(angle(a,at))*4,Math.sin(angle(a,at))*4)}
let mists=[]
const arsenalStrike=strike
strike=function(heavy,meta={}){
  const w=p.weapon,real=heavy&&meta?.riposteIdx===undefined
  if(w===cleaver){
    if(real)p.longForm=!p.longForm
    const base=weapons[cleaver];const keep=base[2],arc=base[3]
    if(p.longForm){base[2]=keep+28;base[3]=arc*.75}
    try{return arsenalStrike(heavy,meta)}finally{base[2]=keep;base[3]=arc}
  }
  if(real){
    if(w===censer)mists.push({...ahead(46),r:46,t:4,drowse:new Map()})
    if(w===spearShield)p.frontGuard=.7
    if(w===cragbow){const near=foesWithin(p,230).filter(a=>Math.cos(angle(p,a)-p.dir)>.8);for(const a of near)if(!a.boss){const t=ahead(D(p,a));for(let j=0;j<8&&D(a,t)>4;j++)move(a,Math.cos(angle(a,t))*3,Math.sin(angle(a,t))*3)}}
    if(w===cairnfall)pullFoes(foesWithin(p,120),p,8)
  }
  if(w===sparkBottle){
    const power=damage()*(heavy?1.4:.9)
    zones.push({...ahead(52),r:heavy?48:34,t:.18,max:.18,friendly:true,burn:power})
    burst(ahead(52),'#ffd27a');p.swing=.16;p.range=40;p.half=.5;return
  }
  return arsenalStrike(heavy,meta)
}
const arsenalHeavyHit=uniqueHit
uniqueHit=function(a,w,heavy,charged){
  if(w===claws){applyStatus(a,'bleed',14*statusBoost());hurt(a,damage()*.55,false,false,4)}
  return arsenalHeavyHit(a,w,heavy,charged)
}
const arsenalHit=hit
hit=function(amount,attacker=null){
  if(p.frontGuard>0&&attacker&&Math.cos(angle(p,attacker)-p.dir)>.3)amount*=.3
  return arsenalHit(amount,attacker)
}

// ── Vows ──
const arsenalVow=runBattleVow
runBattleVow=function(){
  prepareVows()
  if(p.weaponArt||!A.vows.includes(p.vow))return arsenalVow()
  const id=p.vow,[shadowStep,stormCut,ward,leap,velvet,crag]=A.vows
  const target=enemies.filter(a=>a.hp>0&&!inactive(a)&&D(a,p)<250&&sight(a,p)).sort((a,b)=>D(a,p)-D(b,p))[0]
  p.riding=false;p.cooldown=(id===shadowStep?6:14)*(hasCharm(13)?.75:1);p.lock=.3;p.action='art'
  if(target)p.dir=angle(p,target)
  tone(440,.45,'triangle',720);burst(p,dyes[p.dye]);say(battleVows[id][0],1)
  const power=damage()*(p.armor===5?1.1:1)*((p.goldenVow||0)>0?1.18:1)
  if(id===shadowStep){p.immune=Math.max(p.immune,.45);for(let k=0;k<16;k++)move(p,Math.cos(p.dir)*5,Math.sin(p.dir)*5)}
  if(id===stormCut)volley(p.dir,1,0,power*2.2,300,0,'pierce')
  if(id===ward)p.glassWard=6
  if(id===leap){
    p.immune=Math.max(p.immune,.5);for(let k=0;k<12;k++)move(p,Math.cos(p.dir)*5,Math.sin(p.dir)*5)
    for(const a of foesWithin(p,54))hurt(a,power*2.1,true,true,44)
  }
  if(id===velvet)for(const a of foesWithin(p,110))if(Math.cos(angle(p,a)-p.dir)>Math.cos(.7)&&sight(p,a))sleepFoe(a)
  if(id===crag){zones.push({x:p.x,y:p.y,r:100,t:.3,max:.3,friendly:true});for(const a of foesWithin(p,100))hurt(a,power*.8,true,true,70)}
  return true
}
const arsenalShots=projectiles
projectiles=function(dt){
  if(p.glassWard>0)for(const s of shots)if(!s.ally&&D(s,p)<28){s.ally=true;s.dir+=Math.PI;s.t=Math.max(s.t,.8);s.struck=null;p.glassWard=0;burst(p,'#bfe8ff');chime(760);break}
  return arsenalShots(dt)
}
function tickArsenal(dt){
  for(const k of ['plume','glassWard','frontGuard'])if(p[k]>0)p[k]=Math.max(0,p[k]-dt)
  for(let i=mists.length-1;i>=0;i--){
    const m=mists[i];m.t-=dt
    for(const a of foesWithin(m,m.r)){
      const n=(m.drowse.get(a)||0)+dt
      if(n>1.4&&!(a.sleep>0)){sleepFoe(a);m.drowse.set(a,-9)}else m.drowse.set(a,n)
    }
    if(m.t<=0)mists.splice(i,1)
  }
}
const arsenalUpdate=update
update=function(dt){arsenalUpdate(dt);if(mode==='play')tickArsenal(dt)}
const arsenalRefill=refill
refill=function(){mists=[];if(p)p.plume=p.glassWard=p.frontGuard=0;return arsenalRefill()}
const arsenalScenery=drawTraders
drawTraders=function(){arsenalScenery();for(const m of mists)glow(m.x,m.y,m.r,'#c59cff55')}

// ── Where the new things are found ──
const arsenalWalls=hiddenReward
hiddenReward=function(s){
  const one=k=>{
    if(k==='jar')return giveCharm(jarShard)
    if(k==='silver')return giveCharm(silverWing)
    if(k==='cameo')return giveCharm(cameo)
    if(k==='lantern')return giveCharm(quietLantern)
    if(k==='coat')return giveArmor(A.armors[1])
    if(k.startsWith('weapon'))return giveWeapon(+k.slice(6))
    if(k==='spark')return giveWeapon(sparkBottle)
    if(k==='somber2'){somberHere();somberHere();return 'Two somber stones'}
    if(k==='ancient'){prepareSmithing();p.stones[5]++;return 'An Ancient Smithing Stone'}
    return arsenalWalls({...s,reward:k})
  }
  const got=s.reward.map(one)
  if(s.type==='trick'&&p.found2.filter(id=>id[0]==='k').length===3)got.push(giveArmor(A.armors[0]))
  return got.join(' · ')
}
const arsenalMesa=mesaReward
mesaReward=function(z){
  if(z===1)return arsenalMesa(z)+' · '+giveWeapon(claws)
  if(z===2)return arsenalMesa(z)+' · '+giveWeapon(censer)
  if(z===7)return giveCharm(plumeCharm)
  if(z===8)return giveWeapon(cairnfall)
  return arsenalMesa(z)
}
const arsenalScarab=scarabReward
scarabReward=function(c){
  if(c.type!=='vow'){
    if(c.type==='gilt'){const before=p.runes;arsenalScarab(c);p.runes=before+huntBonus(p.runes-before);return}
    return arsenalScarab(c)
  }
  p.scarabs??=[];if(!p.scarabs.includes(c.id))p.scarabs.push(c.id)
  say('Silver scarab · '+giveVow(A.vows[zone]),2.4);chime(620);save()
}
const arsenalTake=takeCritter
takeCritter=function(c){
  const plain=critters.includes(c)&&!c.plant&&!c.onTake,before=p.runes
  arsenalTake(c)
  if(plain)p.runes=before+huntBonus(p.runes-before)
}
const arsenalTalk=advisorTalk
advisorTalk=function(z){
  if(p.advisors?.[z]===1){
    const gifts=[]
    if(!p.trophies.includes(mercySeal))gifts.push(giveCharm(mercySeal))
    if(z===4&&!p.owned[0].includes(spearShield))gifts.push(giveWeapon(spearShield))
    if(gifts.length){say('A parting gift · '+gifts.join(' · '),2.6);save()}
  }
  return arsenalTalk(z)
}
const arsenalSlay=slayAdvisor
slayAdvisor=function(z){
  arsenalSlay(z)
  if(!p.owned[0].includes(rapier)){say(giveWeapon(rapier)+' · taken from the fallen',2.6);save()}
}
