// The item slot: throwables, pots and brews, with their own button.
// rule: spent = gone, salvage = a piece may drop for recrafting, vessel = the empty pot returns.
// cost: {g:[goods index,n], w:[wild index,n], r:runes}; scrap: the salvaged piece that replaces cost entry `swap`.
const itemDefs={
  knife:{name:'Throwing knife',rule:'salvage',cap:20,makes:3,book:0,cost:{g:[[0,1],[2,1]]},scrap:0,swap:0,note:'Quick and cheap. A blank may be left behind.'},
  darts:{name:'Bone darts',rule:'spent',cap:24,makes:4,book:0,cost:{g:[[3,1]]},note:'Three small darts at once.'},
  kukri:{name:'Kindling kukri',rule:'salvage',cap:12,makes:3,book:1,cost:{w:[[4,1]],g:[[1,1]]},scrap:1,swap:0,note:'Opens wounds. A spine may be left behind.'},
  hatchet:{name:'Roped hatchet',rule:'salvage',cap:8,makes:2,book:2,cost:{g:[[1,1],[0,2]]},scrap:2,swap:0,note:'Heavy. Shakes a foe’s stance.'},
  star:{name:'Glass star',rule:'spent',cap:3,makes:1,book:6,cost:{g:[[5,2],[7,1]],w:[[3,1]]},note:'Seeks its mark and passes through three.'},
  slumber:{name:'Slumber pot',rule:'vessel',book:3,cost:{w:[[6,2],[5,3]],g:[[5,2]],r:120},note:'A violet mist. What breathes it sleeps.'},
  pitch:{name:'Pitch-fire pot',rule:'vessel',book:2,cost:{g:[[7,2]],w:[[2,1]]},note:'Burning pitch that clings to the ground.'},
  rime:{name:'Rime pot',rule:'vessel',book:4,cost:{w:[[5,2],[1,1]]},note:'Frost in a single breath.'},
  lure:{name:'Bewitching pot',rule:'vessel',book:5,cost:{w:[[3,3],[6,1]]},note:'One lesser foe turns on its own.'},
  stew:{name:'Tortoise stew',rule:'spent',cap:5,makes:1,book:1,buff:45,cost:{w:[[2,1]],g:[[4,1]]},note:'Stamina returns 35% faster for 45 seconds.'},
  jerky:{name:'Beast jerky',rule:'spent',cap:5,makes:1,book:2,buff:40,cost:{w:[[0,2]]},note:'Weapons hit 15% harder for 40 seconds.'},
  bolus:{name:'Moss bolus',rule:'spent',cap:5,makes:1,book:4,buff:30,cost:{w:[[5,1]],g:[[4,1]]},note:'Take 12% less harm for 30 seconds.'},
  foot:{name:'Silver-fowl foot',rule:'spent',cap:3,makes:1,book:5,buff:60,cost:{w:[[1,2]],g:[[6,1]]},note:'Foes give up goods more often for 60 seconds.'}
}
const scrapNames=['Knife blank','Kukri spine','Haft']
let thrown=[],pieces=[],patches=[],itemHeld=null,itemHold=0,itemCycled=false
function prepareItems(){
  if(!p)return
  p.items??={};p.slot??='';p.vessels??=0;p.fieldBooks??=[];p.scrap??=[0,0,0]
}
const have=id=>p.items?.[id]||0
const knownItem=id=>!itemDefs[id].book||!!p.fieldBooks?.includes(itemDefs[id].book)
// Vessels hold one brew each.
const vesselsFull=()=>Object.keys(itemDefs).reduce((n,id)=>n+(itemDefs[id].rule==='vessel'?have(id):0),0)
function giveVessel(){
  prepareItems()
  if(p.vessels>=6){prepareSmithing();p.somber[Math.min(5,Math.floor(lvl()))]++;return 'A somber stone'}
  p.vessels++;return 'An empty vessel'
}
function giveBook(n){prepareItems();if(!p.fieldBooks.includes(n))p.fieldBooks.push(n);return 'Field book '+n}
function costList(id){
  const d=itemDefs[id],c=d.cost,list=[]
  for(const [i,n] of c.g||[])list.push({name:goodNames[i],n,pool:p.goods,i})
  for(const [i,n] of c.w||[])list.push({name:wildNames[i],n,pool:p.wild,i})
  if(d.scrap!==undefined&&p.scrap[d.scrap]){const s=list[d.swap];list[d.swap]={name:scrapNames[d.scrap],n:1,pool:p.scrap,i:d.scrap,was:s.name}}
  if(c.r)list.push({name:'runes',n:c.r,runes:true})
  return list
}
function canCraftItem(id){
  prepareItems();prepareGoods();prepareWild()
  const d=itemDefs[id]
  if(!knownItem(id))return false
  if(d.rule==='vessel'?vesselsFull()>=p.vessels:have(id)>=d.cap)return false
  return costList(id).every(c=>c.runes?p.runes>=c.n:c.pool[c.i]>=c.n)
}
function craftItem(id){
  if(!canCraftItem(id))return false
  const d=itemDefs[id]
  for(const c of costList(id))if(c.runes)p.runes-=c.n;else c.pool[c.i]-=c.n
  p.items[id]=d.rule==='vessel'?have(id)+1:Math.min(d.cap,have(id)+d.makes)
  if(!p.slot||!have(p.slot))p.slot=id
  save();return true
}
function brewMenu(back){
  prepareItems();prepareGoods();prepareWild()
  dialog('Throwables & brews','<p>Vessels '+vesselsFull()+'/'+p.vessels+' filled · Item slot: '+(p.slot?itemDefs[p.slot].name:'empty')+'</p><div id="brews"></div>',[['Back',back]])
  for(const id of Object.keys(itemDefs).filter(knownItem)){
    const b=document.createElement('button');b.textContent=(canCraftItem(id)?'✦ ':'')+itemDefs[id].name+' ×'+have(id);b.onclick=()=>brewItem(id,back);$('brews').append(b)
  }
}
function brewItem(id,back){
  const d=itemDefs[id],again=()=>brewItem(id,back)
  const cost=costList(id).map(c=>c.name+' '+(c.runes?p.runes:c.pool[c.i])+'/'+c.n).join(' · ')
  dialog(d.name,'<p>'+d.note+'</p><p>'+cost+'</p><p>Held ×'+have(id)+'</p>',[
    ['Craft',()=>{craftItem(id);tone(640,.3);again()},!canCraftItem(id)],
    [p.slot===id?'✦ In item slot':'Put in item slot',()=>{p.slot=id;save();again()},!have(id)],
    ['Back',()=>brewMenu(back)]])
}
function cycleItem(){
  prepareItems()
  const owned=Object.keys(itemDefs).filter(have)
  if(!owned.length){say('No items · Craft them at a flame',1.4);return}
  p.slot=owned[(owned.indexOf(p.slot)+1)%owned.length]
  say(itemDefs[p.slot].name+' ×'+have(p.slot),1);tone(460);save()
}
function itemTarget(){
  const near=enemies.filter(a=>a.hp>0&&!inactive(a)&&D(p,a)<220&&sight(p,a)).sort((a,b)=>D(p,a)-D(p,b))
  return near.find(a=>a===majorFight())||near.find(a=>a.ward)||near[0]||null
}
let itemPower=n=>Math.round(n*(1+.45*lvl()))
function sleepFoe(a){
  if(!a||a.hp<=0||a.dummy)return false
  const times=a.slept||0
  if(times>=2)return false
  a.slept=times+1
  a.sleep=(a.boss?2.6:6)*(times?.6:1)*(typeof charmBuff==='function'?charmBuff('sleep'):1)
  clearEnemyAttacks(a);a.state='recover';a.timer=.4;return true
}
function lureFoe(a){
  if(!a||a.hp<=0||a.boss||a.invader||a.dummy)return false
  a.lure=10;a.lureCd=.6;clearEnemyAttacks(a);return true
}
const around=(at,r)=>enemies.filter(a=>a.hp>0&&!inactive(a)&&D(a,at)<r)
function itemImpact(t){
  const at={x:t.x,y:t.y},a=t.target&&t.target.hp>0?t.target:around(at,30)[0],id=t.id
  const strikeFoe=(f,n,stance=0)=>hurt(f,itemPower(n),false,true,stance)
  if(id==='knife'&&a)strikeFoe(a,24,10)
  if(id==='darts'&&a)for(let k=0;k<3;k++)strikeFoe(a,10)
  if(id==='kukri'&&a){applyStatus(a,'bleed',40);strikeFoe(a,30)}
  if(id==='hatchet'&&a)strikeFoe(a,55,45)
  if(id==='star')for(const f of around(at,90).sort((u,v)=>D(u,at)-D(v,at)).slice(0,3))strikeFoe(f,110)
  if(id==='slumber'){for(const f of around(at,50))sleepFoe(f);zones.push({...at,r:50,t:.6,max:.6,friendly:true})}
  if(id==='pitch'){for(const f of around(at,50))strikeFoe(f,70,60);patches.push({...at,r:40,t:3,cd:.5})}
  if(id==='rime')for(const f of around(at,50))applyStatus(f,'frost',100)
  if(id==='lure'&&a)lureFoe(a)
  burst(at,id==='slumber'?'#c59cff':id==='pitch'?'#ff9a3a':id==='rime'?'#9ff3ff':'#e8d9b0')
  const d=itemDefs[id]
  if(d.rule==='salvage'&&Math.random()<.6)pieces.push({...at,k:d.scrap})
}
function useItem(){
  prepareItems()
  const id=p.slot,d=itemDefs[id]
  if(mode!=='play')return false
  if(!d||!have(id)){cycleItem();return false}
  if(p.lock>0||p.roll>0)return false
  if(p.sp<8){say('Low stamina',.6);return false}
  p.sp-=8;p.delay=.4;p.lock=.38;p.action='cast'
  p.items[id]--
  if(d.buff){p[id]=d.buff;say(d.name,1.2);tone(520,.3);burst(p,'#ffd98a')}
  else{
    const target=itemTarget()
    let to=target
    if(target)p.dir=angle(p,target)
    else to={x:p.x+Math.cos(p.dir)*120,y:p.y+Math.sin(p.dir)*120}
    thrown.push({id,target,fx:p.x,fy:p.y-10,x:to.x,y:to.y,t:0,dur:.12+D(p,to)/700})
    tone(330,.12,'triangle',180)
  }
  if(!p.items[id]){delete p.items[id];p.slot=Object.keys(itemDefs).find(have)||''}
  save();return true
}
function tickItems(dt){
  if(!p)return
  for(const k of ['stew','jerky','bolus','foot'])if(p[k]>0)p[k]=Math.max(0,p[k]-dt)
  if(p.stew>0&&!p.delay&&!guarding())p.sp=Math.min(sp(),p.sp+dt*35*.35)
  for(let i=thrown.length-1;i>=0;i--){const t=thrown[i];if(t.target&&t.target.hp>0){t.x=t.target.x;t.y=t.target.y}if((t.t+=dt)>=t.dur){thrown.splice(i,1);itemImpact(t)}}
  for(let i=patches.length-1;i>=0;i--){
    const z=patches[i];z.t-=dt;z.cd-=dt
    if(z.cd<=0){z.cd=.5;for(const f of around(z,z.r))hurt(f,itemPower(8),false,true,0,true)}
    if(z.t<=0)patches.splice(i,1)
  }
  for(let i=pieces.length-1;i>=0;i--)if(D(p,pieces[i])<20){const k=pieces[i].k;pieces.splice(i,1);p.scrap[k]++;say('+1 '+scrapNames[k],1);tone(560);save()}
  for(const a of enemies)if(a.kind==='mimic'&&a.sleep>0&&a.hp>0&&D(a,p)<26){a.sleep=0;say('The sleeping chest gives up its hoard',1.8);hurt(a,a.hp*9+999,true,true,0)}
  if(itemHeld!==null){itemHold+=dt;if(itemHold>=.42&&!itemCycled){itemCycled=true;cycleItem()}}
}
function itemDown(who){if(mode!=='play'||itemHeld!==null)return;itemHeld=who;itemHold=0;itemCycled=false}
function itemUp(who,cancel=false){
  if(itemHeld!==who)return
  itemHeld=null
  if(!cancel&&!itemCycled)useItem()
}
const itemHidden=()=>localStorage.getItem('ashen-vow-hide-item')==='1'
function showItemButton(){
  const b=$('item');if(!b)return
  if(b.hidden!==itemHidden())b.hidden=itemHidden()
  const id=p?.slot,text=id&&have(id)?itemDefs[id].name.split(' ').at(-1)+' '+have(id):'Item'
  if(b.textContent!==text){b.textContent=text;b.setAttribute('aria-label',id&&have(id)?itemDefs[id].name:'Item')}
}
$('item').addEventListener('pointerdown',e=>{e.preventDefault();if(e.button===0){$('item').setPointerCapture?.(e.pointerId);itemDown(e.pointerId)}})
$('item').addEventListener('pointerup',e=>itemUp(e.pointerId))
for(const n of ['pointercancel','lostpointercapture'])$('item').addEventListener(n,e=>itemUp(e.pointerId,true))
addEventListener('keydown',e=>{if(e.code==='KeyG'&&!e.repeat)itemDown('key')})
addEventListener('keyup',e=>{if(e.code==='KeyG')itemUp('key')})
addEventListener('blur',()=>{itemHeld=null})
hudIds.push('item');hudNames.item='Item'
showItemButton()

