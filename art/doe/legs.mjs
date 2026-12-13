// Coordinates in the doe's local painted space. A carpus folds forward,
// a hock folds back. The shoulder can glide under the coat at full reach.
export function doeJoints(rear,far,distance,amount,facing=1,spread=0){
  const cycle=(distance/48+(rear ? .25 : 0)+(far ? .5 : 0))%1
  const swing=Math.max(0,(cycle-.6)/.4)
  const wave=Math.sin(Math.PI*swing)
  // Constant ground speed during stance. Match that speed and zero vertical
  // velocity on both sides of the hoof's roll off and landing.
  const reach=amount*(14.4-48*cycle+48*(swing-Math.sin(2*Math.PI*swing)/(2*Math.PI)))
  const lift=amount*(rear ? 6.1 : 6.8)*wave*wave
  const root=(rear ? -20 : 15)*facing+(far ? 1 : -1)*(3*facing+spread)
  const hoofX=root+reach+(rear ? -5 : 0)*facing
  const ground=far ? -1 : 0
  const hoofY=ground-lift
  const ankleX=hoofX-1.25*facing
  const ankleY=hoofY-4.2
  const hipX=root+.24*reach
  const dx=ankleX-hipX
  const upper=22,lower=18.5
  // Keep a little flex at maximum extension, without scaling either bone.
  const rootY=Math.max(ground-(rear ? 42.6 : 44.45),ankleY-Math.sqrt(40.32**2-dx*dx))
  const dy=ankleY-rootY
  const span=Math.hypot(dx,dy)
  const along=(upper*upper-lower*lower+span*span)/(2*span)
  const bend=Math.sqrt(Math.max(0,upper*upper-along*along))*(rear ? -1 : 1)
  // The bend passes through neutral as the animal pivots. Solve upwards
  // from the planted hoof so the change of facing cannot stretch a segment.
  const kneeX=hipX+(along*dx+bend*facing*dy)/span
  const kneeY=ankleY-Math.sqrt(lower**2-(ankleX-kneeX)**2)
  const hipY=kneeY-Math.sqrt(upper**2-(kneeX-hipX)**2)
  return {hipX,hipY,kneeX,kneeY,ankleX,ankleY,hoofX,hoofY,lift}
}

