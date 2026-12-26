import test from 'node:test'
import assert from 'node:assert/strict'
import {wholePainter,wholeWeight} from './kingdom.mjs'
import {views} from './destinations.mjs'
import {artwork} from './artwork.mjs'
import {readFileSync} from 'node:fs'

function dimensions(key){
  const buf=readFileSync(new URL(artwork[key],import.meta.url))
  assert.equal(buf.toString('ascii',0,4),'RIFF')
  return buf.toString('ascii',12,16)==='VP8X'?
    [buf.readUIntLE(24,3)+1,buf.readUIntLE(27,3)+1]:
    [buf.readUInt16LE(26),buf.readUInt16LE(28)]
}
test('Wide plate covers the existing overview without moving the survey',()=>{
  assert.deepEqual(views.filter(v=>v.span>800).map(v=>v.id),['overview'])
  assert.deepEqual(dimensions('panorama'),[2172,724])
  assert.deepEqual(dimensions('whole'),[2172,1014])
  assert.deepEqual(dimensions('wholeSeasons'),[1086,1521])
  assert.equal(wholeWeight(800),0)
  assert.equal(wholeWeight(1350),1)
  for(let x=800;x<1350;x++){
    const step=wholeWeight(x+1)-wholeWeight(x)
    assert.ok(step>0&&step<.003)
  }
})
test('Seasonal passes use shared moisture, leaf and snow cover and restore state',()=>{
  const art={whole:{width:2172,height:1014},wholeSeasons:{width:1086,height:1521},panorama:{}}
  const draws=[]
  const c={globalAlpha:1,save(){this.a=this.globalAlpha},restore(){this.globalAlpha=this.a},
    drawImage(...args){draws.push([this.globalAlpha,...args])}}
  const site=Object.freeze({moisture:.8,frost:.4,snowCover:.5})
  const env={oak:{leaf:.8,gold:.5},memory:{sites:[site]}}
  const saved=globalThis.document
  let count=0
  globalThis.document={createElement(){count++;return {getContext:()=>c}}}
  try{
    const render=wholePainter(art)
    render(c,1350,1,env)
    assert.ok(draws.at(-1).at(-1)>=450+450*(1350/800-1)*.58)
    assert.deepEqual(draws.slice(1,4).map(d=>[d[0],d[3]]),[[19/48,0],[13/32,507],[38/64,1014]])
    assert.equal(c.globalAlpha,1)
    draws.length=0
    render(c,1350,.5,env)
    assert.equal(draws.length,2)
    assert.equal(draws[1][1],art.panorama)
    assert.equal(draws[1][0],.5)
    assert.equal(c.globalAlpha,1)
    render(c,1350,1,{...env,oak:{leaf:0,gold:1}})
    assert.equal(count,1)
    assert.equal(draws[2][1],art.whole)
  }finally{if(saved)globalThis.document=saved;else delete globalThis.document}
})

test('Survey paint meets at the registered cut and Coast seasons share a grid',()=>{
  const [w,h]=dimensions('panorama')
  const [west,wh]=dimensions('westernPaint')
  assert.equal(wh,h)
  assert.equal(west,Math.ceil(800*h/450))
  assert.deepEqual(dimensions('easternPaint'),[w-west,h])
  for(const key of ['fold','spring','autumn','winter'])
    assert.deepEqual(dimensions(key),[1672,941])
})

test('Zoom blends the joined halves once and reuses them under seasonal changes',()=>{
  const art={panorama:{width:2172,height:724},westernPaint:{width:1288},easternPaint:{width:884},
    whole:{width:2172,height:1014},wholeSeasons:{height:1521}}
  const saved=globalThis.document
  const layers=[]
  globalThis.document={createElement(){
    const calls=[]
    layers.push(calls)
    return {getContext:()=>({drawImage(...args){calls.push(args)}})}
  }}
  const c={drawImage(){},save(){},restore(){}}
  try{
    const draw=wholePainter(art)
    draw(c,1350,.5)
    draw(c,1350,.8,{oak:{leaf:1,gold:0},memory:{sites:[{moisture:1,snowCover:0,frost:0}]}})
    assert.equal(layers.length,2)
    assert.deepEqual(layers[1],[[art.panorama,0,0],[art.westernPaint,0,0],[art.easternPaint,1288,0]])
  }finally{if(saved)globalThis.document=saved;else delete globalThis.document}
})

test('Restored destinations and approaches retain their original animation grids',()=>{
  const grids={
    hollow:[1671,941],kingdom:[1672,941],tournament:[1672,941],
    ancientSpring:[1674,939],sunkenSanctuary:[1683,935],
    pondApproach:[1672,941],shorelineApproach:[1672,941],surfApproach:[1675,939]
  }
  for(const [key,shape] of Object.entries(grids)){
    // The two shorelines carry the impasto repaint.
    const folder=['pondApproach','shorelineApproach'].includes(key)?'style':'acrylic/details'
    assert.equal(artwork[key],'../art/'+folder+'/'+key+'.webp')
    assert.deepEqual(dimensions(key),shape,key)
  }
})
