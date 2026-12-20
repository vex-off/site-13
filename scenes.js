export const $=id=>document.getElementById(id)
export const limit=(v,min=0,max=1)=>Math.min(max,Math.max(min,v))
export const mix=(a,b,t)=>a+(b-a)*t
export const ease=(a,b,v)=>{const u=limit((v-a)/(b-a));return u*u*(3-2*u)}
export const media=matchMedia('(prefers-reduced-motion: reduce)')
export const view={w:0,h:0,dpr:1}
export const c=$('action').getContext('2d')
export function resize(){
  const {clientWidth:w,clientHeight:h}=$('stage')
  const dpr=Math.min(window.devicePixelRatio || 1,2,Math.sqrt(4.8e6/(w*h)))
  Object.assign(view,{w,h,dpr})
  c.canvas.width=Math.round(w*dpr); c.canvas.height=Math.round(h*dpr)
  c.setTransform(dpr,0,0,dpr,0,0)
}
export function line(path,color,width=1){
  c.strokeStyle=color;c.lineWidth=width;c.stroke(typeof path==='string'?new Path2D(path):path)
}
export function shape(path,color){
  c.fillStyle=color;c.fill(typeof path==='string'?new Path2D(path):path)
}
export function oval(x,y,rx,ry,color,angle=0){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);c.fill()
}
export function aura(x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color)
  const faded=color.startsWith('#')?color.slice(0,7)+'00':color.replace(/,[.\d]+\)$/,',0)')
  g.addColorStop(1,faded)
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
const rnd=(()=>{let seed=1313;return ()=>((seed=seed*16807%2147483647)/2147483647)})()
const dust=Array.from({length:145},()=>[rnd(),rnd(),rnd(),rnd()*6.28])
const plumage=Array.from({length:23},()=>[rnd(),rnd(),.23+rnd()*.8,rnd()*6.28])
const feather=new Path2D('M-29 5Q-16 0 -12 -3L-15 0Q-10 -5 1 -6L-1 -4Q12 -7 27 -3Q20 -3 13 1L11 0 11 2L5 5 7 2Q-4 9 -13 5L-9 3Q-18 4 -29 5Z')
const shaft=new Path2D('M-35 7Q-12 0 15 -2')
const debris=new Path2D('M-6 8 -12 -6 -2 -12 8 -8 10 5 3 14Z')
export function atmosphere(t,p,hub=false,offset=0){
  const {w,h}=view
  const factor=limit(w/1250,.64,1.3)
  const n=media.matches?30:w<640?72:140
  c.save()
  for(let i=0;i<n;i++){
    const [u,v,z,a]=dust[i],s=z*1.6+.32
    const x=(u*w+Math.sin(.44*t+a)*(z*23+6)-t*5*s-offset*z*.3)%(w+8)
    const y=((v-t*(hub?.045:.017)*s-p*(1.4+4*z))%1+1)%1*h
    const l=(Math.sin(t*1.8+a)+1)/2
    c.globalAlpha=.18+.67*l
    oval(x<0?x+w:x,y,s*factor,s*factor*(hub?1.4:1),z<.4?'#ff7b32':'#ffe6b7')
    if(z>.72 && i%5===0) aura(x,y,s*6,'#ff7d37bd')
  }
  if(!hub){
    for(let i=0;i<plumage.length;i++){
      const [u,v,z,a]=plumage[i]
      const x=u*w+Math.sin(t*.5+a+4*p)*(16+z*28)
      const y=(((v+t*.016*z-p*(z*4.3+1.6))%1+1)%1*1.2-.1)*h
      const glass=i>8
      let alpha=glass?ease(.07,.22,p):1
      if(p<.08 && (x>w*.35&&x<w*.68||y>h*.64))alpha*=ease(0,.08,p)
      if(!alpha)continue
      c.save();c.globalAlpha=alpha*limit(.97*z+.12);c.translate(x,y)
      c.rotate(a+Math.sin(.68*t+a)*.81+p*10*z)
      const size=(glass?1.8:.94)*factor*z*z
      c.scale(size,size*(.6+.4*Math.sin(a+t*.71+p*10)))
      shape(glass?debris:feather,'#100307')
      if(glass)line('M-12 -6 -2 -12 8 -8','#a44231',.6)
      else line(shaft,'#28090a',1)
      c.restore()
    }
  }
  c.restore()
}

