const realms=[
['Ashlands','Cinder Regent','#e89756','#453b38','#243238','nova fan sweep'],
['Drowned Abbey','Sister of Tides','#62e1e9','#284048','#142637','fan rain lance'],
['Thornwild','Briar Hound','#9ad973','#324539','#152c28','rush sweep rush nova'],
['Glass Catacombs','Mirror Oracle','#cc9dff','#3a324b','#231c38','orbit rain fan blink'],
['Iron Bastion','Gilded Executioner','#ffd378','#494132','#292433','lance rush nova sweep'],
['Nightspire','King of the Eclipse','#ff607c','#43293a','#211627','blink orbit rush rain nova fan'],
// Outer realms (append-only): three optional isles on the continent's corners and a hidden pocket world.
['Cinder-Salt Isle','Foundry Warden','#ff8f5a','#4a3430','#26181a','nova lance sweep fan'],
['Gloamroot Isle','Root-Crazed Sovereign','#7fd6a0','#24382f','#0f2420','rush orbit nova sweep'],
['Far Lantern Isle','Lantern Surveyor','#ffe9a0','#3c3a44','#1c1c2c','lance rain blink orbit'],
['The Sunless Cradle','Vesper’s Vessel','#f4f0ff','#2c2a38','#0c0a14','blink orbit rain nova fan rush']]
// The six crown realms hold the campaign; outer realms borrow a theme (look and content tables)
// from one of them and have their own difficulty tier between the crown realms.
const crownRealms=6
const realmTheme=[0,1,2,3,4,5,0,2,4,5]
const realmTiers=[0,1,2,3,4,5,2.5,3.5,4.5,6]
const tz=(z=zone)=>realmTheme[z]??z
const lvl=(z=zone)=>realmTiers[z]??z
// A value from a per-realm list, interpolated by difficulty tier (outer realms fall between).
function byTier(list,t=lvl()){
  const top=list.length-1
  if(t>=top)return list[top]*(1+(t-top)*.3)
  const i=Math.floor(t),f=t-i
  return list[i]+(list[i+1]-list[i])*f
}
let zone=0,terrain,nodes,links,fires,accent,wards
const size=1800,N=450,ground=new Uint8Array(N*N)
function walk(x,y){return x>=0&&y>=0&&x<size&&y<size&&ground[(x>>2)+N*(y>>2)]}
function free(x,y,r=6){
  // A large landing square can surround a narrow pillar even when all corners are clear.
  return walk(x,y)&&walk(x-r,y-r)&&walk(x+r,y+r)&&walk(x-r,y+r)&&walk(x+r,y-r)
    &&(r<=6||walk(x-r,y)&&walk(x+r,y)&&walk(x,y-r)&&walk(x,y+r))
}
function move(a,x,y){
  let r=a.boss?11:6
  if(!x&&!y)return
  if(free(a.x+x,a.y+y,r)){a.x+=x;a.y+=y;return}
  // Keep the unblocked component of a diagonal. Slide past small lips near doorways.
  let u=a.x,v=a.y
  if(x&&free(a.x+x,a.y,r))a.x+=x
  if(y&&free(a.x,a.y+y,r))a.y+=y
  if(a.x!==u||a.y!==v||a.roll>0)return
  let step=Math.hypot(x,y),ax=x/step,ay=y/step
  if(step>4)return
  let left=true,right=true
  for(let n=2;n<=12&&(left||right);n+=2){
    for(let d of [1,-1]){
      const sx=-ay*d,sy=ax*d
      if(d===1&&!left||d===-1&&!right)continue
      if(!free(u+sx*n,v+sy*n,r)){
        if(d===1)left=false;else right=false
        continue
      }
      if(free(u+sx*n+ax*5,v+sy*n+ay*5,r)&&free(u+sx*step,v+sy*step,r)){
        a.x+=sx*step;a.y+=sy*step;return
      }
    }
  }
}
function sight(a,b){
let n=Math.ceil(D(a,b)/5)
for(let i=1;i<n;i++)if(!walk(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false
return true
}
function build(){
  // Drawing directly into one persistent surface avoids two 1800² canvases and a copy on iOS.
  if(typeof passState!=='undefined')passState=''
  if(typeof recall==='function'&&recall()){if(typeof applyPasses==='function')applyPasses();return}
  if(!terrain){terrain=document.createElement('canvas');terrain.width=terrain.height=size}
  if(typeof freshCanvas==='function')freshCanvas()
  spotCache.clear()
  const tiles=terrain.getContext('2d',{alpha:false})
  tiles.save()
  try{paintInto(tiles,()=>{buildTerrain();sceneDetails()})}finally{tiles.restore()}
  if(typeof remember==='function')remember()
}
function buildTerrain(){
field=null;floorPlan=null
if(expedition())return buildExpedition()
if(!trip())return buildOverworld()
let R=seed(173+zone*91+pathSeed()),[,boss,color,floor,voidColor]=realms[zone]
if(trip()){
color=['#e8b060','#84daed','#e195b9','#cbb5ff'][trialType()]
floor=['#4a3934','#30414b','#433040','#393449'][trialType()]
}
if(isles()){
  color=trip().i===9?'#ff8cca':['#ffaf5d','#59e2df','#b3db79','#e5adff','#efbd79','#b7c9ff'][tz()]
  floor=['#654236','#235055','#38523b','#523968','#4a3935','#303858'][tz()]
  voidColor='#0c2437'
}
accent=color;ground.fill(0);links=[];nodes=[]
for(let i=0;i<20;i++)nodes.push({x:220+i%5*340,y:570+Math.floor(i/5)*340})
nodes.push({x:900,y:212})
let seen=new Set([17]),edges=[]
for(let i=0;i<20;i++){
if(i%5!==4)edges.push([i,i+1])
if(i<15)edges.push([i,i+5])
}
while(seen.size<20){
let options=edges.filter(([a,b])=>seen.has(a)!==seen.has(b)),edge=options[Math.floor(R()*options.length)]
links.push(edge);edge.forEach(x=>seen.add(x))
}
for(let e of edges)if(!links.includes(e)&&R()<.43)links.push(e)
links.push([2,20])
wards=[[5,9],[0,14],[10,4],[5,19],[15,9],[0,4]][tz()]
fires=[17,zone%2?7:12,2].map((i,j)=>({...nodes[i],i,name:['Wayfarer’s Flame','Hearth of Exiles','Last Vigil'][j]}))
rect(0,0,size,size,voidColor)
for(let i=0;i<9300;i++){
let x=R()*size,y=R()*size,h=14+R()*46
if(isles()){rect(x,y,R()*22,2,'#183950')}
else if(zone===0||zone===2){pine(x,y,h,'#101623');pine(x,y-6,h*.82,voidColor)}
else if(zone===1)rect(x,y,R()*22,1,'#6cc7dd20')
else if(zone===3)poly('#7553a646',x,y,x+6,y-h,x+10,y-4)
else{rect(x,y,18,8,'#100d1836');rect(x,y,17,1,'#ffb45715')}
}
function paint(x,y,w,h,val){
for(let j=y>>2;j<(y+h)>>2;j++)ground.fill(val,j*N+(x>>2),j*N+((x+w)>>2))
}
for(let [i,j] of links){
let a=nodes[i],b=nodes[j],r=isles()?22:32+Math.floor(R()*4)*4
paint(Math.min(a.x,b.x)-r,Math.min(a.y,b.y)-r,Math.abs(a.x-b.x)+2*r,Math.abs(a.y-b.y)+2*r,1)
}
let walls=[]
function block(x,y,w,h){paint(x,y,w,h,0);walls.push([x,y,w,h])}
for(let [i,{x,y}] of nodes.entries()){
let shape=(i*7+zone*3+Math.floor(R()*5))%6
for(let j=-184;j<184;j+=4)for(let k=-184;k<184;k+=4){
let u=Math.abs(k),v=Math.abs(j)
if(i===20?Math.hypot(u,v)<180:shape===0?Math.hypot(u,v)<135:shape===1?Math.max(u,v)<148&&Math.min(u,v)<74:Math.max(u,v)<136&&(shape!==2||u+v<196))paint(x+k,y+j,4,4,2)
}
if(i===20)continue
for(let sx of [-1,1])for(let sy of [-1,1]){
let X=x+sx*70,Y=y+sy*70
if(shape<3)block(X-10,Y-10,20,20)
else if(shape===3){block(X-32,Y-8,64,16);block(X-8,Y-32,16,64)}
else if(shape===4)block(X-10,Y-38,20,76)
else block(X-42,Y-8,84,16)
}
}
// Side roads occupy the unused northern corners. Keep the original room seed intact.
if(!trip()){
nodes.push({x:1240,y:210},{x:220,y:210},{x:560,y:210},{x:1580,y:210})
paint(1548,210,64,360,1);paint(1240,185,340,50,1)
if(current().open){paint(192,210,56,360,1);paint(220,185,340,50,1)}
for(let i of current().open?[21,22,23,24]:[21,24]){
let {x,y}=nodes[i],r=i===24?178:118
for(let u=-r;u<r;u+=4)for(let v=-r;v<r;v+=4)
if(Math.hypot(u,v)<r)paint(x+u,y+v,4,4,2)
}
}
paintStone(R,floor,color)
for(let wall of walls)paintPillar(R,...wall,floor,color)
for(let [i,{x,y}] of nodes.entries()){
if(!current().open&&(i===22||i===23))continue
let r=i===20||i===24?132:wards.includes(i)?52:36
for(let t of [r,r+4]){ctx.strokeStyle=color+'66';ctx.beginPath();ctx.arc(x,y,t,0,7);ctx.stroke()}
for(let j=0;j<12;j++){
let t=j*Math.PI/6,u=x+Math.cos(t)*r,v=y+Math.sin(t)*r
if(i===20||i===24){glow(u,v,36,color+'99');poly(color,u-3,v,u,v-10,u+3,v,u,v+5)}
else rect(u,v,3,3,color+'bb')
}
}
themeRoads();islandArt()
}
function shadow(x,y,w){ctx.fillStyle='#0a081677';ctx.beginPath();ctx.ellipse(x,y,w,w*.36,0,0,7);ctx.fill()}
function shrine(a){
let {x,y}=a;glow(x,y-10,46,'#ff912a88');shadow(x,y,15)
for(let i=0;i<3;i++)rect(x-11+i*2,y-3-i*4,22-i*4,4,['#211921','#685041','#a77a4b'][i])
rect(x-1,y-29,2,19,'#ffdb85');rect(x-5,y-24,10,2,'#ffe8ae')
for(let i=0;i<14;i++){let t=(time*24+i*7)%28;rect(x+Math.sin(i*37+t*.2)*6,y-9-t,2,2,i%2?'#ff8b23':'#ffef9a')}
}
function knight(a,hero){
  if(a.invader)return drawInvader(a)
let costume=a.preview?draft:p,form=tz(a.rival?.form??zone),b=a.boss,s=b?2.1:a.big?1.32:1
if(hero&&!a.preview&&p.riding)mount(a)
ctx.save();ctx.translate(Math.round(a.x),Math.round(a.y)-(hero&&!a.preview&&p.riding?saddleLift():0))
if(!hero||!p?.riding||a.preview)shadow(0,0,11*s)
ctx.scale(Math.cos(a.dir)<0?-s:s,s)
if(a.roll>0) {ctx.translate(0,-10);ctx.rotate(-Math.PI*2*a.roll/rollTime);ctx.translate(0,10)}
if(!hero&&a.openRiposte>0){ctx.translate(0,3);ctx.rotate(.32)}
if(!hero&&!a.preview&&duskSkin(a)){ctx.restore();return}
if(!hero&&!a.preview&&drawCreature(a)){ctx.restore();return}
if(a.side){
let c=a.flash>0?'#ffffff':['#e59361','#62ccde','#90c579','#e392ff','#ffc447','#fa628d'][form]
let k=a.phase*3
glow(0,-18,28,c+'66')
for(let d of [-1,1]){
poly(c,d*4,-18,d*(15+k),-34,d*15,-14,d*21,-18,d*6,-4)
poly('#170f21',d*5,-17,d*(13+k),-28,d*10,-13,d*16,-15,d*5,-6)
}
poly('#110c18',-5,-27,-10,-15,-9,0,0,-6,9,0,9,-14,5,-27)
poly(c,-8,-32,0,-26,8,-32,5,-21,0,-18,-5,-21)
rect(-4,-25,8,2,'#260d24')
for(let i=0;i<3+a.phase;i++){
let t=i*6.283/(3+a.phase)+time*1.6,x=19*Math.cos(t),y=-16+18*Math.sin(t)
poly(c,x-2,y,x,y-4,x+2,y,x,y+4)
}
ctx.restore();return
}
if(a.kind==='hound'||b&&form===2){
let c=a.flash>0?'white':b?'#588d53':'#a67969'
if(b){
for(let i=-12;i<9;i+=5)poly(accent,i,-12,i-5,-24,i+5,-12)
poly('#d5ccab',8,-11,13,-4,14,-12)
}
poly(c,-15,-14,5,-12,13,-21,16,-10,8,-6,5,-1,3,-7,-7,-7,-12,0,-12,-9,-20,-17)
rect(10,-14,3,2,'#ff4537');ctx.restore();return
}
let step=a.moving&&!(hero&&p?.riding)?Math.sin(time*16)*2:0
let dark='#11111d',metal=a.flash>0?'#fff':hero?'#c2bbb1':b?accent:a.big?'#ac8c75':'#938893',shade=hero?'#535766':'#4a3848',cape=hero?(dyes[costume.dye]||'#bd3429'):b?['#6c1533','#206680','','#654682','#77411e','#8b1238'][form]:'#342136'
const sk=!hero&&!b&&typeof skinColors==='function'?skinColors(a):null
if(sk){metal=sk.metal;shade=sk.shade;cape=sk.cape}
if(b&&form===5){
disk(0,-24,14,'#ffb35b');disk(0,-24,13,dark)
for(let s of [-1,1])poly(cape,0,-12,s*25,-30,s*20,-15,s*23,-17,s*14,-6)
}
if(b&&(form===1||form===3)){
ctx.translate(0,-3+Math.sin(time*3)*2)
poly(cape,-6,-21,-14,0,13,0,5,-21)
for(let i=0;i<5;i++){
let t=time*1.6+i*1.257,x=16*Math.cos(t),y=-18+9*Math.sin(t)
poly(accent,x-2,y,x,y-4,x+2,y,x,y+4)
}
}
rect(-6,-9,5,9+step,dark);rect(2,-9,5,9-step,dark)
ctx.translate(0,-Math.abs(step)*.7)
poly(cape,-4,-20,-11,-13,-13+step,-2,-4,-6,5,-4,4,-18)
rect(-6,-18,13,12,dark);rect(-4,-17,9,9,shade);rect(-4,-15,8,2,metal)
rect(-8,-18,6,6,shade);rect(-8,-18,6,2,metal)
rect(-6,-26,13,9,dark);rect(-5,-27,11,7,metal);rect(-5,-25,4,5,shade);rect(0,-24,7,2,dark)
rect(3,-23,3,1,hero?'#ffc766':'#ff4232');rect(-6,-19,12,3,cape)
if(!hero&&!b&&typeof foeGear==='function')foeGear(a,cape,metal)
if(!hero&&!b&&households.some(pair=>pair.includes(a.kind))){
  cape=({cinder:'#c04831',duelist:'#ff8159',tollkeeper:'#e8b560',siren:'#2fe7dc',mantis:'#7eac58',thornbow:'#be6484',shade:'#804db8',prism:'#ac95ff',bulwark:'#b5833c',mortar:'#b9522a',herald:'#ebb3c4',eater:'#804484'})[a.kind]
  specialist(a,cape,metal)
}
if(a.kind==='mage'||a.kind==='archer'){
poly(a.kind==='mage'?'#9260b2':'#65916a',-8,-21,-4,-34,8,-26,8,-23,-1,-25)
}
if(b){
rect(-8,-20,16,3,accent)
if(form===1||form===3)poly(cape,-9,-18,-8,-28,0,-36,8,-27,9,-18,0,-26)
else if(form===4){rect(-12,-19,23,5,accent);rect(-8,-28,16,4,dark);rect(-4,-24,10,1,'#ff473b')}
else{for(let i=-6;i<=6;i+=6)poly('#ffca69',i-2,-26,i,-34,i+2,-26);rect(-6,-28,13,2,'#ffca69')}
}
if(hero){
if(costume.helm===1)poly(cape,-9,-18,-7,-29,-1,-34,8,-25,0,-26)
else if(costume.helm===2){for(let d of [-1,1])poly('#dfc69a',d*3,-25,d*10,-34,d*7,-24)}
else poly(cape,1,-27,-3,-32,-12,-29,-6,-29,-5,-26)
}
if(hero||a.kind==='guard'){
let c=!hero?'#c29758':!a.preview&&guarding()?'#9dfbff':['#a07246','#93a6c8','#a25de7'][a.preview?callings[draft.role][2]:p.shield]
poly(c,-11,-16,-3,-16,-3,-9,-7,-5,-11,-9);rect(-8,-14,2,6,dark)
}
ctx.translate(8,-10);ctx.rotate(a.state==='wind'?-.65:a.swing>0?1.6:.48)
let type=hero?(a.preview?callings[draft.role][1]:p.weapon):['lancer','tollkeeper','bulwark'].includes(a.kind)?1:['brute','cinder'].includes(a.kind)?2:a.boss?[0,1,0,0,2,4][form]:0
if(type>=12)forgedArm(type,metal)
else if(type===5){rect(-1,-18,2,23,metal);poly(metal,-1,-18,9,-19,8,-11,6,-16)}
else if(type===6){ctx.strokeStyle='#e7ae65';ctx.beginPath();ctx.arc(-7,-3,15,-1.3,1.3);ctx.stroke();rect(-3,-17,1,29,metal)}
else if(type===7){ctx.strokeStyle='#8cdd64';ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(14,-10,-9,-18,13,-21);ctx.stroke()}
else if(type===8){rect(0,-24,1,26,'#edc0ff');rect(-3,-3,7,2,metal)}
else if(type===9){rect(0,-20,2,25,metal);poly('#ffb45c',0,-19,9,-22,9,-9,0,-12)}
else if(type===10){rect(0,-22,2,25,metal);disk(1,-23,5,'#fc5aca')}
else if(type===11){poly('#a8ffff',-3,0,0,-31,4,0);rect(-6,-3,13,2,metal)}
else if(type===1){rect(-1,-24,2,35,'#c38d51');poly(metal,-3,-21,0,-31,3,-21)}
else if(type===2){rect(-1,-17,2,22,'#ac8045');rect(-6,-18,13,9,metal);rect(-4,-17,8,6,shade)}
else if(a.kind==='mage'||b&&form===3){rect(0,-22,2,29,'#cca163');disk(1,-22,4,'#eca4ff')}
else if(a.kind==='archer'||a.kind==='thornbow'){ctx.strokeStyle='#edb36f';ctx.beginPath();ctx.arc(-4,-4,12,-1.45,1.45);ctx.stroke()}
else {if(type===3)ctx.scale(.8,.65);if(type===4){metal='#ff9462';ctx.scale(1.7,1.35)}
rect(-1,-16,3,17,metal);rect(0,-17,1,15,'#fff2ca');rect(-4,-3,9,2,'#cc9855');rect(-2,0,5,4,shade)}
ctx.restore()
}
