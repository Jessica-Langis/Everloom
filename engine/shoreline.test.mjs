import {test} from 'node:test'
import assert from 'node:assert/strict'
import {views} from './destinations.mjs'
import {travelSeconds,navigation} from './navigation.mjs'
import {shoreSeason} from './shoreline.mjs'
import {showsSky} from './phenomena.mjs'
import {levels} from './sound.mjs'

const at=id=>views.findIndex(v=>v.id===id)
const ocean=at('oceanShoreline'),spring=at('springShoreline')

test('both shorelines are complete destinations appended after the established ones',()=>{
  assert.deepEqual([ocean,spring],[views.length-2,views.length-1])
  assert.equal(at('sunkenSanctuary'),9)
  assert.equal(views[ocean].parent,'coast')
  assert.equal(views[spring].parent,'grove')
  assert.equal(views[at('sunkenSanctuary')].shore,'oceanShoreline')
  assert.equal(views[at('ancientSpring')].shore,'springShoreline')
  for(const i of [ocean,spring])assert.ok(!views[i].water && views[i].art && views[i].dwell>0)
  assert.ok(showsSky(views[ocean]) && !showsSky(views[spring]))
})

test('shorelines use the established transition only, reachable directly from anywhere',()=>{
  for(const i of [ocean,spring])for(const [j,other] of views.entries()){
    if(i===j)continue
    assert.equal(travelSeconds(views[i],other),other.water?6.4:3.6)
    const nav=navigation()
    nav.advance(100,i)
    nav.advance(100,i)
    const frame=nav.advance(1,j)
    assert.equal(frame.aligned,false,'no special dive or registered zoom')
    assert.equal(nav.advance(100,j),j)
  }
})

test('season names cover the year and each shoreline has its own finite sound',()=>{
  assert.deepEqual([.125,.268,.589,.839].map(shoreSeason),['spring','summer','autumn','winter'])
  for(const i of [ocean,spring])assert.ok(levels(i,12,.4,.2,.1).every(v=>Number.isFinite(v)&&v>=0&&v<1))
})
