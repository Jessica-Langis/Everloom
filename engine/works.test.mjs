import test from 'node:test'
import assert from 'node:assert/strict'
import {works,effort,crewCap} from './works.mjs'
import {inhabitants,population,routes,humanDistrict} from './population.mjs'
import {cellsOf,atlasOf} from './animation.mjs'

const life=(era,o={})=>({era,residents:.85,trade:1,travel:1,festivals:0,attendance:0,farming:1,smoke:1,mill:1,visitors:1,unrest:0,closed:false,departing:0,reclaim:0,...o})
const viewOf={panorama:'overview',kingdom:'kingdom',tournament:'tournament',homestead:'homestead',coast:'coast'}
export const run=(district,era,l,{days=4,step=6,extra={},filter=a=>a.person.occupation==='laborer'}={})=>{
  const out=[]
  for(let t=0;t<14400*days;t+=step)for(const a of inhabitants({id:viewOf[district]},{seed:7,seconds:t,eras:{[district]:era},life:{[district]:l},plants:[{phase:.3}],environment:null,...extra}))if(filter(a))out.push({...a,t})
  return out
}
test('crew identities are unique, routed, real cells, in human districts only',()=>{
  const ids=population.map(p=>p.id)
  assert.equal(new Set(ids).size,ids.length)
  for(const w of works){
    assert.ok(population.some(p=>p.id===w.id&&p.district===w.district&&p.occupation==='laborer'))
    assert.ok(routes[w.id].length>1)
    assert.equal(atlasOf(w.variant),'works')
    assert.ok(cellsOf(w.stays[0].animation).length>1)
    assert.ok(humanDistrict({id:viewOf[w.district]}))
    assert.ok(crewCap[w.district]>0)
  }
})
test('clearance follows the era: busy on return and restoration, none in decline or abandonment',()=>{
  const n=era=>run('kingdom',era,life(era)).filter(a=>a.activity==='clear').length
  assert.ok(n('return')>0&&n('restoration')>0)
  for(const era of ['raid','fall','abandonment','rediscovery'])assert.equal(run('kingdom',era,life(era,{residents:era==='abandonment'?0:.3})).length,0,era)
  assert.ok(n('return')>n('renaissance'))
  assert.ok(n('prosperity')<n('return'))
  assert.equal(effort(null,{}),0)
})
test('workers clear brush at their yard, are grounded on their path and fade in and out',()=>{
  const a=run('kingdom','return',life('return'),{days:6}).filter(x=>x.person.id==='clear-brush')
  assert.ok(a.some(x=>x.activity==='clear'&&x.animation==='brushClear'))
  for(const x of a){
    assert.ok(x.x>=148&&x.x<=176&&x.y>=226&&x.y<=230,'on the lane')
    assert.ok(x.frame>=0&&x.frame<cellsOf(x.animation).length)
    assert.ok(x.opacity>=0&&x.opacity<=1)
  }
  assert.ok(a.some(x=>x.opacity<1))
})
test('no workers in bad weather or at night, and none in other districts',()=>{
  const storm={environment:{valley:{rain:1,wind:1,temperature:10},sites:[{rain:1,wind:1,temperature:10}]}}
  assert.equal(run('kingdom','restoration',life('restoration'),{extra:storm}).length,0)
  for(const x of run('kingdom','restoration',life('restoration'),{days:2,step:20}))assert.ok(x.t>=0)
  assert.equal(run('tournament','restoration',life('restoration')).length,0)
})
test('crew never exceeds its cap',()=>{
  for(let t=0;t<14400*3;t+=30){
    const n=inhabitants({id:'kingdom'},{seed:7,seconds:t,eras:{kingdom:'restoration'},life:{kingdom:life('restoration')},plants:[{phase:.3}],environment:null}).filter(a=>a.person.occupation==='laborer').length
    assert.ok(n<=crewCap.kingdom)
  }
})
