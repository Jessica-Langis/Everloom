import test from 'node:test'
import assert from 'node:assert/strict'
import {seasonStep,leafTone,leafTones,toneLeaves} from './woodland.mjs'

const hue=([r,g,b])=>{const h=Math.max(r,g,b),s=h-Math.min(r,g,b);return 60*(h===r?((g-b)/s+6)%6:h===g?(b-r)/s+2:(r-g)/s+4)}
const pixels=colour=>new Uint8ClampedArray(Array.from({length:70},()=>[...colour,255]).flat())

test('the season changes in a few steps and names every season',()=>{
  const keys=new Set(Array.from({length:2800},(_,i)=>seasonStep(i/2800)))
  assert.equal(keys.size,32)
  let previous=leafTone(seasonStep(0))
  for(let i=1;i<=2800;i++){
    const tone=leafTone(seasonStep(i/2800))
    assert.ok(Math.abs(tone[0]-previous[0])<=Math.max(1,(74-33)/8))
    previous=tone
  }
  for(const key of keys) assert.ok(leafTone(key).every(Number.isFinite),key)
  assert.deepEqual(leafTone(seasonStep(.6071)),leafTones.autumn)
})

test('paintings with different leaf greens take the same season colour',()=>{
  for(const tone of Object.values(leafTones))
    for(const painted of [[140,150,50],[70,130,40]])
      assert.ok(Math.abs(hue(toneLeaves(pixels(painted),tone))-tone[0])<2)
})

test('rock, water, roofs and blossom keep their colour',()=>{
  for(const colour of [[128,128,128],[40,110,170],[170,70,40],[200,120,190]])
    assert.deepEqual([...toneLeaves(pixels(colour),leafTones.autumn)],[...pixels(colour)])
})
