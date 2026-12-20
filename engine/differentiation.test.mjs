import test from 'node:test'
import assert from 'node:assert/strict'
import {createWorld,advance,observe} from './world.mjs'
import {paintHistory} from './historical-art.mjs'
import {litShare} from './hearth.mjs'

// 10F.3 era differentiation. Seed 2, isolated test world. Eras come from the log.
const D=864e5,S=1000
const log=[];advance(createWorld(0,2),90*D,log)
const entry=era=>log.find(e=>e.id==='village'&&e.era===era&&e.kind!=='works')
const scene=(era,off=3600*S)=>observe(advance(createWorld(0,2),entry(era).at+off))

// Records every painted history face with its effective alpha, no real canvas.
function painted(s,view='kingdom'){
  const out=[];let alpha=1;const stack=[]
  const c=new Proxy({},{get:(_,k)=>k==='globalAlpha'?alpha:k==='drawImage'?()=>out.push(alpha):()=>{},
    set:(_,k,v)=>{if(k==='globalAlpha')alpha=v;return true}})
  c.save=()=>stack.push(alpha);c.restore=()=>{alpha=stack.pop()??1}
  const ctx={save:c.save,restore:c.restore,scale(){},transform(){},beginPath(){},arc(){},lineTo(){},clip(){},
    set globalAlpha(v){alpha=v},get globalAlpha(){return alpha},drawImage(){out.push(alpha)},
    fillRect(){},fillStyle:'',strokeStyle:'',stroke(){},fill(){},translate(){},rotate(){},moveTo(){},rect(){},ellipse(){},drawImageFlip(){}}
  paintHistory(ctx,{},view,s)
  return out
}
const weight=s=>['kingdom','panorama','tournament'].reduce((a,v)=>a+painted(s,v).reduce((x,y)=>x+y,0),0)
const signature=s=>{const L=s.life.kingdom
  return [litShare(s,'village'),L.residents,L.trade,L.festivals,L.unrest,L.closed?1:0,L.reclaim,L.departing,L.visitors,s.settlements.village.generation].map(n=>+n.toFixed(1)).join()}

test('a successful raid leaves a visible mark that the repelled raid does not',()=>{
  const before=scene('unrest'),after=scene('fall')
  assert.ok(weight(after)>weight(before)*1.05,'the fall adds painted wear')
  assert.ok(weight(after)<weight(before)*3+10,'and stays gradual, not wholesale ruin')
})

test('the return does not repaint the whole settlement in one frame',()=>{
  const first=weight(scene('return',60*S)),prior=weight(scene('rediscovery',3*3600*S)),later=weight(scene('restoration',3600*S))
  assert.ok(first-prior<.2*later,'the first frame of the return adds little')
  assert.ok(later>first,'it builds as settlers arrive')
})

test('each era in the cycle has its own observable signature',()=>{
  const eras=['prosperity','unrest','fall','abandonment','rediscovery','return','restoration','renaissance']
  const seen=new Map()
  for(const era of eras){
    const key=signature(scene(era,3*3600*S))
    // Unrest and prosperity differ in strain, the rest in occupancy, trade or generation.
    assert.ok(!seen.has(key),era+' is indistinguishable from '+seen.get(key))
    seen.set(key,era)
  }
})
