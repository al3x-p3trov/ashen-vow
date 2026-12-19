// Independent stories. The three travellers move through the realms in parallel.
const travellers=[
  ['Ada the ferrier','#62ded9',[
    ['Smoke Landing','The Charred Boatman','A little boat came down on the ash this morning. My brother’s boots were inside.','You find an oar carved with a tide table. The first flood was scheduled.'],
    ['Mooring Nine','Diver of Knots','He tied his knots the wrong way round. I have seen one of them beneath the abbey.','A rope leads inland. Tiny green shoots are growing out of the hemp.'],
    ['The Green Current','River of Teeth','A river under the roots carries every boat that went missing. I will follow by ear.','The boats are empty. Each has a coin beneath the seat and an address scratched into the wood.'],
    ['The Still Canal','The Prow Figure','This address is a reflection. Tell the woman on the prow that I have come for my brother.','For one moment you see him on the far bank, waving you away from the iron bridge.'],
    ['The Iron Ferry','The Bridge Collector','I have enough coins to buy the crossing back. I have none to spare for the collector.','The gate opens. The dead have been queuing here for a century, too polite to pass the turnstile.'],
    ['The Other Bank','The Toll Without End','He is the last in line. Hold the gate while I help him across.','She returns alone, smiling. Around her wrist is a knot tied the wrong way round.']
  ]],
  ['Ivo the surveyor','#f0af58',[
    ['The Missing Acre','Post Driver','My house has vanished from the survey. Help me pull up the boundary stones.','A child’s height marks remain on one of the stones. The last line is dated tomorrow.'],
    ['The Sunken Mile','The Measuring Man','There is a mile between two steps on the abbey stairs. I think my front door is there.','One mile of wet footprints ends before a sapling in a bucket.'],
    ['Cartographer’s Wood','The Compass Wolf','The trees here walk on foggy nights. Catch the one carrying my window.','The glass still holds a kitchen, three chairs and a half-finished game.'],
    ['The Folded Street','Corner of Noon','On the old map I can put my finger through the fold. A dog licks it from below.','A tiny brass key is taped beneath the paper. The writing on it says Evening.'],
    ['Plumb House','The Line of Lead','The foundry has built a scale model of every lost place. Mine needs a door.','Inside the model is another surveyor, pointing to an empty space in the sky.'],
    ['An Acre of Stars','The Boundary King','Our acre went up instead of down. Climb with me one last time.','He draws a square around the house. The dog runs straight through the line and knocks him over.']
  ]],
  ['Rue the fiddler','#d795f5',[
    ['String Alley','The Bow Thief','A tune climbed out of my fiddle and went to work in the gaol. Ask it to come home.','The gaoler had been paying it in pennies. One penny hums in your palm.'],
    ['The Brass Throat','The Choir of One','That coin knows the second verse. Put it in the mouth of the brass fish.','A melody drips from the fish. Above it you hear the rustle of a forest.'],
    ['Singing Bramble','The Needle Bird','Every thorn holds a different note. The bird took the one I need.','The bird drops a silver needle and a scrap of music written backwards.'],
    ['The Wrong Echo','The Backward Dancer','I have to play the song from the end. Keep the dancers off my toes.','The dance runs in reverse. A scar lifts from Rue’s hand like a thread.'],
    ['The Strike Choir','Hammer Cantor','The workers have put words to our song. They plan to sing it all the way out.','One by one the hammers go quiet. The workers take the long road to the stars.'],
    ['Encore at Midnight','The Last Listener','My sister used to clap in all the wrong places. I can hear her now.','The song ends. An extra pair of hands applauds a second too early. Rue bows twice.']
  ]]
]
const meetingRooms=[[16,8,3],[15,11,4],[18,6,9],[10,13,1],[19,5,8],[11,3,14]]
const fellowId=(i,z=zone)=>z*3+i
const met=i=>p.allies.includes(fellowId(i))
const errandOpen=(i,z=zone)=>!z||!!p.trails[trackKey(10+i,1,z-1)]?.won
const errandStory=(i,z=zone)=>travellers[i][2][z]
const meeting=i=>offsetAt(meetingRooms[zone][i],i===0?45:i===1?-45:0,i===2?-46:0)
function nearbyTraveller(){
  if(trip())return -1
  for(let i=0;i<3;i++)if(D(p,meeting(i))<39)return i
  return -1
}
function talk(i,back=play){
  const [name]=travellers[i],[place,boss,ask,thanks]=errandStory(i),done=cleared(i+10)
  if(!met(i)){p.allies.push(fellowId(i));tone(530,.5);save()}
  let route=errandOpen(i),opts=[]
  if(route){
    let d=progressOf(10+i)
    opts.push([d===1?'Continue · '+place:done?'Visit '+place:'Go to '+place,()=>goTrail(10+i,Math.min(1,d))])
    if(d===1)opts.push(['Return to entrance',()=>goTrail(10+i,0)])
  }
  let clue=route?done?'Journey complete.':place+' · Two floors · A dangerous hunt.':'Finish '+errandStory(i,zone-1)[0]+' in '+realms[zone-1][0]+' first.'
  dialog(name,'<p>“'+(done?thanks:ask)+'”</p><p>'+clue+'</p>',[...opts,['Back',back]])
}
function companions(back){
  let rows=travellers.map(([name],i)=>[
    met(i)?(cleared(i+10)?'✓ ':'')+name:'Unknown traveller',()=>talk(i,()=>companions(back)),!met(i)])
  dialog('Fellow travellers','<p>Look for lanterns in the realm. Speak to their keepers to chart new roads.</p><p>'+p.allies.length+'/18 meetings</p>',[...rows,['Back',back]])
}
function errandBoss(){
  const n=trip().i-10,R=seed(planSeed()+971),pick=a=>a[Math.floor(R()*a.length)]
  const school=schools[(n+zone*2)%6],moves=school.slice(1)
  moves[1]=pick(['chime','crown','briar','cross','quake','ember','spiral','ebb'])
  return {name:errandStory(n)[1],form:Math.floor(R()*6),trait:pick(schools)[0],moves}
}
function drawTravellers(){
  for(let i=0;i<3;i++){
    let {x,y}=meeting(i)
    if(Math.abs(x-p.x)>W/2+40||Math.abs(y-p.y)>185)continue
    let [name,c]=travellers[i]
    shadow(x,y,13)
    glow(x+13,y-21,23,c+'60')
    poly('#171522',x-11,y,x-5,y-25,x+6,y-23,x+11,y)
    poly(c,x-9,y-2,x-6,y-19,x+2,y-14,x-3,y-6)
    disk(x,y-23,7,'#2b1d22')
    poly(c,x-9,y-20,x,y-34,x+8,y-22,x+1,y-26)
    rect(x+1,y-23,4,2,'#ffdea3')
    rect(x+10,y-35,2,35,'#c89a64');rect(x+10,y-32,8,2,'#c89a64')
    rect(x+14,y-29,3,8,c);rect(x+14,y-27,3,4,'#ffffcb')
    if(i===1)rect(x-9,y-27,18,3,'#cf9051')
    if(i===2){disk(x+4,y-8,5,'#aa582f');rect(x+4,y-18,2,13,'#ecb96f')}
    label(met(i)?name:'✧',x,y-41,met(i)?10:16,c)
  }
}
function markTravellers(mark){
  for(let i=0;i<3;i++)if(met(i))mark(meeting(i),travellers[i][1],'✧',19)
}
roadNames.forEach((names,z)=>names.push(...travellers.map(t=>t[2][z][0])))

