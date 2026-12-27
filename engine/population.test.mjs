import assert from 'node:assert/strict'
import {population,humanDistrict,civilization} from './population.mjs'
import {cellsOf} from './animation.mjs'
assert.equal(new Set(population.map(p=>p.id)).size,population.length)
for(const p of population)assert.ok(cellsOf(p.variant))
for(const id of ['grove','spring','ancientSpring','ocean','sanctuary','unknown']){
  assert.equal(humanDistrict({id}),undefined)
  assert.equal(civilization(id),null)
}
assert.equal(humanDistrict({id:'coast',water:true}),undefined)
assert.equal(civilization('homestead').occupied,false)
import {inhabitants,routes} from './population.mjs'
const scene={seed:44,seconds:0,rain:0,wind:0}
function sample(id,t,extra={}){
  return inhabitants({id},{...scene,seconds:t,...extra})
}
for(const id of ['grove','spring','ocean','sanctuary','other'])
  assert.deepEqual(sample(id,42),[])
for(const id of ['kingdom','overview','coast','homestead']){
  assert.deepEqual(sample(id,14400),[])
  assert.deepEqual(sample(id,40,{storm:1}),[])
  assert.deepEqual(sample(id,40,{rain:1}),[])
  const seen=new Set()
  for(let t=0;t<5400;t+=7){
    const actors=sample(id,t)
    for(const a of actors){
      assert.ok(a.x>=0&&a.y>0&&a.opacity>=0&&a.opacity<=1)
      assert.ok(cellsOf(a.animation)[a.frame])
      if(id==='homestead')assert.equal(a.person.occupation,'visitor')
      seen.add(a.activity)
    }
  }
  assert.ok(seen.has('walk')&&seen.has('rest'),id)
}
assert.ok(routes.bridge.every(([x,y])=>x>=425&&x<=586&&y<=251))
for(const [phase,expected] of [[.1,'sow'],[.35,'hoe'],[.65,'reap'],[.9,null]]){
  const crops=new Set()
  for(let t=0;t<400;t+=5){
    const actors=sample('overview',t,{plants:[{phase}]})
    assert.ok(actors.filter(a=>a.person.routine==='trade').length<=1)
    for(const a of actors)if(a.person.id==='field')crops.add(a.animation)
  }
  assert.deepEqual([...crops],expected?[expected]:[])
}
import {calendar,budgets} from './population.mjs'
const fair={seed:45,plants:[{phase:.3}]}
// Fair slots are world hours (900 s at 4x). Times below are written against the
// original 600 s slots and mapped onto the same slot and offset.
const slotted=s=>{const k=Math.floor((s-900)/600);const e=s-900-600*k;return 1350+900*k+(e>490?e+300:e)}
const at=t=>sample('tournament',slotted(2100+t),fair)
for(let t=3;t<50;t+=.25){
  const actors=at(t)
  assert.ok(actors.length<=budgets.tournament)
  const [blue,red]=actors.filter(a=>a.person.occupation==='knight').sort((a,b)=>a.person.id.localeCompare(b.person.id))
  assert.equal(blue.person.id,'blue')
  assert.equal(red.person.id,'red')
  assert.ok(Math.abs(blue.x+red.x-906)<1e-6)
  if(Math.abs(blue.x-red.x)<24)assert.ok(red.y-blue.y>14)
  assert.notEqual(blue.left,red.left)
}
assert.equal(at(16).find(a=>a.person.id==="stand0").activity,'cheer')
assert.equal(at(16).filter(a=>a.activity==='pass').length,2)
assert.ok(at(35).some(a=>a.activity==='return'))
assert.ok(!at(60).some(a=>a.person.occupation==='knight'))
assert.ok(at(60).some(a=>a.person.occupation==='spectator'))
assert.deepEqual(at(16).map(a=>a.person.id),[...new Set(at(16).map(a=>a.person.id))])
assert.equal(calendar({...fair,seconds:slotted(2116)},.9).kind,null)
assert.ok(sample('kingdom',slotted(924),fair).some(a=>a.activity==='procession'))
assert.ok(sample('tournament',slotted(2720),fair).some(a=>a.animation==='dance'))
assert.ok(sample('kingdom',slotted(500),fair).some(a=>a.activity==='active'))

