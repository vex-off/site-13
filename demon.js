import {c,view,oval,shape,line,aura,limit,ease} from './scenes.js'
import {hellHero} from './hero.js'
const black='#09050b',rim='#f66e49',white='#fffee4'
const face=new Path2D('M-25 -53C-28 -67 -20 -73 -12 -76Q-8 -79 0 -81L-2 -77Q10 -80 21 -73Q32 -65 27 -51C25 -38 12 -32 3 -32C-13 -32 -23 -40 -25 -53Z')
const horn=new Path2D('M13 -67Q19 -88 32 -98Q31 -88 37 -84Q39 -72 22 -61L23 -66Z')
const leg=new Path2D('M-6 0Q-7 12 -4 23Q-6 29 -3 29L10 29Q10 25 4 24L6 3Z')
export function demon(x,y,scale,dir,phase,running,altitude,t,rise,clock){
  if(hellHero(x,y,scale,dir,phase,running,altitude,t,rise,clock))return
  const {dpr}=view,sway=Math.sin(t*2.7),gait=Math.sin(phase),stride=running?gait:0
  const bounce=running?Math.abs(Math.cos(phase))*4:sway*1.35
  const riseY=ease(.03,1,rise),air=limit(altitude/(30*scale))
  c.save();c.translate(x,y)
  oval(0,0,(38-12*air)*scale,4*scale,'#090407ba')
  c.scale(dir*scale,scale);c.translate(0,-altitude/scale)
  c.translate(0,-26-bounce)
  c.save();c.translate(-7,1);c.rotate(.12+.88*stride+air*.8)
  shape(leg,black);c.restore()
  c.save();c.translate(5,0);c.rotate(-.16-.9*stride-.66*air);shape(leg,black);c.restore()
  c.translate(0,26+(1-riseY)*36)
  c.rotate((running?.22:0)+(1-riseY)*.59)
  // Scarf bends with the running cycle.
  const wind=running?1:.32,flutter=Math.sin(t*6)*4
  c.save();c.translate(-4,-34);c.rotate(-.75+wind+air*.26)
  shape('M1 -6Q-15 -11 -28 -3Q-40 '+(6+flutter)+' -64 1L-48 8 -58 12Q-44 15 -31 8Q-15 -1 4 2Z','#72101a')
  line('M-1 -5Q-16 -10 -28 -3T-60 2',rim,1)
  c.restore()
  shape('M-12 -40Q-11 -24 -33 -7L-22 -8 -29 -3 -12 -7 -12 -4 15 -10 18 -6Q13 -21 12 -36Z',black)
  line('M-3 -35 2 -29 -1 -26 2 -22 -3 -17M0 -26 -7 -25 -8 -21M1 -22 5 -19 6 -14',white,1.35)
  c.save();c.translate(-8,-27);c.rotate(.1-stride*.84+air*.9)
  shape('M-4 -1 -8 12 -7 19 -3 21 0 18 2 4Z',black);c.restore()
  c.translate(0,2);c.rotate(sway*.025+(1-riseY)*.21)
  for(const s of [-1,1]){
    c.save();c.scale(s,1);shape(horn,black);line('M16 -74Q20 -86 32 -98Q25 -83 26 -79',rim,1.1)
    line('M22 -78 28 -75 29 -72','#742026',1.2);c.restore()
  }
  line(face,'#ffb17a',1.3);shape(face,black)
  line('M-9 -77 -3 -67 -6 -65 -2 -57 -10 -62M-9 -43 -3 -46 1 -42 4 -44M16 -73 15 -65 20 -63',white,1.2)
  line('M-20 -66Q-20 -72 -11 -74M-21 -48Q-20 -43 -14 -40','#8d2429',1.5)
  const blink=(t%5.9>5.76?Math.abs((t%5.9-5.83)/.07):1)*ease(.1,.45,rise)
  c.shadowBlur=10*scale*dpr;c.shadowColor=white
  oval(-6,-53,5.3,9*blink,white,-.19);oval(16,-54,4.7,8.5*blink,white,.16)
  c.restore()
}
export function burst(t,x,y,size){
  const k=limit(t/1.12)
  if(k===1)return
  c.save();c.translate(x,y);c.scale(size,size)
  c.globalAlpha=1-k; c.globalCompositeOperation='lighter'
  aura(0,-15,220,'#ffaf62')
  c.beginPath();c.ellipse(0,0,45+310*(1-(1-k)**3),4+26*k,0,0,Math.PI*2);c.strokeStyle='#ffddc6';c.lineWidth=7*(1-k);c.stroke()
  for(let i=0;i<70;i++){
    const a=3.14*i/70
    const l=2+Math.cos(i*112)*1.8
    const r=(53+Math.cos(i*16.35)*30)*(k*5+.09)
    oval(Math.cos(a)*r,-Math.sin(a)*r*(1-k)+2,l,l*2,i%5?'#ff8b38':white,a)
  }
  c.restore()
}
