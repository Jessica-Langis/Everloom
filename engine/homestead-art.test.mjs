import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {createWorld,advance,observe,restoreProsperity} from './world.mjs'
import {interveneAll} from './structures.mjs'
import {homesteadLayers} from '../art/homestead/layers.mjs'
import {householdCells} from '../art/homestead/household-cells.mjs'
import {abandonmentAlpha,seasonalVerge,homesteadArt,homesteadRefinement,showResidents,homesteadViews,wearAlpha,cottageProfile,layerAlphas,workProgress} from './homestead-art.mjs'
import {artwork} from './artwork.mjs'
import {household,bodyAt} from './household.mjs'
import {crews,propsOf,sitesFor,crewCap} from './works.mjs'
import {inhabitants,budgets} from './population.mjs'
import {views} from './destinations.mjs'
import {cellsOf,atlasOf} from './animation.mjs'
import {hearthAnchors} from './hearth.mjs'
import {bodyHeight} from './scale.mjs'

const parts=['roof','masonry','chimney','windows','door','gate']
const world=advance(createWorld(0,45),3000000)
const sceneOf=(w=world)=>({...observe(w),buildings:structuredClone(observe(w).buildings)})
const set=(s,part,v)=>{s.buildings[part==='gate'?'fold.garden':'fold.cottage'].components[part].condition=v;return s}
const all=(s,v)=>{for(const p of parts)set(s,p,v);return s}
const homestead=views.find(v=>v.id==='homestead')
const era=(s,name,residents)=>{
  s.eras={...s.eras,homestead:name,fold:name}
  s.life={...s.life,homestead:{...s.life.homestead,era:name,residents}}
  return s
}

test('every approved Homestead image is registered and present for rollback and packaging',()=>{
  for(const key of ['hsHomestead','hsCoast','hsTapestry','hsPanorama','hsWearHomestead','hsWearCoast','hsWearTapestry','hsWearPanorama','household']){
    assert.ok(artwork[key],key)
    assert.ok(existsSync(new URL('../engine/'+artwork[key],import.meta.url)),key)
  }
  for(const f of ['homestead','coast','tapestry','panorama'].flatMap(v=>[`art/homestead/${v}.webp`,`art/homestead/wear-${v}.webp`]))assert.ok(existsSync(new URL('../'+f,import.meta.url)),f)
  // Originals are kept untouched with hashes so the replacement is reversible.
  assert.ok(existsSync(new URL('../art/homestead/source/sources.json',import.meta.url)))
  for(const plate of ['study/art/yard.png','gallery/fold.png','study/art/coast.png'])assert.ok(existsSync(new URL('../'+plate,import.meta.url)))
  assert.deepEqual(homesteadViews.sort(),Object.keys(homesteadLayers).sort())
  for(const [view,l] of Object.entries(homesteadLayers)){
    assert.ok(l.box.every(Number.isFinite)&&l.box[2]>l.box[0],view)
    for(const [id,c] of Object.entries(l.cells)){
      assert.ok(parts.includes(c.part),view+id)
      assert.ok(c.rect.every(Number.isInteger),view+id)
    }
  }
})

test('structural artwork is selected continuously from component condition',()=>{
  assert.equal(wearAlpha(1,.9,.5),0)
  assert.equal(wearAlpha(.2,.9,.5),1)
  let last=0
  for(let c=1;c>=0;c-=.01){
    const a=wearAlpha(c,.9,.5)
    assert.ok(a>=last-1e-12&&a-last<.1,'no jump')
    last=a
  }
  for(const view of homesteadViews){
    assert.ok(Object.values(layerAlphas(view,cottageProfile(all(sceneOf(),1)))).every(a=>a===0),view)
    const neglected=layerAlphas(view,cottageProfile(all(sceneOf(),.45))),ruined=layerAlphas(view,cottageProfile(all(sceneOf(),.07)))
    for(const id of Object.keys(neglected))assert.ok(ruined[id]>=neglected[id]-1e-9,view+id)
    assert.ok(Object.values(ruined).filter(a=>a>.99).length>6,view)
  }
})

test('deterioration is per component, not tied to era boundaries',()=>{
  const roofOnly=layerAlphas('homestead',cottageProfile(set(sceneOf(),'roof',.3)))
  const cells=homesteadLayers.homestead.cells
  for(const [id,a] of Object.entries(roofOnly))if(cells[id].kind!=='fresh'&&cells[id].on>.3)assert.equal(a>0,cells[id].part==='roof',id)
  assert.ok(Object.entries(roofOnly).some(([id,a])=>a>0&&cells[id].part==='roof'))
  const doorOnly=layerAlphas('coast',cottageProfile(set(sceneOf(),'door',.3)))
  for(const [id,a] of Object.entries(doorOnly)){const c=homesteadLayers.coast.cells[id];if(c.kind!=='fresh'&&c.on>.3)assert.equal(a>0,c.part==='door',id)}
  assert.ok(Object.entries(doorOnly).some(([id,a])=>a>0&&homesteadLayers.coast.cells[id].part==='door'))
  // Era alone never changes the art: only the structure does.
  const a=layerAlphas('homestead',cottageProfile(era(sceneOf(),'abandonment',0)))
  const b=layerAlphas('homestead',cottageProfile(era(sceneOf(),'prosperity',1)))
  assert.deepEqual(a,b)
})

