import {eras,policies,humanDistrict} from './population.mjs'
import {registry,interveneAll} from './structures.mjs'

// Assignment 9B · settlement histories on the civilization clock.
// Each settlement has a lightweight health model, a seeded lifecycle and a
// short persistent chronicle. Nothing here reads cameras, frames or other
// clocks, and only human districts are covered: Grove, Spring, all water and
// the Ocean have no settlement and can never be given one.
const DAY=864e5
export const settlements={
  fold:{name:'The Fold',district:'homestead',start:'abandonment'},
  shore:{name:'Fold Shore',district:'coast',start:'prosperity'},
  village:{name:'Mill Village',district:'kingdom',start:'prosperity'},
  keep:{name:'The Keep',district:'tournament',start:'prosperity'}
}
const owner={coast:'shore',kingdom:'village',panorama:'village',tournament:'keep',homestead:'fold'}
const prefix={'fold.cottage':'fold','fold.garden':'fold','fold.lane':'fold','fold.mill':'shore','fold.crossing':'shore'}
export function ownerOf(structure){
  return prefix[structure]??(/^(keep|lists)\./.test(structure)?'keep':'village')
}
export const members=Object.fromEntries(Object.keys(settlements).map(id=>
  [id,Object.keys(registry).filter(key=>ownerOf(key)===id)]))
export function settlementFor(view){
  const district=humanDistrict(view)
  return district?owner[district]:undefined
}

// Pacing in civilization days; raids are minutes. Approximate, not deadlines.
const pacing={prosperity:[30,90],unrest:[3,10],raid:[10/1440,30/1440],fall:[3,14],abandonment:[14,45],
  rediscovery:[3,10],return:[7,21],restoration:[14,45],renaissance:[30,90]}
const fields=['population','prosperity','food','trade','stability','maintenance','security','habitation']
const capacity={prosperity:1,unrest:.9,raid:.8,fall:0,abandonment:0,rediscovery:.08,return:.6,restoration:.85,renaissance:1}
// 9C stops the lifecycle at rediscovery. Resettlement and rebuilding (9D) stay
// off until that assignment sets this true. Saves already past rediscovery
// are held where they are rather than rebuilt.
export const lifecycle={resettlement:false}
const MAX_STEPS=512        // work per advance; the remainder resumes later
const HORIZON=3650         // days of history replayed; older absence is summarized
const CHRONICLE=24
const clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n))

function roll(seed,...keys){
  let h=seed^0x9e3779b9
  for(const ch of keys.join('|')){
    h=Math.imul(h^ch.charCodeAt(0),16777619)
    h^=h>>>13
  }
  h=Math.imul(h^h>>>15,2246822507)
  h=Math.imul(h^h>>>13,3266489909)
  return ((h^h>>>16)>>>0)/2**32
}
function span(seed,id,u,era,at){
  const [lo,hi]=pacing[era]
  return Math.round((lo+(hi-lo)*roll(seed,id,'span',u.generation,era,at))*DAY)
}
function enter(seed,id,u,era,at,cause,log,extra){
  const from=u.era
  u.era=era
  u.since=at
  u.until=at+span(seed,id,u,era,at)
  u.chronicle=[...u.chronicle.slice(1-CHRONICLE),{era,at,generation:u.generation,cause}]
  log.push({id,era,from,at,cause,...extra})
}

export function createSettlements(seed,cursor){
  const units={}
  for(const [id,{start}] of Object.entries(settlements)){
    const open=policies[start].occupied
    const u={era:start,since:cursor,until:cursor,generation:1,cycles:0,chronicle:[{era:start,at:cursor,generation:1,cause:'founding record'}],
      health:{population:open?.9:0,prosperity:open?.8:0,food:open?.8:.5,trade:open?.7:0,stability:open?.8:.5,
        maintenance:open?.8:0,security:open?.6:.05,habitation:open?1:.5}}
    u.until=cursor+span(seed,id,u,start,cursor)
    units[id]=u
  }
  return {version:1,cursor,skipped:0,units}
}

// Influences shared by every settlement. Each is stepwise and seeded.
function regional(seed,day){
  const f=(k,n)=>roll(seed,'region',k,Math.floor(day/n))
  return {harvest:.3+.7*f('harvest',28),market:.25+.75*f('market',14),contact:f('contact',7),threat:f('threat',21)**2}
}

