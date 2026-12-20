// First steps: the rune blessing, the hero's origin and four short cards of story.
const runeBoosts=[0,25,50,100]
const origins=[
  ['Kiln-hand','The memory: banking a fire that someone told you must never go out.'],
  ['Ferry orphan','The memory: a boat leaving, and no one waving.'],
  ['Lapsed squire','The memory: kneeling to swear, and not finishing the words.'],
  ['Unlettered scribe','The memory: copying a page you were not allowed to read.']]
const introCards=[
  'The sun stopped. Nobody alive remembers the last morning.',
  'Six crowns hold the night in place. Their keepers will not give them up.',
  'Those who die here do not stay dead. They only forget, a little more each time.',
  'You woke beside a cold flame with a name, a blade and one memory. Walk north.']
const runeBless=(n,boost=p?.runeBoost)=>Math.round(n*(1+(boost||0)/100))
const boostName=b=>b?'+'+b+'%':'Off'
const nextBoost=b=>runeBoosts[(runeBoosts.indexOf(b||0)+1)%runeBoosts.length]
function showIntro(then=play,i=0){
  const last=i===introCards.length-1
  dialog('The long night','<p>'+introCards[i]+'</p>'+(last?'<p><i>'+origins[p?.origin||0][1]+'</i></p>':''),
    last?[['Begin',then]]:[['Next',()=>showIntro(then,i+1)],['Skip',then]])
}
const skipIntro=()=>play()
function cardButton(text,fn){
  const b=document.createElement('button');b.textContent=text;b.onclick=()=>{tone(380);fn()}
  $('card').querySelector('.cardBody').append(b);return b
}
const onboardKeepsakeBase=keepsake
keepsake=function(){
  onboardKeepsakeBase()
  draft.runeBoost??=0
  cardButton('Rune blessing · '+boostName(draft.runeBoost),()=>{draft.runeBoost=nextBoost(draft.runeBoost);keepsake()})
  if(!draft.legacy)cardButton('Origin · '+origins[draft.origin||0][0],()=>{draft.origin=((draft.origin||0)+1)%origins.length;keepsake()})
  const note=document.createElement('p');note.textContent='Rune blessing: foes give more runes. Damage and health are unchanged.'
  $('card').querySelector('.cardBody').append(note)
}
const onboardCreateBase=createHero
createHero=function(...a){onboardCreateBase(...a);draft.runeBoost=0;draft.origin=0}
const onboardBeginBase=beginHero
beginHero=function(){
  const d=draft
  onboardBeginBase()
  if(!d||draft!==null)return
  p.runeBoost=d.runeBoost||0
  if(!d.legacy)p.origin=d.origin||0
  save()
  if(!d.legacy)showIntro()
}
// Runes earned by a kill are blessed; reclaimed runes, sales and caches are not.
const onboardHurtBase=hurt
hurt=function(a,...rest){
  const alive=a.hp>0,before=p.runes
  const out=onboardHurtBase(a,...rest)
  if(alive&&a.hp<=0&&p.runeBoost&&p.runes>before){
    const extra=runeBless(p.runes-before)-(p.runes-before)
    p.runes+=extra;notice+=' · blessing +'+extra
  }
  return out
}
const onboardSettingsBase=settingsMenu
settingsMenu=function(){
  onboardSettingsBase()
  cardButton('Rune blessing · '+boostName(p.runeBoost),()=>{p.runeBoost=nextBoost(p.runeBoost);save();settingsMenu()})
}
const onboardGuideBase=guide
guide=function(back,page=0){
  onboardGuideBase(back,page)
  cardButton('Introduction',()=>showIntro(back))
}
