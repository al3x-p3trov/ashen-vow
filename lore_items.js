// Item lore: one place for what every item is, what it does and where it came from.
// itemInfo(ref) feeds the merchant inspector; ref is {k:kind, id}. Lists are append-only, like
// the item tables they describe. Entries are [category, lore]; mechanics come from the item tables.
const itemLore={
  weapon:[
    'The plain blade of the exiled watch. Nothing about it is remarkable, which is why it never failed its owner.',
    'Abbey guards held the tide-stairs with these. A long reach keeps the drowned at a respectful distance.',
    'Forged to break gates, then used to break the men behind them. It swings like a falling bell.',
    'A pair of skinning knives that learned a second trade. Quick hands were the only armour their owner had.',
    'Lit from within by a sliver of the old sun. Each cut drinks a little warmth back for its bearer.',
    'Thornwild trappers dragged boars from the brush with these hooks. The habit carried over to people.',
    'A hunter\'s bow strung with abbey reed. Its arrows hum the same low note the marsh birds sing.',
    'Braided from briar that would not stop growing. Every third lash opens what the first two loosened.',
    'Catacomb duellists favoured glass over steel; it reflects the spells it parries back into the hand. Their duels ended quickly, or not at all.',
    'Bastion sappers split shields with this before the siege ladders went up. Iron yields to it like bark.',
    'A scholar\'s staff that grew heavy with study. Its bolt is a sentence the old mages never finished.',
    'The blade of a knight who refused the eclipse. When it rings, fire remembers the shape of a circle.',
    'A cook\'s cleaver from the Cinder Regent\'s kitchens. It was never cleaned, and the ground still smoulders.',
    'Pilgrims leaned on these up the long roads. A good last blow gives a weary walker their breath back.',
    'The bell-ringers of the abbey carried glaives so the tolling could be heard by the dead as well. The bells are silent now; the glaives are not.',
    'Whalers of the drowned coast threw these through three ribs at once. Salt keeps the edge bright.',
    'Twin fangs taken from a moth the size of a mule. They bite deepest where the prey cannot see.',
    'Rootbreakers cleared frozen fields for the planting that never came. Ice parts before them.',
    'Shards of a mirror that once showed the Oracle her own face. Thrown, they always find their way home.',
    'A censer of opal incense. Its smoke is slow, and so is anyone who breathes it.',
    'A flail of Bastion links. Shields offer no comfort: the chain simply comes round the side.',
    'Siege crossbows were meant to be mounted on walls. Someone stubborn carried one off by hand.',
    'A lantern-staff carried on night patrol. Its light seeks out anything that hides from it.',
    'A choir blade from before the eclipse. Every heavy stroke is a note of an old dawn hymn.',
    'The Cinder Regent carried this halberd through his own burning hall. The embers never learned to go out.',
    'Reaped the drowned on the abbey shore when the tide choir sang. It still pulls at whatever stands near.',
    'The Briar Queen cut her way out of her own garden with it. The thorns grew back on the blade.',
    'Forged from the frame of the Oracle\'s mirror. Each edge cuts the same wound twice.',
    'Swung by the Bastion clockmakers to set the great bells. Its weight keeps perfect time.',
    'The blade that split the eclipse from the sun, or so the Nightspire guards claim. Black light spills from its edge.',
    'A rapier of salt-glass from the penal isle. Its point is cold enough to crack frozen flesh.',
    'A staff of living root from the gloaming isle. It reaches for the ankles of the unwary.',
    'A spear built around a star-reading astrolabe. Thrown, it charts a course back to its owner.',
    'A katana carried by a hunter of hunters. It drinks deeper with every cut.',
    'The blade of the bell-hunter who stalks the roads by night. Its ring is the last thing many travellers heard.',
    'Forged in the deepest dark to remember the dawn. When swung, the morning remembers it too.'
  ],
  shield:[
    'Oak and a little iron. Light enough to raise in a hurry, which is usually when it matters.',
    'A Bastion kite shield, heavy as a door. Most blows simply stop against it.',
    'Moon-silver over ash wood. It turns blows aside and gives a little focus back for each one.'
  ],
  spell:[
    'The first lesson of every apprentice: a small star, thrown straight. It still finds its mark.',
    'A ring of winter called down at once. The abbey sisters used it to calm flood-maddened beasts.',
    'Embers flung in a fan. Thornwild charcoal-burners learned it to clear brush, then wolves.',
    'Three blades of moonlight that wait in the air and choose their own targets. A patient caster need not aim.',
    'A greatsword of starlight swept in one arc. Its maker never held a real sword in his life.',
    'Pulls the world inward for a moment. Catacomb scholars used it to gather scattered bones.',
    'A spear of storm. Shields are no use against something that does not need to touch them.',
    'A prayer of morning light that closes wounds and clears poison. It was the last hymn of the choir.',
    'Black fire from the hearth of a forgotten god. It burns what a body thinks it can afford to lose.',
    'A pot of oil and powder. Unrefined, effective and loud.',
    'A pot of salt-ice from the drowned coast. It shatters into frost that weakens armour.',
    'Small curved knives coated in bitter oil. They open wounds that will not close.',
    'Shards of the sky as it looked the night the stars stopped. They hunt in threes.',
    'A sorcery that calls down falling stars. The old astronomers used it to light their observatories.',
    'Breath of the salt crucible, where the bells were cast. It scorches the ground it touches.',
    'A spear of sunlight saved from before the eclipse. It has not dimmed in a hundred years.',
    'An arc of blood-light favoured by those who bargain with arcane powers. The price is paid by whoever it touches.',
    'River silt raised as a mist. Those caught in it slow down and sicken.'
  ],
  spirit:[
    'A hound that followed its master past death. It still runs ahead to scout.',
    'A shieldbearer of the Bastion who held a gate for three days. He holds your enemies the same way.',
    'A choir bowman who sang between shots. His arrows still keep time.',
    'A maiden who froze the flood to save her abbey. She is cold, but not unkind.',
    'A knight who burned with the Regent\'s keep and refused to stop fighting. His armour is still hot.',
    'Not a spirit at all, but your own reflection, borrowed for a while. It asks for blood in payment.',
    'A thrall chained to a great bell. When it tolls, nothing near it can move.',
    'A beast of the gloaming roots, more plant than animal. It waits in the brush for its prey.',
    'A brass sentinel built to guard an observatory. It keeps firing long after its masters died.',
    'A seraph made of starlight. It remembers when the sky still moved.'
  ],
  armor:[
    'The undyed garb of the exiled. It weighs almost nothing and remembers nothing.',
    'Leather cured in the ash pits. It breathes, so its wearer can keep running.',
    'Mail worn by abbey wardens. Salt water and spellfire both slide off its rings.',
    'A coat sewn with thorns. It keeps something of everyone it helps to put down.',
    'Plate from the Bastion armoury. Its wearer can take a blow and finish the swing.',
    'Panoply of the eclipse court. Its owners counted on striking second and striking hardest.',
    'Scrap riveted into a jacket by people who could not afford better. It works well enough.',
    'Hide worn by the forest hunters. Quiet, light and cheap to mend.',
    'A wool coat in many layers, each from a different road. It has walked further than you have.',
    'Mail sewn with bone by the warden of a buried yard. It does not give easily.',
    'A cloak hung with amber charms. Sailors swore by them; storms rarely agreed.',
    'Ogre hide stretched over iron plate. Getting knocked down in it takes real effort.',
    'A dark wool cloak worn by the flour-runners. Many pockets, all of them hidden.',
    'Robes of the Silt Choir, still damp from the river. Spells come easier to those who sing.',
    'Plate of the bell-hunters, blackened so it does not shine at night. The hunters wanted to be heard, never seen.',
    'A raiment woven from the light of the cradle. It is warm, like a morning no one remembers.'
  ],
  charm:[
    'A warm stone taken from a hearth that never went out. Holding it feels like coming home.',
    'A green feather found on the road. Carrying it makes the way feel shorter.',
    'A blue feather that smells of rain. Thought flows more easily near it.',
    'A crimson spur worn by a forgotten rider. It still wants to go faster.',
    'An eye of polished star-glass. It sees where a spell should land.',
    'Wind caught and woven into a cord. Breath comes back sooner while you wear it.',
    'A silver cup shaped like the moon. Whatever it holds refreshes the mind.',
    'An ivory plate from an old breastplate. Blows land a little softer.',
    'A ferryman\'s knot. Tied once, it never comes undone.',
    'The last oar of a boat that never came back. Someone carved a name on it, then scratched it out.',
    'A bronze measuring rule. Its owner measured everything twice and cut only once.',
    'A small key that fits no lock anyone has found. Yet.',
    'A spun penny, worn smooth. It always lands the way you need.',
    'A thin metal tine that hums when struck. Its note makes the class skill come sooner.',
    'The heart of a kiln, still warm. Smiths of the Ashlands set one under every anvil.',
    'A dove carved from coal by a prisoner of the Regent. It lightens the burden of those who carry it.',
    'A pearl from the abbey ebb-tide. Its glow steadies a wandering mind.',
    'A chip of the abbey breakwater. The sea broke against it for a thousand years and lost.',
    'A ring of woven briar. It scratches its wearer so that enemies cannot.',
    'A fang from the Thornwild hives. It stings on behalf of whoever holds it.',
    'A star drawn in chalk by catacomb scholars, then hardened by a spell. It sharpens sorcery.',
    'A glass eye from the Oracle\'s court. It sees the next breath before you take it.',
    'A crank pin from the Bastion war engines. It keeps everything turning.',
    'A coin press stamp of the old treasury. Runes seem to multiply around it.',
    'A coin minted at twilight in the Nightspire. It is worth more each evening.',
    'A ray of light that fell from the eclipse. It still glows faintly in the dark.',
    'A music box that plays three notes and stops. It was a lullaby for a king who could not sleep.',
    'A brooch of antler worn by the Queen. She wore it the night she chose the tide.',
    'A thumb cast in iron by the smith who refused to melt the bells. It is heavier than it looks.',
    'A signet too narrow for any adult finger. Someone small wore it, long ago.',
    'A conch that still echoes with a hymn held underwater for a century. Hold it to your ear and the hymn continues.',
    'A tear of crystallised grief from the star that halted the morning. It is beautiful and it is not kind.',
    'A keyring left by the flour-runners who fled the Regent. One key is missing.',
    'A silver stirrup forged for the riders who patrol the eclipsed hours. It still rings faintly at a gallop.',
    'A locket that once held a portrait. Its owner forgot whose face it was.',
    'A lens from a tower built to measure a frozen star. The crack runs straight through the sky.',
    'A band braided from the last wick pulled from the pale sun. It burns without smoke and never shortens.',
    'Warm as an ordinary morning no one alive has ever seen. Whoever holds it remembers what the light was for.'
  ],
  tear:[
    'A pale bubble that hardens on contact. It takes a blow so you need not.',
    'A green tear that loosens tired limbs. Drink it and keep running.',
    'A blue tear that clears the mind and stretches every spell. Scholars hoarded them for long nights of study.',
    'A red tear that knits flesh, slowly but surely. Patience is the only price.',
    'A spiked tear that rewards the decisive strike. It punishes hesitation in equal measure.',
    'A tear of shroud-flame. Everything you do burns a little brighter.'
  ],
  good:[
    'Scrap iron from broken carts and fallen gates. Every smith wants some.',
    'Hide scraped from a beast of the road. Tough enough to make into straps.',
    'A rag of torn cloth. Useful for bandages, wicks and wiping blades.',
    'A shard of bone. Grave-diggers and hunters both trade in these.',
    'A bundle of wild herbs. Healers turn them into remedies, cooks into stew.',
    'A drop of hardened amber with something tiny caught inside. Powder-wrights pay well for a clear drop.',
    'A coin from before the eclipse. Collectors pay well for the old king\'s face.',
    'Black powder in an oiled pouch. Keep it dry and away from flames.'
  ],
  part:[
    'A fang from an ash-wolf. Bowyers set them into grips.',
    'The membrane of a cave bat, thin as paper and twice as strong. Tailors stretch it over light frames.',
    'A shell plate from a shore crawler. Light armour, if you have the patience.',
    'A spore sac that bursts at a touch. Alchemists handle it with gloves.',
    'Dust from a grave that would not stay closed. It is restless, even in a jar.',
    'The tongue of a mimic chest. Still twitches when you open your pack.',
    'Marrow from an ogre\'s bone. Rich, foul and very useful.'
  ],
  material:[
    'Resin of the ash trees, bled in the Ashlands before the fires. It still smells of the old forest.',
    'Silk spun by the abbey worms in the flooded crypts. It never rots, even underwater.',
    'Glass from the catacomb kilns, clear as still water. The scholars ground lenses from it.',
    'An ember that will not go out, from the Bastion forges. It is warm enough to hold, barely.',
    'A pearl from the drowned coast, cold to the touch. Spirits seem to gather near it.',
    'A bloom that only opens under the eclipse. Its petals glow faintly in the dark.'
  ],
  stone:[
    'A rough stone from the shallow mines. The first step of every smith\'s apprentice.',
    'A denser stone from deeper seams. Weapons begin to remember their shape.',
    'Stone from mines where the light gives out. It rings when struck.',
    'Stone from under the Bastion. Smiths say it hums with old oaths.',
    'Stone from the deepest shafts, where miners stopped coming back. What they found there is now in your pack.',
    'An ancient slab of smithing stone, older than the kingdom. Only the finest work is worthy of it.'
  ],
  somber:[
    'A somber stone, grey and quiet. Unique weapons accept nothing else.',
    'A somber stone with a faint inner glow. It brightens near unique steel.',
    'A somber stone streaked with silver. The streaks shift when no one is looking.',
    'A somber stone that is always cold. Frost forms on it on summer days.',
    'A somber stone that seems to listen. Smiths whisper to it before the first blow.',
    'An ancient somber slab. It is said only one weapon in a generation deserves it.'
  ],
  bearing:[
    'A bell bearing from the shallow mines. Its toll calls up common stone.',
    'A bell bearing from the deep quarries. Its toll calls up dense stone.',
    'A bell bearing from a far spire. Its toll calls up the deepest stone.',
    'A bell bearing taken from a sunken grotto. It rings with a somber note.',
    'A bell bearing from a salt crucible. Its note is heavier than its size.',
    'A bell bearing from the roots of a strange isle. It rings even when held still.',
    'The bell of a bone-peddler who walked the battlefields after dark. Its toll calls up hides, fangs and bones.',
    'The bell of a grease-wright who oiled blades for coin and kept no names. Its toll smells of pitch and powder.',
    'The bell of a herbalist who knew every realm\'s soil by smell. Its toll calls up resins, silks and blooms.',
    'A bell grown over with grave-glovewort. Spirits gather to its sound.'
  ],
  misc:{
    ore:'Rough ore that jewellers use to temper charms. Smiths have moved on to cut stone.',
    seed:'A golden seed. Planted at a flame, it lets you carry one more flask.',
    scrap:'A scrap of an old survey map. Enough of them reveal something nobody else has drawn.',
    grease:'A pot of blade grease. One coat lasts a fight or two.',
    knife:'A bundle of throwing knives, balanced and plain. They fly true for anyone with a steady wrist.',
    dew:'Dew gathered from grave-glovewort at dawn. Spirits drink it and grow stronger.',
    gnomon:'The shadow-pin of a great sundial. It casts a shadow even without the sun.',
    moonHand:'The hand of a clock that counted the moon. It points somewhere no map shows.',
    astrolabe:'A star-reader\'s instrument, its rings frozen in place. It is waiting for the sky to move.'
  }
}

