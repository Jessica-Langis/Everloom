import test from 'node:test'
import assert from 'node:assert/strict'
import {advance,progress,createWorld,observe,recover} from './world.mjs'
import {keeper} from './history.mjs'
import {registry} from './structures.mjs'
import {settlements,members} from './settlements.mjs'

const H=3600000,D=24*H,NOW=2e12
const played=()=>advance(createWorld(NOW,5),NOW+20*D)

test('a clock set back does not stop the world, and nothing is rewound',()=>{
  const world=played(),back=progress(world,world.through-H)
  assert.equal(back.through,world.through-H)
  assert.equal(back.age,world.age)
  assert.deepEqual(back.clocks,world.clocks)
  assert.equal(progress(back,back.through+1000).age,world.age+1000)
  assert.equal(recover(JSON.stringify(back),null).status,'current')
  assert.equal(progress(world,world.through-500),world,'jitter is ignored')
})

test('a clock that ran a year ahead keeps moving once corrected',()=>{
  const world=progress(createWorld(NOW,5),NOW+365*D)
  const later=progress(progress(world,NOW+H),NOW+H+60000)
  assert.equal(later.age,world.age+60000)
})

test('saving reopens after a failure and carries the watched world',async()=>{
  let fail=true,opened=0,carried
  const db={close(){}},world=played()
  const store=keeper(async()=>{opened++;return db},async(_,__,___,____,live)=>{
    if(fail)throw Error('quota')
    carried=live
    return {status:'current',world}
  })
  assert.deepEqual(await store.save(null,()=>world),{failures:1})
  assert.deepEqual(await store.save(null,()=>world),{failures:2})
  assert.equal(store.db,null)
  fail=false
  assert.equal((await store.save(null,()=>world)).world,world)
  assert.equal(carried,world)
  assert.equal(opened,3)
  await store.save(null,()=>world)
  assert.equal(carried,undefined,'nothing is carried while saving works')
})

test('a newer or damaged save is never retried over',async()=>{
  let writes=0
  const store=keeper(async()=>({close(){}}),async()=>{writes++;return {status:'newer'}})
  assert.deepEqual(await store.save(),{blocked:'newer'})
  assert.deepEqual(await store.save(),{blocked:'newer'})
  assert.equal(writes,1)
})

test('a building added by a later version is filled into an older save',()=>{
  const text=JSON.stringify(played())
  registry['village.test']={district:'kingdom',limit:.9,parts:{roof:'tile',masonry:'stone'},anchors:{}}
  try{
    const {status,world}=recover(text,null)
    assert.equal(status,'current')
    assert.equal(world.structures.buildings['village.test'].components.roof.condition,1)
    const later=advance(world,world.through+10*D)
    observe(later)
    assert.equal(recover(JSON.stringify(later),null).status,'current')
  }finally{delete registry['village.test']}
})

test('a part added to an existing building is filled in',()=>{
  const text=JSON.stringify(played())
  registry['fold.garden'].parts.arbor='oak'
  try{
    assert.equal(recover(text,null).status,'current')
    assert.ok(recover(text,null).world.structures.buildings['fold.garden'].components.arbor)
  }finally{delete registry['fold.garden'].parts.arbor}
})

test('removed content is set aside, kept through saves and restored if it returns',()=>{
  registry['village.test']={district:'kingdom',limit:.9,parts:{roof:'tile'},anchors:{}}
  const text=JSON.stringify(recover(JSON.stringify(played()),null).world)
  delete registry['village.test']
  const without=recover(text,null).world
  assert.ok(without.retired.buildings['village.test'])
  assert.equal(without.structures.buildings['village.test'],undefined)
  const later=JSON.stringify(advance(without,without.through+10*D))
  assert.ok(JSON.parse(later).retired.buildings['village.test'])
  registry['village.test']={district:'kingdom',limit:.9,parts:{roof:'tile'},anchors:{}}
  try{
    const back=recover(later,null)
    assert.equal(back.status,'current')
    assert.ok(back.world.structures.buildings['village.test'])
    assert.equal(back.world.retired,undefined)
  }finally{delete registry['village.test']}
})

test('a settlement added later joins the shared era',()=>{
  const text=JSON.stringify(played())
  settlements.test={name:'Test',district:'kingdom',start:'prosperity',realm:'western'}
  members.test=[]
  try{
    const {status,world}=recover(text,null)
    assert.equal(status,'current')
    const {units}=world.clocks.civilization.history
    assert.equal(units.test.era,units.village.era)
  }finally{delete settlements.test;delete members.test}
})

test('an unchanged save is returned exactly, and a missing founding building is still damage',()=>{
  const world=played(),text=JSON.stringify(world)
  assert.equal(JSON.stringify(recover(text,null).world),text)
  const broken=structuredClone(world)
  delete broken.structures.buildings['keep.tower']
  assert.equal(recover(JSON.stringify(broken),null).status,'damaged')
})
