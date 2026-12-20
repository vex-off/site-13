import {$,resize,view,media,limit,c} from './scenes.js'
import {intro,marks,prepareIntro,resizeIntro,resetIntro} from './prologue.js'
import {wireSound,ambience,chime} from './son.js'
import {initGame,resizeGame,gameFrame,gameKey,startGame,clearKeys,travel} from './jeu.js'
import {wirePages,collect,found,openPage} from './pages.js'

let hub=false,p=0,limitY=0,last=0,now=0,goal=null,started=false
let noticeId=0
history.scrollRestoration='manual'
window.scrollTo(0,0)
function notice(text){
  clearTimeout(noticeId)
  $('notice').textContent=text
  noticeId=setTimeout(()=>$('notice').textContent='',3200)
}
function onResize(){
  resize()
  if(hub)resizeGame()
  else{
    resizeIntro()
    const oldLimit=limitY
    limitY=Math.max(1,$('space').offsetHeight-innerHeight)
    if(oldLimit&&Math.abs(oldLimit-limitY)>80)window.scrollTo(0,p*limitY)
  }
}
function mode(inHell){
  hub=inHell
  document.body.classList.toggle('hub',inHell)
  for(const name of ['prologue','skip','space'])$(name).hidden=inHell
  for(const name of ['hell','fragments','menu'])$(name).hidden=!inHell
  document.title=(hub?'13 — Le sanctuaire':'13 — La Chute')+' · VexLab'
  goal=null;clearKeys()
  window.scrollTo(0,0)
}
function land(skip=false){
  if(hub)return
  mode(true);startGame(skip)
  if(skip)chime(220)
}
function replay(to=0){
  mode(false);onResize();resetIntro()
  p=to;window.scrollTo(0,to*limitY)
  $('fade').style.opacity=0
}
function go(i){
  if(!hub)land(true)
  travel(i)
}
function seek(to){
  if(to===1){land(true);return}
  goal=to
  window.scrollTo(0,to*limitY)
  if(media.matches)p=to
}
function releaseScroll(){goal=null}
let lastPad=[]
function gamepadNavigation(){
  if(!navigator.getGamepads)return
  let g
  try{g=Array.from(navigator.getGamepads()).find(p=>p?.connected)}catch{return}
  if(!g)return
  const buttons=g.buttons.map(b=>b.pressed)
  buttons[12]||=g.axes[1]<-.6
  buttons[13]||=g.axes[1]>.6
  const press=i=>buttons[i]&&!lastPad[i]
  if($('modal').open){
    if(press(1)||press(9))$('close').click()
    else if(press(0)){
      const active=document.activeElement
      if(active?.tagName==='VIDEO'){
        if(active.paused)active.play().catch(()=>{})
        else active.pause()
      }else if(active?.closest('dialog'))active.click()
    }else if([12,13,14,15].some(press)){
      const controls=Array.from($('modal').querySelectorAll('button:enabled,video'))
      const i=controls.indexOf(document.activeElement)
      const step=press(12)||press(14)?-1:1
      controls[(i+step+controls.length)%controls.length].focus()
    }
  }else if(press(9)){
    if(hub)openPage('menu')
    else land(true)
  }else if(!hub){
    if(press(2)&&!$('soul-secret').hidden)$('soul-secret').click()
    else if(press(12))seek(marks.findLast(m=>m<(goal??p)-.005)??0)
    else if(press(13)||press(0))seek(marks.find(m=>m>(goal??p)+.005)??1)
  }
  lastPad=buttons
}
function key(e){
  if(e.metaKey||e.altKey||e.ctrlKey||$('modal').open)return
  if(hub){
    if(e.key==='Escape')openPage('menu')
    else gameKey(e,true)
  }else if(['ArrowDown','ArrowUp','PageDown','PageUp',' ','Home','End'].includes(e.key)){
    if(e.key===' '&&e.target.closest('button'))return
    e.preventDefault()
    if(e.repeat)return
    if(e.key==='Home')seek(0)
    else if(e.key==='End')seek(1)
    else if(['ArrowUp','PageUp'].includes(e.key)||e.shiftKey)seek(marks.findLast(m=>m<(goal??p)-.005)??0)
    else seek(marks.find(m=>m>(goal??p)+.005)??1)
  }
}
function frame(ms){
  const dt=Math.min(.05,Math.max(0,(ms-last)/1000))
  last=ms
  if(document.hidden){requestAnimationFrame(frame);return}
  gamepadNavigation()
  const paused=$('modal').open
  if(!paused)now+=dt
  const time=media.matches?0:now
  if(paused){ambience(hub?-1:p,0);requestAnimationFrame(frame);return}
  c.clearRect(0,0,view.w,view.h)
  if(!hub){
    if(!started&&$('heaven').complete)started=true
    const target=limit(window.scrollY/limitY)
    const speed=goal!==null ? .59 : p<.115 ? .36 : p<.768 ? .167 : p<.894 ? .102 : .31
    let change=media.matches?target-p:limit((target-p)*(1-Math.exp(-11*dt)),-dt*.75,dt*speed)
    if(Math.abs(target-p)<.00025)change=target-p
    p+=change
    intro(time,started?dt:0,p,found)
    ambience(p,Math.abs(change)/Math.max(.001,dt))
    if(p>=.997)land()
  }else{
    gameFrame(dt,time,paused);ambience(-1,0)
  }
  requestAnimationFrame(frame)
}
prepareIntro(seek)
initGame({collect,open:openPage},found)
wirePages({replay,go});wireSound(notice)
$('skip').onclick=()=>land(true)
$('descend').onclick=()=>seek(marks[1])
window.addEventListener('keydown',key)
window.addEventListener('keyup',e=>gameKey(e,false))
window.addEventListener('resize',onResize)
window.addEventListener('wheel',releaseScroll,{passive:true})
window.addEventListener('touchstart',releaseScroll,{passive:true})
window.addEventListener('blur',clearKeys)
window.addEventListener('pagehide',clearKeys)
onResize()
requestAnimationFrame(frame)
