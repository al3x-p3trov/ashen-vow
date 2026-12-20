// Fast travel on a parchment map: pick a land, then a flame. Every warp costs a few runes.
function flamePins(z){
  const r=realmRecord(z),at=r.flames||[[300,1500],[900,900],[1500,400]]
  const names=['Wayfarer’s Flame','Hearth of Exiles','Last Vigil']
  return at.map(([x,y],j)=>({x,y,name:names[j],lit:r.lit.includes(j)}))
}
const travelBuildBase=build
build=function(...a){
  const out=travelBuildBase(...a)
  if(p&&!trip()&&!sanctuaryReturn){const r=realmRecord(zone);if(r)r.flames=fires.map(f=>[Math.round(f.x),Math.round(f.y)])}
  return out
}
function drawWarpArt(z){
  const m=$('warpArt').getContext('2d')
  if(z===zone&&!trip()){drawAtlas(m);return}
  const ink=m.createRadialGradient(180,180,40,180,180,260)
  ink.addColorStop(0,'#cdb385');ink.addColorStop(1,'#8c7350')
  m.fillStyle=ink;m.fillRect(0,0,360,360)
  const R=seed(3100+z)
  m.strokeStyle='#5b452c66'
  for(let i=0;i<90;i++){const x=20+R()*320,y=20+R()*320;m.beginPath();m.moveTo(x-5,y+4);m.lineTo(x,y-5);m.lineTo(x+5,y+4);m.stroke()}
}
travel=function(i=zone,back=level){
  const r=realmRecord(i)
  dialog('Fast travel · '+realmTitle(i),'<div style="display:flex;gap:10px;align-items:center;justify-content:center">'+
    '<div id="warpMap" style="position:relative;flex:none;width:min(52vh,260px);height:min(52vh,260px)"><canvas id="warpArt" width="360" height="360" style="width:100%;height:100%"></canvas></div>'+
    '<div id="routes" style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;flex:1"></div></div>'+
    '<p id="warpPick">'+r.lit.length+'/3 flames discovered · Warping rests your hero and resets common foes.</p>',[['Back',back]])
  drawWarpArt(i)
  flamePins(i).forEach((a,j)=>{
    const b=document.createElement('button')
    b.className='pin';b.textContent=(a.lit?'♦ ':'♢ ')+(a.lit?a.name:'Undiscovered');b.disabled=!a.lit
    b.style.cssText='position:absolute;margin:0;transform:translate(-50%,-50%);left:'+Math.min(78,Math.max(22,a.x/18))+'%;top:'+Math.min(90,Math.max(10,a.y/18))+'%;min-height:32px;padding:0 5px;font-size:11px;white-space:nowrap;background:#17151de6;color:'+(a.lit?'#ffd986':'#9a9288')
    b.onclick=()=>{
      tone(420)
      const short=p.runes<warpFee
      $('warpPick').textContent=a.name+' · ◆ '+p.runes+' '
      const go=document.createElement('button')
      go.textContent=short?'Not enough runes ('+warpFee+' ◆)':'Warp · '+warpFee+' ◆';go.disabled=short;go.className='primary'
      go.onclick=()=>warp(i,j);$('warpPick').append(go)
    }
    $('warpMap').append(b)
  })
  // The lands sit where they do on the continent.
  for(const z of realmGrid.flat()){
    const b=document.createElement('button'),open=!!realmRecord(z).lit.length
    if(z>=crownRealms&&!open){$('routes').append(document.createElement('span'));continue}
    b.textContent=(z===i?'✦ ':'')+realms[z][0];b.disabled=!open||z===i
    b.style.cssText='margin:0;min-height:40px;font-size:11px;padding:0 3px'
    b.onclick=()=>travel(z,back);$('routes').append(b)
  }
  if(realmRecord(9).lit?.length){const b=document.createElement('button');b.textContent=(i===9?'✦ ':'')+realms[9][0];b.disabled=i===9;b.onclick=()=>travel(9,back);$('routes').append(b)}
}
