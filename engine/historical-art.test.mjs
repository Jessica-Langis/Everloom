import test from 'node:test'
import assert from 'node:assert/strict'
import {createWorld,observe} from './world.mjs'
import {paintHistory,rimWear} from './historical-art.mjs'

const scene=()=>observe(createWorld(0,17))
function stamps(s,view='panorama',left=0,width=1350){
  const result=[]
  const c={ellipse(){},fill(){},beginPath(){},arc(){},lineTo(){},clip(){},save(){},restore(){},globalAlpha:1,scale(){},transform(...v){result.push(v)},
    drawImage(_, ...args){assert.equal(args.length,8);assert.ok(args.every(Number.isFinite));result.push(args)}}
  paintHistory(c,{},view,s,left,width)
  return result
}
test('plate, wear, rebuild, patch and inheritance at each village perspective',()=>{
  const s=scene(),roof=s.buildings['village.one'].components.roof
  for(const v of ['panorama','kingdom','tournament']){
    const renders=new Set()
    for(const props of [{},{condition:.71},{condition:.5},{condition:.32},{condition:.14},{work:{}},
        {condition:1,work:null,repairs:1},{repairs:0,built:1}]){
      Object.assign(roof,props)
      s.settlements.village.generation=props.built?2:1
      renders.add(JSON.stringify(stamps(s,v)))
    }
    assert.equal(renders.size,8)
  }
  assert.deepEqual(stamps(s,'panorama',0,800),[])
  for(const v of ['grove','spring','ocean','sanctuary'])assert.deepEqual(stamps(s,v),[])
})
test('keep uses its own history and only closes the surveyed opening',()=>{
  const s=scene()
  assert.deepEqual(stamps(s,'kingdom'),[])
  s.life.tournament.closed=true
  assert.equal(stamps(s,'tournament').length,2)
  assert.deepEqual(stamps(s,'kingdom'),[])
  s.life.tournament.closed=false
  s.settlements.keep.generation++
  for(const v of ['panorama','kingdom','tournament'])assert.ok(stamps(s,v).length)
})
test('infrastructure states resolve, moving wheel has its own independent patch',()=>{
  const s=scene()
  for(const b of Object.values(s.buildings))for(const c of Object.values(b.components))c.condition=.31
  for(const v of ['coast','kingdom','tournament','panorama'])assert.ok(stamps(s,v).length)
  let n=0
  const c={save(){},restore(){},drawImage(){n++}}
  rimWear(c,{},s,'fold.mill')
  s.buildings['fold.mill'].components.wheel.condition=1
  rimWear(c,{},s,'fold.mill')
  assert.equal(n,1)
})
import {usableGallery,attendance} from './grandstand.mjs'
test('unsafe, empty or rebuilding banks suppress their audience',()=>{
  const s=scene(),b=s.buildings['lists.gallery']
  assert.ok(usableGallery(s))
  for(const patch of [{condition:.4},{condition:.95,work:{}}]){
    Object.assign(b.components.posts,patch)
    assert.equal(attendance(s,{}),0)
    assert.ok(stamps(s,'tournament').length)
  }
  b.components.posts.work=null
  b.occupied=false
  assert.equal(usableGallery(s),false)
})
test('reclamation and recultivation stay local and seasonal',()=>{
  const s=scene()
  s.life.kingdom.reclaim=.5
  s.life.tournament.reclaim=0
  assert.equal(stamps(s,'kingdom').length,1)
  assert.deepEqual(stamps(s,'tournament'),[])
  s.life.kingdom.reclaim=0
  s.settlements.village.generation=2
  s.plants=[{winter:0}]
  const active=stamps(s,'kingdom').length
  s.plants[0].winter=1
  assert.equal(stamps(s,'kingdom').length,active-1)
})
test('departures leave carts, rediscovery adds a stationary observer only by day',()=>{
  const s=scene(),life=s.life.tournament
  s.seconds=2400
  Object.assign(life,{era:'raid',departing:.5})
  assert.equal(stamps(s,'tournament').length,1)
  life.era='rediscovery'
  assert.equal(stamps(s,'tournament').length,2)
  s.seconds=9600
  assert.equal(stamps(s,'tournament').length,1)
  life.era='return'
  assert.deepEqual(stamps(s,'tournament'),[])
})
test('worksite follows the specific pending job with fixed footing',()=>{
  const s=scene(),c=s.buildings['valley.crossing'].components.parapet
  s.seconds=2400
  c.work={kind:'repair'}
  const a=stamps(s,'kingdom')
  assert.equal(a.length,4)
  s.seconds+=1
  const b=stamps(s,'kingdom')
  assert.notDeepEqual(a[2],b[2])
  assert.deepEqual(a[2].slice(4),b[2].slice(4))
  c.work=null
  assert.deepEqual(stamps(s,'kingdom'),[])
})
import {advance,recover} from './world.mjs'
import {intervene} from './structures.mjs'
import {historyCells} from '../art/history/cells.mjs'
test('fallen mill stone survives a save, long absence and resumed catch-up in both views',()=>{
  const w=intervene(createWorld(0,17),'valley.mill',{kind:'remnant'})
  let next=recover(JSON.stringify(w),null).world
  next=advance(next,1000*86400000)
  while(next.clocks.civilization.history.pending.length)next=advance(next,next.through+1)
  for(const world of [w,next,recover(JSON.stringify(next),null).world]){
    for(const [v,key] of [['tournament','rubble'],['kingdom','fallen']]){
      const calls=stamps(observe(world),v)
      assert.ok(calls.some(a=>a.length===8&&a[0]===historyCells[key][0]&&a[1]===historyCells[key][1]))
    }
  }
})
test('Fold loss stays with its legacy masks while repairs share one roof state',()=>{
  const s=scene(),c=s.buildings['fold.cottage'].components.roof
  s.life.homestead.reclaim=0
  c.condition=.22
  for(const v of ['homestead','coast','panorama'])assert.deepEqual(stamps(s,v),[])
  Object.assign(c,{condition:.96,repairs:1})
  for(const v of ['homestead','coast','panorama'])assert.equal(stamps(s,v).length,2)
})
test('unrest closes the surveyed gate only under high strain',()=>{
  const s=scene()
  Object.assign(s.life.tournament,{era:'unrest',unrest:.25})
  assert.deepEqual(stamps(s,'tournament'),[])
  s.life.tournament.unrest=.8
  assert.equal(stamps(s,'tournament').length,2)
})
test('all registered planes have bounded, repeatable samples through every stage',()=>{
  const s=scene()
  for(const condition of [1,.7,.52,.29,.1]){
    for(const b of Object.values(s.buildings)){
      for(const c of Object.values(b.components))c.condition=condition
    }
    for(const v of ['panorama','kingdom','tournament','coast','homestead']){
      const calls=stamps(s,v)
      assert.deepEqual(calls,stamps(s,v))
      assert.ok(calls.filter(a=>a.length===8).length<=40)
    }
  }
})