// Append-only IDs keep previously earned medals stable.
const finishedHunts=z=>Array.from({length:6},(_,j)=>!!p.trails[trackKey(j+2,1,z)]?.won).every(Boolean)
const chapterCount=chronicle.flat().reduce((n,row)=>n+row.length,0)
const storyFloors=chapterCount*3
milestones.push(
 ['First testimony','Clear any chapter of a story road.',()=>Object.keys(p.trails).some(k=>/^[0-5]-[01]-2$/.test(k)&&p.trails[k].won)],
 ['The long road','Complete every location on both story roads in every realm.',()=>storyCount()===storyFloors],
 ['Ink under the door','Find a cream-coloured recording in the middle location of any chapter.',()=>p.readings.length>=1],
 ['Half a chorus','Read 27 recordings. Look for the paper symbol on the map.',()=>p.readings.length>=27],
 ['All our voices','Find all 54 recordings in the second location of each chapter.',()=>p.readings.length>=chapterCount],
 ['A light in the window','Speak to a lantern bearer in the open realm.',()=>p.allies.length>0],
 ['Old friends','Meet every traveller in all six realms. Look away from the northern rings.',()=>p.allies.length>=18],
 ...travellers.map(([name],i)=>[name,'Follow '+name.split(' ')[0]+' from the Ashlands to Nightspire. Start '+['west of the first flame','in the northeast quarter','one room east of the northern flame'][i]+'.',()=>!!p.trails[trackKey(i+10,1,5)]?.won]),
 ['A second wardrobe','Collect 12 different weapons. Search blue drops and the workshop.',()=>p.owned[0].length>=12],
 ['At the end of the rack','Collect all 24 weapons. Search the fourth floor of each story road and follow the six black seals.',()=>p.owned[0].length===24],
 ['Every answer','Find all shields and spells in realm treasure and enemy drops.',()=>p.owned[1].length>=3&&p.owned[2].length>=3],
 ['A smith’s company','Forge three different weapons to +8.',()=>p.up.filter(v=>v>=8).length>=3],
 ['A fine exchange','Refine all six bundles on the final workshop page.',()=>material.every((_,i)=>crafted(i+42))],
 ['Roadside tokens','Craft every charm on the seventh workshop page.',()=>p.trophies.length>=6&&material.every((_,i)=>p.trophies.includes(i+8))],
 ['Keepsakes','Collect all fourteen charms from hunts and crafting.',()=>p.trophies.length===14],
 ['Embers in the dark','Light 50 flames inside roads, islands and side stories.',()=>Object.values(p.trails).reduce((n,r)=>n+r.lit.length,0)>=50],
 ['Caravan','Gather 3,000 crafting materials. Islands have rich deposits.',()=>p.gathered>=3000],
 ['Steel and spirit','Defeat 500 enemies as one character.',()=>p.defeated>=500],
 ['Weather the host','Defeat 3,000 enemies as one character.',()=>p.defeated>=3000],
 ...realms.map(([n],z)=>['Hunter of '+n,'Complete all six optional hunts in '+n+'. Each of the first three opens another.',()=>finishedHunts(z)]),
 ['A second sunrise','Complete both story roads in Nightspire, including any chapters added since your first journey.',()=>[0,1].every(i=>progressOf(i,5)===depths(i,5))],
 ['Among the ruins','Open twelve lost caches. Check side rooms for brass boxes.',()=>p.chests>=12],
 ['Hidden wealth','Open a hundred lost caches across any roads or realms.',()=>p.chests>=100]
)
