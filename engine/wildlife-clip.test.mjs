import test from 'node:test'
import assert from 'node:assert/strict'
import {wildlifeClip} from './wildlife-clip.mjs'
import {excursionEngine} from './behavior.mjs'

const sheet={width:80,height:40}
const frames=[[0,0,30,30,10,29,250],[40,5,40,35,60,37,750]]

test('two scenes can seek the same clip with independent ground contacts',()=>{
  const clip=wildlifeClip(sheet,frames)
  const calls=[]
  const ctx={drawImage(...args){calls.push(args)}}
  assert.equal(clip.duration,1000)
  clip.draw(ctx,250,100,80,.5)
  clip.draw(ctx,249,50,60,1)
  assert.deepEqual(calls,[[sheet,40,5,40,35,90,64,20,17.5],[sheet,0,0,30,30,40,31,30,30]])
  for(const t of [-1,1000,Infinity,NaN])assert.equal(clip.draw(ctx,t,0,0,1),false)
  assert.equal(calls.length,2)
})

test('excursions select the same pose after a long absence and return to cover',()=>{
  const clip=wildlifeClip(sheet,frames)
  const visitor=excursionEngine({salt:19,interval:60,plan(ctx){
    ctx.add({hidden:true},2)
    ctx.add({},clip.duration/1000)
  },pose(){return {}}})
  const sample=t=>{
    const visit=visitor.sample(13,t)
    let crop=null
    if(visit)clip.draw({drawImage(image,x){crop=x}},visit.elapsed*1000,0,0,1)
    return crop
  }
  assert.deepEqual([2.5,8640002.5,1,2,3,2.5].map(sample),[40,40,null,0,null,40])
})

test('reject missing poses, invalid timing and out-of-sheet crops',()=>{
  for(const poses of [[],[[0,0,81,30,0,0,100]],[[0,0,10,10,0,0,0]]])
    assert.throws(()=>wildlifeClip(sheet,poses),RangeError)
})
