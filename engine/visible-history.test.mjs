import test from 'node:test'
import assert from 'node:assert/strict'
import {windDrive} from './weather.mjs'
import {panoramaRegions} from './panorama-water.mjs'

test('weather-adjusted wind drives vegetation gently in calm and visibly in storms', ()=>{
  assert.equal(windDrive(undefined),1)
  assert.equal(windDrive({wind:NaN}),1)
  let last=0
  for(let w=.6;w<=2.5;w+=.05){
    const d=windDrive({wind:w})
    assert.ok(d>=last-1e-12,'monotonic')
    assert.ok(d>=.75 && d<=1.6,'bounded')
    last=d
  }
  assert.ok(Math.abs(windDrive({wind:.8})-.75)<1e-9)
  assert.ok(Math.abs(windDrive({wind:1.05})-1)<1e-9)
  assert.ok(windDrive({wind:1.55})>1.5)
})

test('panorama water outlines stay inside their drawing boxes and the painting', ()=>{
  const names=panoramaRegions.map(r=>r[0])
  assert.deepEqual(names,['sea','estuary','stream','lake'])
  for(const [name,x,y,w,h,outline] of panoramaRegions){
    const n=outline.match(/-?\d+(\.\d+)?/g).map(Number)
    for(let i=0;i<n.length;i+=2){
      assert.ok(n[i]>=x && n[i]<=x+w && n[i]>=0 && n[i]<=1350,name+' x '+n[i])
      assert.ok(n[i+1]>=y && n[i+1]<=y+h && n[i+1]<=450,name+' y '+n[i+1])
    }
  }
})
