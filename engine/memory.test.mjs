import test from 'node:test'
import assert from 'node:assert/strict'
import {memoryAt,memoryFor,memoryFootprint,memoryWindow,airTemperature} from './memory.mjs'
import {shower} from './rainfall.mjs'
import {meadow} from './meadow.mjs'
import {advance,createWorld,observe,recover} from './world.mjs'
import {successionAt} from './succession.mjs'
import {views} from './destinations.mjs'
import {synoptic} from './weather.mjs'

const day=86400,hour=3600
const birth=seed=>seed%997
const fields=['moisture','saturation','standing','ice','frost','snow','snowCover','melt','litter','debris','recovery']
const everySite=m=>[...m.sites,m.valley,m.highlands]
// Rain that actually fell in the last n shower windows before t.
const recentRain=(seed,t,n)=>{
  const i=Math.floor(t/memoryWindow);let r=0
  for(let k=0;k<n;k++){const s=shower(seed,i-k);r+=s.strength*Math.max(0,s.duration-17.5)}
  return r
}
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length
// A different seed forces the next call to reconstruct from nothing.
const cold=(seed,t)=>{memoryAt(seed+1,t);return memoryAt(seed,t)}

test('memory fields are finite and inside their documented ranges',()=>{
  for(const seed of [0,1,42,0xffffffff])
    for(const t of [birth(seed),birth(seed)+hour,birth(seed)+9*day,birth(seed)+400*day,4e9]){
      const m=memoryAt(seed,t)
      assert.equal(m.sites.length,4)
      for(const s of everySite(m)){
        for(const f of fields)assert.ok(Number.isFinite(s[f]),`${f} finite`)
        for(const f of fields.filter(f=>f!=='snow'))assert.ok(s[f]>=0&&s[f]<=1,`${f}=${s[f]} in 0..1`)
        assert.ok(s.snow>=0&&s.snow<120,`snow ${s.snow} cm`)
        assert.ok(s.ice<=s.standing+1e-12,'only standing water freezes into puddle ice')
      }
      for(const [k,v] of Object.entries(m.water))assert.ok(v>-1&&v<1,`${k} level ${v}`)
    }
})

test('invalid or pre-birth times fall back to the birth state',()=>{
  const at=memoryAt(5,birth(5))
  for(const t of [NaN,-1,Infinity,0])assert.deepEqual(memoryAt(5,t),at)
  for(const seed of [undefined,NaN,-3,1.5])assert.deepEqual(memoryAt(seed,10),memoryAt(0,10))
  assert.equal(memoryFor(null,views[0]),null)
  assert.equal(memoryFor(at,null),null)
})

test('repeated rain wets the ground and dry spells dry it out',()=>{
  const seed=1,wet=[],dry=[]
  for(let t=birth(seed)+3*day;t<birth(seed)+56*day;t+=1800){
    const r=recentRain(seed,t,12),m=memoryAt(seed,t)
    if(r>60)wet.push(m.sites[2])
    else if(recentRain(seed,t,90)===0)dry.push(m.sites[2])
  }
  assert.ok(wet.length>50&&dry.length>30,`${wet.length} wet, ${dry.length} dry samples`)
  assert.ok(mean(wet.map(s=>s.moisture))>mean(dry.map(s=>s.moisture))+.15,'rain raises moisture')
  assert.ok(mean(wet.map(s=>s.standing))>3*mean(dry.map(s=>s.standing))+.01,'puddles follow rain')
  // Every heavy shower of liquid rain wets the ground; frozen precipitation
  // falls as snow and does not.
  let rising=0,falling=0
  for(let i=Math.floor((birth(seed)+3*day)/memoryWindow);i<(birth(seed)+56*day)/memoryWindow;i++){
    const w=shower(seed,i),t=i*memoryWindow
    if(w.strength*Math.max(0,w.duration-17.5)/memoryWindow<.3||airTemperature(seed,t,1)-.0065*92<3)continue
    memoryAt(seed,t+memoryWindow).sites[2].moisture>memoryAt(seed,t).sites[2].moisture?rising++:falling++
  }
  assert.ok(rising>100&&falling===0,`${rising} rising vs ${falling} falling during heavy rain`)
})

