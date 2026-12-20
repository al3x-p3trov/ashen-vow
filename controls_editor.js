// Touch layout editor: drag, scale and fade each on-screen control. The layout belongs to
// this device, not to a journey, so it lives in its own localStorage key.
const hudKey='ashen-vow-hud-layout'
const hudIds=['pad','light','heavy','roll','guard','cast','flask','art','ride','rest','bag','atlas']
const hudNames={pad:'Stick',light:'Light',heavy:'Heavy',roll:'Roll',guard:'Guard',cast:'Cast',flask:'Flask',art:'Skill',ride:'Ride',rest:'Rest',bag:'Gear',atlas:'Map'}
const hudPresets=['Default Arc','Compact Souls','Left-Handed Mirror','Two-Thumb Minimal']
let hudLayout=null

function readHudLayout(){
  try{
    const raw=JSON.parse(localStorage.getItem(hudKey)||'null')
    if(!raw)return null
    if(typeof raw!=='object'||!raw.items||typeof raw.items!=='object')throw Error()
    const items={}
    for(const id of hudIds){
      const v=raw.items[id];if(!v)continue
      if(![v.xPct,v.yPct,v.scale,v.opacity].every(Number.isFinite))throw Error()
      items[id]={xPct:clampHud(v.xPct,0,1),yPct:clampHud(v.yPct,0,1),scale:clampHud(v.scale,.75,1.35),opacity:clampHud(v.opacity,.45,1)}
    }
    return {preset:hudPresets.includes(raw.preset)?raw.preset:'Custom',items}
  }catch{localStorage.removeItem(hudKey);return null}
}
const clampHud=(n,a,b)=>Math.min(b,Math.max(a,n))
function writeHudLayout(){
  try{hudLayout?localStorage.setItem(hudKey,JSON.stringify(hudLayout)):localStorage.removeItem(hudKey)}catch{}
}
// Safe-area insets, read once from a probe element.
function safeInsets(){
  const d=document.createElement('div')
  d.style.cssText='position:fixed;inset:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)'
  document.body.append(d);const s=getComputedStyle(d)
  const out={t:parseFloat(s.paddingTop)||0,r:parseFloat(s.paddingRight)||0,b:parseFloat(s.paddingBottom)||0,l:parseFloat(s.paddingLeft)||0}
  d.remove();return out
}
function clearHudStyles(){
  for(const id of hudIds){const el=$(id);if(!el)continue;for(const k of ['left','top','right','bottom','scale','opacity'])el.style[k]='';if(id==='rest')el.style.translate=''}
}
// Puts each control's centre at its stored fraction of the screen, kept inside the safe area.
function applyHudLayout(){
  clearHudStyles()
  if(!hudLayout||$('controls').hidden)return
  const W=innerWidth,H=innerHeight,s=safeInsets(),m=4,box=$('controls').getBoundingClientRect()
  for(const [id,v] of Object.entries(hudLayout.items)){
    const el=$(id);if(!el)continue
    const w=el.offsetWidth*v.scale,h=el.offsetHeight*v.scale
    const cx=clampHud(v.xPct*W,s.l+m+w/2,W-s.r-m-w/2),cy=clampHud(v.yPct*H,s.t+m+h/2,H-s.b-m-h/2)
    el.style.right=el.style.bottom='auto'
    // Offsets are relative to the #controls box, which may be inset from the screen edge.
    el.style.left=(cx-el.offsetWidth/2-box.left)+'px';el.style.top=(cy-el.offsetHeight/2-box.top)+'px'
    if(id==='rest')el.style.translate='50% 0'
    el.style.scale=String(v.scale);el.style.opacity=String(v.opacity)
  }
}
// Current centre of every control as screen fractions, with its scale and opacity.
function measureHud(){
  const items={}
  for(const id of hudIds){
    const el=$(id);if(!el)continue
    const r=el.getBoundingClientRect(),old=hudLayout?.items[id]
    items[id]={xPct:(r.left+r.width/2)/innerWidth,yPct:(r.top+r.height/2)/innerHeight,scale:old?.scale??1,opacity:old?.opacity??1}
  }
  return items
}
function presetLayout(name){
  hudLayout=null;applyHudLayout()
  if(name==='Default Arc')return null
  const items=measureHud()
  if(name==='Left-Handed Mirror')for(const v of Object.values(items))v.xPct=1-v.xPct
  if(name==='Compact Souls'){
    // Pull the action cluster toward the lower right corner and shrink it a little.
    for(const id of ['light','heavy','roll','guard','cast','flask','art']){const v=items[id];v.xPct=1-(1-v.xPct)*.82;v.yPct=1-(1-v.yPct)*.86;v.scale=.88}
  }
  if(name==='Two-Thumb Minimal')for(const [id,v] of Object.entries(items)){v.scale=['light','roll','pad'].includes(id)?1:.82;v.opacity=['light','roll','pad'].includes(id)?.85:.6}
  return {preset:name,items}
}
// The stick follows the pad: on the right half when the pad has been moved there.
function padOnRight(){const v=hudLayout?.items?.pad;return !!v&&v.xPct>.5}

function hudOverlaps(){
  const rects=hudIds.map(id=>[id,$(id)?.getBoundingClientRect()]).filter(([,r])=>r&&r.width)
  const bad=new Set()
  for(let i=0;i<rects.length;i++)for(let j=i+1;j<rects.length;j++){
    const [a,ra]=rects[i],[b,rb]=rects[j]
    if(ra.left<rb.right-8&&rb.left<ra.right-8&&ra.top<rb.bottom-8&&rb.top<ra.bottom-8){bad.add(a);bad.add(b)}
  }
  return bad
}

