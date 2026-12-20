// Ashen Vow — The Silent Isles
const islands=['The Cinder Coast','Brine Cathedral','The Walking Wood','The Violet Quarry','Hammerfall','The Far Lantern']
const isleLords=['Thess, Keeper of Sparks','Nacre of the Deep','The Root Shepherd','Iona Twice Reflected','The Last Machinist','The Star Eater']
const letters=[
 ['The harbour burned for eleven days. On the twelfth, the ships returned without their crews.','The lighthouse keeper locked six voices in six bells. The first is still hot.','A bronze tongue falls out of the fire. Etched beneath it is the word “Listen”.'],
 ['Fish drift between the rafters. They swim around the empty place where a bell once hung.','A whale sings a single note from below the floor. The stone answers.','You take a salt-white bell from the mouth of a giant shell. It rings only under water.'],
 ['All the trees face east. Every night they walk one step nearer the sea.','A boy carves the name of each lost sailor into the roots. He has almost run out of forest.','The shepherd breaks into a flock of blackbirds. A green bell hangs from a branch.'],
 ['Every window shows a different age of the same girl. Only one of her reflections can see you.','She writes backwards on the glass. “Make a cradle for the sound.”','Two bells land at your feet. In daylight they cast one shadow. You take the real one.'],
 ['The machines are hammering silence into sheets. The workers have forgotten their own voices.','A blueprint shows six bells on a single iron hoop. Someone has written “Do not strike it.”','The foundry goes quiet. Inside the last mould lies a bell of black iron.'],
 ['A fisherman casts his net into the stars. He asks if you have come to return the morning.','Beyond the last lantern a narrow path leads west. A circle has been scraped into the dust.','The last bell opens like a flower. Take the six voices to a flame. The old seat in the northwest of Nightspire waits.']]
const material=['Resin','Silk','Glass','Ember','Pearl','Bloom']
const colors=['#ffc876','#e2e8ff','#7ffbff','#ff8662','#eaa3ff','#adfd8d']
const finished=()=>p.regions.every(r=>r.won)
const bells=()=>Math.min(6,p.regions.filter((r,z)=>p.trails[z+'-8-2']?.won).length+(typeof beaconRung==='function'?beaconRung():0))
const secretWon=()=>p.trails['5-9-0']?.won
const isles=()=>trip()?.i===8||trip()?.i===9
const crafted=i=>p?.made?.includes(i)
const recipes=[
 ['Iron lining','Permanent +25 health',[4,3,0,1,0,0]],
 ['Wind thread','Permanent +20 stamina',[1,6,2,0,0,0]],
 ['Prism lens','Permanent +25 focus',[0,2,6,0,1,0]],
 ['Black whetstone','Permanent +8% weapon damage',[2,0,4,5,0,0]],
 ['Spell ink','Permanent +12% spell damage',[0,0,4,2,4,0]],
 ['Salt scales','Take 8% less damage',[0,4,0,3,6,0]],
 ['Soft soles','Rolls cost 3 less stamina',[4,6,0,0,0,3]],
 ['Star bridle','Ride 25% faster',[4,3,0,0,5,2]],
 ['Silver bowl','Recover 2 more focus per second',[0,0,6,0,3,5]],
 ['King’s purse','Gain 20% more runes on kills',[5,3,0,3,0,6]],
 ['Heart knot','Heal 3 HP on kills',[4,0,0,4,2,6]],
 ['Quick clasp','Class skills recharge 3 seconds sooner',[0,6,4,4,4,4]],
 ['Forged ore','Gain 3 ore',[2,0,1,2,0,0]],
 ['Golden seed','Gain a flask upgrade seed',[2,0,0,0,1,3]],
 ['Rune seal','Gain 300 runes',[0,3,2,0,1,0]],
 ['Moon salt','Gain 2 pearls',[0,1,3,0,0,1]],
 ['Blossom tea','Gain 3 blooms',[3,1,0,1,0,0]],
 ['Fire cord','Gain 3 embers',[1,2,2,0,0,0]],
 ['Reed bow','Craft a ranged weapon',[5,4,0,1,0,0]],
 ['Thorn whip','Craft a whip with rupture',[4,4,0,0,0,4]],
 ['Glass foil','Craft a focus-stealing foil',[0,2,8,2,0,0]],
 ['Anvil axe','Craft a shield breaker',[4,0,0,8,1,0]],
 ['Dusk staff','Craft a staff that scales with Mind',[0,2,4,0,6,1]],
 ['Chorus of six','Bind six island bells into a single offering',[3,3,3,3,3,3]]
]
function prepareIsles(){
  p.stock??=[0,0,0,0,0,0];p.made??=[];p.feats??=[];p.gathered??=0;p.chests??=0
}
const trophyNames=['Hearth stone','Green feather','Blue feather','Crimson spur','Star eye','Woven wind','Moon cup','Ivory plate',
  'Ferry knot','The last oar','Bronze rule','Small key','Spun penny','Resonance']
