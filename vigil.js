// Day/night secrets in the open realms. Each realm hides sealed pockets off its roads that open
// only at the right hour: tides that fall at night, thorns that sleep, shadow bridges under the
// moon, sun lenses that burn a crystal seal by day, and an iron giant that wanders off its
// trapdoor after dark. Spend the night in four realms and the Crimson Eclipse tears open.
// Saved fields are optional: region.secrets (opened ids), hero.nightRealms and hero.eclipse.
const secretKinds=[['shade','thorn','giant'],['tide','lens','shade'],['thorn','tide','giant'],['lens','shade','tide'],['thorn','giant','lens'],['lens','shade','giant']]
const secretBook={
  tide:{name:'Sunken vault',gate:'Tidal sluice',open:()=>p.night,
    hint:'The way is flooded. You cannot reach what lies beyond.'},
  thorn:{name:'Briar hollow',gate:'Thorn wall',open:()=>p.night,
    hint:'A wall of thorns blocks the way.'},
  shade:{name:'Moonlit reliquary',gate:'Broken bridge',open:()=>p.night,
    hint:'The bridge is broken. You cannot reach the chest.'},
  lens:{name:'Sunlit cache',gate:'Crystal seal',open:()=>current().secrets.includes('lens'),
    hint:'A crystal seal bars the way. It will not break.'},
  giant:{name:'Giant\'s trapdoor',hint:'An iron giant sleeps here. It will not move.'}
}
let secrets=[],gateState='',eclipsePortal=null

function secretRealm(){return p&&!trip()&&!sanctuaryReturn?current():null}

