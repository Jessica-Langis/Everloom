// Sample the same coastal front at local exposure points. No visit timer.
export function groveMotion(t,weather){
  const breeze=x=>Math.min(1,weather.gust(x))
  const phase=t*.19+.94*Math.sin(.069*t)+.4*Math.sin(.121*t)
  const sincePeak=(phase+1.5*Math.PI)%(2*Math.PI)-Math.PI
  return {
    ferns:breeze(220)*.68*Math.sin(t*2.2),
    leaves:breeze(485)*Math.sin(t*2.8+.7),
    light:.63*weather.cover(280,360)+.32*breeze(315),
    current:1+t*14,
    ripple:Math.abs(sincePeak)<.35 ? .5+sincePeak/.7 : 0
  }
}
