import test from 'node:test'
import assert from 'node:assert/strict'
import {synoptic,stormEpisode,stormEpoch,seasonalClimate} from './weather.mjs'
import {rainfall} from './rainfall.mjs'
import {lightningAt,rainbowAt,haloAt,skyEvents,sunElevation,phenomenonInterest} from './phenomena.mjs'
import {advance,createWorld,observe,recover} from './world.mjs'
import {director} from './director.mjs'
import {navigation,compositions} from './navigation.mjs'
import {chooseFraming} from './framing.mjs'
import {views} from './destinations.mjs'
import {poolLife} from '../art/grove/pool.mjs'
import {meadow} from './meadow.mjs'

const day=86400
const at=(t,seed=1)=>observe(advance(createWorld(0,seed),Math.round(t*1000)))

test('synoptic weather is bounded, continuous and passes through every state',()=>{
  for(const seed of [0,1,42,0xffffffff]){
    const seen=new Set()
    let prior=synoptic(seed,0),runs=[],run=0
    for(let t=30;t<28*day;t+=30){
      const w=synoptic(seed,t)
      // Gradual over half a minute. Precipitation is a shower likelihood
      // sampled once per four-minute window, so it may move a little faster.
      for(const [key,step] of [['moisture',.04],['cover',.08],['precipitation',.15],['storm',.06],['fog',.15],['after',.04]])
        assert.ok(w[key]>=0 && w[key]<=1 && Math.abs(w[key]-prior[key])<step,key)
      assert.ok(w.wind>=.8 && w.wind<=1.55)
      seen.add(w.state)
      if(w.state!==prior.state){runs.push(run);run=0}
      run+=30
      prior=w
    }
    assert.deepEqual([...seen].sort(),['clear','cloudy','overcast','rain','storm'])
    // Irregular spells: settled spells of many different lengths.
    const spells=runs.filter(r=>r>=600)
    const mean=spells.reduce((a,b)=>a+b)/spells.length
    const spread=Math.sqrt(spells.reduce((a,b)=>a+(b-mean)**2,0)/spells.length)
    assert.ok(spells.length>40 && spread/mean>.5 && Math.max(...spells)>4*mean)
  }
})

test('storms are rare episodes, never in consecutive epochs, with calm after',()=>{
  for(const seed of [0,1,42,7777]){
    let storms=0
    for(let e=0;e<28*day/stormEpoch;e++){
      const s=stormEpisode(seed,e)
      if(!s)continue
      storms++
      assert.equal(stormEpisode(seed,e+1),null)
      assert.ok(s.start>=e*stormEpoch && s.end<(e+1)*stormEpoch)
      // Gradual formation and dissipation: no full strength at the edges.
      assert.ok(synoptic(seed,s.start+60).storm<.1 && synoptic(seed,s.end-60).storm<.1)
      assert.ok(synoptic(seed,s.start+s.build+s.mature/2).storm>.6)
    }
    assert.ok(storms>=4 && storms<=40,String(storms))
  }
  const winter=seasonalClimate(.875),summer=seasonalClimate(.42),autumn=seasonalClimate(.68)
  assert.ok(winter.storm<summer.storm && winter.storm<autumn.storm)
  assert.ok(autumn.moisture>summer.moisture)
})

test('calm air brings long dry spells and storms bring sustained heavy rain',()=>{
  let longest=0,dry=0,stormRain=0,stormSamples=0
  for(let t=0;t<14*day;t+=10){
    const {rain}=rainfall(5,t)
    dry=rain?0:dry+10
    longest=Math.max(longest,dry)
    if(synoptic(5,t).storm>.6){stormSamples++;stormRain+=rain>.3?1:0}
  }
  assert.ok(longest>3*3600)
  assert.ok(stormSamples>0 && stormRain/stormSamples>.6)
})

test('adjacent destinations share one air mass without contradiction',()=>{
  for(let t=500;t<6*day;t+=613){
    const s=at(t),e=s.environment,[,coast,yard,grove]=e.sites
    for(const site of e.sites)assert.equal(site.cover,e.weather.cover)
    // Precipitation reaching the yard or Grove is falling at the coast too.
    if(yard.rain+yard.snow>0 || grove.rain+grove.snow>0)assert.ok(coast.rain+coast.snow>0)
    assert.ok(grove.wind<=yard.wind && yard.wind<=coast.wind)
    // The inland valley receives the same showers eighteen seconds later.
    const lag=rainfall(1,s.seconds-18).rain
    assert.ok(Math.abs(e.valley.rain+e.valley.snow-lag)<1e-9)
    for(const site of [...e.sites,e.valley])assert.ok(site.visibility>=0 && site.visibility<=1)
  }
})

test('lightning needs a mature storm, flashes briefly and keeps its spacing',()=>{
  assert.equal(lightningAt(3,1234,.3),0)
  for(const seed of [1,9]){
    let last=-Infinity,on=false,flashes=0
    for(let t=0;t<4000;t+=.05){
      const f=lightningAt(seed,t,1)
      assert.ok(f>=0 && f<=1)
      if(f>.05 && !on){assert.ok(t-last>=9);last=t;flashes++}
      on=f>.05
    }
    assert.ok(flashes>40 && flashes<4000/9)
  }
})

