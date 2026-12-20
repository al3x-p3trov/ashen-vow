// The lost roads — permanent discoveries, inscriptions and challenge encounters.
const outcasts=['Veyr the Unburied','The Bell Below','Saint of Thorns','The Other You','Furnace Seraph','Hollow Sun']
const chapters=[
['The baker’s tally','Three loaves to the king. Two to the men who drowned the bell. One to the child who came back wearing my face.'],
['A scorched map','The northern wall of the far northwest court has a seam. Stand by the pale mark and listen. When it answers, walk through.'],
['The surgeon','I pulled a little gold seed from his heart. At the flame it grew a second throat on my flask. He asked for it back.'],
['The last match','I lit the pyre. The Regent stepped down from it and thanked me. I have been running since.'],
['Choir practice','We were told to hold the final note until the water reached our mouths. The abbess is still singing.'],
['A ferryman’s warning','The northeast road ends at a grave. The thing inside has never known the mercy of sleep. Come back with a sharper blade.'],
['Inside a bottle','If the bell sounds twice, roll on the second stroke. If it sounds a third time, you are already under.'],
['The novice','The sister wears a ring of woven straw. Her brother planted the first thorn and gave it her before the flood.'],
['A child’s sketch','A dog with a crown. A woman with antlers. Beneath them, six little circles crossed out in red.'],
['Briar oath','When they cut our roots we learned to walk. When they burned our leaves we learned to bite.'],
['The mute cartographer','Every realm has a road the royal surveyors refuse to draw. I marked the stone at the end of each road with a hollow eye.'],
['The bellmaker','When the hound falls, three old instruments will sing again. Listen in the ash, the drowned cloister and the briars.'],
['Reflections','My reflection raised its hand before I did. Today it left. I have been waiting all evening by the glass.'],
['Debt of silver','The king paid for six crowns. We cast seven. The last was so thin that only a shadow could bear it.'],
['Scratched beneath a lens','The west road carries no soldiers. Nobody who keeps a reflection dares follow it.'],
['The oracle’s pupil','She closed my eyes and asked what I saw. I said the dawn. She wept and ordered all the windows bricked up.'],
['A smith’s confession','The executioner is hollow. We strike the great anvil and something inside the armour answers.'],
['Orders in iron','Do not pursue the exiles into the ring. They were once the king’s tutors. He never beat a single one.'],
['An empty scabbard','An edge kept for a hundred years will still draw blood. The forge remembers every hammer blow.'],
['The mutiny','Nobody wanted the throne. We only wanted one morning without the sound of the furnace.'],
['Night watch','The stars stopped moving when he put on the crown. I use the slow fall of ash to count the hours.'],
['A broken clasp','The little instruments are keys. Together they play the tune the king sang to his daughter before the eclipse.'],
['The seventh seat','Six nameless graves. Six black seals. There is a place in the west where their owners may sit together again.'],
['A letter never sent','Father, if the sun returns, you must let it burn the house. I was never in there. I was outside all along.']]
const echoes=['Ashlands · southwest corner','Drowned Abbey · eastern edge, second row from the south','Thornwild · northwest corner']
function prepareHero(){
p.seeds??=0;p.capacity??=4;p.potency??=0;p.notes??=[];if(p.notes.length!==new Set(p.notes).size)p.notes=[...new Set(p.notes)];p.echoes??=[]
while(p.up.length<weapons.length)p.up.push(0)
p.dx??=0;p.in??=0;p.fa??=0;p.ar??=0
// Starting stats, used for level cost, rebirth and refunds. Older heroes began from
// the original four-stat callings.
if(!Array.isArray(p.base)||p.base.length!==8)p.base=legacyBase()
if(typeof prepareSmithing==='function')prepareSmithing()
}
function echoesMissing(){return zone===5&&!current().won&&p.echoes.length<3}
function quest(){
if(!p.regions[2].won)return 'The old instruments are silent.'
if(p.echoes.length===3)return 'Three instruments sing together.'
return 'Follow the sound · '+echoes.find((_,i)=>!p.echoes.includes(i))
}
function journal(){
  let lead=trip()?isStory()?chapter()[5]:isErrand()?errandStory(trip().i-10)[2]:isles()?trip().i===8?letters[tz()][trip().d]:'Something is waiting in the north.':'Follow the marks on your map.':current().won?'Open Map → World to choose your next destination.':!storyReady()?'Open Roads to choose a story. Two roads and two wardens bar the northern ring.':echoesMissing()?quest():'Seek the red diamonds on the map, then the northern ring.'
  let opts=[['Notes · '+p.notes.length,()=>journalNotes()],['The account',()=>dialog('The archivist\'s account',chronicleSummary(),[['Back',journal]])],['Recordings · '+p.readings.length,()=>readLog(1)],['Travellers',()=>companions(journal)],['Field papers',()=>buildJournal()],['Carved verses',ritualJournal],['Bestiary',()=>bestiary()],['Relics',collection],['Achievements',()=>achievements()],['Back',pause]]
  dialog('Field journal','<p class="kit">'+(trip()?trailTitle():realms[zone][0])+' · '+objective()+'</p>'+
    '<p>'+lead+'</p><p>'+quest()+'</p><p>'+p.regions.filter(r=>r.exile).length+'/6 black seals · '+p.feats.length+' achievements</p>',opts)
}
function readLog(tab,index){
  const list=tab?p.readings:p.notes,n=list.length
  index??=n-1
  let page=tab?n&&recordedPage(list[index]):chapters[list[index]]
  let title=page?page[0]:tab?'Field recordings':'Field notes'
  let body=page?page[1]:tab?'Every chapter has a recording on its first floor. Look for cream paper on your map.':'Look for parchment in the open realms.'
  dialog(title,'<p>'+body+'</p>'+(page&&!tab?(typeof notePage==='function'?notePage(list[index]):noteWhisper(list[index])):'')+'<p>'+(page?(tab?page[2]:realms[worldNotes.findIndex(rows=>rows.some(n=>n.id===list[index]))][0])+' · '+(index+1)+'/'+n:'')+'</p>',[
    ['Previous',()=>readLog(tab,(index+n-1)%n),n<2],['Next',()=>readLog(tab,(index+1)%n),n<2],['Back',journal]])
}
function flasks(){
let cost=p.capacity-2,heal=3+p.potency
dialog('Flask keeper','<p>Golden seeds · '+p.seeds+'</p><p>'+p.capacity+' charges · Each restores '+flaskPower()+'% of health</p>',[
[p.capacity>=flaskLimit()?p.capacity>=10?'Capacity full':'Defeat another ruler':'+1 charge · '+cost+' seeds',()=>{p.seeds-=cost;p.capacity++;p.flasks=p.capacity;save();flasks()},p.capacity>=flaskLimit()||p.seeds<cost],
[p.potency===3?'Healing full':'+6% healing · '+heal+' seeds',()=>{p.seeds-=heal;p.potency++;save();flasks()},p.potency>=3||p.seeds<heal],
['Wondrous vial',()=>vialMenu(flasks)],
['Back',level]])
}
let finds=[]
function roadObjects(){
prepareHero()
let r=current();r.taken??=[];finds=[]
function add(i,x,y,kind,id){
let key=kind+id
if(!r.taken.includes(key))finds.push({x:nodes[i].x+x,y:nodes[i].y+y,kind,id,key})
}
;[16,18,6,8,11,3,22].forEach((i,j)=>add(i,0,j%2?54:-54,'seed',j))
function addAt(x,y,kind,id){
  const key=kind+id
  if(!r.taken.includes(key))finds.push({...nearFree(x,y,8),kind,id,key})
}
placeNotes(add,addAt)
add(10,-64,0,'arm',5+tz())
add(23,0,45,'arm',5+(tz()+2)%6)
if(zone<3&&p.regions[2].won&&!p.echoes.includes(zone))add([15,14,0][zone],0,58,'echo',zone)
if(!r.open)add(0,0,-103,'door',0)
if(zone===5&&!p.star&&p.regions.every(a=>a.exile))add(22,0,0,'altar',0)
if(!trip())settle(finds.filter(a=>a.kind!=='door'))
}
function touchRoad(){
let a=finds.find(a=>D(p,a)<(p.riding?32:22))
if(!a)return
if(a.kind==='door')return
current().taken.push(a.key);finds.splice(finds.indexOf(a),1)
if(a.kind==='seed'){p.seeds++;say('Golden seed · '+p.seeds+' held',2)}
if(a.kind==='arm')pickup(20+a.id)
if(a.kind==='note'){
if(!p.notes.includes(a.id))p.notes.push(a.id);let [name,body]=chapters[a.id]
if(p.riding)say(name+' · Added to Journal',2);else dialog(name,'<p>'+body+'</p>'+(typeof notePage==='function'?notePage(a.id):noteWhisper(a.id))+'<p>Added to your journal</p>',[['Continue',play]])
}
if(a.kind==='echo'){
p.echoes.push(zone)
if(p.riding)say('Instrument found · '+p.echoes.length+'/3',3);else dialog(['The ash flute','The drowned bell','The thorn harp'][tz()],'<p>A familiar melody rises from the stone. '+p.echoes.length+'/3</p><p>'+quest()+'</p>',[['Continue',play]])
}
if(a.kind==='altar'){p.star=true;pickup(31);dialog('The seventh seat','<p>Six shadows kneel. The blade they guarded is yours.</p>',[['Continue',play]])}
tone(740,.5,'sine',1120);burst(a,'#ffde72');save()
}
function byDoor(){return !trip()&&!current().open&&D(p,{x:220,y:467})<=49}
function unseal(){
current().open=true;build();roadEnemies();refreshPrompt();tone(92,1)
let extra=''
if(zone===3)extra=grantStoryCharm(26)
if(zone===5)extra=grantStoryCharm(29)
say('A draught from the north'+extra,3);save()
}
function drawRoad(){
for(let a of finds){
let {x,y,kind}=a
if(!current().open&&x<700&&y<400)continue
if(Math.abs(x-p.x)>W/2+25||Math.abs(y-p.y)>185)continue
let c=({seed:'#ffcb47',note:'#ffe7bb',door:'#a2abb2',arm:'#72ddff',echo:'#ae8dff',altar:'#fe76a9'})[kind]
glow(x,y,kind==='door'?9:20,c+'75')
if(kind==='note'){rect(x-5,y-6,10,12,c);for(let j=-3;j<5;j+=3)rect(x-3,y+j,6,1,'#886345')}
else if(kind==='seed'){disk(x,y,4,c);poly('#fff8bf',x,y,x+1,y-7,x+7,y-9,x+5,y-4)}
else label(({door:'◊',arm:'†',echo:'♫',altar:'♛'})[kind],x,y+4,kind==='door'?13:20,c)
}
}

