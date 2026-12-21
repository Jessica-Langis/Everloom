import {createWorld,advance,progress,observe,setSpeed,recover} from '../../../../engine/world.mjs'
import {memoryFor} from '../../../../engine/memory.mjs'
const seed=45
const keys=s=>({phase:s.plants[0].phase,p1:s.plants[1].phase,bare:s.environment.oak.bare,gold:s.environment.oak.gold,
  snow0:s.environment.memory.sites[0].snowCover,snowV:s.environment.memory.valley.snowCover,frost:s.environment.memory.sites[1].frost,
  water:s.environment.memory.water.river,temp:s.environment.sites[1].temperature,rain:s.rain,hour:s.environment.hour})
const diff=(a,b)=>Object.fromEntries(Object.entries(a).map(([k,v])=>[k,+(Math.abs(v-b[k])).toFixed(4)]))
const X=Math.round(18.4*86400000)  // ~ early winter snow
// A normal 4x
const A=observe(advance(createWorld(0,seed),X))
// B: 16x, same calendar elapsed (X/4 real)
let wb=createWorld(0,seed);wb=setSpeed(wb,0,16);wb=advance(wb,Math.round(X/4))
const B=observe(wb)
console.log('calendar equal?',wb.clocks.calendar.elapsed,X)
console.log('4x vs 16x same calendar instant, |diff|:',JSON.stringify(diff(keys(A),keys(B))))
// C: speed change mid-way: 4x until 10d, then 16x until same calendar
let wc=createWorld(0,seed);wc=advance(wc,10*86400000);wc=setSpeed(wc,10*86400000,16);wc=advance(wc,10*86400000+Math.round((X-10*86400000)/4))
console.log('mixed-speed calendar',wc.clocks.calendar.elapsed,'|diff| vs A',JSON.stringify(diff(keys(A),keys(observe(wc)))))
// continuity at speed change: phase before/after setSpeed
let wd=advance(createWorld(0,seed),5*86400000);const p0=observe(wd).plants[0].phase;const wd2=setSpeed(wd,5*86400000,32);const p1=observe(wd2).plants[0].phase
console.log('phase before/after setSpeed',p0.toFixed(5),p1.toFixed(5))
// D: save round trip
const saved=JSON.stringify(wc),r=recover(saved,null);console.log('recover',r.status,'|diff|',JSON.stringify(diff(keys(observe(wc)),keys(observe(r.world)))))
// E: offline: close for 3 days (progress with large gap)
let we=advance(createWorld(0,seed),5*86400000);const T=5*86400000+3*86400000
const off=observe(progress(we,T))
const cont=observe(advance(we,T))
console.log('offline calendar phase',off.plants[0].phase.toFixed(4),'continuous',cont.plants[0].phase.toFixed(4),'| structure hour',progress(we,T).structures.hour,'vs continuous',advance(we,T).structures.hour)
console.log('offline env diff vs continuous',JSON.stringify(diff(keys(off),keys(cont))))
