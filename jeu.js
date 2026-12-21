import {$,view,limit,ease,media,atmosphere} from './scenes.js'
import {demon,burst} from './demon.js'
import {foot,playNote,impact} from './son.js'

export const places=[
  ['Le jeu','Autel brisé','autel'],
  ['Galerie','Puits des souvenirs','puits'],
  ['Journal','Mur des condamnés','mur'],
  ['Démo','Porte scellée','porte']
]
const ring=[.133,.355,.645,.867]
const embers=[[.049,.44],[.265,.23],[.727,.19],[.951,.39]]
const markers=[],lights=[]
let worldW=0,floor=0,scale=1,pos=.5,camera=0,dir=1,walk=0,height=0,vy=0
let destination=null,clock=0,locked=true,near=-1,padDir=0,padA=false,padX=false,keyFocus=null
let actions,found,step=0,lightTarget=-1
const held=new Set()
let touchControls=new Map()
export function initGame(events,collected){
  actions=events;found=collected
  places.forEach(([label,name,id],i)=>{
    const b=document.createElement('button')
    b.className='spot '+id
    b.setAttribute('aria-label',label+' · '+name)
    b.innerHTML='<span class="place-label">'+label+'<i></i></span><span class="prop"></span>'
    b.onclick=()=>travel(i)
    followOnTab(b,()=>ring[i])
    $('stations').append(b);markers.push(b)
  })
  embers.forEach(([x,y],i)=>{
    const b=document.createElement('button');b.className='secret'
    b.setAttribute('aria-label','Examiner l’éclat du sanctuaire '+(i+1))
    b.innerHTML='<svg><use href="#gem"/></svg>'
    b.style.left=x*100+'%';b.style.top=y*100+'%'
    b.onclick=()=>actions.collect(i+5)
    followOnTab(b,()=>x)
    $('sparks').append(b);lights.push(b)
  })
  $('world').addEventListener('click',e=>{
    if(!e.target.closest('button')&&!locked){
      destination={x:limit((camera+e.clientX)/worldW,.035,.965),id:-1}
    }
  })
  for(const button of $('touch').querySelectorAll('button')){
    const name=button.dataset.control
    button.addEventListener('pointerdown',e=>{
      button.setPointerCapture(e.pointerId)
      touchControls.set(e.pointerId,name)
      if(name==='jump')jump()
      if(name==='use')use()
      e.preventDefault()
    })
    button.addEventListener('lostpointercapture',e=>touchControls.delete(e.pointerId))
    button.addEventListener('click',e=>{if(e.detail===0){if(name==='use')use();if(name==='jump')jump()}})
  }
  $('help').innerHTML='<span><kbd>Q</kbd><kbd>D</kbd> Se déplacer</span><span><kbd>Espace</kbd> Sauter</span><span><kbd>E</kbd> Interagir</span>'
  updateLights()
}
function followOnTab(button,at){
  button.onfocus=()=>{
    if(button.matches(':focus-visible'))keyFocus=at()
  }
  button.onblur=()=>{keyFocus=null}
}
export function updateLights(){
  lights.forEach((b,i)=>b.hidden=found.has(i+5))
}
export function resizeGame(){
  const {w,h}=view
  worldW=Math.max(w*1.12,948,Math.min(1.34*h,1650))
  scale=limit(Math.min(h/760,worldW/1190),.55,1.51)
  floor=h*.79
  const firstView=limit((w*.5-Math.max(69,86*scale))/worldW,.078,.145)
  ring[1]=.5-firstView;ring[2]=.5+firstView
  $('world').style.width=worldW+'px'
  $('world').style.setProperty('--u',scale+'px')
  markers.forEach((b,i)=>b.style.left=ring[i]*100+'%')
  camera=follow(pos)
  if(destination&&destination.id>=0)destination.x=ring[destination.id]
}
function follow(x){return limit(x*worldW-view.w*.5,0,worldW-view.w)}
export function startGame(skip){
  $('hell').hidden=false
  clock=(skip||media.matches)?3:0
  pos=.5;dir=1;near=-1;destination=null;vy=height=walk=0;locked=false
  clearKeys();resizeGame();updateLights()
  $('hell').classList.toggle('awaken',clock>1)
  if(!skip)impact()
  $('interact').textContent=''
}
export function clearKeys(){
  held.clear();touchControls.clear();padDir=0;padA=padX=false;keyFocus=null
}
function jump(){
  if(locked||height>0||clock<1.2)return
  vy=810*scale;playNote(180,.22,.11,.015,380)
}
function use(){
  if(locked||clock<1.2)return
  if(lightTarget!==-1)actions.collect(lightTarget)
  else if(near!==-1)actions.open(near)
  else actions.open('menu')
}
export function travel(i){
  if(locked)return
  clearKeys();destination={x:ring[i],id:i}
  if(media.matches){pos=destination.x;camera=follow(pos);destination=null;actions.open(i)}
}
export function gameKey(e,down){
  const k=e.key.toLowerCase()
  if(!down){held.delete(k);return}
  if(['arrowleft','arrowright','arrowup','a','q','d','w','z','e',' '].includes(k)){
    if(e.target.closest('button')&&k===' '&&e.target.matches(':focus-visible'))return
    e.preventDefault()
    if(k==='e'){if(!e.repeat)use()}
    else if(k===' '||k==='arrowup'||k==='z'||k==='w'){if(!e.repeat)jump()}
    else held.add(k)
  }
}
function pad(){
  if(!navigator.getGamepads)return
  let g
  try{g=Array.from(navigator.getGamepads()).find(p=>p?.connected)}catch{return}
  padDir=0
  if(!g)return
  const on=n=>g.buttons[n]?.pressed
  const a=on(0),b=on(2)
  if(a&&!padA)jump()
  if(b&&!padX)use()
  padA=a;padX=b
  const axis=g.axes[0]
  padDir=on(14)?-1:on(15)?1:Math.abs(axis)>.24?Math.sign(axis):0
}
export function gameFrame(dt,t,paused){
  if(!paused){clock+=dt;pad()}
  const now=paused?0:dt
  const buttons=Array.from(touchControls.values())
  const left=held.has('q')||held.has('a')||held.has('arrowleft')||buttons.includes('left')
  const right=held.has('d')||held.has('arrowright')||buttons.includes('right')
  let move=paused||clock<1.2?0:Number(right)-Number(left)||padDir
  if(move){destination=null;keyFocus=null}
  const distance=now*limit(view.w*.54,305,900)/worldW
  if(destination&&clock>=1.2&&!paused){
    const dx=destination.x-pos
    move=Math.sign(dx)
    if(Math.abs(dx)<=distance){
      pos=destination.x;move=0
      if(height<=0){
        const id=destination.id;destination=null
        if(id>=0)actions.open(id)
      }
    }
  }
  if(move){
    dir=move;pos=limit(pos+distance*move*(destination?1.12:1),.033,.967)
    walk+=now*9;step+=now
    if(step>.215&&!height){foot();step=0}
  }
  if(vy||height){
    height+=vy*now;vy-=2130*scale*now
    if(height<=0){height=vy=0;foot()}
  }
  const center=follow(keyFocus??pos)
  camera+=(center-camera)*(media.matches?1:1-Math.exp(-7*now))
  const shake=media.matches?0:Math.sin(clock*66)*Math.pow(1-limit(clock/.47),2)*13
  $('world').style.transform='translate3d('+(-camera)+'px,'+shake+'px,0)'
  if(clock>.82)$('hell').classList.add('awaken')
  const across=i=>Math.abs(pos-i)*worldW
  const active=ring.findIndex(x=>across(x)<85*scale)
  if(active!==near){
    near=active
    markers.forEach((b,i)=>b.classList.toggle('near',i===active))
  }
  const close=embers.findIndex(([x],i)=>across(x)<55*scale&&!found.has(i+5))
  lightTarget=close<0?-1:close+5
  const prompt=lightTarget>=0?'Examiner l’éclat':near===-1?'':places[near][1]
  if($('interact').textContent!==prompt)$('interact').textContent=prompt
  const x=pos*worldW-camera
  $('interact').style.left=limit(x,102,view.w-102)+'px'
  const rise=ease(.24,1.2,clock)
  $('fade').style.opacity=1-ease(.03,.46,clock)
  $('treize').style.opacity=ease(.78,1.99,clock)
  $('treize').style.transform='translate(-50%,'+((1-ease(.66,2.1,clock))*48)+'px)'
  atmosphere(t,0,true,camera)
  demon(x,floor+shake,scale,dir,walk,move,height,t,rise,clock)
  burst(clock,x,floor,scale)
}