const loreCat={weapon:'Armament',shield:'Shield',spell:'Sorcery / Tool',spirit:'Spirit echo',armor:'Armour',charm:'Charm',tear:'Crystal tear',
  good:'Common good',part:'Monster part',material:'Realm material',stone:'Smithing material',somber:'Smithing material',bearing:'Bell bearing',
  ore:'Jeweller\'s material',gnomon:'Key item',moonHand:'Key item',astrolabe:'Key item',seed:'Key item',scrap:'Key item',grease:'Consumable',knife:'Tool',dew:'Spirit material'}

// Which forge ranks a stone is used for, e.g. "Forges standard weapons +3 to +4".
function stoneUse(track,tier){
  const ranks=[]
  if(track==='somber'){for(let n=1;n<=10;n++)if(somberSteps[n]===tier)ranks.push(n)}
  else for(let n=1;n<=15;n++)if(standardSteps[n][0]===tier)ranks.push(n)
  const span=ranks.length>1?'+'+ranks[0]+' to +'+ranks.at(-1):'+'+ranks[0]
  return 'Forges '+(track==='somber'?'unique':'standard')+' weapons '+span
}

function itemInfo(ref){
  prepareGoods();prepareSpoils();prepareSmithing()
  const k=ref.k,id=ref.id
  const lore=k in itemLore&&Array.isArray(itemLore[k])?itemLore[k][id]||'':itemLore.misc[k]||''
  const info={cat:loreCat[k]||'Item',lore,short:'',held:null,owned:false,stack:true,compare:'',name:ref.name||''}
  if(k==='weapon'){
    const w=weapons[id];info.name=w[0];info.stack=false;info.owned=p.owned[0].includes(id)
    if(isSomber(id))info.cat='Unique armament'
    info.short=w[1]+' base · '+scalingLabel(id).replace(/^[^·]*· /,'')+' · '+w[6]
    const mine=damage(),theirs=damage(id),diff=theirs-mine
    info.compare=diff?'<span class="'+(diff>0?'up':'down')+'">'+(diff>0?'+':'')+diff+' dmg</span> vs '+gear()[0]:'Same damage as '+gear()[0]
  }else if(k==='armor'){
    const a=vestments[id],cur=vestments[p.armor||0];info.name=a[0];info.stack=false;info.owned=p.armors?.includes(id)
    info.short=Math.round(a[2]*100)+'% guard · '+a[3]+' poise · '+a[1]+' wt · '+a[4].split(' · ').slice(1).join(' · ')
    const wt=a[1]-cur[1],g=Math.round((a[2]-cur[2])*100)
    info.compare='<span class="'+(wt<=0?'up':'down')+'">'+(wt>0?'+':'')+wt+' wt</span> · <span class="'+(g>=0?'up':'down')+'">'+(g>0?'+':'')+g+'% guard</span> vs '+cur[0]
  }else if(k==='charm'){info.name=trophyNames[id];info.stack=false;info.owned=p.trophies.includes(id);info.short=charmsList[id]
    if(!info.lore)info.lore='A jewel cut from the stone of '+realms[Math.min(5,Math.floor((id-14)/2))][0]+'. Its facets catch a light that is no longer there.'}
  else if(k==='spirit'){const e=spiritEchoes[id];info.name=e[0];info.stack=false;info.owned=p.spirits?.includes(id);info.short=(e[1]?e[1]+' focus':'25% health')+' · '+e[4]}
  else if(k==='tear'){info.name=crystalTears[id][0];info.stack=false;info.owned=p.tears?.includes?.(id)||p.vialTears?.includes(id);info.short=crystalTears[id][1]}
  else if(k==='shield'){info.name=shields[id];info.stack=false;info.owned=p.owned[1].includes(id);info.short=['Blocks 72% · 18 stamina','Blocks 90% · 26 stamina','Blocks 80% · 20 stamina and restores focus'][id]}
  else if(k==='gnomon'||k==='moonHand'||k==='astrolabe'){info.name={gnomon:'Gnomon',moonHand:'Moon-hand',astrolabe:'Astrolabe'}[k];info.stack=false;info.short='Key item'}
  else if(k==='spell'){info.name=spells[id];info.stack=false;info.owned=p.owned[2].includes(id);info.short=spellDesc(id)}
  else if(k==='good'){info.name=goodNames[id];info.held=p.goods[id];info.short='Crafting good · Sells for '+goodPrice[id]+' ◆'}
  else if(k==='part'){info.name=partNames[id];info.held=p.parts[id];info.short='Hunter\'s bench and field kit ingredient'}
  else if(k==='material'){info.name=material[id];info.held=p.stock[id];info.short='Realm material · Crafting, spirits and charms'}
  else if(k==='stone'||k==='somber'){prepareSmithing();info.name=(k==='stone'?stoneNames:somberNames)[id];info.held=p[k==='stone'?'stones':'somber'][id];info.short=stoneUse(k==='stone'?'stones':'somber',id)}
  else if(k==='bearing'){info.name=bellBearings[id][0];info.stack=false;info.owned=p.bearings?.includes(id);info.short='Stocks the Twin-Bell Shrine for good'}
  else if(k==='ore'){info.name='Smithing ore';info.held=p.ore;info.short='Tempers charms (Hero → Charms)'}
  else if(k==='seed'){info.name='Golden seed';info.held=p.seeds;info.stack=false;info.short='+1 flask capacity at a flame'}
  else if(k==='scrap'){info.name='Cartographer scrap';info.held=p.scraps||0;info.short='Collect them to complete a hidden survey'}
  else if(k==='grease'){info.short='Coats your weapon for 45s';info.stack=false}
  else if(k==='knife'){info.held=p.tools??0;info.short='+2 tool charges (up to 8)';info.stack=false}
  else if(k==='dew'){info.name='Spirit-dew';info.held=p.dew||0;info.short='Tempers spirit echoes from +6 to +10'}
  return info
}
