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
  camera.tick(20,0,scene)
  assert.equal(camera.target,0)
  camera.tick(4,0,scene)
  assert.equal(camera.target,1)
  camera.tick(100,.3,scene)
  camera.tick(1,1,scene)
  assert.equal(camera.target,1)
})

import {wildlife} from './ecology.mjs'
import {levels} from './sound.mjs'
import {hareLife} from './hare-life.mjs'
import {clearRoute,yardSites} from './habitat.mjs'
import {heronPose} from './coast-motion.mjs'

test('habitat excludes the pond, walls, rocks and tree base',()=>{
  for(const [x,y] of [[680,408],[430,250],[220,303],[80,318]]){
    assert.ok(!clearRoute({x:390,y:345},{x,y}))
  }
  assert.ok(yardSites.every(s=>clearRoute(s,s)))
})

test('observer does not seek out the hare and finishes active travel',()=>{
  const camera=director()
  const scene=observe(createWorld(0,0))
  camera.tick(1,0,scene)
  camera.tick(23,0,scene)
  assert.equal(camera.target,1)
  camera.manual(2)
  camera.resume()
  camera.tick(1,2,scene)
  const moving=hareLife.plan(0,0).find(a=>a.to)
  camera.tick(20,2,{...scene,seconds:moving.end-.7,hare:moving})
  assert.equal(camera.target,2)
  camera.tick(2,2,{...scene,hare:{kind:'rest'}})
  assert.notEqual(camera.target,2)
})

test('restoring a save mid-outing reproduces position and posture',()=>{
  const world=advance(createWorld(0,0),25800)
  const scene=observe(world)
  assert.ok(scene.hare)
  hareLife.plan(3,75)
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

test('rain influences safety while offline progress preserves the same animal',()=>{
  const world=advance(createWorld(0,0),109000)
  const scene=observe(world)
  assert.ok(scene.rain>.45 && scene.hare)
  assert.deepEqual(scene,observe(recover(JSON.stringify(world),null).world))
  assert.deepEqual(scene,observe(advance(advance(createWorld(0,0),45000),109000)))
  const wet=[],dry=[]
  for(let n=0;n<500;n++)for(const a of hareLife.plan(0,n)){
    if(!a.needs)continue
    const rain=rainfall(0,a.start).rain
    if(rain>.5)wet.push(a.needs.safety)
    if(rain===0)dry.push(a.needs.safety)
  }
  const mean=xs=>xs.reduce((a,b)=>a+b)/xs.length
  assert.ok(mean(wet)<mean(dry))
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
  const near=visitors(summer,0,0,0,{x:155,y:358})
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

test('bounded excursions use safe edges, varied routes, pauses and grounded poses',()=>{
  const kinds=new Set(),routes=new Set()
  let quiet=0,longRest=0
  for(let n=0;n<1000;n++){
    const list=hareLife.plan(19,n)
    if(!list.length){quiet++;continue}
    assert.ok(list[0].hidden)
    assert.ok(list.at(-1).end<(n+1)*330)
    assert.ok(['west','east'].includes(list.at(-1).to.name))
    assert.equal(wildlife(19,list.at(-1).end).hare,null)
    routes.add(list.slice(1).map(a=>a.site.name).join())
    for(const [i,a] of list.entries()){
      if(a.hidden)continue
      kinds.add(a.kind)
      const prior=list[i-1]
      assert.equal(prior.end,a.start)
      if(!prior.hidden)assert.equal(prior.to??prior.site,a.site)
      if(a.to)assert.ok(clearRoute(a.site,a.to))
      const pose=hareLife.sample(19,(a.start+a.end)/2)
      assert.ok(Number.isFinite(pose.x+pose.y))
      if(a.kind==='dig')assert.ok(a.site.soil>0)
      if(a.kind==='hide')assert.ok(a.site.cover>.69)
      if(a.kind==='rest' && a.end-a.start>40)longRest++
      if(a.needs)assert.ok(Object.values(a.needs).every(v=>v>=0&&v<=1))
    }
  }
  assert.ok(quiet>50 && quiet<300 && longRest>0 && routes.size>400)
  assert.equal(kinds.size,10)
})

test('heron rests, dips and steps without raising both feet',()=>{
  let raised=0
  for(let t=0;t<500;t+=.1){
    const p=heronPose(t)
    assert.ok(p.liftA*p.liftB<1e-8)
    if(p.liftA>.1)raised++
  }
  assert.ok(raised && heronPose(15).dip>.9)
  assert.equal(heronPose(0).watch,0)
})
