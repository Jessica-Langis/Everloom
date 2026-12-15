import {clearRoute} from './habitat.mjs'
import {excursionEngine} from './behavior.mjs'
import {visibleNight} from './night.mjs'
import {rainfall} from './rainfall.mjs'

// Both scales observe the same pasture. Tracks use fractional distance
// along the clear side of the tournament rail, never the stands or road.
const paddocks=[
  {track:[[354,228],[394,226],[443,226],[490,224]],limits:[['tents',330,180,510,222],['rail',330,231,510,245]]},
  {track:[[110,320],[157,323],[218,326],[273,324]],limits:[['stands',80,240,300,317],['fence',80,331,300,370]]}
]
function hoofPoint(site,p){
  const n=p*(site.track.length-1),i=Math.min(site.track.length-2,Math.floor(n))
  const [x,y]=site.track[i],[X,Y]=site.track[i+1]
  return {x:x+(X-x)*(n-i),y:y+(Y-y)*(n-i)}
}
const pastureOpen=paddocks.every(site=>site.track.slice(1).every((_,i)=>
  clearRoute(hoofPoint(site,i/(site.track.length-1)),hoofPoint(site,(i+1)/(site.track.length-1)),site.limits)))

export const meadowHorses=excursionEngine({
  salt:7419,interval:156,
  plan(ctx){
    ctx.add({hidden:true},5+ctx.random()*69)
    if(!pastureOpen || visibleNight(ctx.time)>.5 || rainfall(ctx.seed,ctx.time).rain>.6)return
    const coat=ctx.choose([['palomino',7],['bay',2],['chestnut',1]])
    const gait=coat==='chestnut'?'walk':ctx.choose([['walk',7],['trot',coat==='bay'?0:2],['gallop',1]])
    const duration={walk:12,trot:7,gallop:4.5}[gait]
    const social=coat==='palomino' && gait==='walk' && ctx.random()<.34
    const act={coat,gait,reverse:ctx.random()<.5,social}
    if(coat!=='palomino'||gait!=='walk')return ctx.add({...act,from:0,to:1},duration)
    // The leader waits at the forage patch while a second horse catches up.
    const stop=social?.64:.34+ctx.random()*.32
    const pause=(gait,time)=>ctx.add({...act,gait,from:stop,to:stop},time)
    ctx.add({...act,from:0,to:stop},duration*stop)
    pause('alert',2+ctx.random()*3)
    pause(ctx.choose([['graze',5],['rest',social?0:2]]),15+ctx.random()*24)
    pause('alert',2+ctx.random()*4)
    ctx.add({...act,from:stop,to:1},duration*(1-stop))
    if(social)ctx.add({...act,from:1,to:1.32},duration*.32)
  },
  pose(a,u){
    const distance=a.from+(a.to-a.from)*u
    return {distance,u}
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
export function paintHorses(c,art,s,near){
  const a=meadowHorses.sample(s.seed,s.seconds)
  if(!a)return
  function horse(follower){
    const d=a.distance-(follower?.32:0)
    if(d<=0 || d>=1)return
    const p=a.reverse?1-d:d
    const {x,y}=hoofPoint(paddocks[Number(near)],p)
    const {coat,elapsed}=a
    const light=coat==='palomino'
    const gait=follower && a.gait==='graze' && elapsed<3?'alert':a.gait
    const row=light?{walk:2,trot:3,gallop:4,graze:1,rest:5,alert:0}[gait]:Number(gait==='gallop')
    const sequence=horseCells[coat][row]
    const time=elapsed-(follower && gait==='graze'?3:0)
    const ease=Math.min(1,time/3,(a.end-s.seconds)/3)
    const beat=time+(follower?3.7:0)
    let phase=d*8*(gait==='walk'?8:gait==='trot'?7:5)
    if(gait==='rest')phase=ease*5
    if(gait==='graze')phase=ease*(4+2.8*Math.sin(beat*.53))
    if(gait==='alert')phase=3+1.9*(1-Math.cos(beat*1.25))
    const scale=(near?42:12)/(light?171:250)*(follower?.92:1)
    c.save()
    c.globalAlpha=Math.min(1,d*9,(1-d)*9)*(1-(s.sky?.night??0))
    c.translate(x,y-(follower?(near?3:1):0))
    if(a.reverse)c.scale(-1,1)
    const span=scale*(light?171:250)
    c.fillStyle='#3f260a66'
    c.beginPath()
    c.ellipse(-span*.06,0,span*.45,span*.055,-.04,0,Math.PI*2)
    c.fill()
    // Ease through the upright key pose at changes of posture.
    const transition=light && a.from===a.to?Math.min(1,ease*8):1
    blendPoses(c,phase,sequence.length,(g,i)=>{
      const [left,top,w,h]=sequence[i]
      const width=w*scale,height=h*scale*(a.from===a.to?1+.009*Math.sin(beat*2):1)
      if(transition<1){
        const [sx,sy,sw,sh]=horseCells.palomino[0][3]
        g.save()
        g.globalAlpha*=1-transition
        g.drawImage(art[coat],sx,sy,sw,sh,-sw*scale/2,-sh*scale,sw*scale,sh*scale)
        g.restore()
        g.globalAlpha*=transition
      }
      g.drawImage(art[coat],left,top,w,h,-width/2,-height,width,height)
    })
    c.restore()
  }
  if(a.social)horse(true)
  horse(false)
  c.save()
  c.clip(new Path2D(near?'M81 315L176 341L184 331L188 345L269 355L269 340H281V390H81Z':
    'M313 231L555 226V239H313Z'))
  c.drawImage(near?art.tournament:art.kingdom,0,0,800,450)
  c.restore()
}