test('puddles appear, persist for hours and then drain away',()=>{
  const seed=1,lives=[]
  let start=null
  for(let t=birth(seed)+3*day;t<birth(seed)+56*day;t+=600){
    const s=memoryAt(seed,t).sites[2].standing
    if(s>.05&&start===null)start=t
    if(s<.02&&start!==null){lives.push(t-start);start=null}
  }
  assert.ok(lives.length>=5,`${lives.length} puddle lifecycles`)
  assert.ok(mean(lives)>2*hour,`mean puddle life ${(mean(lives)/hour).toFixed(1)} h`)
  // Wet spells can keep the Homestead hollow filled for days, but half a day
  // without rain always empties it.
  let dryHalfDays=0
  for(let t=birth(seed)+3*day;t<birth(seed)+56*day;t+=1800)
    if(recentRain(seed,t,180)<20){dryHalfDays++;assert.ok(memoryAt(seed,t).sites[2].standing<.02,`puddle after 12 dry hours at ${t}`)}
  assert.ok(dryHalfDays>=10,`${dryHalfDays} dry samples`)
})

test('the landscape recovers after disturbance',()=>{
  const seed=1
  let checked=0
  for(let t=birth(seed)+3*day;t<birth(seed)+56*day&&checked<6;t+=hour){
    if(memoryAt(seed,t).sites[2].recovery>.3)continue
    let back=null
    for(let u=t;u<t+3*day;u+=hour)if(memoryAt(seed,u).sites[2].recovery>.95){back=u;break}
    assert.ok(back!==null,`recovered after disturbance at ${t}`)
    checked++;t=back
  }
  assert.ok(checked>=3,`${checked} disturbance episodes`)
})

test('snow and frost follow temperature and season',()=>{
  const seed=1,summer=[],winter=[]
  let warmFrost=0,warmSamples=0,meltSeen=0
  for(let t=birth(seed)+3*day;t<birth(seed)+57*day;t+=hour){
    const m=memoryAt(seed,t),phase=meadow(seed,t).phase
    if(phase>.25&&phase<.5)summer.push(m)
    if(phase>.8&&phase<.95)winter.push(m)
    if(airTemperature(seed,t)>12){warmSamples++;warmFrost=Math.max(warmFrost,m.sites[2].frost)}
    if(m.highlands.melt>.2)meltSeen++
  }
  assert.ok(summer.length>100&&winter.length>50)
  assert.equal(Math.max(...summer.flatMap(m=>everySite(m).map(s=>s.snow))),0,'no midsummer snowpack')
  assert.ok(mean(winter.map(m=>m.highlands.snowCover))>.4,'highlands hold winter snow')
  assert.ok(mean(winter.map(m=>m.highlands.snow))>mean(winter.map(m=>m.sites[2].snow)),'higher ground holds more snow')
  assert.ok(Math.max(...winter.map(m=>m.sites[2].snow))<40,'lowland snow stays believable')
  assert.ok(warmSamples>100&&warmFrost<.02,`no frost on warm days (${warmFrost})`)
  assert.ok(Math.max(...winter.map(m=>m.sites[2].frost))>.3,'winter frost forms')
  assert.ok(meltSeen>10,'snowpack melts')
})

test('snow accumulates during cold precipitation and melts when warm',()=>{
  const seed=1
  let gained=0,lost=0
  for(let t=birth(seed)+3*day;t<birth(seed)+57*day;t+=hour){
    const a=memoryAt(seed,t).highlands,b=memoryAt(seed,t+hour).highlands
    const temp=airTemperature(seed,t+hour/2)-.0065*1400
    if(b.snow>a.snow+.05){gained++;assert.ok(temp<4,`snow gained at ${temp.toFixed(1)}°C`)}
    if(b.snow<a.snow-.05)lost++
  }
  assert.ok(gained>10&&lost>10,`${gained} hours gaining, ${lost} losing`)
})

