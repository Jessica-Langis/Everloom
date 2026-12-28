import test from 'node:test'
import assert from 'node:assert/strict'
import {bannerArt,panoramaRepairs} from './banners.mjs'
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

test('panorama donors stay inside the east plate and outside all cloth masks',()=>{
  const covered=new Set(),donors=[]
  assert.equal(Object.keys(panoramaRepairs).length,4)
  for(const [key,[x,y,dx,dy,rows]] of Object.entries(panoramaRepairs)){
    assert.equal(bareBanners[key][2],0)
    rows.forEach(([l,r],i)=>{
      assert.ok(l<r)
      for(let j=l;j<r;j++){
        const u=x+j+dx,v=y+i+dy
        assert.ok(u>=1288&&u<2172&&v>=0&&v<724)
        covered.add([x+j,y+i].join())
        donors.push([u,v].join())
      }
    })
  }
  assert.ok(donors.every(point=>!covered.has(point)))
})
