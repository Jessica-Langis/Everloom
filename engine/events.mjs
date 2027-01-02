import {calendar,populationContext} from './population.mjs'
import {skyHash} from './night.mjs'
// 10G.3 Â· historical events for the Director.
//
// A pure, read-only view of the shared realm's history. Nothing here advances
// the world or keeps state: events are derived from the saved history (the
// authority unit's era, its start and projected end, and the previous era in
// its chronicle), so they survive reloads, cannot restart on a scene change and
// cannot occur while the application is closed, because the civilization clock
// does not run then. No caption or chronicle is produced; this stays internal.
//
// Times are real seconds relative to now. One civilization millisecond lasts
// 1/(1000 k) real seconds at world speed 4k, so attention windows measured in
// real seconds keep every event observable at any supported speed.
export const tiers={1:'major',2:'notable',3:'ceremonial'}
// Views the existing paintings offer for each stage (first is the best vantage).
const spec={
  unrest:{type:'unrest',tier:2,window:150,lead:60,views:['tournament','kingdom','east','overview'],next:'raid'},
  raid:{type:'raid',tier:1,window:60,lead:90,
    views:{keep:['tournament','kingdom','east','overview'],village:['kingdom','east','tapestry','overview']}},
  fall:{type:'collapse',tier:1,window:240,lead:0,views:['kingdom','east','tapestry','coast','overview']},
  abandonment:{type:'abandonment',tier:3,window:120,lead:0,views:['homestead','coast','tapestry'],next:'rediscovery'},
  rediscovery:{type:'rediscovery',tier:2,window:240,lead:60,views:['homestead','coast','tapestry'],next:'return'},
  return:{type:'return',tier:2,window:240,lead:60,views:['homestead','coast','kingdom','tapestry'],next:'restoration'},
  restoration:{type:'reconstruction',tier:2,window:150,lead:60,views:['homestead','kingdom','tournament','coast'],next:'renaissance',milestones:3},
  renaissance:{type:'celebration',tier:3,window:240,lead:0,views:['kingdom','tournament','tapestry','overview']}
}
const AFTERMATH=120      // real seconds an ended event stays worth a look
const roll=n=>(Math.imul((n|0)^0x9e3779b9,2654435761)>>>0)/4294967296

function viewsOf(s,since){
  return Array.isArray(s.views)?s.views:s.views[roll(since)<.5?'keep':'village']
}
const locationOf=(s,since)=>Array.isArray(s.views)?'realm':(roll(since)<.5?'keep':'village')

export function historicalEvents(state,speed=4){
  const realm=state?.realms?.western
  const u=realm&&state.units?.[realm.authority]
  if(!u||!spec[u.era])return []
  const per=1000*Math.max(.25,speed/4)      // civilization ms per real second
  const now=state.cursor??u.since
  const out=[]
  const make=(era,since,until,state_,extra={})=>{
    const s=spec[era]
    const start=extra.start??since
    const end=extra.end
    out.push({id:`${era}:${since}:${extra.tag??'e'}`,type:s.type,tier:s.tier,state:state_,location:locationOf(s,since),
      views:viewsOf(s,since),lead:s.lead,
      eta:Math.max(0,(start-now)/per),left:Math.max(0,(end-now)/per),
      start,end,...(extra.milestone?{milestone:extra.milestone}:{})})
  }
  const cur=spec[u.era]
  const span=Math.max(1,u.until-u.since)
  // The stage that is under way: attended for a real-time window from its start.
  {
    const ms=cur.window*per
    const end=u.era==='raid'?Math.max(u.until,u.since+ms):Math.min(u.since+ms,u.until)
    if(now<end)make(u.era,u.since,u.until,'active',{end,tag:'e'})
  }
  // Reconstruction proceeds in visible quarters; each is a short, scheduled window.
  if(cur.milestones)for(let m=1;m<=cur.milestones;m++){
    const start=u.since+span*m/(cur.milestones+1),end=start+cur.window*per
    if(now>=start&&now<end)make(u.era,u.since,u.until,'active',{start,end,tag:'m'+m,milestone:m})
    else if(now<start&&(start-now)/per<=cur.lead)make(u.era,u.since,u.until,'anticipated',{start,end,tag:'m'+m,milestone:m})
  }
  // What the realm is about to do. A raid has no fixed date once unrest has
  // run its minimum, so it is expected from then on.
  if(cur.next){
    const start=Math.max(u.until,now),n=spec[cur.next]
    if((start-now)/per<=cur.lead)
      make(cur.next,u.since,u.until,'anticipated',{start,end:start+n.window*per,tag:'next'})
  }
  // The stage that has just ended stays a place worth revisiting briefly.
  const before=u.chronicle?.at(-2)
  if(before&&spec[before.era]&&now-u.since<=AFTERMATH*per&&before.at<u.since){
    make(before.era,before.at,u.since,'aftermath',{start:before.at,end:u.since+AFTERMATH*per,tag:'a'})
  }
  return out.sort((a,b)=>a.tier-b.tier)
}

