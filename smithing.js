// Two-track smithing. Ordinary weapons climb +1..+12 (+15 in NG+) with Smithing stones [1]-[5]
// and an Ancient slab; unique (somber) weapons climb +1..+10 with one Somber stone per rank and
// gain more per rank. Smithing ore stays as the jeweller's currency for charm upgrades.
const stoneNames=['Smithing stone [1]','Smithing stone [2]','Smithing stone [3]','Smithing stone [4]','Smithing stone [5]','Ancient smithing slab']
const somberNames=['Somber stone [1]','Somber stone [2]','Somber stone [3]','Somber stone [4]','Somber stone [5]','Ancient somber slab']
// [tier, count] needed to reach each standard rank (index = new rank).
const standardSteps=[null,[0,2],[0,4],[1,2],[1,4],[2,2],[2,4],[3,2],[3,4],[4,2],[4,4],[4,6],[5,1],[5,1],[5,1],[5,2]]
// Somber tier for each rank 1..10.
const somberSteps=[null,0,0,1,1,2,2,3,3,4,5]
// Common and rare stone tier in each realm (0-5 the six realms, 6-9 the outer realms).
const stoneTiers=[[0,1],[1,2],[2,3],[3,4],[4,5],[4,5],[2,3],[3,4],[4,5],[4,5]]

function prepareSmithing(){
  if(!p)return
  // First load of an older journey: ore converts generously, nothing already forged is lost.
  if(!Array.isArray(p.stones)||p.stones.length!==6){
    const ore=p.ore||0
    p.stones=[ore*2,Math.floor(ore/2),0,0,0,0]
    p.somber=[Math.floor(ore/3),0,0,0,0,0]
  }
  if(!Array.isArray(p.somber)||p.somber.length!==6)p.somber=[0,0,0,0,0,0]
  p.bearings??=[];p.heldBearings??=[];p.dew??=0
}

const forgeTop=w=>isSomber(w)?10:p?.ng?15:12
// Progression gate: rulers defeated unlock higher ranks, as before, stretched to the new tracks.
function forgeLimit(w=p.weapon){
  const gate=maxForge()
  return isSomber(w)?(p.ng?10:Math.min(10,Math.round(gate*1.25))):(p.ng?15:Math.min(12,Math.round(gate*1.5)))
}
function forgeCost(w,next){
  if(isSomber(w))return {track:'somber',tier:somberSteps[next],n:1,runes:next*110}
  const [tier,n]=standardSteps[next]
  return {track:'stones',tier,n,runes:next*70}
}
const forgeStoneName=c=>(c.track==='somber'?somberNames:stoneNames)[c.tier]
function canForge(w=p.weapon){
  prepareSmithing()
  const r=p.up[w]||0
  if(r>=forgeTop(w)||r>=forgeLimit(w))return false
  const c=forgeCost(w,r+1)
  return p[c.track][c.tier]>=c.n&&p.runes>=c.runes
}
function forgeWeapon(w=p.weapon){
  if(!canForge(w))return false
  const c=forgeCost(w,(p.up[w]||0)+1)
  p[c.track][c.tier]-=c.n;p.runes-=c.runes;p.up[w]++
  chime(659);return true
}
function forgeButtonLabel(w=p.weapon){
  prepareSmithing()
  const r=p.up[w]||0
  if(r>=forgeTop(w))return 'Fully forged'
  if(r>=forgeLimit(w))return 'Forge locked · Defeat a ruler'
  const c=forgeCost(w,r+1)
  return 'Forge +'+(r+1)+' · '+c.n+'× '+forgeStoneName(c)+' ('+p[c.track][c.tier]+') + '+c.runes+' ◆'
}

function giveStone(track,tier,n=1){
  prepareSmithing()
  p[track][tier]+=n
  return ' · +'+n+' '+(track==='somber'?somberNames:stoneNames)[tier]
}
// Spoils from a slain foe. Rare tiers (and slabs) come from rulers and the night's champions.
function stoneDrop(a){
  prepareSmithing()
  const [common,rare]=stoneTiers[Math.min(zone,9)]
  const luck=typeof discovery==='function'?discovery():1
  let text=''
  if(a.boss){
    text+=giveStone('stones',common,3)+giveStone('stones',rare,1)+giveStone('somber',Math.min(common,4),1)
    if(zone===5||zone===9)text+=giveStone('somber',5,1)
    firstHint('somber','Somber stones · Forge unique weapons')
  }else if(a.nightWarden){
    text+=giveStone('stones',common,2)+giveStone('stones',Math.min(rare,4),1)+giveStone('somber',Math.min(common,4),1)
    firstHint('somber','Somber stones · Forge unique weapons')
  }else if(a.ward){
    text+=giveStone('stones',common,2)
    if(Math.random()<.3*luck)text+=giveStone('stones',Math.min(rare,4),1)
  }else if(a.farm&&a.captain){
    text+=giveStone('stones',common,2)
    if(Math.random()<.4*luck)text+=giveStone('stones',Math.min(rare,4),1)
  }else if(Math.random()<(a.affix?.25:a.farm?.2:a.big?.14:.06)*luck){
    text+=giveStone('stones',common,a.affix?2:1)
  }
  if(text)firstHint('stone','Smithing stones · Forge weapons at any flame')
  return text
}
// Treasure caches and finished roads.
function cacheStones(n=2){
  prepareSmithing()
  return giveStone('stones',stoneTiers[Math.min(zone,9)][0],n)
}