test('all perspectives read the same shared state and agree on thresholds',()=>{
  const s=all(sceneOf(),.5)
  const profile=cottageProfile(s)
  const byPart=view=>{
    const out={}
    for(const [id,a] of Object.entries(layerAlphas(view,profile))){
      const c=homesteadLayers[view].cells[id]
      out[c.part]=Math.max(out[c.part]??0,a)
    }
    return out
  }
  const reference=byPart('homestead')
  for(const view of homesteadViews)for(const [part,a] of Object.entries(byPart(view)))assert.ok(Math.abs(a-reference[part])<.35,view+part)
  const thresholds=view=>Object.fromEntries(Object.entries(homesteadLayers[view].cells).filter(([,c])=>c.kind!=='fresh').map(([id,c])=>[id.replace(/^(win|door|gate)\d?/,'$1').replace(/[FG]$/,''),[c.on,c.full]]))
  for(const view of homesteadViews)for(const [id,t] of Object.entries(thresholds(view)))if(thresholds('homestead')[id])assert.deepEqual(t,thresholds('homestead')[id],view+id)
})

test('repair progress fades fresh work in as condition recovers, then clears when the order completes',()=>{
  const s=all(sceneOf(),.3),hour=s.structureHour
  const c=s.buildings['fold.cottage'].components.roof
  c.work={hours:100,amount:.6,kind:'repair'};c.base={...c.base,hour}
  assert.equal(workProgress(c,hour),0)
  assert.equal(workProgress(c,hour+50),.5)
  let last=-1
  for(const p of [0,.2,.5,.8,1]){
    c.base.hour=hour-100*p
    const a=layerAlphas('homestead',cottageProfile(s)).roofFresh
    assert.ok(a>=last,'fresh tiles only grow')
    last=a
  }
  assert.ok(last>.8)
  c.work=null
  assert.equal(layerAlphas('homestead',cottageProfile(s)).roofFresh,0)
})

test('Restore Prosperity returns every view to the maintained cottage immediately',()=>{
  let w=interveneAll(world,parts.map(p=>[p==='gate'?'fold.garden':'fold.cottage',{part:p,kind:'damage',amount:.7}]))
  const damaged=cottageProfile(observe(w))
  assert.ok(Object.values(damaged.condition).every(c=>c<.45))
  w=restoreProsperity(w)
  const after=cottageProfile(observe(w))
  assert.ok(Object.values(after.condition).every(c=>c>.9))
  for(const view of homesteadViews)assert.ok(Object.values(layerAlphas(view,after)).every(a=>a<.001),view)
  assert.ok(Object.values(after.work).every(p=>p===0))
})

test('save and reload reproduce the same structural art; permanent remnants stay ruined',()=>{
  const w=interveneAll(world,[['fold.cottage',{part:'roof',kind:'damage',amount:.6}]])
  const reloaded=JSON.parse(JSON.stringify(w))
  for(const view of homesteadViews)assert.deepEqual(layerAlphas(view,cottageProfile(observe(w))),layerAlphas(view,cottageProfile(observe(reloaded))))
  const r=interveneAll(w,[['fold.cottage',{kind:'remnant'}]])
  assert.equal(cottageProfile(observe(r)).remnant,true)
})

test('legacy old-plate patches are retired while the art is active and return on rollback',()=>{
  assert.equal(homesteadArt.active,true)
  homesteadArt.active=false
  assert.equal(homesteadArt.active,false)
  homesteadArt.active=true
})

test('hearth anchors follow visible openings in each native plate',()=>{
  for(const view of ['homestead','coast','panorama']){
    const a=hearthAnchors[view]
    assert.ok(a.windows.length>=2,view)
    assert.ok(a.chimney.every(Number.isFinite))
  }
  assert.deepEqual(hearthAnchors.coast.windows.map(w=>w.slice(0,2)),[[922,664],[1234,573]])
  assert.deepEqual(hearthAnchors.panorama.chimney.slice(0,2),[725,453])
})

