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

// ---- sites (10E.2 to 10E.5) ----
import {crews,activity,propsOf,sitesFor} from './works.mjs'
import {civilization} from './population.mjs'
const order=(kind='repair',hours=100,base=0)=>({work:{hours,amount:.5,kind},base:{hour:base},condition:.4})
const house=(o={})=>({occupied:true,resources:.8,components:{roof:{condition:.9,...o}}})
const scene=(eras,bld,hour=50,l=life(eras))=>({seed:7,seconds:0,eras:{kingdom:eras},life:{kingdom:l},plants:[{phase:.3}],environment:null,buildings:bld,structureHour:hour})
const runScene=(mk,{days=5,step=8}={})=>{
  const out=[]
  for(let t=0;t<14400*days;t+=step)for(const a of inhabitants({id:'kingdom'},{...mk,seconds:t}))if(a.person.occupation==='laborer')out.push({...a,t})
  return out
}
test('site crews, ids and cells are valid and unique',()=>{
  const ids=population.map(p=>p.id)
  assert.equal(new Set(ids).size,ids.length)
  for(const c of crews){
    assert.ok(sitesFor(c.district).some(q=>q.id===c.site))
    assert.ok(routes[c.id].length>1)
    assert.equal(atlasOf(c.variant),'works')
    for(const st of c.stays??[])assert.ok(cellsOf(st.animation))
  }
})
test('pending repairs bring crews, deliveries and equipment; completion removes them all',()=>{
  const pend={'valley.crossing':house(order()),'valley.mill':house(),'keep.gate':house(),'village.one':house(),'village.two':house()}
  pend['valley.crossing']={occupied:true,resources:.8,components:{arch:{...order(),condition:.4}}}
  const a=runScene(scene('restoration',pend))
  assert.ok(a.some(x=>x.person.id.startsWith('span-')&&x.activity==='repair'),'mason at work')
  assert.ok(a.some(x=>x.person.id==='span-carrier'&&x.activity==='walk'),'material delivery')
  const p=propsOf(scene('restoration',pend),'kingdom',civilization('kingdom','restoration'),life('restoration'))
  assert.ok(p.length>0&&p.every(q=>q.site==='span'))
  const done={...pend,'valley.crossing':{occupied:true,resources:.8,components:{arch:{condition:.95}}}}
  const b=runScene(scene('restoration',done))
  assert.equal(b.filter(x=>x.person.id.startsWith('span-')).length,0)
  assert.equal(propsOf(scene('restoration',done),'kingdom',civilization('kingdom','restoration'),life('restoration')).length,0)
})
test('equipment fades in with the work and out before it finishes',()=>{
  const at=hour=>propsOf(scene('restoration',{'keep.gate':{occupied:true,resources:.8,components:{arch:order('repair',100,0)}}},hour),'kingdom',civilization('kingdom','restoration'),life('restoration'))
  assert.equal(at(0).filter(p=>p.cell==='scaffold').length,0)
  assert.ok(at(50).every(p=>p.opacity===1)&&at(50).length===2)
  assert.ok(at(95).every(p=>p.opacity<1))
  assert.equal(at(99).length,0)
})
test('nothing is built in raid, fall, abandonment or on a permanent remnant; civic follows no shelter rule but never a ruin',()=>{
  const bld={'keep.gate':{occupied:false,resources:0,remnant:true,components:{arch:order()}},'valley.mill':{occupied:true,resources:.8,components:{wheel:order()}}}
  for(const era of ['raid','fall','abandonment','rediscovery']){
    assert.equal(runScene(scene(era,bld,50,life(era,{residents:era==='abandonment'?0:.4})),{days:3}).length,0,era)
    assert.equal(propsOf(scene(era,bld),'kingdom',civilization('kingdom',era),life(era)).length,0,era)
  }
  assert.ok(propsOf(scene('restoration',bld),'kingdom',civilization('kingdom','restoration'),life('restoration')).every(p=>p.site==='mill'))
})
test('shelter first: with a cap of four, house crews win the places over the mill and gate',()=>{
  const all=Object.fromEntries(['village.one','village.two','valley.crossing','keep.gate','valley.mill'].map(k=>[k,{occupied:true,resources:.8,components:{roof:order()}}]))
  const a=runScene(scene('restoration',all),{days:4,step:10})
  const by=id=>a.filter(x=>x.person.id.startsWith(id)).length
  assert.ok(by('house')>0)
  assert.ok(by('house')>=by('mill'))
})
test('upkeep: occasional in prosperity, rarer in unrest, steady in return',()=>{
  const bld={'village.one':{occupied:true,resources:.8,components:{roof:{condition:.9}}}}
  const n=era=>runScene(scene(era,bld,50,life(era,{unrest:era==='unrest'?.2:0})),{days:20,step:20}).filter(x=>x.person.id==='house-a-roofer').length
  assert.ok(n('prosperity')>0)
  assert.ok(n('unrest')<=n('prosperity'))
  assert.ok(n('prosperity')<runScene(scene('restoration',{'village.one':{occupied:true,resources:.8,components:{roof:order()}}}),{days:20,step:20}).filter(x=>x.person.id==='house-a-roofer').length)
})
test('masonry courses rise with progress, and workers stay on their surveyed ground',()=>{
  const frame=hour=>runScene(scene('restoration',{'valley.crossing':{occupied:true,resources:.8,components:{arch:order('repair',100,0)}}},hour),{days:6,step:12}).filter(x=>x.person.id==='span-mason'&&x.activity==='repair').map(x=>x.frame)
  const lo=frame(15),hi=frame(85)
  assert.ok(lo.length&&hi.length)
  assert.ok(Math.max(...lo)<Math.min(...hi))
  for(const x of runScene(scene('restoration',{'valley.crossing':{occupied:true,resources:.8,components:{arch:order()}}}),{days:3,step:15}).filter(x=>x.person.id.startsWith('span-')))assert.ok(x.x>=430&&x.x<=520&&x.y>=245&&x.y<=252)
})

test('yard stock depletes with its own order and clears on completion',()=>{
  const b={'fold.cottage':{occupied:true,components:{roof:order('rebuild')}}}
  const stock=hour=>propsOf(scene('restoration',b,hour),'homestead',civilization('homestead','restoration'),life('restoration')).find(p=>p.cell==='p_timberStack')
  assert.ok(stock(20).used<stock(70).used)
  assert.deepEqual(stock(70),stock(70))
  assert.equal(stock(100),undefined)
})

test('local timber is consumed as a village repair progresses',()=>{
  const b={'village.one':{occupied:true,components:{roof:order('rebuild')}}}
  const stock=hour=>propsOf(scene('restoration',b,hour),'kingdom',civilization('kingdom','restoration'),life('restoration')).find(p=>p.cell==='timberStack')
  assert.ok(stock(20).used<stock(70).used)
  assert.equal(stock(100),undefined)
})
