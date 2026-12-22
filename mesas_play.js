// What happens on and around a mesa (main thread only).
let mesaCool=0
const mesaHere=()=>mesa&&mesa.z===zone&&!trip()&&!sanctuaryReturn?mesa:null
function prepareMesas(){if(p){p.mesas??=[];p.cairns??=[]}}
const riseOpen=m=>!m.sealed||!!p.cairns?.includes(m.z)
function breakCairn(m){
  prepareMesas()
  if(p.cairns.includes(m.z))return
  p.cairns.push(m.z);burst(m.cairn,'#d8c7a8');say('The wind stirs somewhere near',2);tone(180,.4,'sawtooth',90);save()
}
function mesaReward(z){
  const somber=()=>{prepareSmithing();p.somber[Math.min(5,Math.floor(lvl()))]++;return 'A somber stone'}
  if(z===0||z===4)return giveVessel()
  if(z===2)return giveBook(3)
  if(z===5)return giveBook(6)
  if(z===1){const gain=runeBless(Math.round(1200*(1+lvl())));p.runes+=gain;return 'A gilded nest · +'+gain+' runes'}
  if(z===6){prepareSmithing();p.stones[Math.min(5,Math.floor(lvl()))]++;somber();return 'A smithing stone and a somber stone'}
  return somber()
}
function windCarry(to){
  burst(p,'#9ef3ff');p.x=to.x;p.y=to.y;mesaCool=1.6;p.immune=Math.max(p.immune,.6);tone(392,.32,'sine',784);burst(p,'#9ef3ff')
}
function tickMesas(dt){
  const m=mesaHere();if(!m)return
  prepareMesas();mesaCool=Math.max(0,mesaCool-dt)
  if(!mesaCool){
    if(D(p,m.base)<22){
      if(riseOpen(m)&&p.riding)windCarry(m.land)
      else{say(riseOpen(m)?'The wind could carry a horse':'A thin mist holds the wind still',1.2);mesaCool=2}
    }else if(D(p,m.down)<20)windCarry(m.base)
    else if(m.far&&D(p,m.far)<20)windCarry(m.exit)
  }
  if(!p.mesas.includes(m.z)&&D(p,m)<26){p.mesas.push(m.z);say(mesaReward(m.z)+' · found on the heights',2.6);chime(700);save()}
}
function drawMesas(){
  const m=mesaHere();if(!m)return
  prepareMesas()
  const draft=(a,on)=>{
    if(!on){glow(a.x,a.y-6,24,'#cfd8e044');return}
    glow(a.x,a.y-8,22,'#9ef3ff55')
    for(let i=0;i<4;i++){const u=(time*.9+i/4)%1;rect(a.x-9+i*5,a.y-u*30,2,6,'#dff9ff'+(u>.6?'55':'aa'))}
  }
  draft(m.base,riseOpen(m));draft(m.down,true);if(m.far)draft(m.far,true)
  if(m.cairn&&!riseOpen(m)){const {x,y}=m.cairn;shadow(x,y+3,12);disk(x,y-3,8,'#6b6660');disk(x+1,y-11,6,'#7d776f');disk(x,y-17,4,'#938c82')}
  {const s=inscriptionSpot(m);rect(s.x-6,s.y-10,12,12,'#8a857c');rect(s.x-4,s.y-7,8,1,'#4a4640');rect(s.x-4,s.y-4,8,1,'#4a4640')}
  if(!p.mesas.includes(m.z)){glow(m.x,m.y-6,20,'#ffd97866');rect(m.x-8,m.y-10,16,10,'#7a5638');rect(m.x-8,m.y-10,16,3,'#e0a94a')}
}
const mesaScenery=drawTraders
drawTraders=function(){drawMesas();mesaScenery()}
const mesaUpdateBase=update
update=function(dt){mesaUpdateBase(dt);if(mode==='play')tickMesas(dt)}
const mesaStrikeBase=strike
strike=function(heavy,meta){
  const m=mesaHere()
  if(m?.cairn&&!riseOpen(m)&&D(p,m.cairn)<p.range+14)breakCairn(m)
  return mesaStrikeBase(heavy,meta)
}
const inscriptions=['Here the steward watched the road for a rider who owed him nothing.','From this height the drowned roofs look like stepping stones.',
  'A child stacked these stones and was called home.','No mirror was ever carried this high.','The last chain was measured from here and found too short.',
  'She asked what was past the edge. They moved her room to the other side.','We waved at the boats until the salt took our hands.','The roots cannot climb wind.','Fourth night of looking. It is looking back.']
// Keep the stone clear of the wind drafts: standing in one carries you off before you can read.
function inscriptionSpot(m){
  if(m.stone)return m.stone
  const clear=s=>Math.min(...[m.down,m.far].filter(Boolean).map(d=>D(d,s)))
  const first={x:m.x-30,y:m.y+24}
  if(clear(first)>=44)return m.stone=first
  let best=first
  for(const r of [38,32,44,26])for(let i=0;i<16;i++){
    const t=i*Math.PI/8,s={x:Math.round(m.x+Math.cos(t)*r),y:Math.round(m.y+Math.sin(t)*r)}
    if(D(s,m)<m.r-8&&mesaFreeBase(s.x,s.y,8)&&clear(s)>clear(best))best=s
  }
  return m.stone=best
}
const mesaInteractionBase=worldInteraction
worldInteraction=function(){
  const m=mode==='play'?mesaHere():null
  if(m&&D(p,inscriptionSpot(m))<22)return {...inscriptionSpot(m),prompt:'✦ Read',act:()=>dialog('Weathered inscription','<p>“'+inscriptions[m.z]+'”</p>',[['Close',play]])}
  return mesaInteractionBase()
}
// Nothing hunts on the heights.
function clearHeights(){if(mesaHere()&&enemies){for(let i=enemies.length-1;i>=0;i--)if(onMesa(enemies[i],6))enemies.splice(i,1)}}
const mesaPopulateBase=populate
populate=function(){const out=mesaPopulateBase();clearHeights();return out}
const mesaBuildBase=build
build=function(...a){const out=mesaBuildBase(...a);clearHeights();return out}
const mesaSpringBase=spiritSprings
spiritSprings=function(){return mesaSpringBase().filter(s=>!onMesa(s,40))}
