// Three named places, a chapter boss, its school, a lead and a field recording.
// Reading a recording is optional. The road can always be followed from the atlas.
const chronicle=[
[
[
['Bread Street','Gallows Cistern','Flour Court','The Ash Collector',0,
 'The baker is alive. Trace the white handprints from his shop to the gaol.',
 'When the bells rang I had my arms in the dough. You can still see where the loaf rose around my wrists.'],
['Barley Exchange','The Scalding Walk','Debtors’ Hall','Ninepence',4,
 'A bailiff carried the prisoners through the market. Break his levy and find the van.',
 'Rent paid in full. Hearth tax paid in full. There is a final column where our landlord has entered the names of our children.'],
['Smugglers’ Stair','Banquet of Crows','The Last Oven','Mother of Coals',2,
 'A loaf arrives warm at every execution. Follow its scent into the furnace.',
 'I learned the names of the condemned by counting the cuts in each crust. The smallest loaf had seven.']
],
[
['Salt Quay','Ink Reservoir','The Dry Stacks','Linnet of the Quill',3,
 'Find the ledger of those sold to the pyre. Start where the ink carts vanished.',
 'The clerk is counting ships that never sailed. Their manifests are written in my hand. I have never been to sea.'],
['Silent Bindery','Index of Bones','The White Desk','The Eraser',1,
 'The last page was cut loose. Recover its impression from the clerk’s desk.',
 'My brother knew how to read by touch. He said the empty page was screaming.'],
['Witness Row','Lye Gardens','Chamber of Stamps','Red Notary Vaust',5,
 'The notary kept a second book for the palace. Take his seal and open it.',
 'Three people witnessed the contract. One held the candle. One held the pen. One had to stand on a chair to reach the table.']
]
],[
[
['Reed Embassy','Cloister of Silt','The Low Dock','Skiffbreaker',1,
 'A novice is trapped beneath the abbey. A wrecked skiff marks the old entrance.',
 'We placed our shoes beside the steps to keep them dry. In the morning the tide had arranged them in pairs.'],
['Tallow Marsh','Reliquary Shoals','The Eel Bridge','The Candle Diver',2,
 'Follow the votive lights. Their wicks point into the current.',
 'Oil burns beneath the water here. Long after the last boat sank, the little fires kept going home.'],
['The Undertow','Court of Anchors','Brackish Cells','The Chain Saint',4,
 'The chain runs from every drowned cell to one iron wrist. Cut it.',
 'The saint weighs each forgotten promise against a stone. The stones are winning.'],
['Sedge Nursery','Pillars of Foam','The Air Pocket','Warden of Breath',0,
 'A child knocks inside a pocket of air. The keeper will hear you coming.',
 'When I ran out of songs I learned to knock. After a while the wall knocked back.']
],
[
['Driftwood Steps','Whale Flutes','The Sounding Well','Chanter Ull',5,
 'Track the impossible low note that holds the abbey under water.',
 'It is easy to mistake the sound of the world turning for the sound of a door being locked.'],
['Rain Harness','Gutter Palace','Copper Lungs','The Breather',4,
 'The organ inhales from the roofs. Follow the downpipes to its bellows.',
 'For every breath the pipes take, somebody on the shore forgets a word. We have lost the word for blue.'],
['Cradle Canal','Veil of Shells','Choir Balcony','Mouth of Many',3,
 'The choristers have forgotten their own voices. Break the spell over the balcony.',
 'All one hundred of us remember the same birthday. None of us remembers the name on the cake.'],
['Singing Pilings','Pearl Vestry','The Broken Pedal','Deacon of Teeth',1,
 'There is a brass lock beneath the last pedal. Break its keeper’s grip.',
 'When the girl refused to sing, they built a machine that would sing in her place.']
]
],[
[
['The Green Gate','Sap Trenches','Huntsman’s Rise','The Horned Scout',2,
 'Follow the trail of metal filings into the oldest part of the wood.',
 'A strange crop grows behind the ironmonger’s house. On windy days the whole garden rings.'],
['Tanner’s Pool','The Hanging Mile','Gallows Bower','Spinner Hess',5,
 'The bellmaker’s apron hangs in a web. Find the road underneath it.',
 'The web holds the shapes of everything it has ever caught. At dawn the empty shapes begin to struggle.'],
['Oak Tribunal','The Sap Court','Petitioners’ Pit','Magistrate Moss',0,
 'The trees have put a human voice on trial. Reach the court before the verdict.',
 'The prisoner asked to hear the charge. The tree put out a single leaf. We waited a year for it to turn.'],
['Iron Orchard','Buried Belfry','The Root Gallows','Graftmaster Rell',4,
 'Roots bind the bellmaker to a copper trunk. Bring him down alive.',
 'Each year the roots take another piece of me. This autumn I tasted rain through the soles of my feet.']
],
[
['Pollen Gate','The Hive Road','Swarm Throne','The Empty Queen',3,
 'Bees from the first briar still carry its pollen. Follow the returning swarm.',
 'I saw a crown cross the valley without a head beneath it. Thousands of little wings held it aloft.'],
['Rose Sepulchre','The Mulch Pits','Thorn Reliquary','Old Redcap',2,
 'The first gardener was buried with her tools. Open her grave.',
 'I pruned the rose as the king ordered. It flowered again inside his pillow.'],
['Bloodroot Ford','Widows’ Coppice','The Red Canopy','Silkfoot',1,
 'The pollen sticks to a thread of blood. Trace the thread to the upper branches.',
 'The trees drink from the same vein. When the youngest was cut the oldest bled for a week.'],
['Sleeper’s Dell','Vault of Husks','The Heartwood','Child of Winter',5,
 'One seed still dreams beneath the frost. Reach it before the sun comes up.',
 'A small voice behind the bark asked me if it was safe to go outside. I said I would check.']
]
],[
[
['Scholar’s Sink','Lantern Lecture','Slate Amphitheatre','The Tutor',3,
 'A pupil saw daylight in a windowless classroom. Find the seat he left empty.',
 'Every desk faces west. Every child draws the same sun in the same eastern sky.'],
['The Light Well','Mercury Pipes','Aperture Nine','Lenskeeper Sol',5,
 'Follow a beam of warm light through the school’s blue foundations.',
 'I covered the hole with my thumb. Somewhere a little girl said my name.'],
['Chalk Passage','School of Dust','The Erased Wing','The Unwritten',0,
 'An entire wing has been rubbed from the plan. Follow the chalk dust.',
 'The names have gone from the roll. When I call the numbers, every seat answers.'],
['Pendulum Hall','Second Stair','The Still Minute','Pendulum Guard',4,
 'A single minute repeats at the top of the stair. Free the trapped class.',
 'On the first day I broke my pencil. On the fifth thousandth I caught it before it fell.'],
['Sleeping Quadrant','Reversed Vault','The Dawn Cell','False Sunrise',1,
 'The pupil waits behind a counterfeit dawn. Pass through the mirror.',
 'I kept making marks on the wall for each sunrise. The wall is gone. I am still making marks.']
],
[
['False Courtyard','Crystal Laundry','The Rinse','Washer of Faces',1,
 'The mill washes memories out of glass. Recover the first discarded face.',
 'My face looked relieved to see me go. The woman in the next basin waved.'],
['Split Arcade','The Twin Kilns','Mirrorworks','The Second Smith',4,
 'Two kilns make the same mirror. Find the smith on the colder side.',
 'She pressed her palm to the glass. Before she moved, the print on my side began to fade.'],
['Missing Library','Night Catalogue','Aisle Zero','Keeper of Blanks',0,
 'A book without a title holds the princess’s first words.',
 'The first thing she said was “again”. Nobody could remember what had happened before.'],
['The Orchard Room','Painted River','The Paper Boat','Admiral of Glass',2,
 'Her last summer lies folded in a paper boat. Follow the painted water.',
 'Father made a fleet for me out of his old orders. I watched the war go over the waterfall.'],
['Forgotten Stair','Quartz Mill','The White Wheel','The Recall Witch',3,
 'Stop the mill before it grinds the princess’s name to dust.',
 'I remember why I was running now. Someone was waiting for me on the other side of the door.']
]
],[
[
['Red Ore Camp','Foremen’s Walk','Company Square','Tithe Captain',4,
 'The last smith was taken at shift change. Find the overseer’s tally.',
 'The factory owes me twelve fingers. They keep assuring me they are on order.'],
['Scrap Cloister','Slag Parade','Broken Banner','The Riveter',0,
 'A trail of ceremonial nails leads to a decommissioned regiment.',
 'We marched all winter to a battlefield no longer there. In spring they melted our swords into a gate.'],
['Brake House','Oil Trench','Wheel of Chains','Hundredweight',1,
 'Follow the main chain and jam the wheel that pulls it taut.',
 'Our wrists are free while the wheel turns. We only get to hold hands when it stops.'],
['Furnace Choir','Ward of Sparks','Ash Quarters','The Bellows Twins',2,
 'Find the worker who still knows the smith’s name.',
 'He gave every apprentice a piece of the sky to practice on. Mine is still warm.'],
['Brass Causeway','Vault of Nails','The Sky Anvil','Smith of Shackles',5,
 'Split the irons beneath the sky anvil. The last smith has one blow left.',
 'When we drove the nail in, the sun shook like a portrait on a nursery wall.']
],
[
['Brass Market','The Counterweight','Clock Toll','The Tax of Hours',3,
 'The executioner moves at the stroke of the hour. Steal a minute from the tax house.',
 'They took my Sunday afternoons. I only noticed when the apple tree was bare.'],
['Watchmaker Row','The Solder Baths','Escapement','Minute Hand',4,
 'A watchmaker hid the release beneath a bath of molten tin.',
 'I made one clock that could stop. The king put it beside his daughter’s bed.'],
['Vault of Names','Numbered Graves','Iron Calendar','The Date Keeper',5,
 'The next sentence is dated yesterday. Find out who changed the calendar.',
 'No one is born here anymore. The birthdays keep coming anyway.'],
['Hollow Dial','The Toothworks','Ratchet Bridge','The Brass Hound',2,
 'There is a missing tooth on the great wheel. Follow the tracks across the bridge.',
 'The hound brings back anything I throw into the pit. Today it brought me a ball I lost when I was six.'],
['Midnight Drill','The Silent Cog','The Final Stroke','Keeper of Twelve',0,
 'Sever the line between the clock and the executioner’s axe.',
 'When the clock falls quiet, count your own heartbeats. Those are yours to keep.']
]
],[
[
['Border of Sleep','Somnolent Ward','The Empty Bed','The Night Nurse',2,
 'The last keeper of morning left a line of candles on the ward. Follow it.',
 'At midnight all the sleepers turn towards the bed by the window. No one has slept there for years.'],
['The Low Stars','Glass Planetarium','The Little Orbit','Comet Eater',5,
 'The candles are spent. Borrow light from the smallest star.',
 'Put your ear to a fallen star and you can hear the sea it was guiding you to.'],
['Wick Prison','The Black Lantern','Tallow Court','The Snuffer',0,
 'Carry the spark through the old prison. Its keeper hates even the smell of smoke.',
 'If you are afraid of the dark, hide this note in your sleeve. There is a little daylight folded inside.'],
['Gate of Birds','The Unlit Roost','The Last Feather','The Crow Regent',1,
 'The birds remember morning. Open the cages over the tower.',
 'The first thing the bird did was sing. The second was to look down into the cage for its shadow.'],
['The Hidden Road','Wax Stair','Blind Gallery','The Eye Thief',3,
 'Someone has stolen the keeper’s eyes. Recover what the thief remembers.',
 'Two small suns rolled away beneath the door. They came to rest against a pair of small blue shoes.'],
['Mourning Bell','The Black Ribbon','Waking Tower','Lord of the Vigil',4,
 'Ring the tower bell and wake the keeper at its foot.',
 'I knew the sun had risen because all the stones began to smell like rain.']
],
[
['Astronomer’s Steps','Bronze Orbits','The Lost Meridian','The Surveyor',4,
 'Find where the astronomer drew a second horizon through the palace.',
 'The maps are correct. It is the kingdom that has moved.'],
['The Blue Door','Windows of Dust','Star Nursery','The Doll King',3,
 'The small blue door opens onto a nursery. Search for the princess’s telescope.',
 'She taught the dolls to stand when she entered. When she left, they sat down and cried.'],
['The Lens Road','The Frost Mirror','Moonlit Archive','Pale Librarian',1,
 'Six diagrams explain how the sun was hidden. Take them from the lunar archive.',
 'A mirror cannot hide a star. Six mirrors can make it believe it has gone out.'],
['The Garden Sky','The Star Forge','The Brass Flower','The Last Gardener',0,
 'A brass flower turns to face the missing dawn. Free its stem.',
 'The flower opened for one night in a hundred years. My mother left a chair here so I could see.'],
['Mourning Track','The King’s Walk','The Shadow Seat','The Smaller Shadow',2,
 'Follow the king’s shadow to the observatory. A second shadow walks beside it.',
 'I was not trying to run away. I wanted him to come with me.'],
['Dawn Mechanism','The Lantern Sea','The Open Eye','Father of Night',5,
 'Turn the final lens towards home. The one who made the night is waiting.',
 'Light falls through the little telescope. A kitchen table. A loaf of bread. A floury hand held out to catch mine.']
]
]]
const schools=[
  ['Ruin','sweep','ember','rush','nova'],
  ['Tempest','fan','chime','lance','ebb'],
  ['Vengeful','blink','cut','briar','rush'],
  ['Hollow','cross','snipe','orbit','blink'],
  ['Bloodbound','quake','lance','mortar','sweep'],
  ['Frost','spiral','crown','rush','rain']
]
const volumes=(i,z=zone)=>chronicle[realmTheme[z]??z][i].length
// Story castles have two floors: the Courtyard & Archive (every chapter's recording on a
// lectern in its side gallery) and the Inner Keep, where the last chapter's keeper waits.
const legacyDepths=(i,z=zone)=>volumes(i,z)*3
const chapterNo=()=>isStory()?(trip().d?volumes(trip().i)-1:0):Math.floor(trip().d/3)
const storyFloorName=(d,i=trip().i)=>d?chronicle[tz()][i].at(-1)[2]:chronicle[tz()][i][0][0]
const chapter=()=>chronicle[tz()][trip().i][chapterNo()]
const isStory=()=>!!trip()&&trip().i<2
const isErrand=()=>!!trip()&&trip().i>=10
const expedition=()=>!!trip()&&current()?.weave===1
const hasBoss=()=>finalDepth()
const trackKey=(i,d,z=zone)=>z+'-'+i+'-'+d
function storyBoss(){
  const c=chapter(),school=schools[c[4]],R=seed(pathSeed()+1069)
  let moves=school.slice(1),form=(zone+chapterNo()+trip().i*3)%6
  if(chapterNo()===volumes(trip().i)-1)form=tz()
  if(chapterNo()>0)moves.splice(2,0,moves.splice(Math.floor(R()*2),1)[0])
  // The keeper gains one more move for its last phase.
  const extra=['nova','orbit','rain','sweep'].find(m=>!moves.includes(m))
  if(extra)moves.push(extra)
  return {name:c[3],form,moves,trait:school[0]}
}
function bookTitle(){
  return isStory()?storyFloorName(trip().d):roadNames[tz()][trip().i]
}
function migrateBooks(){
  if(!p.books){
    // Completed pre-expansion roads continue to open the ruler. New chapters remain playable.
    p.honours=[]
    for(let z=0;z<6;z++)for(let i=0;i<2;i++)if(p.trails[trackKey(i,2,z)]?.won)p.honours.push(2*z+i)
    p.books=1
  }
  // Outer castles share their theme realm's recordings; older saves could hold out-of-range ids.
  p.readings=[...new Set((p.readings||[]).map(id=>readingId(Math.floor(id/12),0,id%12)))];p.seconds??=0;p.deaths??=0;p.defeated??=0;p.allies??=[]
  p.honours??=[];p.footsteps??=[];p.survivors??=[]
  migrateCastles()
}
// Saves from before the two-floor castles: progress maps onto the new floors, every chapter
// already played keeps its recording, and a hero standing inside an old floor steps outside.
function migrateCastles(){
  if(p.castles===2)return
  for(let z=0;z<crownRealms;z++)for(let i=0;i<2;i++){
    const n=legacyDepths(i,z),key=d=>trackKey(i,d,z)
    let reached=0
    while(reached<n&&p.trails[key(reached)]?.won)reached++
    for(let c=0;c<volumes(i,z);c++){
      const id=readingId(z,i,c)
      if([0,1,2].some(k=>p.trails[key(c*3+k)]?.won)&&!p.readings.includes(id))p.readings.push(id)
    }
    for(let d=1;d<n;d++)delete p.trails[key(d)]
    if(reached>=n)p.trails[key(1)]={...region(),items:[],marks:[],weave:1,won:true}
  }
  if(p.trip&&p.trip.i<2&&p.trip.d>0){
    p.trip=null;fire=p.returnFire||0;enemies=[]
    if(p.returnSite&&p.returnSite.zone===zone)Object.assign(p,{x:p.returnSite.x,y:p.returnSite.y})
    p.returnSite=null
  }
  p.castles=2
}
function progressOf(i,z=zone){
  let d=0
  while(d<depths(i,z)&&p.trails[trackKey(i,d,z)]?.won)d++
  return d
}
function storyCount(){
  let total=0
  for(let z=0;z<crownRealms;z++)for(let i=0;i<2;i++)total+=progressOf(i,z)
  return total
}
function roadChapters(i,back,tab=0){
  const progress=progressOf(i),n=volumes(i),done=progress>=2,entries=chronicle[tz()][i]
  const floors=[storyFloorName(0,i)+' · Courtyard & Archive',storyFloorName(1,i)+' · The Inner Keep']
  const heard=entries.map((e,c)=>(p.readings.includes(readingId(zone,i,c))?'▤ ':'◇ ')+e[0]).join('<br>')
  dialog(roadNames[tz()][i]+' · '+Math.min(progress,2)+'/2',
    '<p class="lead">'+(done?testimonies[tz()][i]:entries[progress?n-1:0][5])+'</p><div id="stages"></div>'+
    '<p class="kit">Recordings in the archive gallery · '+entries.filter((e,c)=>p.readings.includes(readingId(zone,i,c))).length+'/'+n+'<br>'+heard+'</p>'+
    '<p>'+(done?'Castle cleared':'Find the castle in the realm to enter.')+'</p>',
    [['Back',()=>routeBoard(back,tab)]])
  floors.forEach((label,d)=>{
    const b=document.createElement('button')
    b.textContent=(d<progress?'✓ ':d>progress?'◇ ':'▶ ')+label;b.disabled=d>progress
    b.onclick=()=>markSite(i,()=>roadChapters(i,back,tab));$('stages').append(b)
  })
}
function readingId(z,i,c){return tz(z)*12+i*6+c}
function recordedPage(id){
  const z=tz(Math.floor(id/12)),i=Math.floor(id%12/6),c=id%6,entry=chronicle[z][i][c]
  return [entry[2],entry[6],roadNames[z][i]+' · '+realms[z][0]]
}
function duration(n){
  let m=Math.floor(n/60)
  return Math.floor(m/60)+'h '+String(m%60).padStart(2,'0')+'m'
}
