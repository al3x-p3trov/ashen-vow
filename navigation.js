// Realm routes are computed only in the current terrain. Borders use the same
// pass definitions as movement. A local ride follows the last player-made pin.
let roadPlan=null
function ridingTarget(){
  if(!atlasRegion()||!Number.isInteger(p.routeTo)||!realms[p.routeTo])return null
  if(p.routePin){
    if(p.routeTo===zone&&current().pins.some(q=>q.x===p.routePin.x&&q.y===p.routePin.y))return p.routePin
    return null
  }
  return p.routeTo===zone?null:realms[p.routeTo]
}
function clearRide(){delete p.routeTo;delete p.routePin;roadPlan=null}
function plotRide(to,pin){
  clearRide()
  p.routeTo=to
  if(pin)p.routePin={x:pin.x,y:pin.y}
  const route=ridePath()
  if(!route){clearRide();say('No open route nearby.');play();return}
  save();play()
  say('Follow the gold trail · '+(pin?'Beacon':realms[to][0]),2.4)
}
function mapTabs(open){
  tabStrip(['Realm map','World'],open,i=>{if(i!==open)i?worldMap():map()})
}
function worldMap(pick=zone,back=play){
  const r=atlasRegion()
  if(!r)return map()
  const pin=r.pins.at(-1),active=ridingTarget()
  const instructions=active?'Riding to '+(p.routePin?'Beacon':realms[p.routeTo][0]):'Tap a land to see its flames.'
  dialog('The continent','<div class="worldRow"><div id="kingdom"><canvas id="kingdomArt" width="1160" height="510" style="width:100%;height:100%;image-rendering:auto"></canvas></div><div id="landPanel" class="mapPanel"></div></div><p>'+instructions+'</p>',[
    // The pocket world has no place on the grid; it is listed once one of its flames is lit.
    ...(realmRecord(9).lit?.length?[['☾ '+realms[9][0],()=>choose(9)]]:[]),
    ...(pin?[['Ride to beacon '+r.pins.length,()=>plotRide(zone,pin)]]:[]),
    ...(active?[['Clear trail',()=>{clearRide();save();worldMap(pick,back)}]]:[]),[back===play?'Resume':'Back',back]])
  mapTabs(1)
  const m=$('kingdomArt').getContext('2d'),R=seed(1742)
  m.scale(2,2)
  // A 3×3 parchment continent. Island corners sit apart across dashed causeways.
  const centers=realms.map((_,z)=>{const a=realmCell(z);return a&&{x:97+a.x*193,y:43+a.y*85}})
  m.fillStyle='#101a24';m.fillRect(0,0,580,255)
  for(let i=0;i<900;i++){m.fillStyle=R()<.5?'#5a8fb012':'#00000022';m.fillRect(R()*580,R()*255,R()*7,1)}
  const isle=z=>z>=crownRealms
  for(let z=0;z<9;z++){
    const {x,y}=centers[z],c=realms[z][2],rx=isle(z)?70:90,ry=isle(z)?30:37
    for(let i=0;i<4;i++){
      m.beginPath()
      for(let j=0;j<90;j++){
        const a=j/90*2*Math.PI,t=1+R()*.08-i*.1
        m.lineTo(x+Math.cos(a)*t*rx,y+Math.sin(a)*t*ry)
      }
      m.closePath();m.strokeStyle=c+(i?'55':'99');m.fillStyle=i?c+'15':'#2a2620';m.fill();m.stroke()
    }
    const k=tz(z)
    for(let n=0;n<8;n++){
      const tx=x+(n<4?1:-1)*(rx*.55+R()*rx*.3),ty=y+R()*ry*.7-ry*.35
      m.beginPath()
      if(k===1)m.arc(tx,ty,4,0,Math.PI)
      else if(k===4)m.rect(tx-3,ty-5,6,8)
      else if(k===5)m.arc(tx,ty,1+R()*2,0,2*Math.PI)
      else{
        const h=k===2?10:6
        m.moveTo(tx-4,ty+3);m.lineTo(tx,ty-h);m.lineTo(tx+4,ty+3)
        if(k===3){m.lineTo(tx,ty+6);m.closePath()}
      }
      m.strokeStyle=c+'c9';m.stroke()
    }
  }
  for(let i=0;i<1400;i++){m.fillStyle=R()<.5?'#fff5b415':'#00000022';m.fillRect(R()*580,R()*255,R()*2,1)}
  const padlock=(x,y,text)=>{
    m.fillStyle='#1a1210';m.fillRect(x-6,y-4,12,10);m.strokeStyle='#e0b35c';m.lineWidth=1.3
    m.strokeRect(x-5,y-3,10,8);m.beginPath();m.arc(x,y-4,3.5,Math.PI,0);m.stroke()
    m.font='7px serif';m.textAlign='center';m.fillStyle='#e8c98a';m.fillText(text,x,y+14)
  }
  for(const link of realmLinks){
    const a=centers[link.a],b=centers[link.b],x=(a.x+b.x)/2,y=(a.y+b.y)/2
    const open=linkOpen(link,link.a),causeway=isle(link.b)
    m.beginPath();m.moveTo(a.x,a.y);m.bezierCurveTo(x+9,y-12,x-9,y+12,b.x,b.y)
    m.setLineDash(causeway?[4,3]:[])
    m.strokeStyle='#22180e';m.lineWidth=4;m.stroke()
    m.strokeStyle=open?'#dca969':'#6a5640';m.lineWidth=1.5;m.stroke()
    m.setLineDash([])
    if(open){m.save();m.translate(x,y);m.rotate(Math.PI/4);m.fillStyle='#ffdc8a';m.fillRect(-3,-3,6,6);m.restore()}
    else padlock(x,y,link.by===undefined?'3 crowns':realms[link.by][1])
  }
  // Hidden paths are inked only once walked.
  for(const [a,b,,,bit] of secretCrossings)if((p.shortcuts||0)&bit){
    const u=centers[a],v=centers[b],y=(u.y+v.y)/2+(a===0?30:18)
    m.beginPath();m.moveTo(u.x,u.y+12);m.quadraticCurveTo((u.x+v.x)/2,y,v.x,v.y+12)
    m.setLineDash([2,4]);m.strokeStyle='#b9e2ff';m.lineWidth=1.2;m.stroke();m.setLineDash([])
  }
  // Something answers the astrolabe far out on the western sea.
  if((p.astrolabe||0)>=1){
    const x=14,y=centers[0].y+18,g=.5+.5*Math.sin(Date.now()/400)
    m.beginPath();m.arc(x,y,9,.6*Math.PI,1.4*Math.PI,true);m.arc(x+4,y,7,1.35*Math.PI,.65*Math.PI)
    m.fillStyle='rgba(240,232,255,'+(.25+.3*g)+')';m.fill()
    m.font='9px serif';m.textAlign='center';m.fillStyle='rgba(240,232,255,'+(.4+.4*g)+')';m.fillText('?',x+1,y+3)
  }
  const lands=[],choose=z=>{
    tone(420)
    lands.forEach((b,i)=>b.classList.toggle('picked',i===z))
    landPanel(z)
  }
  for(let z=0;z<9;z++){
    const a=centers[z],b=document.createElement('button'),here=z===zone,c=realms[z][2],lit=realmRecord(z).lit.length
    b.textContent=(here?'● ':active&&p.routeTo===z?'➤ ':realmRecord(z).won?'♛ ':'')+realmTitle(z)+(lit?'\n♦ '+lit+'/3':'')
    b.style.cssText='position:absolute;margin:0;transform:translate(-50%,-50%);left:'+a.x/5.8+'%;top:'+a.y/2.55+'%;width:'+(isle(z)?22:26)+'%;height:22%;min-height:34px;padding:0 2px;white-space:pre-line;line-height:1.1;font-size:clamp(10px,1.35vw,13px);color:'+c+';border-color:'+c+';background:'+(here?'#493a2bdd':'#17151dcc')
    b.setAttribute('aria-label',realms[z][0]+', '+lit+' of 3 flames lit')
    b.onclick=()=>choose(z)
    lands[z]=b;$('kingdom').append(b)
  }
  choose(pick)
}
function onwardPasses(){
  const path=realmPath(zone,p.routeTo)
  return path&&path.length>1?realmEdges(zone).filter(e=>e.to===path[1]):[]
}
// Cardinal flood on an 8px lattice with a midpoint check, retrying on the
// native 4px collision grid if a narrow gap is the only way through. Choose
// the closest reachable point for a beacon dropped on water or a wall.
function ridingTrack(goals,step=8){
  const closed=sealed()
  const n=size/step,total=n*n
  const queue=new Int32Array(total),prev=new Int32Array(total)
  const x=i=>i%n*step+2,y=i=>Math.floor(i/n)*step+2
  const start=Math.round((p.y-2)/step)*n+Math.round((p.x-2)/step)
  let head=0,tail=0,best=-1,bestDist=Infinity,target
  const point=i=>({x:x(i),y:y(i)})
  queue[tail++]=start;prev[start]=-1
  search:while(head<tail){
    const i=queue[head++],u=x(i),v=y(i)
    for(const goal of goals){
      const d=(goal.x-u)**2+(goal.y-v)**2
      if(d<bestDist){bestDist=d;target=goal;best=i}
      if(d<=(goal.to===undefined?8:16)**2)break search
    }
    for(let k=0;k<4;k++){
      const j=i+(k===0?-1:k===1?1:k===2?-n:n)
      if(j<0||j>=total||prev[j])continue
      const a=x(j),b=y(j)
      if(closed&&b<408&&Math.abs(a-900)<200)continue
      if(Math.abs(a-u)>step||!free(a,b)||step===8&&!free((a+u)/2,(b+v)/2))continue
      prev[j]=i+1;queue[tail++]=j
    }
  }
  if(bestDist>28*28&&step===8)return ridingTrack(goals,4)
  if(best<0||bestDist>50*50&&target.to!==undefined)return null
  const path=[]
  for(let i=best;i>=0;i=prev[i]-1)path.push(point(i))
  path.reverse()
  if(target.to!==undefined)path.push(target)
  return {path,target}
}
function ridePath(){
  const target=ridingTarget()
  if(!target)return null
  if(roadPlan?.land===nodes&&roadPlan.goal===target&&roadPlan.hero===p){
    const path=roadPlan.path
    let best=roadPlan.at,d=D(p,path[best])
    for(let i=best+1;i<Math.min(path.length,roadPlan.at+14);i++){
      const next=D(p,path[i]);if(next<d){best=i;d=next}
    }
    if(d<40){roadPlan.at=best;return roadPlan}
  }
  const track=ridingTrack(p.routePin?[p.routePin]:onwardPasses())
  if(!track)return null
  return roadPlan={...track,land:nodes,goal:target,hero:p,at:0}
}
function drawRoadAtlas(m){
  if(!atlasRegion())return
  const plan=ridePath()
  m.save()
  if(plan){
    m.beginPath();m.moveTo(p.x/5,p.y/5)
    for(let i=plan.at;i<plan.path.length;i++){
      const a=plan.path[i];m.lineTo(a.x/5,a.y/5)
    }
    m.lineWidth=5;m.strokeStyle='#28160d';m.stroke()
    m.lineWidth=2.5;m.strokeStyle='#ffdd75';m.setLineDash([6,3]);m.stroke();m.setLineDash([])
  }
  for(const a of realmEdges(zone)){
    const x=a.x/5-a.dx*13,y=a.y/5-a.dy*13
    m.save();m.translate(x,y);m.rotate(Math.atan2(a.dy,a.dx))
    m.beginPath();m.moveTo(9,0);m.lineTo(-7,-8);m.lineTo(-4,0);m.lineTo(-7,8);m.closePath()
    m.lineWidth=3;m.strokeStyle='#27180f';m.stroke();m.fillStyle=realms[a.to][2];m.fill();m.restore()
  }
  m.restore()
}
function drawRoadGuide(){
  if(!atlasRegion())return
  // Painted roadside blades point outward and carry the next realm's colour.
  for(const a of realmEdges(zone)){
    const x=a.x-a.dx*102-a.dy*26,y=a.y-a.dy*102+a.dx*26
    if(Math.abs(x-p.x)>W/2+30||Math.abs(y-p.y)>H/2+42)continue
    const c=realms[a.to][2]
    shadow(x,y,9);rect(x-2,y-26,4,26,'#28171a');rect(x-1,y-26,1,25,'#b67c50')
    rect(x-9,y-26,18,14,'#291c21');rect(x-9,y-26,18,1,c)
    label(a.dx?(a.dx>0?'→':'←'):(a.dy>0?'↓':'↑'),x,y-15,13,c)
    if(D(p,{x,y})<152)label(realms[a.to][0],x,y-32,10,c)
  }
  if(p.routeTo===undefined)return
  if(!ridingTarget()){clearRide();return}
  const plan=ridePath()
  if(!plan){clearRide();return}
  const {path,at}=plan
  if(p.routePin&&D(p,path.at(-1))<22){
    clearRide();say('You reached the beacon trail’s end');return
  }
  // Fade the trail into the distance. A gold arrow cues the next turn even
  // with the destination far off the current screen.
  let last=p,guide,dist=0
  for(let i=at;i<path.length&&dist<210;i++){
    const a=path[i]
    if(D(last,a)<15&&i<path.length-1)continue
    dist+=D(last,a);last=a
    if(dist>54&&!guide)guide=a
    if(dist<24)continue
    disk(a.x,a.y,2.4,'#372113a8')
    disk(a.x,a.y,1.5,dist<108?'#ffe38b':'#ffd37696')
  }
  const t=angle(p,guide||path.at(-1)),x=p.x+58*Math.cos(t),y=p.y+58*Math.sin(t)
  ctx.save();ctx.translate(x,y);ctx.rotate(t)
  poly('#432416',10,0,-6,7,-4,0,-6,-7)
  poly('#ffdc78',8,0,-4,5,-2,0,-4,-5)
  ctx.restore()
}