let hudEdit=null
function controlsEditor(back=()=>pause()){
  const before=hudLayout?JSON.parse(JSON.stringify(hudLayout)):null
  show('play');mode='edit'
  hudLayout??={preset:'Default Arc',items:measureHud()}
  applyHudLayout()
  const veil=document.createElement('div');veil.id='hudEditor'
  veil.innerHTML='<div id="hudPill"><b id="hudName">Tap a control</b>'+
    '<span>Scale <button data-k="s-">−</button><i id="hudScale">100%</i><button data-k="s+">+</button></span>'+
    '<span>Opacity <button data-k="o-">−</button><i id="hudOpacity">100%</i><button data-k="o+">+</button></span>'+
    '<button data-k="preset" id="hudPreset"></button><button data-k="reset">Reset</button><button data-k="done" class="primary">Save &amp; Close</button><button data-k="cancel">Cancel</button></div>'
  document.body.append(veil)
  hudEdit={selected:null,drag:null,back,before,veil}
  const refresh=()=>{
    const sel=hudEdit.selected,v=sel&&hudLayout.items[sel]
    $('hudName').textContent=sel?hudNames[sel]:'Tap a control'
    $('hudScale').textContent=v?Math.round(v.scale*100)+'%':'—'
    $('hudOpacity').textContent=v?Math.round(v.opacity*100)+'%':'—'
    $('hudPreset').textContent='Preset · '+(hudLayout?.preset||'Default Arc')
    const bad=hudOverlaps()
    for(const id of hudIds){const el=$(id);if(!el)continue;el.classList.toggle('hudPicked',id===sel);el.classList.toggle('hudOverlap',bad.has(id))}
  }
  hudEdit.refresh=refresh
  veil.querySelector('#hudPill').onclick=e=>{
    const k=e.target.dataset?.k;if(!k)return
    tone(380)
    const v=hudEdit.selected&&hudLayout.items[hudEdit.selected]
    if(k==='s-'&&v)v.scale=clampHud(Math.round((v.scale-.05)*100)/100,.75,1.35)
    if(k==='s+'&&v)v.scale=clampHud(Math.round((v.scale+.05)*100)/100,.75,1.35)
    if(k==='o-'&&v)v.opacity=clampHud(Math.round((v.opacity-.05)*100)/100,.45,1)
    if(k==='o+'&&v)v.opacity=clampHud(Math.round((v.opacity+.05)*100)/100,.45,1)
    if(/^[so][-+]$/.test(k)&&hudLayout)hudLayout.preset='Custom'
    if(k==='preset'){
      const i=hudPresets.indexOf(hudLayout?.preset)
      const name=hudPresets[(i+1)%hudPresets.length]
      hudLayout=presetLayout(name)||{preset:'Default Arc',items:measureHud()}
    }
    if(k==='reset')hudLayout={preset:'Default Arc',...{items:(presetLayout('Default Arc'),measureHud())}}
    if(k==='done'||k==='cancel'){closeControlsEditor(k==='done');return}
    applyHudLayout();refresh()
  }
  veil.onpointerdown=e=>{
    if(e.target.closest('#hudPill'))return
    const hit=hudIds.find(id=>{const r=$(id)?.getBoundingClientRect();return r&&r.width&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom})
    hudEdit.selected=hit||null
    if(hit){
      const v=hudLayout.items[hit]
      hudEdit.drag={id:hit,dx:v.xPct*innerWidth-e.clientX,dy:v.yPct*innerHeight-e.clientY,pointer:e.pointerId}
      try{veil.setPointerCapture(e.pointerId)}catch{}
    }
    refresh()
  }
  veil.onpointermove=e=>{
    const d=hudEdit?.drag;if(!d||d.pointer!==e.pointerId)return
    const v=hudLayout.items[d.id]
    v.xPct=clampHud((e.clientX+d.dx)/innerWidth,0,1);v.yPct=clampHud((e.clientY+d.dy)/innerHeight,0,1)
    hudLayout.preset='Custom';applyHudLayout();refresh()
  }
  veil.onpointerup=veil.onpointercancel=()=>{
    if(!hudEdit?.drag)return
    // Store the clamped spot so a layout never saves a position off screen.
    const id=hudEdit.drag.id,r=$(id).getBoundingClientRect()
    Object.assign(hudLayout.items[id],{xPct:(r.left+r.width/2)/innerWidth,yPct:(r.top+r.height/2)/innerHeight})
    hudEdit.drag=null;refresh()
  }
  refresh()
}
function closeControlsEditor(keep){
  if(!hudEdit)return
  const {veil,back,before}=hudEdit
  for(const id of hudIds)$(id)?.classList.remove('hudPicked','hudOverlap')
  veil.remove();hudEdit=null
  if(keep){if(hudLayout?.preset==='Default Arc'&&!Object.values(hudLayout.items).some(v=>v.scale!==1||v.opacity!==1))hudLayout=null;writeHudLayout()}
  else hudLayout=before
  applyHudLayout();mode='menu';back()
}

hudLayout=readHudLayout()
{
  const showBase=show
  show=function(next){showBase(next);if(next==='play')applyHudLayout()}
}
addEventListener('resize',()=>{if(!$('controls').hidden)applyHudLayout()})