charmsList.push('Flasks heal 12 extra percentage points','Regenerate stamina sooner after actions',
  'Heavy swings cost 8 less stamina','20% weapon bonus at full health','Kills restore 9 focus','Class skill recharges 25% faster')
// Old recipe indices are kept intact so earlier heroes retain every permanent upgrade.
for(let id=12;id<24;id++){
  let cost=[3,3,3,3,3,3],z=Math.floor((id-12)/2)
  cost[z]+=9;cost[(z+(id%2?1:4))%6]+=5
  recipes.push([weapons[id][0],weapons[id][6],cost])
}
for(let id=0;id<6;id++){
  let cost=[5,5,5,5,5,5]
  cost[id]+=15
  recipes.push([trophyNames[id+8],'Charm · '+charmsList[id+8],cost])
}
for(let id=0;id<6;id++){
  let cost=[0,0,0,0,0,0];cost[(id+3)%6]=5;cost[(id+1)%6]=1
  recipes.push([material[id]+' bundle','Refine 4 '+material[id],cost])
}
const workPages=['Armour & arms','Travel & spirit','Supplies','Weapons & relics','Frontier weapons','Royal weapons','Travellers’ charms','Refining']
function workshop(page=0){
  const inv=p.stock.map((v,i)=>'<span style="color:'+colors[i]+'">'+material[i]+' '+v+'</span>').join('　')
  const pages=workPages.length
  dialog(workPages[page],'<p class="stock">'+inv+'</p><div id="bench"></div>',[
    ['‹',()=>workshop((page+pages-1)%pages)],['Page '+(page+1)+'/'+pages+' ›',()=>workshop((page+1)%pages)],['Hunter\'s bench',()=>hunterBench(()=>workshop(page))],['Field kit',()=>fieldKit(()=>workshop(page))],['Back',level]])
  for(let i=page*6;i<page*6+6;i++){
    const b=document.createElement('button'),owned=hasBlueprint(i),gate=recipeGate(i),enough=canCraft(i)
    b.textContent=(owned?'✓ ':gate?'◇ ':enough?'✦ ':'')+(i===23&&gate?'Sealed · '+bells()+'/6':recipes[i][0])
    b.className=owned?'made':gate?'sealedRecipe':enough?'possible':''
    b.onclick=()=>blueprint(i);$('bench').append(b)
  }
}
function recipeGate(i){
  if(i===23&&bells()<6)return 'Seek the six island bells.'
  if((i>=3&&i<=5||i===18||i===19)&&!p.trails['0-0-2']?.won&&!p.trails['0-1-2']?.won&&!crowns())return 'Clear a chapter on either Ashlands road.'
  if((i>=6&&i<=11&&i!==7||i>=20&&i<=22)&&!crowns())return 'Defeat the ruler of the Ashlands.'
  if(i>=24&&i<36){
    let z=(i-24)>>1
    if(!p.regions[z].won&&!p.trails[trackKey(i%2,2,z)]?.won)return 'Finish chapter one of '+roadNames[z][i%2]+'.'
  }
  if(i>=36&&i<42){
    let z=i%2?5:2,t=(i-36)>>1
    if(!p.trails[trackKey(10+t,1,z)]?.won)return 'Help '+travellers[t][0]+' in '+realms[z][0]+'.'
  }
  return ''
}
function hasBlueprint(i){
  if(i>=12&&i<=17||i>=42)return false
  if(i>=18&&i<=22||i>=24&&i<36)return p.owned[0].includes(i-12)
  if(i>=36&&i<42)return p.trophies.includes(i-28)
  return crafted(i)
}
const canCraft=i=>recipes[i][2].every((v,k)=>p.stock[k]>=v)
function blueprint(i){
  let [n,desc,cost]=recipes[i],back=()=>workshop(Math.floor(i/6))
  let done=hasBlueprint(i),gate=recipeGate(i),enough=canCraft(i)
  let parts=cost.map((v,k)=>v?'<span style="color:'+(p.stock[k]>=v?colors[k]:'#fa9889')+'">'+material[k]+' '+p.stock[k]+'/'+v+'</span>':'').filter(Boolean)
  const hidden=i===23&&gate
  dialog(hidden?'A sealed pattern':n,'<p>'+(gate&&!done?gate:desc)+'</p><p>'+parts.join(' · ')+'</p>',[
    [done?'Owned':gate?'Sealed':enough?'Craft':'Missing materials',()=>{
      if(hasBlueprint(i)||!canCraft(i)||recipeGate(i))return
      cost.forEach((v,k)=>p.stock[k]-=v)
      if(!crafted(i))p.made.push(i)
      if(i===12)p.ore+=3
      if(i===13)p.seeds++
      if(i===14)p.runes+=300
      if(i>=15&&i<=17)p.stock[[4,5,3][i-15]]+=i===15?2:3
      if(i>=18&&i<23||i>=24&&i<36)p.owned[0].push(i-12)
      if(i>=36&&i<42)p.trophies.push(i-28)
      if(i>=42)p.stock[i-42]+=4
      p.hp=hp();p.mp=mp();p.sp=sp();save();tone(720,.5)
      let again=i>=12&&i<=17||i>=42
      dialog('Crafted · '+n,'<p>'+(i===23?'When all crowns have fallen, carry the chorus beyond the northwest wall in Nightspire.':desc)+'</p>',
        [...(again&&canCraft(i)?[['Make another',()=>blueprint(i)]]:[]),['Continue',back]])
    },!!(done||gate||!enough)],['Back',back]])
}
let cachesOnGround=[]
function scatter(){
  prepareIsles()
  let r=current();r.picked??=[]
  const R=seed((p.seed||1)+zone*599+pathSeed()*3+711)
  cachesOnGround=[]
  for(let i=0;i<ringSite();i++){
    const {x,y}=nodes[i],dir=Math.floor(R()*4),dist=40+Math.floor(R()*5)*10
    let a={id:i,x:x+[dist,0,-dist,0][dir],y:y+[0,dist,0,-dist][dir],mat:Math.floor(R()*6),qty:1+Math.floor(R()*(isles()?4:2))}
    if(i===(expedition()?floorPlan.start:17)){a.x=x;a.y=y-62}
    if(!free(a.x,a.y,10)){a.x=x+(a.x-x)*.7;a.y=y+(a.y-y)*.7}
    if(!r.picked.includes(i))cachesOnGround.push(a)
  }
  addChests()
}
function addChests(){
  const R=seed((p.seed||1)+zone*4711+pathSeed()*3+17533)
  let ids=expedition()?floorPlan.freeRooms.slice():Array.from({length:20},(_,i)=>i).filter(i=>!fires.some(a=>a.i===i))
  let count=2+Math.floor(R()*3)
  for(let n=0;n<count;n++){
    let i=ids.splice(Math.floor(R()*ids.length),1)[0],dir=R()<.5?1:-1
    let at=offsetAt(i,dir*22,-29)
    let id=64+n,mat=Math.floor(R()*6),qty=3+Math.floor(R()*4),prize=R()
    if(!current().picked.includes(id))cachesOnGround.push({...at,id,mat,qty,chest:true,prize})
  }
}
function openChest(a){
  p.chests=(p.chests||0)+1
  let bonus='';tone(880,.3,'sine',1350)
  if(a.prize<.42){p.ore+=3;bonus='3 ore'}
  else if(a.prize<.89){let amount=Math.round(95+lvl()*42);p.runes+=amount;bonus=amount+' runes'}
  else{p.seeds++;bonus='Golden seed'}
  say('Lost cache · '+bonus+' + '+a.qty+' '+material[a.mat],2.7)
}
function brassBox(x,y){
  shadow(x,y+3,11);glow(x,y-5,21,'#ffd65844')
  rect(x-9,y-9,18,12,'#201323');rect(x-8,y-7,16,9,'#a5592a')
  rect(x-8,y-11,16,5,'#513023');rect(x-7,y-10,14,2,'#de944c')
  for(let j of [-7,5])rect(x+j,y-11,2,13,'#ecb653')
  rect(x-9,y-6,18,2,'#ffd274');rect(x-2,y-6,4,5,'#fff5b2');rect(x-1,y-4,2,2,'#362134')
}
function gather(){
  for(let i=cachesOnGround.length-1;i>=0;i--){
    let a=cachesOnGround[i]
    const reach=p.riding?29:19
    if(Math.abs(p.x-a.x)>reach+1||D(p,a)>reach)continue
    cachesOnGround.splice(i,1)
    if(a.id>=0)current().picked.push(a.id)
    p.stock[a.mat]+=a.qty;p.gathered+=a.qty
    burst(a,colors[a.mat]);tone(590,.18)
    if(a.chest)openChest(a);else say('+'+a.qty+' '+material[a.mat],1)
    save()
  }
}
function offerSite(){return zone===5&&!trip()&&current().open&&finished()&&crafted(23)&&!secretWon()}
function offering(){return offerSite()&&D(p,{x:220,y:148})<29}
function placeChorus(){
  dialog('The empty seat','<p>Six chimes tremble in your pack. Lay them in the hollow? You can return here if you fall.</p>',[['Leave',play],['Place the chorus',()=>goTrail(9,0)]])
}
function drawCaches(){
  for(let a of cachesOnGround){
    if(Math.abs(a.x-p.x)>W/2+12||Math.abs(a.y-p.y)>185)continue
    let c=colors[a.mat],x=a.x,y=a.y+Math.sin(time*2+a.id)*1.6
    if(a.chest){brassBox(x,y);continue}
    glow(x,y,13,c+'70');poly(c,x-5,y+2,x-3,y-3,x+4,y-4,x+5,y+2,x,y+5)
    rect(x-2,y-2,3,2,'#fff8df');rect(x+5,y-7,1,2,c)
  }
  if(offerSite()){glow(220,148,42,'#edc3ff99');label('♬',220,153,23,'#fff6b8')}
}

