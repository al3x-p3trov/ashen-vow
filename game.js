const key='ashen-vow-crowns',D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x)
let p,enemies,drop,fire,mode='home',saved,silent=false,audio,notice='',expiry=0,fx=[],keys={},joy=null,dx=0,dy=0,saveTimer=0,canSave=true
// Slot one keeps the original storage key so upgrades need no copy or rewrite.
const slotCount=8,activeKey=key+'-active'
const slotKey=n=>n===1?key:key+'-slot-'+n
let activeSlot=1
function readSlot(n){
  const raw=localStorage.getItem(slotKey(n))
  return JSON.parse(raw??(n===1?localStorage.getItem('ashen-vow-1'):null))
}
try{
  const n=Number(localStorage.getItem(activeKey))
  if(Number.isInteger(n)&&n>=1&&n<=slotCount)activeSlot=n
  saved=readSlot(activeSlot)
  silent=localStorage.getItem('av-muted')==='1'
}catch{canSave=false}
function save(){
if(!p)return
saved={p,enemies,drop,fire,zone,shots,zones}
try{localStorage.setItem(slotKey(activeSlot),JSON.stringify(saved));canSave=true}catch{canSave=false}
}
function tone(hz,len=.16,type='sine',end=hz*.45){
if(silent)return
try{
audio??=new (window.AudioContext||window.webkitAudioContext)()
if(audio.state==='suspended')audio.resume()
let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
o.type=type;o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(end,t+len)
g.gain.value=.085;g.gain.exponentialRampToValueAtTime(.0001,t+len)
o.connect(g);g.connect(audio.destination);o.start();o.stop(t+len)
}catch{}
}
const icon=d=>'<svg viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
function speaker(){$('sound').innerHTML=icon('M3 9H7L12 5V19L7 15H3Z '+(silent?'M16 9L22 15M16 15L22 9':'M16 8Q20 12 16 16M19 5Q26 12 19 19'))}
speaker()
$('sound').onclick=()=>{silent=!silent;speaker();tone(500);try{localStorage.setItem('av-muted',+silent)}catch{}}
function clearInput(){held=false;keys={};dx=dy=0;joy=null;$('stick').style.transform='none';document.querySelectorAll('.pressed').forEach(el=>el.classList.remove('pressed'))}
function show(next){
mode=next;clearInput()
for(let id of ['home','status','sound','saves'])$(id).hidden=next!=='home'
$('controls').hidden=next!=='play';$('modal').hidden=['home','play'].includes(next)
$('start').textContent=saved?'Continue':'Begin Journey'
$('saves').textContent='Saves · '+activeSlot
}
function dialog(title,html,options){
show('menu')
let el=$('card');el.innerHTML='<h2>'+title+'</h2>'+html
for(let [name,fn,disabled] of options){let b=document.createElement('button');b.textContent=name;b.disabled=!!disabled;b.onclick=()=>{tone(380);fn()};el.append(b)}
}
const play=()=>show('play'),home=()=>{save();show('home')}
const weapons=[
['Longsword',29,55,1.35,.34,16,'Balanced arc'],
['Pike',26,91,.58,.41,15,'Pierces a line'],
['Maul',48,49,1.85,.61,24,'Staggers on impact'],
['Twin knives',19,41,1.18,.19,10,'Rapid cuts'],
['Sunblade',43,66,1.6,.47,21,'Steals 3 HP per hit'],...extraArms]
const shields=['Oak buckler','Iron kite','Moon ward'],spells=['Starbolt','Frost nova','Ember fan']
const relics=[['Blood amber','Heal 5 HP on each kill'],['Tide pearl','Recover focus twice as fast'],['Briar heart','Rolls cost 6 less stamina'],['Prism eye','Spells deal 30% more damage'],['Iron lung','Recover stamina 40% faster'],['Eclipse shard','Melee blows deal 25% more damage']]
const vault=()=>[14,10,19,0,4,15][zone],relic=i=>p.regions[i].relic
const gear=()=>weapons[p.weapon],damage=()=>Math.round((gear()[1]*(1+.17*p.up[p.weapon])+p.s*4+(p.weapon===10?p.m*6:0))*(relic(5)?1.25:1)*(p.charm===3?1.15:1)*(p.role===6&&p.hp<hp()/2?1.5:1)*(p.role===2&&p.weapon===6?1.35:1))
const hp=()=>100+p.v*16+(p.charm===0?35:0),sp=()=>100+p.e*12+(p.charm===1?25:0),mp=()=>80+p.m*12+(p.charm===2?30:0),cost=()=>65+35*(p.v+p.e+p.s+p.m)
const current=()=>trip()?p.trails[trailKey(trip().i,trip().d)]:p.regions[zone],sealed=()=>trip()?trialLocked():!current().won&&(current().seals.length<2||echoesMissing()||!storyReady())
let shots=[],zones=[],loot=[],held=false
show('home')
function region(){return {seals:[],won:false,items:null,lit:[]}}
function guide(back,page=0){
let pages=[
['The six realms','Open Roads (T). Complete both story roads and defeat the two red wardens in each realm. Challenge the ruler in the northern ring. Hunts are optional.','Ride with R. Touch a flame with E to claim it. Use the map to warp or rest again to level up. Recover dropped runes before dying again.'],
['Combat','Move with the stick or WASD. J and K attack. Space rolls through damage, even during an attack. Roll when the warning fills white.','Hold Guard (L) to block. Cast (Q) uses blue focus. F drinks a flask. Skill (B) uses your class ability every 18 seconds. Pause and open Hero to view your class and equip charms.'],
['Treasure','Walk over glowing drops. Find a pike beside the first flame. Duplicate gear becomes ore. Equip loot with I or the bag button.','Pause with Esc. M opens the map. Resting refills flasks, heals you and respawns common enemies. Bosses and wardens stay dead.']]
let [name,a,b]=pages[page]
dialog(name,'<p>'+a+'</p><p>'+b+'</p>',[['Back',back],['Next · '+(page+1)+'/3',()=>guide(back,(page+1)%3)]])
}
$('guide').onclick=()=>guide(()=>show('home'))
function pause(){
save()
dialog(realms[zone][0]+' · '+(zone+1)+'/6','<p>'+objective()+'</p><p>'+(canSave?'Progress saved on this device':'Storage unavailable · progress may be lost')+'</p>',[['Resume',play],['Roads',()=>routeBoard()],['Hero',heroSheet],['Map',map],['Gear',()=>bag(false)],['Journal',()=>journal()],['Relics',collection],['Saves',()=>saveMenu(pause)],['Guide',()=>guide(pause)],['Title',home]])
}
$('pause').onclick=pause
function objective(){if(trip())return trialObjective();if(!current().won&&!storyReady())return "Story roads · "+(+cleared(0)+ +cleared(1))+"/2 · "+current().seals.length+"/2 wardens";if(echoesMissing()&&current().seals.length===2)return 'Find the instruments · Journal';return current().won?zone===5?'The six crowns are yours':'Travel onward at any flame':sealed()?'Wardens defeated · '+current().seals.length+'/2':'Defeat '+realms[zone][1]+' in the north'}
function collection(){
dialog('Relics · '+p.regions.filter(r=>r.relic).length+'/6','<div class="relics">'+relics.map(([n,d],j)=>'<p>'+(relic(j)?'✦ '+n+' · '+d:realms[j][0]+' · Unclaimed')+'</p>').join('')+'</div>',[['Back',pause]])
}
function map(){
dialog(trip()?trailTitle():realms[zone][0],'<div class="atlas"><canvas id="chart"></canvas><div>'+objective()+'<p><b style="color:#ffb35a">♦ Tap to warp</b><br>♢ Unlit<br>☆ Relic<br><b style="color:#ff7373">◆ Warden</b><br>♛ Boss<br><b style="color:#73eaff">✦ Treasure</b><br>● You</p></div></div>',[['Resume',play],['Roads',()=>routeBoard(map)],...(trip()?[]:[['Fast travel',()=>travel(zone,map)]]),['Pause',pause]])
let c=$('chart');c.width=c.height=360;let m=c.getContext('2d')
m.drawImage(terrain,0,0,360,360)
function mark(a,color,label,n=20){m.fillStyle=color;m.font='bold '+n+'px Georgia';m.textAlign='center';m.fillText(label,a.x/5,a.y/5+6)}
fires.forEach((a,i)=>mark(a,current().lit.includes(i)?'#ffb35a':'#d7cdbf',current().lit.includes(i)?'♦':'♢',32))
c.style.cursor='pointer'
c.onclick=e=>{
let r=c.getBoundingClientRect(),at={x:(e.clientX-r.left)*size/r.width,y:(e.clientY-r.top)*size/r.height}
let i=fires.map((a,i)=>({i,d:D(a,at)})).sort((a,b)=>a.d-b.d)[0]
if(i.d>Math.min(160,21*size/r.width))return
if(current().lit.includes(i.i))warp(zone,i.i)
else dialog('Unlit flame','<p>Visit '+fires[i.i].name+' on foot and touch the flame first.</p>',[['Back',map]])
}
if(trip()){trialSites().forEach((i,j)=>{if(!current().marks.includes(i))mark(nodes[i],'#ffd560',String(j+1),24)});if(!current().won)mark(nodes[20],'#ff7373',finalDepth()?'♛':'▼',28)}
if(sameDrop())mark(drop,'#ffee64','Runes')
if(!trip()){
if(!current().exile)mark(nodes[24],'#db75ff','☠',26)
if(!current().won)mark(nodes[20],'#ff7373','♛',32)
wards.forEach(i=>{if(!current().seals.includes(i))mark(nodes[i],'#ff7373','◆')})
if(!relic(zone))mark(nodes[vault()],'#ffd760','☆',32)}
loot.forEach(a=>mark(a,'#73eaff','✦',15));mark({...p,x:p.x+(nearby()>=0?70:0)},'white','●')
}
function bag(forge=false,tab=0,page=Math.floor(p.weapon/4)){
prepareHero()
let type=['weapon','shield','spell'][tab],list=[weapons.map(w=>w[0]),shields,spells][tab]
let opts=['Weapons','Shields','Magic'].map((n,i)=>[n,()=>bag(forge,i),i===tab])
if(!tab)opts.push(['More · '+(page+1)+'/3',()=>bag(forge,0,(page+1)%3)])
opts.push(['Back',forge?level:play])
let chosen=p[type],rank=p.up[p.weapon],price=(rank+1)*70,ore=rank+1
let info=[gear()[6]+' · '+damage()+' damage · '+gear()[2]+' reach · '+gear()[5]+' stamina',['Blocks 75% · 16 stamina','Blocks 95% · 22 stamina','Blocks 85% · 14 stamina and restores focus'][chosen],['Homing bolt · 18 focus','Freezes nearby enemies · 32 focus','Five burning missiles · 35 focus'][chosen]][tab]
if(forge&&tab===0)opts.push([rank>=8?'Fully forged':'Forge · '+price+' runes + '+ore+' ore',()=>{p.ore-=ore;p.runes-=price;p.up[p.weapon]++;save();bag(true)},rank>=8||p.ore<ore||p.runes<price])
dialog((forge?'Forge':'Equipment')+' · '+p.ore+' ore · '+p.runes+' ◆','<div id="items"></div><p>'+info+'</p>',opts)
list.forEach((n,i)=>{
if(tab===0&&Math.floor(i/4)!==page)return
let b=document.createElement('button'),own=p.owned[tab].includes(i)
b.textContent=(chosen===i?'✦ ':'')+(own?n+(tab===0?' +'+p.up[i]:''):'Locked')
b.disabled=!own;b.onclick=()=>{p[type]=i;if(!tab)p.pending=null;tone(490);save();bag(forge,tab,page)}
$('items').append(b)
})
}
function warp(i,j){
if(!p.regions[i]?.lit.includes(j)&&!trip()||trip()&&!current().lit.includes(j))return
if(zone!==i){zone=i;build()}
fire=j;refill();play();tone(415,.6);say(realms[i][0]+' · '+fires[j].name)
}
function travel(i=zone,back=level){
let r=p.regions[i]
let opts=fires.map((a,j)=>[r.lit.includes(j)?'♦ '+a.name:'♢ Undiscovered',()=>warp(i,j),!r.lit.includes(j)])
dialog('Fast travel · '+realms[i][0],'<p>'+r.lit.length+'/3 flames discovered · Warping rests your hero and resets common foes.</p><div id="routes"></div>',[...opts,['Back',back]])
realms.forEach(([n],j)=>{
let b=document.createElement('button')
b.textContent=(j===i?'✦ ':'')+n;b.disabled=!p.regions[j].lit.length||i===j
b.onclick=()=>travel(j,back);$('routes').append(b)
})
}
function enter(i){
prepareCampaign();p.trip=null;zone=i;fire=0;build();refill();play();say(realms[i][0]+' · '+objective(),3)
}
function level(){
let opts=[['Vigor','v'],['Endurance','e'],['Strength','s'],['Mind','m']].map(([n,k])=>[n+' +'+p[k],()=>{p.runes-=cost();p[k]++;p.sp=sp();p.hp=hp();p.mp=mp();save();level()},p.runes<cost()])
dialog(fires[fire].name,'<p>◆ '+p.runes+' runes · Level up for '+cost()+'</p><p>HP '+hp()+'　Stamina '+sp()+'　Focus '+mp()+'　Damage '+damage()+'</p>',[...opts,['Flasks · '+p.seeds+' seeds',flasks],['Forge',()=>bag(true)],['Roads',()=>routeBoard(level)],...(trip()?[]:[['Travel',()=>travel()]]),...(!trip()&&zone>0?[['Road back',()=>enter(zone-1)]]:[]),...(!trip()&&current().won&&zone<5?[['Enter '+realms[zone+1][0],()=>enter(zone+1)]]:[]),['Leave',play]])
}
function populate(){
enemies=[];shots=[];zones=[];held=false
let R=seed(910+zone+pathSeed()),types=['soldier','hound','archer','brute','lancer','mage','guard']
function spawn(i,kind,x,y,ward=false){
let boss=kind==='boss',big=ward||kind==='guard'||kind==='brute'
let max=Math.round((boss?2050+zone*1100:ward?285:big?142:kind==='hound'?60:85)*(boss?1:1+zone*.48))
enemies.push({i,kind,ward,x,y,hx:x,hy:y,max,hp:max,boss,big,dir:1.6,state:'patrol',timer:0,flash:0,swing:0,step:0,frozen:0})
}
if(trip()){trialSpawn(spawn,R,types);return}
nodes.forEach(({x,y},i)=>{
if(i>20)return
if(i===20){if(!current().won)spawn(i,'boss',x,y);return}
if(fires.some(a=>a.i===i))return
if(i===vault()&&!relic(zone))spawn(i,'lancer',x-84,y)
if(wards.includes(i)){
if(!current().seals.includes(i))spawn(i,wards.indexOf(i)?'mage':'guard',x,y,true)
}else spawn(i,types[(i+zone*3)%types.length],x,y)
spawn(i,types[Math.floor(R()*types.length)],x+84,y)
if(R()<.25+zone*.1)spawn(i,types[(i+zone+2)%7],x,y-90)
})
if(!current().items){
let goods=[[1,2,5,6,9],[3,7,10,5,6],[4,8,7,10,5],[2,4,8,9,10],[3,5,6,7,8],[4,9,10,6,7]][zone]
current().items=goods.map((item,j)=>({...nodes[[17,15,19,0,4][j]],x:nodes[[17,15,19,0,4][j]].x+52,item}))
}
loot=current().items;roadEnemies()
}
function refill(){
prepareHero();p.riding=false
let a=fires[fire];Object.assign(p,{x:a.x,y:a.y+25,hp:hp(),sp:sp(),mp:mp(),flasks:p.capacity,roll:0,immune:0,flash:0,swing:0,delay:0,lock:0,pending:null})
populate();fx=[];save()
}
function character(old={}){
return {v:old.v||0,e:old.e||0,s:old.s||0,m:0,runes:old.runes||0,dir:-1.57,regions:realms.map(region),ore:0,weapon:0,spell:0,shield:0,owned:[[0],[0],[0]],up:[0,0,0,0,0]}
}
function fresh(){
drop=null;p=character();enter(0)
}
$('start').onclick=()=>{
tone(196,.7);tone(294,.9)
if(!saved)return createHero()
if(!saved.p.regions){
p=character(saved.p);p.regions[0].won=saved.won
p.regions[0].lit=[...new Set([0,saved.fire||0])]
if(saved.drop)p.runes+=saved.drop.runes
drop=null;enter(saved.won?1:0);say('Legacy hero restored · '+realms[zone][0],4);return
}
;({p,enemies,drop,fire,zone,shots,zones}=saved);prepareCampaign();prepareHero();p.regions.forEach((r,i)=>r.lit??=i===zone?[fire]:r.won?[0]:[]);build();loot=current().items;if(trip())finds=[];else roadEnemies();play();say(objective())
}
function say(s,l=2){notice=s;expiry=time+l}
function nearby(){return fires.findIndex(a=>D(p,a)<43)}
function rest(){
if(mode==='play'&&byDoor()){unseal();return}
let i=nearby();if(i<0||mode!=='play')return
fire=i
if(!current().lit.includes(i)){
current().lit.push(i);save();tone(620,.7);burst(fires[i],'#ffda82');say(fires[i].name+' · Fast travel unlocked',2.5);return
}
refill();tone(370,.6);level()
}
$('bag').onclick=()=>bag()
$('atlas').onclick=map
function direction(){
let x=dx+Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft)),y=dy+Number(!!(keys.KeyS||keys.ArrowDown))-Number(!!(keys.KeyW||keys.ArrowUp)),n=Math.max(1,Math.hypot(x,y))
return [x/n,y/n]
}
const guardCost=()=>[16,22,14][p.shield]*(p.role===0?.5:1)
function guarding(){return (held||keys.KeyL)&&!p.lock&&p.sp>=guardCost()}

