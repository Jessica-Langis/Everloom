import test from 'node:test'
import assert from 'node:assert/strict'
import {cloudShadow} from '../study/weather.js'

// 10F.4B. The wash is transparent beyond its band, so filling only the band must
// leave every pixel the same. Verified against pixels in the packaged app; this
// guards the geometry.
const rec=()=>{const f=[];return {f,createLinearGradient:()=>({addColorStop(){}}),fillRect:(...a)=>f.push(a),set fillStyle(v){}}}
test('no fill while the front is off the picture, and the band covers its whole slanted extent',()=>{
  for(const centre of [-650,-500,1400,1554]){const c=rec();cloudShadow(c,centre,800,450);assert.equal(c.f.length,0,'centre '+centre)}
  for(const centre of [-300,0,400,800,1100,1300]){
    const c=rec();cloudShadow(c,centre,800,450)
    const [x,y,w,h]=c.f[0]
    assert.ok(x<=Math.max(0,centre-450-450/4)&&x+w>=Math.min(800,centre+450),'band '+centre)
    assert.equal(y,0);assert.equal(h,450)
  }
})
