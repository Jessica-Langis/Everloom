import test from 'node:test'
import assert from 'node:assert/strict'
import {grassField,paintGrass} from './grass.mjs'

test('grass roots stay pinned and wind resumes from world time',()=>{
  const previous=globalThis.Path2D
  globalThis.Path2D=class {
    moves=[]
    tips=[]
    moveTo(...p){this.moves.push(p)}
    quadraticCurveTo(x,y,a,b){this.tips.push([a,b])}
    lineTo(){}
  }
  try{
    const motion=[]
    for(let view=0;view<4;view++){
      const paint=paintGrass(view)
      function pose(t){
        const paths=[]
        paint({globalAlpha:1,save(){},scale(){},restore(){},fill(p){paths.push(p)}},t,600,337.5)
        return paths
      }
      const first=pose(0)
      const roots=paths=>paths.slice(0,4).flatMap(p=>p.moves)
      const tips=paths=>paths.slice(0,4).flatMap(p=>p.tips.filter((_,i)=>i%2===0))
      const fixed=roots(first),start=tips(first)
      assert.equal(fixed.length,grassField(view).length*4)
      let distance=0
      for(const time of [.016,.7,2.3,4,6.3,9,360000]){
        const frame=pose(time)
        assert.deepEqual(roots(frame),fixed)
        for(const [j,[x,y]] of tips(frame).entries()){
          const d=Math.hypot(x-start[j][0],y-start[j][1])
          if(time===.016)assert.ok(d<.55)
          distance+=d
        }
      }
      assert.deepEqual(pose(0),first)
      assert.ok(distance>0)
      motion.push(distance/start.length)
    }
    assert.ok(motion[1]>2*motion[3])
  }finally{globalThis.Path2D=previous}
})
