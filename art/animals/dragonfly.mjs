// Native Grove coordinates. Track the thorax, with a separate pivot for
// each wing. The feet sit on a painted reed at the near right margin.
const scale=.245
const easeFlight=u=>u<=0?0:u>=1?1:u*u*(3-2*u)
const mixFlight=(a,b,u)=>a+(b-a)*u
export function dragonflyPose({elapsed,start,end,offset,dip,reverse}){
  const duration=end-start,dir=reverse?1:-1
  const u=reverse?1-elapsed/duration:elapsed/duration
  const stage=(from,to)=>easeFlight((u-from)/(to-from))
  const t=elapsed+7*offset
  const reedX=1517,reedY=705
  const contactX=1130+160*offset,contactY=608+28*offset
  const since=elapsed-duration/2
  const touch=dip?1-easeFlight(Math.abs(since)/.72):0
  const perch=stage(.064,.137)*(1-stage(.237,.29))
  const wings=1-stage(.135,.164)*(1-stage(.215,.24))
  const angle=mixFlight(.295+.048*Math.sin(4*t),.03,perch)+.34*touch
  const reach=scale*(24*Math.cos(angle)-5*Math.sin(angle))
  const down=scale*(24*Math.sin(angle)+5*Math.cos(angle))
  // Right approach, arrest on the reed, short climb, patrol and a final
  // dart behind the left root. Reverse trips land after crossing the pool.
  const depart=stage(.24,.40),centre=stage(.413,.564)
  const cross=stage(.58,.725),exit=stage(.795,.985)
  let x=1699+(reedX-1699)*stage(.008,.135)
  let y=588+20*offset+(reedY-5-588-20*offset)*stage(.036,.135)
  x=mixFlight(x,contactX+50,depart)
  y=mixFlight(y,contactY-65,stage(.237,.338))
  x-=91*centre
  y+=23*centre
  x=mixFlight(x,978+60*offset,cross)
  y=mixFlight(y,542+38*offset,cross)
  x=mixFlight(x,658,exit)
  y=mixFlight(y,619,stage(.828,.986))
  const drift=(1-perch)*(1-touch)
  x+=drift*(4*Math.sin(3*t)+2*Math.cos(5.7*t))
  y+=drift*(3*Math.cos(4.1*t)+1.8*Math.sin(6.2*t))
  x=mixFlight(x,contactX-dir*reach,touch)
  y=mixFlight(y,contactY-down,touch)
  const beat=39*t+1.8*Math.sin(3.3*t)
  return {x,y,dir,angle,perch,wings,beat,touch,contactX,contactY,
    ring:dip&&since>0&&since<2.35?since/2.35:0}
}

function dragonWings(c,atlas,p,near){
  // The hind pair trails the fore pair. Keep some translucent span visible
  // across the stroke, including at lower frame rates.
  for(const hind of [true,false]){
    const stroke=Math.sin(p.beat-(hind?1.14:0))
    const sweep=(near?.06:.51)+(hind?-.24:.18)
    // Raise the low point of the near stroke as the head meets water.
    const lift=near?p.touch:0
    const angle=sweep+.46*lift+p.wings*((near?.52-.24*lift:.39)*stroke+(near?.11:.17))
    c.save()
    c.translate(hind?-.9:.7,-1)
    c.rotate(angle)
    c.scale((near?1:.74)*(1-.22*p.wings*stroke*stroke),near?1:-.87)
    c.globalAlpha=(near?1:.86)*(1-.17*p.wings)
    c.drawImage(atlas,0,hind?112:80,74,32,-72*scale,(hind?-7:-17)*scale,74*scale,32*scale)
    c.restore()
  }
}

export function paintDragonfly(c,atlas,p){
  c.save()
  if(p.ring){
    c.strokeStyle='#f6d99c'
    c.lineWidth=.92
    for(const delay of [0,.14]){
      const u=p.ring-delay
      if(u<=0 || u>=.86)continue
      c.globalAlpha=.72*easeFlight(u*22)*(1-u/.86)**2
      c.beginPath()
      c.ellipse(p.contactX,p.contactY,2+46*u,1+9*u,0,0,Math.PI*2)
      c.stroke()
    }
  }
  c.globalAlpha=1
  c.translate(p.x,p.y)
  c.scale(p.dir,1)
  dragonWings(c,atlas,p,false)
  c.strokeStyle='#211a11'
  c.lineWidth=.65
  c.beginPath()
  for(const i of [-1,0,1]){
    c.moveTo(i,1)
    c.quadraticCurveTo(2.6*i,2,i*1.15,2.6+2.4*p.perch)
  }
  c.stroke()
  c.save()
  c.rotate(p.angle)
  c.scale(scale,scale)
  c.drawImage(atlas,0,0,120,80,-84,-41,120,80)
  c.restore()
  dragonWings(c,atlas,p,true)
  c.restore()
}
