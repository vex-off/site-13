import {$,view,media,limit,mix,ease,soul,atmosphere,c,oval,aura} from './scenes.js'
import {pureSoul} from './hero.js'
export const cast=[['Direction','Vex'],['Développement','Vex · Mizuro'],['Design','Nino Joly'],['Musique','Real Coudré']]
export const marks=[0,.18,.343,.506,.669,.838,1]
const names=['Le seuil',...cast.map(entry=>entry[0]),'La bénédiction','Le sanctuaire']
const clip=(a,b,v)=>limit((v-a)/(b-a))
let current=-1,nearest=-1,age=0,abyssH=0
let skyW,skyH,skyY,portrait
export function prepareIntro(seek){
  const vow=$('oath').firstElementChild
  vow.id='vow'
  vow.setAttribute('aria-label',vow.textContent)
  vow.innerHTML=Array.from(vow.textContent).map(letter=>'<span aria-hidden="true">'+letter+'</span>').join('')
  $('timeline').replaceChildren()
  marks.forEach((v,i)=>{
    const b=document.createElement('button')
    b.setAttribute('aria-label',names[i]);b.title=names[i]
    b.innerHTML='<i></i>';b.onclick=()=>seek(v)
    $('timeline').append(b)
  })
}
export function resizeIntro(){
  const {w,h}=view
  portrait=matchMedia('(max-aspect-ratio:4/5)').matches
  const aspect=portrait?909/1730:1672/941
  skyW=Math.max(w,h*aspect);skyH=skyW/aspect
  skyY=(h-skyH)*(portrait?.3:.28)
  abyssH=$('depth').offsetHeight
}
export function resetIntro(){age=0;resizeIntro()}
function releaseLight(age,x,y,size){
  const k=limit((age-.19)/.82)
  if(k===0||k===1||media.matches)return
  c.save();c.translate(x,y);c.scale(size,size)
  c.globalCompositeOperation='lighter'
  c.globalAlpha=(1-k)**1.6
  c.beginPath();c.arc(0,0,12+132*k,0,Math.PI*2);c.strokeStyle='#fff4d8';c.lineWidth=1.5;c.stroke()
  aura(0,0,160*(1-k),'#ffdf95fa')
  for(let i=0;i<33;i++){
    const angle=i*2.39,d=(60+Math.sin(i*37)*45)*(1-(1-k)**3)
    oval(Math.sin(angle)*d,Math.cos(angle)*d,1.3,1+i%6,'#fffbe6',-angle)
  }
  c.restore()
}
export function intro(t,dt,p,found){
  age+=dt
  const {w,h}=view,still=media.matches
  const a=still?1:limit((age-.24)/1.35)
  const release=1-(1-a)**3
  const pause=ease(.66,.8,p),abyss=ease(.02,.18,p)
  const drop=ease(.887,.993,p)
  const offset=still?0:(1-release)*.041
  const scale=1+offset
  $('opening').style.transform='translateY('+(-p*(still?0:340))+'%) scale('+scale+')'
  $('opening').style.opacity=1-ease(.047,.162,p)
  $('depth').style.transform='translateY('+(-clip(.055,.939,p)*(abyssH-h))+'px)'
  $('gulf').style.opacity=ease(.001,.12,p)*(1-ease(.565,.87,p)*.94)
  $('watcher').style.opacity=.53*ease(.49,.59,p)*(1-ease(.59,.7,p))
  $('watcher').style.transform='translate(-50%,'+(-50+(still?0:(.59-p)*185))+'%)'
  $('title').style.opacity=1-ease(0,.068,p)
  $('title').hidden=p>.07
  $('title').style.transform='translate(-50%,'+(-50-p*(still?0:460))+'%)'
  $('descend').style.opacity=1-ease(0,.038,p)
  $('descend').hidden=p>.04
  $('timeline').hidden=p<.048||p>.953
  let ix=0
  marks.forEach((m,i)=>{if(Math.abs(m-p)<Math.abs(marks[ix]-p))ix=i})
  if(ix!==nearest){
    nearest=ix
    Array.from($('timeline').children).forEach((el,i)=>el.toggleAttribute('aria-current',i===ix))
  }
  const inCredit=ix>0&&ix<5
  const sign=ix%2?1:-1
  const q=(p-marks[ix])/.0815
  if(current!==ix){
    current=ix
    const pair=cast[ix-1]
    $('credits').innerHTML=inCredit?'<div class="eyebrow">'+pair[0]+'</div><strong>'+pair[1]+'</strong>':''
  }
  const opacity=1-ease(.31,.98,Math.abs(q))
  const thin=w/h<1.04||w<670
  const creditX=thin?50:50-sign*20
  $('credits').style.left=creditX+'%'
  $('credits').style.top=((thin?67:48)-(still?0:q*12))+'%'
  $('credits').style.opacity=opacity
  const star=$('soul-secret'),available=ix>0&&ix<6&&Math.abs(q)<.89&&!found.has(ix-1)
  star.hidden=!available
  if(available){
    star.dataset.id=ix-1
    star.style.left=(ix===5?50:thin?50+sign*29:50+sign*29)+'%'
    star.style.top=(ix===5?72:(sign===1?29:thin?50:64)-(still?0:q*8))+'%'
    star.style.opacity=opacity
  }
  const oath=$('oath'),shatter=ease(.862,.914,p)
  oath.hidden=p<.76||p>.914
  oath.style.opacity=ease(.76,.817,p)*(1-shatter)
  oath.style.transform='translate(-50%,-50%) scale('+(still?1:1+shatter*.21)+')'
  $('erased').style.opacity=ease(.819,.873,p)*.45
  if(!oath.hidden&&!still){
    Array.from($('erased').children).forEach((el,i)=>el.style.transform='translate('+(i-1.5)*shatter*85+'px,'+shatter*(i%2?-1:1)*40+'px)')
    Array.from($('vow').children).forEach((el,i)=>{
      const offset=shatter**2
      el.style.transform='translate('+(i-11)*offset*6+'px,'+offset*Math.sin(i*5)*85+'px) rotate('+offset*Math.cos(i*13)*50+'deg)'
    })
  }
  atmosphere(t,p)
  const fromX=w/2+skyW*(portrait?.099:.016)
  const fromY=skyY+skyH*(portrait?.292:.285)
  const launchX=w/2+skyW*(portrait?.177:Math.min(.118,.182*w/skyW))
  const launchY=portrait?h*.421:h*.466
  const x=mix(mix(fromX,launchX,release),w*(.5+(thin?.071:.139)*Math.cos((p-.18)*Math.PI/.163)*(1-pause)),abyss)
  const bob=still?0:Math.sin(t*1.72)*Math.min(h*.008,7)
  const y=mix(mix(mix(fromY,launchY,release*release),h*(thin?.378:.48),abyss),h*.244,pause)+bob
  const rotation=mix(.12+release*.65,1.52+(still?0:.45*Math.sin(p*15)),abyss)
  const size=limit(Math.min(h/810,w/686),.62,1.74)
  if(p<.02)releaseLight(age,fromX,fromY,size)
  const heroY=mix(y,h*.72,drop)
  const heroSize=size*mix(1,.88,abyss)
  if(!pureSoul(t,x,heroY,heroSize,p,release,drop))soul(t,x,heroY,heroSize,rotation,abyss,1-release)
  $('fade').style.opacity=ease(.978,1,p)
}
