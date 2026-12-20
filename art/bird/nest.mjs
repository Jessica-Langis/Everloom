import {hourOfDay} from '../../engine/night.mjs'
import {rainfall} from '../../engine/rainfall.mjs'

// Same seasonal origin as meadow. One departure per brood, even across seeks.
export function nestingCalendar(interval){
  let cached
  return (seed,t)=>{
    const day=86400
    const year=Math.floor((t/day+seed%7)/28)
    if(cached?.seed!==seed || cached.year!==year){
      const start=(28*year-seed%7)*day
      const offset=((Math.imul(seed^year,2654435761)>>>0)/4294967296)*.55
      const build=start+(2.3+offset)*day
      const sit=start+(4.6+offset)*day
      const feed=start+(7.8+offset)*day
      // First sheltered-weather break after the young mature.
      let block=Math.ceil((start+(11+offset)*day)/interval)
      for(let i=0;i<1400;i++,block++){
        const time=block*interval+12,h=hourOfDay(time)
        if(h>=8 && h<17 && rainfall(seed,time).rain<.22)break
      }
      cached={seed,year,build,sit,feed,block}
    }
    const {build,sit,feed,block}=cached
    const launch=block*interval+12
    const stage=t<build?'empty':t<sit?'build':t<feed?'sit':t<launch?'feed':'empty'
    const lining=Math.max(0,Math.min(1,(t-build)/(sit-build),(launch+day-t)/day))
    return {stage,lining,block,launch,build,sit,feed}
  }
}
