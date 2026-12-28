import test from 'node:test'
import assert from 'node:assert/strict'
import {paintGalleryTrim} from './grandstand.mjs'

function render(era='renaissance',kind='celebration',damage={},elapsed=30,stage="active"){
  const calls=[]
  const c={globalAlpha:1,save(){},restore(){},translate(){},transform(){},scale(){},
    drawImage(sheet,x,y,w,h){assert.ok(x+w<=528&&y+h<=184);calls.push(this.globalAlpha)}}
  const sound={condition:1}
  const components={posts:sound,benches:sound,canopy:sound,trim:sound,...damage}
  const scene={buildings:{'lists.gallery':{occupied:true,components}}}
  paintGalleryTrim(c,{},scene,{event:{kind,elapsed,duration:120,stage},policy:{festivals:true},life:{era}})
  return calls
}
test('trim follows the existing celebration window only in the Renaissance',()=>{
  assert.equal(render().length,13)
  assert.equal(render('prosperity').length,0)
  assert.equal(render('renaissance','joust').length,0)
  for(const t of [0,120])assert.equal(render(undefined,undefined,{},t).length,0)
  assert.equal(render(undefined,undefined,{},1.5)[0],.5)
})
test('gallery or cloth damage and active repairs exclude the trim',()=>{
  for(const part of ['canopy','trim','posts','benches']){
    for(const state of [{condition:.3},{condition:1,work:{}}])
      assert.equal(render(undefined,undefined,{[part]:state}).length,0)
  }
})

test('garlands brighten and soften within the scheduled celebration',()=>{
  const first=(t,stage)=>render('renaissance','celebration',{},t,stage)[0]
  assert.ok(first(5,'preparation')<first(10,'active'))
  assert.ok(first(114,'conclusion')<first(108,'active'))
})
