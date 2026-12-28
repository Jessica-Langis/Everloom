import test from 'node:test'
import assert from 'node:assert/strict'
import {createWorld,observe} from './world.mjs'
import {paintHistory,rimWear} from './historical-art.mjs'
import {homesteadArt} from './homestead-art.mjs'

const scene=()=>observe(createWorld(0,17))
function stamps(s,view='panorama',left=0,width=1350){
  const result=[]
  const c={ellipse(){},fill(){},beginPath(){},arc(){},lineTo(){},clip(){},save(){},restore(){},globalAlpha:1,scale(){},transform(...v){result.push(v)},
    drawImage(_, ...args){assert.equal(args.length,8);assert.ok(args.every(Number.isFinite));result.push(args)}}
  paintHistory(c,{},view,s,left,width)
  return result
}
test('plate, wear, rebuild, patch and inheritance at each village perspective',()=>{
  const s=scene(),roof=s.buildings['village.one'].components.roof
  for(const v of ['panorama','kingdom','tournament']){
    const renders=new Set()
    for(const props of [{},{condition:.71},{condition:.5},{condition:.32},{condition:.14},{work:{}},
        {condition:1,work:null,repairs:1},{repairs:0,built:1}]){
      Object.assign(roof,props)
      s.settlements.village.generation=props.built?2:1
      renders.add(JSON.stringify(stamps(s,v)))
    }
    assert.equal(renders.size,8)
  }
  assert.deepEqual(stamps(s,'panorama',0,800),[])
  for(const v of ['grove','spring','ocean','sanctuary'])assert.deepEqual(stamps(s,v),[])
})
test('keep uses its own history and only closes the surveyed opening',()=>{
  const s=scene()
  assert.deepEqual(stamps(s,'kingdom'),[])
  s.life.tournament.closed=true
  assert.equal(stamps(s,'tournament').length,2)
  assert.deepEqual(stamps(s,'kingdom'),[])
  s.life.tournament.closed=false
  s.settlements.keep.generation++
  for(const v of ['panorama','kingdom','tournament'])assert.ok(stamps(s,v).length)
})
test('infrastructure states resolve, moving wheel has its own independent patch',()=>{
  const s=scene()
  for(const b of Object.values(s.buildings))for(const c of Object.values(b.components))c.condition=.31
  for(const v of ['coast','kingdom','tournament','panorama'])assert.ok(stamps(s,v).length)
  let n=0
  const c={save(){},restore(){},drawImage(){n++}}
  rimWear(c,{},s,'fold.mill')
  s.buildings['fold.mill'].components.wheel.condition=1
  rimWear(c,{},s,'fold.mill')
  assert.equal(n,1)
})
import {usableGallery,attendance} from './grandstand.mjs'
test('unsafe, empty or rebuilding banks suppress their audience',()=>{
  const s=scene(),b=s.buildings['lists.gallery']
  assert.ok(usableGallery(s))
  for(const patch of [{condition:.4},{condition:.95,work:{}}]){
    Object.assign(b.components.posts,patch)
    assert.equal(attendance(s,{}),0)
    assert.ok(stamps(s,'tournament').length)
  }
  b.components.posts.work=null
  b.occupied=false
  assert.equal(usableGallery(s),false)
})
test('reclamation and recultivation stay local and seasonal',()=>{
  const s=scene()
  s.life.kingdom.reclaim=.15 // 10F.2B: strength is read against the .3 reclamation span
  s.life.tournament.reclaim=0
  assert.equal(stamps(s,'kingdom').length,1)
  assert.deepEqual(stamps(s,'tournament'),[])
  s.life.kingdom.reclaim=0
  s.settlements.village.generation=2
  s.plants=[{winter:0}]
  const active=stamps(s,'kingdom').length
  s.plants[0].winter=1
  assert.equal(stamps(s,'kingdom').length,active-1)
})
test('departures leave carts, rediscovery adds a stationary observer only by day',()=>{
  const s=scene(),life=s.life.tournament
  s.seconds=2400
  Object.assign(life,{era:'raid',departing:.5})
  assert.equal(stamps(s,'tournament').length,1)
  life.era='rediscovery'
  assert.equal(stamps(s,'tournament').length,2)
  s.seconds=9600
  assert.equal(stamps(s,'tournament').length,1)
  life.era='return'
  assert.deepEqual(stamps(s,'tournament'),[])
})
test('worksite follows the specific pending job with fixed footing',()=>{
  const s=scene(),c=s.buildings['valley.crossing'].components.parapet
  s.seconds=2400
  c.work={kind:'repair'}
  const a=stamps(s,'kingdom')
  assert.equal(a.length,4)
  s.seconds+=1
  const b=stamps(s,'kingdom')
  assert.notDeepEqual(a[2],b[2])
  assert.deepEqual(a[2].slice(4),b[2].slice(4))
  c.work=null
  assert.deepEqual(stamps(s,'kingdom'),[])
})
import {advance,recover} from './world.mjs'
import {intervene} from './structures.mjs'
import {historyCells} from '../art/history/cells.mjs'
test('fallen mill stone survives a save, long absence and resumed catch-up in both views',()=>{
  const w=intervene(createWorld(0,17),'valley.mill',{kind:'remnant'})
  let next=recover(JSON.stringify(w),null).world
  next=advance(next,1000*86400000)
  while(next.clocks.civilization.history.pending.length)next=advance(next,next.through+1)
  for(const world of [w,next,recover(JSON.stringify(next),null).world]){
    for(const [v,key] of [['tournament','rubble'],['kingdom','fallen']]){
      const calls=stamps(observe(world),v)
      assert.ok(calls.some(a=>a.length===8&&a[0]===historyCells[key][0]&&a[1]===historyCells[key][1]))
    }
  }
})
test('Fold loss stays with its legacy masks while repairs share one roof state',()=>{
  // Rollback path: with the 10F.5B cottage art off, the original history faces own the cottage.
  homesteadArt.active=false
  const s=scene(),c=s.buildings['fold.cottage'].components.roof
  s.life.homestead.reclaim=0
  c.condition=.22
  for(const v of ['homestead','coast','panorama'])assert.deepEqual(stamps(s,v),[])
  Object.assign(c,{condition:.96,repairs:1})
  for(const v of ['homestead','coast','panorama'])assert.equal(stamps(s,v).length,2)
  homesteadArt.active=true
})
test('the approved cottage art retires the old-plate history faces for the cottage and garden',()=>{
  const s=scene()
  for(const [id,b] of Object.entries(s.buildings))if(id.startsWith('fold.cot')||id==='fold.garden')for(const c of Object.values(b.components))c.condition=.1
  assert.equal(homesteadArt.active,true)
  for(const v of ['homestead','coast','panorama'])assert.deepEqual(stamps(s,v),[])
})
test('unrest closes the surveyed gate only under high strain',()=>{
  const s=scene()
  Object.assign(s.life.tournament,{era:'unrest',unrest:.25})
  assert.deepEqual(stamps(s,'tournament'),[])
  s.life.tournament.unrest=.8
  assert.equal(stamps(s,'tournament').length,2)
})
test('all registered planes have bounded, repeatable samples through every stage',()=>{
  const s=scene()
  for(const condition of [1,.7,.52,.29,.1]){
    for(const b of Object.values(s.buildings)){
      for(const c of Object.values(b.components))c.condition=condition
    }
    for(const v of ['panorama','kingdom','tournament','coast','homestead']){
      const calls=stamps(s,v)
      assert.deepEqual(calls,stamps(s,v))
      assert.ok(calls.filter(a=>a.length===8).length<=40)
    }
  }
})

