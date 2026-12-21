import {createWorld,advance,observe} from '../../../../engine/world.mjs'
import {memoryFor} from '../../../../engine/memory.mjs'
import {views} from '../../../../engine/destinations.mjs'
import {coastalSeason} from '../../../../engine/woodland.mjs'
const V=Object.fromEntries(views.map(v=>[v.id,v]));const ids=['tapestry','coast','homestead','grove','overview','east','kingdom','tournament']
const f=x=>x.toFixed(2)
for(const [d,ms] of Object.entries({3:263700000,10:868500000,15:1300500000,19:1646100000,21:1818900000})){
  const s=observe(advance(createWorld(0,45),ms)),e=s.environment,cs=coastalSeason(Math.round(s.plants[0].phase*2800)/100)
  console.log(`d${d} phase ${f(s.plants[0].phase)} oak bud/gold/bare ${f(e.oak.bud)}/${f(e.oak.gold)}/${f(e.oak.bare)} T0 ${f(e.sites[0].temperature)} T1 ${f(e.sites[1].temperature)} coastPlate ${cs.from}>${cs.to}@${f(cs.mix)}`)
  console.log('   snowCover',ids.map(i=>i+':'+f(memoryFor(e.memory,V[i]).site.snowCover)).join(' '),'| frost',ids.map(i=>f(memoryFor(e.memory,V[i]).site.frost)).join(' '))
  console.log('   water level',[...new Set(ids.map(i=>memoryFor(e.memory,V[i]).water))].map(f).join('/'),'by view',ids.map(i=>i+':'+f(memoryFor(e.memory,V[i]).water)).join(' '))
}
