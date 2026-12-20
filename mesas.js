// Wind mesas: walled plateaus only a horse can reach. Terrain part (also runs in the painter worker).
const sealedMesas=[2,4,5,7],shortcutMesas=[0,2,4],mesaBook=[]
let mesa=null
// Places other files pin to the ground; a mesa never covers them.
const fixedSpots=[{x:240,y:820},{x:620,y:1580},{x:84,y:980},{x:900,y:1610},{x:838,y:434},{x:956,y:434}]
const mesaFor=z=>mesaBook[z]||null
const onMesa=(a,pad=40)=>!!mesa&&Math.hypot(a.x-mesa.x,a.y-mesa.y)<mesa.r+24+pad
// From the ground the heights count as occupied, so nothing is ever placed up there.
const mesaFreeBase=free
free=function(x,y,r){
  if(mesa&&mesa.z===zone&&typeof p!=='undefined'&&p&&!trip()&&Math.hypot(x-mesa.x,y-mesa.y)<mesa.r&&Math.hypot(p.x-mesa.x,p.y-mesa.y)>=mesa.r)return false
  return mesaFreeBase(x,y,r)
}
function mesaFlood(from){
  const out=new Int32Array(N*N).fill(-1),q=new Int32Array(N*N),s=(from.x>>2)+(from.y>>2)*N
  let head=0,tail=0;out[s]=0;q[tail++]=s
  while(head<tail){
    const c=q[head++],i=c%N
    for(const n of [c-1,c+1,c-N,c+N]){
      if(n<0||n>=N*N||out[n]>=0||!ground[n]||Math.abs(n%N-i)>1||!free((n%N)*4+2,((n/N)|0)*4+2,6))continue
      out[n]=out[c]+1;q[tail++]=n
    }
  }
  return out
}
const mesaCell=a=>(a.x>>2)+(a.y>>2)*N
function mesaCells(x,y,r,fn){
  for(let j=Math.max(0,(y-r)>>2);j<=Math.min(N-1,(y+r)>>2);j++)
    for(let i=Math.max(0,(x-r)>>2);i<=Math.min(N-1,(x+r)>>2);i++)
      if(Math.hypot(i*4+2-x,j*4+2-y)<r)fn(i+j*N)
}
function carveMesa(){
  mesa=null
  if(zone>8)return
  const R=seed(60013+zone*197),r=90,outer=r+24
  const roads=roadLines.flat().filter((_,i)=>i%2===0)
  const keep=[...nodes,...fires,...secrets.filter(s=>Number.isFinite(s.x)),...(typeof worldSites!=='undefined'?worldSites:[]),...fixedSpots]
  const spots=[]
  for(let n=0;n<900;n++){
    const c={x:Math.round(160+R()*1480),y:Math.round(570+R()*1070)}
    const near=Math.min(...keep.map(a=>D(a,c)))
    if(near<190)continue
    spots.push({...c,score:Math.min(near-60,...roads.map(a=>D(a,c)))})
  }
  spots.sort((a,b)=>b.score-a.score)
  const before=mesaFlood(fires[0]),saved=ground.slice(),need=[...nodes,...fires,...(typeof worldSites!=='undefined'?worldSites:[])].map(mesaCell).filter(c=>before[c]>=0)
  const shortcut=shortcutMesas.includes(zone)
  let best=null,tried=0
  for(const c of spots){
    if(tried>=(shortcut?40:20)||best&&!shortcut)break
    if(best&&spots.indexOf(c)>0&&D(c,best)<60)continue
    tried++
    ground.set(saved);mesaCells(c.x,c.y,outer,i=>{ground[i]=0})
    const after=mesaFlood(fires[0])
    if(need.some(i=>after[i]<0))continue
    let lost=0
    for(let i=0;i<N*N;i++)if(before[i]>=0&&after[i]<0&&Math.hypot((i%N)*4+2-c.x,((i/N)|0)*4+2-c.y)>outer+14)lost++
    if(lost>120)continue
    let found=null
    for(let k=0;k<16&&!found;k++){
      const t=k*Math.PI/8+zone,base={x:Math.round(c.x+Math.cos(t)*(outer+18)),y:Math.round(c.y+Math.sin(t)*(outer+18))}
      if(base.x>40&&base.x<size-40&&base.y>460&&base.y<size-40&&free(base.x,base.y,10)&&after[mesaCell(base)]>=0)found={t,base}
    }
    if(!found)continue
    const at=(t,d)=>({x:Math.round(c.x+Math.cos(t)*d),y:Math.round(c.y+Math.sin(t)*d)})
    const m={x:c.x,y:c.y,r,base:found.base,land:at(found.t,52),down:at(found.t+Math.PI/2,58),sealed:sealedMesas.includes(zone),z:zone}
    if(shortcut){
      const walkFrom=mesaFlood(m.base)
      let far=0,exit=null
      for(let j=(m.y-330)>>2;j<=(m.y+330)>>2;j+=2)for(let i=(m.x-330)>>2;i<=(m.x+330)>>2;i+=2){
        const q={x:i*4+2,y:j*4+2}
        if(i<0||j<0||i>=N||j>=N||D(q,m)<outer+20||D(q,m)>330||walkFrom[i+j*N]<=far||!free(q.x,q.y,10))continue
        far=walkFrom[i+j*N];exit=q
      }
      if(!exit)continue
      m.far=at(found.t+Math.PI,58);m.exit=exit;m.saves=far*4
      if(!best||m.saves>best.saves)best=m
      if(best.saves>=560)break
    }else best=m
  }
  ground.set(saved)
  if(!best)return
  if(best.sealed){
    const reach=mesaFlood(fires[0]),Q=seed(60111+zone)
    for(let n=0;n<600&&!best.cairn;n++){
      const t=Q()*6.28,d=130+Q()*120,q={x:Math.round(best.base.x+Math.cos(t)*d),y:Math.round(best.base.y+Math.sin(t)*d)}
      if(q.x<40||q.y<460||q.x>size-40||q.y>size-40||D(q,best)<outer+20||!free(q.x,q.y,10)||reach[mesaCell(q)]<0)continue
      mesaCells(best.x,best.y,outer,i=>{ground[i]=0})
      if(mesaFlood(fires[0])[mesaCell(q)]>=0)best.cairn=q
      ground.set(saved)
    }
    best.cairn??={...best.base}
  }
  mesa=best;mesaBook[zone]=best
  // Solid while other things look for a home; opened again once they are placed.
  mesaCells(best.x,best.y,outer,i=>{ground[i]=0})
}
function openMesa(){
  if(!mesa)return
  const {x,y,r}=mesa
  mesaCells(x,y,r,i=>{ground[i]=2;if(riverMask)riverMask[i]=0})
  disk(x,y+8,r+26,'#0006')
  disk(x,y,r+24,'#241c22')
  for(let k=0;k<40;k++){const t=k*Math.PI/20,u=x+Math.cos(t)*(r+14),v=y+Math.sin(t)*(r+14);disk(u,v,9+(k%3)*3,k%2?'#3a2e34':'#2f252c')}
  disk(x,y,r+3,'#8d7a5c');disk(x,y,r,'#4f5a40')
  for(let k=0;k<70;k++){const t=k*2.4,d=Math.sqrt(k/70)*(r-6);rect(x+Math.cos(t)*d,y+Math.sin(t)*d,2,3,k%3?'#7c8a5a':'#b7a86c')}
}
const mesaSnapshotBase=snapshotRealm
snapshotRealm=function(){return {...mesaSnapshotBase(),mesa}}
const mesaRestoreBase=restoreRealm
restoreRealm=function(s){mesa=s.mesa||null;if(mesa)mesaBook[s.zone]=mesa;return mesaRestoreBase(s)}
