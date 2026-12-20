import {createWorld,advance,observe,setSpeed,recover,progress} from '../../../../engine/world.mjs'
import {memoryFor} from '../../../../engine/memory.mjs'
import {coastalSeason} from '../../../../engine/woodland.mjs'
import {views} from '../../../../engine/destinations.mjs'
const ids=['tapestry','overview','east','coast','homestead','grove','kingdom','tournament']
const V=Object.fromEntries(views.map(v=>[v.id,v]))
console.log('views climate:',ids.map(i=>`${i}:${V[i].climate??'-'}/${V[i].territory}/L${V[i].level}`).join(' '))
const f=x=>x.toFixed(2)
const seed=45
const rows=[]
for(let d=0;d<28;d++){
  const w=advance(createWorld(0,seed),(d+.5)*86400000)
  const s=observe(w)
  const ph=s.plants[0].phase, day=Math.round(ph*2800)/100
  const cs=coastalSeason(day)
  const e=s.environment
  const snow=Object.fromEntries(ids.map(i=>[i,memoryFor(e.memory,V[i])?.site.snowCover??NaN]))
  rows.push({d,ph,p1:s.plants[1].phase,p2:s.plants[2].phase,winterW:s.plants[0].winter,bare:e.oak.bare,gold:e.oak.gold,bud:e.oak.bud,
    plate:`${cs.from}>${cs.to}@${f(cs.mix)}`,q:Math.floor(ph*4),panW:ph>.78||ph<.04,kinW:ph>.78,
    temp0:e.sites[0].temperature,temp2:e.sites[2].temperature,snow})
}
console.log('day phase  winterW bare  gold  bud | coast plate | quartile panW kinW | T38 T92 | snowCover tap/ovr/east/coast/home/grove/king/tour')
for(const r of rows)console.log(String(r.d).padStart(2),f(r.ph),f(r.winterW),f(r.bare),f(r.gold),f(r.bud),'|',r.plate.padEnd(18),'|',r.q,r.panW?'W':'.',r.kinW?'W':'.','|',f(r.temp0),f(r.temp2),'|',ids.map(i=>f(r.snow[i])).join(' '))
console.log('patch phase offsets d0:',rows[0].ph.toFixed(3),rows[0].p1.toFixed(3),rows[0].p2.toFixed(3))
