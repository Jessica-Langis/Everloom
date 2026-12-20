import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {guardCells} from '../art/people/guard-cells.mjs'
import {cellsOf,atlasOf,stridePhase,frameAt,groupAt,cellWidth} from './animation.mjs'

test('guard cells lie inside the atlas with a pivot and sane scale',()=>{
  const buf=readFileSync(new URL('../art/people/guards.webp',import.meta.url))
  assert.equal(buf.toString('ascii',8,12),'WEBP')
  for(const [name,list] of Object.entries(guardCells)){
    assert.ok(list.length>0,name)
    for(const [x,y,w,h,pivot,k] of list){
      assert.ok(x>=0&&y>=0&&x+w<=512&&y+h<=359,name)
      assert.ok(pivot>0&&pivot<w,name+' pivot')
      assert.ok(k>.7&&k<1.1,name+' scale')
    }
  }
})
test('standing figures are normalised to similar body scale',()=>{
  const ks=['guardStand','attendant','guardWalk','messengerWalk'].map(n=>guardCells[n][0][5])
  assert.ok(Math.max(...ks)-Math.min(...ks)<.06)
  assert.equal(guardCells.mountedWalk[0][5],guardCells.guardWalk[0][5])
})
test('walk cells keep a stable body pivot between frames',()=>{
  for(const name of ['guardWalk','mountedWalk','messengerWalk','heraldWalk']){
    const cells=guardCells[name],mid=cells.map(c=>c[4]/c[2])
    assert.ok(Math.max(...mid)-Math.min(...mid)<.12,name)
  }
})
test('lookup resolves both atlases without changing people cells',()=>{
  assert.equal(atlasOf('guardWalk'),'guards')
  assert.equal(atlasOf('walk'),'people')
  assert.equal(cellsOf('walk').length,8)
  assert.ok(cellWidth(cellsOf('guardWalk')[0])>0)
})
test('cadence is distance driven and loops or ping-pongs',()=>{
  assert.equal(stridePhase(10,10,5,1),5)
  assert.deepEqual([0,1,2,3,4,5,6,7].map(p=>frameAt(p,5,false)),[0,1,2,3,4,3,2,1])
  assert.equal(frameAt(7,5),2)
  assert.equal(frameAt(-1,5),4)
})
test('group offsets keep spacing and painter order',()=>{
  const g=groupAt({x:100,y:200,h:10},[[0,0],[1.5,0],[0,-.5]])
  assert.equal(g.length,3)
  assert.ok(g[0].y<=g[1].y&&g[1].y<=g[2].y)
  assert.equal(g.find(m=>m.x===115).y,200)
})
