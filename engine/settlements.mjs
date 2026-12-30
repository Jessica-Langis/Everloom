import {eras,policies,humanDistrict} from './population.mjs'
import {registry,interveneAll} from './structures.mjs'

// Assignment 9B · settlement histories on the civilization clock.
// Each settlement has a lightweight health model, a seeded lifecycle and a
// short persistent chronicle. Nothing here reads cameras, frames or other
// clocks, and only human districts are covered: Grove, Spring, all water and
// the Ocean have no settlement and can never be given one.
const DAY=864e5
export const settlements={
  // `start` is the settlement's own starting condition (open and occupied, or
  // a ruin). The historical era belongs to its realm, below.
  fold:{name:'The Fold',district:'homestead',start:'prosperity',legacyStart:'abandonment',realm:'western'},
  shore:{name:'Fold Shore',district:'coast',start:'prosperity',realm:'western'},
  village:{name:'Mill Village',district:'kingdom',start:'prosperity',realm:'western'},
  keep:{name:'The Keep',district:'tournament',start:'prosperity',realm:'western'}
}
// A realm is one civilization: it owns the historical era, and its authority
// settlement decides every era change. Members follow that era and keep their
// own health, occupancy, repairs, remnants and generations. Another
// civilization is a second entry here with its own settlements.
export const realms={western:{authority:'village',fallback:['shore','keep','fold'],start:'prosperity'}}
const realmOf=id=>settlements[id].realm
const owner={coast:'shore',kingdom:'village',panorama:'village',tournament:'keep',homestead:'fold'}
const prefix={'fold.cottage':'fold','fold.garden':'fold','fold.lane':'fold','fold.mill':'shore','fold.crossing':'shore'}
export function ownerOf(structure){
  return prefix[structure]??(/^(keep|lists)\./.test(structure)?'keep':'village')
}
export const members=Object.fromEntries(Object.keys(settlements).map(id=>
  [id,Object.keys(registry).filter(key=>ownerOf(key)===id)]))
// Rebuilding priority: shelter, then roads and crossings, then productive and
// agricultural works, then civic and ceremonial buildings.
const klass={'fold.cottage':0,'village.one':0,'village.two':0,'village.bank':0,
  'fold.lane':1,'fold.crossing':1,'valley.crossing':1,'village.crossing':1,'lists.approach':1,'keep.gate':1,
  'fold.mill':2,'valley.mill':2,'valley.windmill':2,'fold.garden':2,'keep.garden':2,
  'keep.tower':3,'keep.turret':3,'keep.curtain':3,'lists.gallery':3,'lists.rail':3,'lists.fence':3}
const essential=new Set(['roof','chimney','door','doors','windows','masonry','foundation','arch','deck','surface','wheel','shaft','sails','terrace','wall'])
const secondary=new Set(['timber','parapet','battlements','verge','gate','posts','rails'])
export const tier=part=>essential.has(part)?0:secondary.has(part)?1:2
const byRank=(a,b)=>klass[a]-klass[b]||(a<b?-1:1)
const order=Object.fromEntries(Object.entries(members).map(([id,keys])=>[id,[...keys].sort(byRank)]))
const items=Object.fromEntries(Object.entries(order).map(([id,keys])=>[id,keys.flatMap(key=>
  Object.keys(registry[key].parts).map(part=>[key,part]))
  .sort((a,b)=>klass[a[0]]-klass[b[0]]||tier(a[1])-tier(b[1])||(a[0]+a[1]<b[0]+b[1]?-1:1))]))
export function settlementFor(view){
  const district=humanDistrict(view)
  return district?owner[district]:undefined
}

// Pacing in civilization days (86,400,000 civilization ms: 24 real hours, or
// four world days, at the default 4x speed); raids are minutes. A whole cycle
// through every era is about 30 days of open running at the default speed, with
// the middle of each range summing to roughly that. Approximate, not deadlines.
const pacing={prosperity:[6,10],unrest:[1.5,3],raid:[10/1440,30/1440],fall:[.75,2],abandonment:[2,4],
  rediscovery:[.75,1.5],return:[1.5,2.5],restoration:[2.5,4.5],renaissance:[3.5,6]}
