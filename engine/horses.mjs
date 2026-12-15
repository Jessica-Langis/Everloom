import {excursionEngine} from './behavior.mjs'
import {visibleNight} from './night.mjs'
import {rainfall} from './rainfall.mjs'

// Both scales observe the same pasture. Tracks use fractional distance
// along the clear side of the tournament rail, never the stands or road.
export const meadowHorses=excursionEngine({
  salt:7419,interval:156,
  plan(ctx){
    ctx.add({hidden:true},5+ctx.random()*69)
    if(visibleNight(ctx.time)>.5 || rainfall(ctx.seed,ctx.time).rain>.6)return
    const coat=ctx.choose([['palomino',5],['bay',3],['chestnut',2]])
    const gait=coat==='chestnut'?'walk':ctx.choose([['walk',7],['trot',2],['gallop',1]])
    const duration={walk:12,trot:7,gallop:4.5}[gait]
    const pause=coat==='palomino' && gait==='walk'
    const reverse=ctx.random()<.5
    const act={coat,gait,reverse}
    if(!pause)return ctx.add({...act,from:0,to:1},duration)
    ctx.add({...act,from:0,to:.5},duration/2)
    ctx.add({...act,gait:ctx.choose([['graze',5],['rest',2],['pair',2]]),from:.5,to:.5},17+ctx.random()*27)
    ctx.add({...act,from:.5,to:1},duration/2)
  },
  pose(a,u){
    const distance=a.from+(a.to-a.from)*u
    return {distance,position:a.reverse?1-distance:distance,u}
  }
})
export function horseInterest(s,lead=0){
  const horse=meadowHorses.sample(s.seed,s.seconds+lead)
  return horse?(horse.distance<.2?.21:.14):0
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
  const {coat,gait,position:p,distance,elapsed}=a
  const light=coat==='palomino'
  const still=a.from===a.to
  const row=light?{walk:2,trot:3,gallop:4,graze:1,rest:5,pair:6}[gait]:
    Number(gait==='gallop')
  const sequence=horseCells[coat][row]
  const ease=Math.min(1,elapsed/3,(a.end-a.start-elapsed)/3)
  let frame=Math.floor(distance*8*4.2)%8
  if(gait==='rest')frame=Math.floor(ease*7)
  if(gait==='graze')frame=Math.round(ease*(4+2.8*Math.sin(elapsed*.53)))
  if(gait==='pair')frame=Math.round(1.5+1.47*Math.sin(elapsed*.49))
  const [left,top,w,h]=sequence[frame]
  const x=near?110+163*p:354+136*p,y=near?328-4*p:228-4*p
  const scale=(near?42:12)/(light?171:250)
  const width=w*scale,height=h*scale*(still?1+.009*Math.sin(elapsed*2):1)
  c.save()
  c.globalAlpha=Math.min(1,distance*9,(1-distance)*9)*(1-(s.sky?.night??0))
  c.translate(x,y)
  if(a.reverse)c.scale(-1,1)
  c.fillStyle='#3f260a66'
  c.beginPath()
  c.ellipse(-width*.06,0,width*.45,width*.055,-.04,0,Math.PI*2)
  c.fill()
  c.drawImage(art[coat],left,top,w,h,-width/2,-height,width,height)
  c.restore()
  c.save()
  c.clip(new Path2D(near?'M81 315L176 341L184 331L188 345L269 355L269 340H281V390H81Z':
    'M313 231L555 226V239H313Z'))
  c.drawImage(near?art.tournament:art.kingdom,0,0,800,450)
  c.restore()
}