test('leaf litter and storm debris follow the seasons and decay',()=>{
  const seed=1,autumn=[],spring=[]
  for(let t=birth(seed)+3*day;t<birth(seed)+57*day;t+=2*hour){
    const m=memoryAt(seed,t),phase=meadow(seed,t).phase
    if(phase>.7&&phase<.85)autumn.push(m)
    if(phase>.1&&phase<.25)spring.push(m)
  }
  const grove=a=>mean(a.map(m=>m.sites[3].litter))
  assert.ok(grove(autumn)>grove(spring)+.2,`grove litter ${grove(autumn)} vs ${grove(spring)}`)
  assert.ok(mean(autumn.map(m=>m.sites[3].litter))>mean(autumn.map(m=>m.sites[1].litter)),'woodland holds more litter than coast')
  // Debris arrives only with storms and weathers away between them.
  let peak=0,rose=0,fell=0
  for(let t=birth(seed)+3*day;t<birth(seed)+57*day;t+=hour){
    const a=memoryAt(seed,t).sites[3].debris,b=memoryAt(seed,t+hour).sites[3].debris
    peak=Math.max(peak,b)
    if(b>a+1e-4){rose++;assert.ok(Math.max(...[0,.5,1].map(u=>synoptic(seed,t+u*hour).storm))>.05,`debris without a storm at ${t}`)}
    else if(b<a)fell++
  }
  assert.ok(peak>.1,`storm debris ${peak}`)
  assert.ok(rose>10&&fell>10*rose,`${rose} hours rising, ${fell} weathering`)
})

test('river and pond levels rise after wet weather and fall in drought',()=>{
  const seed=1,wet=[],dry=[]
  for(let t=birth(seed)+3*day;t<birth(seed)+56*day;t+=hour){
    const r=recentRain(seed,t,180),m=memoryAt(seed,t)
    if(r>2400)wet.push(m.water);else if(r<300)dry.push(m.water)
  }
  assert.ok(wet.length>20&&dry.length>20,`${wet.length} wet, ${dry.length} dry`)
  // Rain-fed waters only: the valley river follows highland snowmelt instead.
  for(const k of ['brook','pool','river'])
    assert.ok(mean(wet.map(w=>w[k]))>mean(dry.map(w=>w[k]))+.12,`${k} responds to rain`)
})

test('nested destinations share one geographic memory',()=>{
  const seed=7,m=memoryAt(seed,birth(seed)+20*day)
  const of=id=>memoryFor(m,views.find(v=>v.id===id))
  const ids=new Set(views.map(v=>v.id))
  for(const id of ['tapestry','coast','homestead','grove'])assert.ok(ids.has(id),id)
  assert.equal(of('homestead').site,m.sites[2])
  assert.equal(of('grove').site,m.sites[3])
  assert.equal(of('coast').water,of('tapestry').water,'coast and tapestry share the river')
  for(const v of views)if(v.territory==='kingdom'&&v.level>1)assert.equal(memoryFor(m,v).site,m.valley,v.id)
  for(const v of views){
    const r=memoryFor(m,v)
    if(r){assert.ok(fields.every(f=>Number.isFinite(r.site[f])),v.id);assert.ok(Math.abs(r.water)<1)}
  }
  // The scene reads the same memory the engine computes.
  const scene=observe(advance(createWorld(0,seed),20*day*1000))
  assert.deepEqual(scene.environment.memory,memoryAt(seed,scene.seconds))
  scene.environment.sites.forEach((s,i)=>assert.equal(s.frost,scene.environment.memory.sites[i].frost))
  assert.equal(scene.environment.valley.frost,scene.environment.memory.valley.frost)
})

