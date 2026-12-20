// Scarabs: they chime, they flee, they never fight. Catch one before it burrows.
// ids are zone*10+index; one-time ids are kept in p.scarabs, and 80+zone*... is never reused.
function scarabSpots(z){
  const vow=z<crownRealms,kinds=['ember','gilt','stone',vow?'vow':'gilt']
  return kinds.map((kind,i)=>({id:z*10+i,kind}))
}
function scarabPlace(R){
  for(let n=0;n<600;n++){
    const q={x:Math.round(120+R()*1560),y:Math.round(440+R()*1240)}
    if(!free(q.x,q.y,10)||fires.some(f=>D(f,q)<200)||typeof onMesa==='function'&&onMesa(q))continue
    if(n<400&&roadLines.some(line=>line.some(a=>D(a,q)<60)))continue
    return q
  }
  return critterSpot(R,false)
}
const scarabTaken=id=>!!p.scarabs?.includes(id)
const scarabColour={ember:'#ff7a5c',gilt:'#ffd45c',stone:'#8fe0ff',vow:'#e8ecff'}
function scarabReward(c){
  if(c.type==='ember'){
    p.flasks=Math.min(p.capacity,p.flasks+1);p.mp=Math.min(mp(),p.mp+mp()*.4);say('Ember scarab · +1 flask · focus returns',1.6)
  }else if(c.type==='gilt'){
    p.gilt??=[]
    const again=p.gilt.includes(c.id),gain=runeBless(Math.round(400*(1+lvl())*(again?.2:1)))
    if(!again)p.gilt.push(c.id)
    p.runes+=gain;say('Gilt scarab · +'+gain+' runes',1.6)
  }else{
    p.scarabs??=[];if(!p.scarabs.includes(c.id))p.scarabs.push(c.id)
    // Vow scarabs hand over a somber stone until the new battle vows exist.
    const somber=c.type==='vow',kind=somber?'somber':'stones',tier=Math.min(5,Math.floor(lvl()))
    p[kind][tier]++;say((somber?'Silver':'Crystal')+' scarab · +1 '+(somber?'somber':'smithing')+' stone',2)
  }
  chime(620);save()
}
function spawnScarabs(){
  if(!p||trip()||sanctuaryReturn)return
  prepareSmithing()
  const R=seed(51001+zone*131+(p.seed||1)%877)
  for(const s of scarabSpots(zone)){
    const at=scarabPlace(R)
    if(!at||(s.kind==='stone'||s.kind==='vow')&&scarabTaken(s.id))continue
    addCritter({...at,id:s.id,kind:'scarab',type:s.kind,fled:0,chimeIn:0,onTick:tickScarab,draw:drawScarab,onTake:scarabReward})
  }
}
function tickScarab(c,dt){
  const d=D(p,c)
  if(d<240){c.chimeIn-=dt;if(c.chimeIn<=0){c.chimeIn=2.4;tone(1175,.12,'sine',1568)}}
  if(d<115){
    c.fled+=dt
    const away=Math.atan2(c.y-p.y,c.x-p.x)
    for(const turn of [0,.9,-.9,1.7,-1.7]){
      const x=c.x,y=c.y;move(c,Math.cos(away+turn)*46*dt,Math.sin(away+turn)*46*dt)
      if(c.x!==x||c.y!==y)break
    }
    if(c.fled>6.5){burst(c,scarabColour[c.type]);critters.splice(critters.indexOf(c),1)}
  }
}
function drawScarab(c){
  const {x,y}=c,col=scarabColour[c.type]
  glow(x,y-3,18+Math.sin(time*5)*3,col+'66')
  disk(x,y-3,4,col);disk(x,y-6,2,col);rect(x-.5,y-6,1,6,'#2a2030')
  for(const s of [-1,1])for(let i=0;i<3;i++)rect(x+s*4,y-5+i*2,s*2,1,'#2a2030')
}
const scarabCritterBase=spawnCritters
spawnCritters=function(){scarabCritterBase();spawnScarabs()}
