// Local study brush marks. Paint before the near verge so the bank can occlude them.
export function paintLeaf(ctx,leaf) {
  if(!leaf) return
  ctx.save()
  ctx.translate(leaf.x,leaf.y)
  if(leaf.floating>0 && leaf.floating<2.5){
    const age=leaf.floating/2.5
    ctx.globalAlpha=.62*(1-age)
    ctx.lineWidth=.6
    ctx.strokeStyle='#f0d093'
    ctx.beginPath()
    ctx.ellipse(0,0,18*Math.sqrt(age),4*Math.sqrt(age),0,.2,5.7)
    ctx.stroke()
  }
  ctx.globalAlpha=.87*leaf.opacity
  ctx.rotate(leaf.rotation)
  if(leaf.floating) ctx.scale(1,.55)
  ctx.fillStyle='#70401f'
  ctx.beginPath()
  ctx.moveTo(-3,0)
  ctx.quadraticCurveTo(0,3,3.5,-.7)
  ctx.quadraticCurveTo(-1,-3,-3,0)
  ctx.fill()
  ctx.strokeStyle='#d9a54a'
  ctx.lineWidth=.8
  ctx.beginPath()
  ctx.moveTo(-3,0)
  ctx.lineTo(2,-.6)
  ctx.stroke()
  ctx.restore()
}
