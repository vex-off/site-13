import {$,limit} from './scenes.js'
let ac,bus,air,score,loop,noise
let enabled=false,dialog=false,index=0,bellsAt=0
let volume=.4
export function playNote(hz,duration,amount,fadeIn=.02,to=hz,output=bus,delay=0){
  if(!ac||!enabled)return
  const t=ac.currentTime+delay,voice=ac.createOscillator(),gain=ac.createGain()
  voice.frequency.setValueAtTime(hz,t)
  voice.frequency.exponentialRampToValueAtTime(to,t+duration)
  gain.gain.setValueAtTime(.0001,t)
  gain.gain.exponentialRampToValueAtTime(amount,t+fadeIn)
  gain.gain.exponentialRampToValueAtTime(.0001,t+duration+.01)
  voice.connect(gain);gain.connect(output)
  voice.start(t);voice.stop(t+duration+.02)
}
function rustle(freq,peak,duration){
  if(!ac||!enabled)return
  const start=ac.currentTime,source=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain()
  source.buffer=noise;filter.type='lowpass';filter.frequency.value=freq
  gain.gain.setValueAtTime(peak,start)
  gain.gain.exponentialRampToValueAtTime(.0001,start+duration)
  source.connect(filter);filter.connect(gain);gain.connect(bus)
  source.start(start,Math.random());source.stop(start+duration)
}
function init(){
  ac=new (window.AudioContext||window.webkitAudioContext)()
  bus=ac.createGain();bus.gain.value=0;bus.connect(ac.destination)
  score=ac.createGain();score.gain.value=1;score.connect(bus)
  noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate)
  const data=noise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  const wind=ac.createBufferSource();wind.buffer=noise;wind.loop=true
  const filter=ac.createBiquadFilter();filter.type='bandpass'
  filter.frequency.value=350;filter.Q.value=.49
  air=ac.createGain();air.gain.value=.06
  wind.connect(filter);filter.connect(air);air.connect(score);wind.start()
  for(const [hz,level] of [[55,.082],[82.4,.046],[110.3,.043],[164.62,.029],[220.5,.015]]){
    const drone=ac.createOscillator(),gain=ac.createGain(),vib=ac.createOscillator(),depth=ac.createGain()
    drone.frequency.value=hz;gain.gain.value=level;vib.frequency.value=.13+hz*.00017
    depth.gain.value=level*.64;vib.connect(depth);depth.connect(gain.gain)
    drone.connect(gain);gain.connect(score);vib.start();drone.start()
  }
}
function mix(){
  if(!ac)return
  bus.gain.setTargetAtTime(enabled&&!document.hidden&&!dialog?volume:0,ac.currentTime,.11)
}
export function silence(on){dialog=on;mix()}
export function impact(){
  playNote(144,1.8,.82,.014,29);playNote(60,2.1,.55,.09,32)
  rustle(460,.88,1.7)
}
export function foot(){rustle(1100,.11,.096);playNote(125,.11,.055,.01,55)}
export function chime(base=440){
  playNote(base,1.9,.13);playNote(base*1.5,2,.07,.07);playNote(base*2.013,1.5,.05,.09)
}
export function ambience(p,speed){
  if(!enabled||!ac)return
  const t=ac.currentTime
  const gain=p>.78&&p<=1?0:1
  score.gain.setTargetAtTime(gain,t,.22)
  air.gain.setTargetAtTime(p===-1?.053:.048+limit(speed*.8)*.58,t,.14)
  if(t>bellsAt&&gain){
    const notes=[220,329.63,493.88,440,261.63,392,329.63,246.94,220,329.63,523.25,493.88]
    const note=notes[index%notes.length]*(p===-1?.5:1)
    playNote(note,4.8,.11,.24,note,score)
    playNote(note*2.003,2.7,.039,.08,note*2,score)
    playNote(note*1.5,4.7,.048,.29,note*1.5,score,.6)
    index++;bellsAt=t+(index%3===0?4.7:2.55)
  }
}
export function wireSound(report){
  document.addEventListener('visibilitychange',mix)
  $('sound').onclick=async()=>{
    try{
      if(!ac)init()
      await ac.resume()
      enabled=!enabled;mix()
      const label=enabled?'Couper le son':'Activer le son'
      $('sound').title=label;$('sound').setAttribute('aria-label',label)
      $('sound').setAttribute('aria-pressed',String(enabled))
      $('sound-label').textContent=enabled?'Son activé':'Son coupé'
      if(enabled)chime(330)
    }catch{report('Le son est indisponible sur ce navigateur.')}
  }
}
