import {populationContext,humanDistrict,civilization} from './population.mjs'
import {skyHash} from './night.mjs'

// People who work on one spot, or walk one short surveyed path. Figures on a
// spot cannot slide; walkers step in proportion to the ground they cover.
// Positions are the view's 800 x 450 survey units at the feet; h is an adult.
// Atlas cells are 128 x 104 with the feet at (64, 100) and an adult 80 tall.
export const stations=[
  // Casting and hauling are one long cycle: ready, throw, gather, lift.
  {id:'caster',view:'coast',sheet:'fishers',x:112,y:281,h:17,flip:true,rest:14,
    cycle:[[0,2.4],[1,.34],[2,.3],[3,1.5],[4,1.3],[5,1.2],[6,1.4],[7,3]]},
  {id:'shallows',view:'coast',sheet:'fishers',x:122,y:352,h:24,rest:23,
    cycle:[[4,1.5],[5,1.3],[6,1.6],[5,1.1],[4,1.2],[7,3.4]]},
  {id:'quay',view:'coast',sheet:'fishers',x:171,y:262,h:13,flip:true,rest:9,
    cycle:[[12,1.6],[13,1],[14,1.3],[13,.9]]},
  {id:'creel',view:'coast',sheet:'fishers',h:13,rest:31,speed:4.2,
    walk:{path:[[238,296],[216,287],[201,279],[190,266]],frames:[8,9,10,11]}},
  // Field hands below the cottage, and a small flock on the hill behind it.
  {id:'hoer',view:'coast',sheet:'farm',x:392,y:338,h:22,rest:19,seasons:7,
    cycle:[[0,.6],[1,.45],[2,.45],[3,.8],[0,.6],[1,.45],[2,.45],[3,2.2]]},
  {id:'planter',view:'coast',sheet:'farm',x:430,y:346,h:23,flip:true,rest:27,seasons:3,
    cycle:[[4,1.7],[5,2.1],[4,1.2]]},
  {id:'shepherd',view:'coast',sheet:'flock',x:566,y:199,h:10,rest:0,cycle:[[0,9],[1,4],[2,2.2],[1,3],[0,6]]},
  ...[[584,201,7,false],[596,193,10,false],[607,204,8,true],[622,196,9,true],[636,205,7,false],[612,188,11,false]]
    .map(([x,y,frame,flip],i)=>({id:'sheep'+i,view:'coast',sheet:'flock',x,y,h:10,flip,rest:0,
      cycle:frame>=10?[[frame,30]]:[[frame,3.1+i*.4],[7+(frame-6)%3,1.7],[7+(frame-5)%3,2.3]]})),
  // Kingdom positions are painting units: the close view crops to [64,18,672].
  // The village smithy, stable yard and hen yard on the Kingdom green.
  {id:'forge',view:'kingdom',sheet:'forge',x:108,y:253,h:14,rest:0,prop:true,cycle:[[0,.3],[1,.25],[2,.35],[1,.2]]},
  {id:'smith',view:'kingdom',sheet:'smith',x:125,y:257,h:13,rest:6,
    cycle:[[0,.5],[1,.18],[2,.18],[3,.34],[0,.5],[1,.18],[2,.18],[3,.34],[0,.5],[1,.18],[3,.34],[0,1],[4,1.6],[5,1.3],[6,1.5]]},
  {id:'groom',view:'kingdom',sheet:'stable',x:139,y:290,h:15,rest:0,cycle:[[0,1.1],[1,.9],[0,1.3],[1,1.2]]},
  {id:'hay',view:'kingdom',sheet:'stable',x:107,y:276,h:14,rest:0,cycle:[[2,2.4],[3,1.8]]},
  {id:'hens',view:'kingdom',sheet:'farm',x:104,y:239,h:11,rest:4,cycle:[[6,1.1],[7,.9],[8,1.4],[7,1]]}
]

