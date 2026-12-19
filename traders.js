// Traders camp along the roads of every realm. All of them carry a few basics; each one has a
// specialty of their own, and all of them buy common goods. Prices rise the further north you go.
const traderBook=[
  {name:'Orsk the smith',colour:'#ff9a4a',trade:'smith',line:'Steel for runes. Scrap for steel.'},
  {name:'Mother Teasel',colour:'#9be07a',trade:'herbalist',line:'Roots, seeds and the odd remedy, dear.'},
  {name:'Lisle the tailor',colour:'#c89ae8',trade:'tailor',line:'Cloth, hide and plate. Everything fits if you pay enough.'},
  {name:'Gant the curio dealer',colour:'#ffd24a',trade:'curio',line:'Fangs, shells, a map or two. No questions.'},
  {name:'Vey the powder-wright',colour:'#ff5a5a',trade:'powder',line:'Black powder and amber. Keep it away from the flames.'},
  {name:'The pale hawker',colour:'#9ad6ff',trade:'relics',line:'Old weapons. Their owners will not miss them.'}
]
// Two traders per realm; who you meet changes with the realm.
const realmTraders=[[0,1],[3,2],[1,4],[5,3],[0,4],[2,5]]
const traderScale=()=>1+zone*.6
// Catalogue entries: [label, price, give(), stock key or null]
function catalogue(t){
  const z=zone,c=[]
  const good=(k,n,price)=>c.push([n+' '+goodNames[k],Math.round(price*traderScale()),()=>{p.goods[k]+=n},null])
  // Basics every trader carries.
  good(2,3,30);good(4,2,26)
  c.push(['Smithing ore',Math.round(160*traderScale()),()=>{p.ore++},null])
  switch(traderBook[t].trade){
    case 'smith':
      good(0,4,60);good(7,1,70)
      c.push(['3 smithing ore',Math.round(420*traderScale()),()=>{p.ore+=3},null])
      for(const w of realmPools[z].filter(i=>i>=20).slice(0,2))c.push([weapons[w-20][0],Math.round(1800*traderScale()),()=>pickup(w),'w'+w])
      break
    case 'herbalist':
      good(4,4,40);good(5,1,95)
      c.push(['Golden seed',Math.round(900*traderScale()),()=>{p.seeds++},'seed'+z])
      c.push([material[z]+' ×3',Math.round(240*traderScale()),()=>{p.stock[z]+=3},null])
      break
    case 'tailor':
      good(1,4,48);good(2,6,50)
      for(let v=6;v<vestments.length;v++)if(!p.armors.includes(v))c.push([vestments[v][0]+' (armour)',Math.round((2400+v*300)*traderScale()),()=>{p.armors.push(v)},null])
      break
    case 'curio':
      good(3,4,40)
      for(let k=0;k<3;k++){const part=(z+k*2)%7;c.push([partNames[part]+' ×2',Math.round(220*traderScale()),()=>{p.parts[part]+=2},null])}
      c.push(['Cartographer scrap',Math.round(380*traderScale()),()=>{p.scraps=(p.scraps||0)+1},null])
      break
    case 'powder':
      good(7,3,80);good(5,2,170)
      c.push([material[(z+3)%6]+' ×3',Math.round(260*traderScale()),()=>{p.stock[(z+3)%6]+=3},null])
      break
    case 'relics':
      good(6,2,120)
      for(let k=0;k<3;k++){const w=32+((z*2+k)%12);if(weapons[w-20])c.push([weapons[w-20][0],Math.round((2600+k*600)*traderScale()),()=>pickup(w),'w'+w])}
      break
  }
  return c
}
let traderSpots=[]
function prepareTraders(){
  traderSpots=[]
  if(trip()||sanctuaryReturn||!roadLines?.length)return
  const R=seed(9091+zone*17)
  realmTraders[zone].forEach((t,k)=>{
    // Roadside, one in the south and one further north.
    for(let n=0;n<400;n++){
      const line=roadLines[Math.floor(R()*roadLines.length)],q=line[Math.floor(line.length*(.35+R()*.3))]
      if(!q||(k===0?q.y<1100:q.y>1100||q.y<560))continue
      const at={x:Math.round(q.x+q.w+18),y:Math.round(q.y)}
      if(!free(at.x,at.y,14)||fires.some(f=>D(f,at)<120)||traderSpots.some(s=>D(s,at)<300))continue
      if(typeof worldSites!=='undefined'&&worldSites.some(s=>D(s,at)<110))continue
      traderSpots.push({...at,t});break
    }
  })
}
function traderInteraction(){
  if(trip()||sanctuaryReturn)return null
  for(const s of traderSpots)if(D(p,s)<34)return {x:s.x,y:s.y,prompt:'✦ Trade with '+traderBook[s.t].name,act:()=>traderMenu(s.t)}
  return null
}
function traderMenu(t,page=0){
  prepareGoods();prepareSpoils();prepareVows();p.bought??=[]
  const book=traderBook[t],list=catalogue(t).filter(([, , ,key])=>!key||!p.bought.includes(key))
  const per=5,pages=Math.max(1,Math.ceil(list.length/per))
  page=Math.min(page,pages-1)
  const opts=list.slice(page*per,page*per+per).map(([label,price,give,key])=>[label+' · '+price+' ◆',()=>{
    if(p.runes<price)return
    p.runes-=price;give();if(key)p.bought.push(key);tone(660,.3);save();traderMenu(t,page)
  },p.runes<price])
  if(pages>1)opts.push(['More · '+(page+1)+'/'+pages,()=>traderMenu(t,(page+1)%pages)])
  opts.push(['Charms',()=>charmTrader(()=>traderMenu(t,page))],['Sell goods',()=>sellMenu(t)],['Leave',play])
  dialog(book.name,'<p>“'+book.line+'”</p><p>◆ '+p.runes+' runes</p>'+fieldRumour(),opts)
}
function sellMenu(t){
  prepareGoods()
  const opts=goodNames.map((n,k)=>[n+' ×'+p.goods[k]+' · '+goodPrice[k]+' ◆ each',()=>{if(!p.goods[k])return;p.goods[k]--;p.runes+=goodPrice[k];tone(540,.2);save();sellMenu(t)},!p.goods[k]])
  const total=p.goods.reduce((s,v,k)=>s+v*goodPrice[k],0)
  opts.push(['Sell everything · '+total+' ◆',()=>{p.runes+=total;p.goods=p.goods.map(()=>0);tone(700,.4);save();sellMenu(t)},!total],['Back',()=>traderMenu(t)])
  dialog('Sell to '+traderBook[t].name,'<p>◆ '+p.runes+' runes</p>',opts)
}
function drawTraders(){
  if(trip()||sanctuaryReturn)return
  for(const s of traderSpots){
    if(Math.abs(s.x-p.x)>W/2+60||Math.abs(s.y-p.y)>H/2+70)continue
    const c=traderBook[s.t].colour,{x,y}=s
    shadow(x+14,y+2,18)
    // Cart with a canopy, and the trader beside it.
    rect(x+2,y-14,26,12,'#5a3e28');rect(x+2,y-16,26,2,'#7a5638')
    disk(x+6,y,4,'#2a1e16');disk(x+24,y,4,'#2a1e16')
    poly(c,x,y-16,x+15,y-30,x+30,y-16)
    rect(x-6,y-18,8,18,'#2c2430');disk(x-2,y-22,4,'#d8b894');rect(x-7,y-19,10,3,c)
    glow(x-9,y-14,14,'#ffcf7a66');rect(x-10,y-16,2,3,'#ffd27a')
    if(D(p,s)<140)label(traderBook[s.t].name,x+8,y-38,9,c)
  }
}
function markTraders(mark){for(const s of traderSpots)if(seen(s))mark(s,traderBook[s.t].colour,'⚖',15)}
