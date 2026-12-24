// 10H refinement guards. Painted results are checked by eye; these hold the
// facts that code can prove.
import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {artwork} from './artwork.mjs'
import {views} from './destinations.mjs'
import {habitats} from './panorama-life.mjs'
import {herdScale} from '../art/doe/herd.mjs'

const here=new URL('.',import.meta.url)

test('refined artwork stays registered and present',()=>{
  for(const id of ['panorama','whole','wholeSeasons','ancientSpring','wheelWood','verge','vergeSpring','vergeAutumn','vergeWinter'])
    assert.ok(existsSync(new URL(artwork[id],here)),id)
})

test('hillside deer stay within the approved enlargement of their old 1.2 scale',()=>{
  assert.ok(herdScale/1.2>=1.5 && herdScale/1.2<=2)
})

test('the east-shore route stays on the bank below the waterline',()=>{
  const route=habitats.find(h=>h.id==='east-shore').route
  for(const [x,y] of route)assert.ok(y>=365 && x>=990 && x<=1085)
})

test('the Sanctuary dolphin swims a full cycle and large visitors stay behind the ruins',()=>{
  const {schools}=views.find(v=>v.id==='sunkenSanctuary').water
  const all=schools.flatMap(s=>[s,...s.alternates??[]])
  const dolphin=all.find(s=>s.sheet==='dolphin')
  assert.equal(dolphin.frames.length,12)
  assert.ok(dolphin.glide&&dolphin.behind&&dolphin.haze<1)
  assert.equal(artwork.dolphin,'../art/depths/dolphin.webp')
  for(const s of all)if(s.sheet==='turtle'||s.size>60&&s.sheet==='visiting')assert.ok(s.behind,s.sheet)
  // One slot carries both rare sights, so they cannot happen together.
  const rare=schools.filter(s=>s.alternates?.some(a=>a.shimmer))
  assert.equal(rare.length,1)
  assert.ok(rare[0].alternates.some(a=>a.flash))
})

test('rare sights are deterministic and uncommon',()=>{
  const {life}=views.find(v=>v.id==='sunkenSanctuary').water.schools.at(-1)
  let visible=0
  for(let t=0;t<200000;t+=5){
    const a=life.sample(11,t)
    assert.deepEqual(life.sample(11,t),a)
    if(a)visible++
  }
  assert.ok(visible>0 && visible/40000<.08)
})

test('the retired ridge stones have no code references',()=>{
  for(const name of ['destinations.mjs','continuity.mjs','traces.mjs','settlements.mjs'])
    assert.doesNotMatch(readFileSync(new URL(name,here),'utf8'),/standing.?stone/i)
})
