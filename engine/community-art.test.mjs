import test from 'node:test'
import assert from 'node:assert/strict'
import {createWorld,advance,observe} from './world.mjs'
import {communityGoods,populationContext} from './population.mjs'
const health={food:.8,prosperity:.75,maintenance:.8,security:.6}
const scene={settlements:{village:{health},fold:{health},shore:{health}},plants:[{seedheads:1}]}
const base={policy:{occupied:true,trade:true,maintenance:true},life:{residents:1,trade:1,farming:1,unrest:0},stress:0}
test('market uses the existing preparation, sale and packing stages',()=>{
  const cells=market=>communityGoods({...base,district:'kingdom',event:{market}},scene).map(p=>p.cell)
  assert.deepEqual(cells(null),[])
  assert.deepEqual(cells('preparation'),['crates'])
  assert.deepEqual(cells('active'),['crates','barrel','p_basket'])
  assert.deepEqual(cells('conclusion'),['crates','barrel'])
})
test('provisions are local, weather gated and read-only',()=>{
  const original=structuredClone(scene)
  for(const district of ['coast','homestead']){
    const context={...base,district}
    assert.ok(communityGoods(context,scene).length)
    for(const change of [{night:true},{stress:1},{policy:{occupied:false}}])
      assert.deepEqual(communityGoods({...context,...change},scene),[])
  }
  assert.deepEqual(scene,original)
})
test('only active rebuilding milestones stage their corresponding materials',()=>{
  const display=(era,state,milestone,cause)=>{
    const context={...base,district:'kingdom',event:{},life:{...base.life,era}}
    const village={health,chronicle:[{cause}]}
    const events=[{type:'reconstruction',state,milestone}]
    return communityGoods(context,{settlements:{village},events}).map(p=>p.cell)
  }
  assert.deepEqual(display('return','anticipated',1),['crates'])
  assert.deepEqual(display('restoration','anticipated',1),[])
  assert.deepEqual([1,2,3].flatMap(n=>display('restoration','active',n)),['stoneCart','timberStack','tileStack'])
  assert.deepEqual(display('prosperity','active',1,'raid repelled'),['barrel'])
})

test('stock levels change visible loads without scheduling new activity',()=>{
  for(const district of ['kingdom','panorama','coast','homestead']){
    const count=value=>{
      const unit={health:{...health,food:value,prosperity:value}}
      return communityGoods({...base,district,event:{market:'active'}},
        {settlements:{village:unit,shore:unit,fold:unit},plants:[{seedheads:1}]}).length
    }
    assert.ok(count(.15)<count(.5)&&count(.5)<count(.9),district)
  }
})

test('reconstruction cargo replaces trade on occupied sites only',()=>{
  const events=[{type:'reconstruction',state:'active',milestone:2}]
  for(const district of ['panorama','coast','homestead']){
    const context={...base,district,life:{...base.life,era:'restoration'}}
    const goods=communityGoods(context,{...scene,events})
    assert.match(goods[0].cell,/timberStack/)
    assert.deepEqual(communityGoods({...context,policy:{occupied:false}},{...scene,events}),[])
  }
})

test('produce appears only during market sales, at the same crate anchor',()=>{
  const crate=market=>communityGoods({...base,district:'kingdom',event:{market}},scene)[0]
  assert.ok(crate('active').produce>0)
  for(const stage of ['preparation','conclusion']){
    assert.equal(crate(stage).produce,undefined)
    assert.equal(crate(stage).x,crate('active').x)
  }
})

test('panorama harvest uses the same cargo footprint and respects trade',()=>{
  const ctx={...base,district:'panorama',event:{}}
  const full=communityGoods(ctx,scene)
  const empty=communityGoods(ctx,{...scene,plants:[{seedheads:0}]})
  assert.ok(full[0].produce>0)
  assert.equal(empty[0].produce,undefined)
  assert.deepEqual(full.map(({produce,...p})=>p),empty)
  assert.deepEqual(communityGoods({...ctx,policy:{...base.policy,trade:false}},scene),[])
})

test('mill load leaves the quay before it reaches the market, including on direct seek',()=>{
  const s=observe(advance(createWorld(0,7),48*3600000))
  const stock=(id,t,buildings=s.buildings)=>{
    const u={...s,seconds:s.seconds+t,buildings}
    return communityGoods(populationContext({id},u),u).some(p=>p.grain>0)
  }
  assert.ok(stock('kingdom',800))
  assert.ok(stock('coast',600))
  assert.ok(!stock('kingdom',600))
  assert.ok(!stock('coast',800))
  const closed={...s.buildings,'fold.mill':{occupied:false}}
  assert.ok(!stock('kingdom',800,closed)&&!stock('coast',600,closed))
})

test('fair stock uses the existing stall and packs up without a second market',()=>{
  const display=stage=>communityGoods({...base,district:'kingdom',event:{fair:{stage,fill:.8}}},scene)
  assert.deepEqual(display('preparation').map(p=>p.cell),['crates'])
  assert.deepEqual(display('active').map(p=>p.cell),['crates','barrel','p_basket'])
  assert.ok(display('conclusion')[0].opacity<display('active')[0].opacity)
})

test('cancellation removes fair preparations without closing the regular market',()=>{
  const s=observe(createWorld(0,7))
  const at=(seconds,festivals)=>populationContext({id:'kingdom'},{
    ...s,seconds,plants:[{phase:.33}],life:{...s.life,
      kingdom:{...s.life.kingdom,festivals:1},tournament:{...s.life.tournament,festivals}}
  }).event
  for(const [offset,stage] of [[-60,'preparation'],[35,'active'],[140,'conclusion']]){
    assert.equal(at(49050+offset,1).fair.stage,stage)
    assert.equal(at(49050+offset,0).fair,undefined)
  }
  assert.equal(at(48990,0).market,'active')
  assert.equal(at(49300,1).fair,undefined)
})
