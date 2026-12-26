import {test} from 'node:test'
import assert from 'node:assert/strict'
import {views} from './destinations.mjs'
import {shoreSeason,shorePainter,shorelineViews} from './shoreline.mjs'
import {showsSky} from './phenomena.mjs'

// Shelved: the painter is kept and checked, but no route reaches these scenes.
const shelved=[...views,...shorelineViews()]
const at=id=>shelved.findIndex(v=>v.id===id)
const ocean=at('oceanShoreline'),spring=at('springShoreline')

test('the shorelines are out of the rotation and every kept scene keeps its position',()=>{
  assert.ok(views.every(v=>!v.shoreline))
  assert.equal(views.findIndex(v=>v.id==='sunkenSanctuary'),9)
  assert.equal(views.length,10)
  for(const i of [ocean,spring])assert.ok(showsSky(shelved[i])===(i===ocean))
})

test('season names cover the year',()=>{
  assert.deepEqual([.125,.268,.589,.839].map(shoreSeason),['spring','summer','autumn','winter'])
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
  shorePainter(ctx,art,shelved)(index,{seconds:36000.5,seed:7,sky:{shade:0,amber:0,moon:0},plants:[{phase:.1}],
    environment:{sites:[site,site,site,site],weather:{storm},memory:null}})
  return log
}

test('a shift in the weather never moves water or petals already in motion',()=>{
  for(const i of [ocean,spring]){
    const a=drawn(i,.4,.2),b=drawn(i,.401,.201)
    assert.equal(a.length,b.length)
    const jump=a.reduce((most,x,n)=>Math.max(most,Math.abs(x-b[n])),0)
    assert.ok(jump<.5,shelved[i].id+' jumped '+jump.toFixed(2)+' units')
  }
})