// Boss phases are locked at health thresholds. The windup is always visible after a change.
function inRing(a){
if(a.field)return fieldInside(a)
return p.y<398&&Math.abs(p.x-a.hx)<200}
function inactive(a){
if(a.field)return !fieldInside(a)
return a.boss&&(!inRing(a)||!a.side&&sealed())}
function activeBoss(){
  if(typeof sanctuaryReturn!=='undefined'&&sanctuaryReturn)return null
  return enemies.find(a=>a.hp>0&&a.boss&&!a.field&&!inactive(a)&&!(a.side?current().exile:current().won))||null
}
function clampBossArena(bx0,by0){
  const b=activeBoss()
  if(!b)return
  let blocked=false
  const maxY=Math.min(395,Math.max(390,by0)),maxDx=Math.min(194,Math.max(188,Math.abs(bx0-b.hx)))
  if(p.y>maxY){p.y=free(p.x,maxY)?maxY:by0;if(!free(p.x,p.y))p.x=bx0;blocked=true}
  if(p.y<17){p.y=free(p.x,17)?17:by0;if(!free(p.x,p.y))p.x=bx0;blocked=true}
  if(Math.abs(p.x-b.hx)>maxDx){
    const cx=b.hx+Math.sign(p.x-b.hx)*maxDx
    p.x=free(cx,p.y)?cx:bx0;if(!free(p.x,p.y))p.y=by0;blocked=true
  }
  if(blocked)say('Fog wall seals the arena',1.1)
}
function drawBossFog(){
  const b=activeBoss()
  if(!b)return
  for(let k=-32;k<=32;k+=8)glow(b.hx+k+Math.sin(time*3+k)*3,396,18,'#ffe6a355')
  rect(b.hx-36,395,72,4,'#ffe49ecc')
  if(p.y>335)label('FOG SEALED',b.hx,388,9,'#ffe9b3')
  if(b.side){
    for(let k=-20;k<=20;k+=8)glow(1394,b.hy+k+Math.cos(time*3+k)*3,18,'#ffe6a355')
    rect(1393,b.hy-24,4,48,'#ffe49ecc')
    if(p.x<1450)label('FOG SEALED',1418,b.hy-28,9,'#ffe9b3')
  }
}
function stages(a){
if(a.field)return zone<3?2:3
return a.rival&&trip().i===9?4:a.rival?(trip().i>=2||zone>=3&&trip().d>=5?3:2):a.side?3:[2,2,3,3,3,4][tz()]}
function phaseShift(a){
let n=stages(a),next=a.max*(n-a.phase)/n
if(a.phase>=n||a.hp>next)return false
a.hp=Math.ceil(next);a.phase++;a.step=0;a.state='recover';a.timer=1.1;a.shroud=1;a.swing=0;a.frozen=0;a.openRiposte=0;a.poise=0
shots=[];zones=[];burst(a,accent);tone(90,1,'triangle',300)
say('Phase '+a.phase+' · '+(fieldName(a)||a.rival?.name||(a.side?outcasts[tz()]:realms[zone][1])),1.2)
return true
}
function rotation(a){
if(a.field)return fieldRotation(a)

let base=a.rival?a.rival.moves.join(' '):realms[zone][5]
if(a.side)base=['rush fan ember sweep','rain chime orbit lance','blink briar rush sweep','orbit cross fan rain','lance quake nova rush','blink rain crown orbit'][tz()]
if(a.phase===4)base='spiral crown quake '+base
if(a.phase>1)base=['ember orbit rush','ebb rain blink','briar fan lance','cross blink nova','quake orbit sweep','spiral rain fan'][tz()]+' '+base
if(a.phase>2)base='blink rush orbit '+base+' rain nova'
return base.split(' ')
}
function bossHazards(a,power){
if(a.field)return fieldHazards(a,power)

if(!a.boss)return
if(a.rival&&trip().i===9){seventhVoice(a,power);return}
if((a.side||a.rival&&a.rival.trait==='Tempest')&&a.step%3===1){
let t=angle(a,p),d=a.wind+.46
function warn(x,y,r,delay){zones.push({x,y,r,t:delay,max:delay,power:power*.78});if(typeof tagAttack==='function')tagAttack(zones.at(-1),a)}
switch(zone){
case 0:
for(let j=-2;j<=2;j++)warn(p.x+40*j*Math.cos(t),p.y+40*j*Math.sin(t),25,d+j*.09)
break
case 1:
for(let j=0;j<3;j++)warn(p.x,p.y,38+25*j,d+j*.61)
break
case 2:
for(let j=0;j<9;j++)warn(p.x+67*Math.cos(j*.698),p.y+67*Math.sin(j*.698),27,d)
warn(p.x,p.y,45,d+.65)
break
case 3:
for(let s of [-1,1])for(let j=-2;j<=2;j++)warn(p.x+j*39,p.y+s*j*39,24,d+s*.21)
break
case 4:
for(let j=-3;j<=3;j++){warn(p.x+j*48,p.y,27,d);warn(p.x,p.y+j*48,27,d+.54)}
break
case 5:
for(let j=0;j<12;j++)warn(a.x+Math.cos(t+j*.51)*j*12,a.y+Math.sin(t+j*.51)*j*12,32,d+.084*j)
break
}
return
}
if(a.rival?.trait==='Hollow'){zones.push({x:p.x,y:p.y,r:49,t:1.55,max:1.55,power:power*.75});if(typeof tagAttack==='function')tagAttack(zones.at(-1),a)}
if(a.phase<2)return
if(a.step%2===0||a.phase===3){
let n=a.phase===3?3:1
for(let j=0;j<n;j++){
let t=angle(a,p)+Math.PI/2,offset=[0,55,-55][j],delay=a.wind+.48+j*.12
zones.push({x:p.x+Math.cos(t)*offset,y:p.y+Math.sin(t)*offset,r:32,t:delay,max:delay,power:power*.8})
if(typeof tagAttack==='function')tagAttack(zones.at(-1),a)
}
}
}
function roadEnemies(){
let r=current()
function extra(i,kind,x,y){
let boss=kind==='boss',max=Math.round((boss?5400+lvl()*3190:210+lvl()*112)*ngHealthMult())
enemies.push(tuneFoe({i,kind,ward:false,x,y,hx:x,hy:y,max,hp:max,boss,big:!boss,side:boss,phase:1,dir:1.6,state:'patrol',timer:0,flash:0,swing:0,step:0,frozen:0}))
}
if(!r.exile&&!enemies.some(a=>a.side))extra(24,'boss',1580,210)
if(r.open&&!enemies.some(a=>a.i===23)){
extra(23,'mage',560,210);extra(23,'guard',485,210)
}
for(let a of enemies)if(a.boss)a.phase??=1
roadObjects()
}
function exileVictory(){
current().exile=true;p.runes+=Math.round(2400+lvl()*300);p.ore+=9;shots=[];zones=[];p.pending=null
roadObjects();save()
dialog(outcasts[tz()]+' fell','<p>Black seal · '+p.regions.filter(r=>r.exile).length+'/6</p><p>+'+Math.round(2400+lvl()*300)+' runes · +9 ore</p>',[['Continue',play]])
}
function themeRoads(){
let R=seed(92+zone),C=accent
for(let i=0;i<2300;i++){
let x=R()*size,y=R()*size
if(!walk(x,y))continue
switch(zone){
case 0: rect(x,y,2,1,'#ff93497a');break
case 1:rect(x,y,10,1,'#72ffff44');rect(x+3,y+3,4,1,'#bdeeff44');break
case 2:poly('#83b65966',x,y,x+2,y-6,x+5,y-7,x+4,y-2);break
case 3:poly('#ca96ff3b',x,y,x+4,y-7,x+8,y,x+4,y+4);break
case 4:rect(x,y,3,3,'#211b18');rect(x,y,2,1,'#fbc878');break
case 5:disk(x,y,1,'#ffbde990');break
case 6:rect(x,y,3,2,'#9fc8c855');rect(x+2,y,1,1,'#ff8f5a88');break
case 7:poly('#63a38466',x,y,x+2,y-5,x+4,y);break
case 8:rect(x,y,2,2,'#ffe9a066');break
case 9:disk(x,y,1.5,'#f4f0ff99');break
}
}
for(let i=0;i<ringSite();i++){
let {x,y}=nodes[i]
ctx.save();ctx.translate(x,y)
ctx.strokeStyle=C+'66';ctx.lineWidth=1
for(let j=0;j<6;j++){
ctx.rotate(Math.PI/3)
if(zone===0)poly('#dc653544',0,-32,7,-17,0,-22,-5,-16)
if(zone===1){ctx.beginPath();ctx.arc(0,-22,10,0,Math.PI);ctx.stroke()}
if(zone===2)poly('#8acf6366',0,-32,8,-17,7,-13,0,-22,-6,-10)
if(zone===3)poly('#cf98fa66',0,-35,7,-22,0,-9,-7,-22)
if(zone===4){rect(-4,-35,8,11,'#bc935a88');ctx.strokeRect(-6,-23,12,8)}
if(zone===5)poly('#e0496a66',0,-33,3,-11,-3,-11)
if(zone===6)poly('#ff8f5a44',0,-31,6,-15,-6,-15)
if(zone===7)poly('#7fd6a055',0,-33,6,-19,0,-10,-6,-19)
if(zone===8){ctx.beginPath();ctx.arc(0,-22,9,0,7);ctx.stroke()}
if(zone===9)poly('#f4f0ff66',0,-34,3,-14,0,-8,-3,-14)
}
ctx.restore()
}
}