const PACE=2     // realms saved with an older pacing are rescaled once
// The health model and the daily chances were tuned for a cycle of about 200
// days. One step now stands for TEMPO of those days, so a settlement recovers,
// strains and decides at the pace of the shorter eras above.
const TEMPO=6       // confined to this module: settlement health and decision odds only
const through=p=>1-Math.pow(1-p,TEMPO)     // chance of at least one event in a step
// Every age ends. Counted from the settlers' return (or the founding), the
// realm's good fortune holds out for a bounded, seeded number of days, after
// which prosperity gives way, unrest turns to the raid and the raid succeeds.
const fate=(seed,id,gen,at,first)=>at+Math.round((first?8+6*roll(seed,id,'fate0'):14+8*roll(seed,id,'fate',gen,at))*DAY)
const fields=['population','prosperity','food','trade','stability','maintenance','security','habitation']
const capacity={prosperity:1,unrest:.9,raid:.8,fall:0,abandonment:0,rediscovery:.08,return:.6,restoration:.85,renaissance:1}
// 9D enables the whole lifecycle. Tests may switch it off to examine decline alone.
export const lifecycle={resettlement:true}
export const catchUp=128
const MAX_STEPS=catchUp        // work per advance; the remainder resumes later
const ANNALS=40            // significant milestones kept per settlement, plus the founding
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
// Significant history is kept permanently in compact form: [kind, day,
// generation, detail]. The founding and the latest ANNALS entries survive, and
// the tally counts everything, so storage is bounded however long it runs.
function mark(u,kind,at,detail){
  const rest=u.annals.length>=ANNALS+1?[u.annals[0],...u.annals.slice(2)]:u.annals
  u.annals=[...rest,detail===undefined?[kind,Math.floor(at/DAY),u.generation]:[kind,Math.floor(at/DAY),u.generation,detail]]
}
function enter(seed,id,u,era,at,cause,log,extra){
  const from=u.era
  u.era=era
  u.since=at
  u.until=at+span(seed,id,u,era,at)
  u.chronicle=[...u.chronicle.slice(1-CHRONICLE),{era,at,generation:u.generation,cause}]
  const t=u.tally
  if(from==='raid'){
    if(era==='fall')mark(u,'raid',at,1)
    else{t.repelled++;mark(u,'raid',at,0)}
  }
  if(era==='raid')t.raids++
  if(era==='return')u.fateAt=fate(seed,id,u.generation+(extra?.generation?1:0),at)
  if(era==='fall'){t.collapses++;mark(u,'collapse',at,from==='raid'?1:0)}
  if(era==='abandonment'){t.abandonments++;if(from!=='fall')mark(u,'abandonment',at)}
  if(era==='rediscovery'&&from==='abandonment'){t.rediscoveries++;mark(u,'rediscovery',at)}
  if(era==='return'){t.resettlements++;mark(u,'resettlement',at)}
  if(era==='renaissance'){t.renaissances++;mark(u,'reconstruction',at,t.renaissances)}
  if(era==='prosperity'&&from!=='raid'&&from!=='unrest')t.prosperities++
  log.push({id,era,from,at,cause,...extra})
}

const blank={raids:0,repelled:0,collapses:0,abandonments:0,rediscoveries:0,resettlements:0,renaissances:0,prosperities:0,losses:0}
// `legacy` builds the history for a world saved before histories existed, whose
// Homestead structures were saved as a ruin; a new world starts established.
export function createSettlements(seed,cursor,legacy=false){
  const units={}
  for(const id of orderedIds()){
    const {realm}=settlements[id],start=legacy?settlements[id].legacyStart??settlements[id].start:settlements[id].start,era=realms[realm].start
    const open=policies[start].occupied
    const u={era,since:cursor,until:cursor,generation:1,cycles:0,occupancy:open?1:0,progress:open?1:0,upkeep:open?1:0,
      annals:[['founding',Math.floor(cursor/DAY),1]],tally:{...blank,prosperities:open?1:0},ruins:[],chronicle:[{era,at:cursor,generation:1,cause:'founding record'}],
      health:{population:open?.9:0,prosperity:open?.8:0,food:open?.8:.5,trade:open?.7:0,stability:open?.8:.5,
        maintenance:open?.8:0,security:open?.6:.05,habitation:open?1:.5}}
    const lead=units[realms[realm].authority]
    u.until=lead?lead.until:cursor+span(seed,id,u,era,cursor)
    units[id]=u
  }
  return {version:2,cursor,skipped:0,pending:[],units,realms:Object.fromEntries(Object.keys(realms).map(k=>[k,newRealm(k)]))}
}
const newRealm=k=>({pace:PACE,authority:realms[k].authority,members:Object.keys(settlements).filter(id=>realmOf(id)===k),legacy:[]})
// Authorities first, so members can follow what they decided in the same step.
function orderedIds(){
  const lead=new Set(Object.values(realms).map(x=>x.authority))
  return [...Object.keys(settlements).filter(id=>lead.has(id)),...Object.keys(settlements).filter(id=>!lead.has(id))]
}

