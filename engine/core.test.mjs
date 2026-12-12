import test from 'node:test'
import assert from 'node:assert/strict'
import {createWorld,advance,observe,recover} from './world.mjs'
import {director} from './director.mjs'

test('one long absence agrees with many checkpoints',()=>{
  const initial=createWorld(100,413)
  const end=10**12
  const final=advance(initial,end)
  assert.deepEqual(final,advance(advance(initial,7777),end))
  assert.equal(advance(final,0),final)
  assert.equal(advance(final,end),final)
  assert.equal(advance(final,end+1).age,final.age+1)
  assert.throws(()=>advance(final,NaN))
})

test('growth precedes roof loss across the seeded range',()=>{
  for(const seed of [0,1,23,71,0xffffffff]){
    const world=createWorld(0,seed)
    assert.equal(observe(world).growth,false)
    const twoDays=observe(advance(world,48*3600000))
    assert.ok(twoDays.growth && !twoDays.roof)
    assert.equal(observe(advance(world,240*3600000)).roof,true)
  }
})

test('missing, damaged, recovered and future histories stay distinct',()=>{
  const good=JSON.stringify(createWorld(100,3))
  assert.equal(recover(null,null).status,'empty')
  assert.equal(recover('oops',good).status,'recovered')
  assert.equal(recover(good,'oops').status,'current')
  assert.equal(recover('{"version":2}',good).status,'newer')
  assert.equal(recover('oops','oops').status,'damaged')
  assert.equal(recover(good.replace('"age":0','"age":101'),null).status,'damaged')
})

test('manual selection holds indefinitely and resumed visits cover all depths',()=>{
  const camera=director()
  const frame=Object.freeze(observe(createWorld(0,1)))
  camera.manual(2)
  for(let i=0;i<500;i++) camera.tick(1,2,frame)
  assert.equal(camera.target,2)
  camera.resume()
  const visits=new Set()
  for(let i=0;i<500;i++){
    camera.tick(1,camera.target,frame)
    visits.add(camera.target)
  }
  assert.equal(visits.size,3)
})

test('travel consumes no destination dwell time',()=>{
  const camera=director()
  const scene=observe(createWorld(0,1)) // No imminent crossing
  camera.tick(1,0,scene)
  camera.tick(15,0,scene)
  assert.equal(camera.target,1)
  camera.tick(100,.3,scene)
  camera.tick(1,1,scene)
  assert.equal(camera.target,1)
})

import {crossing,wildlife} from './ecology.mjs'
import {levels} from './sound.mjs'
import {coastalWeather} from '../study/weather.js'

test('visits stay inside their window and gusts shorten exposed crossings',()=>{
  const stops=new Set()
  for(let n=0;n<512;n++){
    const v=crossing(23,n)
    assert.ok(v.start>44*n && v.end<44*(n+1))
    assert.equal(wildlife(23,v.start-.01).hare,null)
    assert.equal(wildlife(23,v.end).hare,null)
    if(v.quiet){
      assert.equal(wildlife(23,v.start+5).hare,null)
      continue
    }
    assert.equal(wildlife(23,v.start).hare.elapsed,0)
    if(v.wet) assert.equal(v.pause,0)
    else if(v.pause===0) assert.ok(coastalWeather(v.start-4).gust(280)>.66)
    else assert.ok(coastalWeather(v.start).gust(280)<=.66)
    stops.add(v.pause?v.stop:0)
  }
  assert.equal(stops.size,6)
})

test('observer anticipates a crossing and lets it finish',()=>{
  const camera=director()
  const scene=Object.freeze(observe(createWorld(0,0)))
  camera.tick(1,0,scene)
  camera.tick(14,0,scene)
  assert.equal(camera.target,2)
  const visit=crossing(0,0)
  const active={...scene,seconds:visit.end-1,hare:visit}
  camera.tick(1,2,active)
  camera.tick(20,2,active)
  assert.equal(camera.target,2)
  camera.tick(2,2,{...scene,arrival:30})
  assert.equal(camera.target,1)
})

test('restoring a save during a crossing reproduces the same pose clock',()=>{
  const world=advance(createWorld(0,0),4000)
  const scene=observe(world)
  assert.ok(scene.hare)
  assert.deepEqual(scene,observe(recover(JSON.stringify(world),null).world))
})

test('surf peaks at coast and foliage follows wind at the yard',()=>{
  const coast=levels(1,5,0)
  const yard=levels(2,5,0)
  assert.ok(coast[0]>yard[0] && coast[2]<yard[2])
  assert.ok(levels(2,5,1)[2]>yard[2])
})

test('wind carries a leaf into the pool with a continuous landing',()=>{
  let landings=0
  for(let i=0;i<28*50;i++){
    const leaf=wildlife(17,i).leaf
    if(!leaf || leaf.floating!==1) continue
    const touch=wildlife(17,i-1).leaf
    const before=wildlife(17,i-1.001).leaf
    assert.equal(touch.y,416)
    assert.ok(Math.abs(before.x-touch.x)<.1 && Math.abs(before.y-touch.y)<.1)
    assert.ok(touch.x>=715 && touch.x<=756)
    landings++
  }
  assert.ok(landings>0 && landings<50)
})

