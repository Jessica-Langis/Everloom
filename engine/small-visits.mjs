import {excursionEngine} from './behavior.mjs'
import {visibleNight} from './night.mjs'
import {rainfall} from './rainfall.mjs'
import {rampCoast} from './heron.mjs'
import {oakNest,songbirdRoute} from '../art/bird/visit.mjs'
import {songbirdPainter,groveBirdLight} from '../art/bird/paint.mjs'
import {butterfly} from '../art/grove/pool.mjs'
import {red} from '../art/animals/visitors.mjs'
import {meadow} from './meadow.mjs'

// One opportunity per site. Hidden portions are part of the visit, so
// entering a view late cannot restart a landing or evict a resident.
const detailRoutes={
  coast:['kingfisher','crab'],grove:['gray','kingfisher'],
  homestead:['gray','butterfly'],kingdom:['kingfisher'],panorama:['butterfly'],
  tournament:['butterfly']
}
// Existing visit slots carry short passes at local scale. Keep the lists
// and castle clear. The Tournament visit stays in the left flower verge.
const detailFlights={
  coast:[1,5,82,122,15],homestead:[4,5,170,107,17],kingdom:[5,4,320,346,10]
}
export const smallVisits={}
for(const [i,[place,options]] of Object.entries(detailRoutes).entries()){
  smallVisits[place]=excursionEngine({
    salt:84711+i,interval:132,
    plan(ctx){
      ctx.add({hidden:true},6+ctx.random()*91)
      const roll=ctx.random()
      if(roll>.91 || visibleNight(ctx.time)>.04 || rainfall(ctx.seed,ctx.time).rain>.37)return
      const extra=roll>.74
      if(extra&&!detailFlights[place]&&place!=='grove')return
      const kind=extra?(place==='grove'?'butterfly':'pass'):options[Math.floor(ctx.random()*options.length)]
      if(kind==='gray' && place==='grove'){
        for(const dt of [0,5,10])if(red.sample(ctx.seed,ctx.time+dt))return
      }
      // Butterflies wait for spring as well as leaving with autumn.
      if(kind==='butterfly'){
        const season=meadow(ctx.seed,ctx.time).phase
        if(season>.8 || season<.1)return
      }
      ctx.add({kind,reverse:kind==='pass'&&ctx.random()<.5},kind==='kingfisher'?6:kind==='crab'?23:10)
    },
    pose(a,u){return {u}}
  })
}
export const groveChickadee=songbirdRoute('hollow','chickadee',9237,[
  {points:[[268,44],[282,42],[297,40]],weight:()=>1}
])
// Choose the portrait once per existing flight block. The nest and all
// landing points remain on their original calendars and plates.
export const groveBrood={
  sample(seed,t){
    const bird=groveChickadee.sample(seed,t)
    if(!bird)return bird
    const block=Math.floor(t/groveChickadee.interval)
    const start=block*groveChickadee.interval
    const age=(start-oakNest(seed,start).launch)/86400
    if(age<0||age>=4||(block+seed)%3!==0)return bird
    // The juvenile sheet has no adult preen or seed cells. Keep its
    // resting and crouching poses through those stationary beats.
    const frame=bird.frame===10?11:bird.frame===9?2:bird.frame
    return {...bird,frame,young:true,scale:bird.scale*(.86+.035*age)}
  }
}
const streamPass={coast:[127,263,12],grove:[549,296,17],kingdom:[385,324,11]}
export function smallVisitorPainter(art){
  const chick=songbirdPainter(art.chickadee,groveBrood,groveBirdLight,art.juvenileChickadee)
  const roots={
    homestead:new Path2D('M60 263L98 263L185 300L166 317L78 303Z'),
    grove:new Path2D('M180 279L335 320L345 345L184 312Z'),
    coast:new Path2D('M82 299L133 293L126 313L87 318Z')
  }
  const flowerSites=[385,631,949]
  return (c,s,place)=>{
    // Separate visits at the cabin verge and the two flower patches.
    // Keep the same weather and season checks as the original route.
    if(place==='panorama'){
      for(const x of flowerSites){
        const visit=smallVisits.panorama.sample(x===631?s.seed:(s.seed^x)>>>0,s.seconds)
        if(!visit || rainfall(s.seed,visit.start).rain>.37)continue
        c.save()
        c.translate(x-631,x===385?-42:0)
        paintVisit(c,s,place,visit)
        c.restore()
      }
      return
    }
    paintVisit(c,s,place,smallVisits[place]?.sample(s.seed,s.seconds))
  }
  function paintVisit(c,s,place,a){
    if(place==='grove')chick(c,s)
    if(!a)return
    const {kind,u,elapsed}=a
    c.save()
    if(kind==='pass'){
      const [row,n,from,to,w]=detailFlights[place]
      const p=a.reverse?1-u:u
      const y=from+(to-from)*p-28*Math.sin(Math.PI*p)+3*Math.sin(3*elapsed)
      const frame=Math.floor(elapsed*(row===1?5:10))%n
      c.translate(-30+860*p,y)
      if(a.reverse)c.scale(-1,1)
      c.drawImage(art.flight,frame*64,row*48,64,48,-w/2,-w*.375,w,w*.75)
    }else if(kind==='butterfly'){
      const airborne=1-rampCoast((u-.25)/.16)*rampCoast((.75-u)/.16)
      const yard=place==='homestead'
      const x=(yard?300:place==='tournament'?101:place==='grove'?565:631)+airborne*(135*(u-.5)+9*Math.sin(elapsed*3))
      const y=(yard?365:place==='tournament'?404:place==='grove'?351:389)+airborne*(12*Math.sin(elapsed*4)-35+400*(2*u-1)**6)
      const fold=airborne*Math.abs(Math.cos(20*elapsed))+.25*(1-airborne)
      butterfly(c,art.pool,x,y,yard?15:9,.4,.18+.8*fold)
    }else if(kind==='kingfisher'){
      const [x,y,w]=streamPass[place]
      const p=2*u-1
      // Smooth the incoming and outgoing velocities through the skim.
      const dx=445+(405-x)*Math.tanh(2*p)/Math.tanh(2)
      const skim=Math.exp(-p*p*64)
      const frame=[1,2,3,4,5,4,3,2][Math.floor(elapsed*11)%8]
      const px=x+dx*p,py=y-39-37*p*p+34*skim
      if(place==='grove')groveBirdLight(c,s,px,py)
      c.translate(px,py)
      c.drawImage(art.visiting,64*frame,448,64,64,-w,-w,w*2,w*2)
      if(p>0 && p<.4){
        c.restore()
        c.save()
        c.globalAlpha=(.4-p)*1.4
        c.strokeStyle='#d9eccd'
        c.lineWidth=.54
        c.beginPath()
        c.ellipse(x,y,2+26*p,.5+5*p,0,0,Math.PI*2)
        c.stroke()
      }
    }else if(kind==='gray'||kind==='crab'){
      const crab=kind==='crab',grove=place==='grove'
      c.clip(roots[place])
      const f=rampCoast(u/.33)*.53+.47*rampCoast((u-.63)/.37)
      const d=f*(crab?80:grove?148:165)
      const x=(crab?66:grove?184:27)+d
      const rest=u>.33 && u<.63
      const y=crab?310-d*.072:grove?286+.27*d:274+.196*d
      c.translate(x,y)
      if(crab){
        const frame=Math.floor(d*.72)%5
        c.drawImage(art.shoreCrab,78*frame,0,78,51,-4,-5,8,5.2)
      }else{
        const frame=rest?0:1+Math.floor(d/4)%4
        const width=grove?28:33
        c.translate(0,rest?-.6*Math.sin(elapsed*6):-3*Math.sin(Math.PI*(d/16%1)))
        c.drawImage(art.visiting,frame*64,512,64,64,-width/2,-width*62/64,width,width)
      }
    }
    c.restore()
  }
}
