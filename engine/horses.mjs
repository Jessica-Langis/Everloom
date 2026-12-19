import {clearRoute} from './habitat.mjs'
import {excursionEngine} from './behavior.mjs'
import {visibleNight} from './night.mjs'
import {rainfall} from './rainfall.mjs'

// Both scales observe the same pasture. Tracks use fractional distance
// along the clear side of the tournament rail, never the stands or road.
export const paddocks=[
  {track:[[362,216],[398,226],[447,227],[493,226]],limits:[['tent roof',347,180,510,214],['rail',330,231,510,245]]},
  {track:[[107,296],[164,302],[220,310],[273,319]],limits:[['stands',80,240,300,290],['fence',80,331,300,370]]}
]
export function hoofPoint(site,p){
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
export const horseCells={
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
// Detail profiles share row 62 at the hoof and 51 pixels of standing
// height. Grazing bodies span 50 pixels of the same 64-pixel cell.
export function horseDetailSize(coat,span,turn){
  const height=coat==='bay'?171/250:coat==='chestnut'?190/250:109/171
  return span*(turn?height*64/51:1.17)
}
// The small quarter views are painted in darker gold than the pasture
// sheet. Match their midtones once, retaining the alpha and hoof line.
let lightPivot
function palominoPivot(sheet){
  if(lightPivot)return lightPivot
  const tile=document.createElement('canvas')
  tile.width=320
  tile.height=64
  const g=tile.getContext('2d')
  g.filter='saturate(66%) brightness(120%)'
  g.drawImage(sheet,0,128,320,64,0,0,320,64)
  return lightPivot=tile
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
    const light=coat==='palomino',moving=a.from!==a.to
    const remaining=a.end-s.seconds
    const beat=s.seconds+(follower?3.7:0)
    // The same plan and fractional track are used at both resolutions.
    // Each partner pivots in place before the return leg.
    const pivot=a.gait==='turn'?Math.max(0,Math.min(1,(a.u-(follower?.17:0))/.83)):0
    const turn=Math.min(pivot,1-pivot)*2
    const arc=turn*turn*(3-2*turn)
    const turned=a.reverse || pivot>.5
    const graze=a.gait==='graze' || (!light && a.gait==='alert' && a.end-a.start>5)
    const lower=graze?Math.max(0,Math.min(1,(elapsed-(follower?2.1:0))/1.35,remaining/1.25)):0
    const gait=lower>.05?'graze':moving?a.gait:a.gait==='rest'?'rest':'alert'
    const span=(near?42:12)*(follower?.92:1)
    const scale=span/(light?171:250)
    c.save()
    c.translate(x,y-(follower?(near?3:1):0))
    c.scale(turned?-1:1,1)
    c.fillStyle='#3f260a66'
    c.beginPath()
    c.ellipse(-span*.04,0,span*(.44-.22*arc),span*.05,-.04,0,Math.PI*2)
    c.fill()

    if(arc>0 || (!light && lower>0)){
      const row=light?2:coat==='bay'?0:1
      const size=light?scale*131*64/51:horseDetailSize(coat,span,arc>0)
      const sheet=light?palominoPivot(art.details):art.details
      const detail=(g,j)=>g.drawImage(sheet,j*64,light?0:row*64,64,64,-size/2,-size*62/64,size,size)
      // Ease through the registered profile before the narrower quarter
      // views. Only the frontal pose is mirrored across the midpoint.
      const mix=arc>0?Math.min(5,5.25*arc):lower
      if(mix<1){
        const [sx,sy,sw,sh]=horseCells[coat][0][0]
        blendPoses(c,mix,2,(g,j)=>{
          if(j)detail(g,arc>0?0:5)
          else g.drawImage(art[coat],sx,sy,sw,sh,-sw*scale/2,-sh*scale,sw*scale,sh*scale)
        })
      }else{
        const frame=arc>0?mix-1:5.5+.5*Math.sin(beat*1.15)
        if(light && frame===4){
          // Hold the frontal stance while handing off the heading.
          blendPoses(c,Math.min(1,.5+Math.abs(pivot-.5)*8),2,(g,j)=>{
            if(!j)g.scale(-1,1)
            detail(g,4)
          })
        }else blendPoses(c,frame,light?5:7,detail)
      }
      c.restore()
      return
    }

    const row=light?{walk:2,trot:3,graze:1,rest:5,alert:0}[gait]:0
    const cells=horseCells[coat][row]
    // Measure the actual painted rail, including its unequal segments.
    const run=near?166:131
    const trackX=Math.max(0,Math.min(run,x-paddocks[Number(near)].track[0][0]))
    const stride=run*(follower?.92:1)/(gait==='trot'?7:11)
    // Drive the foot cycle by distance, including acceleration and braking.
    // A short sub-frame correction keeps the loaded foot over its print.
    let phase=(turned?run-trackX:trackX)/stride*cells.length+(follower?2.35:0)
    if(!moving){
      if(gait==='rest')phase=Math.min(1,elapsed/3.6,remaining/3.6)*5
      else if(gait==='graze' && light)phase=lower*(3.7+1.9*Math.sin(beat*.65))
      else phase=light?3+1.35*(1-Math.cos(beat*.88)):0
    }
    const index=Math.round(phase)
    const [left,top,w,h]=cells[index%cells.length]
    const width=moving?span:w*scale
    const stature=light?(gait==='trot'?106:109):coat==='bay'?171:190
    const height=moving?scale*stature:h*scale*(1+.006*Math.sin(beat*2))
    const image=art[coat]
    if(moving){
      // Both adjacent poses land on the same print during the dissolve.
      const base=Math.floor(phase),f=phase-base
      const mix=Math.min(1,Math.max(0,(f-.32)/.36))
      blendPoses(c,base+mix,cells.length,(g,j)=>{
        const [sx,sy,sw,sh]=cells[j]
        const hoof=((j===base%cells.length?0:1)-f)*stride/cells.length
        const legs=.32*height
        g.save()
        g.drawImage(image,sx,sy,sw,sh*.68,-width/2,-height,width,height-legs+.05)
        g.translate(0,-legs)
        g.transform(1,0,hoof/legs,1,0,0)
        g.drawImage(image,sx,sy+sh*.68,sw,sh*.32,-width/2,0,width,legs)
        g.restore()
      })
    }else if(gait==='rest'){
      c.drawImage(image,left,top,w,h,-width/2,-height,width,height)
    }else{
      // Pin the middle and legs. Deflections grow out from the dock and poll.
      const flick=Math.max(0,Math.cos(beat*.91))**8*Math.sin(beat*6)
      const ear=Math.max(0,Math.sin(beat*1.17))**12*Math.sin(beat*11)
      const nod=.033*Math.sin(beat*1.37)+.047*ear+(!light?.57*lower:0)
      c.drawImage(image,left+w*.14,top,w*.62,h,-width*.36,-height,width*.62+.04,height)
      c.save()
      c.translate(-width*.36,0)
      c.transform(1,.19*flick,0,1,0,0)
      c.drawImage(image,left,top,w*.14,h,-width*.14,-height,width*.14+.04,height)
      c.restore()
      c.translate(width*.26,0)
      c.transform(1,nod,0,1,0,0)
      c.drawImage(image,left+w*.76,top,w*.24,h,0,-height,width*.24,height)
    }
    c.restore()
  }
  if(a.social)horse(true)
  horse(false)
  c.restore()
}