// 10B architectural evolution
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {historyFaces,material} from './historical-art.mjs'
const cellsOf=calls=>calls.filter(a=>a.length===8).map(a=>a.slice(0,4).join())
const key=k=>historyCells[k].join()
function set(s,id,part,patch){Object.assign(s.buildings[id].components[part],{work:null,repairs:0,...patch})}
test('10B state selection maps each state to one registered cell or to none',()=>{
  const expect={
    gap:{weathered:undefined,neglected:undefined,damaged:'roofGap',ruined:'roofRafters',restored:'roofRepair'},
    flue:{weathered:'flueWeathered',neglected:'flueNeglected',damaged:'chimney',restored:'flueRestored'},
    rampart:{weathered:'keepWeathered',restored:'keepRestored',inherited:'keepInherited',damaged:'breach',ruined:'foliage',neglected:'lichen'},
    entry:{neglected:'doorNeglected',damaged:'brokenDoor'}}
  for(const [kind,states] of Object.entries(expect)){
    for(const [state,k] of Object.entries(states)){
      assert.equal(material(kind,state),k,kind+'.'+state)
      if(k)assert.ok(historyCells[k],k)
    }
  }
})
test('10B leaves 9F cell rectangles, the atlas bounds and protected parts untouched',()=>{
  const json=JSON.parse(readFileSync(new URL('../art/history/cells.json',import.meta.url)))
  const harvest=['ripeGrain','cutRows','produceCrates']
  for(const key of harvest){
    assert.equal(json[key].sheet,'Agricultural Reclamation Spritesheet.png')
    assert.deepEqual(json[key].cell,historyCells[key])
  }
  const legacy=Object.fromEntries(Object.entries(historyCells).filter(([k])=>!json[k].evolution&&!harvest.includes(k)))
  assert.equal(Object.keys(legacy).length,61)
  assert.equal(createHash('sha256').update(JSON.stringify(legacy)).digest('hex'),
    '5de71d1adaf0cd13e32bb65adb582cd40712d07e190ed764bf4909c3d8adc373')
  for(const [k,[x,y,w,h]] of Object.entries(historyCells))assert.ok(x>=0&&y>=0&&x+w<=768&&y+h<=1016,k)
  const evolved=Object.entries(json).filter(([,c])=>c.evolution)
  assert.equal(evolved.length,16)
  assert.ok(evolved.every(([,c])=>/^art\/evolution\/10[BC]\.webp$/.test(c.sheet)))
  for(const rows of Object.values(historyFaces)){
    assert.ok(rows.every(r=>!['banner','sails','shaft','wheel'].includes(r.part)))
    assert.ok(!rows.some(r=>r.id==='fold.cottage'&&r.kind==='gap'))
  }
})
test('roof damage is visible only from damaged, repair traces only after repair, in every view',()=>{
  const s=scene()
  for(const view of ['panorama','kingdom','tournament']){
    const rows=historyFaces[view].filter(r=>r.id==='village.one'&&r.part==='roof')
    assert.equal(rows.filter(r=>r.kind==='gap').length,1)
    const seen={}
    for(const [name,patch] of Object.entries({maintained:{condition:1},weathered:{condition:.7},neglected:{condition:.5},
        damaged:{condition:.3},ruined:{condition:.1},repaired:{condition:1,repairs:1}})){
      set(s,'village.one','roof',patch)
      seen[name]=cellsOf(stamps(s,view))
    }
    const has=(n,k)=>seen[n].some(c=>c===key(k))
    assert.ok(has('damaged','roofGap')&&!has('ruined','roofGap'))
    assert.ok(has('ruined','roofRafters')&&!has('damaged','roofRafters'))
    assert.ok(has('repaired','roofRepair'))
    for(const n of ['maintained','weathered','neglected'])assert.ok(!['roofGap','roofRafters','roofRepair'].some(k=>has(n,k)),n)
    assert.equal(new Set(Object.values(seen).map(a=>a.join('|'))).size,6)
  }
})
test('keep masonry and chimneys change state without touching crossings or the windmill',()=>{
  const s=scene()
  for(const view of ['panorama','kingdom','tournament']){
    for(const id of ['keep.tower','keep.turret','keep.curtain']){
      if(!historyFaces[view].some(r=>r.id===id&&r.part==='masonry'))continue
      set(s,id,'masonry',{condition:1,repairs:1})
      assert.ok(cellsOf(stamps(s,view)).includes(key('keepRestored')),id+view)
      set(s,id,'masonry',{condition:.3})
      assert.ok(!cellsOf(stamps(s,view)).includes(key('keepRestored')))
    }
  }
  set(s,'valley.crossing','arch',{condition:1,repairs:1})
  set(s,'valley.windmill','masonry',{condition:1,repairs:1})
  for(const view of ['panorama','kingdom'])assert.ok(!cellsOf(stamps(s,view)).some(c=>[key('keepRestored'),key('keepWeathered')].includes(c)))
  set(s,'village.two','chimney',{condition:1,repairs:1})
  for(const view of ['panorama','kingdom','tournament'])assert.ok(cellsOf(stamps(s,view)).includes(key('flueRestored')))
})
test('a loaded 10B world draws a bounded number of cells and repeats exactly',()=>{
  const s=scene()
  for(const b of Object.values(s.buildings))for(const c of Object.values(b.components))Object.assign(c,{condition:.28,work:null,repairs:0})
  for(const view of ['panorama','kingdom','tournament','coast','homestead']){
    const a=stamps(s,view)
    assert.deepEqual(a,stamps(s,view))
    assert.ok(cellsOf(a).length<=60,view)
  }
})

