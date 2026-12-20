// Quiet places: cracked walls, wisp towers and three patient tricks.
const wallPlan={0:['vessel','jar'],1:['book2'],2:['vessel','silver'],3:['book4','runes'],4:['weapon38'],5:['stones'],8:['lantern']}
const towerPlan={1:['vessel'],3:['cameo'],6:['weapon40'],8:['book5','coat']}
const trickPlan={0:{key:'still',need:'still',reward:['spark']},1:{key:'bell',need:'slumber',reward:['ancient']},6:{key:'beacon',need:'pitch',reward:['somber2']}}
const secretSpots=new WeakMap()
let wispSeen=new Set(),stillT=0,stillAt=null
function prepareHidden(){if(p){p.found2??=[]}}
function secrets2(){
  if(!p||trip()||sanctuaryReturn||zone>8||!nodes||nodes.length<21)return []
  if(secretSpots.has(nodes))return secretSpots.get(nodes)
  const reach=mesaFlood(fires[0]),R=seed(70001+zone*311),out=[]
  const ok=q=>q.x>60&&q.y>450&&q.x<size-60&&q.y<size-60&&free(q.x,q.y,8)&&reach[(q.x>>2)+(q.y>>2)*N]>=0&&!onMesa(q,30)
  const taken=[...fires,...nodes.slice(0,20),...secrets.filter(s=>Number.isFinite(s.x)),...fixedSpots]
  const find=(extra,dist)=>{
    let loose=null
    for(let n=0;n<6000;n++){
      const q={x:Math.round(80+R()*1640),y:Math.round(470+R()*1250)}
      if(!ok(q)||taken.some(a=>D(a,q)<dist)||out.some(a=>D(a,q)<150))continue
      if(extra(q))return q
      loose??=q
      if(n>4000)break
    }
    return loose
  }
  const solidSide=q=>[[0,-1],[1,0],[-1,0],[0,1]].find(([dx,dy])=>!walk(q.x+dx*20,q.y+dy*20))
  ;(wallPlan[zone]||[]).forEach((reward,i)=>{
    const q=find(q=>solidSide(q),130)
    if(q)out.push({...q,face:solidSide(q)||[0,-1],type:'wall',id:'w'+zone+'.'+i,reward:[reward],hint:'Old mortar remembers a door. Something heavy might remind it.'})
  })
  if(towerPlan[zone]){
    const q=find(()=>true,170)
    if(q){
      const wisps=[]
      for(let n=0;n<4000&&wisps.length<3;n++){
        const t=R()*6.28,d=90+R()*200,w={x:Math.round(q.x+Math.cos(t)*d),y:Math.round(q.y+Math.sin(t)*d)}
        if(ok(w)&&wisps.every(a=>D(a,w)>70))wisps.push(w)
      }
      out.push({...q,wisps,type:'tower',id:'t'+zone,reward:towerPlan[zone],hint:'The door keeps three small lights waiting outside.'})
    }
  }
  const trick=trickPlan[zone]
  if(trick){
    const q=find(()=>true,170)
    const hint={still:'The kneeling figure answers those who have nowhere else to be.',bell:'The ringer has not slept since the flood. Pity him.',beacon:'A cold beacon longs for one more fire, thrown from afar.'}[trick.key]
    if(q)out.push({...q,type:'trick',...trick,id:'k'+trick.key,hint})
  }
  secretSpots.set(nodes,out);return out
}
function somberHere(){prepareSmithing();p.somber[Math.min(5,Math.floor(lvl()))]++;return 'A somber stone'}
function hiddenReward(s){
  if(s.reward==='vessel')return giveVessel()
  if(s.reward.startsWith('book'))return giveBook(+s.reward.slice(4))
  if(s.reward==='runes'){const gain=runeBless(Math.round(600*(1+lvl())));p.runes+=gain;return '+'+gain+' runes'}
  if(s.reward==='stones'){prepareSmithing();p.stones[Math.min(5,Math.floor(lvl()))]+=2;return 'Two smithing stones'}
  return somberHere()
}
function openHidden(s){
  prepareHidden()
  if(p.found2.includes(s.id))return
  p.found2.push(s.id);burst(s,'#ffe9a0');chime(520);say(hiddenReward(s)+' · something long hidden',2.6);save()
}
function tickHidden(dt){
  const list=secrets2();if(!list.length)return
  prepareHidden()
  for(const s of list){
    if(p.found2.includes(s.id))continue
    if(s.type==='wall'&&p.roll>0&&D(p,s)<26)openHidden(s)
    if(s.type==='tower'){
      s.wisps.forEach((w,i)=>{const k=s.id+i;if(!wispSeen.has(k)&&D(p,w)<20){wispSeen.add(k);tone(880,.3,'sine',1320);burst(w,'#bfe8ff')}})
      if(D(p,s)<34&&s.wisps.every((w,i)=>wispSeen.has(s.id+i)))openHidden(s)
    }
    if(s.need==='still'){
      if(D(p,s)<42&&stillAt&&D(p,stillAt)<.5){stillT+=dt;if(stillT>=4)openHidden(s)}
      else{stillT=0;stillAt={x:p.x,y:p.y}}
    }
  }
}
function drawHidden(){
  const list=secrets2();if(!list.length)return
  prepareHidden()
  for(const s of list){
    const {x,y}=s,done=p.found2.includes(s.id)
    if(Math.abs(x-p.x)>W/2+320||Math.abs(y-p.y)>H/2+320)continue
    if(s.type==='wall'){
      const [dx,dy]=s.face,u=x+dx*17,v=y+dy*17
      rect(u-13,v-14,26,20,done?'#120e12':'#57504c')
      if(!done){rect(u-13,v-14,26,3,'#726a64');rect(u-2,v-11,1,6,'#2a2426');rect(u-4,v-5,3,1,'#2a2426');rect(u-4,v-4,1,6,'#2a2426')}
    }else if(s.type==='tower'){
      shadow(x,y+4,18);rect(x-13,y-44,26,46,'#4a4450');rect(x-16,y-48,32,6,'#6a6272');rect(x-5,y-14,10,16,done?'#0e0b10':'#2c2430')
      const lit=s.wisps.filter((w,i)=>wispSeen.has(s.id+i)).length
      for(let i=0;i<3;i++)disk(x-6+i*6,y-30,2,done||i<lit?'#bfe8ff':'#24202a')
      if(!done)s.wisps.forEach((w,i)=>{if(!wispSeen.has(s.id+i)){const b=Math.sin(time*2+i)*3;glow(w.x,w.y-10+b,11,'#bfe8ff66');disk(w.x,w.y-10+b,2,'#eafaff')}})
    }else if(s.key==='still'){
      shadow(x,y+3,10);rect(x-6,y-6,12,8,'#8a857c');rect(x-4,y-15,8,10,'#9a958c');disk(x,y-18,4,'#aaa59c');if(done)glow(x,y-14,20,'#ffd97855')
    }else if(s.key==='bell'){
      shadow(x,y+3,10);rect(x-11,y-26,2,28,'#4a3a2c');rect(x+9,y-26,2,28,'#4a3a2c');rect(x-11,y-28,22,3,'#4a3a2c')
      const sw=done?0:Math.sin(time*4)*4;poly('#b59a54',x+sw-6,y-12,x+sw,y-24,x+sw+6,y-12)
    }else{
      shadow(x,y+3,12);rect(x-7,y-20,14,22,'#5a6a74');rect(x-9,y-24,18,5,'#7a8c96')
      if(done)glow(x,y-28,26,'#ff9a3a88');else for(let i=0;i<3;i++)rect(x-6+i*5,y-30,2,6,'#bfe4f4aa')
    }
  }
}
// Everything still waiting in this realm, for advisors and the map.
function realmSecrets(z){
  if(z!==zone||!p||trip()||sanctuaryReturn||z>8)return []
  prepareHidden();prepareMesas()
  const out=secrets2().map(s=>({id:s.id,x:s.x,y:s.y,found:p.found2.includes(s.id),hint:s.hint}))
  const m=mesaHere()
  if(m){
    out.push({id:'m'+z,x:m.base.x,y:m.base.y,found:p.mesas.includes(z),hint:'Where the stone stands too tall for boots, the wind stands ready for hooves.'})
    if(m.cairn&&m.sealed)out.push({id:'c'+z,x:m.cairn.x,y:m.cairn.y,found:p.cairns.includes(z),hint:'Piled stones can hold a whole wind still.'})
  }
  for(const s of scarabSpots(z)){
    if(s.kind!=='stone'&&s.kind!=='vow')continue
    const c=critters.find(c=>c.id===s.id&&c.kind==='scarab')
    out.push({id:'s'+s.id,x:c?.x??p.x,y:c?.y??p.y,found:scarabTaken(s.id),hint:'A small bright thing chimes where no road goes.'})
  }
  for(const f of secrets)if(secretBook[f.kind]&&Number.isFinite(f.x))out.push({id:'v'+z+f.kind,x:f.x,y:f.y,found:current().secrets.includes(f.kind),hint:'Some doors keep hours. Come back under another sky.'})
  return out
}
const hiddenScenery=drawTraders
drawTraders=function(){drawHidden();hiddenScenery()}
const hiddenUpdateBase=update
update=function(dt){hiddenUpdateBase(dt);if(mode==='play')tickHidden(dt)}
const hiddenStrikeBase=strike
strike=function(heavy,meta){
  if(heavy){prepareHidden();for(const s of secrets2())if(s.type==='wall'&&D(p,s)<Math.max(40,p.range))openHidden(s)}
  return hiddenStrikeBase(heavy,meta)
}
const hiddenImpactBase=itemImpact
itemImpact=function(t){
  hiddenImpactBase(t)
  for(const s of secrets2())if(s.need===t.id&&Math.hypot(s.x-t.x,s.y-t.y)<44)openHidden(s)
}
const hiddenRefillBase=refill
refill=function(){wispSeen=new Set();stillT=0;return hiddenRefillBase()}
