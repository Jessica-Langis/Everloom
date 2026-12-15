// A front travels inland. Leave room for its full penumbra outside both edges.
export function coastalWeather(t) {
  const centre = ((t+5)%38)*58-650
  const gust = x => {
    const local = t-x/205
    return Math.pow(Math.max(0,Math.sin(local*.82)+.25*Math.sin(local*.39)),2)
  }
  const cover = (x,y)=>Math.max(0,1-Math.abs(x+.25*y-centre)/450)
  // Prevailing onshore wind veers either side of east.
  const direction=.24*Math.sin(t/63)+.12*Math.sin(t/21)
  const strength=.12+.56*gust(552)+.08*Math.sin(.31*t)
  return {centre,gust,cover,direction,strength}
}

export function cloudShadow(ctx,centre,width=800,height=450) {
  // Gradient projection is x + y/4, matching the local cast-shadow sampler.
  const wash=ctx.createLinearGradient(centre-450,0,centre-450+900*16/17,900*4/17)
  wash.addColorStop(0,'#1b304700')
  wash.addColorStop(.5,'#1b304757')
  wash.addColorStop(1,'#1b304700')
  ctx.fillStyle=wash
  ctx.fillRect(0,0,width,height)
}