function tick(seed,id,u,day,r){
  const p=policies[u.era],x=u.health,o=p.occupied
  const n=k=>roll(seed,id,'n',u.generation,day,k)*2-1
  const rate=u.era==='fall'?.3:.05
  x.population=clamp(x.population+rate*(capacity[u.era]*(.5+.5*x.habitation)*(.35+.65*x.food)-x.population))
  const food=clamp(.2+.6*r.harvest+.2*x.maintenance-.25*Math.max(0,x.population-.8))
  x.food=clamp(x.food+.1*((o?food:.3)-x.food)+.03*n('food'))
  x.trade=clamp(x.trade+.08*((o&&p.trade?.15+.5*r.market+.35*x.security:0)-x.trade))
  const calm=.25+.3*x.food+.2*x.trade+.15*x.prosperity+.1*x.security-.15*r.threat
  x.stability=clamp(x.stability+.07*((o?calm:.4)-x.stability)+(u.era==='unrest'?.06:.03)*n('stability'))
  x.maintenance=clamp(x.maintenance+.08*((o&&p.maintenance?(.4+.6*x.prosperity)*p.resources:0)-x.maintenance))
  x.security=clamp(x.security+.06*((o?.3+.35*x.maintenance+.25*x.stability+.1*x.population-.2*r.threat:.05)-x.security))
  x.prosperity=clamp(x.prosperity+.05*((o?(x.food+x.trade+x.stability+x.maintenance)/4:0)-x.prosperity))
  const repair=u.era==='restoration'?.012:o&&x.maintenance>.3?.004*(.5+x.maintenance):o?-.002:-.003
  x.habitation=clamp(x.habitation+repair,.3,1)
}

function decide(seed,id,u,day,at,r,log){
  const x=u.health,due=at>=u.until
  const u1=roll(seed,id,'x',u.generation,day,u.era)
  switch(u.era){
    case 'prosperity':{
      const strain=1-(.35*x.stability+.25*x.food+.2*x.trade+.2*x.security)
      if(due||x.stability<.3){
        const risk=clamp((strain-.35)*.4,0,.3)+.03*r.threat+.0006
        if(u1<risk){
          x.stability=Math.min(x.stability,.5)
          enter(seed,id,u,'unrest',at,x.food<.5?'food shortage':x.trade<.4?'failing trade':'discontent',log)
        }
      }
      break
    }
    case 'unrest':
      if(!due)break
      if(u1<clamp(x.stability*.8+x.security*.2-.3)){
        x.stability=Math.max(x.stability,.6)
        enter(seed,id,u,'prosperity',at,'order restored',log)
      }else if(roll(seed,id,'r',u.generation,day)<clamp((.55-x.stability)+(.5-x.security)*.6+r.threat*.4,0,.5)*.5){
        enter(seed,id,u,'raid',at,'the Great Raid',log)
      }
      break
    case 'raid':{
      if(!due)break
      const strength=.35+.5*r.threat+.25*roll(seed,id,'strength',u.generation,at)
      const defence=x.security*(.6+.4*x.maintenance)*(.5+.5*x.population)+.3
      if(defence>strength){
        x.stability*=.85
        x.security=clamp(x.security+.1)
        enter(seed,id,u,'prosperity',at,'raid repelled',log,{damage:.35})
      }else{
        x.population*=.6
        x.habitation=clamp(x.habitation-.2,.3,1)
        enter(seed,id,u,'fall',at,'raid succeeded',log,{damage:1})
      }
      break
    }
    case 'fall':
      if(x.population<.05||due&&x.population<.15)enter(seed,id,u,'abandonment',at,'last residents left',log)
      break
    case 'abandonment':
      if(due&&u1<.01+.08*r.contact*(.4+.6*x.habitation))enter(seed,id,u,'rediscovery',at,'travellers found the ruins',log)
      break
    case 'rediscovery':
      if(!due||u1>=.5)break
      if(lifecycle.resettlement&&r.harvest>.4&&x.habitation>.25)enter(seed,id,u,'return',at,'settlers returned',log,{generation:true})
      else enter(seed,id,u,'abandonment',at,'travellers moved on',log)
      break
    case 'return':
      if(lifecycle.resettlement&&due&&x.population>=.3&&x.food>=.4)enter(seed,id,u,'restoration',at,'rebuilding began',log)
      break
    case 'restoration':
      if(lifecycle.resettlement&&due&&x.maintenance>=.55&&x.habitation>=.7)enter(seed,id,u,'renaissance',at,'works completed',log)
      break
    case 'renaissance':
      if(due&&u1<.15){
        u.cycles++
        enter(seed,id,u,'prosperity',at,'a settled age',log)
      }
  }
}
function arrive(u,era){
  const x=u.health
  if(era==='return'){
    x.population=Math.max(x.population,.12)
    x.stability=.6
    x.security=Math.max(x.security,.3)
    x.food=Math.max(x.food,.35)
  }
}

