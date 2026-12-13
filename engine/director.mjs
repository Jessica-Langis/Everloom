import {environmentalInterest} from './environment.mjs'
import {views} from './destinations.mjs'

// Read-only attention policy. No world events are scheduled by the observer.
export function director(destinations=views){
  const memory=destinations.map(()=>({seen:null,evidence:undefined}))
  const ready=i=>Boolean(destinations[i]) && destinations[i].ready!==false
  let target=destinations.findIndex((_,i)=>ready(i))
  if(target<0)throw Error('No ready composition')
  let automatic=true,elapsed=0,next=0,arrived=false,previous=-1
  function select(i){
    if(!ready(i)||i===target)return
    memory[target].outgoing=i
    previous=target
    target=i
    arrived=false
  }
  return {
    get target(){return target},
    get automatic(){return automatic},
    manual(i){
      const index=Math.min(destinations.length-1,Math.max(0,i))
      if(!ready(index))return
      automatic=false
      select(index)
    },
    resume(){automatic=true;arrived=false},
    tick(dt,current,scene){
      elapsed+=dt
      if(!ready(target))select(ready(current)?current:destinations.findIndex((_,i)=>ready(i)))
      if(current!==target)return
      const here=destinations[target]
      const now=scene.seconds
      const recent=memory[target]
      recent.seen=elapsed
      recent.evidence=here.evidence?.(scene)
      if(!arrived){
        arrived=true
        next=elapsed+(here.dwell??16)+Math.floor(now%8)
      }
      if(!automatic||elapsed<next)return
      if(here.id==='homestead' && scene.hare?.to){
        next=elapsed+scene.hare.end-now+.35
        return
      }
      // Bounded novelty never grows into a compulsory visit. A quiet
      // destination must clear both the current view and a switching margin.
      let best=target,high=-Infinity
      destinations.forEach((view,i)=>{
        if(!ready(i))return
        const m=memory[i]
        const age=m.seen===null?Infinity:elapsed-m.seen
        if(i!==target && age<13)return
        const discovery=m.seen===null ? .26 : .126*Math.min(1,age/78)
        const changed=m.evidence!==undefined && view.evidence(scene)!==m.evidence
        const story=changed ? .38 : 0
        const linger=i===target ? .111 : 0
        const revisit=i===previous && age<48 ? .045 : 0
        const variation=.068*Math.sin(now*(.083+i*.019)+i*2.41)
          +.047*Math.sin(now*(.253+i*.071)+i)
        const repeated=recent.outgoing===i ? .08 : 0
        const event=destinations===views?environmentalInterest(scene,i):0
        const score=event+(view.appeal??.5)+(view.activity?.(scene)??0)+discovery+
          story+linger-revisit-repeated+variation
        if(score>high){best=i;high=score}
      })
      if(best===target)next=elapsed+6+Math.floor(now%6)
      else select(best)
    }
  }
}
