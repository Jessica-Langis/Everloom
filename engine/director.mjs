import {nocturnalInterest} from './night.mjs'
import {environmentalInterest} from './environment.mjs'
import {encounterAt} from './encounters.mjs'
import {travelSeconds} from './navigation.mjs'
import {railCrossing} from './kingdom-life.mjs'
import {views} from './destinations.mjs'
import {phenomenonInterest} from './phenomena.mjs'
import {chooseFraming} from './framing.mjs'
import {skyHash} from './night.mjs'
import {populationContext} from './population.mjs'
import {eventPull,coverageNeed} from './events.mjs'

// Patience, discovery, encounter, scenery and historic detail.
export const observerStyles={
  Contemplative:[1.55,1,.92,1.25,1],
  Balanced:[1.25,1,1,1,1],
  Curious:[1.1,1.45,1.16,.9,1],
  Naturalist:[1.36,1,1.52,.8,.85],
  Historian:[1.48,1,.84,1,1.55]
}
const panoramaShare=.25

// Bounded measure of how beautiful the current moment is. It lengthens
// holds; it never summons or changes anything in the world.
function beautyOf(scene,view){
  const k=scene.sky
  if(!k)return 0
  const e=scene.environment
  const mist=e?.sites?.[view.climate??0]?.mist??0
  return Math.min(1,.55*(k.amber??0)+.3*(k.moon??0)*(k.night??0)+.35*mist+
    4*phenomenonInterest(scene,view)+.8*Math.max(k.aurora??0,k.shower??0))
}

// Read-only attention policy. No world events are scheduled by the observer.
// Distant views establish the venue but only the lists show the act.
export function countsAsCoverage(event,view){
  if(event.type==='joust'||event.type==='fair')
    return view==='tournament'&&event.performing===true
  return event.views.includes(view)&&(event.state==='active'||event.eta<=event.lead)
}

