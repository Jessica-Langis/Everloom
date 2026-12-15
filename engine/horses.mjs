import {clearRoute} from './habitat.mjs'
import {excursionEngine} from './behavior.mjs'
import {visibleNight} from './night.mjs'
import {rainfall} from './rainfall.mjs'

// Both scales observe the same pasture. Tracks use fractional distance
// along the clear side of the tournament rail, never the stands or road.
const paddocks=[
  {track:[[362,216],[398,226],[447,227],[493,226]],limits:[['tent roof',347,180,510,214],['rail',330,231,510,245]]},
  {track:[[107,296],[164,302],[220,310],[273,319]],limits:[['stands',80,240,300,290],['fence',80,331,300,370]]}
]
function hoofPoint(site,p){
  const n=p*(site.track.length-1),i=Math.min(site.track.length-2,Math.floor(n))
  const [x,y]=site.track[i],[X,Y]=site.track[i+1]
  return {x:x+(X-x)*(n-i),y:y+(Y-y)*(n-i)}
}
const pastureOpen=paddocks.every(site=>site.track.slice(1).every((_,i)=>
  clearRoute(hoofPoint(site,i/(site.track.length-1)),hoofPoint(site,(i+1)/(site.track.length-1)),site.limits)))

export const meadowHorses=excursionEngine({
  salt:7419,interval:260,
  plan(ctx){
    ctx.add({hidden:true},6+ctx.random()*66)
    if(!pastureOpen || visibleNight(ctx.time)>.5 || rainfall(ctx.seed,Math.max(0,ctx.time-18)).rain>.6)return
    const coat=ctx.choose([['palomino',7],['bay',2],['chestnut',1]])
    const social=coat==='palomino' && ctx.random()<.34
    let at=0,reverse=false
    function wait(gait,duration){
      ctx.add({coat,social,reverse,gait,from:at,to:at},duration)
    }
    function travel(to){
      const gait=coat==='palomino' && ctx.random()<.24?'trot':'walk'
      ctx.add({coat,social,reverse,gait,from:at,to},Math.abs(to-at)*(gait==='walk'?12.8:7.5))
      at=to
    }
    travel((social?.68:.46)+ctx.random()*.14)
    wait('alert',3+ctx.random()*5)
    if(coat==='palomino'){
      wait(social || ctx.random()<.68?'graze':'rest',24+ctx.random()*38)
      travel(.87+ctx.random()*.12)
      wait('graze',10+ctx.random()*25)
    }
    wait('turn',1.8)
    reverse=true
    if(coat==='palomino'){
      travel(social?.67:.51)
      wait('alert',4+ctx.random()*9)
    }
    travel(0)
  },
  pose(a,u){
    // Ease into each stop without resetting the stride at a frame boundary.
    const ramp=.12
    const q=u<ramp?u*u/(2*ramp):u>1-ramp?1-ramp-(1-u)**2/(2*ramp):u-ramp/2
    const distance=a.from+(a.to-a.from)*q/(1-ramp)
    return {distance,u,individual:'pasture-'+a.coat}
  }
})
export function horseInterest(s,lead=0){
  const a=meadowHorses.sample(s.seed,s.seconds+lead)
  if(!a)return 0
  return a.social?.31:a.gait==='alert'?.24:a.gait==='trot'?.23:a.gait==='rest'?.09:.15
}

// Mix transparent poses in a reusable small premultiplied-alpha buffer.
let poseSurface
export function blendPoses(c,phase,count,draw){
  if(!poseSurface){
    const canvas=document.createElement('canvas')
    canvas.width=256
    canvas.height=192
    poseSurface=canvas.getContext('2d')
  }
  const g=poseSurface,i=Math.floor(phase),f=phase-i
  g.clearRect(0,0,256,192)
  g.save()
  g.translate(128,192)
  g.scale(3,3)
  g.globalCompositeOperation='lighter'
  g.globalAlpha=1-f
  draw(g,i%count)
  if(f){g.globalAlpha=f;draw(g,(i+1)%count)}
  g.restore()
  c.drawImage(g.canvas,-128/3,-64,256/3,64)
}

