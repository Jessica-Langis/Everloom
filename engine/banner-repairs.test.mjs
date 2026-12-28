import test from 'node:test'
import assert from 'node:assert/strict'
import {bannerArt} from './banners.mjs'
import {bareBanners,structureCells} from './structure-cells.mjs'

test('absent bridge cloth reveals only its registered patch',()=>{
  const key='kingdom.banner5', [x,y]=bareBanners[key]
  const archRepair={width:39,height:66}
  const {back,frames}=bannerArt({x:x+3,y:y+2},null,'absent',true,{archRepair},key)
  assert.equal(frames,null)
  assert.equal(back.image,archRepair)
  assert.deepEqual(back.cell.slice(2),structureCells['bare.'+key].slice(2))
  assert.deepEqual([back.left,back.top],[3,2])
})
