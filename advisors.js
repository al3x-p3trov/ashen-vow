// Each fallen ruler leaves someone behind. Spare them or not.
const advisorBook=[
  ['Tallow, the Regent’s steward',['I counted his grain while the ovens stayed cold.','He burned what he could not keep. He could not keep much.','I hid things. A steward always does.']],
  ['Brother Oswin, keeper of sluices',['I opened the gates. I was told the chapel was empty.','The bells still ring under the water. I count them.','The tide shows what it took, if you wait for dark.']],
  ['Hesk, the kennel-warden',['The hound was a pup in my coat once.','Nothing here dies, so nothing here stops growing.','I know which hedges are only hedges.']],
  ['Nell Quill, the mirror-turner',['I turned every glass to the wall, on his order.','One I turned back. I was lonely.','Walls in this place remember being doors.']],
  ['Dunmore, clerk of chains',['Every link is entered in my book.','The tutor taught one word too many. I recorded that too.','My ledger lists rooms the builders forgot.']],
  ['Chamberlain Ysolt',['I laid out his robes for a morning that never came.','He sings to an empty room. I closed the door so he would not see.','I held every key. I still hold a few.']],
  ['Mote, the mould-carrier',['Three casts. I carried all three.','They left the witnesses here with the broken ones.','The wind off the slag goes up. Ride it.']],
  ['Sister Anouk',['The Choir hid her. I will not say where.','The roots drink grief. Do not sit too long.','Listen for what hums under the bark.']],
  ['Pell, last apprentice',['We measured the star and it moved when we looked away.','My master locked the towers from outside.','Follow the small lights. He did.']]
]
const partingLine='That is everything I know. I did not think anyone would let me say it.'
function prepareAdvisors(){
  if(!p)return
  if(p.advisorNg!==(p.ng||0)){if(p.advisorNg!==undefined){p.advisors=null;p.marksQ=null;p.parted=null}p.advisorNg=p.ng||0}
  p.advisors??=Array(9).fill(0);p.marksQ??=[];p.parted??=[]
}
function advisorSpot(z=zone){
  if(!p||z>8||z!==zone||trip()||sanctuaryReturn||!current().won)return null
  prepareAdvisors()
  if(p.advisors[z]===2)return null
  if(!p.advisors[z])return {x:900,y:262}
  const a=fires[0]
  for(const [dx,dy] of [[70,0],[-70,0],[0,70],[0,-70],[60,44],[-60,44]])if(free(a.x+dx,a.y+dy,8))return {x:a.x+dx,y:a.y+dy}
  return {x:a.x+70,y:a.y}
}
function advisorAction(){
  const at=advisorSpot()
  return at&&D(p,at)<40?{...at,prompt:'✧ Speak',act:()=>advisorTalk(zone)}:null
}
function advisorTalk(z){
  prepareAdvisors()
  const [name,story]=advisorBook[z],again=()=>advisorTalk(z)
  if(!p.advisors[z])return dialog(name,'<p>Their hands are raised. “It is over, then. Do what you came to do.”</p>',[
    ['Spare them',()=>{p.advisors[z]=1;save();again()}],
    ['Strike them down',()=>dialog('Strike them down?','<p>This cannot be undone.</p>',[['Strike them down',()=>slayAdvisor(z)],['Back',again]])],
    ['Leave',play]])
  if(p.parted.includes(z))return dialog(name,'<p>“'+partingLine+'”</p>',[['Their story',()=>advisorStory(z)],['Leave',play]])
  const left=realmSecrets(z).filter(s=>!s.found),price=300+100*Math.floor(lvl())
  const unmarked=left.find(s=>!p.marksQ.some(m=>m.id===s.id))
  dialog(name,'<p>“Ask. I have nothing left to guard.”</p>',[
    ['Their story',()=>advisorStory(z)],
    ['A lead',()=>dialog(name,'<p>“'+(left.length?left[Math.floor(Math.random()*left.length)].hint:partingLine)+'”</p>',[['Back',again]])],
    ['Mark my map · '+price+' ◆',()=>{
      if(p.runes<price)return
      p.runes-=price;p.marksQ.push({id:unmarked.id,z,x:Math.round(unmarked.x),y:Math.round(unmarked.y)});save();say('A mark appears on your map',2);play()
    },p.runes<price||!unmarked],
    ['Leave',play]])
}
function advisorStory(z){
  dialog(advisorBook[z][0],advisorBook[z][1].map(t=>'<p>“'+t+'”</p>').join(''),[['Back',()=>advisorTalk(z)]])
}
function slayAdvisor(z){
  prepareSmithing();p.advisors[z]=2
  const gain=runeBless(Math.round(1500*(1+lvl())));p.runes+=gain;p.somber[Math.min(5,Math.floor(lvl()))]++
  save();say('+'+gain+' runes · a somber stone',2.6);play()
}
// The one who was spared notices when nothing is left to find.
function tickAdvisors(){
  if(!p||zone>8||trip()||sanctuaryReturn)return
  prepareAdvisors()
  if(p.advisors[zone]!==1||p.parted.includes(zone))return
  const all=realmSecrets(zone)
  if(!all.length||all.some(s=>!s.found))return
  p.parted.push(zone);prepareSmithing();p.stones[5]++;say('An Ancient Smithing Stone · “'+partingLine+'”',4);save()
}
let advisorClock=0
const advisorUpdateBase=update
update=function(dt){advisorUpdateBase(dt);if(mode==='play'&&(advisorClock-=dt)<0){advisorClock=1;tickAdvisors()}}
const advisorInteractionBase=worldInteraction
worldInteraction=function(){
  if(mode==='play'&&p&&!trip()&&!sanctuaryReturn){const a=advisorAction();if(a)return a}
  return advisorInteractionBase()
}
const advisorScenery=drawTraders
drawTraders=function(){
  advisorScenery()
  const at=advisorSpot();if(!at)return
  const {x,y}=at,spared=p.advisors[zone]===1
  shadow(x,y+2,9);rect(x-5,y-13,10,15,'#4a4054');disk(x,y-17,4,'#d8b894');rect(x-5,y-21,10,4,'#3a3044')
  if(!spared){rect(x-9,y-20,3,9,'#4a4054');rect(x+6,y-20,3,9,'#4a4054')}
  if(D(p,at)<130)label(advisorBook[zone][0].split(',')[0],x,y-28,9,'#f0e2c0')
}
const advisorAtlasBase=drawAtlas
drawAtlas=function(m){
  advisorAtlasBase(m)
  if(!p?.marksQ||trip()||sanctuaryReturn)return
  m.save();m.font='bold 22px serif';m.textAlign='center';m.lineWidth=3;m.strokeStyle='#2a1c0c';m.fillStyle='#ffd34d'
  const left=realmSecrets(zone).filter(s=>!s.found).map(s=>s.id)
  for(const k of p.marksQ)if(k.z===zone&&left.includes(k.id)){m.strokeText('?',k.x/5,k.y/5+7);m.fillText('?',k.x/5,k.y/5+7)}
  m.restore()
}
