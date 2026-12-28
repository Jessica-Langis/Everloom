import test from 'node:test'
import assert from 'node:assert/strict'
import {songbirdPainter} from '../art/bird/paint.mjs'
import {aquaticSchool,swimStrip} from './underwater.mjs'

function capture(){
  const images=[],angles=[]
  const c=new Proxy({drawImage:(_, ...args)=>images.push(args),rotate:r=>angles.push(r),filter:'none'},
    {get:(obj,k)=>obj[k]??(()=>{})})
  return {c,images,angles}
}
test('only a perched fledgling uses the compact cell',()=>{
  for(const [young,kind,expected] of [[true,'perch',11],[false,'perch',0],[true,'look',1]]){
    const pose=Object.freeze({young,kind,frame:kind==='look'?1:0,x:10,y:10,u:.5,scale:1})
    const {c,images}=capture()
    songbirdPainter({},{sample:()=>pose})(c,{seconds:1,seed:0})
    assert.equal(images[0][0],144*expected)
  }
})
test('a reef forage dip changes pitch without changing frames or the visit',()=>{
  const paint=aquaticSchool({reefFish:{width:512,height:49}},
    {...swimStrip('reefFish',64,49,8,164),size:15,lane:[0,100,800,140]})
  const samples=[false,true].map(linger=>{
    const sample=capture()
    const visit=Object.freeze({progress:.5,u:.5,elapsed:2,phase:0,depth:.5,count:1,reverse:false,linger})
    paint(sample.c,{seconds:2,seed:0},0,visit)
    return sample
  })
  assert.equal(samples[1].images.length,1)
  assert.deepEqual(samples[0].images,samples[1].images)
  assert.ok(samples[1].angles.length>samples[0].angles.length)
})