export function director(destinations=views){
  const memory=destinations.map(()=>({seen:null,evidence:undefined,settled:0,visits:0,framings:[]}))
  const ready=i=>Boolean(destinations[i]) && destinations[i].ready!==false
  let target=destinations.findIndex((_,i)=>ready(i))
  if(target<0)throw Error('No ready composition')
  let automatic=true,elapsed=0,next=0,arrived=false,previous=-1
  let through=null,style='Contemplative',watched=0,wideTime=0,framing
  // Seconds each historical event has been watched, and which have already
  // interrupted a stay. Per session only; the events themselves are saved history.
  const covered={},reacted=new Set()
  const live=destinations===views
  const surface=Math.max(1,destinations.filter(v=>!v.water).length)
  function frame(view,scene,arrival=false){
    const m=memory[destinations.indexOf(view)]
    const choice=chooseFraming(view.id,{scene,style,history:m.framings,visit:m.visits,
      encounter:encounterAt(view.id,scene.seed,scene.seconds).bonus})
    if(choice===undefined)return
    if(arrival||m.framings.at(-1)!==choice){
      m.framings.push(choice)
      if(m.framings.length>4)m.framings.shift()
      framing=choice
    }
    m.framedAt=elapsed
  }
  function select(i){
    if(!ready(i)||i===target)return
    memory[target].outgoing=i
    previous=target
    target=i
    arrived=false
  }
  return {
    get style(){return style},
    set style(value){if(Object.hasOwn(observerStyles,value))style=value},
    get target(){return target},
    get automatic(){return automatic},
    manual(i){
      const index=Math.min(destinations.length-1,Math.max(0,i))
      if(!ready(index))return
      automatic=false
      select(index)
    },
    resume(){automatic=true;arrived=false},
    // One-shot Assignment 5C framing request: 0 or a one-based preset index.
    // Undefined keeps the existing rotation. Only automatic observation asks.
    framing(){
      const value=framing
      framing=undefined
      return automatic?value:undefined
    },
    tick(dt,current,scene){
      elapsed+=dt
      if(!ready(target))select(ready(current)?current:destinations.findIndex((_,i)=>ready(i)))
      if(current!==target)return
      const here=destinations[target]
      const [patience,novelty,interest,scenery,history]=observerStyles[style]
      const now=scene.seconds
      if(automatic){
        watched+=dt
        if(here.offset!=null)wideTime+=dt
        memory[target].settled+=dt
      }
      const recent=memory[target]
      recent.seen=elapsed
      recent.evidence=here.evidence?.(scene)
      if(!arrived){
        through=null
        arrived=true
        const hold=previous<0?1:patience
        recent.visits++
        // Beauty and natural variation lengthen a stay, never shorten it.
        // The opening hold at launch keeps its established length.
        const beauty=live&&previous>=0?beautyOf(scene,here):0
        const vary=previous<0?1:1+.22*skyHash(scene.seed>>>0^0x51a7,recent.visits*31+target)
        next=elapsed+(here.dwell??16)*hold*(here.id==='overview'?1.55:1)*vary*(1+.5*beauty)+Math.floor(now%8)
        if(live&&automatic)frame(here,scene,true)
      }
      // Historical developments (10G.3). Only automatic viewing ever looks at
      // them: a viewer who chose a destination is never moved.
      const events=live&&automatic?scene.events??[]:[]
      // Allow time for the pan, then stay until the riders finish.
      // Audience departures and manual visits never request a hold.
      const ride=events.find(e=>e.mounted&&e.eta<=12&&(e.state==='anticipated'||e.performing))
      if(ride&&!here.water&&!events.some(e=>e.tier===1&&(e.state==='active'||e.eta<=e.lead))){
        const arena=destinations.findIndex(v=>v.id==='tournament')
        if(arena>=0&&ready(arena)){
          select(arena)
          return
        }
      }
      for(const e of events){
        const here_=e.views.includes(here.id)
        if(countsAsCoverage(e,here.id))covered[e.id]=(covered[e.id]??0)+dt
        // A major development reaches a stay in progress once, so it is met before it begins.
        if(e.tier===1&&!here_&&!reacted.has(e.id)&&(e.state==='active'||e.eta<=e.lead+10)&&(covered[e.id]??0)<coverageNeed[1]){
          reacted.add(e.id)
          next=Math.min(next,elapsed)
          through=null
        }
      }
      if(!automatic||elapsed<next)return
      // 10F.3B.6. A development that has just begun in front of the camera is watched
      // for its coverage time before the stay is reconsidered, in short renewals so a
      // manual choice or the event ending still takes effect at once.
      for(const e of events){
        if(e.state==='active'&&e.tier<=2&&e.views.includes(here.id)&&(covered[e.id]??0)<coverageNeed[e.tier]){
          next=elapsed+Math.min(6,coverageNeed[e.tier]-(covered[e.id]??0))
          return
        }
      }
      if(here.id==='homestead' && scene.hare?.to){
        next=elapsed+scene.hare.end-now+.35
        return
      }
      if(through!==null && now<through)return
      // One extension per reconsideration. Another event cannot continuously
      // reset this deadline. World time releases a hold after tab suspension.
      const local=live?encounterAt(here.id,scene.seed,now):null
      // Hold briefly for a rainbow, halo or maturing storm already in view.
      const admiring=live&&phenomenonInterest(scene,here)>.09?Math.min(now+18,now+40*phenomenonInterest(scene,here)):now
      const hold=Math.max(local?.through??now,admiring)
      if(through===null && hold>now){
        through=hold
        return
      }
      through=null
      // Bounded novelty never grows into a compulsory visit. A quiet
      // destination must clear both the current view and a switching margin.
      let best=target,high=-Infinity
      destinations.forEach((view,i)=>{
        if(!ready(i))return
        const m=memory[i]
        const age=m.seen===null?Infinity:elapsed-m.seen
        if(view.water && i!==target && ((here.id!==view.parent && here.id!==view.shore) || age<360))return
        if(here.water && i!==target && view.id!==here.parent && view.id!==here.shore)return
        if(i!==target && age<13)return
        const discovery=m.seen===null ? (view.water?.5:.26)+Math.min(.24,elapsed/1400) : .126*Math.min(1,age/78)
        const changed=m.evidence!==undefined && view.evidence(scene)!==m.evidence
        const story=changed ? .38*history : 0
        const linger=i===target ? .111 : 0
        const revisit=i===previous && age<48 ? .045 : 0
        const variation=.068*Math.sin(now*(.083+i*.019)+i*2.41)
          +.047*Math.sin(now*(.253+i*.071)+i)
        const repeated=recent.outgoing===i ? .08 : 0
        const event=live?environmentalInterest(scene,view.climate??i)+nocturnalInterest(scene,view.offset!=null?0:i)+
          phenomenonInterest(scene,view):0
        // Balance familiar and neglected places over the session, bounded.
        const fair=watched>300&&!view.water?Math.max(-.07,Math.min(.07,
          (1/surface-m.settled/Math.max(1,watched))*.6)):0
        // Short journeys between related paintings read as one world.
        const related=i!==target&&(view.parent===here.id||here.parent===view.id||
          view.shore===here.id||here.shore===view.id||
          (view.landmark&&view.landmark===here.landmark))?.03:0
        const lead=travelSeconds(here,view)
        const encounter=local && i!==target?encounterAt(view.id,scene.seed,now+lead).bonus:0
        // Respect the normal parent-view and revisit gates. Only a real
        // incoming visitor can earn extra attention under Naturalist.
        const opportunity=encounter*(style==='Naturalist'?(view.id==='sunkenSanctuary'?1.4:1.15):1)
        // A soft time budget includes both panorama stops. Only count
        // settled automatic observation, never travel or manual inspection.
        const deficit=(watched*panoramaShare-wideTime)/Math.max(120,watched)
        const wide=view.offset!=null
        const admire=wide?Math.max(-.32,Math.min(.32,deficit*1.25))+
          (view.id==='overview'?.19+.09*(scene.sky?.amber??0):0):0
        const wander=wide && here.offset!=null && i!==target?.07*Math.sin(now*.015):0
        const heritage=view.territory==='kingdom'?(history-1)*.26:0
        const returnToLand=here.water && (view.id===here.parent||view.id===here.shore)?.42:0
        const inland=view.id==='kingdom'||view.id==='tournament'
        const approaching=inland?(scene.environment?.valley?.approach??0):0
        const follow=inland && here.id==='tapestry' && railCrossing(scene.seed,now)?.13:0
        const pull=eventPull(events,view.id,i===target?0:lead,covered)
        const history_=pull.score
        // Reward the first look, then let the normal coverage weights take over.
        const focus=history_&&!covered[pull.id]?events.find(e=>e.id===pull.id):null
        const discoveryBonus=style==='Historian'&&focus?.milestone?.18:
          style==='Curious'&&focus?.state==='active'?.1:0
        // Markets are ordinary commerce. Give them a modest opportunity
        // without interrupting a stay or competing with a major development.
        const market=live&&view.id==='kingdom'&&scene.life?.kingdom?.trade>0&&
          populationContext(view,scene)?.event.market
        const commerce=market?(market==='active'?.09:.04)*history:0
        const attend=i===target&&history_>0?.25*history_:0
        const score=history_*(style==='Historian'?1.15:1)+discoveryBonus+commerce+attend+.1*approaching*scenery+follow*interest+returnToLand+event*scenery+opportunity*interest+admire+wander+heritage+
          (view.appeal??.5)+(view.activity?.(scene,lead)??0)+discovery*novelty+
          story+linger-revisit-repeated+variation+fair+related
        if(score>high){best=i;high=score}
      })
      if(best===target){
        const beauty=live?beautyOf(scene,here):0
        next=elapsed+8*patience*(1+.6*beauty)+Math.floor(now%6)
        // A long stay may settle on a different established framing.
        if(live&&automatic&&elapsed-(recent.framedAt??0)>30)frame(here,scene)
      }else select(best)
    }
  }
}
