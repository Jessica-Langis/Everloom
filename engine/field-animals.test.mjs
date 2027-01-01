import test from 'node:test'
import assert from 'node:assert/strict'
import {rabbitCompanions} from './field-animals.mjs'
import {hareLife} from './hare-life.mjs'
import {yardSites,trails,clearRoute} from './habitat.mjs'

test('companion lanes clear solid objects and start and finish outside the yard',()=>{
  const groups=new Set()
  for(let i=0;i<100;i++){
    const group=rabbitCompanions(1,i)
    groups.add(group.length)
    assert.equal(new Set(group.map(m=>m.lag)).size,group.length)
    for(const m of group){
      const offset=p=>({x:p.x+m.dx,y:p.y+m.dy})
      for(const [j,site] of yardSites.entries()){
        for(const to of trails[j])assert.ok(clearRoute(offset(site),offset(to)))
      }
      assert.ok(offset(yardSites[0]).x < -22 && offset(yardSites.at(-1)).x>822)
    }
  }
  assert.deepEqual([...groups].sort(),[0,1,2])
})

test('each companion follows the same fox retreat through landing and finishes its exit',()=>{
  let retreats=0
  for(let block=0;block<1800;block++){
    const list=hareLife.plan(5,block)
    const i=list.findIndex(a=>a.alarm)
    if(i<0)continue
    const run=list.slice(i+1).find(a=>a.to)
    if(run?.kind!=='sprint')continue
    for(const m of rabbitCompanions(5,block)){
      const follow=t=>hareLife.sample(5,t-m.lag)
      const landed=follow(run.end+m.lag-.001)
      assert.equal(landed.to,run.to)
      assert.ok(Math.abs(landed.x-run.to.x)<.001)
      const end=list.at(-1).end+m.lag
      assert.ok(end<(block+1)*hareLife.interval)
      const tail=follow(end-.001)
      assert.ok(tail.x+m.dx<0||tail.x+m.dx>800)
      assert.equal(follow(end+.001),null)
      retreats++
    }
  }
  assert.ok(retreats>0)
})

test('a brood uses existing Grove visits and grows after the oak launch',async()=>{
  const {groveBrood,groveChickadee}=await import('./small-visits.mjs')
  const {oakNest}=await import('../art/bird/visit.mjs')
  const start=oakNest(7,0).launch
  const sizes=[]
  for(let t=start-1000;t<start+5*86400;t+=7){
    const a=groveChickadee.sample(7,t),b=groveBrood.sample(7,t)
    assert.equal(Boolean(a),Boolean(b))
    if(!a)continue
    assert.deepEqual([a.start,a.end,a.x,a.y],[b.start,b.end,b.x,b.y])
    if(b.young){
      assert.ok(t>=start&&t<start+4*86400+123)
      sizes.push(b.scale/a.scale)
    }
  }
  assert.ok(sizes.length>1&&sizes.at(-1)>sizes[0])
})
test('nearby people and predators interrupt browsing but never a crossing',async()=>{
  const {yardVigilance}=await import('./field-animals.mjs')
  const {watchfulPose}=await import('./panorama-life.mjs')
  const hare={species:'hare',pose:'graze',x:200,y:320}
  assert.equal(yardVigilance(200,320,[{x:208,y:315,opacity:1}]),1)
  assert.equal(yardVigilance(200,320,[{x:408,y:315,opacity:1}]),0)
  const scene={life:{coast:{era:'abandonment'}},plants:[{phase:.3}]}
  const pose=(m,threats)=>watchfulPose(m,'west-foreground',threats,scene)
  for(const p of [{species:'hawk',x:217,y:170},{species:'fox',x:245,y:315}]){
    assert.equal(pose(hare,[p]),'look')
    assert.equal(pose({...hare,pose:'hop'},[p]),'hop')
  }
  assert.equal(pose({...hare,pose:'look'},[]),'graze')
})
