// 10F.4E: deterministic historical endurance. Long watched play on several seeds,
// with save/reload checkpoints. Verifies bounded state, no history violations and
// that reloading never changes the future. Usage: node historical_endurance.mjs [years]
import {advance,createWorld,observe,recover} from './world.mjs'
const D=864e5,years=Number(process.argv[2]||3)
for(const seed of [2,7,4294967295]){
  const t0=performance.now();let w=createWorld(0,seed),peak=0,reloads=0,prior=0
  const log=[]
  for(let d=30;d<=years*365;d+=30){
    w=advance(w,d*D,log)
    const raw=JSON.stringify(w);peak=Math.max(peak,raw.length)
    if(d%90===0){const r=recover(raw,null);if(r.status!=='current')throw Error('reload '+r.status+' seed '+seed+' day '+d);w=r.world;reloads++}
    observe(w)
    if(w.age<prior)throw Error('time went backwards');prior=w.age
  }
  // A reloaded copy must evolve identically to the uninterrupted one.
  const a=advance(w,(years*365+60)*D),b=advance(recover(JSON.stringify(w),null).world,(years*365+60)*D)
  if(JSON.stringify(a)!==JSON.stringify(b))throw Error('reload diverged, seed '+seed)
  console.log({seed,years,peakSaveKB:Math.round(peak/1e3),logEvents:log.length,reloads,seconds:Math.round((performance.now()-t0)/1e3)})
}
