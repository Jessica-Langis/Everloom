import test from 'node:test'
import assert from 'node:assert/strict'
import {stations,worksiteActors,forgeLight,stationAppearance} from './worksites.mjs'
import {artwork} from './artwork.mjs'
import {createWorld,observe} from './world.mjs'

const protectedViews=['grove','ancientSpring','sunkenSanctuary','homestead']
const world=observe(createWorld(0,7))
// The same clock the engine uses: scan for an hour that yields working figures.
const sample=(patch={})=>{
  const seen=[]
  for(let seconds=0;seconds<86400;seconds+=97)seen.push(...worksiteActors({id:'coast'},{...world,...patch,seconds}))
  return seen
}

test('work stations stay out of protected places and name a shipped atlas',()=>{
  for(const q of stations){
    assert.ok(!protectedViews.includes(q.view),q.id)
    assert.ok(artwork[q.sheet],q.sheet)
  }
})

test('coast work follows daylight and weather',()=>{
  const fair=sample({environment:undefined,rain:0,wind:1})
  assert.ok(fair.length)
  for(const a of fair)assert.ok(a.opacity>0&&a.opacity<=1&&Number.isInteger(a.frame))
  const storm=sample({environment:undefined,rain:.9,wind:2})
  assert.ok(storm.length<fair.length)
})

test('a carrier never leaves the surveyed road',()=>{
  const creel=stations.find(q=>q.id==='creel'),xs=creel.walk.path.map(p=>p[0])
  for(const a of sample().filter(a=>a.id==='creel')){
    assert.ok(a.x>=Math.min(...xs)&&a.x<=Math.max(...xs))
  }
})

test('reduced motion holds one pose',()=>{
  const poses=new Set()
  for(let seconds=40000;seconds<40060;seconds++)
    for(const a of worksiteActors({id:'coast'},{...world,seconds},true))if(a.id==='caster')poses.add(a.frame)
  assert.ok(poses.size<=1)
})

test('ground props follow the era and leave with it',()=>{
  const cells=era=>new Set(worksiteActors({id:'coast'},{...world,seconds:14400,eras:{coast:era}})
    .filter(a=>a.sheet.startsWith('props')).map(a=>a.cycle[0][0]))
  assert.deepEqual([...cells('prosperity')].sort((a,b)=>a-b),[11,12])
  assert.ok(cells('raid').has(5)&&!cells('prosperity').has(5))
  assert.ok(cells('abandonment').has(0)&&!cells('abandonment').has(11))
  assert.ok(cells('restoration').has(8)&&!cells('restoration').has(0))
})

test('the creel carrier uses all eight walking poses in order',()=>{
  const q=stations.find(q=>q.id==='creel')
  assert.equal(q.sheet,'creel')
  assert.deepEqual(q.walk.frames,[0,1,2,3,4,5,6,7])
})

test('the mill carrier works only while trade moves and the wheel turns',()=>{
  const q=stations.find(q=>q.id==='miller')
  assert.equal(q.trade,'fold.mill')
  assert.equal(q.walk.frames.length,8)
})

test('the forge lights only an occupied village after dark',()=>{
  const world={seed:11,seconds:86400*40+3600*20,sky:{shade:.8},lightHour:19,eras:{kingdom:'prosperity'}}
  const view={id:'kingdom'}
  assert.ok(forgeLight(view,world)?.working>.5)
  assert.equal(forgeLight(view,{...world,sky:{shade:0}}),null)
  assert.equal(forgeLight(view,{...world,eras:{kingdom:'abandonment'}}),null)
  assert.ok(forgeLight(view,{...world,lightHour:2}).working===0)
})

test('mill cargo uses only the existing trade slots and keeps its fallback',()=>{
  const scene={...world,seconds:14400,eras:{coast:'prosperity'}}
  const cargo=worksiteActors({id:'coast'},scene).filter(a=>a.sheet==='props')
  assert.deepEqual(cargo.map(a=>stationAppearance(a,scene,artwork)),[['tradeDetails',4],['tradeDetails',5]])
  assert.deepEqual(cargo.map(a=>stationAppearance(a,scene,{})),[['props',11],['props',12]])
  const closed={...scene,eras:{coast:'raid'}}
  assert.ok(worksiteActors({id:'coast'},closed).every(a=>stationAppearance(a,closed,artwork)[0]!=='tradeDetails'))
})

test('groom brushes on the original four beats with a still and legacy fallback',()=>{
  const view={id:'kingdom'},poses=new Set()
  for(let seconds=0;seconds<86400;seconds+=60){
    const scene={...world,seconds,eras:{kingdom:'prosperity'}}
    const groom=still=>worksiteActors(view,scene,still).find(a=>a.id==='groom')
    const a=groom(false)
    if(!a)continue
    assert.deepEqual(stationAppearance(groom(true),scene,artwork),['tradeDetails',0])
    for(let i=0;i<50;i++){
      scene.seconds=seconds+i/10
      const actor=groom(false)
      if(!actor)continue
      const [sheet,cell]=stationAppearance(actor,scene,artwork)
      assert.equal(sheet,'tradeDetails')
      assert.deepEqual(stationAppearance(actor,scene,{}),['stable',actor.frame])
      if(cell===3)assert.equal(actor.frame,1)
      poses.add(cell)
    }
    break
  }
  assert.deepEqual([...poses].sort(),[0,1,2,3])
})

