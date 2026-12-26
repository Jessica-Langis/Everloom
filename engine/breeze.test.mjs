import test from 'node:test'
import assert from 'node:assert/strict'
import {stands,gust,lean,leafFlight} from './breeze.mjs'

test('every land scene has grass in the same wind',()=>{
  for(const id of ['tapestry','coast','homestead','grove','east','overview','kingdom','tournament','oceanShoreline','springShoreline'])
    for(const [x,y,h,cell] of stands[id]) assert.ok(x>=0&&x<=800&&y>450&&h>0&&cell>=0&&cell<8,id)
})

test('gusts travel across the picture and grass never snaps',()=>{
  assert.ok(Math.abs(gust(10,0)-gust(10+400/190,400))<1e-9)
  for(let t=0;t<60;t+=1/30){
    assert.ok(Math.abs(lean(t,100,1,2)-lean(t+1/30,100,1,2))<.02)
    assert.ok(lean(t,100,1.6,2)>-.1&&lean(t,100,1.6,2)<.6)
  }
})

test('loose leaves descend locally and reset only while invisible',()=>{
  for(let i=0;i<10;i++){
    let first,previous
    for(let frame=0;frame<1800;frame++){
      const t=1e8+frame/30
      const leaf=leafFlight(t,i,1)
      assert.ok(Math.abs(leaf.x-leafFlight(t,i,1.6).x)<4)
      if(!leaf.opacity){first=previous=null;continue}
      first??=leaf
      assert.ok(Math.abs(leaf.x-first.x)<70)
      if(previous){
        assert.ok(leaf.y>previous.y)
        assert.ok(Math.abs(leaf.x-previous.x)<.75)
      }
      previous=leaf
    }
  }
})