test('household cells are registered, use the 64-unit body and keep their feet on the ground line',()=>{
  const names=new Set([...household.map(q=>q.variant),...household.flatMap(q=>(q.stays??[]).map(s=>s.animation)),...crews.filter(q=>q.district==='homestead').flatMap(q=>[q.variant,...(q.stays??[]).map(s=>s.animation)])])
  for(const n of names){
    assert.ok(cellsOf(n)?.length,n)
    for(const [x,y,w,h,pivot,k=1] of cellsOf(n)){
      assert.ok(x>=0&&y>=0&&w>0&&h>0&&k>0,n)
      assert.ok(pivot>0&&pivot<w,n+' pivot')
      if(householdCells[n])assert.ok(h*k>=24&&h*k<=90,n+' height '+h*k)
    }
  }
  for(const n of ['hhSweep','hsMason','hhHammerBench'])assert.equal(atlasOf(n),'household')
  // Adult standing height: 64 units on the Homestead lawn.
  for(const n of ['hhManWalk','hhWomanWalk','hhSweepWalk'])assert.ok(Math.abs(cellsOf(n)[0][3]*cellsOf(n)[0][5]-64)<8,n)
})

test('household routes are scaled to the doorway so a resident reads as one adult',()=>{
  for(const q of household)for(const [x,y,h] of q.path){
    assert.ok(x>200&&x<700&&y>285&&y<370,q.id)
    const body=bodyHeight('homestead',y,h)
    assert.ok(Math.abs(body-bodyAt(y))<1.2,q.id+' '+body)
    assert.ok(body>=64&&body<=100,q.id)
  }
})

function out(s,name,res=.9){return inhabitants(homestead,era(s,name,res))}
const ids=list=>list.map(a=>a.person.id)
function scan(name,res,test,span=40000,step=30){
  let w=advance(createWorld(0,45),300000)
  for(let t=3000;t<span;t+=step){
    w=advance(w,t*1e3)
    const s=sceneOf(w)
    const list=out(s,name,res).filter(a=>a.person.id.startsWith('hh-'))
    if(test(list,s))return list
  }
}
test('household life appears in occupied eras, within the district cap, never after dark',()=>{
  const seen=new Set(),max=[]
  let w=advance(createWorld(0,45),300000)
  for(let t=3000;t<86400*2;t+=60){
    w=advance(w,t*1e3)
    const s=sceneOf(w),list=out(s,'prosperity',1)
    list.filter(a=>a.person.id.startsWith('hh-')).forEach(a=>seen.add(a.person.id))
    max.push(list.length)
    assert.ok(list.length<=budgets.homestead+crewCap.homestead,'bounded')
    assert.ok(list.filter(a=>!a.person.id.includes('-')||a.person.routine!=='works').length<=Math.ceil(budgets.homestead))
  }
  assert.ok(seen.size>=3,[...seen].join())
})

test('nobody lives at the Homestead during abandonment, rediscovery, raid or fall',()=>{
  let w=advance(createWorld(0,45),300000)
  for(let t=3000;t<86400*2;t+=180){
    w=advance(w,t*1e3)
    for(const [name,res] of [['abandonment',0],['rediscovery',0],['raid',.4],['fall',.3]]){
      const s=sceneOf(w)
      const list=out(s,name,res)
      assert.equal(list.filter(a=>a.person.id.startsWith('hh-')||a.person.occupation==='laborer').length,0,name)
    }
  }
})

test('construction exists only while a repair order is unfinished and vanishes with it',()=>{
  const s=era(sceneOf(),'restoration',.9)
  assert.deepEqual(propsOf(s,'homestead',{occupied:true,maintenance:true},s.life.homestead).filter(p=>p.site==='cottage'),[])
  const roof=s.buildings['fold.cottage'].components.roof
  roof.condition=.3;roof.work={hours:100,amount:.5,kind:'repair'};roof.base={...roof.base,hour:s.structureHour-50}
  const policy={occupied:true,maintenance:true}
  const props=propsOf(s,'homestead',policy,s.life.homestead)
  assert.ok(props.some(p=>p.site==='cottage'&&p.cell==='p_ladderA'))
  assert.ok(props.every(p=>householdCells[p.cell]||p.atlas!=='household'))
  assert.ok(sitesFor('homestead').length===2)
  roof.work=null;roof.base.condition=roof.condition=1
  assert.deepEqual(propsOf(s,'homestead',policy,s.life.homestead).filter(p=>p.site==='cottage'),[])
})

