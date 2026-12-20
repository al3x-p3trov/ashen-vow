// Open-world realms. The 25 anchor indices keep their old roles (flames, wardens, relic
// chambers, travellers, notes, seeds, the northern arena) so saves and quests still line up.
// Only their positions and the land between them change. Story roads keep their dungeons.
let roadLines=[],worldProps=[]
const openAnchors={0:[220,570],2:[900,570],4:[1580,570],17:[900,1590]}

function valueNoise(n,G){
  const R=seed(n),S=G+1,v=new Float32Array(S*S)
  for(let i=0;i<v.length;i++)v[i]=R()
  const s=t=>t*t*(3-2*t)
  return (x,y)=>{
    x=Math.max(0,Math.min(.9999,x||0))*G;y=Math.max(0,Math.min(.9999,y||0))*G
    const i=Math.floor(x),j=Math.floor(y),u=s(x-i),w=s(y-j)
    const a=v[i+j*S],b=v[i+1+j*S],c=v[i+(j+1)*S],d=v[i+1+(j+1)*S]
    return a+(b-a)*u+(c-a)*w+(a-b-c+d)*u*w
  }
}

// Nearest standable point. Used to settle anything stored against the old grid layout.
function nearFree(x,y,r=6){
  if(free(x,y,r))return {x,y}
  for(let d=6;d<=300;d+=6){
    const n=Math.max(8,Math.round(d/3))
    for(let k=0;k<n;k++){
      const t=k*2*Math.PI/n,u=x+Math.cos(t)*d,v=y+Math.sin(t)*d
      if(free(u,v,r))return {x:Math.round(u),y:Math.round(v)}
    }
  }
  return fires?.[0]?{x:fires[0].x,y:fires[0].y+25}:{x,y}
}
function settle(list,r=6){
  for(const a of list||[])if(a&&!free(a.x,a.y,r)){const q=nearFree(a.x,a.y,r);a.x=q.x;a.y=q.y}
}
// Offsets from anchors are checked every frame (travellers), so remember each answer per build.
let spotCache=new Map()
function spot(x,y,r=6){
  if(free(x,y,r))return {x,y}
  const k=x+'|'+y+'|'+r
  if(!spotCache.has(k))spotCache.set(k,nearFree(x,y,r))
  return spotCache.get(k)
}
// Version 0 saves stored loot and rune drops in grid coordinates. Carry each one over by its
// nearest old room, keeping the same offset from that room in the new layout.
const gridAnchor=i=>({x:220+i%5*340,y:570+Math.floor(i/5)*340})
function fromGrid(a){
  let k=0
  for(let i=1;i<20;i++)if(D(a,gridAnchor(i))<D(a,gridAnchor(k)))k=i
  const o=gridAnchor(k)
  if(D(a,o)>260||a.y<420)return
  a.x+=nodes[k].x-o.x;a.y+=nodes[k].y-o.y
}
function migrateLayout(r){
  if(r.layout)return
  if(r.items)for(const a of r.items)fromGrid(a)
  if(typeof drop!=='undefined'&&drop&&drop.zone===zone&&!drop.road&&!drop.layout){fromGrid(drop);drop.layout=1}
  r.layout=1
}
// Anything placed at a fixed offset from an anchor may now sit inside a rock or tree.
function settleWorld(){
  if(trip()||typeof sanctuaryReturn!=='undefined'&&sanctuaryReturn)return
  for(const a of enemies){
    if(a.dummy)continue
    const r=a.boss?11:6
    if(!free(a.hx,a.hy,r)){const q=nearFree(a.hx,a.hy,r);a.hx=q.x;a.hy=q.y}
    if(!free(a.x,a.y,r)){a.x=a.hx;a.y=a.hy}
  }
  settle(loot);settle(finds);settle(cachesOnGround,10)
}