// Still ground props that record what an era has done to a place. Cells of the
// props atlas. They follow the settlement's own policy, so no new states exist.
const war=p=>p.era==='unrest'||p.era==='raid'
const wrecked=p=>p.era==='raid'||p.era==='fall'
const overgrown=p=>p.era==='abandonment'||p.era==='rediscovery'||p.era==='return'
const mending=p=>p.era==='return'||p.era==='restoration'
const building=p=>p.construction
const milling=p=>p.occupied&&p.trade
for(const [view,when,list] of [
  ['coast',milling,[[11,221,226,8],[12,229,228,8]]],
  ['coast',war,[[5,252,268,15]]],
  ['coast',wrecked,[[0,372,336,24],[2,238,300,12]]],
  ['coast',overgrown,[[0,372,336,24],[1,232,252,11],[3,330,330,20],[2,414,348,18]]],
  ['coast',mending,[[7,448,346,23],[8,352,336,22]]],
  ['coast',building,[[9,436,330,21]]],
  ['kingdom',war,[[6,88,246,9],[5,94,297,13]]],
  ['kingdom',wrecked,[[0,94,298,14],[2,116,258,12]]],
  ['kingdom',overgrown,[[4,116,256,13],[1,142,262,11],[3,164,286,13],[0,120,286,14]]],
  ['kingdom',mending,[[7,158,286,13],[8,118,276,12]]],
  ['kingdom',building,[[10,104,248,17],[9,132,262,11]]]
])for(const [cell,x,y,h] of list)
  stations.push({id:view+'-prop-'+stations.length,view,sheet:'props',x,y,h,rest:0,prop:true,when,cycle:[[cell,60]]})

// Days a station is worked. Weather and darkness send everyone in.
export function worksiteActors(view,s,still=false){
  const context=populationContext(view,s)
  const out=[]
  // Buildings stay through night and storm; only the people go in.
  const district=humanDistrict(view),standing=district&&civilization(district,s.eras?.[district])
  for(const q of stations){
    if(q.view!==view.id||!q.prop||!standing||!(q.when?q.when(standing):standing.occupied))continue
    let u=still?0:s.seconds%q.cycle.reduce((n,[,d])=>n+d,0),frame=q.cycle[0][0]
    for(const [f,d] of q.cycle){
      if(u<d){frame=f;break}
      u-=d
    }
    out.push({...q,frame,opacity:1})
  }
  if(!context||context.night)return out
  const {hour,stress,phase,life,policy}=context
  const daylight=Math.min(1,Math.max(0,(hour-6.5)*1.2))*Math.min(1,Math.max(0,(18.6-hour)*1.2))
  const fair=Math.min(1,Math.max(0,(.34-stress)*7))
  for(const q of stations){
    if(q.view!==view.id||q.prop||!policy.occupied)continue
    if(q.seasons!==undefined&&!(q.seasons&(1<<Math.floor(phase*4))))continue
    const salt=[...q.id].reduce((a,c)=>Math.imul(31,a)+c.charCodeAt(0)|0,7)
    // Prosperity fills the sites; decline empties them one at a time.
    const share=life?Math.min(life.residents,life.farming??1):1
    const present=share>=1?1:Math.min(1,Math.max(0,(share-skyHash(s.seed,salt))*8))
    let opacity=daylight*fair*present
    if(!opacity)continue
    const t=still?0:s.seconds+skyHash(s.seed,salt+1)*600
    if(q.walk){
      const {path,frames}=q.walk
      let length=0
      const legs=path.slice(1).map(([x,y],i)=>{
        const d=Math.hypot(x-path[i][0],y-path[i][1]),from=length
        length+=d
        return {from,d,a:path[i],b:path[i+1]}
      })
      const go=length/q.speed,u=t%(go+q.rest)
      if(u>=go&&!still)continue
      const d=still?length/2:u*q.speed
      const leg=legs.findLast(l=>l.from<=d),f=(d-leg.from)/leg.d
      opacity*=still?1:Math.min(1,u*1.5,(go-u)*1.5)
      // A stride is about 0.4 of the body height; one pose per half stride.
      out.push({...q,x:leg.a[0]+(leg.b[0]-leg.a[0])*f,y:leg.a[1]+(leg.b[1]-leg.a[1])*f,
        flip:leg.b[0]<leg.a[0],frame:frames[Math.floor(d/(q.h*.2))%frames.length],opacity})
      continue
    }
    const total=q.cycle.reduce((n,[,d])=>n+d,0)
    let u=t%(total+q.rest),frame=q.cycle[0][0]
    for(const [f,d] of q.cycle){
      if(u<d){frame=f;break}
      u-=d
    }
    out.push({...q,frame,opacity})
  }
  return out.sort((a,b)=>a.y-b.y)
}

export function paintWorksites(c,art,view,s){
  const still=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
  for(const a of worksiteActors(view,s,still)){
    const k=a.h/80
    c.save()
    c.translate(a.x,a.y)
    c.globalAlpha*=a.opacity
    c.fillStyle='rgba(42,31,20,.3)'
    if(!a.prop){
    c.beginPath()
    c.ellipse(0,-.3,a.h*.3,a.h*.06,0,0,Math.PI*2)
    c.fill()
    }
    c.scale(a.flip?-k:k,k)
    c.drawImage(art[a.sheet],a.frame*128,0,128,104,-64,-100,128,104)
    c.restore()
  }
}