test('rainbows need low sun through a passing shower and remain discoveries',()=>{
  let showers=0,bows=0
  for(let t=0;t<7*day;t+=5){
    const s=at(t,3),k=s.sky
    assert.ok(k.rainbow>=0 && k.rainbow<=1 && typeof k.doubleRainbow==='boolean')
    if(k.doubleRainbow)assert.ok(k.rainbow>0)
    if(k.rainbow>0){
      assert.ok(k.shade<1 && s.rain<.6 && sunElevation(s.seconds)>.05 && sunElevation(s.seconds)<.72)
    }
    if(k.rainbow>.05)bows++
  }
  for(let i=0;i<7*day/240;i++)if(rainfall(3,i*240+120).rain>0)showers++
  assert.ok(bows>0,'no rainbow in a week')
  // Far fewer rainbow moments than shower windows.
  assert.ok(bows*5<showers*60*.2)
  assert.deepEqual(rainbowAt(3,100,0,.2,1),{rainbow:0,doubleRainbow:false})
})

test('lunar halos need a bright moon behind thin cloud and rest between nights',()=>{
  const nights=new Set()
  for(let t=0;t<14*day;t+=20){
    const s=at(t,2),k=s.sky
    assert.ok(k.halo>=0 && k.halo<=1)
    if(k.halo>0){
      assert.ok(k.night>0 && s.rain<.04)
      nights.add(Math.floor(t/14400))
    }
  }
  for(const n of nights)assert.ok(!nights.has(n+1))
  assert.equal(haloAt(2,100,{night:0,lit:1,altitude:1},0,.5),0)
})

test('sky events tolerate missing or invalid inputs',()=>{
  assert.deepEqual(skyEvents({seconds:NaN}),{lightning:0,rainbow:0,doubleRainbow:false,halo:0})
  assert.deepEqual(skyEvents({seconds:5,sky:{}}),{lightning:0,rainbow:0,doubleRainbow:false,halo:0})
  assert.equal(phenomenonInterest({},views[0]),0)
  const far=at(40*365*day,0xffffffff)
  for(const key of ['lightning','rainbow','halo'])assert.ok(Number.isFinite(far.sky[key]))
})

test('framing choices are established, varied and favour what is happening',()=>{
  for(const [id,options] of Object.entries(compositions)){
    const picks=new Set()
    for(let visit=0;visit<40;visit++){
      const scene=at(1000+visit*977)
      const choice=chooseFraming(id,{scene,visit,history:[...picks].slice(-2)})
      assert.ok(Number.isInteger(choice) && choice>=0 && choice<=options.length)
      picks.add(choice)
    }
    assert.ok(picks.size>=2,id)
  }
  assert.equal(chooseFraming('tapestry',{scene:at(5)}),undefined)
  // A rainbow in the sky keeps the whole painting in view.
  const scene=at(5000)
  const bright={...scene,sky:{...scene.sky,rainbow:1}}
  for(const id of ['homestead','grove'])assert.equal(chooseFraming(id,{scene:bright}),0)
  // Unlocated wildlife action keeps the wide view.
  assert.equal(chooseFraming('homestead',{scene,encounter:.36}),0)
})

test('the director requests framings only in automatic mode and only once',()=>{
  const d=director(),nav=navigation(),world=createWorld(0,11)
  let requests=0,manualRequests=0
  for(let t=0;t<1800;t++){
    const scene=observe(advance(world,t*1000))
    d.tick(1,nav.current,scene)
    nav.advance(1,d.target)
    const f=d.framing()
    if(f!==undefined){
      requests++
      const options=compositions[views[d.target].id]
      assert.ok(options && f>=0 && f<=options.length)
      assert.equal(d.framing(),undefined)
    }
    if(t===1200)d.manual(2)
    if(t>1200 && f!==undefined)manualRequests++
  }
  assert.ok(requests>3)
  assert.equal(manualRequests,0)
})

test('a long unattended session stays bounded and keeps moving naturally',()=>{
  const d=director(),nav=navigation(),world=createWorld(0,23)
  const settled=new Map()
  let changes=0,prior=d.target,since=0,shortest=Infinity
  for(let t=0;t<2*day;t+=1){
    const scene=Object.freeze(observe(advance(world,t*1000)))
    d.tick(1,nav.current,scene)
    nav.advance(1,d.target)
    d.framing()
    if(d.target!==prior){
      changes++
      shortest=Math.min(shortest,t-since)
      since=t
      prior=d.target
    }
    if(nav.current!==null)settled.set(nav.current,(settled.get(nav.current)??0)+1)
  }
  // No rapid switching, yet every surface destination is visited.
  assert.ok(shortest>=16)
  assert.ok(changes>2*day/240 && changes<2*day/16)
  for(const [i,view] of views.entries())if(!view.water)assert.ok(settled.get(i)>0,view.id)
  // No single place dominates a long session.
  const most=Math.max(...settled.values())
  assert.ok(most<.4*2*day,String(most))
})

test('current saves round-trip and reproduce the same weather and events',()=>{
  const world=advance(createWorld(0,77),3*day*1000+4321)
  assert.deepEqual(Object.keys(world),['seed','age','through','version','speed','clocks','structures'])
  const restored=recover(JSON.stringify(world),null).world
  assert.deepEqual(observe(restored),observe(world))
  assert.deepEqual(observe(world).environment.weather,observe(advance(advance(createWorld(0,77),1000),3*day*1000+4321)).environment.weather)
})

test('pool insects keep to their season and shelter from rain',()=>{
  for(const species of [poolLife.dragonfly,poolLife.butterfly]){
    for(let i=0;i*species.interval<56*day;i++){
      const visit=species.plan(4,i)[1]
      if(!visit)continue
      const season=meadow(4,visit.start).phase
      assert.ok(season>=.12 && season<=.78)
      assert.ok(rainfall(4,visit.start).rain<=.3)
    }
  }
})