// Advance to a civilization-clock time. Steps end on whole civilization days
// or the exact end of a raid, so results do not depend on checkpoint cadence.
// Each call does bounded work and resumes from `cursor`; very long absences
// replay only the final HORIZON days and summarize the rest.
export function stepSettlements(seed,state,target,cap=MAX_STEPS){
  const log=[]
  if(target<=state.cursor)return {state,log}
  const s=structuredClone(state)
  if(target-s.cursor>HORIZON*DAY&&cap!==Infinity){
    // Beyond the replay horizon the intervening centuries are summarized. The
    // result depends only on the seed and the destination, so one long absence
    // and any number of checkpoints agree. Continuity is deliberately lost.
    const to=Math.floor((target-HORIZON*DAY)/DAY)*DAY
    s.skipped=to/DAY
    for(const [id,u] of Object.entries(s.units)){
      const pick=roll(seed,id,'epoch',to)
      const era=pick<.6?'prosperity':pick<.85?'abandonment':'renaissance'
      const open=policies[era].occupied
      u.generation=1+Math.floor(to/(240*DAY))
      u.cycles=Math.floor(to/(480*DAY))
      u.era=era
      u.since=to
      u.until=to+span(seed,id,u,era,to)
      u.chronicle=[{era,at:to,generation:u.generation,cause:'long absence'}]
      u.health={population:open?.9:0,prosperity:open?.7:0,food:.7,trade:open?.6:0,stability:open?.7:.5,
        maintenance:open?.7:0,security:open?.5:.05,habitation:open?.9:.4}
      log.push({id,era,from:"epoch",at:to,cause:'long absence'})
    }
    s.cursor=to
  }
  for(let n=0;s.cursor<target&&n<cap;n++){
    let end=Math.min(target,(Math.floor(s.cursor/DAY)+1)*DAY)
    for(const u of Object.values(s.units))if(u.era==='raid'&&u.until>s.cursor)end=Math.min(end,u.until)
    s.cursor=end
    const day=end/DAY,whole=end%DAY===0,r=regional(seed,day)
    for(const [id,u] of Object.entries(s.units)){
      if(whole)tick(seed,id,u,day,r)
      if(!whole&&u.era!=='raid')continue
      const before=log.length
      decide(seed,id,u,day,end,r,log)
      for(const entry of log.slice(before)){
        if(entry.generation)u.generation++
        arrive(u,entry.era)
      }
    }
  }
  return {state:s,log}
}

export function validSettlements(s,seed){
  const finite=n=>Number.isFinite(n)&&n>=0
  if(s?.version!==1||!finite(s.cursor)||!finite(s.skipped)||!s.units||Object.keys(s.units).length!==Object.keys(settlements).length)return false
  return Object.keys(settlements).every(id=>{
    const u=s.units[id]
    return eras.includes(u?.era)&&finite(u.since)&&finite(u.until)&&u.until>=u.since&&Number.isSafeInteger(u.generation)&&u.generation>=1&&
      Number.isSafeInteger(u.cycles)&&u.cycles>=0&&Array.isArray(u.chronicle)&&u.chronicle.length>=1&&u.chronicle.length<=CHRONICLE&&
      u.chronicle.every(e=>eras.includes(e?.era)||e?.era==='epoch')&&
      fields.every(k=>u.health?.[k]>=0&&u.health[k]<=1)
  })
}

// District → current era, for the existing population and smoke interfaces.
export function settlementEras(state){
  if(!state)return undefined
  return Object.fromEntries(Object.entries(owner).map(([district,id])=>[district,state.units[id].era]))
}