// 10C natural reclamation
test('10C overgrowth rises with reclamation, recedes with restoration and keeps permanent stone',()=>{
  const s=scene(),seen=r=>{s.life.kingdom.reclaim=r;return cellsOf(stamps(s,'kingdom'))}
  s.plants=[{winter:0}]
  const has=(a,k)=>a.includes(key(k))
  assert.ok(!has(seen(.15),'fallowOvergrown'))
  assert.ok(has(seen(.21),'fallowOvergrown')&&has(seen(.3),'fallowOvergrown')&&has(seen(1),'fallowOvergrown'))
  assert.ok(!has(seen(.06),'fallowOvergrown'))
  // Permanent remnant: footing and debris stay at zero reclamation, growth needs reclamation.
  s.buildings['valley.mill'].remnant=true
  assert.ok(has(seen(0),'foundationLow')&&has(seen(0),'fallen')&&!has(seen(0),'ivyMound'))
  assert.ok(has(seen(.24),'foundationLow')&&has(seen(.24),'ivyMound'))
  s.buildings['valley.mill'].remnant=false
  assert.ok(!has(seen(.24),'foundationLow')&&!has(seen(.24),'ivyMound'))
})
test('10C tilled soil follows restoration and an abandoned plough leaves with the return',()=>{
  const s=scene()
  s.plants=[{winter:0}]
  s.life.kingdom.reclaim=0
  const has=k=>cellsOf(stamps(s,'kingdom')).includes(key(k))
  s.settlements.village.generation=2
  s.settlements.village.progress=0
  assert.ok(!has('tilled'))
  s.settlements.village.progress=.6
  s.life.kingdom.farming=1
  assert.ok(has('tilled'))
  s.settlements.village.generation=1
  assert.ok(!has('tilled'))
  s.life.kingdom.era='abandonment'
  assert.ok(has('plough'))
  s.life.kingdom.era='prosperity'
  assert.ok(!has('plough'))
})
test('10C lane is grown over when neglected and reuses gravel and paving when restored',()=>{
  assert.equal(material('road','neglected'),'laneOvergrown')
  assert.equal(material('road','ruined'),'laneOvergrown')
  assert.equal(material('road','rebuilding'),'gravel')
  assert.equal(material('road','restored'),'paving')
  assert.ok(historyCells.laneOvergrown)
})
