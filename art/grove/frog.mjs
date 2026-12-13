// All positions refer to the near eye. Both ends of the arc meet a painted
// pose at the same point, even on a cold seek into the middle of a visit.
const tau=2*Math.PI
const frogEase=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
const eyes=[[89,20],[97,35],[105,24],[111,18],[119,16],[138,16],
            [124,17],[129,17],[129,17],[111,17]]
const flight=.56
export function frogLaunch({start,end,reverse}){return (end-start)*(reverse?.43:.48)}
export function frogPose({elapsed:t,start,end,offset,reverse,dip}){
  const duration=end-start,dir=reverse?-1:1
  const bank=864+10*offset,ground=695+(bank-864)*.32
  const entry=984+27*offset,line=660-12*offset
  const launch=frogLaunch({start,end,reverse})
  const air=t-launch
  const contact=reverse?air:air-flight
  const base={dir,bank,ground,entry,line,contact:dip?contact:null}
  if(!dip || (reverse?air>=flight:air<0)){
    const settle=dip?frogEase(1-(reverse?air-flight:-air)/.24):0
    const cover=1-frogEase(Math.min(t,duration-t)/1.1)
    const breath=Math.sin(4*t+.6*Math.sin(1.7*t)+offset*9)
    return {...base,phase:'bank',cell:settle>.46?1:0,settle,cover,breath,
      x:bank+dir*(8+settle*2),y:ground-18+4*settle+28*cover}
  }
  if(air>=0 && air<flight+(reverse?0:.19)){
    const u=Math.min(1,air/flight),a=reverse?1-u:u
    const distance=entry-(bank+dir*10)
    const rise=ground-14-(line-2)
    const height=36+6*offset
    const slope=(-dir*rise-4*height*(1-2*u))/distance
    // Continue through the waterline until the trailing feet are submerged.
    // Fold the hind legs on the last beat of a landing on the root.
    const submerged=reverse?0:Math.max(0,contact)
    const cell=u<.1 || (reverse && u>.92)?2:u<.23?3:u<.48?4:u<.81?5:reverse?3:4
    return {...base,phase:'leap',cell,
      x:entry-distance*(1-a)+26*(1-Math.exp(-submerged*9)),
      y:line-2+rise*(1-a)-4*height*a*(1-a)+(4*height-rise)*submerged/flight,
      angle:(.42+Math.atan(slope))*frogEase(u/.19)*(reverse?frogEase((1-u)/.22):1)}
  }
  // A kick accelerates the glide. A fixed splash stays at the departure
  // or landing point while the swimmer moves on.
  const u=reverse?t/launch:contact/(duration-launch-flight)
  const cycles=Math.round((reverse?launch:duration-launch-flight)/1.42)
  const kick=cycles*u%1
  const travel=u-.78*Math.sin(tau*kick)/(tau*cycles)
  const distance=reverse?1-travel:travel
  const surface=line-14*distance+4*Math.sin(Math.PI*distance)
  const dive=1-frogEase((reverse?t:duration-t)/1.6)
  const plunge=reverse?0:1-frogEase((contact-.3)/.65)
  const depth=Math.max(dive,plunge)
  return {...base,phase:'swim',cell:[6,7,8,7,6,9,9,9][Math.floor(8*kick)],
    x:entry+distance*(102+28*offset)+(reverse?0:26*(1-Math.exp(-contact*9))),
    y:surface-2+depth*14+.6*Math.sin(tau*kick),surface,depth,kick}
}

function sprite(c,sheet,cell){
  const [x,y]=eyes[cell]
  c.drawImage(sheet,cell*176,0,176,120,-x,-y,176,120)
}
function ripple(c,x,y,r,opacity){
  c.strokeStyle='#e6d7a4'
  c.globalAlpha=opacity
  c.lineWidth=.85
  c.beginPath()
  c.ellipse(x,y,r,.21*r,0,.22,2.91)
  c.moveTo(x+r*Math.cos(3.55),y+.21*r*Math.sin(3.55))
  c.ellipse(x,y,r,.21*r,0,3.55,5.94)
  c.stroke()
}
function splash(c,p){
  const t=p.contact
  if(t===null||t<0||t>=2.3)return
  const {entry:x,line:y}=p
  c.save()
  for(const delay of [0,.27,.51]){
    const u=(t-delay)/1.75
    if(u>0&&u<1)ripple(c,x,y,5+52*u,.76*(1-u)*frogEase(u*16))
  }
  for(let i=0;i<9;i++){
    const u=t/(.21+(i%4)*.052)
    if(u>=1)continue
    c.globalAlpha=.86*(1-u*u)
    c.fillStyle=i%2?'#fff2c4':'#bed2cd'
    c.beginPath()
    c.ellipse(x+(i-4)*(1+6*u),y-(7+i%4*3)*4*u*(1-u),.8,1.8,(i-4)*.2,0,tau)
    c.fill()
  }
  c.restore()
}
export function paintFrog(c,sheet,p){
  if(p.cover===1)return
  c.save()
  c.translate(p.x,p.y)
  if(p.phase==='bank'){
    c.beginPath()
    c.moveTo(-40,p.ground-p.y+(p.x-p.bank)*.32-11)
    c.lineTo(40,p.ground-p.y+(p.x-p.bank)*.32+15)
    c.lineTo(40,-60)
    c.lineTo(-40,-60)
    c.clip()
    c.globalAlpha=1-p.cover
    c.fillStyle='#221709a6'
    c.beginPath()
    c.ellipse(p.bank-p.x,p.ground-p.y-1,15,2.8,.26,0,tau)
    c.fill()
    c.globalAlpha=1
    c.rotate(.19)
    // Breath lifts the throat and eye with the toes planted.
    const lift=(1-p.settle)*.56*p.breath
    c.translate(0,-lift)
    for(const cell of [0,1]){
      const weight=cell?p.settle:1-p.settle
      if(!weight)continue
      c.save()
      c.globalAlpha=weight
      c.scale(.325*p.dir,(18-4*p.settle+lift)/(cell?46:65))
      sprite(c,sheet,cell)
      c.restore()
    }
  }else if(p.phase==='leap'){
    if(p.dir>0?p.contact>-.05:p.contact<.12){
      c.beginPath()
      c.rect(-64,p.line-p.y,128,-96)
      c.clip()
    }
    c.scale(p.dir,1)
    c.rotate(p.angle)
    c.scale(.314,.298)
    sprite(c,sheet,p.cell)
  }else{
    const water=p.surface-p.y
    c.scale(p.dir,1)
    for(const above of [false,true]){
      c.save()
      c.beginPath()
      c.rect(-56,water,72,above?-32:32)
      c.clip()
      c.globalAlpha=above?1:.52*(1-p.depth)
      c.scale(.30,.28)
      sprite(c,sheet,p.cell)
      c.restore()
    }
    const strength=1-p.depth
    ripple(c,0,water,8,.64*strength)
    for(const u of [p.kick,(p.kick+.5)%1]){
      ripple(c,-8-16*u,water,9+16*u,.42*Math.sin(Math.PI*u)*strength)
    }
  }
  c.restore()
  splash(c,p)
}