// Continuous activity factors (0..1) derived only from saved health and era, so
// they are identical in every view, survive reloads and reverse when stability
// recovers. `elapsed` is the civilization clock, used only to ease a raid in.
export function lifeOf(unit,elapsed=unit.since){
  const x=unit.health,p=policies[unit.era],open=p.occupied
  const strain=open?clamp((.7-x.stability)/.4):0
  let residents=open?clamp(x.population/.85)*(1-.3*strain):0
  if(unit.era==='raid'){
    const t=clamp((elapsed-unit.since)/Math.max(1,unit.until-unit.since))
    residents*=1-.5*Math.min(1,t*4)
  }
  const trade=open&&p.trade?clamp(x.trade/.55)*(1-.5*strain):0
  return {era:unit.era,residents,trade,
    festivals:open&&p.festivals?clamp((x.stability-.45)/.25):0,
    attendance:open&&p.festivals?clamp((x.stability-.3)/.5)*residents:0,
    travel:open?Math.min(1,.2+trade):0,
    farming:open&&p.maintenance?clamp(x.food/.6)*(1-.4*strain)*residents:open?.2*residents:0,
    smoke:open?clamp((x.population-.05)/.4):0,
    mill:open&&x.population>.15&&x.maintenance>.1?1:0,
    visitors:open?1:unit.era==='rediscovery'?1:.3,
    unrest:strain,closed:unit.era==='raid',departing:unit.era==='fall'||unit.era==='raid'?1-residents:0,
    reclaim:open?0:clamp(1-x.habitation)}
}
// By district, for the existing population, smoke and wheel interfaces.
export function settlementLife(state,elapsed){
  if(!state)return undefined
  return Object.fromEntries(Object.entries(owner).map(([district,id])=>[district,lifeOf(state.units[id],elapsed)]))
}

// Apply a settlement's transition to structures. `world` must already be at
// the architecture hour of the transition. Policy handoff first, then any
// damage or repair order; 9A limits still protect the strong landmarks.
export function reconcile(world,entry){
  const policy=policies[entry.era],list=[]
  for(const key of members[entry.id]){
    const b=world.structures.buildings[key]
    if(b.occupied!==policy.occupied||b.resources!==policy.resources)
      list.push([key,{kind:'policy',occupied:policy.occupied,resources:policy.resources}])
    const parts=Object.keys(b.components)
    if(entry.damage){
      const part=parts[Math.floor(roll(world.seed,key,'hit',entry.at)*parts.length)]
      const amount=Math.max(.01,(.12+.2*roll(world.seed,key,'harm',entry.at))*entry.damage)
      list.push([key,{kind:'damage',part,amount}])
    }
    if(entry.era==='restoration'){
      for(const [part,c] of Object.entries(b.components)){
        if(c.condition<.85)list.push([key,{kind:'repair',part,amount:Math.min(1-c.condition,.7),hours:504}])
      }
    }
  }
  return list.length?interveneAll(world,list):world
}

// Compact chronicle for Observe: current era, generation and latest event.
export function chronicle(state,id){
  const u=state?.units[id]
  if(!u)return null
  const last=u.chronicle.at(-1)
  return {name:settlements[id].name,era:u.era,generation:u.generation,cycles:u.cycles,cause:last.cause,since:last.at}
}

// Non-destructive projection. `advanceWorld` is world.mjs advance. The caller's
// world is never written; the projection runs on a copy at 1× on both clocks.
export function previewHistory(world,days,advanceWorld){
  if(!Number.isInteger(days)||days<1||days>3650)throw RangeError('Invalid preview span')
  const copy=structuredClone(world)
  for(const key of ['architecture','civilization'])copy.clocks[key].rate=1
  const log=[]
  const start=copy.clocks.civilization.elapsed
  const end=advanceWorld(copy,copy.through+days*DAY,log)
  return {days,start,log,units:Object.fromEntries(Object.entries(settlements).map(([id,{name}])=>{
    const u=end.clocks.civilization.history.units[id]
    const parts=members[id].flatMap(k=>Object.values(end.structures.buildings[k].components))
    return [id,{name,era:u.era,generation:u.generation,health:u.health,
      condition:parts.reduce((a,c)=>a+c.condition,0)/parts.length}]
  }))}
}
