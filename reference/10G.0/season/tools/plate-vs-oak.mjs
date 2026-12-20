import {createWorld,advance,observe} from '../../../../engine/world.mjs'
import {coastalSeason} from '../../../../engine/woodland.mjs'
const rows=[]
for(let i=0;i<280;i++){
  const ms=Math.round(i*0.1*86400000)  // 0.1 legacy day steps across the 28-day year
  const s=observe(advance(createWorld(0,45),ms));const ph=s.plants[0].phase,e=s.environment
  const cs=coastalSeason(Math.round(ph*2800)/100)
  // plate weights: winter plate weight = to=winter?mix : from=winter?1-mix
  const w=n=>(cs.from===n?1-cs.mix:0)+(cs.to===n?cs.mix:0)
  rows.push({ph,fold:w('fold'),autumn:w('autumn'),winter:w('winter'),spring:w('spring'),gold:e.oak.gold,bare:e.oak.bare,bud:e.oak.bud})
}
rows.sort((a,b)=>a.ph-b.ph)
const cross=(key,thr,from)=>{const r=rows.filter(x=>x.ph>=from);for(let i=1;i<r.length;i++)if(r[i-1][key]<thr&&r[i][key]>=thr)return r[i].ph.toFixed(3)}
console.log('phase where plate autumn weight first reaches .5 :',cross('autumn',.5,.2),' | oak.gold reaches .5 :',cross('gold',.5,.2))
console.log('phase where plate winter weight reaches .5 :',cross('winter',.5,.5),' | oak.bare reaches .5 :',cross('bare',.5,.5))
console.log('plate autumn weight at phase .45/.55:',rows.find(x=>x.ph>=.45).autumn.toFixed(2),rows.find(x=>x.ph>=.55).autumn.toFixed(2),'| oak.gold there:',rows.find(x=>x.ph>=.45).gold.toFixed(2),rows.find(x=>x.ph>=.55).gold.toFixed(2))
const lag=[];for(const t of [.25,.5,.75]){const a=rows.find(x=>x.ph>=.2&&x.autumn>=t),g=rows.find(x=>x.ph>=.2&&x.gold>=t);lag.push([t,a?.ph.toFixed(3),g?.ph.toFixed(3)])}
console.log('autumn-onset (plate vs oak) at thresholds .25/.5/.75:',JSON.stringify(lag))