function buildOverworld(){
  const R=seed(173+zone*91),[,,color,floor,voidColor]=realms[zone]
  accent=color;ground.fill(0);links=[];nodes=[];roadLines=[];worldProps=[]
  const big=valueNoise(5101+zone*37,9),fine=valueNoise(733+zone*59,34)

  // Anchors drift away from the old grid. The four fixed ones hold doors, gates and the start.
  for(let i=0;i<20;i++){
    const row=Math.floor(i/5),col=i%5
    let x=220+col*340,y=570+row*340
    if(openAnchors[i])[x,y]=openAnchors[i]
    else{
      x+=(R()*2-1)*118;y+=(R()*2-1)*104
      if(row===0)y=Math.max(612,y)
      x=Math.max(175,Math.min(1625,x));y=Math.min(1612,y)
    }
    nodes.push({x:Math.round(x),y:Math.round(y)})
  }
  nodes.push({x:900,y:212})

  // Roads: a spanning tree plus loops, including diagonals, so there is never one fixed route.
  const edges=[]
  for(let i=0;i<20;i++){
    const c=i%5
    if(c<4)edges.push([i,i+1])
    if(i<15)edges.push([i,i+5])
    if(i<15&&c<4)edges.push([i,i+6])
    if(i<15&&c>0)edges.push([i,i+4])
  }
  const seen=new Set([17])
  while(seen.size<20){
    const options=edges.filter(([a,b])=>seen.has(a)!==seen.has(b)),edge=options[Math.floor(R()*options.length)]
    links.push(edge);edge.forEach(x=>seen.add(x))
  }
  for(const e of edges){
    const straight=[1,5].includes(Math.abs(e[0]-e[1]))
    if(!links.includes(e)&&R()<(straight?.42:.16))links.push(e)
  }
  links.push([2,20])
  wards=[[5,9],[0,14],[10,4],[5,19],[15,9],[0,4]][tz()]
  fires=[17,zone===9?14:zone%2?7:12,2].map((i,j)=>({...nodes[i],i,name:['Wayfarer’s Flame','Hearth of Exiles','Last Vigil'][j]}))

  const cell=(x,y)=>(x>>2)+(y>>2)*N
  function disk(x,y,r,v=2){
    const r2=r*r
    for(let j=Math.max(0,(y-r)>>2);j<=Math.min(N-1,(y+r)>>2);j++)
      for(let i=Math.max(0,(x-r)>>2);i<=Math.min(N-1,(x+r)>>2);i++){
        const dx=i*4+2-x,dy=j*4+2-y
        if(dx*dx+dy*dy<r2)ground[i+j*N]=v
      }
  }
  function strip(x,y,w,h){for(let j=y>>2;j<(y+h)>>2;j++)ground.fill(1,j*N+(x>>2),j*N+((x+w)>>2))}

  // Open meadows across the southern landmass. The north band stays walled except its gates.
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const x=i*4+2,y=j*4+2
    if(y<432||y>1772||x<36||x>1764)continue
    const edge=Math.min(1,Math.min(x-36,1764-x,y-432,1772-y)/130)
    const h=(.68*big(x/size,y/size)+.32*fine(x/size,y/size))*(.8+.2*edge)
    if(h>.5)ground[i+j*N]=2
  }
  // Irregular clearings at every anchor. Objects sit up to ~105px from an anchor.
  for(let k=0;k<20;k++){
    const a=nodes[k],flame=fires.some(f=>f.i===k)
    const base=openAnchors[k]?(k===2?165:145):flame?140:128,reach=base+40
    for(let j=Math.max(0,(a.y-reach)>>2);j<=Math.min(N-1,(a.y+reach)>>2);j++)
      for(let i=Math.max(0,(a.x-reach)>>2);i<=Math.min(N-1,(a.x+reach)>>2);i++){
        const x=i*4+2,y=j*4+2,dx=x-a.x,dy=y-a.y,d=Math.hypot(dx,dy)||1
        if(y<420)continue
        const rr=openAnchors[k]?base:Math.max(112,base*(.84+.36*fine((a.x+dx/d*base*1.4)/size,(a.y+dy/d*base*1.4)/size)))
        if(d<rr)ground[i+j*N]=2
      }
  }
  // Winding roads with a gentle bend and varying width.
  for(const [a0,b0] of links){
    const a=nodes[a0],b=nodes[b0]
    if(b0===20){strip(868,212,64,390);continue}
    const len=D(a,b),nx=-(b.y-a.y)/len,ny=(b.x-a.x)/len
    const bend=(R()*2-1)*Math.min(130,len*.32),cx=(a.x+b.x)/2+nx*bend,cy=(a.y+b.y)/2+ny*bend
    const w=27+R()*12,steps=Math.ceil(len/7),pts=[]
    for(let s=0;s<=steps;s++){
      const t=s/steps,u=1-t
      const x=Math.max(52,Math.min(1748,u*u*a.x+2*u*t*cx+t*t*b.x))
      const y=Math.max(446,Math.min(1752,u*u*a.y+2*u*t*cy+t*t*b.y))
      const ww=w+(fine(x/size*1.7,y/size*1.7)-.5)*14
      disk(x,y,ww);pts.push({x,y,w:ww})
    }
    roadLines.push(pts)
  }
  carveRiver(R,fine)
  // The northern arena, northeast exile road and sealed northwest passage keep their old shape.
  disk(900,212,180)
  nodes.push({x:1240,y:210},{x:220,y:210},{x:560,y:210},{x:1580,y:210})
  strip(1548,210,64,380);strip(1240,185,340,50)
  if(current().open){strip(192,210,56,380);strip(220,185,340,50)}
  for(const i of current().open?[21,22,23,24]:[21,24])disk(nodes[i].x,nodes[i].y,i===24?178:118)

  // Rocks, trees, pools and ruins break up the open ground away from roads and anchors.
  const keep=[...nodes.slice(0,20).map(a=>({x:a.x,y:a.y,r:118})),
    ...riverFords.map(f=>({x:f.x,y:f.y,r:f.r+12})),
    {x:220,y:467,r:50},{x:838,y:434,r:40},{x:956,y:434,r:40},{x:900,y:500,r:80}]
  const samples=roadLines.flat().filter((_,i)=>i%2===0)
  const clear=(x,y,r)=>keep.every(k=>Math.hypot(x-k.x,y-k.y)>k.r+r)&&samples.every(s=>Math.hypot(x-s.x,y-s.y)>s.w+r+16)
  for(let n=0;n<560&&worldProps.length<160;n++){
    const x=60+R()*1680,y=460+R()*1290,large=R()<.12,r=large?30+R()*26:9+R()*15
    if(!walk(x,y)||!clear(x,y,r))continue
    worldProps.push({x,y,r,large,v:R()})
    for(let j=Math.max(0,(y-r-6)>>2);j<=Math.min(N-1,(y+r+6)>>2);j++)
      for(let i=Math.max(0,(x-r-6)>>2);i<=Math.min(N-1,(x+r+6)>>2);i++){
        const dx=i*4+2-x,dy=j*4+2-y,t=Math.atan2(dy,dx)
        if(Math.hypot(dx,dy)<r*(.86+.12*Math.sin(t*3+x)+.08*Math.cos(t*5+y)))ground[i+j*N]=0
      }
  }

  carveSecrets()
  // Keep only ground a hero can actually reach from the first flame, plus a thin collision rim.
  const reach=new Uint8Array(N*N),queue=new Int32Array(N*N)
  let head=0,tail=0,start=cell(nodes[17].x,nodes[17].y)
  reach[start]=1;queue[tail++]=start
  while(head<tail){
    const c=queue[head++],ci=c%N
    for(const n of [c-1,c+1,c-N,c+N]){
      if(n<0||n>=N*N||reach[n]||!ground[n]||Math.abs(n%N-ci)>1)continue
      if(!free((n%N)*4+2,((n/N)|0)*4+2,6))continue
      reach[n]=1;queue[tail++]=n
    }
  }
  for(let c=0;c<N*N;c++){
    if(!ground[c]||reach[c])continue
    const ci=c%N,cj=(c/N)|0
    let ok=false
    for(let dj=-2;dj<=2&&!ok;dj++)for(let di=-2;di<=2&&!ok;di++){
      const ii=ci+di,jj=cj+dj
      if(ii>=0&&jj>=0&&ii<N&&jj<N&&reach[ii+jj*N])ok=true
    }
    if(!ok)ground[c]=0
  }

  // Paint: wilderness beyond the edges, natural ground, worn roads, then props.
  rect(0,0,size,size,voidColor)
  for(let i=0;i<9300;i++){
    const x=R()*size,y=R()*size,h=14+R()*46
    if(zone===0||zone===2||zone===7){pine(x,y,h,'#101623');pine(x,y-6,h*.82,voidColor)}
    else if(zone===1)rect(x,y,R()*22,1,'#6cc7dd20')
    else if(zone===3)poly('#7553a646',x,y,x+6,y-h,x+10,y-4)
    else if(zone===6){rect(x,y,14+R()*10,2,'#ff7f441f');if(i%6===0)rect(x+2,y+2,6,1,'#9fc8c818')}
    else if(zone===9){if(i%3===0)rect(x,y,i%9?1:2,i%9?1:2,i%6?'#d8d4ff55':'#fff3c888')}
    else{rect(x,y,18,8,'#100d1836');rect(x,y,17,1,'#ffb45715')}
  }
  paintLand(R,floor,color,big)
  paintRiver()
  paintRoads(color)
  paintBridges(color)
  for(const o of worldProps)drawProp(o,color)
  for(const [i,{x,y}] of nodes.entries()){
    const arena=i===20||i===24
    if(!arena&&!(wards.includes(i)&&i<20))continue
    const r=arena?132:52
    for(const t of [r,r+4]){ctx.strokeStyle=color+'66';ctx.beginPath();ctx.arc(x,y,t,0,7);ctx.stroke()}
    for(let j=0;j<12;j++){
      const t=j*Math.PI/6,u=x+Math.cos(t)*r,v=y+Math.sin(t)*r
      if(arena){glow(u,v,36,color+'99');poly(color,u-3,v,u,v-10,u+3,v,u,v+5)}
      else rect(u,v,3,3,color+'bb')
    }
  }
  themeRoads()
  if(typeof paintBiomes==='function')paintBiomes()
  migrateLayout(current())
  prepareAtlas()
  prepareSecrets()
  if(typeof prepareSites==='function')prepareSites()
  if(typeof carvePasses==='function'){carvePasses();applyPasses()}
  const walks=zone===0?[[69,964,145,32],[199,963,33,64],[224,802,35,110],[224,875,77,32]]:zone===1?[[575,1520,63,78]]:[]
  for(const [x,y,w,h] of walks){
    strip(x,y,w,h);rect(x,y,w,h,floor)
    for(let i=2;i<w-9;i+=12)for(let j=2;j<h-7;j+=9)rect(x+i,y+j,10,7,color+'20')
  }
  // After every path is carved, before the traders look for a pitch.
  if(typeof carveMesa==='function')carveMesa()
  if(typeof prepareTraders==='function')prepareTraders()
  if(typeof openMesa==='function')openMesa()
  // Runes dropped in the old layout move to the nearest reachable ground.
  if(typeof drop!=='undefined'&&drop&&drop.zone===zone&&!drop.road&&!free(drop.x,drop.y,6))Object.assign(drop,nearFree(drop.x,drop.y))
}

