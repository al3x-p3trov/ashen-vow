// Common goods. Most foes leave something small: scrap, hide, rags, herbs. They feed the field
// kit (new armour and lasting upgrades) and every trader buys them.
const goodNames=['Iron scrap','Rough hide','Cloth rag','Bone shard','Herb bundle','Amber drop','Old coin','Black powder']
const goodPrice=[14,12,8,10,9,30,45,24]
// What each kind of foe tends to carry. Indices into goodNames.
const goodsByKind={soldier:[0,2,6],guard:[0,0,6],archer:[2,1,4],brute:[0,1,3],mage:[2,5,4],hound:[1,3],lancer:[0,6],
  cinder:[7,0,3],duelist:[2,6],tollkeeper:[6,6,0],siren:[4,5],mantis:[1,3],thornbow:[1,4],shade:[3,5],prism:[5,5],bulwark:[0,0,1],
  mortar:[7,7,0],herald:[6,5],eater:[3,1],wolf:[1,1,3],bat:[3,1],crab:[0,5],spitter:[4,4],bones:[3,3,6],mimic:[6,6,5],ogre:[1,3,0],
  wisp:[5,7],stalker:[2,7,6]}
function prepareGoods(){if(p){p.goods??=[0,0,0,0,0,0,0,0];while(p.goods.length<goodNames.length)p.goods.push(0);p.kit??=[]}}
const kitted=i=>!!p?.kit?.includes(i)
function commonDrop(a){
  if(trip()&&!a.boss&&Math.random()<.3)return
  prepareGoods()
  const pool=goodsByKind[a.kind]||[0,2,4],chance=Math.min(1,(a.boss||a.ward?1:a.big?.6:.38)*discovery()*(a.farm?1.25:1))
  if(Math.random()>chance)return
  const n=a.boss?4+Math.round(lvl()):a.ward||a.affix?2:1
  const got={}
  for(let k=0;k<n;k++){const g=pool[Math.floor(Math.random()*pool.length)];p.goods[g]++;got[g]=(got[g]||0)+1}
  return ' · '+Object.entries(got).map(([g,c])=>'+'+c+' '+goodNames[g]).join(' · ')
}
// Field kit recipes: [name, description, goods cost[8], parts cost[7], vestment id or upgrade id]
const kitRecipes=[
  ['Hide wraps','Permanent +15 health',[0,6,2,0,2,0,0,0],[0,0,0,0,0,0,0],{up:0}],
  ['Runner\'s soles','Permanent +15 stamina',[0,4,4,0,0,0,0,0],[0,1,0,0,0,0,0],{up:1}],
  ['Serrated edge','Weapon attacks deal 5% more damage',[6,0,0,4,0,0,0,1],[1,0,0,0,0,0,0],{up:2}],
  ['Padded lining','Take 5% less damage',[2,4,6,0,0,0,0,0],[0,0,1,0,0,0,0],{up:3}],
  ['Coin purse','Gain 10% more runes on kills',[0,2,2,0,0,0,6,0],[0,0,0,0,0,0,0],{up:4}],
  ['Smelling salts','Recover from a hit faster: +10% stamina recovery',[0,0,0,0,6,2,0,0],[0,0,0,1,0,0,0],{up:5}],
  ['Scrap brigandine','New armour · Iron plates riveted to cloth',[10,2,4,0,0,0,0,0],[0,0,0,0,0,0,0],{vest:6}],
  ['Hunter\'s hide','New armour · Light, quiet, made for long roads',[0,10,2,2,0,0,0,0],[2,0,0,0,0,0,0],{vest:7}],
  ['Wanderer\'s coat','New armour · Layered wool and a deep hood',[0,2,10,0,2,0,0,0],[0,1,0,0,0,0,0],{vest:8}],
  ['Gravewarden mail','New armour · Mail sewn with old bones',[6,0,0,10,0,0,2,0],[0,0,0,0,3,0,0],{vest:9}],
  ['Stormcloak','New armour · Amber charms rattle in the wind',[0,2,6,0,0,6,0,2],[0,2,0,0,0,0,0],{vest:10}],
  ['Ogre-hide plate','New armour · The heaviest thing you can still walk in',[12,8,0,4,0,0,0,0],[0,0,2,0,0,0,2],{vest:11}]
]
vestments.push(
  ['Scrap brigandine',12,.13,22,'Riveted scrap · Solid and cheap'],
  ['Hunter\'s hide',5,.07,6,'Light hide · Keeps rolls cheap'],
  ['Wanderer\'s coat',8,.09,12,'Layered wool · A traveller\'s friend'],
  ['Gravewarden mail',13,.14,26,'Bone-sewn mail · Stubborn against blows'],
  ['Stormcloak',7,.09,10,'Amber charms · Light and lucky'],
  ['Ogre-hide plate',19,.2,40,'Thick hide over iron · Hardest to stagger']
)
const canKit=i=>{prepareGoods();prepareSpoils();const [,,g,pt,r]=kitRecipes[i];return !kitOwned(i)&&g.every((v,k)=>p.goods[k]>=v)&&pt.every((v,k)=>p.parts[k]>=v)}
const kitOwned=i=>{const r=kitRecipes[i][4];return r.vest!==undefined?p.armors.includes(r.vest):kitted(r.up)}
const kitCost=(g,pt)=>[...g.map((v,k)=>v?goodNames[k]+' '+p.goods[k]+'/'+v:''),...pt.map((v,k)=>v?partNames[k]+' '+p.parts[k]+'/'+v:'')].filter(Boolean).join(' · ')
function fieldKit(back=()=>workshop()){
  prepareGoods();prepareSpoils();prepareVows()
  const inv=goodNames.map((n,k)=>n+' '+p.goods[k]).join('　')
  dialog('Field kit','<p class="stock">'+inv+'</p><p>Common goods come from almost every foe. Traders sell more.</p><div id="kit"></div>',[['Charms',()=>charmCraft(()=>fieldKit(back))],['Back',back]])
  kitRecipes.forEach(([n],i)=>{
    const b=document.createElement('button'),done=kitOwned(i)
    b.textContent=(done?'✓ ':canKit(i)?'✦ ':'')+n;b.className=done?'made':canKit(i)?'possible':''
    b.onclick=()=>kitRecipe(i,back);$('kit').append(b)
  })
}
function kitRecipe(i,back){
  const [n,desc,g,pt,r]=kitRecipes[i],done=kitOwned(i)
  dialog(n,'<p>'+desc+'</p>'+(r.vest!==undefined?'<p>'+vestments[r.vest][1]+' wt · '+Math.round(vestments[r.vest][2]*100)+'% guard · '+vestments[r.vest][3]+' poise</p>':'')+'<p>'+kitCost(g,pt)+'</p>',[[done?'Owned':canKit(i)?'Craft':'Missing goods',()=>{
    if(done||!canKit(i))return
    g.forEach((v,k)=>p.goods[k]-=v);pt.forEach((v,k)=>p.parts[k]-=v)
    if(r.vest!==undefined)p.armors.push(r.vest);else p.kit.push(r.up)
    p.hp=Math.min(hp(),p.hp);p.sp=sp();tone(720,.5);save()
    dialog('Crafted · '+n,'<p>'+desc+'</p>'+(r.vest!==undefined?'<p>Wear it from Gear › Armor.</p>':''),[['Continue',()=>fieldKit(back)]])
  },!!(done||!canKit(i))],['Back',()=>fieldKit(back)]])
}