const itemUpdateBase=update
update=function(dt){itemUpdateBase(dt);if(mode==='play')tickItems(dt);showItemButton()}
const itemRefillBase=refill
refill=function(){thrown=[];pieces=[];patches=[];itemHeld=null;if(p){prepareItems();p.stew=p.jerky=p.bolus=p.foot=0}return itemRefillBase()}
const itemScenery=drawTraders
drawTraders=function(){
  itemScenery()
  for(const z of patches){glow(z.x,z.y,z.r,'#ff7a2a66')}
  for(const c of pieces){glow(c.x,c.y,10,'#ffe9a066');rect(c.x-3,c.y-1,6,2,'#d8c7a8')}
  for(const t of thrown){const u=t.t/t.dur,x=t.fx+(t.x-t.fx)*u,y=t.fy+(t.y-10-t.fy)*u-Math.sin(u*Math.PI)*18;disk(x,y,3,itemDefs[t.id].rule==='vessel'?'#b08a6a':'#e8e4da')}
}
// Sleeping and bewitched foes do not take their normal turn.
const itemAiBase=ai
ai=function(a,dt,i){
  if(a.sleep>0){a.sleep=Math.max(0,a.sleep-dt);a.flash-=dt;a.swing=0;a.moving=false;return}
  if(a.lure>0){
    a.lure-=dt;a.lureCd-=dt;a.flash-=dt;a.moving=false
    const other=enemies.filter(o=>o!==a&&o.hp>0&&!o.boss&&!inactive(o)&&D(o,a)<200).sort((u,v)=>D(u,a)-D(v,a))[0]
    if(other){
      a.dir=angle(a,other)
      if(D(a,other)>22){move(a,Math.cos(a.dir)*60*dt,Math.sin(a.dir)*60*dt);a.moving=true}
      else if(a.lureCd<=0){a.lureCd=1;a.swing=.2;hurt(other,Math.max(8,Math.round(enemyPower(a))),false,true,0,true)}
    }
    return
  }
  return itemAiBase(a,dt,i)
}
const itemHurtBase=hurt
hurt=function(a,amount,heavy=false,pierce=false,stancePts=0,fromStatus=false){
  if(a.sleep>0&&!fromStatus&&a.hp>0&&!inactive(a)){
    a.sleep=0;amount*=1.25
    if(!heavy){amount*=2;say('Critical riposte',1)}
  }
  return itemHurtBase(a,amount,heavy,pierce,stancePts,fromStatus)
}
const itemDamageBase=damage
damage=function(...a){const n=itemDamageBase(...a);return p.jerky>0?Math.round(n*1.15):n}
const itemHitBase=hit
hit=function(amount,attacker=null){return itemHitBase(p.bolus>0?amount*.88:amount,attacker)}
const itemDropBase=commonDrop
commonDrop=function(a){const got=itemDropBase(a);return !got&&p.foot>0?itemDropBase(a):got}
const itemWorkshopBase=workshop
workshop=function(...a){const out=itemWorkshopBase(...a);cardButton('Throwables & brews',()=>brewMenu(()=>workshop(...a)));return out}
const itemSettingsBase=settingsMenu
settingsMenu=function(){
  itemSettingsBase()
  cardButton('Item button · '+(itemHidden()?'Hidden':'Shown'),()=>{localStorage.setItem('ashen-vow-hide-item',itemHidden()?'0':'1');showItemButton();settingsMenu()})
}
const itemTraderBase=traderMenu
traderMenu=function(...a){
  const out=itemTraderBase(...a);prepareItems()
  const offer=(text,price,give)=>cardButton(text+' · '+price+' ◆',()=>{if(p.runes<price){say('Not enough runes',1.2);return}p.runes-=price;give();save();traderMenu(...a)})
  if(zone===0&&!p.fieldBooks.includes(1))offer('Field book 1',600,()=>giveBook(1))
  if(zone===3&&!p.tradedVessel)offer('Empty vessel',1200,()=>{giveVessel();p.tradedVessel=true})
  return out
}
// The origin's keepsake.
const itemBeginBase=beginHero
beginHero=function(){
  const d=draft
  itemBeginBase()
  if(!d||d.legacy||draft!==null)return
  prepareItems()
  if(p.origin===0){p.items.knife=3;p.slot='knife'}
  if(p.origin===1){p.items.darts=2;p.slot='darts';p.runes+=40}
  if(p.origin===2){p.items.kukri=3;p.slot='kukri'}
  if(p.origin===3)p.vessels=1
  save();showItemButton()
}
