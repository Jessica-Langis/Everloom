import test from 'node:test'
import assert from 'node:assert/strict'
import {stands,gust,lean} from './breeze.mjs'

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