// A weightless body. The streamers and the reaching arm pivot separately.
export function soul(t,x,y,size,tilt,fall=0,flash=0){
  const glow='#fff4c2',white='#fffeec',shade='#ffcf91'
  const beat=Math.sin(t*2.7),flow=Math.sin(t*1.78)
  c.save();c.translate(x,y);c.scale(size,size)
  c.globalCompositeOperation='lighter'
  aura(0,0,76+beat*4+flash*60,'rgba(255,157,83,.52)')
  aura(0,0,37,'rgba(255,208,120,.72)')
  c.globalCompositeOperation='source-over'
  c.rotate(tilt)
  c.save()
  c.shadowBlur=6*size*view.dpr;c.shadowColor='#ad4725aa'
  c.translate(0,-6)
  c.rotate(.06*flow+.58*fall)
  const tail=flow*7
  shape('M6 4Q-4 -1 -26 -4Q-47 -5 -54 '+(-20+tail)+'Q-62 '+(-34+tail)+' -81 -26Q-67 -40 -48 '+(-22+tail)+'Q-38 -10 -27 -11Q-6 -17 6 4',glow)
  shape('M-5 0Q-22 -13 -47 -7T-83 -18Q-71 -2 -48 -4T-3 5',white)
  line('M-5 2Q-25 -9 -43 -3T-77 '+(-2+tail),'#ffedbbb0',1.25)
  c.restore()
  // Feet, shoulders and robe.
  shape('M-6 8Q-12 16 -14 22L-26 20Q-29 21 -27 24L-16 29Q-12 30 -9 26L2 17 8 25 6 39Q7 44 11 42L16 25Q16 22 10 10Z',white)
  shape('M0 -12C-6 -1 -17 4 -30 5L-23 9 -29 10Q-9 22 15 13L9 -4Z',shade)
  shape('M-3 -12Q-10 3 -32 2Q-20 12 -12 11L-15 15Q-3 18 14 13Q7 7 8 -4Z',white)
  shape('M6 -9Q15 0 22 -6L29 -16Q32 -17 32 -13L26 -2Q19 7 9 2Z',white)
  c.save();c.translate(-1,-9);c.rotate(-.08*beat-.54*fall)
  shape('M0 -4Q-8 -9 -15 -7L-29 -13 -30 -17 -33 -14 -40 -17Q-44 -16 -37 -11L-32 -9 -17 -2 -1 3Z',white);c.restore()
  c.save();c.translate(2,-20);c.rotate(-.17+.07*beat)
  c.shadowBlur=15*size*view.dpr;c.shadowColor='#ffed9f'
  shape('M-14 -1C-14 -17 11 -21 14 -6Q18 7 7 13Q-5 17 -11 9Q-14 5 -14 -1Z',white)
  c.shadowBlur=0
  oval(-10,0,1.7,3.8,'#562321');oval(-.6,.5,2.1,4.2,'#562321')
  c.beginPath();c.ellipse(2,-23+beat,14.8,3.5,-.05,0,Math.PI*2);c.strokeStyle='#fffbda';c.lineWidth=1.8;c.stroke()
  c.restore();c.restore()
  for(let i=0;i<16;i++){
    const a=3.1416+tilt+i*.017+.12*Math.sin(i*37+t)+fall*.6
    const k=((t*.35+i*.17)%1),d=k*84+16
    c.globalAlpha=1-k;oval(x+Math.cos(a)*d*size,y+Math.sin(a)*d*size,size*1.35,size*1.35,'#fff6dd')
  }
  c.globalAlpha=1
}
