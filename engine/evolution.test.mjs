import test from 'node:test'
import assert from 'node:assert/strict'
import {structuralHistory,registry,stage,visualState} from './structures.mjs'
import {historyFaces,material} from './historical-art.mjs'
import {createWorld,advance,observe} from './world.mjs'

// 10F.2A structural evolution, checked against the single existing condition model.
const avg=(c,parts)=>parts.reduce((s,p)=>s+c[p].condition,0)/parts.length

test('timber weathers faster than stone, and deterioration is gradual',()=>{
  let prev=1
  for(const hour of [300,600,900,1200,1600,2000]){
    let stone=0,oak=0
    for(let seed=1;seed<=20;seed++){
      const c=structuralHistory(seed,hour,undefined,false).buildings['fold.cottage'].components
      stone+=avg(c,['masonry','foundation','chimney'])/20
      oak+=avg(c,['timber','door','windows'])/20
    }
    assert.ok(stone>=oak-1e-9,hour+' stone '+stone.toFixed(2)+' oak '+oak.toFixed(2))
    assert.ok(oak<=prev+1e-9,'monotone loss')
    assert.ok(prev-oak<.35,'no sudden collapse between samples')
    prev=oak
  }
})

test('maintenance keeps an occupied building sound while a vacant twin decays',()=>{
  const h=structuralHistory(5,3000,undefined,true).buildings
  const kept=Object.values(h['village.one'].components).map(c=>c.condition)
  assert.ok(Math.min(...kept)>.85,'occupied and maintained stays established')
  const vacant=structuralHistory(5,3000,undefined,false).buildings['fold.cottage'].components
  assert.ok(Object.values(vacant).every(c=>c.condition<.5))
})

test('restoration clears the legacy damage layers and restores the visual state',()=>{
  const D=864e5,log=[];advance(createWorld(0,2),60*D,log)
  const at=era=>log.find(e=>e.id==='village'&&e.era===era&&e.kind!=='works').at
  const ruined=observe(advance(createWorld(0,2),at('return')+3600e3))
  const done=observe(advance(createWorld(0,2),at('renaissance')+6*3600e3))
  assert.ok(done.buildings['fold.cottage'].components.roof.condition>ruined.buildings['fold.cottage'].components.roof.condition)
  assert.equal(done.roof,false,'obsolete roof-damage mask is gone')
  assert.equal(done.growth,false,'obsolete masonry-growth mask is gone')
})

test('every overlay row binds to a registered building part and a known material',()=>{
  const states=['weathered','neglected','damaged','ruined','rebuilding','restored','inherited']
  for(const [view,rows] of Object.entries(historyFaces)){
    for(const r of rows){
      assert.ok(registry[r.id]?.parts[r.part],view+' '+r.id+'.'+r.part)
      assert.ok(registry[r.id].anchors[view],view+' anchor for '+r.id)
      assert.ok(states.some(s=>material(r.kind,s)),r.kind+' has at least one drawn state')
    }
  }
})

test('one building has one state in every perspective that shows it',()=>{
  const s=observe(advance(createWorld(0,2),20*864e5))
  const stateOf=(id,part)=>{const b=s.buildings[id];return visualState(b.components[part],b,1).state}
  const byKey={}
  for(const [view,rows] of Object.entries(historyFaces))for(const r of rows){
    const k=r.id+'.'+r.part;const v=stateOf(r.id,r.part)
    assert.equal(byKey[k]??=v,v,k+' in '+view)
  }
  assert.ok(Object.keys(byKey).length>20)
  assert.ok(['maintained','weathered','neglected','damaged','ruined'].includes(stage(.5)))
})