function act(id){
if(mode!=='play')return
p.riding=false
if(id==='guard'){held=true;return}
if(p.lock>0&&id!=='roll')return
if(id==='roll'&&(p.roll||p.lock>0&&p.action==='roll'))return
let heavy=id==='heavy',use={roll:p.role===3?14:relic(2)?16:22,flask:0,heavy:gear()[5]+15,light:gear()[5],cast:6}[id]
if(p.sp<use){say('Low stamina',.6);return}
let mana=Math.ceil([18,32,35][p.spell]*(p.role===1?.7:1))
if(id==='cast'&&p.mp<mana){say('Low focus',.6);return}
p.action=id
if(id==='flask'){
if(!p.flasks||p.hp>=hp()){say(!p.flasks?'No flasks':'Full health',.7);return}
p.flasks--;if(p.charm===6)p.mp=mp();p.hp=Math.min(hp(),p.hp+Math.round(hp()*(.55+.10*p.potency)));p.lock=.52;tone(360,.5,'sine',890);burst(p,'#ffce68');save();return
}
p.sp-=use;p.delay=.5
if(id==='roll'){
let [x,y]=direction();if(x||y)p.dir=Math.atan2(y,x)
p.pending=null;p.swing=0;p.roll=.36;p.lock=.46;tone(190,.22,'triangle');return
}
let target=enemies.filter(a=>a.hp>0&&D(p,a)<(id==='cast'?224:gear()[2]+35)&&sight(p,a)&&!inactive(a)).sort((a,b)=>D(a,p)-D(b,p))[0]
if(target)p.dir=angle(p,target)
if(id==='cast'){
p.mp-=mana;p.lock=.45;tone(830,.4,'sine',200)
let power=(45+p.m*10+p.s*2)*(relic(3)?1.3:1)*(p.charm===4?1.25:1)
if(p.spell===1){
zones.push({x:p.x,y:p.y,r:100,t:.3,max:.3,friendly:true})
for(let a of enemies)if(a.hp>0&&D(a,p)<100&&sight(p,a)){a.frozen=(a.boss?.35:1.55)*(p.role===5?2:1);hurt(a,power,true)}
}else for(let i=p.spell?-2:0;i<=(p.spell?2:0);i++)shoot(p,p.dir+i*.24,p.spell?power*.6:power*1.35,240,p.spell?0:1)
return
}
p.pending={heavy,t:heavy?gear()[4]*.72:.07};p.lock=gear()[4]*(heavy?1.86:1);tone(heavy?125:320,.18,'triangle')
}
for(let [id,d] of Object.entries({guard:'M12 2L21 6V12Q21 18 12 22Q3 18 3 12V6Z M12 6V17',cast:'M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9Z',light:'M4 20L9 15M5 12L12 19M8 13L17 4L21 3L20 7L11 16Z',heavy:'M4 21L17 8M9 5L14 2L22 10L19 15L15 10L13 12L11 10L13 8Z',roll:'M4 12A8 8 0 1 1 7 19M1 8L4 13L9 9M9 13Q13 6 16 13Q16 18 11 16',flask:'M9 3H15M10 4V9Q0 17 10 21H14Q24 17 14 9V4M6 14H18'})){
let b=document.createElement('button');b.id=id;b.className='action';b.innerHTML=icon(d)+'<span>'+id+'</span>';$('controls').append(b)
b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('pressed');act(id)}
b.onlostpointercapture=()=>{if(id==='guard')held=false;b.classList.remove('pressed')}
}
let origin
function drag(e){
if(e.pointerId!==joy)return
let r=$('pad').getBoundingClientRect(),x=e.clientX-origin.x,y=e.clientY-origin.y,n=Math.max(r.width*.32,Math.hypot(x,y))
dx=x/n;dy=y/n;$('stick').style.transform='translate('+dx*r.width*.29+'px,'+dy*r.height*.29+'px)'
}
canvas.onpointerdown=e=>{
if(mode==='play'&&nearby()>=0){
let at={x:p.x+e.clientX*W/innerWidth-W/2,y:p.y+e.clientY*H/innerHeight-H*.54+14}
if(D(at,fires[nearby()])<24){rest();return}
}
if(mode!=='play'||e.clientX>=innerWidth*.45||joy!==null)return
joy=e.pointerId;canvas.setPointerCapture(joy)
let r=$('pad').getBoundingClientRect()
origin={x:r.left+r.width/2,y:r.top+r.height/2}
if(Math.hypot(origin.x-e.clientX,origin.y-e.clientY)>r.width*.55)origin={x:e.clientX,y:e.clientY}
drag(e)
}
canvas.onpointermove=drag;canvas.onlostpointercapture=e=>{if(e.pointerId===joy){joy=null;dx=dy=0;$('stick').style.transform='none'}}
$('ride').onclick=ride
$('art').onclick=classArt
onkeydown=e=>{
if(e.repeat)return
if(mode==='menu'&&e.code==='Escape'){
let back=Array.from($('card').querySelectorAll('button')).find(b=>['Back','Resume','Leave','Cancel','Explore','Continue'].includes(b.textContent))
if(back)back.click()
return
}
if(mode!=='play')return
keys[e.code]=true
if(e.code==='KeyR')ride()
if(e.code==='KeyB')classArt()
if(e.code==='KeyT')routeBoard(play)
if(e.code==='KeyM')map()
if(e.code==='KeyI')bag()
if(e.code==='Escape')pause()
if(e.code==='KeyE')rest()
let a={KeyJ:'light',KeyK:'heavy',Space:'roll',KeyF:'flask',KeyQ:'cast'}[e.code];if(a)act(a)
}
onkeyup=e=>delete keys[e.code]
onresize=()=>{resize();if(innerHeight>innerWidth&&mode==='play')pause()}
onpagehide=save;document.onvisibilitychange=()=>{if(document.hidden&&mode==='play')pause()}
onblur=()=>{if(mode==='play')pause()}
document.oncontextmenu=e=>e.preventDefault()
document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false})
function burst(a,c){for(let i=0;i<14;i++)fx.push({x:a.x,y:a.y-10,vx:Math.random()*90-45,vy:Math.random()*90-65,c,t:.4})}
function arcHit(a,b,r,half){return D(a,b)<r&&(half>=Math.PI||Math.cos(a.dir-angle(a,b))>Math.cos(half))&&sight(a,b)}
function pickup(item){
let name
if(item>=20){let i=item-20;name=weapons[i][0];if(p.owned[0].includes(i)){p.ore+=2;name+=' · +2 ore'}else{p.owned[0].push(i);name+=' · Gear'}}
else if(item===10){p.runes+=120+zone*50;name='Rune cache'}
else if(item===9){p.ore+=3;name='+3 ore'}
else{
let tab=item<5?0:item<7?1:2,id=item-[0,4,6][tab]
name=[weapons.map(w=>w[0]),shields,spells][tab][id]
if(p.owned[tab].includes(id)){p.ore+=2;name+=' · +2 ore'}
else{p.owned[tab].push(id);name+=' · Open gear to equip'}
}
tone(620,.36,'sine',960);say(name,2.4);save()
}
function hurt(a,amount,heavy=false){
if(a.hp<=0||inactive(a)||a.shroud>0)return
if(a.kind==='guard'&&!heavy&&Math.cos(a.dir-angle(a,p))>.35)amount*=.36
a.hp-=Math.round(amount);if(a.boss&&phaseShift(a))return
a.flash=.13;tone(106,.23,'sawtooth');burst(a,'#ffae60')
if(a.hp<=0){
if(a.rival){finishTrial();return}
if(a.side){exileVictory();return}
if(p.role===4)p.hp=Math.min(hp(),p.hp+8)
if(relic(0))p.hp=Math.min(hp(),p.hp+5)
let gain=a.boss?850+zone*250:a.ward?180:a.big?75:40
if(p.role===7)gain=Math.round(gain*1.3)
p.runes+=gain+zone*10;p.ore+=a.boss?5:a.ward?2:0;say('+'+(gain+zone*10)+' runes',1)
if(a.ward&&!trip()){current().seals.push(a.i);say(objective(),3)}
if(a.boss){
current().won=true;shots=[];zones=[];p.pending=null
if(zone===2)roadObjects()

let last=zone===5
dialog(last?'Vow fulfilled':realms[zone][1]+' slain','<p>+'+(gain+zone*10)+' runes · +5 ore</p><p>'+(last?'Six crowns fall. Dawn returns to the Ashlands.':zone===2?'Somewhere behind you, three instruments wake. Check your journal.':'The road to '+realms[zone+1][0]+' is open.')+'</p>',last?[['Explore',play],['Travel',()=>travel(zone,play)],['Title',home]]:[['Enter '+realms[zone+1][0],()=>enter(zone+1)],['Explore',play]])
}else if(a.ward||Math.random()<.39)loot.push({x:a.x,y:a.y,item:Math.random()<.25?25+Math.floor(Math.random()*6):Math.random()<.47?9:1+Math.floor(Math.random()*10)})
save()
}else if(heavy&&!a.boss&&!a.ward){a.state='recover';a.timer=.46}
}
function strike(heavy){
if(p.weapon===6||p.weapon===10&&heavy){
let n=heavy&&p.weapon===6?1:0
for(let j=-n;j<=n;j++)shoot(p,p.dir+j*.19,damage()*(heavy?p.weapon===6?1.05:2.5:1),285)
return
}
if(p.weapon===11&&heavy)for(let i=0;i<10;i++)shoot(p,i*Math.PI/5,damage()*.48,195)
p.swing=.16;p.range=gear()[2]+(heavy?12:0);p.half=gear()[3]+(heavy?.3:0)
for(let a of enemies)if(a.hp>0&&arcHit(p,a,p.range+(a.boss?10:0),p.half)){
if(p.weapon===4)p.hp=Math.min(hp(),p.hp+3)
if(p.weapon===5&&heavy&&!a.boss)for(let j=0;j<6;j++)move(a,Math.cos(angle(a,p))*4,Math.sin(angle(a,p))*4)
if(p.weapon===8)p.mp=Math.min(mp(),p.mp+6)
let bonus=p.weapon===7&&((a.thorns=(a.thorns||0)+1)%3===0)?2.4:1
hurt(a,damage()*(heavy?2.3:1)*bonus,heavy||p.weapon===2||p.weapon===9)
}}
function die(){
drop=p.runes?{x:p.x,y:p.y,runes:p.runes,zone,road:trip()?trailKey(trip().i,trip().d):''}:null;p.runes=0;refill();tone(110,1)
dialog('You fell','<p>'+(drop?drop.runes+' runes await at the gold pillar.':'Your flame still burns.')+'</p>',[['Rise at '+fires[fire].name,play]])
}
function hit(amount){
if(p.roll>0||p.immune>0||mode!=='play')return
p.riding=false
if(p.charm===7)amount*=.9
let drain=guardCost()
if(guarding()&&p.sp>=drain){
p.sp-=drain;p.delay=.65;amount*= [.25,.05,.15][p.shield]
if(p.shield===2)p.mp=Math.min(mp(),p.mp+14)
tone(750,.2);burst(p,'#77efff')
}
p.hp-=Math.ceil(amount);p.flash=.16;p.immune=.48;burst(p,'#ff4936');tone(78,.35,'sawtooth')
if(p.hp<=0)die()
}
function shoot(a,dir,power,speed,home=0){
shots.push({x:a.x,y:a.y,dir,power,speed,home,ally:a===p,t:1.38})
}
function projectiles(dt){
for(let i=shots.length-1;i>=0;i--){
let s=shots[i];if(!s)continue
if(s.home){
let a=enemies.filter(a=>a.hp>0&&D(s,a)<180&&sight(s,a)).sort((a,b)=>D(a,s)-D(b,s))[0]
if(a)s.dir+=Math.sin(angle(s,a)-s.dir)*dt*9
}
s.x+=Math.cos(s.dir)*s.speed*dt;s.y+=Math.sin(s.dir)*s.speed*dt;s.t-=dt
if(!walk(s.x,s.y)||s.t<=0){shots.splice(i,1);continue}
if(s.ally){
let a=enemies.find(a=>a.hp>0&&D(a,s)<(a.boss?19:12))
if(a){shots.splice(i,1);hurt(a,s.power,true)}
}else if(D(s,p)<12){shots.splice(i,1);hit(s.power)}
if(mode!=='play')return
}
for(let i=zones.length-1;i>=0;i--){
let z=zones[i];z.t-=dt
if(z.t<=0){zones.splice(i,1);if(!z.friendly&&D(p,z)<z.r)hit(z.power)}
if(mode!=='play')return
}}
function ai(a,dt,i){
a.flash-=dt;a.swing-=dt;a.moving=false
if(a.frozen>0){a.frozen-=dt;return}
if(inactive(a)){
if(a.side&&(a.hp<a.max||a.state!=='patrol')){a.hp=a.max;a.phase=1;a.step=0;a.state='patrol';a.x=a.hx;a.y=a.hy}
return
}
if(a.shroud>0)a.shroud-=dt
a.timer-=dt
let d=D(p,a),rage=a.boss&&a.phase>1
let power=(a.side?61+a.phase*6:a.boss?46+(a.phase-1)*7:a.ward?26:a.big?24:17)+zone*(a.boss?9:5)
if(a.rival?.trait==='Ruin')power*=1.24
if(a.state==='wind'){
if(a.timer<=0){
a.state='recover';a.timer=a.rival?.trait==='Vengeful'?.36:a.side?.69-a.phase*.09:rage?.58:a.boss?.93:a.kind==='archer'?1.3:.88;a.swing=.18
let type=a.type
if(a.rival?.trait==='Bloodbound'&&d<84&&!p.roll)a.hp=Math.min(a.max,a.hp+a.max*.018)
if(['arrow','fan','orbit'].includes(type)){
let n=type==='arrow'?1:type==='fan'?rage?7:5:rage?16:12
for(let j=0;j<n;j++)shoot(a,a.dir+(type==='orbit'?j*2*Math.PI/n:(j-(n-1)/2)*.24),power,a.kind==='archer'?190:145)
}else if(type==='blink'){
let x=p.x+Math.cos(a.dir)*40,y=p.y+Math.sin(a.dir)*40
if(free(x,y,12)){burst(a,accent);a.x=x;a.y=y;burst(a,accent)}
a.timer=.15
}else if(type!=='rain'){
if(arcHit(a,p,a.range,a.half))hit(power)
else tone(135,.2,'triangle')
if(type==='rush')for(let k=0;k<14;k++)move(a,Math.cos(a.dir)*7,Math.sin(a.dir)*7)
}
}return
}
if(a.state==='recover'&&a.timer>0)return
let chase=d<(a.boss?390:a.state==='patrol'?143:216)
let pattern=a.boss?rotation(a):[]
let type=a.boss?pattern[a.step%pattern.length]:({mage:'rain',archer:'arrow',lancer:'lance',hound:'rush',brute:'nova'}[a.kind]||'sweep')
let [r,h,delay]=({rain:[195,.35,.91],arrow:[210,.08,.82],orbit:[185,Math.PI,1],fan:[195,.82,.86],blink:[195,.18,.55],nova:[a.boss?100:64,Math.PI,1.08],rush:[117,.38,.76],sweep:[a.boss?78:50,a.boss?1.9:1.3,.7],lance:[112,.42,.71]})[type]
if(a.boss&&d>135&&a.phase>=2&&r<140){
type='fan';r=235;h=.82;delay=.75
}
if(chase&&d<r-6&&sight(a,p)){
a.dir=angle(a,p);a.state='wind';a.type=type;a.step++;a.timer=a.wind=delay*(rage?.82:1)*(a.rival?.trait==="Frost"?.91:1)
a.half=h;a.range=r;bossHazards(a,power);tone(260,.16,'triangle',440)
if(type==='rain')for(let j=0;j<(a.boss?5:1);j++)zones.push({x:p.x+([0,60,-60,0,0][j]),y:p.y+([0,0,0,60,-60][j]),r:39,t:a.wind,max:a.wind,power})
return
}
a.state=chase?'chase':'patrol'
let g=chase?p:{x:a.hx+Math.sin(time*.6+i)*22,y:a.hy+Math.cos(time*.6+i)*20}
if(D(a,g)>3){
a.dir=angle(a,g);a.moving=true
let v=dt*(chase?rage?86:a.kind==='hound'?91:a.boss?65:a.big?45:54:16)
let x=a.x,y=a.y
move(a,Math.cos(a.dir)*v,Math.sin(a.dir)*v)
if(Math.hypot(a.x-x,a.y-y)<v*.25)move(a,-Math.sin(a.dir)*v,Math.cos(a.dir)*v)
}}
function update(dt){
p.cooldown=Math.max(0,(p.cooldown||0)-dt)
let skill=p.cooldown?Math.ceil(p.cooldown)+'s':p.role===undefined?'Class':'Skill'
if($('art').textContent!==skill)$('art').textContent=skill
for(let k of ['lock','immune','delay','flash','swing'])p[k]=Math.max(0,p[k]-dt)
p.mp=Math.min(mp(),p.mp+dt*(5+p.m*.45)*(relic(1)?2:1))
if(!p.delay&&!guarding())p.sp=Math.min(sp(),p.sp+dt*(relic(4)?45:32)*(p.charm===5?1.35:1))
let [x,y]=direction();p.moving=!!(x||y)
if(p.roll)move(p,Math.cos(p.dir)*dt*244,Math.sin(p.dir)*dt*244)
else{
if(!p.lock&&p.moving)p.dir=Math.atan2(y,x)
let speed=dt*(p.lock?33:guarding()?60:p.riding?235:109);move(p,x*speed,y*speed)
}
if(sealed()&&p.y<408&&Math.abs(p.x-900)<200){p.y=408;say(objective(),1.8)}
if(p.pending&&(p.pending.t-=dt)<=0){let a=p.pending;p.pending=null;strike(a.heavy)}
if(mode!=='play')return
projectiles(dt)
if(mode!=='play')return
if(trip())trialTick();else touchRoad()
if(mode!=='play')return
if(!trip()&&!relic(zone)&&D(p,nodes[vault()])<28){
if(enemies.some(a=>a.i===vault()&&a.hp>0))say('Clear the chamber to claim the relic',1)
else{
current().relic=true;save();tone(690,.6)
dialog(relics[zone][0],'<p>Permanent relic · '+relics[zone][1]+'</p>',[['Continue',play]])
return
}}
for(let i=loot.length-1;i>=0;i--)if(D(p,loot[i])<23)pickup(loot.splice(i,1)[0].item)
if(sameDrop()&&D(p,drop)<22){p.runes+=drop.runes;drop=null;tone(700,.6);say('Runes reclaimed');save()}
for(let i=0;i<enemies.length&&mode==='play';i++){
let a=enemies[i];if(a.hp<=0)continue
if(D(p,a)>390&&!a.boss)continue
ai(a,dt,i)
if(mode!=='play')break
let d=D(p,a)
if(d<16&&!p.roll){let t=angle(p,a);move(a,Math.cos(t)*(16-d),Math.sin(t)*(16-d))}
}
if(mode!=='play')return
p.roll=Math.max(0,p.roll-dt)
fx=fx.filter(f=>{f.x+=f.vx*dt;f.y+=f.vy*dt;return (f.t-=dt)>0})
if((saveTimer-=dt)<0){saveTimer=2;save()}
if(p.riding&&enemies.some(a=>a.hp>0&&!inactive(a)&&D(p,a)<80))p.riding=false
if($('ride').textContent!==(p.riding?'Walk':'Ride'))$('ride').textContent=p.riding?'Walk':'Ride'
let near=nearby(),prompt=byDoor()?'◊ Listen':current().lit.includes(near)?'✦ Rest':'✦ Touch flame'
$('rest').hidden=near<0&&!byDoor()
if($('rest').textContent!==prompt)$('rest').textContent=prompt
let count='Flask '+p.flasks
if($('flask').lastChild.textContent!==count)$('flask').lastChild.textContent=count
}
function sector(a,r,h,c,line,fill=true){
ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.arc(a.x,a.y,r,a.dir-h,a.dir+h);ctx.closePath()
if(fill){ctx.fillStyle=c;ctx.fill()}
ctx.strokeStyle=line;ctx.lineWidth=1.5;ctx.stroke()
}
function label(t,x,y,size=10,color='#ffedcd',align='center'){
ctx.font='bold '+size+'px Georgia';ctx.textAlign=align;ctx.fillStyle='#100c16';ctx.fillText(t,x+1,y+1);ctx.fillStyle=color;ctx.fillText(t,x,y)
}
function bar(x,y,w,n,c,h=6){rect(x-2,y-2,w+4,h+4,'#100d17');rect(x-1,y-1,w+2,h+2,'#94704c');rect(x,y,w,h,'#301e27');rect(x,y,w*n,h,c);rect(x,y,w*n,1,'#ffffff50')}
function draw(){
let X=Math.round(p.x-W/2),Y=Math.round(p.y-H*.54)
ctx.save();ctx.translate(-X,-Y);rect(X,Y,W,H,'#101420');ctx.drawImage(terrain,0,0)
if(trip())drawTrial();else drawRoad()
fires.forEach((a,i)=>{
if(current().lit.includes(i))shrine(a)
else{shadow(a.x,a.y,12);rect(a.x-10,a.y-5,20,6,'#645455');glow(a.x,a.y-13,28,'#badeff80');label('♢',a.x,a.y-8+2*Math.sin(time*3),18,'#d7f0ff')}
})
if(!trip()&&!relic(zone)){
let {x,y}=nodes[vault()]
glow(x,y,50,'#ffc45088');label('☆',x,y+5,28,'#ffe876')
}
if(sealed()){
rect(848,394,104,4,'#ff553c');label('SEALED',900,386)
}
for(let a of loot){
if(D(p,a)>W)continue
let y=a.y+Math.sin(time*3+a.x)*2
glow(a.x,y,23,'#54caff99');poly('#94fdff',a.x-4,y,a.x,y-9,a.x+4,y,a.x,y+6)
}
for(let z of zones){
disk(z.x,z.y,z.r,z.friendly?'#7feeff66':'#ff502a66')
disk(z.x,z.y,z.r*(1-z.t/z.max),z.friendly?'#b3ffff44':'#ff9b5477')
ctx.strokeStyle=z.friendly?'cyan':z.t<.32?'white':'orange';ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,7);ctx.stroke()
}
if(sameDrop()){glow(drop.x,drop.y-14,33,'#ffb300');rect(drop.x-1,drop.y-50,2,50,'#ffe86c')}
let boss,visible=enemies.filter(a=>a.hp>0&&Math.abs(a.x-p.x)<W/2+100&&Math.abs(a.y-p.y)<H/2+115)
for(let a of visible){
if(a.boss&&inRing(a))boss=a
if(a.state==='wind'&&a.type!=='rain'&&!inactive(a)){
sector(a,a.range,a.half,'#ff331c55','#ff986a')
sector(a,a.range*(1-a.timer/a.wind),a.half,'#ff2b2077',a.timer<.33?'white':'#ffe29c')
if(a.timer<.33&&['lance','rush','nova','sweep'].includes(a.type))label('ROLL',a.x,a.y+22,10,'white')
}}
glow(p.x,p.y-5,76,'#ffbd681f')
for(let a of [...visible,p].sort((a,b)=>a.y-b.y)){
if(a.swing>0&&(a===p||['lance','rush','nova','sweep'].includes(a.type)))sector(a,a.range,a.half,a===p?'#ffe5a355':'#ff421955',a===p?'#fff9cf':'#ff6a44')
if(a===p&&guarding()){ctx.strokeStyle='#93e7fb';ctx.beginPath();ctx.arc(p.x,p.y-12,19,0,Math.PI*2);ctx.stroke()}
if(a===p&&p.pending)glow(p.x,p.y-12,22,'#ffcf68')
if(a===p&&p.roll){disk(p.x,p.y-10,19,'#7cdaff55');glow(p.x,p.y,25,'#8efaff77')}
if(a===p&&p.immune>.5){ctx.strokeStyle='#ffdc8a';ctx.beginPath();ctx.arc(p.x,p.y-12,22,0,Math.PI*2);ctx.stroke()}
if(a.shroud>0)glow(a.x,a.y-18,50,accent)
if(a.frozen>0)glow(a.x,a.y,30,'cyan')
knight(a,a===p)
if(a.ward)label('◆ Warden',a.x,a.y-65,10,'#ffad77')
if(a!==p&&!a.boss&&a.state!=='patrol')bar(a.x-12,a.y-(a.big?45:37),24,a.hp/a.max,'#e54b3a',2)
if(a.state==='wind')label('!',a.x,a.y-(a.boss?78:50),15,'#ffb167')
}
for(let a of shots){disk(a.x,a.y,5,a.ally?'#69ddff':'#ff5124');disk(a.x,a.y,2,'white')}
for(let f of fx)rect(f.x,f.y,2,2,f.c)
ctx.restore()
let vignette=ctx.createRadialGradient(W/2,H/2,80,W/2,H/2,W*.55)
vignette.addColorStop(0,'#09081700');vignette.addColorStop(1,'#090817a1');rect(0,0,W,H,vignette)
for(let i=1;i<45;i++){
let x=(i*167+time*(4+i%5))%W,y=H-((i*97+time*(6+i%13))%H)
rect(x,y,1,1,'#ffd78499')
}
let m=innerWidth/innerHeight>2?44:14
bar(m,15,113,p.hp/hp(),'#c83734',7);bar(m,27,105,p.sp/sp(),'#73ab68',5)
bar(m,37,96,p.mp/mp(),'#498cca',4)
label('◆ '+p.runes+'   '+gear()[0]+' +'+p.up[p.weapon],m,55,11,'#ffcf79','left')
if(!canSave)label('Save unavailable',W/2,18)
if(boss){bar(W/2-85,H-25,170,boss.hp/boss.max,'#b52e28');label((boss.rival?.name||(boss.side?outcasts[zone]:realms[zone][1]))+' · '+boss.phase+'/'+stages(boss),W/2,H-32,12)}
if(time<expiry)label(notice,W/2,65,11)
if(sameDrop()&&D(p,drop)>120){let t=angle(p,drop);label('◆',W/2+Math.cos(t)*96,H*.54+Math.sin(t)*96,13,'#ffe346')}
}
let last=0
function frame(t){
if(mode!=='play'&&t-last<40){requestAnimationFrame(frame);return}
let dt=Math.min(.05,(t-last)/1000);last=t;time+=dt
while(dt>0&&mode==='play'){let step=Math.min(1/90,dt);update(step);dt-=step}
if(mode==='home'||!p)titleArt();else draw()
requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
async function offline(){
try{
if(!('serviceWorker' in navigator))throw Error()
await navigator.serviceWorker.register('./sw.js')
let reg=await navigator.serviceWorker.ready
let ch=new MessageChannel()
ch.port1.onmessage=e=>$('status').textContent=e.data?'Offline ready':'Cache incomplete'
reg.active.postMessage('check',[ch.port2])
}catch{$('status').textContent='Offline setup unavailable'}
}
offline()