// Cache pigments in the limb's own coordinates. The same marks rotate with
// every step, even when the world clock is scrubbed backwards.
function legPaint(atlas,rear,far,upper,buck){
  const canvas=document.createElement('canvas')
  canvas.width=80
  canvas.height=148
  const c=canvas.getContext('2d')
  c.setTransform(4,0,0,4,40,44)
  const path=new Path2D(!upper ?
    'M-2 0 Q-2 -2 0 -2 Q2.4 -2 1.9 1 C1.1 6 1 13 1.6 17 Q2 20 0 20 Q-2 20 -1.6 17 C-1 12 -1 6 -2 0Z' : rear ?
    'M-6 -7 C-9 1 -7 6 -4 11 Q-2 17 -2.3 21 Q-2.5 24 0 24 Q2 24 2 21 Q1 16 4 11 C8 5 9 0 5 -7Z' :
    'M-4 -8 C-7 -2 -5 5 -3 10 Q-1.8 15 -2 21 Q-2 24 0 24 Q2 24 2 21 Q1.4 16 3 10 C5 5 7 -3 4 -8Z')
  const w=upper ? (rear ? 7 : 5) : 1.7
  const shade=c.createLinearGradient(-w,0,w,0)
  for(const [at,tone] of [[0,'#59361f'],[.2,'#84502c'],[.52,'#a66a37'],[.78,'#c5965c'],[1,'#795130']])
    shade.addColorStop(at,tone)
  c.fillStyle=shade
  c.fill(path)
  c.save()
  c.clip(path)
  c.globalAlpha=upper ? .83 : .55
  // Sample the original haunch or shoulder, avoiding the belly and paper.
  if(buck && upper)c.drawImage(buck,rear?9:44,35,14,14,-w-1,-8,2*w+2,32)
  else c.drawImage(atlas,rear ? 11 : 42,30,14,15,-w-1,-8,2*w+2,32)
  c.globalAlpha=1
  const light=c.createLinearGradient(0,-4,0,23)
  light.addColorStop(0,'#5c331d00')
  light.addColorStop(.52,upper?'#f8ce8416':'#f8ce8430')
  light.addColorStop(.9,'#48271345')
  light.addColorStop(1,'#e8bc7c30')
  c.fillStyle=light
  c.fill(path)
  c.lineWidth=.48
  for(let i=0;i<90;i++){
    const x=w*Math.sin(i*8.21),y=(i*7.37)%29-6
    if(upper)c.globalAlpha=.14+.59*Math.min(1,Math.max(0,y/18))
    c.strokeStyle=i%3 ? '#ffdda248' : '#47281852'
    c.beginPath()
    c.moveTo(x,y)
    c.quadraticCurveTo(x-.24,y+.8,x*.86,y+1.85)
    c.stroke()
  }
  c.globalAlpha=1
  c.strokeStyle=upper?'#45291528':'#45291566'
  c.lineWidth=.68
  c.stroke(path)
  if(far){
    c.fillStyle='#321e154d'
    c.fill(path)
  }
  c.restore()
  if(upper){
    // Fade only the portion buried inside the coat. The visible upper
    // leg must be solid before it crosses the lower edge of the body.
    const fade=c.createLinearGradient(0,-7,0,0)
    fade.addColorStop(0,'transparent')
    fade.addColorStop(.28,'#0002')
    fade.addColorStop(.74,'#000d')
    fade.addColorStop(1,'black')
    c.globalCompositeOperation='destination-in'
    c.fillStyle=fade
    c.fillRect(-10,-11,20,37)
    // A narrow feather around the inside of the joint, tapering away
    // before the exposed portion. Keep the centre of the leg opaque.
    for(const side of [-1,1]){
      const edge=c.createLinearGradient(side*(w-3),-1,side*(w+1),-4)
      edge.addColorStop(0,'black')
      edge.addColorStop(1,'transparent')
      c.fillStyle=edge
      c.fillRect(-10,-11,20,37)
    }
  }
  return canvas
}

function bone(c,paint,x,y,endX,endY){
  c.save()
  c.translate(x,y)
  c.rotate(Math.atan2(x-endX,endY-y))
  c.drawImage(paint,-10,-11,20,37)
  c.restore()
}

export function doeLegPainter(atlas,buck=null){
  const paints=new Map()
  return (c,rear,far,distance,amount,facing=1,spread=0)=>{
    const key=2*Number(rear)+Number(far)
    if(!paints.has(key))paints.set(key,[legPaint(atlas,rear,far,true,buck),legPaint(atlas,rear,far,false)])
    const [upper,lower]=paints.get(key)
    const j=doeJoints(rear,far,distance,amount,facing,spread)
    c.save()
    c.fillStyle='rgba(46,27,13,'+(.5*Math.max(0,1-j.lift/3))+')'
    c.beginPath()
    c.ellipse(j.hoofX,j.hoofY+j.lift,4,.86,0,0,Math.PI*2)
    c.fill()
    bone(c,lower,j.kneeX,j.kneeY,j.ankleX,j.ankleY)
    bone(c,upper,j.hipX,j.hipY,j.kneeX,j.kneeY)
    c.translate(j.hoofX,j.hoofY)
    // Sloped pastern and short, dark cloven toe with a flat bearing edge.
    c.fillStyle=far?'#664629':'#966337'
    c.beginPath()
    c.moveTo(-1.25*facing-1.4,-4.6)
    c.lineTo(-1.25*facing+1.4,-4.6)
    c.lineTo(1.7,-1.4)
    c.lineTo(-1.7,-1.4)
    c.fill()
    c.fillStyle='#3f2c1d'
    c.beginPath()
    c.moveTo(-1.7,-2.6)
    c.lineTo(1.5,-2.6)
    c.lineTo(2.1+.9*facing,-.25)
    c.lineTo(-2.1+.9*facing,0)
    c.fill()
    c.strokeStyle='#b48b5c'
    c.lineWidth=.52
    c.beginPath()
    c.moveTo(.4*facing,-2.4)
    c.lineTo(1.7*facing,-.5)
    c.stroke()
    c.restore()
  }
}