test('worksite playback keeps still poses and lowers each sack once per trip',()=>{
  for(const [id,view,expected] of [['hay','kingdom',[0,1,2,3]],['miller','coast',[4,5,6]]]){
    const scene={...world,eras:{[view]:'prosperity'}}
    const actor=still=>worksiteActors({id:view},scene,still).find(a=>a.id===id)
    const cells=new Set()
    let drops=0,last
    for(let i=0;i<1200;i++){
      scene.seconds=i/10
      const a=actor(false)
      if(!a){last=undefined;continue}
      const [sheet,cell]=stationAppearance(a,scene,artwork)
      assert.deepEqual(stationAppearance(a,scene,{}),[a.sheet,a.frame])
      if(sheet==='workActions'){
        cells.add(cell)
        if(cell===4&&last!==4)drops++
        if(id==='miller')assert.ok(a.y>=233&&a.y<237&&a.flip)
      }
      last=sheet==='workActions'?cell:undefined
    }
    assert.deepEqual([...cells].sort(),expected)
    if(id==='miller')assert.equal(drops,2)
    const held=actor(true)
    assert.deepEqual(stationAppearance(held,scene,artwork),id==='hay'?['workActions',0]:['mill',held.frame])
  }
})

test('Coast sack stays at the mill after release without changing visits',()=>{
  const view={id:'coast'}
  const at=(seconds,patch={},still=false,art=true)=>
    worksiteActors(view,{...world,seconds,...patch},still,art)
  const sack=list=>list.find(a=>a.id==='delivered-grain')
  const carrier=list=>list.find(a=>a.id==='miller')
  let drop
  for(let i=0;i<600;i++){
    const t=100+i/10
    const actors=at(t),legacy=at(t,{},false,false)
    assert.equal(carrier(actors)?.opacity,carrier(legacy)?.opacity)
    if(carrier(actors)?.action===6){
      drop=t
      const load=sack(actors),worker=carrier(actors)
      assert.deepEqual([load.x,load.y],[worker.x,worker.y])
    }
  }
  assert.ok(drop)
  const rest=drop+2
  assert.ok(!carrier(at(rest)))
  assert.equal(sack(at(rest)).opacity,1)
  assert.deepEqual(sack(at(rest)),sack(at(rest+20)))
  assert.ok(!sack(at(rest+37)))
  assert.ok(!sack(at(rest,{},true)))
  assert.ok(!sack(at(rest,{},false,false)))
  assert.ok(!sack(at(rest,{buildings:{'fold.mill':{occupied:false}}})))
  assert.ok(!sack(at(rest,{eras:{coast:'raid'}})))
})

test('strike effects follow hammer contact and disappear with the worker',()=>{
  const actors=(seconds,still=false)=>worksiteActors({id:'kingdom'},{...world,seconds},still)
  let strikes=0,feeding=[]
  for(let n=0;n<300;n++){
    const t=132+n/20,rows=actors(t)
    const smith=rows.find(a=>a.id==='smith')
    if(smith?.strike!==undefined){
      assert.equal(smith.frame,0)
      assert.equal(rows.find(a=>a.id==='forge').frame,smith.strike<.5?2:1)
      assert.ok(actors(t,true).every(a=>a.strike===undefined))
      strikes++
    }
    const feed=rows.find(a=>a.id==='hay')?.action
    if(feed!==undefined&&feed!==feeding.at(-1))feeding.push(feed)
  }
  assert.ok(strikes>0)
  assert.ok(feeding.join('').includes('0123210'))
  assert.ok(actors(11500).every(a=>a.strike===undefined))
})

import {westernRotation} from './hearth.mjs'
test('western wheel and trade stop together without hiding other Coast work',()=>{
  const view={id:'coast'}
  const at=(seconds,mill)=>({...world,seconds,life:{...world.life,coast:{...world.life.coast,mill}}})
  const cargo=s=>worksiteActors(view,s,false,true).filter(a=>a.id==='miller'||a.id==='delivered-grain'||a.sheet==='props')
  const angles=s=>{
    const result=[]
    westernRotation({save(){},restore(){}},s,a=>result.push(a))
    return result
  }
  for(const t of [128,132]){
    assert.deepEqual(angles(at(t,0)),[0])
    assert.equal(cargo(at(t,0)).length,0)
    assert.equal(cargo(at(t,1)).length,3)
    assert.deepEqual(angles(at(t,1)),[t*.34+.17*Math.sin(t*.27)])
  }
})

test('the corresponding stable station rests during each pasture visit',()=>{
  const visible=seconds=>worksiteActors({id:'kingdom'},{...world,seconds})
    .filter(a=>['groom','hay'].includes(a.id)).map(a=>a.id).sort()
  assert.deepEqual(visible(85),['hay'])
  assert.deepEqual(visible(580),['groom'])
  assert.deepEqual(visible(200),['groom','hay'])
})