// ── Bell bearings: offered at the Twin-Bell Shrine, they stock it for good (kept through NG+). ──
// Each stock row is [label, price, give].
const bellBearings=[
  ["Miner's bell bearing [1]",()=>[stoneRow(0,120),stoneRow(1,240)]],
  ["Miner's bell bearing [2]",()=>[stoneRow(2,420),stoneRow(3,750)]],
  ["Miner's bell bearing [3]",()=>[stoneRow(4,1200)]],
  ['Somberstone bell bearing [1]',()=>[somberRow(0,280),somberRow(1,520)]],
  ['Somberstone bell bearing [2]',()=>[somberRow(2,900),somberRow(3,1500)]],
  ['Somberstone bell bearing [3]',()=>[somberRow(4,2400)]],
  ["Bone-peddler's bell bearing",()=>[0,1,2,3,4].map(k=>[partNames[k],180,()=>{prepareSpoils();p.parts[k]++},{k:'part',id:k}])],
  ["Grease-wright's bell bearing",()=>[...['Ember grease','Frost grease','Blood grease','Rot grease'].map((n,i)=>[n,300,()=>{p.coating=i+1;p.coatTime=45},{k:'grease',name:n}]),
    ['Throwing knives ×2',260,()=>{p.tools=Math.min(8,(p.tools||0)+2)},{k:'knife',name:'Throwing knives ×2'}]]],
  ["Herbalist's bell bearing",()=>material.map((n,k)=>[n,260,()=>{p.stock[k]=(p.stock[k]||0)+1},{k:'material',id:k}])],
  ['Grave-glovewort bell bearing',()=>[['Spirit-dew',900,()=>{p.dew++},{k:'dew'}]]]
]
const stoneRow=(t,price)=>[stoneNames[t],price,()=>{p.stones[t]++},{k:'stone',id:t}]
const somberRow=(t,price)=>[somberNames[t],price,()=>{p.somber[t]++},{k:'somber',id:t}]

function grantBearing(id){
  prepareSmithing()
  if(p.bearings.includes(id)||p.heldBearings.includes(id))return ''
  p.heldBearings.push(id)
  firstHint('bearing','Bell bearing · Offer it at the Twin-Bell Shrine (Sanctuary)')
  return ' · '+bellBearings[id][0]
}
// Where bearings come from until their own dungeons and isles open: the realm's ruler or
// night champion carries one. Later sources grant the same ids and duplicates are ignored.
function bearingDrop(a){
  if(a.boss){
    const id=[0,3,1,null,null,null,4,5,2,null][Math.min(zone,9)]
    if(id!==null)return grantBearing(id)
  }
  return ''
}

function shrineStock(){
  prepareSmithing()
  return p.bearings.slice().sort((a,b)=>a-b).flatMap(id=>bellBearings[id][1]())
}
// Uses the merchant panel: Buy from the bearings' stock, or review and offer bearings.
function twinBellShrine(back=()=>sanctuaryMenu(),page=0,mode=0,pick=0){
  prepareSmithing()
  const go=(m,pg,pk)=>twinBellShrine(back,pg,m,pk)
  const cfg={title:'Twin-Bell Shrine',colour:'#d9c28a',quote:p.bearings.length?'The bell is quiet. The husks are listening.':'Two husks keep a silent bell. Bring them a bell bearing and they will trade.',
    mode,page,pick,go,leave:back,modes:['Buy','Bearings'],dots:[false,p.heldBearings.length>0]}
  if(mode===0){
    cfg.rows=shrineStock().map(([label,price,give,ref])=>({label,price,give,ref}))
    cfg.empty='Offer a bell bearing to stock the shrine.'
    const buy=(row,n)=>{const cost=row.price*n;if(p.runes<cost)return;p.runes-=cost;for(let i=0;i<n;i++)row.give();tone(660,.25);save();twinBellShrine(back,page,0,pick)}
    cfg.actions=(row,info)=>[['Buy 1 · '+row.price+' ◆',()=>buy(row,1),p.runes<row.price],...(info.stack?[['Buy 5 · '+row.price*5+' ◆',()=>buy(row,5),p.runes<row.price*5]]:[])]
  }else{
    cfg.rows=[...p.heldBearings.map(id=>({label:'● '+bellBearings[id][0],price:0,ref:{k:'bearing',id},held:null,sell:true,owned:false})),
      ...p.bearings.map(id=>({label:bellBearings[id][0],price:0,ref:{k:'bearing',id},held:null,sell:true}))]
    cfg.empty='No bell bearings yet. Rulers and night champions carry them.'
    cfg.actions=()=>p.heldBearings.length?[['Offer bell bearing ('+p.heldBearings.length+')',()=>{
      p.bearings.push(...p.heldBearings);p.heldBearings=[];chime(784);burst(p,'#ffe9a8');save();twinBellShrine(back,0,0,0)
    }]]:[['Offered',()=>{},true]]
  }
  merchantPanel(cfg)
}
