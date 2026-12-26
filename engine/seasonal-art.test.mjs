import {test} from 'node:test'
import assert from 'node:assert/strict'
import {twigInk} from './woodland.mjs'
import {breakerPhase} from './shoreline.mjs'
import {artwork} from './artwork.mjs'
import {readFileSync,existsSync} from 'node:fs'

test('a flat or sloping sky contributes no twig pigment',()=>{
  const sample=new Uint8ClampedArray(21*21*4)
  for(let y=0;y<21;y++)for(let x=0;x<21;x++)
    sample.set([50+y*2,89+y,155+y,255],4*(y*21+x))
  assert.ok(twigInk(sample,21,21).every(v=>v===0))
  for(let y=0;y<21;y++)sample.set([40,31,28,255],4*(y*21+10))
  const ink=twigInk(sample,21,21)
  assert.ok(ink[220]>.65)
  assert.ok(ink.every((v,i)=>v>=0&&v<=1&&(i%21===10||v===0)))
})
test('wave fronts advance, break before wash and reset out of sight',()=>{
  for(let lane=0;lane<3;lane++){
    let last=breakerPhase(0,lane),crest=0,foam=0
    for(let j=1;j<=1560;j++){
      const next=breakerPhase(j*.01,lane)
      if(last.number===next.number)assert.ok(next.y>last.y)
      else assert.ok(last.foam<.001&&last.crest<.001&&next.foam<.001&&next.crest<.001)
      if(next.crest>.999)crest=next.y
      if(next.foam>.999)foam=next.y
      last=next
    }
    assert.ok(crest>160&&foam>crest+25)
  }
})
test('both shorelines have registered independent paint layers',()=>{
  const source=readFileSync(new URL('./shoreline.mjs',import.meta.url),'utf8')
  for(const key of ['foamLine','longSwell','foamBrush','reflectedLight','splash','fallCurtain','ripplePaint','springLily']){
    assert.ok(existsSync(new URL(artwork[key],import.meta.url)),key)
    assert.ok(source.includes('art.'+key),key)
  }
  assert.doesNotMatch(source,/\b(?:strip|swell)\(p,/)
})

test('winter wood is dormant outside winter and uses the registered impasto oak sheet',async()=>{
  const {winterWood,winterness}=await import('./woodland.mjs')
  assert.equal(winterness('autumn:winter:0.5'),.5)
  assert.equal(winterness('winter:spring:0.25'),.75)
  assert.doesNotThrow(()=>winterWood(null,winterness('spring:fold:0.5')))
  assert.ok(existsSync(new URL(artwork.oakWinter,import.meta.url)))
  assert.match(artwork.oakWinter,/Impasto Oak Branches and Leaves/)
})
