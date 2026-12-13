import test from 'node:test'
import assert from 'node:assert/strict'
import {waterPainter} from './water.mjs'

const paint=waterPainter({})
function layers(name,t){
  const marks=[]
  const c={
    globalAlpha:.6,
    save(){this.saved=this.globalAlpha},
    restore(){this.globalAlpha=this.saved},
    drawImage(_,sx,sy,w,h,x,y,width,height){
      assert.ok(this.globalAlpha>=0 && this.globalAlpha<=.6)
      assert.ok(sx>=0 && sx+w<=96*[16,16,12,16,11,12,12][sy/64])
      assert.ok([x,y,width,height].every(Number.isFinite))
      marks.push([sx,sy,x,y,this.globalAlpha])
    },
    beginPath(){},moveTo(){},lineTo(){},ellipse(){},stroke(){}
  }
  paint(c,t,name,name==='cloth'||name==='coast'?[[140,300,90,300,8]]:undefined)
  assert.equal(c.globalAlpha,.6)
  return marks
}
test('painted water samples valid panels and resumes at world time',()=>{
  for(const name of ['cloth','coast','horizon','puddle','creek','pond']){
    const first=layers(name,0)
    assert.notDeepEqual(first,layers(name,86400.23))
    for(let i=0;i<75;i++)layers(name,i*.33)
    assert.deepEqual(first,layers(name,0))
  }
})
test('the swell blends continuously across its last panel',()=>{
  const left=layers('coast',6.4-.00001)[1]
  const right=layers('coast',6.4+.00001)[0]
  left.forEach((value,i)=>assert.ok(Math.abs(value-right[i])<.001))
})