import {rainfall} from './rainfall.mjs'

test('showers remain bounded and continuous across schedule boundaries',()=>{
  for(const seed of [0,1,42,0xffffffff]){
    for(let t=0;t<86400;t+=240){
      const a=rainfall(seed,t-.001)
      const b=rainfall(seed,t+.001)
      for(const key of ['rain','damp']){
        assert.ok(a[key]>=0 && a[key]<=1)
        assert.ok(Math.abs(a[key]-b[key])<.0001)
      }
    }
  }
})

test('a simulated day includes dry breaks, rain and lingering wet ground',()=>{
  let wet=0,dry=0,clearing=0
  for(let t=0;t<86400;t++){
    const {rain,damp}=rainfall(42,t)
    assert.ok(rain>=0 && rain<=1 && damp>=0 && damp<=1)
    if(rain) wet++
    else if(damp) clearing++
    else dry++
  }
  assert.ok(wet && dry && clearing)
})

test('a downpour delays the hare and removes the listening pause',()=>{
  const visit=crossing(0,2)
  const approach=visit.start-9
  assert.ok(rainfall(0,approach).rain>.45)
  assert.equal(wildlife(0,approach+5).hare,null)
  assert.equal(wildlife(0,visit.start).hare.pause,0)
  const world=advance(createWorld(0,0),109000)
  const scene=observe(world)
  assert.ok(scene.rain>.45 && scene.hare)
  assert.deepEqual(scene,observe(recover(JSON.stringify(world),null).world))
  assert.deepEqual(scene,observe(advance(advance(createWorld(0,0),45000),109000)))
})

test('the pool dries after the shower and the rain channel falls silent',()=>{
  const during=rainfall(0,99)
  const after=rainfall(0,125)
  assert.ok(during.rain>.8 && after.rain===0 && after.damp>.5)
  const gain=(state)=>levels(2,100,.5,state.rain,state.damp)[3]
  assert.ok(gain(during)>gain(after) && gain(after)>0)
  assert.equal(gain(rainfall(0,255)),0)
})

import {meadow,visitors,seasonFor} from './meadow.mjs'

test('three years of hourly seasonal values are bounded and smooth at winter rollover',()=>{
  for(const seed of [0,13,425,0xffffffff]){
    for(let t=0;t<86400*84;t+=3600){
      const {bloom,foliage,seedheads,winter}=meadow(seed,t)
      for(const n of [bloom,foliage,seedheads,winter]) assert.ok(n>=0 && n<=1)
    }
  }
  for(let seed=0;seed<50;seed++){
    for(let year=1;year<=10;year++){
      const t=(year*28-seed%7)*86400
      const a=meadow(seed,t-.001),b=meadow(seed,t+.001)
      for(const key of ['bloom','foliage','seedheads','winter'])
        assert.ok(Math.abs(a[key]-b[key])<1e-6)
    }
  }
})

test('patches flower asynchronously, vary by year and persist through offline catch-up',()=>{
  const day=86400000
  const initial=createWorld(0,0)
  const live=observe(advance(initial,7*day))
  assert.equal(new Set(live.plants.map(p=>p.bloom)).size,3)
  assert.notEqual(live.plants[0].bloom,meadow(0,35*86400).bloom)
  const {world}=recover(JSON.stringify(advance(initial,day)),null)
  assert.deepEqual(observe(advance(world,7*day)),live)
  assert.deepEqual(seasonFor(live,0,live.seconds).plants,live.plants)
})

test('pollinators respond to the hare, weather and flowers',()=>{
  const summer=meadow(0,7*86400)
  const calm=visitors(summer,0,0,0,null)
  const near=visitors(summer,0,0,0,{elapsed:2.25,stop:8,pace:.58,pause:5})
  assert.ok(near[0].rise>calm[0].rise+20)
  assert.ok(visitors(summer,0,0,1,null)[0].opacity<calm[0].opacity)
  assert.equal(visitors(summer,0,.6,0,null).length,0)
  assert.equal(visitors(meadow(0,24*86400),0,0,0,null).length,0)
})

import {coastalSeason} from './woodland.mjs'

test('coastal keys use the approved summer painting and wrap continuously',()=>{
  for(const [day,name] of [[4,'spring'],[8,'fold'],[17,'autumn'],[24,'winter']]){
    assert.equal(coastalSeason(day).from,name)
    assert.equal(coastalSeason(day).mix,0)
    assert.equal(coastalSeason(day-.001).to,name)
    assert.ok(coastalSeason(day-.001).mix>.99999)
  }
  assert.deepEqual(coastalSeason(0),coastalSeason(28))
})

test('quiet intervals, directions and paths survive re-entry',()=>{
  const routes=new Set()
  let quiet=0
  for(let i=0;i<1000;i++){
    const v=crossing(19,i)
    const time=v.start+3
    const scene=wildlife(19,time)
    if(v.quiet){
      quiet++
      assert.equal(scene.hare,null)
      assert.ok(scene.arrival>7)
    } else {
      routes.add([scene.hare.reverse,scene.hare.lane].join())
      assert.deepEqual(scene.hare,wildlife(19,time).hare)
    }
  }
  assert.equal(routes.size,6)
  assert.ok(quiet>300 && quiet<450)
})