// Aliases project the same encounter, including its stride and position.
// Separate paintings cannot spend the same identifier twice.
for(const t of [0,25,45,109,210,570,1300,2116,2350,4300,5450]){
  const s={...scene,seconds:t}
  const full=inhabitants({id:'overview',span:1350},s)
  for(const [id,offset] of [['tapestry',0],['east',550]]){
    const crop=inhabitants({id,offset},s)
    assert.deepEqual(crop,full.filter(a=>a.x+2*a.h>=offset&&a.x-2*a.h<=offset+800))
  }
  const ids=[...full,...['coast','homestead','kingdom','tournament'].flatMap(id=>sample(id,t))].map(a=>a.person.id)
  assert.equal(new Set(ids).size,ids.length)
}
for(const id of ['ancientSpring','sunkenSanctuary','grove']){
  assert.deepEqual(sample(id,slotted(2116),fair),[])
}
for(const t of [2105,2115,2116,2117,2123]){
  const clips=[],rows=[],listsArt={}
  const bank={save(){},restore(){},clearRect(){},scale(){},translate(){},rotate(){},drawImage(){},
    beginPath(){},moveTo(){},lineTo(){},stroke(){},fillRect(){},canvas:{}}
  globalThis.document={createElement:()=>({getContext:()=>bank})}
  const fake={moveTo(){},lineTo(){},closePath(){},createLinearGradient(){return {addColorStop(){}}},rect(){},rotate(){},save(){},restore(){},beginPath(){},scale(){},translate(){},ellipse(){},fill(){},
    clip(mask){if(mask)clips.push(mask)},drawImage(src,x,y){if(src===listsArt)rows.push(y)},globalAlpha:1}
  globalThis.Path2D=class {moveTo(){} lineTo(){} closePath(){}}
  const {paintPeople}=await import('./population.mjs')
  paintPeople(fake,{people:{},listsArt}, {id:'tournament'}, {...scene,...fair,seconds:slotted(t)})
  assert.deepEqual(rows.sort((a,b)=>a-b),t<2110||t>=2122?[576,576]:[0,192])
  assert.equal(clips.length,2)
  assert.equal(clips[0],clips[1])
  delete globalThis.Path2D
  delete globalThis.document
}
for(const t of [5400,5500,5600,5700]){
  assert.ok(sample('kingdom',t).filter(a=>a.person.id==='bridge').every(a=>a.left))
}

import {attendance,capacity,benches} from './grandstand.mjs'
import {populationContext} from './population.mjs'
const arena={id:'tournament'}
function seats(seconds,rain=0,phase=.3){
  const s={...scene,...fair,seconds:slotted(seconds),rain,plants:[{phase}]}
  const ctx=populationContext(arena,s)
  return ctx?attendance(s,ctx):0
}
// Owner, 2026-12-26: the stands are never near empty by day.
assert.ok(seats(100)>capacity*.25 && seats(100)<capacity*.6)
assert.ok(seats(2000)<seats(2050)&&seats(2050)<seats(2100))
assert.ok(seats(2152)>seats(2190)&&seats(2190)>seats(2250))
assert.ok(seats(2116)<seats(3316))
assert.ok(seats(2116,.2)<seats(2116))
assert.ok(seats(2116,0,.9)<seats(2116))
for(const t of [2116,3316])for(const wet of [0,.2,.4]){
  const ratio=seats(t,wet)/capacity
  assert.ok(ratio>=.6&&ratio<=.9)
}
{ // deep night, no fair is on and nobody is seated (unmapped world seconds)
  const night={...scene,...fair,seconds:14400,rain:0,plants:[{phase:.3}]}
  const ctx=populationContext(arena,night)
  assert.equal(ctx?attendance(night,ctx):0,0)
}
assert.equal(seats(2116,1),0)
const abandoned={...populationContext(arena,{...fair,seconds:slotted(2116)}),policy:civilization('homestead')}
assert.equal(attendance(fair,abandoned),0)
assert.deepEqual(inhabitants(arena,fair,0,800,abandoned),[])
for(const [y] of benches)assert.ok(y*450/941<282)
const actions=new Set()
for(let t=1990;t<2248;t+=.25){
  for(const a of at(t-2100)){
    if(a.person.occupation!=='knight')assert.ok(a.y<282||a.x<300)
    actions.add(a.activity)
  }
}
for(const activity of ['arrange','inspect','converse','clap','wave','cheer'])assert.ok(actions.has(activity),activity)

// 10D.3: spectators shift weight on their own clocks, never together.
{
  const shifts=new Set()
  for(let t=1990;t<2250;t+=.5)for(const a of at(t-2100))if(a.person.occupation==='spectator'&&a.adjust)shifts.add(a.person.id+':'+Math.sign(a.adjust))
  assert.ok(shifts.size>=3,'several seats shift')
  for(let t=1990;t<2250;t+=.5)for(const a of at(t-2100))if(a.person.occupation==='spectator')assert.ok(Math.abs(a.adjust??0)<=.03)
}
