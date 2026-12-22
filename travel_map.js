// Fast travel lives on the map itself: tap a lit flame on the realm map, or tap a land on the
// world map and pick one of its flames by name. Every warp costs a few runes.
const flameNames=['Wayfarer’s Flame','Hearth of Exiles','Last Vigil']
const canWarp=()=>!sanctuaryReturn&&!duelActive()&&!activeBoss()
const shortOfRunes=()=>!trip()&&p.runes<warpFee
function warpNote(){
  if(sanctuaryReturn)return 'Leave Sanctuary to warp.'
  if(!canWarp())return 'You cannot warp during this fight.'
  if(trip())return 'Warping rests your hero and resets foes.'
  return (shortOfRunes()?'<b class="short">Not enough runes</b> · ':'')+'Warp '+warpFee+' ◆ · You have '+p.runes+' ◆'
}
// The named flames of one land, as warp buttons.
function flameList(box,z){
  const lit=trip()?current().lit:realmRecord(z).lit
  const names=trip()?fires.map(f=>f.name):flameNames
  names.forEach((name,j)=>{
    const b=document.createElement('button'),known=lit.includes(j)
    b.className='flameRow';b.textContent=known?'♦ '+name:'♢ Undiscovered'
    b.disabled=!known||!canWarp()||shortOfRunes()
    b.onclick=()=>warp(z,j)
    box.append(b)
  })
  const note=document.createElement('p');note.className='warpNote';note.innerHTML=warpNote();box.append(note)
}
// The world map's side panel: which flames burn in the chosen land, and the way to ride there.
function landPanel(z){
  const box=$('landPanel'),path=z!==zone&&realmCell(z)&&realmCell(zone)?realmPath(zone,z):null
  box.innerHTML=''
  const head=document.createElement('strong');head.textContent=realmTitle(z);box.append(head)
  if(realmRecord(z).lit.length)flameList(box,z)
  else{const t=document.createElement('p');t.textContent='No flames lit here yet. '+(path||z===zone||!realmCell(zone)?'Light one on foot to warp here.':'The road here is still sealed.');box.append(t)}
  if(z!==zone&&realmCell(z)&&realmCell(zone)){
    const b=document.createElement('button');b.textContent=path?'➤ Ride there':'Road sealed';b.disabled=!path;b.className='flameRow'
    b.onclick=()=>{tone(380);plotRide(z)};box.append(b)
  }
}
function travel(back=level){worldMap(zone,back)}