const weight={1:1.45,2:.9,3:.5}
const need={1:70,2:45,3:30}       // real seconds of coverage before interest relaxes
// Pull of the events towards one view: bounded, additive to the Director's
// existing scoring, and relaxed once an event has been watched long enough.
export function eventPull(events,viewId,travel=0,covered={}){
  let best=0,id
  for(const e of events??[]){
    const at=e.views.indexOf(viewId)
    // A distant camera cannot catch a scene after its window closes.
    if(at<0||travel>0&&e.left<=travel)continue
    let factor
    if(e.state==='active')factor=1
    else if(e.state==='anticipated')factor=e.eta-travel<=e.lead?.9:0
    else factor=.4
    const seen=covered[e.id]??0
    const damp=seen>=need[e.tier]?.15:1-.5*seen/need[e.tier]
    const score=weight[e.tier]*factor*(1-.08*at)*damp
    if(score>best){best=score;id=e.id}
  }
  return {score:best,id}
}
export const coverageNeed=need

// 10F.2F. Fairs, jousts and festivals come from the authoritative calendar
// (population.mjs `calendar`), not from the history: a pure function of the
// world clock and seed, so the day, the programme and the reload all agree.
// Times are physical seconds (performances run on real time). Festivals are
// cancelled exactly as the population layer cancels them, so a declining realm
// holds none, and a tournament never shows an event the painting will not.
const festive={joust:'joust',practice:'fair',training:'fair',music:'fair',dance:'fair',celebration:'fair',procession:'procession'}
export function communityEvents(s){
  const life=s?.life?.tournament
  if(!life||!s.seconds&&s.seconds!==0)return []
  const cal=calendar(s,s.plants?.[0]?.phase??.3)
  // The procession crosses the Kingdom bridge, not the seated gallery.
  // Consult the same weather and cancellation gates as the performers.
  if(cal.kind==='procession'&&s.life?.kingdom&&
     populationContext({id:'kingdom'},s)?.event.kind==='procession'){
    const start=s.seconds-cal.elapsed,end=start+cal.duration
    return [{id:'procession:'+cal.day,type:'procession',tier:3,state:'active',
      location:'village',views:['kingdom'],lead:0,eta:0,left:end-s.seconds,start,end}]
  }
  // Only book a visible performance. The gallery may still shelter a
  // departing crowd when the weather has cancelled the show.
  const context=populationContext({id:'tournament'},s)
  const a=context?.event.audience
  if(!a||context.stress>=.46||!(life.festivals>0)||skyHash(s.seed,cal.day*7+3)>=life.festivals)return []
  const length=a.length
  const type=festive[a.kind]??'fair'
  const before=Math.max(0,-a.age),left=Math.max(0,length+95-Math.max(0,a.age))
  const state=a.age<0?'anticipated':'active'
  if(state==='anticipated'&&before>60)return []
  return [{id:`${type}:${cal.day}:${a.kind}:${a.booking}`,type,tier:3,state,location:'keep',
    performing:context.event.kind===a.kind,
    mounted:['training','practice','joust'].includes(a.kind)&&a.age<length,
    views:['tournament','kingdom','east','overview'],lead:60,eta:before,left,start:s.seconds+before,end:s.seconds+left}]
}
