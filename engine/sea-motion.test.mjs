import test from 'node:test'
import assert from 'node:assert/strict'
import {shipMotion,shipPainter} from './sea-motion.mjs'
import {hearthSmoke} from './valley-motion.mjs'
import {coastalWeather} from '../study/weather.js'

test('waterline, independent phases, scale and sea response',()=>{
  for(const seconds of [0,1.6,22,12200,6e7]){
    const sea={seconds,wind:1}
    const near=shipMotion(sea,0,25)
    assert.deepEqual(near,shipMotion(sea,0,25))
    assert.notDeepEqual(near,shipMotion(sea,1,25))
    assert.equal(near.lift/2,shipMotion(sea,0,12.5).lift)
    assert.ok(Math.abs(near.lift)<1.4)
    for(const axis of ['lift','pitch','roll']){
      assert.ok(Number.isFinite(near[axis]))
      assert.ok(Math.abs(shipMotion({seconds,wind:0},0,25)[axis])<=.13*Math.abs(near[axis]))
    }
  }
})

test('cached ship and smoke layers seek, cull and leave protected views alone',()=>{
  const calls=[]
  let plates=0
  const ctx={canvas:{},translate(){},rotate(){},scale(){},save(){},restore(){},
    stroke(){},fill(){},clip(){},transform(){},drawImage(...args){calls.push(args)}}
  globalThis.document={createElement(){plates++;return {getContext:()=>ctx}}}
  globalThis.Path2D=class {}
  try{
    const image={width:2172,height:724}
    const ships=shipPainter(image,'panorama')
    const scene={seconds:53,wind:.6}
    calls.length=0
    ships(ctx,scene,550)
    assert.equal(calls.length,0)
    ships(ctx,scene,0)
    assert.equal(calls.length,4)
    const puff={}
    const smoke=(place,t,right)=> {
      calls.length=0
      hearthSmoke(ctx,image,place,{...scene,seconds:t},coastalWeather(t),1350,0,right,puff)
      return calls.filter(a=>a[0]===puff)
    }
    for(const id of ['grove','ancientSpring','sunkenSanctuary','homestead','ocean']){
      smoke(id,0,1350)
      assert.equal(calls.length,0)
    }
    assert.deepEqual(smoke('panorama',53,800),[])
    const a=smoke('panorama',53,1350)
    const count=plates
    assert.equal(a.length,42)
    assert.notDeepEqual(a,smoke('panorama',54,1350))
    assert.deepEqual(a,smoke('panorama',53,1350))
    assert.equal(plates,count)
  }finally{
    delete globalThis.document
    delete globalThis.Path2D
  }
})
