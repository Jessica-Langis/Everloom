import test from 'node:test'
import assert from 'node:assert/strict'
import {landmarks,plates,kinds,bannerOwners} from './landmarks.mjs'
import {registry} from './structures.mjs'
import {structureCondition,bannerState,bannerStates,gardenState} from './condition.mjs'
import {occluders,openWater,inWater,reserve,inFront,footprint,overlaps} from './placement.mjs'
import {stations} from './worksites.mjs'
import {structureCells} from './structure-cells.mjs'
import {posts,attendants} from './guards.mjs'
import {sitesFor} from './works.mjs'
import {bodyHeight} from './scale.mjs'
import {worksCells} from '../art/people/works-cells.mjs'
import {createWorld,advance,observe,settle,owed} from './world.mjs'

test('every mask names a registered structure part and stays on its plate',()=>{
  for(const [view,list] of Object.entries(landmarks))for(const [id,parts] of Object.entries(list)){
    assert.ok(registry[id],id)
    for(const {component,kind,points} of parts){
      assert.ok(registry[id].parts[component],`${view} ${id}.${component}`)
      assert.ok(kinds.includes(kind),kind)
      assert.ok(points.length>=3)
      for(const [x,y] of points)assert.ok(x>=0&&x<=plates[view][0]&&y>=0&&y<=plates[view][1],`${view} ${id}`)
    }
  }
  for(const list of Object.values(bannerOwners))for(const ids of Object.values(list))
    for(const id of [ids].flat())assert.ok(registry[id],id)
})

// Worlds are slow to age; share one run.
const worlds=(()=>{
  const out=[]
  let w=createWorld(0,3),now=0
  for(let i=0;i<900;i++){
    now+=4*3600e3+1009e3
    w=advance(w,now)
    while(owed(w))w=settle(w)
    if(i%6===0)out.push(observe(w))
  }
  return out
})()

test('condition is a pure reading of saved history, within bounds',()=>{
  for(const s of worlds)for(const id of Object.keys(registry)){
    const before=JSON.stringify(s.buildings[id])
    const c=structureCondition(s,id)
    for(const k of ['weather','moss','boarded','scorch','collapse','work'])assert.ok(c[k]>=0&&c[k]<=1,`${id} ${k} ${c[k]}`)
    assert.ok(bannerStates.includes(bannerState(s,id)))
    assert.ok(gardenState(s,id).wild<=1)
    assert.equal(JSON.stringify(s.buildings[id]),before)
    assert.deepEqual(structureCondition(s,id),c)
  }
})

test('banners never all change together when the people leave',()=>{
  const gone=worlds.filter(s=>s.eras.kingdom==='abandonment')
  assert.ok(gone.length)
  assert.ok(gone.some(s=>new Set(Object.keys(registry).map(id=>bannerState(s,id))).size>1))
})

test('workers and props never share ground',()=>{
  const worker={x:100,y:200,h:10},cart={x:102,y:200,h:10,prop:true}
  assert.deepEqual(reserve([worker,cart]),[cart])
  assert.equal(reserve([worker,{...cart,x:140}]).length,2)
  assert.ok(!overlaps(footprint(worker),footprint({x:100,y:230,h:10})))
})

test('dry footings stay out of the water',()=>{
  for(const q of stations){
    if(q.wet)continue
    for(const [x,y] of q.walk?.path??[[q.x,q.y]])assert.ok(!inWater(q.view,x,y),`${q.id} ${x},${y}`)
  }
  assert.ok(openWater.kingdom.length)
})

test('a figure behind the foreground is covered and one in front is not',()=>{
  const o=occluders.kingdom[0],behind={x:110*800/1672,y:470*450/941,h:10}
  assert.ok(inFront('kingdom',behind).some(a=>a.id===o.id))
  assert.equal(inFront('kingdom',{...behind,y:o.base*450/941+1}).length,0)
})

test('material cells stay inside the atlas',()=>{
  for(const [x,y,w,h] of Object.values(structureCells))assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=768)
})

// Things that never move must be authored clear of each other. Walkers may pass,
// and the supplies of one building site or the debris of an era are composed clusters.
test('stations, guard posts and building supplies stand on clear ground',()=>{
  const items=stations.filter(q=>!q.walk).map(q=>({...q,group:q.when?'era':q.id}))
  for(const view of ['kingdom','coast'])for(const site of sitesFor(view))for(const p of site.props){
    const h=bodyHeight(view,p.y,p.h),[cell]=worksCells[p.cell]
    // Drawn width: a scaffold is far wider than its height suggests.
    items.push({id:site.id+':'+p.cell,view,x:p.x,y:p.y,h,prop:true,group:site.id,rx:cell[2]*cell[5]*h/128})
  }
  for(const {id,at:[x,y,h]} of [...posts,...attendants])
    items.push({id,view:'kingdom',x,y,h:bodyHeight('kingdom',y,h),group:id})
  const ground=a=>({...footprint(a),...(a.rx&&{rx:a.rx})})
  const clashes=[]
  items.forEach((a,i)=>items.slice(i+1).forEach(b=>{
    if(a.view===b.view&&a.group!==b.group&&overlaps(ground(a),ground(b)))clashes.push(a.id+' x '+b.id)
  }))
  assert.deepEqual(clashes,[])
})