// Surveyed opaque bounds, in native sheet pixels. Foot line is the lower edge.
const horseCells={
  bay:[
    [[22,129,245,171],[292,129,245,171],[564,128,243,172],[833,127,245,172],[1104,127,246,172],[1375,127,244,172],[1645,127,245,172],[1915,128,245,171]],
    [[12,485,253,169],[281,483,255,169],[552,480,255,168],[820,481,258,160],[1093,477,255,158],[1364,481,257,158],[1635,485,255,168],[1908,487,252,167]],
  ],
  chestnut:[
    [[18,101,255,190],[291,101,253,190],[561,101,254,190],[830,101,256,190],[1100,101,257,190],[1372,101,257,190],[1639,101,261,190],[1900,101,270,190]],
  ],
  palomino:[
    [[26,10,166,131],[192,10,192,131],[384,10,191,131],[600,9,163,131],[793,9,163,131],[985,9,162,131],[1177,10,159,130],[1369,9,156,131]],
    [[18,172,164,119],[207,189,154,100],[398,192,157,96],[589,192,155,98],[782,194,154,96],[976,194,150,97],[1167,192,150,96],[1359,182,152,106]],
    [[17,317,174,110],[207,319,173,108],[398,321,174,107],[597,319,166,108],[783,319,171,108],[976,318,172,109],[1169,316,170,110],[1357,317,174,109]],
    [[16,450,173,107],[204,450,179,106],[398,450,177,104],[592,450,176,104],[768,450,192,106],[960,448,191,108],[1169,447,174,107],[1358,446,170,108]],
    [[13,584,179,104],[204,583,180,105],[384,582,192,105],[576,582,192,103],[768,583,192,96],[960,583,192,102],[1152,585,192,102],[1344,594,184,97]],
    [[26,706,156,120],[216,722,151,103],[399,732,159,94],[589,748,157,74],[780,755,161,69],[976,768,163,56],[1167,751,149,73],[1357,744,154,81]],
    [[335,869,286,130],[641,871,276,128],[938,868,278,131],[1238,867,280,132]],
  ],
}
let pastureMasks
export function paintHorses(c,art,s,near){
  const a=meadowHorses.sample(s.seed,s.seconds)
  if(!a)return
  // Keep the live pavilion in front, including its moving curtains.
  pastureMasks??=[
    new Path2D('M390 194H523V231L391 229L385 222Z'),
    new Path2D('M160 256H306V328L185 324L163 308L157 300L158 280Z')
  ]
  c.save()
  c.clip(pastureMasks[Number(near)])
  function horse(follower){
    const d=a.distance-(follower?.32:0)
    if(d<0)return
    const p=d
    const {x,y}=hoofPoint(paddocks[Number(near)],p)
    const {coat,elapsed}=a
    const light=coat==='palomino'
    const gait=a.gait==='turn'?'alert':follower && a.gait==='graze' && elapsed<3?'alert':a.gait
    const row=light?{walk:2,trot:3,gallop:4,graze:1,rest:5,alert:0}[gait]:Number(gait==='gallop')
    const sequence=horseCells[coat][row]
    const time=elapsed-(follower && gait==='graze'?3:0)
    const ease=Math.min(1,time/3,(a.end-s.seconds)/3)
    const beat=time+(follower?3.7:0)
    // Both scales share stride distance. Keep the continuous hoof path
    // independent of the authored eight poses, with no double-exposed legs.
    const cycles=gait==='trot'?7:11
    let phase=(a.reverse?1-d:d)*cycles*8
    if(gait==='rest')phase=ease*5
    if(gait==='graze')phase=ease*(4+2.8*Math.sin(beat*.53))
    if(gait==='alert')phase=light?3+1.9*(1-Math.cos(beat*1.25)):0
    const scale=(near?42:12)/(light?171:250)*(follower?.92:1)
    c.save()
    c.translate(x,y-(follower?(near?3:1):0))
    const turn=a.gait==='turn'?Math.max(0,Math.min(1,(a.u-(follower?.24:0))/.76)):0
    c.scale((a.reverse || turn>.5?-1:1)*(1-.42*Math.sin(Math.PI*turn)),1)
    const span=scale*(light?171:250)
    c.fillStyle='#3f260a66'
    c.beginPath()
    c.ellipse(-span*.06,0,span*.45,span*.055,-.04,0,Math.PI*2)
    c.fill()
    const [left,top,w,h]=sequence[Math.round(phase)%sequence.length]
    const moving=a.from!==a.to
    const width=moving?span:w*scale
    const stature=light?(gait==='trot'?106:109):coat==='bay'?171:190
    const height=moving?scale*stature:h*scale*(1+.009*Math.sin(beat*2))
    c.drawImage(art[coat],left,top,w,h,-width/2,-height,width,height)
    c.restore()
  }
  if(a.social)horse(true)
  horse(false)
  c.restore()
}
