// Each realm adds two specialists. Story roads draw from neighbouring rosters too.
const households=[
  ['cinder','duelist'],['tollkeeper','siren'],['mantis','thornbow'],
  ['shade','prism'],['bulwark','mortar'],['herald','eater']
]
const enemyBook={
  soldier:    [112,62,'sweep lance sweep'],
  hound:      [78,101,'rush sweep'],
  archer:     [91,55,'arrow arrow fan'],
  brute:      [188,49,'nova sweep rush'],
  lancer:     [122,64,'lance sweep'],
  mage:       [103,52,'rain fan rain'],
  guard:      [164,53,'sweep lance'],
  cinder:     [134,66,'sweep ember rush'],
  duelist:    [114,91,'stab cut rush'],
  tollkeeper: [187,48,'chime sweep nova'],
  siren:      [109,57,'fan ebb rain'],
  mantis:     [131,96,'blink cut stab'],
  thornbow:   [112,67,'snipe fan briar'],
  shade:      [158,88,'blink rush orbit'],
  prism:      [127,59,'cross fan rain'],
  bulwark:    [181,52,'lance quake sweep'],
  mortar:     [139,50,'mortar rain arrow'],
  herald:     [174,60,'orbit cross blink'],
  eater:      [166,86,'rush cut nova']
}
const moveBook={
  rain:[208,.35,.92],arrow:[226,.09,.83],orbit:[190,Math.PI,1],fan:[203,.81,.9],
  blink:[206,.2,.62],nova:[68,Math.PI,1.05],rush:[118,.38,.77],sweep:[53,1.35,.72],lance:[107,.43,.75],
  stab:[71,.50,.53],cut:[57,1.74,.61],snipe:[251,.065,1.08],ember:[100,.6,1.02],
  chime:[144,Math.PI,1.14],ebb:[194,.2,1.09],briar:[205,.3,.98],
  cross:[190,.3,1.04],quake:[133,Math.PI,1.17],mortar:[242,.15,1.18],
  crown:[203,.25,1.22],spiral:[181,Math.PI,1.13]
}
const areaMoves=new Set(['rain','ember','chime','ebb','briar','cross','quake','mortar','crown'])
const meleeMoves=new Set(['sweep','lance','nova','rush','cut','stab'])
function localFoes(){
  let pair=households[tz()]
  let base=['soldier','hound','archer','brute','lancer','mage','guard',...pair,...pair]
  if(tz()>0)base.push(...households[tz()-1])
  if(trip()&&trip().i>=2)base.push(...households[(tz()+trip().i+1)%6])
  return base
}
function enemyHealth(kind,ward){
  const ng=typeof ngHealthMult==='function'?ngHealthMult():1
  if(kind==='boss')return Math.round(byTier([3480,5680,8270,11000,15300,20700])*ng)
  const n=ward?400:enemyBook[kind][0]
  return Math.round(n*byTier([1,1.64,2.4,3.2,4,4.85])*ng)
}
function floorScale(i,d){
  // Story castles scale their two floors like the old first and last floors.
  if(i<2&&typeof volumes==='function')d=d?volumes(i)*3-1:1
  return i>=2?1.26+d*.065:1+Math.min(1,d/12)*(.53-lvl()*.055)
}
function rivalHealth(i,d){
  const ng=typeof ngHealthMult==='function'?ngHealthMult():1
  if(i===9)return Math.round(36500*ng)
  if(i===8)return Math.round((6600+lvl()*3700)*ng)
  if(i>=2)return Math.round(((i<5?3180:4760)+(i<5?2250:3200)*lvl())*ng)
  if(typeof volumes==='function')d=d?volumes(i)*3-1:1
  return Math.round(((1780+lvl()*2270)*(1+d*.055)+(i?205:0))*ng)
}
function enemyPower(a){
  const level=lvl()*6,ng=typeof ngDamageMult==='function'?ngDamageMult():1
  const factor=trip()?(trip().i>=2?1.09:1+trip().d*.008):1
  let base=a.side?61+lvl()*14+a.phase*6:a.boss?47+lvl()*12+(a.phase-1)*7:
    a.ward?33+level*1.52:a.big?28+level*1.27:a.kind==='hound'?15+level:19+level
  if(a.rival?.trait==='Ruin')base*=1.17
  if(a.nightWarden)base*=1.18
  if(a.eclipse)base*=1.35
  return base*factor*ng*(a.threat||1)*(kindPower[a.kind]||1)
}
function tell(x,y,r,delay,power,inner=0){
  if(x<0||y<0||x>=size||y>=size||!walk(x,y))return
  zones.push({x,y,r,t:delay,max:delay,power,inner})
  if(typeof tagAttack==='function')tagAttack(zones.at(-1))
}
function hazardPattern(a,power){
  const t=a.dir,u=Math.cos(t),v=Math.sin(t),d=a.wind
  const warn=(x,y,r,dt=0,factor=1,hole=0)=>tell(x,y,r,d+dt,power*factor,hole)
  function ring(n,x,y,r,w,offset,delay=0,stagger=0){
    for(let i=0;i<n;i++){
      let q=offset+Math.PI*2*i/n
      warn(x+Math.cos(q)*r,y+Math.sin(q)*r,w,delay+i*stagger,.83)
    }
  }
  switch(a.type){
    case 'rain':
      warn(p.x,p.y,38)
      if(a.boss)ring(4,p.x,p.y,63,35,t,.11)
      break
    case 'ember':
      for(let j=0;j<4;j++)warn(a.x+u*(24+j*32),a.y+v*(24+j*32),24,j*.13,liveFire())
      break
    case 'chime':
      warn(a.x,a.y,135,0,1,51)
      if(a.boss)warn(a.x,a.y,59,.73)
      break
    case 'ebb':
      for(let i=-2;i<=2;i++)warn(p.x-v*i*41,p.y+u*i*41,27,.10*Math.abs(i))
      if(a.boss)for(let i=-2;i<=2;i++)warn(p.x-v*i*41-u*74,p.y+u*i*41-v*74,27,.63)
      break
    case 'briar':
      ring(7,p.x,p.y,61,24,t);warn(p.x,p.y,43,.66)
      break
    case 'cross':
      for(let i=-2;i<=2;i++)for(let j of [-1,1])if(i||j>0)warn(p.x+i*38,p.y+i*j*38,26,j>0?0:.46,.85)
      break
    case 'quake':
      warn(a.x,a.y,61);warn(a.x,a.y,131,.51,.95,62)
      if(a.boss)warn(a.x,a.y,179,1.03,.86,130)
      break
    case 'mortar':
      warn(p.x,p.y,48)
      for(let dir of [-1,1])warn(p.x-v*67*dir,p.y+u*67*dir,37,.42,.8)
      break
    case 'crown':
      ring(10,a.x,a.y,105,34,t,0,.065);warn(p.x,p.y,49,.68)
      break
  }
}
// A bounded flow field steers nearby pursuers through doorways. It never spans the whole map.
let field=null
function nextStep(a){
  if(sight(a,p)||a.boss)return angle(a,p)
  const cell=12,w=55,mid=27
  if(!field||field.t<time||D(field,p)>23){
    let dist=new Int16Array(w*w).fill(-1),q=[mid*w+mid]
    dist[q[0]]=0
    for(let k=0;k<q.length;k++){
      let cur=q[k],x=cur%w,y=Math.floor(cur/w)
      for(let j of [cur-1,cur+1,cur-w,cur+w]){
        if(j<0||j>=dist.length||dist[j]>=0||Math.abs(j%w-x)>1)continue
        if(!free(p.x+(j%w-mid)*cell,p.y+(Math.floor(j/w)-mid)*cell,7))continue
        dist[j]=dist[cur]+1;q.push(j)
      }
    }
    field={x:p.x,y:p.y,t:time+.4,dist}
  }
  const i=mid+Math.round((a.x-field.x)/cell),j=mid+Math.round((a.y-field.y)/cell)
  let score=Infinity,best=angle(a,p)
  for(let y=j-1;y<=j+1;y++)for(let x=i-1;x<=i+1;x++){
    if(x<0||y<0||x>=w||y>=w)continue
    let d=field.dist[x+y*w]
    if(d===undefined||d<0)continue
    const b={x:field.x+(x-mid)*cell,y:field.y+(y-mid)*cell}
    let cost=d+D(a,b)*.025
    if(cost<score&&sight(a,b)){best=angle(a,b);score=cost}
  }
  return best
}
function chooseMove(a,d){
  if(a.hunter||a.deathBird||a.nightWarden)return duskMove(a)
  let moves=a.boss?rotation(a):enemyBook[a.kind][2].split(' ')
  let type=moves[a.step%moves.length]
  if(a.ward&&a.step%3===2)type=['ember','chime','briar','cross','quake','spiral'][tz()]
  if(a.boss&&d>145&&a.phase>=2&&moveBook[type][0]<145)type=a.step%2?'snipe':'fan'
  if(!a.boss&&d>150&&a.state==='chase'&&a.step%3===2&&['duelist','hound','eater','mantis'].includes(a.kind))type='rush'
  return journeyMove(a,type)
}
function windUp(a,type,power,r,h,delay){
  const prevFoe=activeFoe;activeFoe=a
  try{
  const aim=a.aimAt||p;delete a.aimAt;a.dir=angle(a,aim);a.state='wind';a.type=type;a.step++
  let speed=(a.boss?(a.phase>1?.89:1):1)*(a.rival?.trait==='Frost'?.92:1)*(1-lvl()*.016)*(1-(a.tier||0)*.035)*(a.affix==='Frenzied'?.78:1)
  a.timer=a.wind=Math.max(.46,delay*speed)
  a.half=h;a.range=r
  if(type==='blink'){
    a.toX=p.x+Math.cos(a.dir)*40;a.toY=p.y+Math.sin(a.dir)*40
    if(!validLanding(a)){a.toX=a.x;a.toY=a.y}
  }
  if(typeof aimSpecial==='function')aimSpecial(a,type)
  hazardPattern(a,power);bossHazards(a,power)
  if(D(a,p)<205)tone(a.boss?170:260,.14,'triangle',440)
  }finally{activeFoe=prevFoe}
}
function validLanding(a){
  const point={x:a.toX,y:a.toY}
  return free(point.x,point.y,12)&&free(point.x,point.y,a.boss?11:6)&&sight(p,point)
}
function resolveMove(a,power,d){
  const prevFoe=activeFoe;activeFoe=a
  try{
  if(typeof specialMove==='function'&&specialMove(a,power))return
  const rage=a.boss&&a.phase>1,type=a.type
  a.state='recover';a.timer=a.rival?.trait==='Vengeful'?.47:a.side?.83-a.phase*.09:rage?.66:a.boss?.97:a.kind==='archer'?1.29:.84
  a.timer*=(1-(a.tier||0)*.07)*(a.affix==='Frenzied'?.7:1)
  a.swing=.18
  if(['arrow','fan','orbit','snipe','spiral'].includes(type)){
    let n=type==='arrow'||type==='snipe'?1:type==='fan'?rage?7:5:rage?16:12
    for(let j=0;j<n;j++){
      const dir=a.dir+(type==='orbit'||type==='spiral'?j*2*Math.PI/n:(j-(n-1)/2)*.24)
      shoot(a,dir,power,type==='snipe'?317:a.kind==='archer'?196:155)
      if(type==='spiral')shots.at(-1).turn=a.step%2?1.1:-1.1
    }
  }else if(type==='blink'){
    if(validLanding(a)){burst(a,accent);a.x=a.toX;a.y=a.toY;burst(a,accent)}
    a.timer=.2
  }else if(meleeMoves.has(type)){
    let hitPlayer=arcHit(a,p,a.range,a.half)
    let hitAlly=allyUnit&&allyUnit.hp>0&&arcHit(a,allyUnit,a.range,a.half)
    if(hitAlly){
      const dmg=Math.max(6,Math.round(power*(allyUnit.taunt?.52:.72)))
      allyUnit.hp-=dmg;allyUnit.flash=.14;burst(allyUnit,'#88e8ff')
    }
    if(hitPlayer){
      let before=p.hp,blocked=guarding()
      hit(power,a)
      if(mode!=='play')return
      if(a.rival?.trait==='Bloodbound'&&p.hp<before&&!blocked){
        a.hp=Math.min(a.max,a.hp+Math.min(a.max*.006,(before-p.hp)*.6))
        burst(a,'#ee446a');say('Bloodbound · Health stolen',.8)
      }
      if((a.kind==='eater'||a.affix==='Vampiric')&&p.hp<before)a.hp=Math.min(a.max,a.hp+Math.ceil((before-p.hp)*.8))
    }else if(!hitAlly)tone(135,.2,'triangle')
    if(type==='rush'||type==='stab'){
      for(let k=0;k<(type==='rush'?15:5);k++)move(a,Math.cos(a.dir)*6,Math.sin(a.dir)*6)
    }
  }
  }finally{activeFoe=prevFoe}
}
function ai(a,dt,i){
  a.flash-=dt;a.swing-=dt;a.moving=false
  if(a.braced>0)a.braced-=dt
  if(a.thaw>0)a.thaw-=dt
  if(inactive(a)){
    if(a.hp<a.max||a.state!=='patrol'){
      a.hp=a.max;a.phase=1;a.step=0;a.state='patrol';a.x=a.hx;a.y=a.hy;a.shroud=0;a.frozen=0
      a.poise=0;a.openRiposte=0;a.bleed=0;a.frost=0;a.poison=0;a.brittle=0;a.rotted=0;a.stanceBreaks=0
      zones=zones.filter(z=>D(a,z)>290)
      shots=shots.filter(s=>D(a,s)>260)
    }
    if(a.field)fieldRoam(a,dt)
    return
  }
  if(a.dummy){if(a.frozen>0)a.frozen-=dt;return}
  if(wildBrain(a,dt)||liveBrain(a,dt))return
  if(a.invader)return invaderBrain(a,dt)
  if(a.openRiposte>0||a.frozen>0){if(a.frozen>0)a.frozen-=dt;return}
  if(a.shroud>0)a.shroud-=dt
  a.timer-=dt
  let d=D(p,a)
  if(a.state==='wind'){
    if(a.timer<=0)resolveMove(a,enemyPower(a),d)
    return
  }
  if(a.state==='recover'&&a.timer>0)return
  let leash=D(a,{x:a.hx,y:a.hy})
  const detect=liveSight()*(a.state==='patrol'?159+lvl()*3+(a.tier||0)*14:265)*(a.state==='patrol'&&typeof inStealthBrush==='function'&&inStealthBrush()?.44:1)
  let chase=a.boss||d<detect&&leash<320
  const allyNear=allyUnit&&allyUnit.hp>0&&D(a,allyUnit)<detect&&sight(a,allyUnit)
  if(!chase&&allyNear)chase=true
  const attackAlly=allyNear&&!a.boss&&(allyUnit.taunt?Math.random()<.55:Math.random()<.25)
  const aimAt=attackAlly?allyUnit:p
  if(chase){
    let type=chooseMove(a,D(aimAt,a))
    let [r,h,delay]=moveBook[type]
    if(a.boss&&type==='sweep'){r=79;h=1.96}
    if(a.boss&&type==='nova')r=109
    if(D(aimAt,a)<r-5&&sight(a,aimAt)){a.aimAt=aimAt;windUp(a,type,enemyPower(a),r,h,delay);return}
    if(attackAlly&&d<r-5&&sight(a,p)){delete a.aimAt;windUp(a,type,enemyPower(a),r,h,delay);return}
  }
  a.state=chase?'chase':'patrol'
  let target=chase?(attackAlly&&D(a,allyUnit)<D(a,p)?allyUnit:p):{x:a.hx+Math.sin(time*.6+i)*22,y:a.hy+Math.cos(time*.6+i)*20}
  if(!a.rooted&&D(a,target)>3){
    a.dir=chase?nextStep(a):angle(a,target);a.moving=true
    const pace=a.boss?(a.phase>1?95:77):enemyBook[a.kind][1]
    let v=dt*(chase?pace*(1+.024*lvl()):leash>80?48:19)
    let x=a.x,y=a.y
    move(a,Math.cos(a.dir)*v,Math.sin(a.dir)*v)
    if(Math.hypot(a.x-x,a.y-y)<v*.25)move(a,-Math.sin(a.dir)*v,Math.cos(a.dir)*v)
  }
}