// One river crosses each realm west to east. Roads become bridges, so every road link survives,
// and nothing is carved near an anchor where loot, foes or travellers stand.
let riverPts=[],riverMask=null,riverFords=[]
function carveRiver(R,fine){
  riverPts=[];riverMask=new Uint8Array(N*N);riverFords=[]
  const knots=[0,1,2,3,4].map(k=>({x:k*450,y:Math.round(720+R()*820)}))
  const samples=roadLines.flat()
  const near=(x,y,list,pad)=>list.some(a=>Math.hypot(x-a.x,y-a.y)<pad+(a.w||0))
  const guard=nodes.slice(0,20).map(a=>({x:a.x,y:a.y,w:118}))
  for(let k=0;k<4;k++){
    const a=knots[Math.max(0,k-1)],b=knots[k],c=knots[k+1],d=knots[Math.min(4,k+2)]
    for(let t=0;t<1;t+=.012){
      const t2=t*t,t3=t2*t
      const x=.5*(2*b.x+(-a.x+c.x)*t+(2*a.x-5*b.x+4*c.x-d.x)*t2+(-a.x+3*b.x-3*c.x+d.x)*t3)
      const y=.5*(2*b.y+(-a.y+c.y)*t+(2*a.y-5*b.y+4*c.y-d.y)*t2+(-a.y+3*b.y-3*c.y+d.y)*t3)
      const w=16+fine(x/size*2,y/size*2)*12
      riverPts.push({x,y,w})
    }
  }
  for(const q of riverPts){
    if(q.y<470||q.y>1760)continue
    for(let j=Math.max(0,(q.y-q.w)>>2);j<=Math.min(N-1,(q.y+q.w)>>2);j++)
      for(let i=Math.max(0,(q.x-q.w)>>2);i<=Math.min(N-1,(q.x+q.w)>>2);i++){
        const x=i*4+2,y=j*4+2
        if(Math.hypot(x-q.x,y-q.y)>q.w||near(x,y,guard,0)||near(x,y,samples,10))continue
        ground[i+j*N]=0;riverMask[i+j*N]=1
      }
  }
  const RF=seed(3917+zone*149)
  for(const [x0,x1] of [[340,760],[1040,1460]]){
    const cands=riverPts.filter(q=>{
      if(q.x<x0||q.x>x1||q.y<510||q.y>1710)return false
      const ci=q.x>>2,pad=Math.ceil(q.w)+14,y0=(q.y-pad)>>2,y1=(q.y+pad)>>2
      return y0>=0&&y1<N&&ground[ci+y0*N]&&ground[ci+y1*N]
    })
    if(!cands.length)continue
    const q=cands[Math.floor(RF()*cands.length)],span=Math.ceil(q.w)+16
    const f={x:Math.round(q.x),y:Math.round(q.y),r:Math.round(q.w+14)}
    riverFords.push(f)
    for(let j=Math.max(0,(f.y-span)>>2);j<=Math.min(N-1,(f.y+span)>>2);j++)
      for(let i=Math.max(0,(f.x-20)>>2);i<=Math.min(N-1,(f.x+20)>>2);i++){
        ground[i+j*N]=1;riverMask[i+j*N]=0
      }
  }
}
function paintRiver(){
  if(!riverMask)return
  const [deep,glint]=[['#7a1d0c','#ff7b2e'],['#0d3a4c','#6fe6f2'],['#14302a','#7fc79a'],['#160f2a','#b48cff'],['#5a2a0a','#ffb347'],['#0a0612','#ff5f86']][tz()]
  // Slivers between the bank and a road are unwalkable too. Let the water fill them.
  for(const q of riverPts){
    const w=q.w+20
    for(let j=Math.max(0,(q.y-w)>>2);j<=Math.min(N-1,(q.y+w)>>2);j++)
      for(let i=Math.max(0,(q.x-w)>>2);i<=Math.min(N-1,(q.x+w)>>2);i++){
        const px=i*4+2,py=j*4+2
        if(riverFords.some(f=>Math.abs(px-f.x)<=22&&Math.abs(py-f.y)<=f.r+4))continue
        if(q.y>=470&&!ground[i+j*N]&&Math.hypot(px-q.x,py-q.y)<w)riverMask[i+j*N]=1
      }
  }
  for(let j=1;j<N-1;j++)for(let i=1;i<N-1;){
    const c=i+j*N
    if(!riverMask[c]){i++;continue}
    let k=i
    while(k<N-1&&riverMask[k+j*N])k++
    rect(i*4,j*4,(k-i)*4,4,deep)
    if(!riverMask[c-N])rect(i*4,j*4,(k-i)*4,2,'#09070d')
    i=k
  }
  for(const q of riverPts){
    const c=(q.x>>2)+(q.y>>2)*N
    if(!riverMask[c])continue
    const o=Math.sin(q.x*.07)*q.w*.4
    rect(q.x-5,q.y+o,10,1,glint+'55')
  }
  const RF2=seed(5209+zone*83)
  for(const f of riverFords){
    ctx.fillStyle=glint+'2a'
    ctx.fillRect(f.x-20,f.y-f.r,40,f.r*2)
    for(let k=0;k<7;k++){
      const sx=f.x-15+RF2()*30,sy=f.y-f.r+6+RF2()*(f.r*2-12),sr=3+RF2()*3
      disk(sx,sy,sr,'#4b4540aa');disk(sx-1,sy-1,sr*.6,'#92887d88')
      rect(sx-sr-2,sy+1,sr*2+4,1,glint+'66')
    }
  }
}
function paintBridges(color){
  const wet=(x,y)=>riverMask&&riverMask[(x>>2)+(y>>2)*N]
  for(const pts of roadLines)for(let k=1;k<pts.length;k++){
    const q=pts[k],side=q.w+6,prev=pts[k-1],t0=Math.atan2(q.y-prev.y,q.x-prev.x)
    if(!wet(q.x-Math.sin(t0)*side,q.y+Math.cos(t0)*side)&&!wet(q.x+Math.sin(t0)*side,q.y-Math.cos(t0)*side))continue
    const nx=-Math.sin(t0),ny=Math.cos(t0)
    for(const s of [-1,1])rect(q.x+nx*q.w*.8*s-1,q.y+ny*q.w*.8*s-1,3,3,'#1b120c')
    if(k%2)rect(q.x-nx*q.w*.6,q.y-ny*q.w*.6,1,1,color+'55')
  }
}
function paintLand(R,tile,color,big){
  cliffFaces(tile,color)
  const tints=['#ffffff07','','#0000001a']
  for(let y=0;y<size;y+=4){
    const row=(y>>2)*N
    for(let i=0;i<N;){
      if(!ground[row+i]){i++;continue}
      const lv=Math.min(2,Math.floor(big(i*4/size*3.1,y/size*3.1)*3))
      let j=i
      while(j<N&&ground[row+j]&&Math.min(2,Math.floor(big(j*4/size*3.1,y/size*3.1)*3))===lv)j++
      rect(i*4,y,(j-i)*4,4,tile)
      if(tints[lv])rect(i*4,y,(j-i)*4,4,tints[lv])
      for(;i<j;i++){
        const x=i*4
        if(!ground[row-N+i]||!ground[row+i-1])rect(x,y,4,4,'#0e0b15a4')
        else if(!ground[row+N+i]||!ground[row+i+1])rect(x,y,4,4,color+'86')
        else{
          if(R()<.2)rect(x,y,4,4,R()<.5?'#00000014':'#fff7dd0e')
          if(R()<.03){
            if(zone===2||zone===7)poly(zone===7?'#5c9e7d88':'#7fae5a88',x,y+3,x+1,y-4,x+3,y+3)
            else if(zone===1)rect(x,y,3,1,'#9ff5ff40')
            else if(zone===3)poly('#d4a7ff55',x,y+2,x+2,y-3,x+4,y+2)
            else if(zone===6)rect(x,y,2,2,R()<.4?'#9fc8c844':'#ff8f5a66')
            else if(zone===9)rect(x,y,3,2,'#eae4ff44')
            else rect(x,y,2,2,color+'55')
          }
        }
      }
    }
  }
}

