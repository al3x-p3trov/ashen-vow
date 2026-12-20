// Major fights: a boss, field hunt, warden, outrider, eclipse or phantom is a duel.
// Everyone else holds still until it ends, and the hero gets a small scaling edge.
let duelFoe=null
const majorFight=()=>duelFoe
const duelBuff=()=>duelFoe?{dealt:1+Math.min(.11,.05+.01*lvl()),taken:1-Math.min(.10,.04+.01*lvl())}:{dealt:1,taken:1}
const duelAlly=a=>a===duelFoe||a.summon||a.dummy||!!(duelFoe.ward&&a.ward&&a.i===duelFoe.i)
const duelHeld=a=>!!duelFoe&&!duelAlly(a)
const duelInactiveBase=inactive
inactive=function(a){return duelHeld(a)||duelInactiveBase(a)}
function duelCandidate(){
  const arena=activeBoss()
  if(arena)return arena
  return enemies.find(a=>a.hp>0&&(a.field||a.ward||a.nightWarden||a.eclipse||a.invader)&&(a.invader||a.state!=='patrol')&&D(a,p)<280&&!duelInactiveBase(a))||null
}
function tickDuel(){
  if(sanctuaryReturn||inCourt()){duelFoe=null;return}
  if(duelFoe&&(duelFoe.hp<=0||!enemies.includes(duelFoe)||D(p,duelFoe)>420||duelInactiveBase(duelFoe)))duelFoe=null
  if(duelFoe)return
  const found=duelCandidate()
  if(!found)return
  duelFoe=found
  for(const a of enemies)if(duelHeld(a)){clearEnemyAttacks(a);if(a.state==='wind'){a.state='recover';a.timer=.5}}
}
const duelUpdateBase=update
update=function(dt){tickDuel();return duelUpdateBase(dt)}
const duelRefillBase=refill
refill=function(){duelFoe=null;return duelRefillBase()}
// Held foes keep their place and health: skip their turn instead of letting ai() reset them.
const duelAiBase=ai
ai=function(a,dt,i){
  if(duelHeld(a)){a.flash-=dt;a.swing=0;a.moving=false;return}
  return duelAiBase(a,dt,i)
}
const duelHurtBase=hurt
hurt=function(a,amount,...rest){return duelHurtBase(a,a===duelFoe?amount*duelBuff().dealt:amount,...rest)}
const duelHitBase=hit
hit=function(amount,attacker=null){return duelHitBase(amount*duelBuff().taken,attacker)}
// Nothing new barges in while a duel is on.
const duelPhantomBase=phantomEligible
phantomEligible=function(){return !duelFoe&&duelPhantomBase()}
const duelRareBase=startRare
startRare=function(...a){return duelFoe?false:duelRareBase(...a)}
const duelRareTickBase=tickRare
tickRare=function(...a){if(!duelFoe)return duelRareTickBase(...a)}
const duelAmbushBase=tickAmbush
tickAmbush=function(){if(!duelFoe)return duelAmbushBase()}
const duelLiveBase=liveTick
liveTick=function(dt){if(!duelFoe)return duelLiveBase(dt)}
const duelKnightBase=knight
knight=function(a,hero){
  if(hero||!duelHeld(a))return duelKnightBase(a,hero)
  ctx.save();ctx.globalAlpha=.35
  try{return duelKnightBase(a,hero)}finally{ctx.restore()}
}
const duelDrawBase=draw
draw=function(){duelDrawBase();if(duelFoe&&mode==='play')label('Duel focus',W/2,H-48,10,'#ffd986')}
