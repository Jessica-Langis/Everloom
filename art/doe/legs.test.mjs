import test from 'node:test'
import assert from 'node:assert/strict'
import {doeJoints} from './legs.mjs'

function close(actual,expected){
  assert.ok(Math.abs(actual-expected)<1e-7,actual+' != '+expected)
}
test('fixed segment lengths and bounded hoof lift through steps and pivots',()=>{
  for(const rear of [false,true])for(const far of [false,true]){
    for(let i=0;i<=480;i++){
      const u=i/480
      for(const [amount,facing] of [[1,1],[.42*Math.sin(Math.PI*u),1-2*u],[0,-1]]){
        const j=doeJoints(rear,far,u*72,amount,facing,7*(1-facing**2))
        close(Math.hypot(j.hipX-j.kneeX,j.hipY-j.kneeY),22)
        close(Math.hypot(j.kneeX-j.ankleX,j.kneeY-j.ankleY),18.5)
        assert.ok(j.lift>=0 && j.lift<=6.8)
        close(j.hoofY+j.lift,far?-1:0)
      }
    }
  }
})
test('stance cancels world travel at both yard depths',()=>{
  for(const scale of [.96,.76])for(const far of [true,false])for(const rear of [true,false]){
    const phase=(rear ? .25 : 0)+(far ? .5 : 0)
    const world=d=>d+scale*doeJoints(rear,far,d/scale,1).hoofX
    const start=(1-phase)*48*scale
    for(let i=1;i<60;i++)close(world(start+i*.48*scale),world(start))
  }
})
test('turn exit matches mirrored standing legs at every joint',()=>{
  for(const rear of [true,false])for(const far of [true,false]){
    const left=doeJoints(rear,far,72,0,-1)
    const right=doeJoints(rear,far,0,0,1)
    for(const key of Object.keys(left))close(left[key],right[key]*(key.endsWith('X')?-1:1))
  }
})