// Called from buildOverworld after the props and before the reachability prune, so the pocket is
// carved into rock that nothing else uses and its only way in is the gate.
function carveSecrets(){
  secrets=[];gateState='';eclipsePortal=null
  if(trip())return
  const R=seed(7717+zone*131)
  const used=new Set([0,2,17,vault(),...fires.map(f=>f.i),...wards,...meetingRooms[tz()]])
  const roads=roadLines.flat().filter((_,i)=>i%3===0)
  const landAt=(x,y)=>{const c=(x>>2)+N*(y>>2);return ground[c]&&!(riverMask&&riverMask[c])}
  const openLand=(x,y,r)=>{
    for(let j=-r;j<=r;j+=4)for(let i=-r;i<=r;i+=4)if(i*i+j*j<=r*r&&!landAt(x+i,y+j))return false
    return true
  }
  for(const kind of secretKinds[tz()]){
    let made=null
    if(kind==='giant'){
      const order=[...Array(20).keys()].filter(k=>!used.has(k))
      for(let i=order.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
      for(const k of order){
        const a=nodes[k],turn=R()*Math.PI*2
        for(let s=0;s<16&&!made;s++){
          const t=turn+s*Math.PI/8,ux=Math.cos(t),uy=Math.sin(t),x=a.x+ux*70,y=a.y+uy*70
          if(free(x,y,14)&&free(x-uy*44,y+ux*44,10))made={kind,anchor:k,x,y,side:{x:x-uy*44,y:y+ux*44}}
        }
        if(made){used.add(k);break}
      }
    }else for(let n=0;n<2400&&!made;n++){
      const loose=n>=900
      // A walled ruin on open ground, its single gap facing the nearest road.
      const x=Math.round(110+R()*1580),y=Math.round(540+R()*1150)
      if(!openLand(x,y,loose?26:38))continue
      if(nodes.some(a=>Math.hypot(a.x-x,a.y-y)<(loose?132:150)))continue
      let wet=false
      if(riverMask)for(let j=-52;j<=52&&!wet;j+=4)for(let i=-52;i<=52;i+=4)if(riverMask[((x+i)>>2)+N*((y+j)>>2)]){wet=true;break}
      if(wet)continue
      if(secrets.some(s=>Math.hypot(s.x-x,s.y-y)<300))continue
      let best=null
      for(const s of roads){const d=Math.hypot(s.x-x,s.y-y)-s.w;if(d<(loose?50:58)){best=null;break}if(!best||d<best.d)best={d,s}}
      if(!best||best.d>(loose?380:260))continue
      const dir=Math.atan2(best.s.y-y,best.s.x-x),cells=[]
      if(!free(x+Math.cos(dir)*60,y+Math.sin(dir)*60,8))continue
      for(let j=-50;j<=50;j+=2)for(let i=-50;i<=50;i+=2){
        const r=Math.hypot(i,j),c=((x+i)>>2)+N*((y+j)>>2)
        if(r<34){ground[c]=1;continue}
        if(r>46)continue
        let off=Math.abs(Math.atan2(j,i)-dir);if(off>Math.PI)off=2*Math.PI-off
        if(off<.36){ground[c]=1;if(!cells.includes(c))cells.push(c)}
        else ground[c]=0
      }
      made={kind,dir,x,y,gate:{x:x+Math.cos(dir)*40,y:y+Math.sin(dir)*40},cells}
      if(kind==='lens'){const lx=Math.round(x+Math.cos(dir)*82-Math.sin(dir)*30),ly=Math.round(y+Math.sin(dir)*82+Math.cos(dir)*30),l=free(lx,ly,8)?{x:lx,y:ly}:nearFree(lx,ly,8);made.lens=l}
    }
    if(made)secrets.push(made)
  }
}

// Gates are rock while shut, so heroes, foes and spirits all respect them with no new checks.
function applyGates(force){
  const r=secretRealm()
  if(!r)return
  r.secrets??=[]
  const key=secrets.map(s=>s.cells?+!!secretBook[s.kind].open():'').join('')
  if(key===gateState&&!force)return
  gateState=key
  for(const s of secrets)if(s.cells){const v=secretBook[s.kind].open()?1:0;for(const c of s.cells)ground[c]=v}
  // Nobody is left inside a gate that just closed.
  for(const a of [p,...(Array.isArray(enemies)?enemies:[]),allyUnit].filter(Boolean))if(!free(a.x,a.y,6))Object.assign(a,nearFree(a.x,a.y))
}
function prepareSecrets(){
  if(!p)return
  p.nightRealms??=[]
  const r=secretRealm()
  if(r)r.secrets??=[]
  applyGates(true)
}
function tickSecrets(){
  const r=secretRealm()
  if(!r)return
  applyGates()
  if(p.night&&!p.nightRealms.includes(zone)){
    p.nightRealms.push(zone)
    if(p.nightRealms.length===4&&!p.eclipse)say('☾ The moon bleeds red. Something waits beyond the eclipse.',3.5)
  }
  eclipsePortal=p.night&&p.nightRealms.length>=4&&!p.eclipse?spot(nodes[7].x+70,nodes[7].y-54,12):null
}
const giantAway=s=>p.night

function secretInteraction(){
  const r=secretRealm()
  if(!r)return null
  if(eclipsePortal&&D(p,eclipsePortal)<34&&!enemies.some(a=>a.eclipse&&a.hp>0))
    return {...eclipsePortal,prompt:'☾ Enter the Crimson Eclipse',act:openEclipse}
  for(const s of secrets){
    const book=secretBook[s.kind],done=r.secrets.includes(s.kind)
    if(s.kind==='giant'){
      if(D(p,s)<34){
        if(giantAway(s)&&!done)return {x:s.x,y:s.y,prompt:'✦ Open the trapdoor',act:()=>claimSecret(s)}
        if(!giantAway(s))return {x:s.x,y:s.y,prompt:'✦ Examine the giant',act:()=>secretHint(s)}
      }
      continue
    }
    if(s.lens&&D(p,s.lens)<28&&!r.secrets.includes('lens'))
      return {x:s.lens.x,y:s.lens.y,prompt:'✦ Examine the lens',act:()=>turnLens(s)}
    if(!done&&D(p,s)<30&&book.open())return {x:s.x,y:s.y,prompt:'✦ Open '+book.name.toLowerCase(),act:()=>claimSecret(s)}
    if(!book.open()&&D(p,s.gate)<44)return {...s.gate,prompt:'✦ Examine '+book.gate.toLowerCase(),act:()=>secretHint(s)}
  }
  return null
}
function secretHint(s){
  const book=secretBook[s.kind]
  dialog(book.gate||'Iron giant','<p>'+book.hint+'</p>',[['Continue',play]])
}
function turnLens(s){
  if(p.night){dialog('Lens','<p>Nothing happens.</p>',[['Continue',play]]);return}
  const r=current();r.secrets.push('lens');applyGates(true)
  chime(660);tone(990,.6,'sine',1320);burst(s.gate,'#fff2b0');burst(s.lens,'#fff2b0')
  save()
  dialog('Sun lens','<p>Sunlight bends through the lens and burns the crystal seal to glass dust. The cache beyond lies open.</p>',[['Continue',play]])
}
function claimSecret(s){
  const r=current()
  if(r.secrets.includes(s.kind))return
  r.secrets.push(s.kind)
  const runes=Math.round((700+lvl()*350)*(typeof ngRuneMult==='function'?ngRuneMult():1)),mat=(zone+secrets.indexOf(s))%6
  p.runes+=runes;p.ore+=3;p.stock[mat]=(p.stock[mat]||0)+2
  chime(523);tone(784,.5,'sine',1046);burst(s,'#ffe2a0');save()
  dialog(secretBook[s.kind].name,'<p>+'+runes+' runes · +3 ore · +2 '+material[mat]+'</p>',[['Continue',play]])
}

// The Crimson Eclipse: a secret foe for heroes who walked the night in four realms.
function openEclipse(){
  const at=eclipsePortal,max=Math.round((3200+lvl()*1700)*ngHealthMult())
  enemies.push({i:7,kind:'duelist',ward:false,eclipse:true,x:at.x,y:at.y-30,hx:at.x,hy:at.y-30,max,hp:max,
    boss:false,big:true,dir:Math.PI/2,state:'chase',timer:.6,flash:0,swing:0,step:0,frozen:0})
  chime(196);tone(98,1.2,'sawtooth',65);burst(at,'#ff3a3a')
  play();say('☾ The Crimson Eclipse descends',2.6)
}
function eclipseSlain(gain){
  p.eclipse=1;p.tears=(p.tears||0)+2;p.ore+=6
  const extra=Math.round(2400*(typeof ngRuneMult==='function'?ngRuneMult():1));p.runes+=extra
  eclipsePortal=null;save()
  dialog('Crimson Eclipse broken','<p>The red moon cracks and fades. Night is only night again.</p><p>+'+(gain+extra)+' runes · +6 ore · +2 tears</p>',[['Continue',play]])
}

function drawSecrets(){
  const r=secretRealm()
  if(!r)return
  const near=a=>Math.abs(a.x-p.x)<W/2+80&&Math.abs(a.y-p.y)<230
  for(const s of secrets){
    const book=secretBook[s.kind],done=r.secrets.includes(s.kind)
    if(s.kind==='giant'){
      if(!near(s))continue
      rect(s.x-14,s.y-10,28,20,'#3a2a1c');rect(s.x-12,s.y-8,24,16,done?'#1a1210':'#6b4a2a')
      rect(s.x-12,s.y-1,24,2,'#2a1c12');rect(s.x-2,s.y-6,4,3,'#c9a25a')
      const g=giantAway(s)?s.side:s
      shadow(g.x,g.y+4,22)
      poly('#4a4f5c',g.x-18,g.y+4,g.x-16,g.y-34,g.x,g.y-44,g.x+16,g.y-34,g.x+18,g.y+4)
      poly('#6c7383',g.x-12,g.y,g.x-10,g.y-30,g.x,g.y-38,g.x+2,g.y)
      rect(g.x-7,g.y-34,4,2,p.night?'#ffb35a':'#2a2d36');rect(g.x+3,g.y-34,4,2,p.night?'#ffb35a':'#2a2d36')
      if(!p.night)label('z',g.x+16,g.y-48+Math.sin(time*2)*3,10,'#c9d2e6')
      continue
    }
    if(s.lens&&near(s.lens)){
      const lit=r.secrets.includes('lens')
      shadow(s.lens.x,s.lens.y,9);rect(s.lens.x-3,s.lens.y-16,6,16,'#5a4c3a')
      disk(s.lens.x,s.lens.y-20,7,lit?'#fff0b8':p.night?'#3c4560':'#cfe8ff')
      if(!lit&&!p.night)glow(s.lens.x,s.lens.y-20,22,'#fff6c066')
    }
    if(near(s.gate)&&!book.open()){
      ctx.save();ctx.translate(s.gate.x,s.gate.y);ctx.rotate(s.dir)
      if(s.kind==='tide'){rect(-9,-17,18,34,'#2b6f8acc');for(let k=0;k<4;k++)rect(-6+(k%2)*5,-13+k*8+Math.sin(time*2+k)*2,7,1,'#9fe6ff')}
      if(s.kind==='thorn')for(let k=-16;k<=16;k+=5){poly('#2f4a24',-4,k,8,k-3,-2,k+4);poly('#6b1d2a',2,k+2,10,k,4,k+5)}
      if(s.kind==='shade'){rect(-8,-16,18,32,'#05040a');rect(-8,-16,18,2,'#3a2f4a');rect(-8,14,18,2,'#3a2f4a')}
      if(s.kind==='lens'){poly('#bfeaff',-3,-16,4,-8,-2,0,5,8,-3,16,-6,0);glow(0,0,20,'#9fe6ff55')}
      ctx.restore()
    }else if(near(s.gate)&&s.kind==='shade'&&p.night){
      ctx.save();ctx.translate(s.gate.x,s.gate.y);ctx.rotate(s.dir)
      for(let k=-8;k<10;k+=4)rect(k,-13,3,26,'#8a7bd0aa');glow(0,0,26,'#9f8cff44');ctx.restore()
    }
    if(near(s)&&!done){brassBox(s.x,s.y);if(book.open())label('✦',s.x,s.y-20+Math.sin(time*3)*2,11,'#ffe2a0')}
  }
  if(eclipsePortal&&near(eclipsePortal)){
    const e=eclipsePortal,pulse=1+Math.sin(time*3)*.08
    glow(e.x,e.y-20,60*pulse,'#ff202066')
    ctx.strokeStyle='#ff4a4a';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(e.x,e.y-22,16*pulse,26*pulse,0,0,7);ctx.stroke();ctx.lineWidth=1
    disk(e.x,e.y-22,11,'#2a0408')
  }
}
function markSecrets(mark){
  const r=secretRealm()
  if(!r)return
  for(const s of secrets)if(!r.secrets.includes(s.kind))mark(s,'#ffe2a0','◇',16)
  if(eclipsePortal)mark(eclipsePortal,'#ff4a4a','☾',20)
}
// Secrets are hinted only in the field notes: the second and fourth note of each realm.
const secretWhispers={
  tide:'The sisters bailed the low cellar only after dark, when the moon drew the water back to sea.',
  thorn:'From the gardener\'s ledger: the briars turn their faces to the sun, and close their arms when it is gone.',
  shade:'The bridgewright laid his last span in dark stone. Only moonlight was ever strong enough to hold it.',
  lens:'At noon the glassmakers turned their great lens on the seal, and the crystal ran like water.',
  giant:'The iron watchman sleeps on his door through the day. When the lamps are lit he walks his rounds.'
}
function noteWhisper(id){
  const z=Math.floor(id/4),k=[1,3,2].indexOf(id%4),kind=secretKinds[z]?.[k]
  return kind?'<p><i>'+secretWhispers[kind]+'</i></p>':''
}
function secretRumour(){return ''}
function oldRumour(){
  const s=secrets.find(s=>!current().secrets?.includes(s.kind))
  return s?'Carved beneath the survey: “'+secretBook[s.kind].hint+'”':''
}
