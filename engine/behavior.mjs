// A bounded planner for species that make independent excursions from cover.
// World time selects a plan. Camera state and render cadence never enter it.
export function excursionEngine(species){
  let lastSeed,lastBlock,lastPlan
  function plan(seed,block){
    if(seed===lastSeed && block===lastBlock)return lastPlan
    let state=seed^Math.imul(block+1,0x9e3779b1)^species.salt
    function random(){
      state=state+0x6d2b79f5|0
      let z=Math.imul(state^(state>>>15),1|state)
      z^=z+Math.imul(z^(z>>>7),61|z)
      return ((z^(z>>>14))>>>0)/4294967296
    }
    function choose(entries){
      const candidates=entries.filter(([,score])=>score>0)
      let ticket=random()*candidates.reduce((s,[,weight])=>s+weight,0)
      return candidates.find(([,w])=>(ticket-=w)<0)?.[0] ?? candidates.at(-1)?.[0]
    }
    const actions=[]
    let time=block*species.interval
    const ctx={random,choose,seed,get time(){return time},
      add(action,duration){
        if(!(duration>0) || time+duration>=(block+1)*species.interval)
          throw Error('Excursion escaped its time budget')
        actions.push({...action,start:time,end:time+duration})
        time+=duration
      }}
    species.plan(ctx)
    lastSeed=seed
    lastBlock=block
    lastPlan=actions
    return actions
  }
  function sample(seed,seconds){
    const list=plan(seed,Math.floor(seconds/species.interval))
    const action=list.find(a=>a.end>seconds)
    if(!action || action.hidden)return null
    const elapsed=seconds-action.start
    return {...action,elapsed,...species.pose(action,elapsed/(action.end-action.start))}
  }
  return {plan,sample,interval:species.interval}
}
