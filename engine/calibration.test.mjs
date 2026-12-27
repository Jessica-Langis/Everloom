import test from 'node:test'
import assert from 'node:assert/strict'
import {population,routes,inhabitants,paintPeople} from './population.mjs'
import {flows} from './migration.mjs'
import {tournamentAdult,bodyHeight,sizeOf} from './scale.mjs'
import {cellsOf} from './animation.mjs'

import {speeds,setTimeline,resetTimeline} from './timeline.mjs'

test('live joust keeps the nearer mounted pair larger and the gallery above the rail',()=>{
  const cast=inhabitants({id:'tournament'},{seconds:3164.8,seed:45,plants:[{phase:.3}]})
  const find=id=>cast.find(a=>a.person.id===id)
  for(const id of ['red','blue']){
    const a=find(id)
    assert.equal(a.activity,'charge')
    assert.equal(a.h,tournamentAdult(a.y))
    const total=a.h*sizeOf(id)*cellsOf(id)[a.frame][3]/64
    assert.ok(total/a.h>1.4&&total/a.h<1.52)
  }
  assert.ok(find('red').h>find('blue').h)
  assert.ok(find('herald-lists').h>find('red').h)
  assert.ok(find('stand0').h<find('blue').h)
})

test('children keep their shorter route while both elders use adult scale',()=>{
  const height=id=>routes[id].map(([,y,h])=>bodyHeight('kingdom',y,h))
  const adult=height('stall')[0]
  for(const id of ['square','child-b'])for(const h of height(id))assert.ok(h/adult>.6&&h/adult<.7)
  for(const id of ['seat','grandfather'])for(const h of height(id))assert.equal(h,adult)
  assert.ok(cellsOf('bench').every(c=>c[3]<64))
})

test('the joust advances the same distance and stride in one physical second at every speed',()=>{
  const charge=t=>inhabitants({id:'tournament'},{seed:45,seconds:t,plants:[{phase:.3}]}).find(a=>a.person.id==='blue')
  let reference
  try{
    for(const speed of speeds){
      const start=3150*4/speed
      setTimeline({marks:[[0,0,speed/4]],shift:0,lunar:0})
      const a=charge(start+14),b=charge(start+15)
      const delta=[b.x-a.x,b.phase-a.phase]
      assert.ok(delta.every(x=>x>0))
      reference??=delta
      assert.deepEqual(delta,reference)
    }
  }finally{resetTimeline()}
})

test('wagon cadence matches wheel travel',()=>{
  // Rear wheel of the 10D.2 haul wagon is about 32 px across in the sheet,
  // drawn at k 1.2: circumference in adult heights (64 units) is about 1.88.
  const wheel=Math.PI*32*1.2/64
  const spec=flows.find(f=>f.variant==='haulWagon')
  assert.ok(Math.abs(spec.strides-wheel)/wheel<.1,'strides '+spec.strides+' wheel '+wheel.toFixed(2))
  assert.equal(cellsOf('haulWagon').length,3)
})

test('migrants and travellers differ from residents by sprite family',()=>{
  const travellers=population.filter(p=>p.routine==='migrate'||['merchant','rider'].includes(p.occupation)&&p.district==='panorama')
  assert.ok(travellers.length>=6)
  const resident=new Set(population.filter(p=>p.district==='panorama'&&p.type==='resident'&&p.routine!=='migrate').map(p=>p.variant))
  assert.ok(travellers.some(t=>!resident.has(t.variant)))
})

import {createWorld,advance,observe} from './world.mjs'
import {views} from './destinations.mjs'
import {hourOfDay} from './night.mjs'
test('the coast lane has traffic in both directions through a prosperous day',()=>{
  const base=observe(advance(createWorld(0,2),3*864e5)),v=views.find(x=>x.id==='coast')
  const dirs=new Set()
  for(let d=0;d<4;d++)for(let t=d*21600;t<(d+1)*21600;t+=30){
    const h=hourOfDay(t);if(h<7||h>18)continue
    for(const a of inhabitants(v,{...base,seconds:t}))if(a.activity==='walk')dirs.add(a.left?'up':'down')
  }
  assert.deepEqual([...dirs].sort(),['down','up'])
})

test('only seated-box spectators use its rectangular clip during a joust',()=>{
  const boxes=[]
  // Inspect the clip applied to each actor before its ground translation.
  const ctx=new Proxy({
    createLinearGradient(){return {addColorStop(){}}},save(){this.box=false},rect(){this.box=true},
    translate(x,y){if(this.box)boxes.push(x)}
  },{get:(target,key)=>target[key]??(()=>{})})
  paintPeople(ctx,{}, {id:'tournament'},
    {seed:45,seconds:3164.8,plants:[{phase:.3}]},100,345)
  assert.deepEqual(boxes,[320,329,337])
})
