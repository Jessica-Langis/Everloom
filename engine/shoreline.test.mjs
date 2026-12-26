import {test} from 'node:test'
import assert from 'node:assert/strict'
import {views} from './destinations.mjs'
import {travelSeconds,navigation} from './navigation.mjs'
import {shoreSeason,shorePainter} from './shoreline.mjs'
import {showsSky} from './phenomena.mjs'
import {levels} from './sound.mjs'

const at=id=>views.findIndex(v=>v.id===id)
const ocean=at('oceanShoreline'),spring=at('springShoreline')

test('both shorelines are complete destinations appended after the established ones',()=>{
  assert.deepEqual([ocean,spring],[views.length-2,views.length-1])
  assert.equal(at('sunkenSanctuary'),9)
  assert.equal(views[ocean].parent,'coast')
  assert.equal(views[spring].parent,'grove')
  assert.equal(views[at('sunkenSanctuary')].shore,'oceanShoreline')
  assert.equal(views[at('ancientSpring')].shore,'springShoreline')
  for(const i of [ocean,spring])assert.ok(!views[i].water && views[i].art && views[i].dwell>0)
  assert.ok(showsSky(views[ocean]) && !showsSky(views[spring]))
})

test('shorelines use the established transition only, reachable directly from anywhere',()=>{
  for(const i of [ocean,spring])for(const [j,other] of views.entries()){
    if(i===j)continue
    assert.equal(travelSeconds(views[i],other),other.water?6.4:3.6)
    const nav=navigation()
    nav.advance(100,i)
    nav.advance(100,i)
    const frame=nav.advance(1,j)
    assert.equal(frame.aligned,false,'no special dive or registered zoom')
    assert.equal(nav.advance(100,j),j)
  }
})

test('season names cover the year and each shoreline has its own finite sound',()=>{
  assert.deepEqual([.125,.268,.589,.839].map(shoreSeason),['spring','summer','autumn','winter'])
  for(const i of [ocean,spring])assert.ok(levels(i,12,.4,.2,.1).every(v=>Number.isFinite(v)&&v>=0&&v<1))
})

// Every draw argument, at one moment, for one weather.
function drawn(index,wind,storm,water){
  const log=[]
  const ctx=new Proxy({canvas:{width:1600,height:900}},{
    get:(o,k)=>k in o?o[k]:(o[k]=(...args)=>{log.push(...args.filter(a=>typeof a==='number'));return {addColorStop(){}}}),
    set:(o,k,v)=>{o[k]=v;return true}
  })
  globalThis.Path2D??=class{
    moveTo(){}
    ellipse(){}
  }
  const brush={
    drawImage(){},putImageData(){},fillRect(){},
    createRadialGradient(){return {addColorStop(){}}},
    getImageData(x,y,w,h){return {data:new Uint8ClampedArray(w*h*4)}}
  }
  globalThis.document??={createElement:()=>({getContext:()=>brush})}
  const art=new Proxy({},{get:()=>({width:32,height:16})})
  const site={wind,rain:0,damp:0,snow:0,mist:0}
  shorePainter(ctx,art,views)(index,{seconds:36000.5,seed:7,sky:{shade:0,amber:0,moon:0},plants:[{phase:.1}],
    environment:{sites:[site,site,site,site],weather:{storm},memory:null}})
  return log
}

test('a shift in the weather never moves water or petals already in motion',()=>{
  for(const i of [ocean,spring]){
    const a=drawn(i,.4,.2),b=drawn(i,.401,.201)
    assert.equal(a.length,b.length)
    const jump=a.reduce((most,x,n)=>Math.max(most,Math.abs(x-b[n])),0)
    assert.ok(jump<.5,views[i].id+' jumped '+jump.toFixed(2)+' units')
  }
})
