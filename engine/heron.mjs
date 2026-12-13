export function rampCoast(x){
  x=Math.max(0,Math.min(1,x))
  return x*x*(3-2*x)
}
export function holdCoast(t,start,rise,hold,fall){
  return rampCoast((t-start)/rise)-rampCoast((t-start-rise-hold)/fall)
}

export function heronReach(t){
  const cycle=Math.floor(t/37)
  return cycle*37+9+2*Math.sin(7.31*cycle)
}

export function heronPose(t){
  const cycle=Math.floor(t/37), u=t%37
  const shift=heronReach(t)-cycle*37-9
  const watch=holdCoast(u,2.5,1.2,2.7,.9)
  const reach=holdCoast(u,9+shift,2,2.1,1.7)
  const dip=holdCoast(u,12+shift,2.3,2.5,2.9)*(.86+.14*Math.cos(cycle*4))
  const walk=t%113
  // Transfer weight onto the planted leg before lifting the trailing foot.
  const foot=i=>holdCoast(walk,23+i*1.15,.88,53-2.4*i,1.1)
  const a=foot(0),b=foot(1)
  const lift=v=>Math.sin(v*Math.PI)
  return {watch,reach,dip,a,b,liftA:lift(a),liftB:lift(b),
    x:5*holdCoast(walk,23.3,1.54,51.4,1.7),y:-.65*(lift(a)+lift(b))}
}
