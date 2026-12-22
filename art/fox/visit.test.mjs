import test from 'node:test'
import assert from 'node:assert/strict'
import {gateFox} from './visit.mjs'
import {hourOfDay} from '../../engine/night.mjs'
import {hareLife} from '../../engine/hare-life.mjs'

test('dusk passages clear the gate in both directions and survive seeks',()=>{
  const signs=new Set()
  let visits=0,daytime=0
  for(let i=0;i<8000;i++){
    const p=gateFox.plan(1,i)
    if(!p.length)continue
    const {sign,start,from}=p[1]
    signs.add(sign)
    const hour=hourOfDay(start)
    visits++
    if(!(hour>=17.5 || hour<4.5))daytime++
    assert.ok((230-from)*sign>60 && (p.at(-1).to-230)*sign>60)
    for(let j=2;j<p.length;j++)assert.equal(p[j].from,p[j-1].to)
  }
  assert.equal(signs.size,2)
  // Foxes keep to dusk and night; the rare daytime visit is a small independent draw.
  assert.ok(visits>100 && daytime/visits<.08,'daytime '+daytime+' of '+visits)
  const a=gateFox.sample(1,38147)
  gateFox.sample(8,900000)
  assert.deepEqual(gateFox.sample(1,38147),a)
})
test('rabbit listens at a stop when the fox is near the gate',()=>{
  const p=hareLife.plan(1,40)
  const i=p.findIndex(a=>a.alarm)
  assert.ok(i>0)
  assert.equal(p[i].kind,'listen')
  assert.equal(p[i-1].to??p[i-1].site,p[i].site)
  assert.ok(gateFox.sample(1,p[i].start))
})

test('an exposed rabbit lands before its alarm and reaches cover',()=>{
  const p=hareLife.plan(5,293)
  const i=p.findIndex(a=>a.alarm)
  assert.equal(p[i-1].to,p[i].site)
  assert.equal(p[i+1].kind,'sprint')
  assert.ok(p[i+1].to.cover>p[i].site.cover)
})

test('7D: fox visits vary, stay in the lane and rabbits retreat away from the approach',()=>{
  const shapes=new Set()
  let away=0,toward=0
  for(let i=0;i<4000;i++){
    const p=gateFox.plan(3,i)
    if(!p.length)continue
    for(const a of p.slice(1)){assert.ok(a.from>=150 && a.from<=310 && a.to>=150 && a.to<=310)}
    shapes.add(p.slice(1).filter(a=>a.frame>1).length+':'+p.length)
  }
  assert.ok(shapes.size>=4)
  // Retreat applies to rabbits caught in the open; those already under cover may stay.
  for(let seed=1;seed<=40;seed++)for(let i=0;i<1500;i++){
    const p=hareLife.plan(seed,i)
    for(const [j,alarm] of p.entries()){
      if(!alarm.alarm || alarm.site.cover>=.7)continue
      const next=p[j+1],fox=gateFox.sample(seed,alarm.start)
      if(!fox || !next?.to)continue
      Math.sign(next.to.x-alarm.site.x)===Math.sign(alarm.site.x-fox.x)?away++:toward++
    }
  }
  assert.ok(away>20 && toward===0,`away ${away} toward ${toward}`)
})