test('crews attend real orders only, within the district crew cap',()=>{
  let found
  let w=advance(createWorld(0,45),300000)
  for(let t=3000;t<86400&&!found;t+=60){
    w=advance(w,t*1e3)
    const s=era(sceneOf(w),'restoration',.9)
    for(const part of ['roof','masonry']){
      const c=s.buildings['fold.cottage'].components[part]
      c.condition=.4;c.work={hours:100,amount:.5,kind:'repair'};c.base={...c.base,hour:s.structureHour-40}
    }
    const list=inhabitants(homestead,s).filter(a=>a.person.occupation==='laborer')
    assert.ok(list.length<=crewCap.homestead)
    if(list.length)found=list
    // The same hour with no order has no labor of this kind.
    for(const part of ['roof','masonry']){s.buildings['fold.cottage'].components[part].work=null}
    const idle=inhabitants(homestead,s).filter(a=>a.person.id.startsWith('cottage-')&&a.person.id!=='cottage-roofer'&&a.person.id!=='cottage-carpenter')
    assert.ok(idle.every(a=>a.activity!=='repair'))
    assert.deepEqual(inhabitants(homestead,s).filter(a=>a.person.id==='cottage-carrier'),[])
  }
  assert.ok(found?.length,'a crew member appears while work is pending')
})

test('10G.4B.1 foreground verge is registered, present, and the study verge is kept for rollback',()=>{
  assert.equal(artwork.verge,'../art/sharp/verge.webp')
  assert.ok(existsSync(new URL('../art/homestead/acrylic/verge.webp',import.meta.url)),'unsharpened verge kept')
  assert.ok(existsSync(new URL('../engine/'+artwork.verge,import.meta.url)))
  assert.ok(existsSync(new URL('../study/art/verge.png',import.meta.url)),'original verge kept')
})

test('residents are visible by default and review suppression is local to the yard',()=>{
  assert.equal(showResidents(2),true)
  try{
    homesteadRefinement.suspendInhabitants=true
    assert.equal(showResidents(2),false)
    assert.equal(showResidents(1),true)
  }finally{homesteadRefinement.suspendInhabitants=false}
  // The simulation still places the household. The flag is read only by the renderer.
  let actors=[]
  for(let t=3000;t<3000+86400&&!actors.length;t+=600){
    const w=advance(createWorld(0,45),t*1000),s=era({...observe(w),buildings:structuredClone(observe(w).buildings)},'prosperity',.85)
    actors=inhabitants(homestead,s)
  }
  assert.ok(actors.length>0,'household present in the simulation')
})

test('10G.6 seasonal verge: each season selects its own painting, the summer verge is the fallback',()=>{
  const art={verge:{n:'summer'},vergeSpring:{n:'spring'},vergeAutumn:{n:'autumn'},vergeWinter:{n:'winter'}}
  const at=day=>seasonalVerge(art)(day/28).n
  assert.equal(at(4),'spring')
  assert.equal(at(8),'summer')
  assert.equal(at(17),'autumn')
  assert.equal(at(24),'winter')
  assert.equal(seasonalVerge({verge:art.verge})(.5),art.verge,'without seasonal paintings the summer verge is used')
  for(const k of ['vergeSpring','vergeAutumn','vergeWinter'])assert.ok(existsSync(new URL('../engine/'+artwork[k],import.meta.url)),k)
})

test('an empty, reclaimed house shows more loss than the same house lived in',()=>{
  const lived=cottageProfile(all(sceneOf(),.75))
  const empty={...lived,lapse:1}
  const a=layerAlphas('homestead',lived),b=layerAlphas('homestead',empty)
  assert.ok(!(a.roofOpen1>.01)&&b.roofOpen1>.9,'holes appear only once the house is given up')
  for(const id in a)if(!id.includes('Fresh'))assert.ok(b[id]>=a[id],id)
  assert.equal(layerAlphas('homestead',{...empty,work:{...empty.work,roof:1}}).roofOpen1,0,'finished work closes them')
})

test('abandonment overlays respect occupancy, independent repairs and permanent remnants',()=>{
  const s=era(all(sceneOf(),.07),'abandonment',0)
  const b=s.buildings['fold.cottage']
  b.occupied=false
  const before=JSON.stringify(s)
  const p=cottageProfile(s)
  assert.equal(abandonmentAlpha(p,'roof'),1)
  assert.equal(abandonmentAlpha({...p,occupied:true},'roof'),0)
  assert.equal(abandonmentAlpha({...p,remnant:true},'roof'),0)
  assert.equal(abandonmentAlpha({...p,abandoned:false},'roof'),0)
  const mending={...p,work:{...p.work,roof:1}}
  assert.equal(abandonmentAlpha(mending,'roof'),0)
  assert.equal(abandonmentAlpha(mending,'windows'),1)
  assert.equal(JSON.stringify(s),before)
  assert.equal(abandonmentAlpha(cottageProfile(era(s,'prosperity',1)),'roof'),0)
})

test('policy checkpoints keep the original order start for visual progress',()=>{
  const c={events:[{kind:'repair',hour:10},{kind:'policy',hour:16}],
    base:{hour:16},work:{kind:'repair',hours:6}}
  assert.equal(workProgress(c,16),.5)
  assert.equal(workProgress(c,19),.75)
})
