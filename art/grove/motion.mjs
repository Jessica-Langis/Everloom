// Sample the same coastal front at local exposure points. No visit timer.
export function groveMotion(t,weather,seed=13){
  const breeze=x=>Math.min(1,weather.gust(x))
  return {
    ferns:breeze(220)*.68*Math.sin(t*2.2),
    leaves:breeze(485)*Math.sin(t*2.8+.7),
    light:.63*weather.cover(280,360)+.32*breeze(315),
    environment:{t,weather,seed}
  }
}
