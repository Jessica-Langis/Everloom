// The observer owns its own clock. Manual navigation never writes world state.
export function director() {
  const visits=[-90,-90,-90]
  let target=0, automatic=true, elapsed=0, next=0, arrived=false
  let lastYard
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
        next=elapsed+(target===0?21:12)+Math.floor(scene.seconds%8)
      }
      if(!automatic || elapsed<next) return
      // Only finish an active bound. Rest and foraging never hold the camera.
      if(target===2 && scene.hare?.to){
        next=elapsed+scene.hare.end-scene.seconds+.35
        return
      }
      const changed=lastYard!==undefined && evidence!==lastYard
      const scores=visits.map((seen,i)=>{
        const travel=Math.abs(i-target)
        const interest=i===2 ? (changed?80:0) : 0
        return elapsed-seen-6*travel+interest
      })
      const best=scores.indexOf(Math.max(...scores))
      if(best===target) next=elapsed+5
      else select(best)
    }
  }
}
