import {repairMaterial} from './structure-art.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registry,structuresFor} from './structures.mjs'
import {createWorld,advance,observe,restoreProsperity} from './world.mjs'
import {views} from './destinations.mjs'
import {composeTrip} from './navigation.mjs'
import {historyFaces,paintHistory} from './historical-art.mjs'
import {hearths,valleyActivity,valleyWindow} from './valley-motion.mjs'
const byId=id=>views.find(v=>v.id===id)
const world=()=>advance(createWorld(0,45),11000000)
test('all surveyed structures are unique and have a documented projection for each registration',()=>{
  const rows=readFileSync(new URL('../LANDMARKS.md',import.meta.url),'utf8').split('\n').filter(r=>/^\| \d+ ·/.test(r))
  const symbols={panorama:'M',kingdom:'K',tournament:'T',homestead:'H',coast:'C'}
  for(const [id,{anchors}] of Object.entries(registry)){
    const hits=rows.filter(r=>r.includes('`'+id+'`'))
    assert.equal(hits.length,1,id)
    for(const key in anchors)assert.ok(hits[0].includes(symbols[key]+' 0.'),id+key)
  }
  const history=world().structures
  for(const id of ['grove','ancientSpring','sunkenSanctuary','ocean'])
    assert.deepEqual(structuresFor(history,byId(id)??{id}),{})
})
test('both travel directions put the incoming keep under its outgoing counterpart with no exposed edge',()=>{
  const ctx={save(){},restore(){},setTransform(){},drawImage(){},translate(x,y){this.dx+=x*this.z;this.dy+=y*this.z},scale(z){this.z*=z}}
  const canvas={width:1920,height:1080,getContext:()=>ctx}
  const old=globalThis.document
  globalThis.document={createElement:()=>canvas}
  try{
    const draw=composeTrip(canvas,()=>{})
    for(const [a,b] of [['east','kingdom'],['kingdom','tournament'],['east','tournament']]){
      const wide=byId(a),near=byId(b)
      for(const reverse of [true,false])for(const mix of [.1,.5,.8]){
        Object.assign(ctx,{dx:0,dy:0,z:1})
        draw({from:views.indexOf(reverse?near:wide),to:views.indexOf(reverse?wide:near),mix:reverse?1-mix:mix,aligned:true},{})
        for(const [i,size,d] of [[0,800,ctx.dx],[1,450,ctx.dy]]){
          assert.ok(d<=1e-6&&size*ctx.z+d>=size-1e-6)
          if(mix===.5)assert.ok(Math.abs(wide.anchor[i]*ctx.z+d-near.anchor[i])<14)
        }
      }
    }
  }finally{globalThis.document=old}
})
test('marine entry is between the headland and outer cliffs, freshwater stays in the Grove pool',()=>{
  const [x,y,z]=byId('sunkenSanctuary').water.entry
  assert.ok(x*1672/800>170&&x*1672/800<240&&y*941/450>238&&y*941/450<260)
  assert.ok(Math.abs(x*z-400)<6)
  assert.deepEqual(byId('ancientSpring').water.entry,[580,306])
})
test('vacancy and permanent loss stop mill machinery and lights even after prosperity',()=>{
  const w=world()
  for(const id of ['valley.mill','valley.windmill']){
    const b=w.structures.buildings[id]
    assert.ok(valleyActivity(observe(w),id)>0)
    b.occupied=false
    assert.equal(valleyActivity(observe(w),id),0)
    b.remnant=true
    const s=observe(restoreProsperity(w))
    assert.equal(valleyActivity(s,id),0)
    assert.equal(valleyWindow(s,[0,0,id,71]),0)
  }
})
test('the same mill chimney is used for animation and structural wear',()=>{
  for(const view of ['kingdom','tournament']){
    const [x,y]=hearths[view][2]
    const r=historyFaces[view].find(r=>r.id==='valley.mill'&&r.part==='chimney')
    assert.ok(x>=r.x&&x<=r.x+r.w&&y<=r.y&&r.y-y<=16)
  }
})
test('the high keep uses its own occupancy across views independently of village lights',()=>{
  const s=observe(world())
  s.settlements.keep.occupancy=0
  assert.equal(valleyWindow(s,[1053,96,'keep.tower',11]),0)
  assert.ok(valleyWindow(s,[891,198,'village.one',41])>0)
  s.settlements.keep.occupancy=1
  s.settlements.village.occupancy=0
  assert.ok(valleyWindow(s,[663,58,'keep.tower',11])>0)
  assert.equal(valleyWindow(s,[92,214,'village.one',41]),0)
})
test('both registered crossings expose the original span after restoration',()=>{
  const w=world()
  for(const id of ['village.crossing','valley.crossing']){
    w.structures.buildings[id].components.arch.condition=.3
    for(const view in registry[id].anchors){
      const row=historyFaces[view].find(r=>r.id===id&&r.part==='arch')
      const stamped=state=>{
        let hit=false
        const c={save(){},restore(){},scale(){},drawImage(){},globalAlpha:1,
          transform(a,b,c,d,x,y){if(x===row.x&&y===row.y)hit=true}}
        paintHistory(c,{},view,observe(state),0,1350)
        return hit
      }
      assert.ok(stamped(w))
      assert.ok(!stamped(restoreProsperity(w)))
    }
  }
})

test('repair materials follow the surface at every scale',()=>{
  for(const k of ['rail','gate','door'])assert.equal(repairMaterial(k),'timberNew')
  assert.equal(repairMaterial('canopy'),null)
  assert.equal(repairMaterial('roof'),'roofNew')
  assert.equal(repairMaterial('arch'),'stoneRepaired')
})
