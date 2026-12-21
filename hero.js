import {c,view,media,limit,ease,mix,oval,aura} from './scenes.js'

// Transparent raster atlases derived from the approved character art.
// Keep the head, seal, and scar in the artwork rather than redrawing them.
function atlas(file,cols,rows){
  const image=new Image()
  image.src=new URL('./art/hero/'+file,import.meta.url).href
  return {image,cols,rows,get ready(){return image.complete&&image.naturalWidth>0}}
}
const pure=atlas('pure.webp',4,2)
const walk=atlas('walk.webp',4,2)
const states=atlas('states.webp',4,1)
const pureAnchors=[[.50,.52],[.50,.54],[.46,.53],[.54,.53],[.49,.51],[.48,.56],[.50,.51],[.46,.64]]
const walkAnchors=[[.49,.961],[.49,.965],[.49,.965],[.49,.960],[.49,.960],[.49,.965],[.49,.965],[.49,.965]]
const stateAnchors=[[.417,.959],[.40,.946],[.417,.797],[.40,.738]]

function draw(sheet,index,x,y,w,h,anchor,opacity=1,angle=0,dir=1){
  if(!sheet.ready||opacity<=0)return false
  const {image,cols,rows}=sheet
  const sw=image.naturalWidth/cols,sh=image.naturalHeight/rows
  c.save()
  c.translate(x,y);c.rotate(angle);c.scale(dir,1)
  c.globalAlpha*=opacity
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
  c.drawImage(image,index%cols*sw,Math.floor(index/cols)*sh,sw,sh,-w*anchor[0],-h*anchor[1],w,h)
  c.restore()
  return true
}
function soulFrame(i,x,y,size,alpha=1,angle=0,grounded=false){
  const anchor=grounded?[pureAnchors[i][0],.825]:pureAnchors[i]
  return draw(pure,i,x,y,size,size,anchor,alpha,angle)
}
function stateFrame(i,x,y,size,dir,alpha=1,angle=0){
  return draw(states,i,x,y,size*300/370,size,stateAnchors[i],alpha,angle,dir)
}

// The opening shove leads into real falling poses. The pose sequence is
// driven by scroll progress, so scrolling back also rewinds the fall.
const fallKeys=[
  [0,1,-.12],[.07,2,.12],[.20,3,-.21],[.32,4,-.12],
  [.46,6,.32],[.57,5,.12],[.69,3,-.24],[.79,6,.10],
  [.88,4,-.10],[.96,4,.04],[1,7,0]
]
export function pureSoul(t,x,y,scale,progress,release,drop){
  if(!pure.ready)return false
  const still=media.matches
  const size=scale*151
  const hover=still?0:Math.sin(t*2.4)*2
  const glow=1-ease(.82,1,progress)*.48
  c.save();c.globalCompositeOperation='lighter'
  aura(x,y,size*.66,'rgba(255,183,107,'+(.16*glow)+')')
  c.restore()
  if(progress<.045){
    const push=still?1:ease(.06,.72,release)
    soulFrame(0,x,y+hover,size,1-push,-.06)
    soulFrame(1,x,y+hover,size,push,-.20*push)
  }else{
    const i=Math.min(fallKeys.length-2,Math.max(0,fallKeys.findLastIndex(k=>k[0]<=progress)))
    const [a,ia,ra]=fallKeys[i], [b,ib,rb]=fallKeys[i+1]
    const u=limit((progress-a)/(b-a))
    // Short blend around each pose boundary, not a long double silhouette.
    const blend=still?Number(u>=.5):ease(.38,.62,u)
    const tilt=mix(ra,rb,u)+(still?0:Math.sin(t*2.1)*.09)*(1-drop)
    const impact=ease(.90,.991,progress)
    soulFrame(ia,x,y+hover*(1-impact),size,1-blend,tilt)
    soulFrame(ib,x,y+hover*(1-impact),size,blend,tilt)
  }
  if(!still&&progress>.035&&progress<.91){
    c.save()
    const energy=ease(.035,.13,progress)*(1-ease(.83,.91,progress))
    for(let i=0;i<12;i++){
      const q=(t*1.6+i/12)%1
      const dx=Math.sin(i*12.8+t*.5)*size*(.14+q*.38)
      c.globalAlpha=(1-q)*energy*.62
      oval(x+dx,y-q*size*1.34,size*.006,size*(.012+.038*q),'#ffedbb')
    }
    c.restore()
  }
  return true
}

// Grounded animation keeps all frames registered on the same contact line.
// The jump pose is independent from the walk cycle.
export function hellHero(x,y,scale,dir,phase,moving,altitude,t,rise,clock){
  if(!states.ready||!walk.ready||!pure.ready)return false
  const still=media.matches,size=scale*158,air=limit(altitude/(45*scale))
  oval(x,y,(34-12*air)*scale,(4-1.2*air)*scale,'#090407bb')
  const yy=y-altitude
  if(rise<1&&!still){
    const change=ease(.20,.64,clock)
    // First the pure soul lies on the floor. Then the new body takes shape.
    soulFrame(7,x,yy,size,1-change,0,true)
    const standing=ease(.66,1.19,clock)
    stateFrame(3,x,yy,size,dir,change*(1-standing))
    stateFrame(0,x,yy,size,dir,change*standing)
    const flash=ease(.28,.43,clock)*(1-ease(.43,.79,clock))
    if(flash>0){
      c.save();c.globalCompositeOperation='lighter';c.globalAlpha=flash
      aura(x,y-size*.39,size*.72,'#ffedb59c')
      c.restore()
    }
  }else if(altitude>0){
    stateFrame(2,x,yy,size,dir,1,-.10*dir)
  }else if(moving){
    const f=still?0:Math.floor((phase/(Math.PI*2))*8)%8
    draw(walk,f,x,yy,size,size,walkAnchors[f],1,0,dir)
  }else{
    // Small living motion without making the engraved seal drift between poses.
    const breath=still?0:Math.sin(t*2.6)*.009
    stateFrame(0,x,yy,size*(1+breath),dir)
  }
  return true
}
