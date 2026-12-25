// 10H refinement guards. Painted results are checked by eye; these hold the
// facts that code can prove.
import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {artwork} from './artwork.mjs'
import {views} from './destinations.mjs'
import {habitats} from './panorama-life.mjs'
import {herdScale} from '../art/doe/herd.mjs'

const here=new URL('.',import.meta.url)

test('refined artwork stays registered and present',()=>{
  for(const id of ['panorama','whole','wholeSeasons','ancientSpring','wheelWood','verge','vergeSpring','vergeAutumn','vergeWinter'])
    assert.ok(existsSync(new URL(artwork[id],here)),id)
})

test('hillside deer stay within the approved enlargement of their old 1.2 scale',()=>{
  assert.ok(herdScale/1.2>=1.5 && herdScale/1.2<=2)
})

test('the east-shore route stays on the bank below the waterline',()=>{
  const route=habitats.find(h=>h.id==='east-shore').route
  for(const [x,y] of route)assert.ok(y>=365 && x>=990 && x<=1085)
})

test('the Sanctuary dolphin swims a full cycle and large visitors stay behind the ruins',()=>{
  const {schools}=views.find(v=>v.id==='sunkenSanctuary').water
  const all=schools.flatMap(s=>[s,...s.alternates??[]])
  const dolphin=all.find(s=>s.sheet==='dolphin')
  assert.equal(dolphin.frames.length,12)
  assert.ok(dolphin.glide&&dolphin.behind&&dolphin.haze<1)
  assert.deepEqual([dolphin.arc.rise[0],dolphin.arc.dive[0]],[12*256,13*256],'rise and dive poses follow the cycle')
  assert.equal(artwork.dolphin,'../art/depths/dolphin.webp')
  for(const s of all)if(s.sheet==='turtle'||s.size>60&&s.sheet==='visiting')assert.ok(s.behind,s.sheet)
  // One slot carries both rare sights, so they cannot happen together.
  const rare=schools.filter(s=>s.alternates?.some(a=>a.shimmer))
  assert.equal(rare.length,1)
  assert.ok(rare[0].alternates.some(a=>a.flash))
})

test('rare sights are deterministic and uncommon',()=>{
  const {life}=views.find(v=>v.id==='sunkenSanctuary').water.schools.at(-1)
  let visible=0
  for(let t=0;t<200000;t+=5){
    const a=life.sample(11,t)
    assert.deepEqual(life.sample(11,t),a)
    if(a)visible++
  }
  assert.ok(visible>0 && visible/40000<.08)
})

test('the retired ridge stones have no code references',()=>{
  for(const name of ['destinations.mjs','continuity.mjs','traces.mjs','settlements.mjs'])
    assert.doesNotMatch(readFileSync(new URL(name,here),'utf8'),/standing.?stone/i)
})

test('coast planting stays on the plate, inside its atlas, and rooted while it sways',async()=>{
  const {coastPlanting,plantingPainter}=await import('./planting.mjs')
  assert.equal(artwork.coastPlanting,'../art/sharp/coastPlanting.webp')
  for(const [cell,x,y,h,stiff] of coastPlanting){
    assert.ok(cell>=0&&cell<10&&x>0&&x<1672&&y>0&&y<=941&&h>0&&stiff>=0&&stiff<=1)
  }
  const fake=()=>({clearRect(){},drawImage(){},fillRect(){},getImageData:()=>({data:[90,100,60,255]})})
  globalThis.document={createElement:()=>{
    const canvas={getContext:()=>({...fake(),canvas})}
    return canvas
  }}
  const paint=plantingPainter({})
  for(const seconds of [0,3.7,900]){
    const draws=[]
    paint({save(){},restore(){},scale(){},drawImage:(...a)=>draws.push(a)},{width:1672,height:941},{seconds},0)
    assert.equal(draws.length,coastPlanting.length*6)
    // The lowest band of each clump barely moves; its top may.
    coastPlanting.forEach(([,x,,h],i)=>{
      const base=draws[i*6+5],w=base[7]
      assert.ok(Math.abs(base[5]-(x-w/2))<h*.01)
    })
  }
  delete globalThis.document
})