function paintRoads(color){
  const dirt=['#5d483c','#35535d','#4d4c35','#4a405f','#5c4e3b','#4c3648'][tz()]
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round'
  for(const [width,tone] of [[34,'#130f1888'],[26,dirt]]){
    ctx.strokeStyle=tone;ctx.lineWidth=width
    for(const pts of roadLines){
      ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y)
      for(const q of pts)ctx.lineTo(q.x,q.y)
      ctx.stroke()
    }
  }
  ctx.restore()
  for(const pts of roadLines)for(let k=0;k<pts.length;k+=3){
    const q=pts[k]
    rect(q.x-5+(k%5),q.y-3+(k%3)*2,4,2,color+'38')
    rect(q.x+3-(k%4),q.y+2-(k%2)*3,3,2,'#00000026')
  }
}

function drawProp(o,color){
  const {x,y,r,large,v}=o
  shadow(x,y+r*.45,r*.95)
  switch(zone){
    case 0:
      if(large||v<.55){
        poly('#1b1418',x-r,y+r*.5,x-r*.7,y-r*.6,x-r*.1,y-r,x+r*.6,y-r*.7,x+r,y+r*.4,x,y+r*.7)
        poly('#3a2a2a',x-r*.6,y-r*.4,x-r*.1,y-r*.85,x+r*.5,y-r*.6,x+r*.2,y-r*.1)
        rect(x-r*.3,y-r*.15,r*.6,1,'#ff8b4766')
      }else{
        rect(x-1,y-r*1.7,3,r*1.7+2,'#2a1c1c')
        poly('#2a1c1c',x,y-r*1.2,x-r*.9,y-r*1.8,x-r*.7,y-r*1.9,x,y-r*1.4)
        poly('#2a1c1c',x,y-r,x+r*.8,y-r*1.6,x+r*.9,y-r*1.5,x+1,y-r*.8)
      }
      break
    case 1:
      if(large||v<.6){
        ctx.fillStyle='#0b2534';ctx.beginPath();ctx.ellipse(x,y,r*1.05,r*.72,0,0,7);ctx.fill()
        ctx.fillStyle='#164556';ctx.beginPath();ctx.ellipse(x,y-1,r*.82,r*.52,0,0,7);ctx.fill()
        for(let k=-1;k<=1;k++)rect(x-r*.4+k*r*.2,y+k*r*.2,r*.5,1,'#8ff6ff40')
      }else{
        rect(x-r*.8,y-r*.3,r*1.6,r*.6,'#2b3a42');rect(x-r*.8,y-r*.3,r*1.6,2,'#9fd3d455')
        disk(x+r*.8,y,r*.32,'#36474f')
      }
      break
    case 2:
      if(large||v<.65)pineCrown(x,y+r*.35,Math.max(.45,r/24),v<.5?'#344630':'#27523d')
      else{disk(x,y,r*.9,'#22331f');disk(x-r*.3,y-r*.3,r*.55,'#3f6234');poly('#a4c36a',x,y-r,x+2,y-r*1.4,x+3,y-r)}
      break
    case 3:shards(x,y+r*.4,color,Math.max(14,r*1.7));break
    case 4:
      if(large)mechanism(x,y,r*.82,v*6)
      else{rect(x-r*.7,y-r*1.2,r*1.4,r*1.6,'#231f24');rect(x-r*.7,y-r*1.2,r*1.4,3,'#c99b5b88');rect(x-2,y-r,4,r*1.2,'#3d3434')}
      break
    case 5:
      poly('#18121f',x-r*.5,y+r*.4,x-r*.3,y-r*1.5,x,y-r*1.9,x+r*.3,y-r*1.5,x+r*.5,y+r*.4)
      rect(x-1,y-r*1.4,2,r*1.2,color+'aa');glow(x,y-r*1.5,r*.9,color+'44')
      break
    case 6:
      poly('#1f1616',x-r,y+r*.4,x-r*.7,y-r*.6,x,y-r*.9,x+r*.7,y-r*.6,x+r,y+r*.4,x,y+r*.65)
      if(large){disk(x,y-r*.2,r*.45,'#5c3d35');glow(x,y-r*.3,r*.8,'#ff7f4455')}
      else rect(x-r*.4,y-r*.3,r*.8,2,'#a4cbcb55')
      break
    case 7:
      if(large||v<.6)pineCrown(x,y+r*.35,Math.max(.45,r/24),v<.5?'#295240':'#1e453b')
      else{poly('#435e4f',x-r*.4,y+r*.3,x-r*.2,y-r*1.1,x+r*.1,y-r*.4,x+r*.4,y-r*.9,x+r*.3,y+r*.3);glow(x,y-r*.7,r*.7,'#7fd6a033')}
      break
    case 8:
      if(large)sundial(x,y,r*.85,'#ffe9a0')
      else{rect(x-r*.6,y-r*1.3,r*1.2,r*1.6,'#2a2832');rect(x-r*.6,y-r*1.3,r*1.2,3,'#e6d09388');glow(x,y-r*.9,r*.7,'#ffe9a033')}
      break
    case 9:
      poly('#1c192b',x-r*.45,y+r*.4,x-r*.25,y-r*1.4,x,y-r*1.8,x+r*.25,y-r*1.4,x+r*.45,y+r*.4)
      rect(x-2,y-r*1.3,4,r*1.1,'#e6dfff99');glow(x,y-r*1.4,r*.95,'#f4f0ff44')
      break
  }
}
