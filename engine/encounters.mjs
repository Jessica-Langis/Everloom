import {meadowHorses} from './horses.mjs'
import {smallVisits} from './small-visits.mjs'
import {views} from './destinations.mjs'
import {bankVisit,waderVisit,wingVisit} from './kingdom-life.mjs'
import {hillHerd} from '../art/doe/herd.mjs'
import {yardDoe,yardCompanion} from '../art/doe/visit.mjs'
import {yardBird} from '../art/bird/visit.mjs'
import {gateFox} from '../art/fox/visit.mjs'
import {hareLife} from './hare-life.mjs'
import {red} from '../art/animals/visitors.mjs'
import {duskOwl,owlFlightTime} from '../art/grove/owl.mjs'
import {poolLife} from '../art/grove/pool.mjs'
import {frogLaunch} from '../art/animals/frog.mjs'
import {heronReach} from './heron.mjs'
import {panoramaLife,viewRange} from './panorama-life.mjs'

// Only called at a decision. Inspect existing plans through six seconds
// beyond arrival, including the next block if the horizon crosses a seam.
export function encounterAt(id,seed,at){
  const horizon=at+6
  let bonus=0,through=at
  function moment(start,end,weight,notice=.85){
    if(start>horizon||end<=at)return
    // Finish an action already in sight. A nearly spent event isn't a
    // reason to travel. Simultaneous opportunities never stack their votes.
    if(start<=at+notice)through=Math.max(through,Math.min(end+.5,at+12))
    if(end-at>1.2)bonus=Math.max(bonus,weight*Math.min(1,(end-at-1.2)/2))
  }
  function read(life,visit){
    const first=Math.floor(at/life.interval),last=Math.floor(horizon/life.interval)
    for(let i=first;i<=last;i++){
      for(const a of life.plan(seed,i)){
        if(!a.hidden && a.start<=horizon && a.end>at)visit(a)
      }
    }
  }
  const site=id==='tapestry'||id==='overview'?'panorama':id
  if(id==='tapestry'||id==='east'||id==='overview'){
    // Assignment 7A: herd movement, bird flights, soaring, the whale and
    // several encounters overlapping in view. Holds only; no tracking.
    const [left,right]=viewRange(id)
    const seen=p=>p && p.x>left && p.x<right
    let overlap=0
    for(const {kind,life} of panoramaLife){
      let counted=false
      read(life,a=>{
        const x=a.x??a.cx??a.from?.[0]
        if(x!=null && !seen({x}) && !(a.to && seen({x:a.to[0]})))return
        if(!counted && a.start<=at+2 && a.end>=at+6){overlap++;counted=true}
        if(a.species==='whale')moment(a.start+2,a.start+24,.2)
        else if(a.species==='hawk')moment(a.start,Math.min(a.end,a.start+30),.1)
        else if(kind==='heron')moment(a.start,a.end,.1)
        else if(a.species==='deer' && a.flock>=3 && a.kind==='move' && a.H>=5)moment(a.start,a.end,.12)
        else if(a.flock>=5)moment(a.start,a.end,.08)
      })
    }
    // Simultaneity raises interest but never extends a hold by itself.
    if(overlap>=3)moment(at,at+8,.06+.02*Math.min(3,overlap-3),-Infinity)
  }
  if(smallVisits[site])read(smallVisits[site],a=>{
    const focus=a.start+(a.end-a.start)*.5
    moment(focus-1.7,focus+1.8,a.kind==='kingfisher'?.12:.075)
  })
  if(id==='kingdom'){
    const heron=waderVisit(seed,at)
    const strike=heron.start+heron.strike
    if(heron.fishing)moment(strike-3,strike+2.5,.23)
    moment(heron.start+196,heron.start+201,.12)
  }
  const water=views.find(v=>v.id===id)?.water
  if(water)for(const school of water.schools){
    read(school.life,a=>{
      const options=school.alternates
      const visitor=options?options[Math.floor(a.phase/(2*Math.PI)*options.length)]:school
      const focus=a.start+(a.end-a.start)*.5
      const weight=visitor.glide?(visitor.limit===1?.27:a.count>1?.2:.14):visitor.bed?.1:.055
      moment(focus-3,focus+4,weight)
    })
  }
  if(id==='kingdom' || id==='tournament'){
    if(wingVisit({seed},at)){
      const wings=poolLife.butterfly.sample((seed^1039)>>>0,at)
      const mid=(wings.start+wings.end)/2
      moment(mid-1.4,mid+1.4,.095)
    }
    read(meadowHorses,a=>{
      if(a.social && a.gait==='graze')moment(a.start+1,a.start+6,.25)
      if(a.gait==='turn')moment(a.start-.5,a.end,.17)
      if(a.from===0 || a.to===0)return
      moment(a.start,a.end,a.social?.22:a.gait==='rest'?.06:.13)
    })
    if(id==='kingdom')read(bankVisit,a=>moment(a.start,a.end,a.from===a.to?.24:.12))
  }else if(id==='tapestry'){
    read(hillHerd,a=>{
      // Attend to the group entering and the last pair clearing the hill.
      const last=a.members.at(-1)
      moment(a.start,a.start+last.lag/a.speed,.16)
      const exit=a.start+(640+last.lag)/a.speed
      moment(exit-5,exit,.05)
    })
  }else if(id==='coast'){
    const reach=heronReach(at)
    moment(reach,reach+10.7,.055)
  }else if(id==='homestead'){
    read(yardDoe,a=>{
      if(['turn','settle','rise'].includes(a.kind))moment(a.start,a.end+.8,.11)
    })
    read(yardCompanion,a=>{
      if(a.kind==='listen'||a.kind==='turn')moment(a.start,a.end+1.4,a.role==='fawn'?.26:.16)
    })
    read(gateFox,a=>{
      if(a.frame>1)moment(a.start,a.end+1,.19)
    })
    read(hareLife,a=>{
      if(a.alarm)moment(a.start,a.end+.55,.35)
    })
    read(yardBird,a=>{
      if(a.young && a.kind==='emerge')moment(a.start,a.start+5.6,.36)
      if(a.kind==='fly' && (a.young||a.food))moment(a.start,a.end+.5,a.young?.32:.16)
    })
  }else if(id==='grove'){
    read(duskOwl,a=>{
      moment(a.start,a.start+3,.33)
      moment(a.end-owlFlightTime-.55,a.end,.32,4)
      read(poolLife.frog,f=>{
        const start=Math.max(a.start+3.5,f.start)
        const end=Math.min(a.end-owlFlightTime-1,f.end)
        if(end>start)moment(start,Math.min(end,start+4),.31)
      })
    })
    read(poolLife.frog,a=>{
      if(a.dip){
        const leap=a.start+frogLaunch(a)
        moment(leap-.3,leap+2.35,.19)
      }
    })
    read(poolLife.dragonfly,a=>{
      const mid=(a.start+a.end)/2
      if(a.dip)moment(mid-.7,mid+1.5,.08)
    })
    read(red,a=>{
      if(a.limb && a.travel===1)moment(a.start,a.end+1,.1)
      if(a.bury||a.gather||a.bound&&a.travel)moment(a.start,a.end+.55,.12)
    })
  }
  return {bonus,through}
}
