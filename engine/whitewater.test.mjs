import test from 'node:test'
import assert from 'node:assert/strict'
import {waterPatches} from './water.mjs'

// 10G.12: the acrylic Kingdom repaint broadened the foam below the bridge. The
// animated foam stamps must cover the painted white band (u800 x 500-660,
// y 356-400, measured from art/acrylic/kingdom.webp) and stay off the rock at x>=660, y 376-392.
test('Kingdom rapids foam marks cover the repainted whitewater and avoid the rock',()=>{
  const foam=waterPatches.kingdom.filter(([row])=>row===6)
  const band=foam.filter(([,x,y])=>x>=500&&x<=660&&y>=356&&y<=400)
  assert.ok(band.length>=12,'foam stamps along the rapids: '+band.length)
  for(const [,x,y,w,h] of foam){
    if(y>=374&&y<=394)assert.ok(x+w/2<=668,'foam stamp overlaps the rock at '+x+','+y)
  }
  // coverage: every 40 px column of the band holds a stamp
  for(let x=500;x<660;x+=40)assert.ok(band.some(([,mx,,w])=>mx-w/2<x+40&&mx+w/2>x),'gap at x='+x)
})
