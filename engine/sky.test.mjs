import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {formations,skies,washes,stormAmount} from './sky.mjs'
import {artwork} from './artwork.mjs'
import {cloudCells} from '../art/atmosphere/clouds.mjs'

const cells=new Set(Object.values(cloudCells).flat())
const read=name=>fs.readFileSync(new URL(name,import.meta.url),'utf8')

test('every cloud comes from the impasto atlas at its own proportions',()=>{
  for(const key of Object.keys(skies))for(const t of [0,37.5,9000,2e6])for(const storm of [0,1])
    for(const f of formations(key,t,storm)){
      assert.ok(cells.has(f.cell),key)
      assert.ok(Math.abs(f.w/f.h-f.cell[2]/f.cell[3])<1e-6,'uniform scale '+key)
    }
})
test('a row never shows the same formation twice and drifts without jumping',()=>{
  for(const key of Object.keys(skies)){
    for(const row of [0,1,2,3]){
      const seen=formations(key,100).filter(f=>f.row===row&&f.y+f.h>0)
      assert.equal(new Set(seen.map(f=>f.cell)).size,seen.length,key+' row '+row)
    }
    const a=formations(key,500),b=formations(key,500.1),width=skies[key].size[0]
    a.forEach((f,i)=>{
      const step=b[i].x-f.x
      // Either a fraction of a pixel to leeward, or a wrap while fully off the painting.
      assert.ok((step>0&&step<1.2)||(f.x>=skies[key].area[2]-1),key+' '+step)
    })
    assert.ok(width>0)
  }
})
test('storms add overcast from the same sheet and clear again',()=>{
  const fair=formations('coast',10,0),storm=formations('coast',10,1)
  assert.ok(storm.length>fair.length)
  assert.equal(stormAmount({rain:0}),0)
  assert.equal(stormAmount({rain:1,environment:{approach:1}}),1)
})
test('each sky has a clean wash and a registered painting',()=>{
  for(const [painting,wash] of Object.entries(washes)){
    assert.ok(artwork[painting],painting)
    assert.ok(fs.existsSync(new URL(artwork[wash],import.meta.url)),wash)
  }
})
test('legacy cloud artwork and filters are gone from the package',()=>{
  const sources=['renderer.mjs','kingdom.mjs','moonlight.mjs','tapestry.mjs','coast-motion.mjs','artwork.mjs'].map(read).join('\n')
  assert.doesNotMatch(sources,/vaporTile|wovenSky|driftBanks|paintedSky|cloudBrushwork|westernSky|driftingClouds/)
  const html=read('../index.html')
  assert.doesNotMatch(html,/vaporTile|wovenSky|driftBanks|cloudBrushwork|"westernSky":|"shoreCloud":|"shoreBand":/)
  const embedded=JSON.parse(html.split('const embedded = ')[1].split('\n')[0])
  for(const key of ['clouds',...new Set(Object.values(washes))])
    assert.equal(embedded[key].split(',')[1],fs.readFileSync(new URL(artwork[key],import.meta.url)).toString('base64'),key)
})

test('offline skies are cleared before any scene or cutout is drawn',()=>{
  const embedded=JSON.parse(read('../index.html').split('const embedded = ')[1].split('\n')[0])
  for(const name of Object.keys(washes)){
    const raw=fs.readFileSync(new URL(artwork[name],import.meta.url))
    assert.notEqual(Buffer.compare(Buffer.from(embedded[name].split(',')[1],'base64'),raw),0,name)
  }
  for(const name of ['hsLeft','hsHomestead','shorelineApproach','shoreOriginal','whole','westernPaint','easternPaint'])
    assert.ok(washes[name],name)
})
