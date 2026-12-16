// A fixed field of strokes, sampled by time rather than regenerated each frame.
const drops=Array.from({length:340},(_,i)=>({
  x:(i*317.34)%800,
  offset:(i*0.61803399)%1,
  speed:.72+.54*((i*.371)%1),
  size:3+6*((i*.127)%1)
}))

export function poolRings(ctx,{seconds,rain,damp}){
  if(!rain && !damp) return
  ctx.save()
  ctx.clip(new Path2D('M639 413 Q685 406 738 395 L800 388 V440 L737 443Z'))
  ctx.globalAlpha=.23*damp
  ctx.fillStyle='#95b7c4'
  ctx.fillRect(635,386,165,60)
  ctx.strokeStyle='#f4e6cb'
  ctx.lineWidth=.62
  for(let i=0;i<19;i++){
    const t=seconds*(1+i*.041)+i*.618
    const age=t%1
    const hit=Math.floor(t)
    const x=657+(hit*83+i*61)%144
    const y=397+(hit*19+i*31)%43
    ctx.globalAlpha=(1-age)*(.75*rain+.08*damp)
    const r=.4+age*8
    ctx.beginPath()
    ctx.ellipse(x,y,r,r*.27,0,0,2*Math.PI)
    ctx.stroke()
  }
  ctx.restore()
}

export function precipitation(ctx,depth,{seconds,rain,damp,wind,sky}){
  if(!rain && !damp && !sky?.lightning) return
  ctx.save()
  ctx.setTransform(2.4,0,0,2.4,0,0)
  if(sky?.lightning>0){
    ctx.globalAlpha=.28*sky.lightning
    ctx.fillStyle="#dedfff"
    ctx.fillRect(0,0,800,450)
  }
  // Distant cliffs lose contrast first. The ground retains moisture longer.
  const air=ctx.createLinearGradient(0,0,0,450)
  air.addColorStop(0,'#b2c3cc')
  air.addColorStop(.39,'#778ea5')
  air.addColorStop(.83,'#22384c')
  ctx.globalAlpha=.4*rain
  ctx.fillStyle=air
  ctx.fillRect(0,0,800,450)
  const ground=ctx.createLinearGradient(0,175,0,450)
  ground.addColorStop(0,'#17293200')
  ground.addColorStop(1,'#172932')
  ctx.fillStyle=ground
  ctx.globalAlpha=.24*damp
  ctx.fillRect(0,175,800,275)

  // Only the painted views resolve individual drops.
  if(depth>0 && rain>0){
    ctx.globalAlpha=rain*Math.min(1,depth)*(.105+.09*depth)
    ctx.strokeStyle='#f0efdf'
    ctx.lineWidth=.4+.19*depth
    ctx.beginPath()
    for(let i=0;i<drops.length*(.28+.72*Math.min(1,rain));i++){
      const drop=drops[i]
      const cycle=seconds*drop.speed*(.78+drop.size*.045)+drop.offset
      const y=480*(cycle%1)-15
      const slant=.07+.17*wind+.024*Math.sin(seconds*1.8-y*.005)
      const x=(drop.x+Math.floor(cycle)*173+y*slant+800)%800
      const length=drop.size*(.28+.42*depth+.41*rain)
      ctx.moveTo(x,y)
      ctx.lineTo(x+slant*length,y+length)
    }
    ctx.stroke()
  }
  ctx.restore()
}
