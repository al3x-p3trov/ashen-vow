// Biomes along the story. Every realm has three lands, south to north, each with its own name,
// ground, growth and weather. The deeper you go the richer the runes and drops, and the harder
// the foes (wilds.js tunes foes by depth).
const biomeBook=[
  [['Ember Steppe','#ff8a3d',0],['Cinder Barrens','#ff5a2a',1],['Ashfall Heights','#d8d0c8',2]],
  [['Saltmarsh','#62ccde',3],['Drowned Weald','#3aa0b5',4],['Frostbitten Shoals','#e4f6ff',2]],
  [['Briar Downs','#90c579',5],['Thornwood Deep','#4f8a3f',6],['Withered Crown','#b8a46a',1]],
  [['Prism Fields','#e392ff',7],['Shardscar Rift','#b06cff',8],['Starfall Ridge','#f2e6ff',2]],
  [['Gearwork Plains','#ffc447',9],['Smokestack Gulch','#a67b3c',1],['Iron Summit','#dfe3ea',2]],
  [['Rosewater Vale','#fa628d',5],['Bleeding Gardens','#c2264f',6],['Eclipse Steps','#ffd6e6',8]]
]
const bandOf=y=>{const d=realmDepth(y);return d<.34?0:d<.68?1:2}
const biomeName=(y=p.y)=>biomeBook[tz()][bandOf(y)][0]
function paintBiomes(){
  if(trip())return
  const R=seed(4471+zone*31),book=biomeBook[tz()]
  // A soft wash over walkable ground, fading between bands.
  for(let y=440;y<1780;y+=8){
    const d=realmDepth(y),mid=Math.max(0,1-Math.abs(d-.5)/.22),north=Math.max(0,Math.min(1,(d-.62)/.16))
    if(mid<.02&&north<.02)continue
    for(let x=36;x<1764;x+=8){
      if(!walk(x,y))continue
      if(mid>.02){ctx.globalAlpha=.16*mid;ctx.fillStyle=book[1][1];ctx.fillRect(x,y,8,8)}
      if(north>.02){ctx.globalAlpha=.2*north;ctx.fillStyle=book[2][1];ctx.fillRect(x,y,8,8)}
    }
  }
  ctx.globalAlpha=1
  // Growth and rubble unique to each land.
  for(let n=0;n<2600;n++){
    const x=40+R()*1720,y=440+R()*1340
    if(!walk(x,y))continue
    const band=bandOf(y)
    if(band===0)continue
    growth(book[band][2],x,y,book[band][1],R)
  }
}
function growth(kind,x,y,c,R){
  switch(kind){
    case 1:rect(x,y,3,2,'#2a2220');rect(x+1,y,1,1,c+'aa');break // embers in cinders
    case 2:rect(x,y,2,2,'#f4f1ee88');if(R()<.2)rect(x+3,y+1,4,1,'#ffffff55');break // snow and ash
    case 3:rect(x,y,1,5,'#7fbf9a88');rect(x+2,y+1,1,4,'#7fbf9a66');break // reeds
    case 4:disk(x,y,2,'#1c4b5a77');rect(x-1,y-4,1,4,'#5aa59466');break // sunken roots
    case 5:disk(x,y,1.5,c+'aa');break // blossoms
    case 6:poly('#2d4a2499',x,y,x+3,y-8,x+5,y);break // briars
    case 7:poly(c+'55',x,y,x+2,y-5,x+4,y);break // prism shards
    case 8:rect(x,y,1,1,'#ffffffaa');rect(x+3,y-2,1,1,c);break // starlight motes
    case 9:rect(x,y,4,1,'#6a4f2a');rect(x+1,y-1,2,1,'#c9a050');break // cogs and pins
  }
}
// Weather drifts over the northern lands, and alabaster petals drift across the Sunless Cradle.
function drawWeather(){
  if(trip()||sanctuaryReturn)return
  if(zone===9){
    const X=p.x-W/2,Y=p.y-H*.54
    for(let i=0;i<34;i++){
      const fx=X+((i*149+time*(11+i%4))%W),fy=Y+((i*83+time*(16+i%3))%H+H)%H
      disk(fx,fy,i%5?1.5:2,i%3?'#f4f0ffbb':'#ffe9b8aa')
    }
    return
  }
  const band=bandOf(p.y);if(band===0)return
  const kind=biomeBook[tz()][band][2],X=p.x-W/2,Y=p.y-H*.54
  const flakes=band===2?40:18
  for(let i=0;i<flakes;i++){
    const fx=X+((i*173+time*(kind===2?22:9)*(1+i%3))%W),fy=Y+((i*97+time*(kind===2?38:-14)*(1+i%4))%H+H)%H
    if(kind===2)rect(fx,fy,2,2,'#ffffffaa')
    else if(kind===1||kind===9)rect(fx,fy,1,2,'#ffb06aaa')
    else if(kind===8||kind===7)rect(fx,fy,1,1,'#f4dcffcc')
    else rect(fx,fy,1,1,biomeBook[tz()][band][1]+'aa')
  }
}
// Runes follow the hero's expected strength in that land, so far places pay for the journey.
function runeReward(a){
  const worth=levelCost(Math.round(expectedLevel(a)))
  const share=a.nightWarden?2.6:a.boss?(a.side?1.8:4.2):a.ward?.7:a.big?.13:.075
  const base=a.nightWarden?560+lvl()*240:a.boss?850+lvl()*250:a.ward?180:a.big?75:40
  return Math.max(base,worth*share)*(a.affix?2:1)*(a.farm?2.4:1)
}
