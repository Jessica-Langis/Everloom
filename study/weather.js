// A front travels inland. Leave room for its full penumbra outside both edges.
// 10F.3B.2. Fronts keep their 38 s average but no longer arrive on a metronome:
// each boundary is displaced by up to 6 s (a hash of its index, so any time can
// be evaluated on its own) and each front has its own breadth. Every consumer
// reads the same centre, so shade, rays, grass and canopy still agree.
const frontHash=k=>{
  let h=Math.imul(k+1013,2654435761)>>>0
  h=Math.imul(h^(h>>>15),2246822519)>>>0
  return ((h^(h>>>13))>>>0)/4294967296
}
const frontStart=k=>38*k-5+12*(frontHash(k)-.5)
function frontIndex(t) {
  let k=Math.floor((t+5)/38)+1
  while(frontStart(k)>t)k--
  return k
}
// Time at which the front current at t leaves the scene and the next begins.
export function frontEnd(t) { return frontStart(frontIndex(t)+1) }
export function coastalWeather(t) {
  const k=frontIndex(t)
  const breadth=450*(.8+.4*frontHash(k+4001))
  // The sweep always starts and ends a full penumbra outside the scene (-650 to
  // 1554 for the nominal breadth), so a new front never appears mid-picture.
  const centre = -breadth-200+(t-frontStart(k))/(frontStart(k+1)-frontStart(k))*(1304+2*breadth)
  const gust = x => {
    const local = t-x/205
    return Math.pow(Math.max(0,Math.sin(local*.82)+.25*Math.sin(local*.39)),2)
  }
  const cover = (x,y)=>Math.max(0,1-Math.abs(x+.25*y-centre)/breadth)
  // Prevailing onshore wind veers either side of east.
  const direction=.24*Math.sin(t/63)+.12*Math.sin(t/21)
  const strength=.12+.56*gust(552)+.08*Math.sin(.31*t)
  return {centre,gust,cover,direction,strength}
}

// `top` is negative when a zoomed lens shows sky above the painting.
export function cloudShadow(ctx,centre,width=800,height=450,top=0) {
  // Gradient projection is x + y/4, matching the local cast-shadow sampler.
  const wash=ctx.createLinearGradient(centre-450,0,centre-450+900*16/17,900*4/17)
  wash.addColorStop(0,'#1b304700')
  wash.addColorStop(.5,'#1b304757')
  wash.addColorStop(1,'#1b304700')
  ctx.fillStyle=wash
  // 10F.4B. The wash is transparent outside its band, so fill only the band (with the
  // slant's 1/4 * height margin) and nothing at all while the front is off the picture.
  const left=Math.max(0,Math.floor(centre-450-height/4-2)),right=Math.min(width,Math.ceil(centre+450+2))
  if(right>left)ctx.fillRect(left,top,right-left,height-top)
}
