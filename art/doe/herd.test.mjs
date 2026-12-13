import test from 'node:test'
import assert from 'node:assert/strict'
import {hillHerd} from './herd.mjs'

test('herds vary, cross without overtaking and clear both ends before reset',()=>{
  const sizes=new Set(),directions=new Set()
  let visits=0
  for(let i=0;i<1000;i++){
    const a=hillHerd.plan(1,i)[1]
    if(!a)continue
    visits++
    sizes.add(a.members.length)
    directions.add(a.sign)
    assert.ok(a.end<(i+1)*480)
    assert.equal(hillHerd.sample(1,a.end-.001).herd.length,0)
    for(let t=a.start;t<a.end;t+=2){
      const {herd}=hillHerd.sample(1,t)
      const xs=herd.map(m=>m.x).sort((x,y)=>x-y)
      for(let j=1;j<xs.length;j++)assert.ok(xs[j]-xs[j-1]>=23)
    }
  }
  assert.ok(visits>200 && visits<550)
  assert.equal(sizes.size,4)
  assert.equal(directions.size,2)
  const view=hillHerd.sample(1,6355)
  hillHerd.sample(555,1)
  assert.deepEqual(hillHerd.sample(1,6355),view)
})
