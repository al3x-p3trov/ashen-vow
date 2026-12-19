// More ways to fight and more faces to fight. New attack patterns, two new creatures, and skin
// variants: every soldier and creature rolls a look (armour colour, cloak, headgear), so a
// realm's army is no longer a row of identical knights.
Object.assign(moveBook,{
  leap:[150,.3,.88],    // jumps onto the hero and crashes down
  combo:[58,1.2,.6],    // three quick cuts in a row
  spin:[60,Math.PI,.95],// whirls forward, hitting all around
  slam:[70,.75,1.18],   // slow overhead blow that hits very hard
  volley:[230,.25,.9],  // three arrows at staggered speeds
  retreat:[215,.12,.7]  // hops back, then looses an arrow
})
for(const m of ['combo','spin','slam'])meleeMoves.add(m)
// Existing foes learn new patterns.
Object.assign(enemyBook,{
  soldier:[112,62,'sweep lance combo sweep'],hound:[78,101,'rush sweep leap'],
  archer:[91,55,'arrow retreat volley fan'],brute:[188,49,'nova slam rush spin'],
  guard:[164,53,'sweep slam lance combo'],cinder:[134,66,'sweep ember spin rush'],
  duelist:[114,91,'stab combo cut rush'],mantis:[131,96,'blink combo stab leap'],
  shade:[158,88,'blink rush orbit combo'],bulwark:[181,52,'lance quake slam'],
  eater:[166,86,'rush leap cut nova'],thornbow:[112,67,'snipe retreat fan briar'],
  wolf:[72,122,'rush leap cut rush'],ogre:[430,38,'quake slam nova spin'],bones:[96,70,'sweep combo stab lance'],
  // New creatures.
  wisp:[64,58,'orbit fan spiral'],stalker:[104,118,'blink combo leap stab']
})
Object.assign(kindPower,{wisp:.7,stalker:.95})
Object.assign(groupSize,{wisp:2,stalker:1})
realmFamilies[0].push('stalker');realmFamilies[1].push('wisp');realmFamilies[2].push('stalker')
realmFamilies[3].push('wisp');realmFamilies[4].push('stalker');realmFamilies[5].push('wisp')
// Leap aims at where the hero stands when the jump starts.
function aimSpecial(a,type){
  if(type!=='leap')return
  const t={x:p.x-Math.cos(a.dir)*18,y:p.y-Math.sin(a.dir)*18}
  a.toX=t.x;a.toY=t.y
  if(!free(t.x,t.y,a.boss?11:8)){a.toX=a.x;a.toY=a.y}
}
// Returns true when the move was resolved here.
function specialMove(a,power){
  const t=a.type
  if(!['leap','combo','spin','slam','volley','retreat'].includes(t))return false
  const recover=()=>{a.state='recover';a.timer=(t==='slam'?1.15:t==='combo'?.95:.8)*(1-(a.tier||0)*.07)*(a.affix==='Frenzied'?.7:1);a.swing=.18}
  const strike=(r,h,mult)=>{
    const ok=arcHit(a,p,r,h)
    if(ok)hit(Math.round(power*mult),a);else tone(135,.2,'triangle')
    return ok
  }
  if(t==='leap'){
    burst(a,accent);for(let k=0;k<12;k++){const nx=a.x+(a.toX-a.x)/(12-k),ny=a.y+(a.toY-a.y)/(12-k);if(free(nx,ny,a.boss?11:6)){a.x=nx;a.y=ny}}
    burst(a,'#ffdca0');strike(48,Math.PI,1.1);recover()
  }else if(t==='combo'){
    strike(58,1.2,.62);a.combo=(a.combo||0)+1
    if(a.combo<3&&mode==='play'){a.dir=angle(a,p);a.state='wind';a.timer=a.wind=.3;a.swing=.12;return true}
    a.combo=0;recover()
  }else if(t==='spin'){
    for(let k=0;k<8;k++)move(a,Math.cos(a.dir)*5,Math.sin(a.dir)*5)
    strike(60,Math.PI,.95);recover()
  }else if(t==='slam'){
    strike(70,.75,1.45);burst({x:a.x+Math.cos(a.dir)*34,y:a.y+Math.sin(a.dir)*34},'#d8c7a8');recover()
  }else if(t==='volley'){
    for(const [o,sp] of [[-.13,150],[0,188],[.13,226]])shoot(a,a.dir+o,power*.8,sp)
    recover()
  }else if(t==='retreat'){
    for(let k=0;k<12;k++)move(a,-Math.cos(a.dir)*5,-Math.sin(a.dir)*5)
    a.dir=angle(a,p);shoot(a,a.dir,power,215);recover()
  }
  return true
}
// ── Skins ──
const skinBook=[
  null,
  {metal:'#8f99a8',shade:'#3b4452',cape:'#2a3650',gear:'horns'},
  {metal:'#7c6a58',shade:'#3e3026',cape:'#5a2a1e',gear:'hood'},
  {metal:'#b8a46a',shade:'#4a4230',cape:'#6a1a2a',gear:'plume'},
  {metal:'#6e7466',shade:'#2e3428',cape:'#2a3a22',gear:'skull'},
  {metal:'#a07ab8',shade:'#3a2c48',cape:'#40205a',gear:'spikes'},
  {metal:'#5e5e66',shade:'#26262e',cape:'#1a1a22',gear:'banner'},
  {metal:'#c48a5a',shade:'#4a2e1e',cape:'#7a3a12',gear:'pauldrons'}
]
const skinCount=skinBook.length
function rollSkin(a){
  if(a.skin!==undefined||a.boss||a.side)return
  // Seeded by where the foe stands, so the same foe keeps its look between visits.
  const h=Math.abs(Math.sin((a.hx||a.x)*12.9898+(a.hy||a.y)*78.233+zone*37.7)*43758.5453)%1
  a.skin=h<.2?0:1+Math.floor((h-.2)/.8*(skinCount-1))
}
function skinColors(a){const k=skinBook[a.skin||0];return k&&a.flash<=0?k:null}
function foeGear(a,cape,metal){
  const k=skinBook[a.skin||0];if(!k)return
  const c=a.flash>0?'#fff':k.metal
  switch(k.gear){
    case 'horns':for(const d of [-1,1])poly('#e8dcc0',d*4,-26,d*12,-33,d*10,-37,d*6,-27);break
    case 'hood':poly(k.cape,-7,-19,-8,-29,0,-33,8,-29,8,-19,0,-27);rect(-3,-25,6,3,'#0a0810');break
    case 'plume':poly('#e04a4a',-1,-27,-8,-38,2,-34,6,-40,4,-27);break
    case 'skull':rect(-5,-27,11,8,'#ddd6c4');rect(-3,-25,2,2,'#1a1014');rect(2,-25,2,2,'#1a1014');rect(-2,-21,5,1,'#1a1014');break
    case 'spikes':for(let i=-5;i<=5;i+=5)poly(c,i-2,-27,i,-35,i+2,-27);break
    case 'banner':rect(-11,-38,2,30,'#3a2e22');poly(k.cape,-9,-38,1,-35,-9,-30);rect(-8,-37,3,2,accent);break
    case 'pauldrons':for(const d of [-1,1])poly(c,d*5,-19,d*12,-21,d*12,-14,d*6,-15);break
  }
}
// ── New creatures ──
function drawSkinCreature(a,tint,step){
  if(a.kind==='wisp'){
    const y=-20+Math.sin(time*4+a.x)*4,c=['#ff9a4a','#6af0ff','#b8ff6a','#e48aff','#ffd24a','#ff6a9a'][(zone+(a.skin||0))%6]
    glow(0,y,26,c+'66');disk(0,y,7,tint(c));disk(0,y,4,tint('#fff6d8'))
    for(let k=0;k<3;k++){const t=time*3+k*2.1;disk(Math.cos(t)*11,y+Math.sin(t)*6,2,tint(c))}
    return true
  }
  if(a.kind==='stalker'){
    const c=tint(['#3a2a30','#24343e','#2e3a26','#3a2848','#3e3424','#3a1e2c'][(zone+(a.skin||0))%6])
    rect(-5,-9,3,9+step,'#0e0a10');rect(3,-9,3,9-step,'#0e0a10')
    poly(c,-7,-22,-10,-4,9,-4,7,-22);poly(c,-6,-22,-5,-31,0,-34,6,-30,6,-22)
    rect(1,-27,4,1,'#ff3a5a');rect(-3,-27,2,1,'#ff3a5a')
    ctx.save();ctx.translate(7,-12);ctx.rotate(a.state==='wind'?-.8:a.swing>0?1.5:.5);poly(tint('#cfd6e0'),-1,0,1,-17,3,0);ctx.restore()
    ctx.save();ctx.translate(-7,-12);ctx.rotate(a.swing>0?-1.2:-.4);poly(tint('#cfd6e0'),-1,0,1,-13,3,0);ctx.restore()
    return true
  }
  return false
}
