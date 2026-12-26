import test from 'node:test'
import assert from 'node:assert/strict'
import {views} from './destinations.mjs'
import {artwork} from './artwork.mjs'
import {reefCells} from './reef.mjs'
import {reefLayer,reefOffset} from './underwater.mjs'
import {travelSeconds} from './navigation.mjs'

const ocean=views.find(v=>v.id==='sunkenSanctuary')
test('Sanctuary atlas coverage, layer order and isolated coast passage',()=>{
  assert.deepEqual(views.filter(v=>v.water?.reef),[ocean])
  assert.equal(artwork[ocean.art],'../art/acrylic/details/sunkenSanctuary.webp')
  assert.equal(artwork.reefAtlas,'../art/depths/reef.webp')
  const patches=ocean.water.reef
  assert.deepEqual(new Set(['bubble',...patches.map(p=>p[1])]),new Set(Object.keys(reefCells)))
  assert.deepEqual([...new Set(patches.map(p=>p[0]))],[2,3,4,5])
  const coast=views.find(v=>v.id==='coast')
  assert.equal(travelSeconds(ocean,coast),7.4)
  assert.equal(travelSeconds(coast,ocean),7.4)
})

test('Reef deformation is continuous at strip joins and fixed at every root',()=>{
  for(const patch of ocean.water.reef){
    const draw=reefLayer({},patch)
    const [,name,,,scale]=patch
    const height=reefCells[name][4]*Math.abs(scale)
    for(const t of [0,1.3,749,86400]){
      let previous=0,depth=0
      const c={save(){depth++},restore(){depth--},translate(){},scale(){},
        transform(a,b,k,d,x){this.dx=y=>k*y+x},
        drawImage(...args){
          const y=args[6],h=args[8]
          assert.ok(Math.abs(this.dx(y+h)-previous)<1e-8)
          previous=this.dx(y)
        }}
      draw(c,t,.8)
      assert.equal(depth,0)
      assert.equal(reefOffset(0,t,2,.8),0)
      assert.ok(height>0)
      if(['hard','dollar','ledge','plate','arch','tubes','shell','star','boulder'].includes(name))
        assert.equal(Math.abs(previous),0)
    }
  }
})