// Bypass enter(): an intervention is neither a repelled raid nor a new
// generation. Reuse established health and the authority's seeded clocks.
const interventionCause='viewer restored prosperity'
export function restoreSettlements(seed,state){
  const history=structuredClone(state),at=history.cursor
  const established=createSettlements(seed,at)
  for(const realm of Object.values(history.realms)){
    const id=realm.authority,lead=history.units[id]
    const until=at+span(seed,id,lead,'prosperity',at)
    realm.pace=PACE
    for(const member of realm.members){
      const u=history.units[member]
      const {health,occupancy,progress,upkeep}=established.units[member]
      Object.assign(u,{era:'prosperity',since:at,until,health,occupancy,progress,upkeep})
      delete u.fateAt
      const last=u.chronicle.at(-1)
      if(last.cause!==interventionCause||last.at!==at)
        u.chronicle=[...u.chronicle.slice(1-CHRONICLE),
          {era:u.era,at,generation:u.generation,cause:interventionCause}]
    }
    lead.fateAt=fate(seed,id,lead.generation,at,true)
  }
  return history
}

// Version 1 histories gave every settlement its own era. Adopt the authority's
// era, keeping each settlement's health, generation, remnants, progress, annals
// and tally. A differing earlier era is recorded in `legacy` and the chronicle,
// so nothing is lost. A pure, idempotent function of the saved state.
export function unifyRealms(state){
  if(state.version===2)return state
  const s=structuredClone(state)
  const sound=u=>eras.includes(u?.era)&&Number.isFinite(u.since)&&Number.isFinite(u.until)&&u.until>=u.since
  s.realms={}
  for(const k of Object.keys(realms)){
    const r=newRealm(k)
    delete r.pace          // histories from before 10G.2 are rescaled to the new pacing
    // The designated authority when valid, else the first sound member.
    const pick=[r.authority,...realms[k].fallback].find(id=>sound(s.units[id]))
    if(pick)r.authority=pick
    const a=s.units[r.authority]
    if(a)for(const id of r.members){
      const u=s.units[id]
      if(!u||u===a)continue
      if(u.era!==a.era){
        r.legacy=[...r.legacy,{id,era:u.era,since:u.since,until:u.until,generation:u.generation,at:s.cursor}].slice(-16)
        u.chronicle=[...u.chronicle.slice(1-CHRONICLE),{era:a.era,at:s.cursor,generation:u.generation,cause:'joined the shared era'}]
      }
      u.era=a.era
      u.since=a.since
      u.until=a.until
    }
    s.realms[k]=r
  }
  s.version=2
  return s
}

// Influences shared by every settlement. Each is stepwise and seeded.
function regional(seed,day){
  day*=TEMPO
  const f=(k,n)=>roll(seed,'region',k,Math.floor(day/n))
  return {harvest:.3+.7*f('harvest',28),market:.25+.75*f('market',14),contact:f('contact',7),threat:f('threat',21)**2}
}

function tick(seed,id,u,day,r){
  const era=u.era,p=policies[era],x=u.health,o=p.occupied
  const n=k=>(roll(seed,id,'n',u.generation,day,k)*2-1)*Math.sqrt(TEMPO)
  const by=k=>through(k)       // a per-step share of what the old model moved per day
  // An empty ground in a prosperous realm refills at its own slow, visible pace
  const rate=era==='fall'?.3:era==='prosperity'?.05/TEMPO:.05
  x.population=clamp(x.population+by(rate)*(capacity[era]*(.5+.5*x.habitation)*(.35+.65*x.food)-x.population))
  const food=clamp(.2+.6*r.harvest+.2*x.maintenance-.25*Math.max(0,x.population-.8))
  x.food=clamp(x.food+by(.1)*((o?food:.3)-x.food)+.03*n('food'))
  x.trade=clamp(x.trade+by(.08)*((o&&p.trade?.15+.5*r.market+.35*x.security:0)-x.trade))
  const calm=.25+.3*x.food+.2*x.trade+.15*x.prosperity+.1*x.security-.15*r.threat
  x.stability=clamp(x.stability+by(.07)*((o?calm:.4)-x.stability)+(era==='unrest'?.06:.03)*n('stability'))
  x.maintenance=clamp(x.maintenance+by(era==='prosperity'?.08/TEMPO:.08)*((o&&p.maintenance?(.4+.6*x.prosperity)*p.resources:0)-x.maintenance))
  x.security=clamp(x.security+by(.06)*((o?.3+.35*x.maintenance+.25*x.stability+.1*x.population-.2*r.threat:.05)-x.security))
  x.prosperity=clamp(x.prosperity+by(.05)*((o?(x.food+x.trade+x.stability+x.maintenance)/4:0)-x.prosperity))
  const repair=era==='restoration'?.012:o&&x.maintenance>.3?.004*(.5+x.maintenance):o?-.002:-.003
  x.habitation=clamp(x.habitation+repair*(era==='restoration'||era==='return'?TEMPO:1),.3,1)
}

