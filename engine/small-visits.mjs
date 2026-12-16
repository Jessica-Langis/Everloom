import {excursionEngine} from './behavior.mjs'
import {visibleNight} from './night.mjs'
import {rainfall} from './rainfall.mjs'
import {rampCoast} from './heron.mjs'
import {songbirdRoute} from '../art/bird/visit.mjs'
import {songbirdPainter} from '../art/bird/paint.mjs'
import {butterfly} from '../art/grove/pool.mjs'
import {red} from '../art/animals/visitors.mjs'
import {meadow} from './meadow.mjs'

// One opportunity per site. Hidden portions are part of the visit, so
// entering a view late cannot restart a landing or evict a resident.
const detailRoutes={
  coast:['kingfisher','crab'],grove:['gray','kingfisher'],
  homestead:['gray','butterfly'],kingdom:['kingfisher'],panorama:['butterfly']
}
export const smallVisits={}
for(const [i,[place,options]] of Object.entries(detailRoutes).entries()){
  smallVisits[place]=excursionEngine({
    salt:84711+i,interval:186,
    plan(ctx){
      ctx.add({hidden:true},6+ctx.random()*132)
      if(ctx.random()>.58 || visibleNight(ctx.time)>.04 || rainfall(ctx.seed,ctx.time).rain>.37)return
      const kind=options[Math.floor(ctx.random()*options.length)]
      if(kind==='gray' && place==='grove'){
        for(const dt of [0,5,10])if(red.sample(ctx.seed,ctx.time+dt))return
      }
      // Butterflies wait for spring as well as leaving with autumn.
      if(kind==='butterfly'){
        const season=meadow(ctx.seed,ctx.time).phase
        if(season>.8 || season<.1)return
      }
      ctx.add({kind},kind==='kingfisher'?6:kind==='crab'?23:10)
    },
    pose(a,u){return {u}}
  })
}
const groveChickadee=songbirdRoute('hollow','chickadee',9237,[
  {points:[[248,85],[259,81],[271,77]],weight:()=>1}
])
const streamPass={coast:[127,263,12],grove:[549,296,17],kingdom:[385,324,11]}
export function smallVisitorPainter(art){
  const chick=songbirdPainter(art.chickadee,groveChickadee)
  const roots={
    homestead:new Path2D('M60 263L98 263L185 300L166 317L78 303Z'),
    grove:new Path2D('M206 238L290 251L320 281L253 278L210 263Z'),
    coast:new Path2D('M82 299L133 293L126 313L87 318Z')
  }
  return (c,s,place)=>{
    const a=smallVisits[place]?.sample(s.seed,s.seconds)
    if(place==='grove')chick(c,s)
    if(!a)return
    const {kind,u,elapsed}=a
    c.save()
    if(kind==='butterfly'){
      const airborne=1-rampCoast((u-.25)/.16)*rampCoast((.75-u)/.16)
      const yard=place==='homestead'
      const x=(yard?300:631)+airborne*(135*(u-.5)+9*Math.sin(elapsed*3))
      const y=(yard?365:389)+airborne*(12*Math.sin(elapsed*4)-35+400*(2*u-1)**6)
      const fold=airborne*Math.abs(Math.cos(20*elapsed))+.25*(1-airborne)
      butterfly(c,art.pool,x,y,yard?15:9,.4,.18+.8*fold)
    }else if(kind==='kingfisher'){
      const [x,y,w]=streamPass[place]
      const p=2*u-1
      // Smooth the incoming and outgoing velocities through the skim.
      const dx=445+(405-x)*Math.tanh(2*p)/Math.tanh(2)
      const skim=Math.exp(-p*p*64)
      const frame=[1,2,3,4,5,4,3,2][Math.floor(elapsed*11)%8]
      c.translate(x+dx*p,y-39-37*p*p+34*skim)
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
      const y=crab?310-d*.072:grove?241+.125*d:274+.196*d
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
