import {populationContext} from './population.mjs'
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
    walk:{path:[[238,296],[216,287],[201,279],[190,266]],frames:[8,9,10,11]}}
]

// Days a station is worked. Weather and darkness send everyone in.
export function worksiteActors(view,s,still=false){
  const context=populationContext(view,s)
  if(!context||context.night)return []
  const {hour,stress,phase,life,policy}=context
  const daylight=Math.min(1,Math.max(0,(hour-6.5)*1.2))*Math.min(1,Math.max(0,(18.6-hour)*1.2))
  const fair=Math.min(1,Math.max(0,(.34-stress)*7))
  const out=[]
  for(const q of stations){
    if(q.view!==view.id||!policy.occupied)continue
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
    c.beginPath()
    c.ellipse(0,-.3,a.h*.3,a.h*.06,0,0,Math.PI*2)
    c.fill()
    c.scale(a.flip?-k:k,k)
    // Sit a little back in the air with the painting around it.
    c.filter='saturate(78%) brightness(88%)'
    c.drawImage(art[a.sheet],a.frame*128,0,128,104,-64,-100,128,104)
    c.restore()
  }
}