// A settlement that is mending can slip back into unrest. Its history,
// generation and completed repairs stay; only the era changes.
function setback(seed,id,u,x,r,u1,at,log){
  const strain=1-(.35*x.stability+.25*x.food+.2*x.trade+.2*x.security)
  if(u1>=through(clamp((strain-.35)*.4,0,.3)+.03*r.threat*.5))return false
  x.stability=Math.min(x.stability,.5)
  enter(seed,id,u,'unrest',at,'a setback',log)
  return true
}
function decide(seed,id,u,day,at,r,log){
  const x=u.health,due=at>=u.until,fated=at>=(u.fateAt??Infinity)
  const u1=roll(seed,id,'x',u.generation,day,u.era)
  switch(u.era){
    case 'prosperity':{
      const strain=1-(.35*x.stability+.25*x.food+.2*x.trade+.2*x.security)
      if(due||x.stability<.3){
        const risk=clamp((strain-.35)*.4,0,.3)+.03*r.threat+.0006
        if(u1<through(risk)||fated&&due){
          x.stability=Math.min(x.stability,.5)
          enter(seed,id,u,'unrest',at,x.food<.5?'food shortage':x.trade<.4?'failing trade':'discontent',log)
        }
      }
      break
    }
    case 'unrest':
      if(!due)break
      if(!fated&&u1<through(clamp(x.stability*.8+x.security*.2-.3))){
        x.stability=Math.max(x.stability,.6)
        enter(seed,id,u,'prosperity',at,'order restored',log)
      }else if(fated||roll(seed,id,'r',u.generation,day)<through(clamp((.55-x.stability)+(.5-x.security)*.6+r.threat*.4,0,.5)*.5)){
        enter(seed,id,u,'raid',at,'the Great Raid',log)
      }
      break
    case 'raid':{
      if(!due)break
      const strength=.35+.5*r.threat+.25*roll(seed,id,'strength',u.generation,at)
      const defence=x.security*(.6+.4*x.maintenance)*(.5+.5*x.population)+.3
      if(defence>strength&&!fated){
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
      if(due&&(u1<through(.01+.08*r.contact*(.4+.6*x.habitation))||at>=u.until+2*DAY))enter(seed,id,u,'rediscovery',at,'travellers found the ruins',log)
      break
    case 'rediscovery':
      if(!due||u1>=.5)break
      if(lifecycle.resettlement&&r.harvest>.4&&x.habitation>.25)enter(seed,id,u,'return',at,'settlers returned',log,{generation:true})
      else enter(seed,id,u,'abandonment',at,'travellers moved on',log)
      break
    case 'return':
      if(x.food<.35&&u1<through(.03)){
        enter(seed,id,u,'abandonment',at,'settlers gave up',log)
        break
      }
      if(lifecycle.resettlement&&due&&(x.population>=.3&&x.food>=.4||at>=u.until+2*DAY))enter(seed,id,u,'restoration',at,'rebuilding began',log)
      break
    case 'restoration':
      if(setback(seed,id,u,x,r,u1,at,log))break
      if(lifecycle.resettlement&&due&&x.maintenance>=.55&&x.habitation>=.7)enter(seed,id,u,'renaissance',at,'works completed',log)
      break
    case 'renaissance':
      if(setback(seed,id,u,x,r,u1,at,log))break
      if(due&&(u1<through(.15)||at>=u.until+3*DAY)){
        u.cycles++
        enter(seed,id,u,'prosperity',at,'a settled age',log)
      }
  }
}
// Saves from 9B and 9C lack the three work fractions. Occupied eras were fully
// occupied and maintained, so default to what those builds showed.
function complete(u){
  const open=policies[u.era].occupied
  u.occupancy??=open?1:0
  u.progress??=open?1:0
  u.upkeep??=open?1:0
  u.ruins??=[]
  if(!u.tally){
    // Rebuild what the recent chronicle shows. Older events are not recoverable.
    const count=era=>u.chronicle.filter(e=>e.era===era).length
    u.tally={...blank,raids:count('raid'),collapses:count('fall'),abandonments:count('abandonment'),
      rediscoveries:count('rediscovery'),resettlements:count('return'),renaissances:count('renaissance'),
      prosperities:Math.max(count('prosperity'),open?1:0)}
  }
  if(!u.annals){
    const kinds={raid:'raid',fall:'collapse',abandonment:'abandonment',rediscovery:'rediscovery',return:'resettlement',renaissance:'reconstruction'}
    u.annals=[['founding',Math.floor(u.chronicle[0].at/DAY),1],...u.chronicle.filter(e=>kinds[e.era]).map(e=>[kinds[e.era],Math.floor(e.at/DAY),e.generation])].slice(-ANNALS-1)
  }
}
// Older saves are completed when loaded, so every reader sees the same fields.
export function completeHistory(state){
  const s=unifyRealms(structuredClone(state))
  for(const u of Object.values(s.units))complete(u)
  return s
}
const quarter=n=>Math.round(clamp(n)*4)/4
const twentieth=n=>Math.round(clamp(n)*20)/20
// Households, reconstruction and upkeep follow health and emit one record when
// any steps. Reconcile applies them to the registry in priority order.
function works(seed,id,u,at,log){
  const x=u.health,era=u.era,open=policies[era].occupied,n=members[id].length
  let occupancy=0
  if(open){
    occupancy=Math.round(n*clamp((x.population-.15)/.4))/n
    if(era==='return'&&x.population>.1)occupancy=Math.max(occupancy,1/n)
  }
  let progress=u.progress
  if(era==='fall'||era==='abandonment'||era==='rediscovery')progress=0
  else if(era==='return')progress=Math.max(progress,twentieth(.25*clamp(x.maintenance/.7)))
  else if(era==='restoration')progress=Math.max(progress,twentieth(Math.min(clamp((x.habitation-.3)/.55),clamp(x.maintenance/.7))))
  else if(era==='renaissance'||era==='prosperity')progress=Math.max(progress,twentieth(clamp(x.maintenance/.7)))
  const upkeep=occupancy?quarter(x.maintenance/.8):0
  if(occupancy===u.occupancy&&progress===u.progress&&upkeep===u.upkeep)return
  log.push({id,kind:'works',at,occupancy,progress,previous:u.progress,resources:upkeep,gen:u.generation,
    settling:era==='return'||era==='restoration'})
  u.occupancy=occupancy
  u.progress=progress
  u.upkeep=upkeep
}
// A member takes the era its authority chose in this step, with the same
// effect on its own health. It never decides an era for itself.
function follow(seed,id,u,lead,moved,at,log){
  if(u.era===lead.era)return
  const x=u.health,from=moved?.from??u.era
  if(from==='raid'&&lead.era==='fall'){x.population*=.6;x.habitation=clamp(x.habitation-.2,.3,1)}
  else if(from==='raid'&&lead.era==='prosperity'){x.stability*=.85;x.security=clamp(x.security+.1)}
  else if(lead.era==='unrest')x.stability=Math.min(x.stability,.5)
  else if(from==='unrest'&&lead.era==='prosperity')x.stability=Math.max(x.stability,.6)
  const extra={}
  if(moved?.damage)extra.damage=moved.damage
  if(moved?.generation)extra.generation=true
  enter(seed,id,u,lead.era,at,moved?.cause??'shared era',log,extra)
  u.until=lead.until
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
// resume on later frames until caught up. Nothing is skipped or summarized.
export function stepSettlements(seed,state,target,cap=MAX_STEPS){
  const log=[]
  if(target<=state.cursor)return {state,log,steps:0}
  const s=structuredClone(state)
  for(const [id,u] of Object.entries(s.units))complete(u)
  for(const [k,realm] of Object.entries(s.realms)){
    const lead=s.units[realm.authority]
    lead.fateAt??=fate(seed,realm.authority,lead.generation,s.cursor,true)
    if(realm.pace!==PACE){
      realm.pace=PACE
      lead.until=Math.min(lead.until,Math.max(lead.since,s.cursor)+span(seed,realm.authority,lead,lead.era,s.cursor))
      for(const id of realm.members)s.units[id].until=lead.until
    }
  }
  let n=0
  for(;s.cursor<target&&n<cap;n++){
    let end=Math.min(target,(Math.floor(s.cursor/DAY)+1)*DAY)
    for(const u of Object.values(s.units))if(u.era==='raid'&&u.until>s.cursor)end=Math.min(end,u.until)
    s.cursor=end
    const day=end/DAY,whole=end%DAY===0,r=regional(seed,day)
    const led={}
    for(const id of orderedIds()){
      const u=s.units[id],realm=realmOf(id),lead=s.realms[realm].authority
      if(whole)tick(seed,id,u,day,r)
      if(!whole&&u.era!=='raid')continue
      const before=log.length
      if(id===lead){
        decide(seed,id,u,day,end,r,log)
        led[realm]=log.slice(before).find(e=>e.era)
      }else follow(seed,id,u,s.units[lead],led[realm],end,log)
      for(const entry of log.slice(before)){
        if(entry.generation){u.generation++;mark(u,'generation',end)}
        arrive(u,entry.era)
      }
      if(whole||log.length>before)works(seed,id,u,end,log)
    }
  }
  return {state:s,log,steps:n}
}

// The settlements every history has always had; see adoptStructures.
const foundingUnits=['fold','shore','village','keep']
export function adoptHistory(s,seed,retired){
  if(!s?.units||!Number.isFinite(s.cursor)||s.cursor<0)return s
  const next=structuredClone(s),shelf=retired.units??={}
  let changed=false
  for(const id of Object.keys(next.units))if(!Object.hasOwn(settlements,id)){
    shelf[id]=next.units[id]
    delete next.units[id]
    for(const r of Object.values(next.realms??{}))if(r.members)r.members=r.members.filter(m=>m!==id)
    changed=true
  }
  const fresh=createSettlements(seed,next.cursor)
  for(const id of Object.keys(settlements)){
    if(next.units[id]||foundingUnits.includes(id)&&!shelf[id])continue
    const u=next.units[id]=shelf[id]??fresh.units[id]
    delete shelf[id]
    changed=true
    const k=realmOf(id),r=next.realms?.[k]
    if(!r)continue
    if(!r.members.includes(id))r.members=[...r.members,id]
    const lead=next.units[r.authority]
    if(lead&&lead!==u){
      u.era=lead.era
      u.since=lead.since
      u.until=lead.until
    }
  }
  // A ruin record for a building that is no longer registered is set aside too.
  for(const [id,u] of Object.entries(next.units)){
    const gone=u.ruins?.filter(key=>!members[id].includes(key))??[]
    if(!gone.length)continue
    u.ruins=u.ruins.filter(key=>members[id].includes(key))
    ;(retired.ruins??={})[id]=[...new Set([...(retired.ruins[id]??[]),...gone])]
    changed=true
  }
  return changed?next:s
}

export function validSettlements(s,seed){
  const finite=n=>Number.isFinite(n)&&n>=0
  if(![1,2].includes(s?.version)||!finite(s.cursor)||!finite(s.skipped)||(s.pending!==undefined&&!(Array.isArray(s.pending)&&s.pending.length<=64&&s.pending.every(p=>Array.isArray(p)&&finite(p[0])&&finite(p[1]))))||!s.units||Object.keys(s.units).length!==Object.keys(settlements).length)return false
  if(s.version===2&&!Object.keys(realms).every(k=>{
    const r=s.realms?.[k],lead=s.units[r?.authority]
    return lead&&Array.isArray(r.members)&&r.members.length===Object.keys(settlements).filter(id=>realmOf(id)===k).length&&
      r.members.every(id=>s.units[id]?.era===lead.era)&&Array.isArray(r.legacy)&&r.legacy.length<=16
  }))return false
  return Object.keys(settlements).every(id=>{
    const u=s.units[id]
    return eras.includes(u?.era)&&finite(u.since)&&finite(u.until)&&u.until>=u.since&&Number.isSafeInteger(u.generation)&&u.generation>=1&&
      Number.isSafeInteger(u.cycles)&&u.cycles>=0&&Array.isArray(u.chronicle)&&u.chronicle.length>=1&&u.chronicle.length<=CHRONICLE&&
      u.chronicle.every(e=>eras.includes(e?.era)||e?.era==='epoch')&&
      (u.annals===undefined||Array.isArray(u.annals)&&u.annals.length>=1&&u.annals.length<=ANNALS+1&&u.annals.every(a=>Array.isArray(a)&&typeof a[0]==='string'&&finite(a[1])))&&
      (u.ruins===undefined||Array.isArray(u.ruins)&&u.ruins.every(k=>members[id].includes(k)))&&
      (u.tally===undefined||Object.keys(blank).every(k=>Number.isSafeInteger(u.tally[k])&&u.tally[k]>=0))&&
      (u.fateAt===undefined||finite(u.fateAt))&&
      ['occupancy','progress','upkeep'].every(k=>u[k]===undefined||u[k]>=0&&u[k]<=1)&&
      fields.every(k=>u.health?.[k]>=0&&u.health[k]<=1)
  })
}

// District → current era, for the existing population and smoke interfaces.
// The shared era of one realm, or undefined without history.
export function realmEra(state,realm='western'){
  return state?.units?.[state.realms?.[realm]?.authority??realms[realm].authority]?.era
}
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
  }else if(unit.era==='prosperity'&&unit.chronicle?.at(-2)?.era==='raid'&&unit.chronicle.at(-1).cause!==interventionCause){
    // Those who sheltered return over a couple of days, not at once.
    residents*=.5+.5*clamp((elapsed-unit.since)/(2*DAY))
  }
  const occupancy=unit.occupancy??(open?1:0)
  const trade=open&&p.trade?clamp(x.trade/.55)*(1-.5*strain):0
  return {era:unit.era,residents,trade,
    festivals:open&&p.festivals?clamp((x.stability-.45)/.25):0,
    attendance:open&&p.festivals?clamp((x.stability-.3)/.5)*residents:0,
    travel:open?Math.min(1,.2+trade):0,
    farming:open&&p.maintenance?clamp(x.food/.6)*(1-.4*strain)*residents:open?.2*residents:0,
    smoke:open?Math.min(clamp((x.population-.05)/.4),clamp(occupancy*1.5)):0,
    mill:open?clamp(Math.min((x.population-.1)/.3,(x.maintenance-.05)/.2)):0,
    visitors:open?1:unit.era==='rediscovery'?1:.3,
    unrest:strain,closed:unit.era==='raid',departing:unit.era==='fall'||unit.era==='raid'?1-residents:0,
    reclaim:clamp(1-x.habitation)*(1-occupancy)}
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
  const {seed}=world,all=world.structures.buildings,list=[]
  if(entry.damage){
    for(const key of members[entry.id]){
      const parts=Object.keys(all[key].components)
      const part=parts[Math.floor(roll(seed,key,'hit',entry.at)*parts.length)]
      const amount=Math.max(.01,(.12+.2*roll(seed,key,'harm',entry.at))*entry.damage)
      list.push([key,{kind:'damage',part,amount}])
      // 10F.3. A raid that succeeds leaves more than one mark, so the fall reads in
      // the painting through existing breach, broken-pane and roof-gap faces.
      // The repelled raid (damage below 1) keeps its single light hit.
      if(entry.damage>=1)for(let k=1;k<3;k++){
        const more=parts[Math.floor(roll(seed,key,'hit'+k,entry.at)*parts.length)]
        if(more!==part)list.push([key,{kind:'damage',part:more,amount:.1+.15*roll(seed,key,'harm'+k,entry.at)}])
      }
    }
  }
  if(entry.kind==='works'){
    const keys=order[entry.id],condition=key=>{
      const cs=Object.values(all[key].components)
      return cs.reduce((a,c)=>a+c.condition,0)/cs.length
    }
    // Some badly ruined civic and productive landmarks are never rebuilt. The
    // choice is seeded and is made once, while settlers are returning, for a
    // building already below this condition. It is then stored on the building.
    const fresh=entry.settling?keys.filter(key=>!all[key].remnant&&klass[key]>=2&&roll(seed,key,'remnant')<.15&&condition(key)<.45):[]
    for(const key of fresh)list.push([key,{kind:'remnant'}])
    const remnant=new Set([...keys.filter(key=>all[key].remnant),...fresh])
    const ordered=new Map()
    const list2=items[entry.id].filter(([key])=>!remnant.has(key))
    const lo=Math.round(entry.previous*list2.length),hi=Math.round(entry.progress*list2.length)
    // Bring damaged shelter forward without changing the saved queue cursor.
    // Existing orders keep their remaining hours. A later ordinary slot skips
    // completed work through the same deficit check.
    const shelter=entry.occupancy>0&&(entry.settling||entry.progress>=.95)
    const priorityHomes=new Set(keys.slice(0,Math.max(1,Math.round(entry.occupancy*keys.length))))
    const due=list2.filter(([key,part],i)=>{
      if(i>=lo&&i<hi)return true
      if(!shelter||klass[key]!==0||!priorityHomes.has(key)||tier(part)!==0)return false
      return all[key].components[part].condition<.8
    })
    for(const [key,part] of due){
      const c=all[key].components[part],deficit=1-c.condition,t=tier(part)
      if(deficit<=.05||c.work)continue
      const amount=Math.min(1,deficit*[1,.8,.6][t])
      ordered.set(key+'.'+part,amount)
      const hours=[klass[key]===0?12:48,336,504][t]
      list.push([key,{kind:c.condition<.3&&t===0?'rebuild':'repair',part,amount,hours,generation:entry.gen}])
    }
    // Shelter counts as habitable once its essential parts are sound or
    // under repair, so settlers can camp in a building they are mending.
    const habitable=key=>{
      const parts=Object.entries(all[key].components),core=parts.filter(([p])=>tier(p)===0)
      const use=core.length?core:parts
      return use.reduce((a,[p,c])=>a+Math.min(1,c.condition+(c.work?.amount??0)+(ordered.get(key+'.'+p)??0)),0)/use.length>=.45
    }
    const live=keys.filter(key=>!remnant.has(key))
    let homes=Math.round(entry.occupancy*live.length)
    if(entry.occupancy>0&&!homes)homes=1
    const settle=(key,occupied,resources)=>{
      const b=all[key]
      if(b.occupied!==occupied||b.resources!==resources)list.unshift([key,{kind:'policy',occupied,resources}])
    }
    live.forEach((key,i)=>{
      if(i<homes){
        if(all[key].occupied||habitable(key))settle(key,true,entry.resources)
      }else settle(key,false,0)
    })
    for(const key of remnant)settle(key,false,0)
  }
  return list.length?interveneAll(world,list):world
}

// Note any building a reconciliation has just made a permanent remnant.
// `state` must be a copy the caller owns.
export function recordLosses(state,id,structures,at){
  const u=state.units[id]
  for(const key of members[id]){
    if(structures.buildings[key].remnant&&!u.ruins.includes(key)){
      u.ruins=[...u.ruins,key]
      u.tally.losses++
      mark(u,'loss',at,key)
    }
  }
}

const ordinals=['First','Second','Third','Fourth','Fifth','Sixth','Seventh','Eighth','Ninth','Tenth']
const ordinal=n=>ordinals[n-1]??n+'th'
// One short line of historical context. Hidden unless the owner asks for it.
export function headline(u){
  const last=kind=>u.annals.findLast(a=>a[0]===kind)
  const fall=last('collapse'),raided=fall&&fall[3]===1
  switch(u.era){
    case 'renaissance':return ordinal(u.tally.renaissances)+' Renaissance'
    case 'raid':return 'The Great Raid'
    case 'fall':return raided?'Falling after the Great Raid':'In decline'
    case 'abandonment':return raided?'Abandoned after the Great Raid':u.tally.abandonments>1?'Abandoned again':'Abandoned'
    case 'rediscovery':return 'Rediscovered by travellers'
    case 'return':case 'restoration':
      return u.generation>1?ordinal(u.generation)+' generation of settlers':'Settlers returning'
    case 'unrest':return u.tally.collapses?'Uneasy after the fall':'Unrest'
  }
  if(u.tally.resettlements)return raided?'Rebuilt after the Great Raid':'Rebuilt by '+ordinal(u.generation).toLowerCase()+' generation settlers'
  if(u.tally.renaissances)return ordinal(u.tally.renaissances)+' Renaissance remembered'
  return u.tally.prosperities>1?ordinal(u.tally.prosperities)+' age of prosperity':'Founding generation'
}

// Compact chronicle for Observe: current era, generation and latest event.
const remnantNames={
  'fold.cottage':'cottage','fold.garden':'garden','fold.lane':'lane','fold.mill':'mill',
  'fold.crossing':'Fold crossing','valley.mill':'valley mill','valley.windmill':'windmill',
  'valley.crossing':'valley crossing','village.crossing':'village crossing',
  'keep.tower':'tower','keep.turret':'turret','keep.curtain':'curtain wall',
  'keep.gate':'gate','keep.garden':'castle garden','lists.gallery':'gallery',
  'lists.rail':'tournament rail','lists.approach':'approach road','lists.fence':'fence',
  'village.one':'first house','village.two':'second house','village.bank':'riverbank'
}
export function chronicle(state,id){
  const u=state?.units[id]
  if(!u)return null
  const last=u.chronicle.at(-1)
  // Local records may predate the retained annals. Never infer missing dates.
  const arrival=u.annals.findLast(a=>a[0]==='generation'&&a[2]===u.generation)
  const notes=[]
  if(arrival)notes.push('Generation '+u.generation+' began on day '+(arrival[1]+1)+'.')
  for(const key of u.ruins){
    const loss=u.annals.findLast(a=>a[0]==='loss'&&a[3]===key)
    const label=remnantNames[key]??'structure'
    notes.push('The '+label+' fell into ruin'+(loss?' on day '+(loss[1]+1):'')+'.')
  }
  return {notes,name:settlements[id].name,era:u.era,generation:u.generation,cycles:u.cycles,cause:last.cause,since:last.at,
    headline:headline(u),remnants:u.ruins.length}
}

// Non-destructive projection. `advanceWorld` is world.mjs advance. The caller's
// world is never written; the projection runs on a copy at 1× on both clocks,
// in slices so an interface can yield between them instead of blocking.
export function previewSession(world,days,advanceWorld,slice=60){
  if(!Number.isInteger(days)||days<1||days>3650)throw RangeError('Invalid preview span')
  let copy=structuredClone(world),done=0
  copy.speed=4         // a preview counts civilization days, whatever the world speed
  const log=[],start=copy.clocks.civilization.elapsed,begin=copy.through
  return {
    get done(){return done>=days},
    step(){
      done=Math.min(days,done+slice)
      copy=advanceWorld(copy,begin+done*DAY,log)
      return done>=days
    },
    result(){
      return {days,start,log,units:Object.fromEntries(Object.entries(settlements).map(([id,{name}])=>{
        const u=copy.clocks.civilization.history.units[id]
        const parts=members[id].flatMap(k=>Object.values(copy.structures.buildings[k].components))
        return [id,{name,era:u.era,generation:u.generation,headline:headline(u),health:u.health,
          condition:parts.reduce((a,c)=>a+c.condition,0)/parts.length}]
      }))}
    }
  }
}
export function previewHistory(world,days,advanceWorld){
  const session=previewSession(world,days,advanceWorld,days)
  session.step()
  return session.result()
}
