import {clearRoute} from './habitat.mjs'
import {excursionEngine} from './behavior.mjs'
import {visibleNight} from './night.mjs'
import {rainfall} from './rainfall.mjs'

// Both scales observe the same pasture. Tracks use fractional distance
// along the clear side of the tournament rail, never the stands or road.
// The horses have no turn painted in their own colours, so they never turn in
// sight: each track starts and ends behind painted scenery and a visit crosses
// it once. Points are evenly spaced in x to hold the walking pace.
export const paddocks=[
  {track:[[370,226],[410,226],[450,227],[490,227],[530,227],[570,226]],limits:[['tent roof',347,180,510,214],['rail',330,231,510,245]]},
  {track:[[110,297],[246,326],[382,330],[518,317],[654,301],[790,295]],limits:[['stands',80,240,300,290],['fence',80,331,300,370]]}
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
    // One direction for the whole visit; distance runs from entry to exit.
    const reverse=ctx.random()<.5
    let at=0
    function wait(gait,duration){
      ctx.add({coat,social,reverse,gait,from:at,to:at},duration)
    }
    function travel(to){
      const gait=coat==='palomino' && ctx.random()<.24?'trot':'walk'
      ctx.add({coat,social,reverse,gait,from:at,to},Math.abs(to-at)*(gait==='walk'?52:30))
      at=to
    }
    // Stops sit on open lawn, measured from the left end of the track.
    const stops=[.28+ctx.random()*.07,.52+ctx.random()*.06]
    const [first,second]=reverse?[1-stops[1],1-stops[0]]:stops
    travel(first)
    wait('alert',3+ctx.random()*5)
    if(coat==='palomino'){
      wait(social || ctx.random()<.68?'graze':'rest',24+ctx.random()*38)
      travel(second)
      wait('graze',10+ctx.random()*25)
    }
    travel(1)
  },
  pose(a,u){
    // Ease into each stop without resetting the stride at a frame boundary.
    const ramp=.12
    const q=u<ramp?u*u/(2*ramp):u>1-ramp?1-ramp-(1-u)**2/(2*ramp):u-ramp/2
    const distance=a.from+(a.to-a.from)*q/(1-ramp)
    return {distance,u,individual:'pasture-'+a.coat}
  }
})
// Both pasture scales and the director see the same delayed inland front.
export function pastureVisibility(s){
  const air=s.environment?.valley
  if(!air)return 1
  const load=Math.max(air.rain??0,air.snow??0,2*(air.storm??0),1.5*((air.wind??0)-1.05))
  const u=Math.max(0,Math.min(1,(.62-load)/.3))
  return u*u*(3-2*u)
}
export function horseInterest(s,lead=0){
  const a=meadowHorses.sample(s.seed,s.seconds+lead)
  if(!a)return 0
  return pastureVisibility(s)*(a.social?.31:a.gait==='alert'?.24:a.gait==='trot'?.23:a.gait==='rest'?.09:.15)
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
let pastureMasks
export function paintHorses(c,art,s,near,event){
  const a=meadowHorses.sample(s.seed,s.seconds)
  const visibility=pastureVisibility(s)
  if(!a||!visibility)return
  // Keep the live pavilion in front, including its moving curtains.
  // The whole canvas minus the painted things that stand in front of the route.
  pastureMasks??=[
    // Left pavilion, three banners and the right pavilion.
    'M341 244L342 230 360 218 376 215 398 229 400 244Z M401 200H409V229H401Z M497 200H509V236H497Z M533 200H545V233H533Z M546 232V220L557 208 571 206 588 218V232Z',
    // Left pavilion, barrel, banner post, then lupins and the stone gate.
    'M0 200H160V306H0Z M503 309Q518 304 533 309V347H503Z M645 200H655V266H656V305H650V266H645Z M652 320L658 313 663 298 669 292 673 288 677 302 681 292 686 283 690 290 694 271 693 250 696 200H800V375H652Z'
  ].map(hidden=>new Path2D('M0 0H800V450H0Z '+hidden))
  c.save()
  c.globalAlpha*=visibility
  c.clip(pastureMasks[Number(near)],'evenodd')
  function horse(follower){
    const d=a.distance-(follower?.08:0)
    if(d<0)return
    const site=paddocks[Number(near)]
    const alongTrack=a.reverse?1-d:d
    const {x,y}=hoofPoint(site,alongTrack)
    const {coat,elapsed}=a
    const light=coat==='palomino',moving=a.from!==a.to
    const remaining=a.end-s.seconds
    const beat=s.seconds+(follower?3.7:0)
    // Only the palomino sheet has grazing poses painted in its own colours.
    const graze=a.gait==='graze'
    const lower=graze?Math.max(0,Math.min(1,(elapsed-(follower?2.1:0))/1.35,remaining/1.25)):0
    const gait=lower>.05?'graze':moving?a.gait:a.gait==='rest'?'rest':'alert'
    const span=(near?42:12)*(follower?.92:1)
    const scale=span/(light?171:250)
    c.save()
    // Let the pasture read below the lists. Ease back to the surveyed
    // lane at the pavilion and barrel, keeping the original hoof clock.
    // Use the same pasture segment for joust contrast at both scales.
    // Only the close painting needs the existing seven-unit clearance.
    const railX=near?x:hoofPoint(paddocks[1],alongTrack).x
    const apron=Math.max(0,Math.min(1,(railX-214)/100,(542-railX)/90))
    c.translate(x,y+(near?7*apron:0)-(follower?(near?3:1):0))
    if(apron&&['joust','training','practice'].includes(event?.kind)){
      const focus=apron*Math.min(1,event.elapsed/4,(event.duration-event.elapsed)/4)
      c.filter='saturate('+(1-.34*focus)+') contrast('+(1-.22*focus)+')'
    }
    c.scale(a.reverse?-1:1,1)
    c.fillStyle='#3f260a66'
    c.beginPath()
    c.ellipse(-span*.04,0,span*.44,span*.05,-.04,0,Math.PI*2)
    c.fill()

    const row=light?{walk:2,trot:3,graze:1,rest:5,alert:0}[gait]:0
    const cells=horseCells[coat][row]
    const walked=Math.abs(x-site.track[a.reverse?site.track.length-1:0][0])
    const stride=span*(gait==='trot'?.56:.36)
    // Drive the foot cycle by distance, including acceleration and braking.
    // A short sub-frame correction keeps the loaded foot over its print.
    let phase=walked/stride*cells.length+(follower?2.35:0)
    // Bay and chestnut have only a walk strip. Hold the nearest planted
    // pose at the stop instead of jumping to cell zero and back.
    if(!moving&&light){
      if(gait==='rest')phase=Math.min(1,elapsed/3.6,remaining/3.6)*5
      else if(gait==='graze')phase=lower*(3.7+1.9*Math.sin(beat*.65))
      else phase=3+1.35*(1-Math.cos(beat*.88))
    }
    const index=Math.round(phase)
    const [left,top,w,h]=cells[index%cells.length]
    const width=moving||!light?span:w*scale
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
      const nod=.033*Math.sin(beat*1.37)+.047*ear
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
