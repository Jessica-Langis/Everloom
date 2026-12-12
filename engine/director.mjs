// The observer owns its own clock. Manual navigation never writes world state.
export function director() {
  const visits=[-90,-90,-90]
  let target=0, automatic=true, elapsed=0, next=0, arrived=false
  let lastYard,lastAnticipation=-Infinity
  function select(index) {
    target=Math.min(2,Math.max(0,index))
    arrived=false
  }
  return {
    get target(){return target},
    get automatic(){return automatic},
    manual(index){automatic=false; select(index)},
    resume(){automatic=true; arrived=false},
    tick(dt,depth,scene){
      elapsed+=dt
      if(depth!==target) return
      const evidence=Number(scene.growth)+Number(scene.roof)
      if(target===2) lastYard=evidence
      if(!arrived){
        arrived=true
        visits[target]=elapsed
        next=elapsed+12+Math.floor(scene.seconds%8)
      }
      if(!automatic || elapsed<next) return
      // Prefer seeing a change, or arriving before the hare's listening pause.
      if(target===2 && scene.hare){
        // Let a visible crossing finish before leaving the yard.
        next=elapsed+scene.hare.end-scene.seconds+.5
        return
      }
      const imminent=elapsed-lastAnticipation>125 && scene.arrival>=-1 && scene.arrival<=7
      const changed=lastYard!==undefined && evidence!==lastYard
      const scores=visits.map((seen,i)=>{
        const travel=Math.abs(i-target)
        const interest=i===2 ? (changed?80:imminent?36:0) : 0
        return elapsed-seen-6*travel+interest
      })
      const best=scores.indexOf(Math.max(...scores))
      if(imminent && best===2 && target!==2)lastAnticipation=elapsed
      if(best===target) next=elapsed+5
      else select(best)
    }
  }
}
