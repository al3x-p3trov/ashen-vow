// The Cinder Covenant & The Unborn Dawn (full mythos bible lives in tome.js):
// · The First Kiln (the Pale Sun): old order where every wick burned down to feed a new dawn.
// · Vesper, the Hollow Star: parasite of stasis and grief; bound six stolen daylight crowns.
// · The Silt-Choir: Queen Mireille's root-sea order that hid Isolde below the eclipse.
// · The First Witness: Aurelian's discarded mortal half, signing the margins as the archivist.
//
// One story across every note. Each page found in the realms is part of the same account,
// gathered by the king's archivist, and it ends where the main road ends. Pages also carry
// the only hints to the hidden places in the land.
const noteThread=[
  'The archivist adds in the margin: the child wore the face of the king\'s daughter.',
  'Archivist: the seam is real. I have walked through it. The court beyond still keeps the old hours.',
  'Archivist: the seed came from the first flame, the one the king lit the night the sun went out.',
  'Archivist: the Regent was the first to bend the knee. He was also the first to forget why.',
  'Archivist: the abbess sang for the king\'s daughter at her naming. She is singing the same hymn now.',
  'Archivist: the thing in the grave was a royal guard. It still waits for an order that never came.',
  'Archivist: there were three bells. The king had two of them melted down for crowns.',
  'Archivist: the brother who planted the thorn was the king\'s gardener. The sister was the daughter\'s nurse.',
  'Archivist: the woman with antlers is the queen as the children remember her. The six circles are her sons.',
  'Archivist: the briars obey no crown. They grew from the queen\'s grave.',
  'Archivist: the hollow eye is my own mark. I left it so the next archivist would know where I had been.',
  'Archivist: the instruments were the daughter\'s. She played them in the tower to make the night pass faster.',
  'Archivist: every mirror in the palace was turned to the wall. The king could not bear to see her in them.',
  'Archivist: the seventh crown was cast for the daughter. She never wore it.',
  'Archivist: the west road leads to the place where she was last seen. The soldiers will not go.',
  'Archivist: the oracle saw the dawn coming. The king ordered the dawn forbidden.',
  'Archivist: the executioner was the daughter\'s tutor. The king emptied him for teaching her about the sea.',
  'Archivist: the exiles are not rebels. They are the teachers who told the daughter the truth about the night.',
  'Archivist: the forge burns with the same flame as the first fire. It remembers her name.',
  'Archivist: the mutineers wanted morning. They did not know the morning had been locked away.',
  'Archivist: the stars stopped because the king commanded time to wait for her return.',
  'Archivist: the tune unlocks the eclipse. The king sang it so the night would never end.',
  'Archivist: the seventh seat is hers. The six are her brothers, who chose exile over the endless night.',
  'Archivist, last entry: she was never inside the house. The king has been guarding an empty room. Someone must wake him.'
]
// The account as a whole, told in four parts as more pages are found.
const chronicleParts=[
  [6,'The Long Night','A king put out the sun. Every page so far speaks of a child, a crown and a flame that has burned since that night.'],
  [12,'The Daughter','The pages agree: the king had a daughter. When she was gone, he made the night last forever so that she might still come home.'],
  [18,'The Locked Morning','Her teachers, brothers and servants were exiled or emptied for telling the truth. The morning itself was locked away behind the eclipse.'],
  [24,'The Empty Room','The last page is a letter. She was never where he believed her to be. The night has been kept for no one.']
]
function notePage(id){
  const thread=noteThread[id]?'<p class="kit">'+noteThread[id]+'</p>':''
  return thread+(typeof noteWhisper==='function'?noteWhisper(id):'')+'<p>Page '+(id+1)+' of '+chapters.length+' · The archivist\'s account</p>'
}
function chronicleSummary(){
  const n=(p.notes||[]).length,parts=chronicleParts.filter(([k])=>n>=k)
  if(!parts.length)return '<p>The archivist\'s account · '+n+'/'+chapters.length+' pages. Gather more to understand it.</p>'
  return parts.map(([,t,s])=>'<p><b>'+t+'</b> · '+s+'</p>').join('')+'<p>'+n+'/'+chapters.length+' pages</p>'
}
