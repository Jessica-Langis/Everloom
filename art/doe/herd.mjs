import {excursionEngine} from '../../engine/behavior.mjs'
import {rainfall} from '../../engine/rainfall.mjs'
import {deerPainter} from './paint.mjs'

// Survey in native 1920 x 1080 tapestry coordinates. The path runs
// between the heather and the lower outcrop, behind the oak at its foot.
export const hillHerd=excursionEngine({
  salt:271493,interval:480,
  plan(ctx){
    if(ctx.random()>.44)return
    const delay=15+ctx.random()*326
    if(rainfall(ctx.seed,ctx.time+delay).rain>.55)return
    ctx.add({hidden:true},delay)
    const sign=ctx.random()<.5?1:-1
    const speed=10.5+ctx.random()*3
    const count=3+Math.floor(ctx.random()*4)
    const members=[]
    let lag=0
    for(let i=0;i<count;i++){
      const size=(i && ctx.random()<.23 ? .78 : 1)*(.19+.03*ctx.random())
      members.push({lag,size,lane:ctx.random()*19-9,phase:ctx.random()*6})
      lag+=30+ctx.random()*25
    }
    ctx.add({members,sign,speed},(640+lag)/speed)
  },
  pose(a,u){
    const travel=u*(a.end-a.start)*a.speed
    const herd=[]
    for(const [index,m] of a.members.entries()){
      const d=travel-m.lag
      if(d<0 || d>640)continue
      const {x,y}=herdGround(a.sign,d,m)
      herd.push({index,x,y,size:m.size,distance:(d+3*Math.sin(m.phase+d/37))/m.size+10})
    }
    return {herd:herd.sort((a,b)=>a.y-b.y)}
  }
})

// Ground contact of a member d units along the hillside path (tapestry
// 1920 x 1080). Shared by the pose above and ecological tracks.
export function herdGround(sign,d,m){
  const x=(sign>0?1260:1900)+sign*(d+3*Math.sin(m.phase+d/37))
  const y=568-(x-1400)*.247+24*Math.exp(-(((x-1700)/106)**2))+m.lane+2*Math.sin(x/34)
  return {x,y}
}

// Drawn size of a member relative to its surveyed size. Raised from 1.2 so the
// hillside deer read at Whole Tapestry distance; paths and speeds are unchanged.
export const herdScale=2.4

export function herdPainter(atlas,scale=herdScale){
  let paint
  // Resolve the articulated legs and coat together before reducing them
  // to a few woven pixels. Reuse this scratch surface across the group.
  const tile=document.createElement('canvas')
  tile.width=132
  tile.height=112
  const g=tile.getContext('2d')
  g.translate(55,104)
  // One gait spans 48 local units. Quantization is under 0.12 display
  // pixels. Cache on demand so a quiet hillside does no articulation work.
  const frames=[]
  function strideFrame(distance){
    const index=Math.round(distance)%48
    if(frames[index])return frames[index]
    g.clearRect(-55,-104,132,112)
    paint(g,{kind:'walk',x:0,y:0,from:-index,phase:0,u:.5,start:0,end:1})
    g.globalCompositeOperation='source-atop'
    g.fillStyle='#2a1407a6'
    g.fillRect(-55,-104,132,112)
    g.globalCompositeOperation='source-over'
    const frame=document.createElement('canvas')
    frame.width=100
    frame.height=84
    const small=frame.getContext('2d')
    small.imageSmoothingQuality='high'
    small.drawImage(tile,0,0,100,84)
    frames[index]=frame
    return frame
  }
  const clearing=new Path2D('M1200 400H1900V650H1460L1448 630 1434 633 1429 610 1410 615 1406 598 1382 602 1373 582 1354 587 1343 566 1329 570 1310 558 1292 559 1287 550 1273 560 1256 554 1248 565H1200Z')
  return (c,scene)=>{
    const passage=hillHerd.sample(scene.seed,scene.seconds)
    if(!passage?.herd.length)return
    paint??=deerPainter(atlas,null,'doe')
    c.save()
    c.scale(1/2.4,1/2.4)
    c.clip(clearing)
    c.imageSmoothingEnabled=true
    for(const {index,x,y,size,distance} of passage.herd){
      // Preserve the legacy plan for tracks. Use stable identities so a
      // fifth member never appears when a leader exits the clearing.
      if(index>=4)continue
      c.save()
      c.translate(x,y)
      c.scale(passage.sign*size*scale,size*scale)
      // Slow the stride by the same factor so larger hooves do not slide.
      c.drawImage(strideFrame(distance/scale),-55,-104,132,112)
      c.restore()
    }
    c.restore()
  }
}
