import test from 'node:test'
import assert from 'node:assert/strict'
import {nightSky,visibleNight} from './night.mjs'
import {advance,createWorld,observe} from './world.mjs'
import {duskOwl} from '../art/grove/owl.mjs'
import {gateFox} from '../art/fox/visit.mjs'
import {poolLife} from '../art/grove/pool.mjs'
import {meadow,visitors} from './meadow.mjs'

const origin=createWorld(0,1)
const at=t=>observe(advance(origin,Math.round((t-1)*1000)))

test('six light cycles leave the calendar and lunar clock on world time',()=>{
  for(let cycle=0;cycle<6;cycle++){
    const start=cycle*21600   // 10G.2: a 24-hour world day is 21,600 s (six real hours at 4x)
    assert.equal(at(start+3600).sky.shade,0)
    assert.equal(at(start+14400).sky.night,1)
    for(const t of [start+9000,start+19800]){
      const sky=at(t).sky
      assert.ok(sky.amber>.95)
      assert.ok(Math.abs(sky.phase-at(t+21600).sky.phase+1/28)<1e-10)
    }
    assert.equal(at(start+21599).sky.shade,0)
    assert.equal(at(start+21600).sky.shade,0)
  }
  assert.equal(at(86400).growth,false)
  // 10G.1: a new world's Homestead is maintained, so the old decay mask no longer arrives.
  assert.equal(at(90001).growth,false)
})

test('seed one review events occur under the advertised light',()=>{
  for(const [time,key] of [[728460,'moon'],[1005840,'plankton'],[1312200,'aurora'],[900479,'shower']]){
    const sky=at(time).sky
    assert.ok(sky[key]>.7,key)
    assert.equal(sky.night,1)
  }
  // Re-surveyed for the 24-hour, 21,600-second world day (10G.2).
  assert.ok(at(3143088).sky.moon>.85)
  assert.ok(at(1354697).sky.moon>.8)
  assert.ok(duskOwl.sample(1,1354697))
})

test('light curves stay continuous across dusk, dawn and the cycle seam',()=>{
  // Hold weather constant to isolate the accelerated light curves.
  const scene=at(720000)
  let prior=scene.sky
  for(let i=1;i<=21601;i++){
    scene.seconds++
    const sky=nightSky(scene)
    for(const key of ['shade','amber','night']){
      assert.ok(sky[key]>=0 && sky[key]<=1)
      assert.ok(Math.abs(sky[key]-prior[key])<.002)
    }
    prior=sky
  }
})

test('owl visits finish in darkness and warm fireflies follow the visible sky',()=>{
  let visits=0,glow=0
  for(let i=0;i<28*160;i++){
    const visit=duskOwl.plan(1,i)[1]
    if(!visit)continue
    visits++
    for(const t of [visit.start,visit.end])assert.ok(at(t).sky.night>=.35)
  }
  assert.ok(visits>0)
  const warm=at(730800)
  for(let i=0;i<14400;i+=10){
    const sky=nightSky({...warm,seconds:720000+i})
    if(!sky.night)assert.equal(sky.flies,0)
    if(sky.flies>.1)glow++
  }
  assert.ok(glow>0)
})

test('fox retains occasional daylight, diurnal insects shelter and the pond glance is real',()=>{
  let daytime=0,total=0
  for(let block=0;block*gateFox.interval<28*86400;block++){
    const action=gateFox.plan(1,block)[1]
    if(!action)continue
    total++
    if(!at(action.start).sky.shade)daytime++
  }
  assert.ok(daytime>0 && daytime<total/10)
  for(const species of [poolLife.butterfly,poolLife.dragonfly]){
    for(let i=0;i*species.interval<86400;i++){
      const action=species.plan(1,i)[1]
      if(action)assert.equal(visibleNight(action.start),0)
    }
  }
  assert.equal(visitors(meadow(0,7*86400),14400,0,0,null).length,0)
  assert.equal(duskOwl.sample(1,508421).phase,'perch')
  assert.ok(poolLife.frog.sample(1,508421))
})
