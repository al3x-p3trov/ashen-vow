// Original, synthesized music and foley. No audio decoding, timers or media downloads.
let scoreOn=false,songNote=0,nextNote=0,songZone=-1,noise=null,mixer=null
try{scoreOn=localStorage.getItem('av-score')==='1'}catch{}
function readyAudio(){
  if(silent)return false
  try{
    if(!audio||audio.state==='closed'){
      audio=new (window.AudioContext||window.webkitAudioContext)()
      mixer=audio.createGain();mixer.gain.value=.78;mixer.connect(audio.destination)
      const rate=audio.sampleRate
      noise=audio.createBuffer(1,Math.ceil(rate*.31),rate)
      const data=noise.getChannelData(0),rand=seed(3197)
      for(let i=0;i<data.length;i++)data[i]=rand()*2-1
    }
    if(audio.state==='suspended'||audio.state==='interrupted')audio.resume().catch(()=>{})
    return true
  }catch{return false}
}
function note(hz,len,type,end,volume,attack=.009,delay=0){
  if(!readyAudio())return
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay
  o.type=type;o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(Math.max(12,end),t+len)
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(volume,t+attack)
  g.gain.exponentialRampToValueAtTime(.0001,t+len)
  o.connect(g);g.connect(mixer);o.start(t);o.stop(t+len+.01)
}
function tone(hz,len=.16,type='sine',end=hz*.45){
  try{note(hz,len,type,end,type==='sawtooth'?.041:.082)}catch{}
}
function brush(hz,length=.17,volume=.095){
  if(!readyAudio())return
  try{
    const t=audio.currentTime,s=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain()
    s.buffer=noise;f.type='bandpass';f.Q.value=.7
    f.frequency.setValueAtTime(hz,t);f.frequency.exponentialRampToValueAtTime(hz*.31,t+length)
    g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.0001,t+length)
    s.connect(f);f.connect(g);g.connect(mixer);s.start(t);s.stop(t+length)
  }catch{}
}
function chime(base){
  if(!readyAudio())return
  for(let i=0;i<3;i++){
    let f=base*[1,1.5,2.4][i];note(f,1.6-i*.2,'sine',f*.997,.053,.025,.113*i)
  }
}
function score(){
  if(!scoreOn||silent||time<nextNote||mode!=='play')return
  const fight=enemies.some(a=>a.hp>0&&a.boss&&!inactive(a))
  const roots=[110,98,130.81,116.54,87.31,82.41]
  const steps=[
    [0,7,10,3,7,12,10,7],[0,5,12,8,7,5,2,7],
    [0,4,7,11,7,12,14,7],[0,3,6,10,15,12,10,6],
    [0,7,3,0,10,7,3,7],[0,1,7,12,15,10,8,7]
  ]
  if(songZone!==zone){songZone=zone;songNote=0}
  const i=songNote++%16,root=roots[zone]*(i>7?.75:1),length=fight?.44:.82
  nextNote=time+length
  try{
    if(i%4===0){
      note(root,3.8,'sine',root*.994,.045,.36)
      note(root*1.5,3.2,'triangle',root*1.496,.019,.24)
    }
    const f=root*2*2**(steps[zone][i%8]/12)
    if(i!==7&&i!==15)note(f,1.9,'sine',f*.998,.022,.05)
    if(fight){note(88,.32,'triangle',34,.076,.008);if(i%2)brush(630,.19,.076)}
  }catch{}
}
function soundMode(){return silent?'Muted':scoreOn?'Score + FX':'Sound FX'}
function cycleSound(){
  if(silent){silent=false;scoreOn=false}
  else if(!scoreOn)scoreOn=true
  else silent=true
  applyAudio()
}
function applyAudio(){
  try{localStorage.setItem('av-muted',+silent);localStorage.setItem('av-score',+scoreOn)}catch{}
  speaker()
  if(mixer)mixer.gain.setTargetAtTime(silent?0:.78,audio.currentTime,.025)
  if(!silent)chime(330)
}
