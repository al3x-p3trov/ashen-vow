const $=id=>document.getElementById(id),canvas=typeof document==='undefined'?new OffscreenCanvas(1,1):$('view'),screenCtx=canvas.getContext('2d',{alpha:false})
let ctx=screenCtx
function paintInto(context,fn){
  const previous=ctx
  try{ctx=context;fn()}finally{ctx=previous}
}
let W,H,time=0,scene
function seed(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))}
function disk(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
function poly(c,...p){ctx.beginPath();for(let i=0;i<p.length;i+=2)ctx.lineTo(Math.round(p[i]),Math.round(p[i+1]));ctx.closePath();ctx.fillStyle=c;ctx.fill()}
function glow(x,y,r,c){let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');rect(x-r,y-r,2*r,2*r,g)}
function resize(){H=288;W=Math.round(H*innerWidth/innerHeight);canvas.width=W;canvas.height=H;scene=null;ctx.imageSmoothingEnabled=false}
if(typeof document!=='undefined')resize()
function landscape(){
let rand=seed(270),x=W*.72,y=92
let g=ctx.createLinearGradient(0,0,0,240)
;['#191528','#633042','#ce5447','#ffa35a','#592635'].forEach((c,i)=>g.addColorStop(i/4,c))
rect(0,0,W,H,g)
for(let i=0;i<320;i++)rect(rand()*W,rand()*98,1,1,'#ffdea071')
glow(x,y,135,'#ff613d')
disk(x,y,56,'#ff9348');disk(x,y,54,'#ffdb85')
for(let i=0;i<180;i++){
let a=rand()*W,b=rand()*155
for(let j=0;j<12;j++)rect(a+rand()*65,b+rand()*6,rand()*36,rand()*1.5,b<60?'#34192d29':'#c44c3826')
}
function ridge(base,amp,c,trees){
let d=0
for(let i=0;i<W;i++){
d=d*.965+rand()*4-2
let h=base+d+amp*(Math.sin(i*.029)+.45*Math.sin(i*.071))
rect(i,h,1,H-h,c)
if(trees&&rand()<.22)pine(i,h+3,rand()*trees+5,c)
}}
ridge(152,17,'#af4746');ridge(165,13,'#883441')
let k=x-41
function tower(a,b,w,h,c){
rect(a-w/2,b,w,h,c);rect(a-w*.65,b,w*1.3,4,c)
poly(c,a-w*.65,b,a,b-w*1.9,a+w*.65,b)
rect(a,b-w*2.35,1,w,c)
for(let i=0;i<h-4;i+=7)for(let j=-1;j<2;j++)if(rand()<.38)rect(a+j*w*.27,b+i+5,1,3,'#ff9852')
}
for(let i=0;i<9;i++)tower(k-49+i*11,117+rand()*20,8,50,'#682c39')
rect(k-38,121,75,45,'#431f30')
for(let [a,b,w] of [[-24,98,11],[14,91,9],[0,76,15],[-9,104,10],[28,108,10],[-35,114,8],[6,112,12]])tower(k+a,b,w,164-b,'#391d2d')
poly('#451f31',k,42,k+22,47,k+13,47,k+19,50,k,48)
for(let i=0;i<9;i++){
let a=k+27+i*16
rect(a,149,17,5,'#482032');rect(a,152,4,43,'#482032')
poly('#482032',a,153,a+11,153,a+3,162)
poly('#482032',a+17,153,a+9,153,a+17,162)
}
poly('#391d2d',k-84,212,k-42,143,k+28,138,k+60,201)
ridge(184,13,'#512137',12)
ridge(209,18,'#2c192b',25)
for(let i=0;i<12;i++){
let a=x+50+rand()*88,b=44+rand()*67
poly('#341829',a-5,b-2,a,b,a+4,b-3,a,b+2)
}
for(let i=0;i<35;i++)pine(W-rand()*54,245,40+rand()*97,'#181220')
ridge(265,10,'#100e19',12)
let a=W*.79
ctx.save();ctx.translate(Math.floor(a),216)
poly('#0e0d17',-96,72,-63,47,-46,42,-52,32,-27,20,-42,15,-26,5,-12,5,0,-1,30,4,76,18,W,0,W,72)
for(let i=0;i<100;i++){
let b=rand()*150-35,d=Math.abs(b)*.27+rand()*20+2
rect(b,d,rand()*13,rand()*3,'#45202d77')
}
poly('#c75a38',-41,15,-26,5,-14,5,0,-1,28,4,1,1,-17,8,-25,7)
let ink='#100e19',rim='#ffad59'
poly(ink,-8,-39,8,-43,18,-2,7,-2,0,-25,-7,-3,-18,0)
poly('#ce633d',-9,-34,-16,-4,-12,-6,-5,-34)
poly(ink,-9,-61,7,-62,13,-42,6,-29,-12,-35,-16,-49)
poly(rim,-16,-49,-10,-59,-6,-58,-13,-48,-12,-39)
poly('#4c2832',-12,-48,5,-53,-9,-45,-11,-38)
poly(ink,-8,-70,-3,-76,4,-74,7,-65,3,-58,-6,-59)
poly(rim,-9,-70,-4,-76,2,-75,-5,-73,-6,-69)
rect(-9,-67,6,1,'#ff632b')
poly('#391c2a',-3,-72,3,-73,5,-65,1,-62)
poly('#6c1624',-9,-60,5,-64,23,-57,41,-58,72,-45,88,-48,69,-37,55,-39,72,-27,50,-31,30,-40,42,-29,12,-38,3,-54)
poly('#b52727',-10,-61,6,-65,26,-59,45,-60,70,-49,84,-50,70,-46,41,-56,24,-54,5,-60)
poly('#ad2323',9,-57,31,-50,46,-46,62,-34,37,-44)
poly(ink,-15,-44,-10,-39,-18,-32,-21,-36)
poly('#f7bb78',-20,-35,-16,-31,-45,-4,-42,-12)
poly('#65404a',-17,-34,-15,-31,-45,-4)
poly(ink,-26,-37,-24,-39,-12,-29,-14,-27)
ctx.restore()
g=ctx.createLinearGradient(0,0,W*.64,0);g.addColorStop(0,'#0e0c18');g.addColorStop(.46,'#140e1ae8');g.addColorStop(1,'#190e1700');rect(0,0,W,H,g)
for(let i=0;i<16000;i++)rect(rand()*W,rand()*H,1,1,rand()<.5?'#ffffff08':'#0000000c')
scene=document.createElement('canvas');scene.width=W;scene.height=H;scene.getContext('2d').drawImage(canvas,0,0)
}
function pine(x,y,h,c){rect(x-1,y-h,2,h,c);for(let i=0;i<4;i++){let b=y-h+i*h*.17,w=h*(.09+i*.035);poly(c,x,b,x-w,b+h*.4,x,b+h*.34,x+w,b+h*.4)}}
function titleArt(){if(!scene)landscape();ctx.drawImage(scene,0,0);for(let i=1;i<95;i++){
let x=(i*167+time*(4+i%5))%W,y=H-((i*97+time*(6+i%13))%H)
rect(x+4*Math.sin(time+i),y,1,i%3?1:2,'#ff995699')
}}

// Telegraph the actual danger area. Rings leave the centre clear until a separate strike.
function zoneWarning(z){
  const inner=z.inner||0,progress=Math.max(0,Math.min(1,1-z.t/z.max)),friendly=z.friendly
  const faint=friendly?'#68caff32':'#ed311a36',strong=friendly?'#b3ffff44':'#ec5d2860'
  function ring(radius,color){
    ctx.beginPath();ctx.arc(z.x,z.y,radius,0,Math.PI*2)
    if(inner){ctx.moveTo(z.x+inner,z.y);ctx.arc(z.x,z.y,inner,0,Math.PI*2,true)}
    ctx.fillStyle=color;ctx.fill()
  }
  ctx.save()
  ring(z.r,faint);ring(inner+(z.r-inner)*progress,strong)
  ctx.strokeStyle=friendly?'#9dfbff':z.t<=.32?'#fff5ce':'#ff8853'
  ctx.lineWidth=z.t<.32?2:1.2
  for(let r of inner?[inner,z.r]:[z.r]){ctx.beginPath();ctx.arc(z.x,z.y,r,0,Math.PI*2);ctx.stroke()}
  if(!friendly&&z.t<=.32&&D(p,z)>=inner&&D(p,z)<z.r&&!p.roll)label('ROLL',p.x,p.y+23,10)
  ctx.restore()
}
function windWarning(a){
  const type=a.type
  if(areaMoves.has(type))return
  const progress=Math.max(0,Math.min(1,1-a.timer/a.wind)),line=a.timer<=.32?'#fff7dd':'#ffb65c'
  if(type==='blink'){
    if(Number.isFinite(a.toX)){
      ctx.beginPath();ctx.arc(a.toX,a.toY,15,0,Math.PI*2);ctx.strokeStyle=line;ctx.stroke()
      disk(a.toX,a.toY,progress*9,'#dab0ff88')
    }
    return
  }
  if(meleeMoves.has(type)){
    sector(a,a.range,a.half,'#ff331c40','#ff996c')
    sector(a,a.range*progress,a.half,'#ff2b2069',line)
    if(a.timer<=.32&&arcHit(a,p,a.range+5,a.half)&&!p.roll)label('ROLL',p.x,p.y+22,10,'white')
    return
  }
  const rage=a.boss&&a.phase>1,n=type==='arrow'||type==='snipe'?1:type==='fan'?rage?7:5:rage?16:12
  for(let j=0;j<n;j++){
    const t=a.dir+(type==='orbit'||type==='spiral'?j*2*Math.PI/n:(j-(n-1)/2)*.24)
    ctx.beginPath();ctx.moveTo(a.x,a.y)
    ctx.lineTo(a.x+Math.cos(t)*a.range,a.y+Math.sin(t)*a.range)
    ctx.strokeStyle='#ff623c55';ctx.lineWidth=3;ctx.stroke()
    ctx.beginPath();ctx.moveTo(a.x,a.y)
    ctx.lineTo(a.x+Math.cos(t)*a.range*progress,a.y+Math.sin(t)*a.range*progress)
    ctx.lineWidth=1.1;ctx.strokeStyle=line;ctx.stroke()
  }
}
function specialist(a,cape,metal){
  const type=a.kind
  if(type==='cinder'||type==='tollkeeper'||type==='bulwark'||type==='eater'){
    rect(-8,-27,15,6,metal);rect(-6,-24,12,2,'#241622')
    for(let d of [-1,1])poly(cape,d*8,-10,d*6,-21,d*12,-24,d*11,-14,d*14,-8)
    if(type==='cinder')for(let i=-6;i<=6;i+=4)poly('#ff8c35',i,-26,i+1,-30-Math.sin(time*7+i)*3,i+3,-26)
    if(type==='tollkeeper'){rect(-8,-28,16,2,'#fff2a1');disk(0,-32,4,'#c89a5f');disk(0,-32,2,'#553e33')}
    if(type==='bulwark'){rect(-11,-20,10,19,'#262531');rect(-10,-19,8,17,'#99714a');rect(-8,-18,2,15,'#eebe6d')}
    if(type==='eater')for(let d of [-1,1])poly('#b190ff',d*6,-21,d*11,-37,d*3,-28)
  }
  if(['siren','shade','prism','herald','mortar'].includes(type)){
    poly(cape,-9,-18,-7,-29,-1,-36,7,-24,5,-27,-3,-26)
    for(let d of [-1,1])poly(cape,d*4,-16,d*9,-19,d*13,1,d*5,-4)
    if(type==='prism'||type==='herald')for(let j=0;j<3;j++){
      let t=time*2+Math.PI*2*j/3,x=Math.cos(t)*13,y=-22+Math.sin(t)*7
      poly(accent,x-2,y,x,y-5,x+2,y,x,y+4)
    }
    if(type==='mortar'){rect(2,-17,13,9,'#27212b');rect(3,-16,11,4,'#966f55');rect(12,-18,3,11,'#ebaa5a')}
  }
  if(['duelist','mantis','thornbow'].includes(type)){
    poly(cape,-5,-25,-14,-32,-14,-28,-20,-34,-15,-24,4,-21)
    poly(metal,-6,-12,-15,-24,-14,-12,-6,-8)
    if(type==='mantis')for(let d of [-1,1])poly('#daefa1',d*4,-26,d*12,-35,d*6,-23)
  }
}
function forgedArm(type,metal){
  const tint=['#ff843c','#ceaa71','#4de4f4','#bce2ef','#dba3ef','#aace56','#d5d0ff','#e793ff','#ffaf49','#f1be62','#8b81f0','#ffd885'][type-12]
  rect(-1,-18,2,22,'#97744b')
  if(type===12||type===17){poly(tint,-5,-24,10,-22,14,-10,2,-13,-5,-19);rect(-2,-22,5,7,metal)}
  else if(type===13){disk(3,-21,6,tint);disk(4,-20,4,'#282434');rect(0,-19,1,16,tint)}
  else if(type===14||type===15){rect(-1,-28,2,33,metal);poly(tint,-1,-24,0,-36,6,-21,1,-25,0,-21)}
  else if(type===16){for(let d of [-1,1])poly(tint,d*2,0,d*6,-17,d*5,-3)}
  else if(type===18||type===23){poly(tint,-2,-1,-4,-16,0,-29,3,-15,2,-1);rect(-6,-4,12,2,metal)}
  else if(type===21){poly(tint,-5,-21,6,-5,-4,13,1,-4);rect(-5,-19,1,32,metal)}
  else{
    if(type===20)for(let j=0;j<4;j++)disk(j*3,-16-j,1.3,metal)
    let x=type===20?11:0
    disk(x,-21,5,tint);disk(x,-21,3,'#463c4d');rect(x-1,-23,2,4,'#fffec7')
  }
}