const milestones=[
 ['First spark','Touch a flame.',()=>p.regions.some(r=>r.lit.length)],
 ['New bearings','Claim all 18 overworld flames.',()=>p.regions.every(r=>r.lit.length===3)],
 ['Scavenger','Gather 20 materials.',()=>p.gathered>=20],
 ['Quartermaster','Gather 500 materials across all roads.',()=>p.gathered>=500],
 ['Maker','Craft something at a flame.',()=>p.made.length>0],
 ['Guild master','Finish all twelve permanent workshop upgrades.',()=>recipes.slice(0,12).every((_,i)=>crafted(i))],
 ['Edge of dawn','Forge a weapon to +8.',()=>p.up.includes(8)],
 ['Relic hunter','Claim a gold star chamber.',()=>p.regions.some(r=>r.relic)],
 ['Constellation','Claim the gold star chamber in every realm.',()=>p.regions.every(r=>r.relic)],
 ['Full measure','Reach ten flask charges and maximum potency.',()=>p.capacity===10&&p.potency===3],
 ['Witness','Read eight field notes.',()=>p.notes.length>=8],
 ['Archivist','Read the first four notes in every crown realm.',()=>p.notes.filter(id=>id<24).length===24],
 ['Undertaker','Defeat an exile at a skull on the map.',()=>p.regions.some(r=>r.exile)],
 ['Six shadows','Defeat all six overworld exiles.',()=>p.regions.every(r=>r.exile)],
 ['The seventh seat','Take six black seals to the hidden west of Nightspire.',()=>p.star],
 ['Trophy room','Earn all eight charms from optional hunts.',()=>p.trophies.filter(i=>i<8).length===8],
 ['No stone unturned','Open the northwest passage in every realm.',()=>p.regions.every(r=>r.open)],
 ['The forgotten song','Recover all three instruments in your journal.',()=>p.echoes.length===3],
 ...realms.slice(0,crownRealms).map(([n,b],i)=>['Crown of '+n,'Defeat '+b+'.',()=>p.regions[i].won]),
 ...islands.map((n,i)=>[n,'Finish the island road in '+realms[i][0]+'.',()=>p.trails[i+'-8-2']?.won]),
 ['A finer quarry','Clear all 36 optional hunts. Check each realm’s Roads menu.',()=>Object.keys(p.trails).filter(k=>/^[0-5]-[2-7]-1$/.test(k)&&p.trails[k].won).length===36],
 ['Bellfounder','Craft the offering on workshop page four after finishing all islands.',()=>crafted(23)],
 ['A quiet sky','Bring the offering to the north end of the hidden northwest court in Nightspire.',secretWon]
]
let accolade='',accoladeUntil=0
function award(){
  if(!p?.feats||!p.trails)return
  let earned=[]
  milestones.forEach(([n,hint,check],i)=>{
    if(!p.feats.includes(i)&&check()){p.feats.push(i);earned.push(n)}
  })
  if(earned.length){
    accolade=earned.length===1?earned[0]:earned.length+' achievements earned'
    accoladeUntil=time+3.4
  }
}
function achievements(page=0,missing=false){
  award()
  const after=finished()
  const rows=milestones.map(([name,hint],id)=>({name,hint,id,got:p.feats.includes(id)})).filter(a=>!missing||!a.got)
  const pages=Math.max(1,Math.ceil(rows.length/3))
  page=Math.min(page,pages-1)
  let html=rows.slice(page*3,page*3+3).map(({name,hint,got})=>got||after
    ?'<p><b>'+(got?'✦ ':'◇ ')+name+'</b><br>'+hint+'</p>'
    :'<p class="secret">◇　Hidden achievement</p>').join('')
  dialog('Achievements · '+p.feats.length+'/'+milestones.length,'<div class="medals">'+(html||'<p>Your journey is complete.</p>')+'</div>',[
    ['‹',()=>achievements((page+pages-1)%pages,missing)],['Page '+(page+1)+'/'+pages+' ›',()=>achievements((page+1)%pages,missing)],
    ...(after?[[missing?'All':'Unfinished',()=>achievements(0,!missing)]]:[]),['Back',pause]])
}
function islandEntry(back){
  let r=roadNames[tz()][8],opts=[]
  for(let d=0;d<3;d++)opts.push([(p.trails[trailKey(8,d)]?.won?'✓ ':'')+['Landing','Sanctuary','Belfry'][d],()=>markSite(8,back),d>0&&!p.trails[trailKey(8,d-1)]?.won])
  dialog(r,'<p>'+letters[tz()][0]+'</p><p>'+bells()+'/6 island bells · Rich material deposits</p>',[...opts,['Back',back]])
}
function islandRival(){
  const hidden=trip().i===9
  return {name:hidden?'The Seventh Voice':isleLords[tz()],trait:hidden?'Tempest':['Ruin','Hollow','Vengeful','Frost','Bloodbound','Tempest'][zone],
    form:hidden?5:(zone+3)%6,moves:hidden?['orbit','blink','rain','rush']:[
      ['rush','nova','fan','lance'],['rain','orbit','blink','fan'],['rush','sweep','lance','rush'],
      ['blink','rain','lance','orbit'],['lance','nova','sweep','fan'],['orbit','fan','blink','nova']][tz()]}
}
function seventhVoice(a,power){
  const n=6+a.phase*2
  for(let i=0;i<n;i++){
    let t=i*2*Math.PI/n+a.step*.6,r=55+12*a.phase,delay=a.wind+.32+i*.065
    zones.push({x:p.x+r*Math.cos(t),y:p.y+r*Math.sin(t),r:26,t:delay,max:delay,power:power*.75})
    if(typeof tagAttack==='function')tagAttack(zones.at(-1),a)
  }
}
function islandArt(){
  if(!isles())return
  const R=seed(pathSeed()+81)
  for(let i=0;i<12000;i++){
    let x=R()*size,y=R()*size
    if(!walk(x,y))rect(x,y,4+R()*22,1,accent+'32')
  }
  for(const a of nodes){
    let {x,y}=a
    for(let i=0;i<8;i++){
      let t=i*.7854,u=x+48*Math.cos(t),v=y+48*Math.sin(t)
      poly(accent+'85',u-4,v,u,v-6,u+4,v,u,v+5)
    }
  }
}


roadNames.forEach((names,z)=>names.push(islands[z],'The Soundless Sea'))
function newCharacter(){
  for(let i=1;i<=slotCount;i++){
    try{if(!readSlot(i))return createHero(false,i,()=>show('home'))}catch{}
  }
  dialog('All slots occupied','<p>Export a backup before clearing a slot for a new character.</p>',[['Saves',()=>saveMenu(()=>show('home'))],['Back',()=>show('home')]])
}
$('newHero').onclick=newCharacter
// A new installation opens straight into appearance selection. Cancel reveals title and imports.
try{
  if(!saved&&canSave&&Array.from({length:slotCount},(_,i)=>readSlot(i+1)).every(x=>!x))createHero()
}catch{}