test('memory changes continuously across window and hour boundaries',()=>{
  for(const seed of [1,42]){
    let worst=0,which=''
    for(let k=0;k<160;k++){
      const edge=(Math.floor((birth(seed)+3*day)/hour)+k*7)*hour
      const a=memoryAt(seed,edge-.01),b=memoryAt(seed,edge+.01)
      everySite(a).forEach((s,j)=>{
        for(const f of fields){
          const d=Math.abs(s[f]-everySite(b)[j][f])/(f==='snow'?10:1)
          if(d>worst){worst=d;which=`${f}@${j}`}
        }
      })
      for(const w in a.water){const d=Math.abs(a.water[w]-b.water[w]);if(d>worst){worst=d;which=w}}
    }
    assert.ok(worst<.002,`seed ${seed} jump ${worst} in ${which}`)
  }
})

test('reconstruction is deterministic after offline absences of days, months and years',()=>{
  for(const seed of [3,0xffffffff]){
    const world=createWorld(1_000_000,seed)
    for(const gap of [2*day,9*day,30*day,365*day,5*365*day]){
      const later=advance(world,1_000_000+gap*1000)
      // Stepping through the absence and arriving cold give the same world.
      let steps=world
      for(let k=1;k<=4;k++)steps=advance(steps,1_000_000+Math.round(gap*k/4)*1000)
      observe(advance(world,1_000_000+gap*500))
      const walked=observe(steps).environment.memory
      memoryAt(seed+1,0)
      const arrived=observe(later).environment.memory
      assert.deepEqual(walked,arrived,`${gap/day} days`)
      assert.deepEqual(cold(seed,later.age/1000+birth(seed)),arrived)
    }
  }
  // Recovered saves rebuild the same memory as the session that wrote them.
  const primary=advance(createWorld(0,11),40*day*1000)
  const restored=recover(JSON.stringify(primary),null)
  assert.equal(restored.status,'current')
  assert.deepEqual(observe(restored.world).environment.memory,observe(primary).environment.memory)
})

test('memory reconstruction cost and caches stay bounded over years',()=>{
  const seed=9
  let t=birth(seed)+700*day
  const started=performance.now()
  memoryAt(seed+1,t);memoryAt(seed,t)
  const coldCost=performance.now()-started
  assert.ok(coldCost<400,`cold reconstruction ${coldCost.toFixed(0)} ms`)
  for(let k=0;k<3000;k++){t+=97;memoryAt(seed,t)}
  for(const jump of [day,30*day,365*day]){t+=jump;memoryAt(seed,t)}
  const {windows,hours}=memoryFootprint()
  assert.ok(hours<=672+64+4,`${hours} cached hours`)
  assert.ok(windows<=672*15+1080+64+64,`${windows} cached windows`)
})

test('durable milestones and the current save are untouched by memory',()=>{
  // Values recorded on main before Assignment 6A: age-only, weather-independent.
  // ivy and tiles are age-only and unchanged. Since 10G.1 a new world's Homestead
  // starts established and maintained, so the growth and roof flags (which read
  // its structures) no longer show the old decay; this supersedes the earlier pins. Seed 77 at 400 hours reads as grown
  // (deterministic, identical on the published release); refreshed in 10G bug remediation.
  const pinned=[[1,30,false,false,0.00010008177960517952,0],[1,200,false,false,0.10645608195067603,0.002779245080049952],
    [77,400,true,false,0.3948010692374527,0.12930140422663047],[77,2000,false,false,1,1]]
  for(const [seed,h,growth,roof,ivy,tiles] of pinned){
    const world=advance(createWorld(0,seed),h*hour*1000)
    const before=JSON.stringify(world)
    const scene=observe(world)
    assert.equal(JSON.stringify(world),before,'observing never writes the save')
    assert.deepEqual(Object.keys(world).sort(),['age','clocks','seed','speed','structures','through','version'])
    assert.equal(world.version,3)
    assert.equal(scene.growth,growth);assert.equal(scene.roof,roof)
    const s=successionAt(seed,scene.seconds,2)
    assert.equal(s.ivy,ivy);assert.equal(s.tiles,tiles)
  }
})
