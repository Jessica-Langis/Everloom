import test from 'node:test'
import assert from 'node:assert/strict'
import {bodyHeight,sizeOf,tournamentAdult,yardFoot} from './scale.mjs'
import {population,routes} from './population.mjs'
import {guardCells} from '../art/people/guard-cells.mjs'
import {migrantCells} from '../art/people/migrant-cells.mjs'

test('calibrated adult heights follow the painted depth bands at 1080p',()=>{
  const pixels=(district,id,i=0)=>{
    const [,y,h]=routes[id][i]
    const width=district==='kingdom'?672:district==='panorama'?1350:800
    return bodyHeight(district,y,h)*1920/width
  }
  const between=(n,min,max)=>assert.ok(n>=min&&n<=max,String(n))
  between(pixels('panorama','freight'),8,9)
  between(pixels('panorama','field'),7,8)
  between(pixels('kingdom','lord'),27,30)
  between(pixels('kingdom','bridge'),35,38)
  between(pixels('kingdom','workshop'),39,42)
  between(pixels('homestead','gate-walk',1),80,86)
  between(pixels('coast','mill-hand'),24,26)
  between(pixels('coast','mill-hand',4),38,41)
  between(tournamentAdult(261)*2.4,28,30)
  between(tournamentAdult(312)*2.4,57,60)
})
test('the handler beside the pack animal stays at adult height',()=>{
  assert.equal(sizeOf('pack'),1)
  assert.equal(sizeOf('walk'),1)
  assert.equal(sizeOf('mountedWalk'),1)
  assert.equal(sizeOf('haulWagon'),1)
  assert.ok(sizeOf('wagon')>1.2)
})
test('new mounted, wagon and pack cells carry realistic ratios',()=>{
  const body=64
  const height=c=>c[3]*c[5]
  assert.ok(height(guardCells.mountedWalk[0])/body>1.2&&height(guardCells.mountedWalk[0])/body<1.5)
  assert.ok(height(migrantCells.haulWagon[0])/body>1.15&&height(migrantCells.haulWagon[0])/body<1.45)
  assert.ok(height(migrantCells.packBay[0])/body>1.1&&height(migrantCells.packBay[0])/body<1.4)
  assert.ok(height(migrantCells.kinFather[0])/body<1.2)
})
test('every routed inhabitant has a positive height',()=>{
  for(const p of population)for(const [,,h] of routes[p.id]??routes.bridge)assert.ok(h>0,p.id)
})

test('yard paint anchors follow the doorstep and flower bed without moving the gate path',()=>{
  assert.equal(yardFoot(522,298),330)
  assert.equal(yardFoot(440,298),345)
  assert.equal(yardFoot(110,210),210)
  assert.ok(yardFoot(520,318)>yardFoot(520,298))
  assert.equal(yardFoot(440,376),376)
})
