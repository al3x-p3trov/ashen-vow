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
const traderScale=()=>1+lvl()*.6
// Catalogue entries: [label, price, give(), stock key or null, item ref for the inspector]
function catalogue(t){
  const z=zone,c=[]
  const good=(k,n,price)=>c.push([n+' '+goodNames[k],Math.round(price*traderScale()),()=>{p.goods[k]+=n},null,{k:'good',id:k}])
  // Basics every trader carries.
  good(2,3,30);good(4,2,26)
  c.push(['Smithing ore',Math.round(160*traderScale()),()=>{p.ore++},null,{k:'ore'}])
  switch(traderBook[t].trade){
    case 'smith':
      good(0,4,60);good(7,1,70)
      c.push(['3 smithing ore',Math.round(420*traderScale()),()=>{p.ore+=3},null,{k:'ore'}])
      {const t=stoneTiers[Math.min(z,9)][0];c.push(['2 '+stoneNames[t],Math.round(300*(t+1)*traderScale()),()=>{prepareSmithing();p.stones[t]+=2},null,{k:'stone',id:t}])}
      for(const w of realmPools[tz()].filter(i=>i>=20).slice(0,2))c.push([weapons[w-20][0],Math.round(1800*traderScale()),()=>pickup(w),'w'+w,{k:'weapon',id:w-20}])
      break
    case 'herbalist':
      good(4,4,40);good(5,1,95)
      c.push(['Golden seed',Math.round(900*traderScale()),()=>{p.seeds++},'seed'+z,{k:'seed'}])
      c.push([material[tz()]+' ×3',Math.round(240*traderScale()),()=>{p.stock[tz()]+=3},null,{k:'material',id:tz()}])
      break
    case 'tailor':
      good(1,4,48);good(2,6,50)
      for(let v=6;v<vestments.length;v++)if(!p.armors.includes(v))c.push([vestments[v][0]+' (armour)',Math.round((2400+v*300)*traderScale()),()=>{p.armors.push(v)},'a'+v,{k:'armor',id:v}])
      break
    case 'curio':
      good(3,4,40)
      for(let k=0;k<3;k++){const part=(z+k*2)%7;c.push([partNames[part]+' ×2',Math.round(220*traderScale()),()=>{p.parts[part]+=2},null,{k:'part',id:part}])}
      c.push(['Cartographer scrap',Math.round(380*traderScale()),()=>{p.scraps=(p.scraps||0)+1},null,{k:'scrap'}])
      break
    case 'powder':
      good(7,3,80);good(5,2,170)
      c.push([material[(z+3)%6]+' ×3',Math.round(260*traderScale()),()=>{p.stock[(z+3)%6]+=3},null,{k:'material',id:(z+3)%6}])
      break
    case 'relics':
      good(6,2,120)
      for(let k=0;k<3;k++){const w=32+((z*2+k)%12);if(weapons[w-20])c.push([weapons[w-20][0],Math.round((2600+k*600)*traderScale()),()=>pickup(w),'w'+w,{k:'weapon',id:w-20}])}
      break
  }
  return c
}
let traderSpots=[]
function prepareTraders(){
  traderSpots=[]
  if(trip()||sanctuaryReturn||!roadLines?.length)return
  const R=seed(9091+zone*17)
  realmTraders[tz()].forEach((t,k)=>{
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
  for(const s of traderSpots)if(!hunterCamp(s)&&D(p,s)<34)return {x:s.x,y:s.y,prompt:'✦ Trade with '+traderBook[s.t].name,act:()=>traderMenu(s.t)}
  return null
}
// ── Merchant panel: Buy / Sell / Rumours tabs, a paged stock list and an item inspector. ──
// Rows are {ref, label, price, held?, give, key?, owned?}; actions(row) returns inspector buttons.
const seenRumours=new Set()
function merchantPanel(c){
  const per=5,rows=c.rows||[],pages=Math.max(1,Math.ceil(rows.length/per)),page=Math.min(c.page||0,pages-1)
  const slice=rows.slice(page*per,page*per+per),pick=Math.min(c.pick||0,Math.max(0,slice.length-1))
  const opts=[]
  if(pages>1)opts.push(['‹',()=>c.go(c.mode,(page+pages-1)%pages,0)],['Page '+(page+1)+'/'+pages,()=>{},true],['›',()=>c.go(c.mode,(page+1)%pages,0)])
  opts.push(['Leave',c.leave])
  const body=c.html!==undefined?'<div class="merchantNote">'+c.html+'</div>':'<div class="merchant"><div class="shopList"></div><div class="shopDetail"></div></div>'
  dialog(c.title,body,opts)
  tabStrip(c.modes,c.mode,m=>c.go(m,0,0))
  const card=$('card'),bodyEl=card.querySelector('.cardBody'),head=document.createElement('div')
  head.className='merchantHead'
  head.innerHTML='<span class="merchantBadge" style="background:'+c.colour+'"></span><i>“'+c.quote+'”</i><b>◆ '+p.runes+'</b>'
  for(const [label,fn] of c.links||[]){const b=document.createElement('button');b.textContent=label;b.className='merchantLink';b.onclick=()=>{tone(380);fn()};head.append(b)}
  bodyEl.prepend(head)
  if(c.dots)c.dots.forEach((on,i)=>{if(on)card.querySelectorAll('.cardTabs button')[i]?.classList.add('unread')})
  if(c.html!==undefined)return
  const list=card.querySelector('.shopList'),detail=card.querySelector('.shopDetail')
  if(!slice.length){detail.innerHTML='<p>'+(c.empty||'Nothing here.')+'</p>';return}
  slice.forEach((row,i)=>{
    const info=itemInfo(row.ref),b=document.createElement('button'),held=row.held!==undefined?row.held:info.held
    b.className='shopRow'+(i===pick?' selected':'')+(row.price>p.runes&&!row.sell?' poor':'')
    b.innerHTML='<span>'+((row.owned??info.owned)?'✓ ':'')+row.label+'</span><span>'+(held!==null&&held!==undefined?'×'+held+(row.price?' · ':''):'')+(row.price?row.price+' ◆':'')+'</span>'
    b.onclick=()=>{tone(400);c.go(c.mode,page,i)}
    list.append(b)
  })
  const row=slice[pick],info=itemInfo(row.ref)
  detail.innerHTML='<h3>'+(info.name||row.label)+'</h3><span class="shopCat">'+info.cat+'</span><p>'+info.short+'</p>'+
    (info.compare?'<p class="shopCompare">'+info.compare+'</p>':'')+(info.lore?'<p class="shopLore">'+info.lore+'</p>':'')
  const acts=document.createElement('div');acts.className='shopActions'
  for(const [label,fn,disabled] of c.actions(row,info)){const b=document.createElement('button');b.textContent=label;b.disabled=!!disabled;b.onclick=()=>{tone(380);fn()};acts.append(b)}
  detail.append(acts)
}

function traderMenu(t,page=0,mode=0,pick=0){
  firstHint('trader','Traders · Each sells a specialty and buys your goods')
  prepareGoods();prepareSpoils();prepareVows();p.bought??=[]
  const book=traderBook[t],go=(m,pg,pk)=>traderMenu(t,pg,m,pk)
  const rumour=fieldRumour(),rumourKey=zone+':'+t+':'+rumour
  if(mode===2&&rumour)seenRumours.add(rumourKey)
  const cfg={title:book.name,colour:book.colour,quote:book.line,mode,page,pick,go,leave:play,modes:['Buy','Sell','Rumours'],
    dots:[false,false,!!rumour&&!seenRumours.has(rumourKey)],links:[['Twin-Bell Shrine',()=>twinBellShrine(()=>traderMenu(t,page,mode,pick))]]}
  if(mode===0){
    const charm=14+tz()*2
    cfg.rows=catalogue(t).filter(([, , ,key])=>!key||!p.bought.includes(key)).map(([label,price,give,key,ref])=>({label,price,give,key,ref:ref||{k:'misc',name:label}}))
    cfg.rows.push({label:trophyNames[charm],price:750+Math.round(lvl()*350),ref:{k:'charm',id:charm},give:()=>earnJewel(charm),charm})
    const buy=(row,n)=>{
      const cost=row.price*n
      if(p.runes<cost||row.charm!==undefined&&p.trophies.includes(row.charm))return
      p.runes-=cost;for(let i=0;i<n;i++)row.give();if(row.key)p.bought.push(row.key);tone(660,.3);save();traderMenu(t,page,0,pick)
    }
    cfg.actions=(row,info)=>{
      if(row.charm!==undefined&&p.trophies.includes(row.charm))return [['Owned',()=>{},true]]
      const a=[['Buy 1 · '+row.price+' ◆',()=>buy(row,1),p.runes<row.price]]
      if(info.stack&&!row.key)a.push(['Buy 5 · '+row.price*5+' ◆',()=>buy(row,5),p.runes<row.price*5])
      return a
    }
  }else if(mode===1){
    cfg.rows=goodNames.map((n,k)=>({label:n,price:goodPrice[k],sell:true,ref:{k:'good',id:k},k})).filter(r=>p.goods[r.k]>0)
    cfg.empty='You carry no goods to sell.'
    const surplus=()=>p.goods.reduce((s,v,k)=>s+Math.max(0,v-3)*goodPrice[k],0)
    const sell=(k,n)=>{n=Math.min(n,p.goods[k]);if(!n)return;p.goods[k]-=n;p.runes+=n*goodPrice[k];tone(540,.2);save();traderMenu(t,page,1,pick)}
    cfg.actions=row=>[['Sell 1 · '+row.price+' ◆',()=>sell(row.k,1)],['Sell stack · '+row.price*p.goods[row.k]+' ◆',()=>sell(row.k,p.goods[row.k])],
      ['Sell all surplus · '+surplus()+' ◆',()=>{p.runes+=surplus();p.goods=p.goods.map(v=>Math.min(v,3));tone(700,.4);save();traderMenu(t,0,1,0)},!surplus()]]
  }else cfg.html=rumour||'<p>“Quiet roads lately. Nothing worth the telling.”</p>'
  merchantPanel(cfg)
}
// Older menus open the panel's Sell tab.
function sellMenu(t){traderMenu(t,0,1,0)}
function drawTraders(){
  if(trip()||sanctuaryReturn)return
  for(const s of traderSpots){
    if(hunterCamp(s))continue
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
function markTraders(mark){for(const s of traderSpots)if(!hunterCamp(s)&&seen(s))mark(s,traderBook[s.t].colour,'⚖',15)}
