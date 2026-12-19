const $=id=>document.getElementById(id),canvas=$('view'),ctx=canvas.getContext('2d',{alpha:false})
let W,H,time=0,scene
function seed(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))}
function disk(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
function poly(c,...p){ctx.beginPath();for(let i=0;i<p.length;i+=2)ctx.lineTo(Math.round(p[i]),Math.round(p[i+1]));ctx.closePath();ctx.fillStyle=c;ctx.fill()}
function glow(x,y,r,c){let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');rect(x-r,y-r,2*r,2*r,g)}
function resize(){H=288;W=Math.round(H*innerWidth/innerHeight);canvas.width=W;canvas.height=H;scene=null;ctx.imageSmoothingEnabled=false}
resize()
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
